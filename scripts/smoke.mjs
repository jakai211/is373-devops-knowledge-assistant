import assert from 'node:assert/strict';
const base=process.env.SMOKE_URL||'http://127.0.0.1:8080';
let ready=false;
for(let i=0;i<30;i++){try{const r=await fetch(base+'/api/status');if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,1000));}
assert.ok(ready,'Service did not become ready');
const r=await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'What does Docker exit status 127 mean?'})});
assert.equal(r.status,200);const d=await r.json();assert.equal(d.mode,'retrieval-only');assert.ok(d.sources.some(s=>s.id==='D1-exit'));console.log('PASS: running service returned source-backed excerpts; generation disabled.');
