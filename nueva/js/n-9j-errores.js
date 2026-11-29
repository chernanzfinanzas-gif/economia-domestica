/* APP NUEVA · REGISTRO DE ERRORES (29-nov-2026, Carlos: «quiero el registro de errores»).
   Hasta hoy los fallos de programa pasaban en silencio: los del dividendo de Atresmedia, Colonial y Cevasa en «Seguimiento» o
   la retención de Mapfre los vio Carlos mirando la pantalla. Esta pieza apunta cada fallo que la app NO controla:
   · errores sueltos del programa (window.onerror) y promesas que fallan sin que nadie lo recoja (unhandledrejection);
   · lo que la propia app ya marca como error en la consola (console.error con un error dentro).
   No ve lo que la app se traga en silencio (los catch vacíos): para eso habría que tocar cada sitio.
   Cada fallo distinto es UNA línea con: qué pasó, en qué pantalla y fichero, cuántas veces, primera y última vez y aparato.
   Se guarda en los datos de Drive (DB.errores, los 60 últimos), se ve en Sistema › Tareas y en una pastilla del Panel, y la copia
   de avisos para el correo de la noche (n-73a) lleva los de los dos últimos días. Lo que Carlos marca como revisado deja de contar. */
(function(){
  if(window._nErrOn) return; window._nErrOn=true;
  var MAX=60, buf=[], dentro=false, ultSave=0, tSave=null;
  function aparato(){ try{ return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?'móvil':'PC'; }catch(e){ return ''; } }
  function vista(){ try{ var v=document.querySelector('.view.active'); return v?v.id.replace('view-',''):''; }catch(e){ return ''; } }
  function donde(st){ var m=/nueva\/js\/([\w.-]+\.js)[^:\s)]*:(\d+)/.exec(String(st||'')); return m?m[1]+' l.'+m[2]:''; }
  function ruido(msg,src){
    if(!msg) return true;
    if(/ResizeObserver loop|^Script error\.?$|NetworkError|Failed to fetch|Load failed|chrome-extension|moz-extension|safari-extension|AbortError|The user aborted|cancelled/i.test(msg)) return true;
    if(src&&/^https?:/.test(src)&&!/\/nueva\//.test(src)&&src.indexOf(location.origin)!==0) return true;   /* fuera de la app (Google, extensiones) */
    return false; }
  function apuntar(tipo,msg,st,src){
    if(dentro) return; dentro=true;
    try{ msg=String(msg||'').replace(/\s+/g,' ').trim().slice(0,300); if(!ruido(msg,src)){
        var d=donde(st)||String(src||'').replace(/^.*\/nueva\//,'').replace(/\?.*$/,'');
        buf.push({k:(tipo+'|'+msg+'|'+d).slice(0,420),tipo:tipo,msg:msg,donde:d,vista:vista(),aparato:aparato(),cuando:new Date().toISOString()});
        volcar(); } }catch(e){}
    dentro=false; }
  function volcar(){
    if(!buf.length||typeof DB==='undefined'||!DB) return;
    var L=DB.errores=Array.isArray(DB.errores)?DB.errores:[], cambio=false;
    buf.splice(0).forEach(function(e){ var x=L.filter(function(y){ return y.k===e.k; })[0];
      if(x){ x.n=(x.n||1)+1; x.ultimo=e.cuando; x.vista=e.vista; x.aparato=e.aparato; if(x.revisado){ delete x.revisado; } }
      else L.push({k:e.k,tipo:e.tipo,msg:e.msg,donde:e.donde,vista:e.vista,aparato:e.aparato,n:1,primero:e.cuando,ultimo:e.cuando});
      cambio=true; });
    if(!cambio) return;
    L.sort(function(a,b){ return a.ultimo<b.ultimo?1:-1; }); if(L.length>MAX) L.length=MAX;
    /* guardar sin agobiar: como mucho una vez cada 2 minutos por culpa de los errores */
    var ahora=Date.now(), esp=Math.max(0,120000-(ahora-ultSave));
    clearTimeout(tSave); tSave=setTimeout(function(){ ultSave=Date.now(); try{ if(typeof scheduleSave==='function') scheduleSave(); }catch(e){} try{ if(window.nAvcProgramar) window.nAvcProgramar(); }catch(e){} },esp);
    try{ pintarTarjeta(); }catch(e){}
    clearTimeout(window._nErrRP); window._nErrRP=setTimeout(function(){ try{ if(typeof renderInformeBlock==='function'){ var st=document.getElementById('panelEstadoStrip'); if(st) st.remove(); renderInformeBlock(); } }catch(e){} },2500); }

  window.addEventListener('error',function(ev){ try{ if(ev&&ev.target&&ev.target!==window&&(ev.target.src||ev.target.href)) return;   /* fichero que no carga: no es un fallo de programa */
      apuntar('error',ev.message||(ev.error&&ev.error.message),ev.error&&ev.error.stack,ev.filename); }catch(e){} },true);
  window.addEventListener('unhandledrejection',function(ev){ try{ var r=ev&&ev.reason; apuntar('promesa',(r&&r.message)||String(r),r&&r.stack,''); }catch(e){} });
  try{ var cErr=console.error; console.error=function(){ try{ var a=[].slice.call(arguments), e=a.filter(function(x){ return x instanceof Error; })[0];
        if(e){ var pre=a.filter(function(x){ return typeof x==='string'; }).join(' '); apuntar('consola',(pre?pre+': ':'')+e.message,e.stack,''); } }catch(_){}
      return cErr.apply(console,arguments); }; }catch(e){}
  var iv=setInterval(function(){ if(typeof DB!=='undefined'&&DB&&DB.movimientos){ clearInterval(iv); volcar(); } },1000);

  /* ---------- para el resto de la app ---------- */
  window.nErrores=function(dias){ var L=(typeof DB!=='undefined'&&DB&&Array.isArray(DB.errores))?DB.errores:[], lim=dias?new Date(Date.now()-dias*864e5).toISOString():'';
    return L.filter(function(x){ return !x.revisado&&(!lim||x.ultimo>=lim); }); };

  /* ---------- tarjeta en Sistema › Tareas ---------- */
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function fh(s){ try{ var d=new Date(s); return d.toLocaleDateString('es-ES',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}); }catch(e){ return s||''; } }
  function pintarTarjeta(){
    var sec=document.getElementById('view-monitor'); if(!sec||typeof DB==='undefined'||!DB) return;
    var b=document.getElementById('nErrCard'); if(!b){ b=document.createElement('div'); b.id='nErrCard'; b.className='pos-blk n-blk open'; sec.insertBefore(b,sec.firstChild); }
    var L=(DB.errores||[]), A=L.filter(function(x){ return !x.revisado; }), R=L.length-A.length;
    var h='<div class="pos-blk-h"><b>🐞 Registro de errores de la app</b> <span class="n-mu">'+(A.length?A.length+' sin revisar':'ninguno sin revisar')+(R?' · '+R+' revisados':'')+'</span></div><div class="pos-blk-b">';
    if(!A.length) h+='<div class="n-mu" style="padding:6px 0">Sin fallos de programa pendientes. Aquí sale cada fallo que la app no controla; los que la app se traga en silencio no llegan.</div>';
    else h+='<div class="nf-tw"><table class="nf-t"><tr><th>Última vez</th><th>Veces</th><th>Qué pasó</th><th>Dónde</th><th>Aparato</th></tr>'+A.map(function(x){
        return '<tr><td>'+esc(fh(x.ultimo))+'</td><td>'+(x.n||1)+'</td><td>'+esc(x.msg)+'</td><td>'+esc((x.vista?'pantalla '+x.vista:'')+(x.donde?' · '+x.donde:''))+'</td><td>'+esc(x.aparato)+'</td></tr>'; }).join('')+'</table></div>'+
      '<div style="margin-top:6px"><button class="btn sm" data-nerrok="1">✓ Marcar todos como revisados</button> <span class="n-mu">Si vuelve a pasar, vuelve a salir.</span></div>';
    b.innerHTML=h+'</div>'; }
  document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('[data-nerrok]'); if(!t) return;
    (DB.errores||[]).forEach(function(x){ x.revisado=new Date().toISOString(); }); try{ if(typeof scheduleSave==='function') scheduleSave(); }catch(_){} pintarTarjeta();
    try{ if(window.nAvcProgramar) window.nAvcProgramar(); }catch(_){} });
  (function enganchar(n){ if(typeof activarVista!=='function'||document.readyState!=='complete'){ if(n<120) setTimeout(function(){ enganchar(n+1); },500); return; }
    var oAV=activarVista; activarVista=function(v){ var r=oAV.apply(this,arguments); if(v==='monitor'){ try{ pintarTarjeta(); }catch(e){} } return r; }; })(0);
})();
