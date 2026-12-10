import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from '../src/server.mjs';
import {buildIndex} from '../src/retrieval.mjs';
import {generate,configuration} from '../src/generation.mjs';
const index=await buildIndex('corpus');
const disabled={provider:'none',enabled:false};
async function withServer(options,fn){const s=createServer(index,{config:disabled,...options});s.listen(0,'127.0.0.1');await once(s,'listening');try{await fn(`http://127.0.0.1:${s.address().port}`);}finally{s.closeAllConnections();await new Promise(r=>s.close(r));}}
const post=(url,body,headers={})=>fetch(url+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:typeof body==='string'?body:JSON.stringify(body)});
test('HTTP journey serves UI, status, retrieved citations and explicit generation limitation',async()=>withServer({},async url=>{
  assert.equal((await fetch(url)).status,200);const status=await(await fetch(url+'/api/status')).json();assert.equal(status.sources,4);assert.match(status.generation,/disabled/);
  const r=await post(url,{question:'What does Docker exit status 127 mean?'});assert.equal(r.status,200);assert.match(r.headers.get('content-security-policy'),/script-src 'self'/);
  const d=await r.json();assert.equal(d.mode,'retrieval-only');assert.ok(d.sources.some(s=>s.id==='D1-exit'));assert.match(d.sources.find(s=>s.id==='D1-exit').text,/can't be found/);assert.ok(d.trace.hits.length);assert.equal(d.generationStatus,'disabled');
}));
test('invalid JSON, short/large inputs, foreign origin and arbitrary file routes are rejected',async()=>withServer({},async url=>{
  assert.equal((await post(url,'{')).status,400);assert.equal((await post(url,{question:'x'})).status,422);assert.equal((await post(url,{question:'x'.repeat(1001)})).status,422);
  assert.equal((await post(url,{question:'hello'},{Origin:'https://foreign.invalid'})).status,403);
  assert.equal((await post(url,'x'.repeat(9000))).status,413);
  assert.equal((await fetch(url+'/corpus/manifest.json')).status,404);
  assert.equal((await post(url,{}, {'Content-Type':'text/plain'})).status,415);
}));
test('global demo limiter returns 429',async()=>withServer({rateLimit:1},async url=>{await post(url,{question:'Docker exit 127'});assert.equal((await post(url,{question:'Docker exit 127'})).status,429);}));
test('no key means no external generation request',async()=>{
  assert.equal(configuration({GENERATION_PROVIDER:'groq',GROQ_MODEL:'test'}).enabled,false);
  const r=await generate('question',[],disabled,()=>{throw Error('Must not call provider');});assert.equal(r.generationStatus,'disabled');
});
test('provider adapter handles valid citations, invented IDs, quota and transport errors (MOCKED provider)',async()=>{
  const config={enabled:true,key:'test-only-key',model:'mock-model'};
  const sources=[{citation:'S1',text:'Docker uses -d.',title:'Docker',section:'Background'}];
  let sent;
  const good=await generate('background?',sources,config,async(url,options)=>{sent=JSON.parse(options.body);assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');return {ok:true,json:async()=>({choices:[{message:{content:'Use -d [S1].'}}]})};});
  assert.equal(good.mode,'generated');assert.equal(sent.max_tokens,512);
  const typographic=await generate('question',sources,config,async()=>({ok:true,json:async()=>({choices:[{message:{content:'Use -d 【S1】.'}}]})}));
  assert.equal(typographic.mode,'generated');assert.equal(typographic.answer,'Use -d [S1].');
  for(const answer of ['Use -d [S99].','Use -d 【S99】.','Use -d [ S99 ].','Use -d.']){const r=await generate('question',sources,config,async()=>({ok:true,json:async()=>({choices:[{message:{content:answer}}]})}));assert.equal(r.mode,'retrieval-only');assert.equal(r.generationStatus,'failed');}
  const quota=await generate('question',sources,config,async()=>({ok:false,status:429}));assert.equal(quota.generationStatus,'rate-limited');
  const fail=await generate('question',sources,config,async()=>{throw Error('private provider details');});assert.equal(fail.generationStatus,'failed');assert.ok(!JSON.stringify(fail).includes('private provider'));
});

test('provider citation whitespace preserves valid IDs without accepting unknown IDs',async()=>{
 const sources=[{citation:'S1',text:'Use -d to run in background.'}];
 for(const content of ['Use -d [ S1 ].','Use -d [\nS1\t].','Use -d 【 S1 】.']) {
 const result=await generate('background?',sources,{enabled:true,key:'test',model:'mock'},async()=>({ok:true,json:async()=>({choices:[{message:{content}}]})}));
 assert.equal(result.mode,'generated');assert.equal(result.answer,'Use -d [S1].');
 }
});
