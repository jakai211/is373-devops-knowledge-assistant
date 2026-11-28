import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadIndex,evidenceFor} from './retrieval.mjs';
import {configuration,generate} from './generation.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const files={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8']};

export function createServer(index,{config=configuration(),fetcher=fetch,origin=process.env.PUBLIC_ORIGIN,rateLimit=30}={}) {
  let generationBusy=false;
  let windowStart=Date.now(),requestCount=0;
  return http.createServer(async(req,res)=>{
    const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",'Cache-Control':'no-store'};
    const send=(status,data)=>{res.writeHead(status,{...headers,'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
    try {
      const pathname=new URL(req.url,'http://localhost').pathname;
      if(req.method==='GET'&&files[pathname]) {
        const [file,type]=files[pathname];const body=await readFile(path.join(root,'public',file));
        res.writeHead(200,{...headers,'Content-Type':type});res.end(body);return;
      }
      if(req.method==='GET'&&pathname==='/api/status') return send(200,{ok:true,sources:index.sources.length,chunks:index.chunks.length,embedding:index.version,corpusHash:index.corpusHash,generation:config.enabled?'configured; external provider':'disabled; retrieval-only',model:config.enabled?config.model:null});
      if(req.method==='GET'&&pathname==='/api/sources') return send(200,index.sources.map(({text,...s})=>s));
      if(req.method!=='POST'||pathname!=='/api/chat') return send(404,{error:'Not found'});
      const expectedOrigin=origin||`http://${req.headers.host}`;
      if(req.headers.origin && req.headers.origin!==expectedOrigin) return send(403,{error:'Origin not allowed'});
      if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')) return send(415,{error:'JSON required'});
      if(Date.now()-windowStart>60000) {windowStart=Date.now();requestCount=0;}
      if(++requestCount>rateLimit) {res.setHeader('Retry-After','60');return send(429,{error:'Demo request limit reached. Try again in one minute.'});}
      if(Number(req.headers['content-length']||0)>8192) return send(413,{error:'Request too large'});
      const parts=[];let size=0;
      for await(const part of req) {size+=part.length;if(size>8192) {send(413,{error:'Request too large'});return;}parts.push(part);}
      const body=Buffer.concat(parts).toString('utf8');
      let request;
      try {request=JSON.parse(body);} catch {return send(400,{error:'Invalid JSON'});}
      const question=request?.question;
      if(typeof question!=='string'||question.trim().length<3||question.length>1000) return send(422,{error:'Enter a question of 3–1000 characters.'});
      const evidence=evidenceFor(index,question);
      const trace={embedding:index.version,corpusHash:index.corpusHash,hits:evidence.hits.map(h=>({id:h.id,sourceId:h.sourceId,score:Number(h.score.toFixed(6)),start:h.start,end:h.end}))};
      if(evidence.reason) return send(200,{mode:'insufficient-evidence',answer:evidence.reason,sources:[],trace,generationStatus:'not-attempted'});
      if(config.enabled&&generationBusy) return send(429,{error:'One answer is being generated. Please try again shortly.'});
      let result;
      if(config.enabled) generationBusy=true;
      try {result=await generate(question,evidence.sources,config,fetcher);} finally {generationBusy=false;}
      return send(200,{...result,sources:evidence.sources,trace});
    } catch {if(!res.headersSent) send(500,{error:'Request failed. No answer was generated.'});else res.end();}
  });
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const index=await loadIndex(path.resolve(process.env.INDEX_PATH||path.join(root,'data/index.json')));
  const server=createServer(index);
  server.requestTimeout=25000;server.headersTimeout=10000;
  server.listen(Number(process.env.PORT||8080),process.env.HOST||'127.0.0.1',()=>console.log(`DevOps Knowledge Assistant: http://${process.env.HOST||'127.0.0.1'}:${process.env.PORT||8080}`));
  process.on('SIGTERM',()=>server.close());
}
