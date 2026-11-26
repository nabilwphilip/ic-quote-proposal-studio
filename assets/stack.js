// Runs before first paint: apply the saved appearance (avoids a light/dark flash).
try{var th=localStorage.getItem('ic-theme');if(th==='light'||th==='dark')document.documentElement.dataset.theme=th}catch(e){}
// Mobile tables: label each cell with its column header (used by the .stack card layout).
new MutationObserver(function(){document.querySelectorAll('.stack td:not([data-l])').forEach(function(c){var i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;var h=c.closest('table').rows[0].cells[i];c.dataset.l=h?h.textContent:''})}).observe(document,{childList:true,subtree:true});
