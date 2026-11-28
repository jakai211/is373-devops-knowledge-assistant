import {importCorpus} from '../src/retrieval.mjs';
import path from 'node:path';
const index=await importCorpus(path.resolve('corpus'),path.resolve(process.env.INDEX_PATH||'data/index.json'));
console.log(JSON.stringify({event:'import',version:index.version,corpusHash:index.corpusHash,sources:index.sources.length,chunks:index.chunks.length,dimensions:Object.keys(index.idf).length,bytes:Buffer.byteLength(JSON.stringify(index)),timestamp:new Date().toISOString()},null,2));
