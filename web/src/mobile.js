'use strict';
// A staged boot may finish after the window load event.
if(!document.body.dataset.server&&'serviceWorker' in navigator&&location.protocol==='https:'){
 const install25=()=>navigator.serviceWorker.register('./sw.js').catch(()=>{});
 if(document.readyState==='complete')install25();
 else window.addEventListener('load',install25,{once:true})
}
