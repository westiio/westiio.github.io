const root=document.documentElement;
try {root.lang=localStorage.getItem('yujel-language')==='zh-CN'?'zh-CN':'en'; root.dataset.theme=localStorage.getItem('yujel-theme')==='dark'?'dark':'light';} catch {}
const button=document.querySelector('#article-language');
function label(){button.setAttribute('aria-label',root.lang==='en'?'切换为中文':'Switch to English');} label();
button.addEventListener('click',()=>{root.lang=root.lang==='en'?'zh-CN':'en';try{localStorage.setItem('yujel-language',root.lang);}catch{} label();});
