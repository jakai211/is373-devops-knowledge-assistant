const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
async function metadata(){
  try {
    const [s,r]=await Promise.all([fetch('./api/status'),fetch('./api/sources')]);
    if(!s.ok||!r.ok)throw Error();
    const status=await s.json(),sources=await r.json();
    $('status').textContent=`${status.sources} source sections · ${status.chunks} chunks · Generation ${status.generation}`;
    if(status.model)$('mode-note').textContent=`Generated answers use ${status.model} through Groq. Your question and public source passages are sent to that provider. Verify each claim against its citation.`;
    $('sources').replaceChildren(...sources.map(s=>{const li=el('li');const a=el('a',s.section);a.href=s.url;li.append(a,el('div',s.license));return li;}));
  }catch{$('status').textContent='Evidence service unavailable. Please try again later.';}
}
function render(question,data){
  $('conversation').querySelector('.empty')?.remove();
  const turn=el('article',undefined,'turn');turn.append(el('p',question,'question'),el('p',data.mode.replaceAll('-',' '),'badge'),el('p',data.answer,'answer'));
  if(data.warning)turn.append(el('p',data.warning));
  for(const s of data.sources){const details=el('details',undefined,'source');details.append(el('summary',`[${s.citation}] ${s.title} — ${s.section}`));
    const a=el('a','Open original documentation');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';
    const snapshot=el('a','Pinned source snapshot');snapshot.href=s.upstreamUrl;snapshot.target='_blank';snapshot.rel='noopener noreferrer';
    details.append(el('pre',s.text),a,el('p',`${s.license} · source ${s.id} · SHA-256 ${s.sha256}`),snapshot);turn.append(details);}
  const trace=el('details',undefined,'trace');trace.append(el('summary','Inspect retrieval trace'),el('pre',JSON.stringify(data.trace,null,2)));turn.append(trace);
  $('conversation').append(turn);turn.scrollIntoView({block:'nearest'});
}
$('chat').addEventListener('submit',async event=>{event.preventDefault();const question=$('question').value.trim();$('error').textContent='';$('send').disabled=true;$('send').textContent='Retrieving…';
  try{const r=await fetch('./api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question})});const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed');render(question,data);$('question').value='';}
  catch(error){$('error').textContent=error.message||'Connection failed. Try again.';}
  finally{$('send').disabled=false;$('send').textContent='Find evidence';$('question').focus();}});
document.querySelectorAll('[data-question]').forEach(button=>button.addEventListener('click',()=>{$('question').value=button.dataset.question;$('question').focus();}));
metadata();
