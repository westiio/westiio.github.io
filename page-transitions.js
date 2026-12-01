(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const key='yujel-home-scroll';
 const home=location.pathname==='/'||location.pathname==='/index.html';
 let leaving=false;
 function restore(){
  document.documentElement.classList.remove('page-leaving');leaving=false;
  try{if(home&&sessionStorage.getItem('yujel-return-home')==='1'){
   sessionStorage.removeItem('yujel-return-home');
   const y=Number(sessionStorage.getItem(key));
   requestAnimationFrame(()=>scrollTo({top:y||0,behavior:'instant'}));
  }}catch{}
 }
 addEventListener('pageshow',restore);
 document.addEventListener('click',event=>{
  const a=event.target.closest('a[href]');
  if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
  const url=new URL(a.href,location.href);
  if(url.origin!==location.origin||!['http:','https:'].includes(url.protocol)||url.pathname===location.pathname&&url.search===location.search)return;
  if(!/\/$|\.html$/.test(url.pathname))return;
  try{if(home)sessionStorage.setItem(key,String(scrollY));else if((url.pathname==='/'||url.pathname==='/index.html')&&url.hash==='#writing')sessionStorage.setItem('yujel-return-home','1');}catch{}
  if(reduced.matches)return;
  event.preventDefault();if(leaving)return;leaving=true;
  document.documentElement.classList.add('page-leaving');
  setTimeout(()=>location.assign(url.href),140);
 });
})();
