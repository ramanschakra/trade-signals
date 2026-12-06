window.track=function(tool,event,meta){try{navigator.sendBeacon('/api/track',new Blob([JSON.stringify({tool,event,meta})],{type:'application/json'}))}catch(e){}};
window.esc=function(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))};
