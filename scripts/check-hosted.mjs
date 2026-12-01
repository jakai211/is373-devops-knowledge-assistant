import assert from 'node:assert/strict';
const base='https://j5port.duckdns.org';
for (const url of [base+'/',base+'/rag/',base+'/rag/app.js',base+'/rag/style.css']) {
  const r=await fetch(url,{signal:AbortSignal.timeout(20000)});
  assert.equal(r.status,200,url);
  console.log('HTTPS 200:',url);
}
const r=await fetch(base+'/rag/api/chat',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({question:'What does Docker exit status 127 mean?'}),signal:AbortSignal.timeout(30000)});
assert.equal(r.status,200);
const answer=await r.json();
console.log(JSON.stringify({checkedAt:new Date().toISOString(),mode:answer.mode,model:answer.model,answer:answer.answer,sourceIds:answer.sources.map(s=>s.id),trace:answer.trace},null,2));
assert.equal(answer.mode,'generated');
assert.ok(answer.sources.some(s=>s.id==='D1-exit'));
assert.match(answer.answer,/\[S\d+\]/);
console.log('PASS: external GitHub runner reached the hosted app and real generation. Citation semantics require manual review.');
