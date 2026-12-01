(() => {
 const page=location.pathname.replace(/index\.html$/,'');
 const nodes=[...document.querySelectorAll('[data-edit-id]')];
 const originals=new Map(nodes.map(el=>[el.dataset.editId,el.innerHTML]));
 const local=['127.0.0.1','localhost'].includes(location.hostname);
 function rich(text){const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));return esc(text).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');}
 function apply(data){
  for(const [key,v] of Object.entries(data.fonts||{}))if(Number.isFinite(v))document.documentElement.style.setProperty('--size-'+key,v+'px');
  document.querySelectorAll('section').forEach(el=>{for(const key of ['heading','body','entry']){const v=data.sections?.[el.id]?.[key];if(Number.isFinite(v))el.style.setProperty('--section-'+key,v+'px');else el.style.removeProperty('--section-'+key);}});
  for(const el of nodes){const text=data.texts?.[page]?.[el.dataset.editId];const value=typeof text==='string'?rich(text):originals.get(el.dataset.editId);if(el.innerHTML!==value)el.innerHTML=value;}
  window.dispatchEvent(new Event('resize'));
 }
 let last=''; async function refresh(){try{const r=await fetch('/site-settings.json',{cache:'no-store'});if(!r.ok)return;const raw=await r.text();if(raw!==last){apply(JSON.parse(raw));last=raw;}}catch{}}
 refresh();if(local)setInterval(refresh,1000);
 addEventListener('message',e=>{if(local&&e.origin===location.origin&&e.data?.type==='yujel-preview-settings')apply(e.data.settings);});
})();
