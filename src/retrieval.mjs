import {createHash} from 'node:crypto';
import {readFile, mkdir, writeFile, rename} from 'node:fs/promises';
import path from 'node:path';

export const VERSION = 'tfidf-word-v1';
export const hash = text => createHash('sha256').update(text).digest('hex');
const stop = new Set('a an the of to for is are was were do does how what can i my me it its in on at and or with from as this that be by which without'.split(' '));
export function tokens(text) {
  return (text.toLowerCase().match(/[a-z0-9]+(?:[._-][a-z0-9]+)*/g) || []).filter(t => !stop.has(t));
}

// Preserve every character and exact offsets. Paragraph boundaries avoid splitting warnings.
// Large paragraphs alone use overlapping word windows. Never truncate source text.
export function chunk(text, limit = 180, overlap = 30) {
  if (limit < 2 || overlap < 0 || overlap >= limit) throw new Error('Invalid chunk settings');
  const paragraphs = [...text.matchAll(/\S[\s\S]*?(?=\n\s*\n|$)/g)];
  const out = [];
  let start = null, end = 0, count = 0;
  const flush = () => { if (start !== null) out.push({start, end, text:text.slice(start,end)}); start=null;count=0; };
  for (const p of paragraphs) {
    const words = [...p[0].matchAll(/\S+/g)];
    if (words.length > limit) {
      flush();
      for(let i=0;i<words.length;i+=limit-overlap) {
        const last=words[Math.min(i+limit,words.length)-1];
        const s=p.index+words[i].index, e=p.index+last.index+last[0].length;
        out.push({start:s,end:e,text:text.slice(s,e)});
        if(i+limit>=words.length) break;
      }
    } else {
      if(count+words.length>limit) flush();
      if(start===null) start=p.index;
      end=p.index+p[0].length;count+=words.length;
    }
  }
  flush();return out;
}

export function embed(text,idf) {
  const counts=Object.create(null);
  for(const t of tokens(text)) if(Object.hasOwn(idf,t)) counts[t]=(counts[t]||0)+1;
  const vector=Object.create(null);
  let norm=0;
  for(const [t,n] of Object.entries(counts)) { const w=(1+Math.log(n))*idf[t];vector[t]=w;norm+=w*w; }
  if(norm) for(const t of Object.keys(vector)) vector[t]/=Math.sqrt(norm);
  return vector;
}
export const cosine=(a,b)=>Object.entries(a).reduce((s,[t,w])=>s+w*(b[t]||0),0);

export async function buildIndex(corpusDir) {
  const manifest=JSON.parse(await readFile(path.join(corpusDir,'manifest.json'),'utf8'));
  if(!Array.isArray(manifest)||manifest.length===0||manifest.length>20) throw new Error('Invalid manifest');
  const sources=[],chunks=[],seen=new Set();
  for(const m of manifest) {
    if(!/^[A-Za-z0-9-]+$/.test(m.id)||seen.has(m.id)) throw new Error('Invalid or duplicate source ID');
    seen.add(m.id);
    if(!/^[A-Za-z0-9-]+\.md$/.test(m.file)) throw new Error('Source path not allowed');
    if(!['Apache-2.0','GPL-2.0-only'].includes(m.license)) throw new Error('Unapproved license');
    const url=new URL(m.url);
    if(url.protocol!=='https:'||!['docs.docker.com','www.kernel.org'].includes(url.hostname)) throw new Error('Unapproved source URL');
    const text=(await readFile(path.join(corpusDir,m.file),'utf8')).replace(/\r\n/g,'\n');
    if(!text.trim()||text.length>100000) throw new Error('Invalid source size');
    const digest=hash(text);
    if(m.sha256 && digest!==m.sha256) throw new Error(`Checksum mismatch: ${m.id}`);
    const source={...m,sha256:digest,text};sources.push(source);
    for(const [i,c] of chunk(text).entries()) chunks.push({...c,id:`${m.id}-${i+1}-${hash(c.text).slice(0,10)}`,sourceId:m.id});
  }
  if(chunks.length>500) throw new Error('Corpus exceeds 500 chunks');
  const df=Object.create(null);
  for(const c of chunks) for(const t of new Set(tokens(c.text))) df[t]=(df[t]||0)+1;
  const idf=Object.fromEntries(Object.entries(df).sort(([a],[b])=>a.localeCompare(b)).map(([t,n])=>[t,Math.log((1+chunks.length)/(1+n))+1]));
  for(const c of chunks) c.vector=embed(c.text,idf);
  const corpusHash=hash(JSON.stringify(sources.map(s=>[s.id,s.sha256,s.upstreamBlob])));
  return {version:VERSION,corpusHash,idf,sources,chunks};
}

export async function importCorpus(corpusDir,indexPath) {
  const index=await buildIndex(corpusDir);
  await mkdir(path.dirname(indexPath),{recursive:true});
  const temporary=`${indexPath}.${process.pid}.tmp`;
  await writeFile(temporary,JSON.stringify(index));
  await rename(temporary,indexPath);
  return index;
}
export async function loadIndex(indexPath) {
  const index=JSON.parse(await readFile(indexPath,'utf8'));
  if(index.version!==VERSION||!index.chunks?.length) throw new Error('Index incompatible or empty; run npm run import');
  return index;
}

export function retrieve(index,question,k=4) {
  if(typeof question!=='string'||question.trim().length<3||question.length>1000) throw new Error('Question must contain 3–1000 characters');
  const vector=embed(question,index.idf);
  const ranked=index.chunks.map(c=>({...c,score:cosine(vector,c.vector)}))
    .filter(c=>c.score>=0.10).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,k);
  return ranked.map(({vector,...c})=>c);
}
export function keywordBaseline(index,question,k=4) {
  const q=new Set(tokens(question));
  return index.chunks.map(c=>({id:c.id,sourceId:c.sourceId,score:[...new Set(tokens(c.text))].filter(t=>q.has(t)).length}))
    .filter(c=>c.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,k);
}

export function evidenceFor(index,question) {
  const ranked=retrieve(index,question);
  // Keep weaker lexical overlaps out of answer context when a closer match exists.
  const minimumRelativeScore=(ranked[0]?.score ?? 0) * 0.5;
  const hits=ranked.filter(hit=>hit.score>=minimumRelativeScore);
  // These public technical documents cannot establish personal secrets or live host state.
  const personal=/\b(password|secret|api.?key|credential)\b/i.test(question)
    || /\b(my|our)\s+(server|droplet|host)\b/i.test(question);
  if(personal||!hits.length) return {hits:[],sources:[],reason:personal?'This public corpus cannot verify private credentials or your server state.':'No sufficiently matching evidence was found in this small corpus.'};
  // Return full bounded parent sections, so a nearby version warning is never silently omitted.
  const sources=[...new Set(hits.map(h=>h.sourceId))].map((id,i)=>{
    const s=index.sources.find(s=>s.id===id);
    return {citation:`S${i+1}`,id:s.id,title:s.title,section:s.section,url:s.url,upstreamUrl:s.upstreamUrl,upstreamBlob:s.upstreamBlob,sha256:s.sha256,license:s.license,text:s.text};
  });
  return {hits,sources,reason:null};
}
