/* Rebody London: follow the site's saved language (rb3_lang) when the visitor arrives without choosing */
(function(){try{var l=localStorage.getItem('rb3_lang');var en=document.documentElement.lang==='en';
if(!sessionStorage.getItem('rb_dv_pick')){if(l&&l!=='ar'&&!en){location.replace('en.html'+location.hash);}else if(l==='ar'&&en){location.replace('index.html'+location.hash);}}
document.querySelectorAll('.lang-pill').forEach(function(a){a.addEventListener('click',function(){try{sessionStorage.setItem('rb_dv_pick','1')}catch(e){}})});}catch(e){}})();
