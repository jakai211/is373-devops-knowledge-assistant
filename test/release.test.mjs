import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,cp,readFile,writeFile,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import {buildIndex,importCorpus} from '../src/retrieval.mjs';

test('source permissions reject unapproved license and nonallowlisted citation host',async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'rag-permission-'));
  try{await cp('corpus',dir,{recursive:true});const manifest=JSON.parse(await readFile(path.join(dir,'manifest.json'),'utf8'));
    for(const [key,value,pattern] of [['license','All rights reserved',/license/],['url','https://example.com/private',/URL/]]){
      const changed=structuredClone(manifest);changed[0][key]=value;await writeFile(path.join(dir,'manifest.json'),JSON.stringify(changed));await assert.rejects(buildIndex(dir),pattern);
    }
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('persisted import can be queried in a separate process without reimport',async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'rag-restart-'));
  try{const indexPath=path.join(dir,'index.json');const original=await importCorpus('corpus',indexPath);
    const program="import {loadIndex,evidenceFor} from './src/retrieval.mjs';const i=await loadIndex(process.argv[1]);console.log(JSON.stringify({hash:i.corpusHash,chunks:i.chunks.length,sources:evidenceFor(i,'Docker exit status 127').sources.map(s=>s.id)}));";
    const result=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',program,indexPath],{encoding:'utf8'}));
    assert.equal(result.hash,original.corpusHash);assert.equal(result.chunks,original.chunks.length);assert.ok(result.sources.includes('D1-exit'));
  }finally{await rm(dir,{recursive:true,force:true});}
});
