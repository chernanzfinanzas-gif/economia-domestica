/* ============================================================
   EVOLUCIÓN DEL DIVIDENDO  (pestaña, sustituye a la antigua)
   Fuente: dividendos.json (exportado del Excel "Calendario por
   Empresa"). Es la ÚNICA fuente del dividendo por acción para la
   app: Radar, Simulador y métricas leen de aquí.

   Vista: selector de AÑO (con años FUTUROS proyectables) + chips
   de GRUPO aditivos + listado ordenado por prioridad. Fila plegada
   (empresa · dividendo total BRUTO · RPD · junta) y desplegada
   (pagos + presentación de resultados).

   Años futuros: DPA = año anterior × (1 + % crecimiento). Cada
   empresa se puede "pisar" a mano (override). Sin límite de años.
   Estos valores alimentan el Simulador (evoDpaProyectado).
   ============================================================ */

var _evoData = null;          /* {schemaVersion, actualizado, years, empresas[]} */
var _evoIndex = {};           /* ticker -> registro */
var _evoYear = null;          /* año seleccionado */
var _evoGroups = {};          /* filtros de grupo activos (aditivo) */
var _evoBusca = {q:''};
var _evoOpen = {};            /* filas desplegadas: ticker -> true */
var _evoEdit = {};            /* ticker -> modo edición de dividendos abierto */
var _evoScrollTo = null;      /* ticker cuya fila hay que dejar a la vista tras re-render */

function _evoCargar(){
  if(_evoData) return Promise.resolve(_evoData);
  return fetch('dividendos.json',{cache:'no-store'})
    .then(function(r){ return r.ok?r.json():null; })
    .then(function(j){
      _evoData = j || {years:[],empresas:[]};
      _evoIndex = {};
      (_evoData.empresas||[]).forEach(function(e){ _evoIndex[(e.ticker||'').toUpperCase()]=e; });
      return _evoData;
    })
    .catch(function(){ _evoData={years:[],empresas:[]}; return _evoData; });
}

/* ===== CAPA EDITABLE (DB.divData) sobre la base dividendos.json =====
   Tus altas/ediciones viven en DB.divData y MANDAN sobre el Excel (que queda de base).
   DB.divData[T] = { paga?, nombre?, moneda?, domicilioFiscal?, nota?,
     anios:{ [year]:{ junta, presentacionResultados, naturaleza, dpaBruto?, dpaNeto?,
                      pagos:[{exDiv,pago,bruto,neto,tipo}] } } }
   Si el total (dpaBruto/dpaNeto) no se fija a mano, se suma de los pagos. */
function _evoStore(){ DB.divData=DB.divData||{}; return DB.divData; }
function _evoOv(t){ return (DB.divData||{})[(t||'').toUpperCase()]||null; }
function _evoOvYear(t,year){ var o=_evoOv(t); return (o&&o.anios&&o.anios[String(year)])||null; }
function _evoEnsure(t,year){ var s=_evoStore(); var T=(t||'').toUpperCase(); s[T]=s[T]||{}; if(year==null) return s[T]; s[T].anios=s[T].anios||{}; s[T].anios[String(year)]=s[T].anios[String(year)]||{}; var _ay=s[T].anios[String(year)]; /* [31-oct-2026] tocarlo a mano lo hace TUYO: si seguía marcado «de origen Excel», el refresco desde dividendos.json lo pisaba al instante y no dejaba cambiar nada */ if(_ay.origenExcel===true) _ay.origenExcel=false; return _ay; }
function _evoPagosSeedBase(t,year){ var ay=_evoEnsure(t,year); if(!ay.pagos){ var T=(t||'').toUpperCase(); var base=(_evoIndex[T]&&_evoIndex[T].anios)?_evoIndex[T].anios[String(year)]:null; ay.pagos=(base&&base.pagos)?base.pagos.map(function(p){ return {exDiv:p.exDiv||'',pago:p.pago||'',bruto:num(p.bruto),neto:num(p.neto),tipo:p.tipo||''}; }):[]; } return ay.pagos; }
/* [31-dic-2026 · cambio de año, fallo 1 bis] El primer pago confirmado de un año en curso vacío borraba los demás: el anuncio
   de la CNMV (o el pago anotado a mano) creaba UN pago y el total del año pasaba a ser ese pago (Mapfre 2027: 0,11 € en vez de
   0,11 + 0,084). Ahora, si el año en curso está SIN PUBLICAR, antes de tocarlo se rellena con los pagos PREVISTOS del año —la
   anotación de Carlos (Anotar) o los ordinarios del año anterior × el % de crecimiento—, marcados «previsto». Después el
   anuncio sustituye solo al suyo y el resto sigue previsto. */
function _evoPagosSeed(t,year){
  var ay=_evoEnsure(t,year), nuevo=!ay.pagos, sp=nuevo && +year===new Date().getFullYear() && _evoSinPublicar(t,+year);
  _evoPagosSeedBase(t,year);
  if(sp && !ay.pagos.length && window.nAnotar && typeof window.nAnotar.pagosDe==='function'){
    var P=[]; try{ P=window.nAnotar.pagosDe(t,+year)||[]; }catch(e){ P=[]; }
    if(P.length){
      ay.pagos=P.map(function(p){ var b=_evoRound(p.bruto,4); return {exDiv:p.exDiv||'',pago:p.pago||'',bruto:b,neto:_evoNeto(b),tipo:p.tipo||'',previsto:p.estado!=='k'}; });
      var tot=_evoRound(ay.pagos.reduce(function(s,q){ return s+num(q.bruto); },0),4);
      ay.dpaBruto=tot; ay.dpaNeto=_evoNeto(tot); ay.totalPrevisto=ay.pagos.some(function(q){ return q.previsto; });
    }
  }
  return ay.pagos;
}
function _evoClean(t){ var s=DB.divData||{}; var T=(t||'').toUpperCase(); var o=s[T]; if(!o) return;
  if(o.anios){ Object.keys(o.anios).forEach(function(y){ var ay=o.anios[y]||{};
    var vacio=(!ay.pagos||!ay.pagos.length)&&!ay.junta&&!ay.presentacionResultados&&!ay.naturaleza&&!ay.notaTotal&&(ay.dpaBruto==null||ay.dpaBruto==='')&&(ay.dpaNeto==null||ay.dpaNeto==='');
    if(vacio) delete o.anios[y]; }); if(!Object.keys(o.anios).length) delete o.anios; }
  var top=(o.nombre||o.moneda||o.domicilioFiscal||o.nota||o.paga!=null);
  if(!top && !o.anios) delete s[T];
}
function _evoSave(t){ _evoClean(t); if(typeof scheduleSave==='function')scheduleSave(); renderEvoDiv(); }
function _evoHoy(){ try{ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }catch(e){ return ''; } }
/* Ajusta la altura de #evoApp para llenar el viewport: cabecera y pie fijos, solo la tabla scrollea. */
function _evoFit(){ var h=document.getElementById('evoApp'); if(!h||!h.getBoundingClientRect)return; if(window.innerWidth<=960){ h.style.display=''; h.style.height=''; return; } var top=h.getBoundingClientRect().top; var v=window.innerHeight-top-4; if(v>170){ h.style.display='flex'; h.style.flexDirection='column'; h.style.height=v+'px'; } else { h.style.display=''; h.style.height=''; } }
/* MIGRACIÓN Excel → app (una sola vez): registra dividendos.json en DB.divData para
   trabajar 100% en la app y poder replicar/exportar. No pisa ediciones existentes. */
/* 27-oct-2026 · firma de un año "de origen Excel" para saber si dividendos.json trae algo nuevo
   que aún no ha llegado a tu copia local (antes, una vez migrada una empresa, una corrección
   posterior en dividendos.json dejaba de verse para siempre en la app). */
function _evoPagoSig(p){ return (p.exDiv||'')+'|'+(p.pago||'')+'|'+_evoRound(p.bruto,4)+'|'+(p.tipo||'')+'|'+(p.clase||''); }
function _evoAnioSig(a){
  var camposNum=['dpaBruto','dpaNeto','nPagos','racha','primaAsistencia','deltaPct'];
  var camposTxt=['junta','presentacionResultados','naturaleza'];
  var pagos=(a.pagos||[]).map(_evoPagoSig).sort().join(';');
  var nums=camposNum.map(function(f){ return a[f]==null?'':_evoRound(a[f],4); }).join('|');
  var txts=camposTxt.map(function(f){ return a[f]||''; }).join('|');
  return pagos+'§'+nums+'§'+txts;
}
function _evoMigrar(){
  var src=(_evoData&&_evoData.empresas)||[];
  if(!src.length) return false;   /* si aún no cargó, reintenta en el próximo render */
  DB.divData=DB.divData||{};
  var tocado=false;
  src.forEach(function(e){
    var T=(e.ticker||'').toUpperCase(); if(!T) return;
    var d=DB.divData[T]=DB.divData[T]||{};
    ['nombre','moneda','domicilioFiscal','clasificacion','origen','nota'].forEach(function(f){ if((d[f]==null||d[f]==='')&&e[f]!=null&&e[f]!=='') d[f]=e[f]; });
    if(d.paga==null&&e.paga!=null) d.paga=!!e.paga;
    if(d.origenExcel==null) d.origenExcel=true;
    d.anios=d.anios||{};
    Object.keys(e.anios||{}).forEach(function(y){
      var ay=e.anios[y]||{}; var ny={};
      ['dpaBruto','dpaNeto','junta','presentacionResultados','naturaleza','nPagos','racha','primaAsistencia','deltaPct'].forEach(function(f){ if(ay[f]!=null) ny[f]=ay[f]; });
      ny.pagos=(ay.pagos||[]).map(function(p){ return {exDiv:p.exDiv||'',pago:p.pago||'',bruto:num(p.bruto),neto:num(p.neto),tipo:p.tipo||'',clase:p.clase||'',previsto:!!p.previsto}; });
      var existente=d.anios[y];
      if(existente){
        /* si tú lo tocaste a mano (origenExcel ya no es true), no se pisa nunca */
        if(existente.origenExcel!==true) return;
        /* si es igual que lo que ya tienes, no hay nada que refrescar */
        if(_evoAnioSig(ny)===_evoAnioSig(existente)) return;
        /* conserva lo que solo existe como anotación tuya sobre el total (no viene del Excel) */
        if(existente.totalPrevisto!=null) ny.totalPrevisto=existente.totalPrevisto;
        if(existente.notaTotal!=null) ny.notaTotal=existente.notaTotal;
      }
      if(ny.totalPrevisto==null) ny.totalPrevisto=false;   /* lo del Excel es histórico/confirmado */
      ny.origenExcel=true;
      d.anios[y]=ny;
      tocado=true;
    });
  });
  DB.divDataMigrado=1;
  if(tocado&&typeof scheduleSave==='function') scheduleSave();
  return tocado;
}
/* Suma de pagos (bruto/neto) y de los confirmados (con fechas y no previstos). */
function _evoSumaPagos(a){
  var b=0,n=0,bc=0,nc=0,nprev=0;
  ((a&&a.pagos)||[]).forEach(function(p){ var pb=num(p.bruto),pn=num(p.neto); b+=pb; n+=pn;
    var conf=(!p.previsto && p.exDiv && p.pago); if(conf){ bc+=pb; nc+=pn; } else nprev++; });
  return {bruto:_evoRound(b,4),neto:_evoRound(n,4),brutoConf:_evoRound(bc,4),netoConf:_evoRound(nc,4),nPrev:nprev};
}
/* Exporta DB.divData a dividendos.json (para regenerar el Excel). Descarga en el navegador. */
function evoExportarJSON(){
  var yset={}; var empresas=Object.keys(DB.divData||{}).sort().map(function(T){
    var d=DB.divData[T]||{}; var e={ticker:T,nombre:d.nombre||T,clasificacion:d.clasificacion||'',moneda:d.moneda||'',domicilioFiscal:d.domicilioFiscal||'',origen:d.origen||'',nota:d.nota||'',paga:!!d.paga,anios:{}};
    Object.keys(d.anios||{}).forEach(function(y){ yset[y]=1; var ay=d.anios[y]||{};
      e.anios[y]={dpaBruto:(ay.dpaBruto!=null?num(ay.dpaBruto):null),dpaNeto:(ay.dpaNeto!=null?num(ay.dpaNeto):null),nPagos:(ay.pagos||[]).length,naturaleza:ay.naturaleza||'',junta:ay.junta||'',presentacionResultados:ay.presentacionResultados||'',primaAsistencia:(ay.primaAsistencia!=null?num(ay.primaAsistencia):null),racha:(ay.racha!=null?num(ay.racha):null),totalPrevisto:!!ay.totalPrevisto,notaTotal:ay.notaTotal||'',
        pagos:(ay.pagos||[]).map(function(p){ return {exDiv:p.exDiv||'',pago:p.pago||'',bruto:num(p.bruto),neto:num(p.neto),tipo:p.tipo||'',previsto:!!p.previsto}; })}; });
    return e;
  });
  var out={schemaVersion:2,actualizado:_evoHoy(),years:Object.keys(yset).map(Number).sort(function(a,b){return a-b;}),empresas:empresas};
  try{ var blob=new Blob([JSON.stringify(out,null,1)],{type:'application/json'}); var url=URL.createObjectURL(blob); var el=document.createElement('a'); el.href=url; el.download='dividendos.json'; document.body.appendChild(el); el.click(); setTimeout(function(){ document.body.removeChild(el); URL.revokeObjectURL(url); },200); }catch(e){ alert('No se pudo exportar: '+e); }
}
/* Clave de tipos de dividendo: código real (Investing/Excel) -> etiqueta + definición + color. */
var _EVO_TIPO_INFO={
  'I':               {label:'A cuenta',            def:'anticipo pagado durante el ejercicio, antes del cierre', bg:'#dbeafe', fg:'#1e40af'},
  'a cuenta':        {label:'A cuenta',            def:'anticipo pagado durante el ejercicio, antes del cierre', bg:'#dbeafe', fg:'#1e40af'},
  'F':               {label:'Complementario',      def:'pago que cierra el ejercicio; complementa al/los a cuenta', bg:'#dcfce7', fg:'#166534'},
  'complementario':  {label:'Complementario',      def:'pago que cierra el ejercicio; complementa al/los a cuenta', bg:'#dcfce7', fg:'#166534'},
  'o':               {label:'Otros',               def:'clasificación «otros» de Investing', bg:'#e2e8f0', fg:'#334155'},
  'ordinario':       {label:'Ordinario',           def:'pago ordinario recurrente', bg:'#e2e8f0', fg:'#334155'},
  'scrip':           {label:'Scrip / flexible',    def:'en acciones o efectivo a elección del accionista', bg:'#ede9fe', fg:'#5b21b6'},
  'extraordinario':  {label:'Extraordinario',      def:'pago puntual no recurrente', bg:'#fef3c7', fg:'#92400e'},
  'especial':        {label:'Especial',            def:'pago especial puntual', bg:'#fef3c7', fg:'#92400e'},
  'B':               {label:'Bonus',               def:'dividendo extra sobre el ordinario', bg:'#ffe4e6', fg:'#9f1239'},
  'prima':           {label:'Prima',               def:'prima (p. ej. de asistencia a junta)', bg:'#fae8ff', fg:'#86198f'},
  'prima junta':     {label:'Prima de junta',      def:'prima de asistencia a la junta de accionistas', bg:'#fae8ff', fg:'#86198f'},
  'prima/I':         {label:'Prima + a cuenta',    def:'prima combinada con dividendo a cuenta', bg:'#fae8ff', fg:'#86198f'},
  'reduccion capital':{label:'Reducción de capital',def:'retribución vía devolución/reducción de capital', bg:'#fce7f3', fg:'#9d174d'},
  'reducción capital':{label:'Reducción de capital',def:'retribución vía devolución/reducción de capital', bg:'#fce7f3', fg:'#9d174d'},
  'unico':           {label:'Único',               def:'pago único anual', bg:'#fae8ff', fg:'#86198f'},
  'único':           {label:'Único',               def:'pago único anual', bg:'#fae8ff', fg:'#86198f'},
  'previsto':        {label:'Previsto',            def:'pago previsto, aún sin confirmar', bg:'#fff7ed', fg:'#c2410c'},
  'anomalo':         {label:'Anómalo',             def:'dato marcado como anómalo, revisar', bg:'#fee2e2', fg:'#991b1b'},
  'anómalo':         {label:'Anómalo',             def:'dato marcado como anómalo, revisar', bg:'#fee2e2', fg:'#991b1b'},
  '12M':             {label:'Anual',               def:'frecuencia: un pago al año', bg:'#f1f5f9', fg:'#475569'},
  '6M':              {label:'Semestral',           def:'frecuencia: pago semestral', bg:'#f1f5f9', fg:'#475569'},
  '3M':              {label:'Trimestral',          def:'frecuencia: pago trimestral', bg:'#f1f5f9', fg:'#475569'},
  '':                {label:'Sin clasificar',      def:'sin tipo asignado', bg:'#f1f5f9', fg:'#94a3b8'}
};
function _evoTipoInfo(code){ var k=(code==null?'':(''+code)).trim(); if(_EVO_TIPO_INFO[k]) return _EVO_TIPO_INFO[k]; var lk=k.toLowerCase(); if(_EVO_TIPO_INFO[lk]) return _EVO_TIPO_INFO[lk]; return {label:(k||'—'), def:'', bg:'#f1f5f9', fg:'#475569'}; }
/* 27-oct-2026 · Carlos: la etiqueta visible debe ser ordinario / extraordinario recurrente /
   extraordinario no recurrente / prima asistencia — nunca el código crudo (I, F, o, —). Si el pago
   ya tiene "clase" (ordinario/recurrente/puntual, que es lo que trae el método), se usa esa; si no
   (dato antiguo sin tocar), se cae al código de "tipo" de siempre, por compatibilidad. */
var _EVO_CLASE_INFO={
  'ordinario':  {label:'Ordinario',                     def:'pago ordinario recurrente', bg:'#e2e8f0', fg:'#334155'},
  'recurrente': {label:'Extraordinario recurrente',      def:'pago extra que se repite ejercicio tras ejercicio', bg:'#fef3c7', fg:'#92400e'},
  'puntual':    {label:'Extraordinario puntual',         def:'venta de un activo o caja acumulada: fuera del dividendo recurrente', bg:'#fee2e2', fg:'#9f1239'}
};
function _evoTipoBadge(tipo,previsto,clase){
  var ci=clase?_EVO_CLASE_INFO[(''+clase).toLowerCase()]:null;
  var raw, inf, tip;
  if(ci){ raw=ci.label; inf=ci; tip=ci.label+(ci.def?(' — '+ci.def):''); }
  else {
    /* dato de prima de asistencia u otro "tipo" especial sin clase: se mantiene el nombre completo si ya es legible */
    var esTexto=(tipo!=null&&tipo!==''&&(''+tipo).length>2);
    inf=_evoTipoInfo(tipo);
    raw=esTexto?inf.label:((tipo==null||tipo==='')?'—':(''+tipo));
    tip=inf.label+(inf.def?(' — '+inf.def):'');
  }
  var h='<span title="'+_evoEsc(tip)+'" style="font-size:9px;font-weight:700;background:'+inf.bg+';color:'+inf.fg+';padding:1px 6px;border-radius:6px;cursor:help">'+_evoEsc(raw)+'</span>';
  if(previsto) h+=' <span title="Pago previsto, aún sin confirmar" style="font-size:9px;font-weight:700;background:#fff7ed;color:#c2410c;padding:1px 5px;border-radius:6px;cursor:help">previsto</span>';
  return h;
}
/* Leyenda desplegable (nativa <details>): clave de todos los tipos. */
function _evoClaveHTML(){
  var clases=['I','F','o','scrip','extraordinario','especial','B','prima','prima junta','reducción capital','único','previsto','anómalo',''];
  var frec=['12M','6M','3M'];
  var pill=function(code){ var inf=_evoTipoInfo(code); return '<span style="display:inline-flex;gap:6px;align-items:baseline;margin:2px 12px 2px 0;font-size:11px"><span style="font-size:9px;font-weight:700;background:'+inf.bg+';color:'+inf.fg+';padding:1px 6px;border-radius:6px">'+_evoEsc(code||'—')+'</span><span style="color:#475569"><b>'+_evoEsc(inf.label)+'</b>'+(inf.def?(' · '+_evoEsc(inf.def)):'')+'</span></span>'; };
  return '<details style="margin:2px 0 6px;border:1px solid var(--line);border-radius:8px;background:#f8fafc">'
    +'<summary style="cursor:pointer;padding:6px 10px;font-size:12px;font-weight:700;color:#1f3d6b">❔ Clave de tipos de dividendo</summary>'
    +'<div style="padding:2px 10px 10px">'
    +'<div style="font-size:11px;font-weight:700;color:#64748b;margin:4px 0 2px">Clase</div><div>'+clases.map(pill).join('')+'</div>'
    +'<div style="font-size:11px;font-weight:700;color:#64748b;margin:8px 0 2px">Frecuencia <span style="font-weight:400;color:#94a3b8">(algunos registros la anotan en el mismo campo)</span></div><div>'+frec.map(pill).join('')+'</div>'
    +'<div style="font-size:10.5px;color:#94a3b8;margin-top:8px">Pasa el cursor por encima de cualquier etiqueta de tipo en la tabla para ver su significado.</div>'
    +'</div></details>';
}
/* Control: total declarado vs suma de pagos (con previsión y nota). */
function _evoControlHTML(a){
  var s=_evoSumaPagos(a); var tot=(a&&a.dpaBruto!=null)?num(a.dpaBruto):null;
  if(tot==null && !((a&&a.pagos)||[]).length) return '';
  var prevBadge=(a&&a.totalPrevisto)?' <span style="font-size:9px;font-weight:700;background:#fff7ed;color:#c2410c;padding:1px 6px;border-radius:6px">PREVISIÓN</span>':'';
  var difTxt='';
  if(tot!=null){ var dif=_evoRound(s.bruto-tot,4);
    if(Math.abs(dif)<0.005) difTxt='<span style="color:#16a34a;font-weight:700">✓ cuadra con los pagos</span>';
    else difTxt='<span style="color:#d97706;font-weight:700">⚠ difieren '+_evoPf(Math.abs(dif),4)+' €</span>'+(s.nPrev?(' · '+s.nPrev+' pago(s) sin confirmar'):''); }
  var totTxt=(tot!=null)?('<b>'+_evoPf(tot,4)+' €</b>'):'<span class="muted">sin total</span>';
  var h='<div style="font-size:11.5px;margin:4px 0;color:#334155">Total declarado: '+totTxt+prevBadge
    +' &nbsp;·&nbsp; Suma de pagos: <b>'+_evoPf(s.bruto,4)+' €</b>'+((s.brutoConf!==s.bruto)?(' <span class="muted">(confirmados '+_evoPf(s.brutoConf,4)+')</span>'):'')
    +(difTxt?(' &nbsp;·&nbsp; '+difTxt):'')+'</div>';
  if(a&&a.totalPrevisto&&a.notaTotal) h+='<div style="font-size:11px;color:#c2410c;margin-bottom:4px">📝 '+_evoEsc(a.notaTotal)+'</div>';
  return h;
}

/* Empresa combinada (base ∪ overlay ∪ universo). */
function evoEmpresaM(t){ t=(t||'').toUpperCase();
  var base=_evoIndex[t]||null, ov=_evoOv(t), uni=(DB.universo||{})[t]||null;
  if(!base&&!ov&&!uni) return null;
  var e={}; if(base){ for(var k in base) e[k]=base[k]; }
  e.ticker=t;
  if(ov){ ['nombre','moneda','domicilioFiscal','nota'].forEach(function(f){ if(ov[f]!=null&&ov[f]!=='') e[f]=ov[f]; }); if(ov.paga!=null) e.paga=!!ov.paga; }
  if(!e.nombre) e.nombre=(uni&&uni.nombre)||t;
  if(!base && !ov){ e.origenUniverso=true; e.paga=!!e.paga; if(!e.anios) e.anios={}; }
  return e;
}
/* Año combinado (base overlaid con overlay; auto-suma de pagos si el total no es manual). */
function evoAnioM(t,year){ t=(t||'').toUpperCase(); year=String(year);
  var base=(_evoIndex[t]&&_evoIndex[t].anios)?_evoIndex[t].anios[year]:null;
  var ov=_evoOvYear(t,year);
  if(!base&&!ov) return null;
  var a={}; if(base){ for(var k in base) a[k]=base[k]; }
  if(ov){
    ['junta','presentacionResultados','naturaleza','racha','primaAsistencia','notaTotal'].forEach(function(f){ if(ov[f]!=null&&ov[f]!=='') a[f]=ov[f]; });
    if(ov.totalPrevisto!=null) a.totalPrevisto=!!ov.totalPrevisto;
    if(ov.pagos!=null){ a.pagos=ov.pagos.slice(); a.nPagos=a.pagos.length; }
    /* Total DECLARADO independiente de los pagos: se controlan/reconcilian aparte. */
    if(ov.dpaBruto!=null&&ov.dpaBruto!=='') a.dpaBruto=num(ov.dpaBruto);
    if(ov.dpaNeto!=null&&ov.dpaNeto!=='') a.dpaNeto=num(ov.dpaNeto);
    a._editado=true;
  }
  /* Total neto calculado con la regla del 19% si no hay un neto explícito. */
  if((a.dpaNeto==null||a.dpaNeto==='') && a.dpaBruto!=null) a.dpaNeto=_evoNeto(a.dpaBruto);
  return a;
}

/* API pública para otros módulos (Simulador, Radar): leen la capa combinada. */
function evoDpaBruto(t, year){ var a=evoAnioM(t,year); return (a&&a.dpaBruto!=null)?num(a.dpaBruto):null; }
function evoDpaNeto(t, year){ var a=evoAnioM(t,year); return (a&&a.dpaNeto!=null)?num(a.dpaNeto):null; }
function evoEmpresa(t){ return evoEmpresaM(t); }
/* [A5 · 25-jul-2026] FUENTE ÚNICA del DPA por acción de un año para toda la app.
   Cascada: dato real del motor (dividendos.json + Evolución del Dividendo) → previsión
   (override del usuario o proyección por crecimiento) → tabla legacy DB.divPorAccion, que
   ya no tiene editor vivo y solo sobrevive por datos antiguos sin migrar.
   opts.soloReal = true → no proyecta, solo devuelve dato confirmado (para series históricas). */
/* [31-dic-2026 · cambio de año, pedido por Carlos] El 1-ene el año nuevo deja de ser «futuro», pero dividendos.json lo
   trae vacío (dpaBruto 0 y sin pagos) hasta que las empresas anuncian. Antes ese 0 mandaba y el dividendo del año en curso
   caía a cero (simYearTotal(2027): 17.017 € el 31-dic → 9.514 € el 2-ene). Ahora el año en curso SIN PUBLICAR se proyecta
   como un año futuro: primero la anotación de Carlos (un 0 puesto a mano se respeta) y si no, el crecimiento.
   Años pasados, o el año en curso con algún pago publicado o importe > 0: manda el dato real, como siempre. */
function _evoSinPublicar(t, year){
  var ny=new Date().getFullYear(); if(year>ny) return true; if(year<ny) return false;
  var a=(typeof evoAnioM==='function')?evoAnioM(t,year):null;
  if(!a) return true;
  return !(num(a.dpaBruto)>0) && !((a.pagos||[]).length);
}
function dpaAnual(t, year, opts){
  t=(t||'').toUpperCase(); var o=opts||{};
  /* [B6] en años futuros la cascada la resuelve evoDpaProyectado, que respeta el override */
  if(!o.soloReal && _evoSinPublicar(t,year) && typeof evoDpaProyectado==='function'){
    var pf=evoDpaProyectado(t,year); if(pf!=null) return num(pf);
  }
  if(typeof evoDpaBruto==='function'){ var r=evoDpaBruto(t,year); if(r!=null) return num(r); }
  if(!o.soloReal && typeof evoDpaProyectado==='function'){ var p=evoDpaProyectado(t,year); if(p!=null) return num(p); }
  var lg=((DB.divPorAccion||{})[t]||{})[year];
  return (lg==null||lg==='')?null:num(lg);
}
function evoYearsDisponibles(){ return (_evoData&&_evoData.years)?_evoData.years.slice():[]; }

/* --- % de crecimiento y proyección de años futuros --- */
function _evoCrec(){ return (DB.divCrecim!=null && DB.divCrecim!=='')?num(DB.divCrecim):4; }
/* % de crecimiento POR AÑO futuro (una celda por año). Si no se fija, hereda el del año
   futuro anterior; si tampoco, el default global (DB.divCrecim) o 4%. */
function _evoCrecAno(year){
  var m=DB.divCrecimAno||{}; var v=m[String(year)];
  if(v!=null&&v!==''){ var n=num(v); if(!isNaN(n)) return n; }
  var ny=new Date().getFullYear();
  if(year-1>=ny) return _evoCrecAno(year-1);   /* [31-dic-2026] el % puesto al año en curso sigue heredándose (antes 2027 → 2028 volvía al 4 %) */
  return (DB.divCrecim!=null&&DB.divCrecim!=='')?num(DB.divCrecim):4;
}
function _evoRound(x,d){ var p=Math.pow(10,d==null?4:d); return Math.round(num(x)*p)/p; }
var _EVO_RET = 0.19;   /* retención IRPF por defecto: neto = bruto × (1 − 19%) */
/* [27-sep-2026] Quitar una anotación de un año futuro con UN clic. Vaciar la casilla dependía de que el
   navegador disparase «change» al salir de ella, y en casa de Carlos no la borraba (A3M 2027 = 0). */
function _evoQuitarBtn(r){ if(!r||r.ovr==null) return '';
  return '<button type="button" data-evoquitar="'+_evoEsc(r.t)+'|'+_evoYear+'" title="Quitar tu anotación y volver a la proyección automática" style="margin-left:4px;border:1px solid #d97706;background:#fff;color:#b45309;border-radius:6px;font-size:11px;padding:1px 6px;cursor:pointer">✕ Quitar</button>'; }
function _evoQuitarOvr(k){ var p=(k||'').split('|'); var t=(p[0]||'').toUpperCase(), y=String(p[1]||'');
  var o=DB.divOverride&&DB.divOverride[t]; if(!o) return;
  Object.keys(o).forEach(function(kk){ if(String(kk)===y) delete o[kk]; });
  if(!Object.keys(o).length) delete DB.divOverride[t];
  if(typeof scheduleSave==='function')scheduleSave();
  if(typeof showToast==='function')showToast('Anotación de '+t+' '+y+' quitada: vuelve la proyección automática.');
  renderEvoDiv(); }
function _evoNeto(bruto){ return _evoRound(num(bruto)*(1-_EVO_RET),4); }
function _evoOverride(t,year){
  var o=DB.divOverride&&DB.divOverride[(t||'').toUpperCase()];
  if(o){ var v=o[String(year)]; if(v!=null&&v!==''){ var n=num(v); if(!isNaN(n)) return n; } }
  return null;
}
/* DPA bruto PROYECTADO: real del Excel > override manual > año anterior × (1+%). Cascada. */
/* [26-sep-2026 · decisión de Carlos, caso Atresmedia/Fever] Un pago marcado «extraordinario» o
   «especial» en Evolución del Dividendo cuenta en SU año (el total real no se toca) pero NO es base
   de la previsión: el año siguiente se proyecta sobre el dividendo RECURRENTE. Antes 2027 salía de
   1,04 € × (1+g) cuando lo recurrente de 2026 son 0,39 €. */
var _EVO_NO_RECURRENTE={'extraordinario':1,'especial':1};
function evoDpaRecurrente(t, year){
  var a=evoAnioM(t,year); if(!a||a.dpaBruto==null) return null;
  var ex=0; ((a.pagos)||[]).forEach(function(p){ if(_EVO_NO_RECURRENTE[(''+(p.tipo||'')).toLowerCase()]) ex+=num(p.bruto); });
  return _evoRound(Math.max(0, num(a.dpaBruto)-ex),4);
}
/* Base para proyectar el año y+1: override (futuro) → recurrente del dato real → proyección. */
function _evoBaseProy(t, y){
  var sp=_evoSinPublicar(t,y);
  if(sp){ var ov=_evoOverride(t,y); if(ov!=null) return ov; }
  var a=evoAnioM(t,y);
  if(a && a.dpaBruto!=null && (!sp || num(a.dpaBruto)>0)) return evoDpaRecurrente(t,y);
  return evoDpaProyectado(t,y);
}
function evoDpaProyectado(t, year){
  t=(t||'').toUpperCase();
  var esFut=_evoSinPublicar(t,year);   /* [31-dic-2026] el año en curso sin publicar cuenta como futuro */
  /* [B6 · 26-jul-2026] CASCADA ÚNICA DEL DPA, decidida por Carlos: en los años futuros **tu
     anotación manda**, incluso si dividendos.json ya trae un importe publicado. Antes cada vista
     elegía distinto —Simulador, Calendario y Caja daban prioridad al dato publicado; Evolución y
     Actualizar Dividendos, a la anotación—, así que el mismo DPA futuro salía con tres valores.
     Orden: override del usuario (solo futuros) → dato real → proyección por crecimiento. */
  if(esFut){ var ovF=_evoOverride(t,year); if(ovF!=null) return ovF; }
  var a=evoAnioM(t,year);
  /* Año vigente/pasado: el valor real manda (aunque sea 0). Futuro: real solo si >0 (ignora placeholders). */
  if(a && a.dpaBruto!=null && (!esFut || num(a.dpaBruto)>0)) return num(a.dpaBruto);
  if(!esFut) return null;   /* vigente/pasado sin dato real: no se proyecta */
  if(year>2100) return null;
  var prev=_evoBaseProy(t, year-1);
  if(prev==null||!(prev>0)) return null;
  return _evoRound(prev*(1+_evoCrecAno(year)/100),4);
}
/* [B6 · 26-jul-2026] Qué se usaría si dejas vacía la casilla de un año futuro, y con qué etiqueta.
   La cascada es override → publicado en dividendos.json → proyección por crecimiento; el hueco de
   la casilla tiene que decir la verdad sobre el escalón siguiente, no siempre la proyección. */
function _b6Fallback(r){
  if(r.pub!=null) return {txt:_evoPf(r.pub,4), tit:'Ya publicado en dividendos.json: '+_evoPf(r.pub,4)+' €. Si dejas la casilla vacía se usa ese importe. Si escribes aquí, manda tu anotación.'};
  var a=(r.auto!=null)?_evoPf(r.auto,4):'—';
  return {txt:a, tit:'Proyección '+_evoPf(_evoCrecAno(_evoYear),1)+'%/año desde '+(_evoYear-1)+': '+a+' €. Escribe para pisarla; vacía la casilla para volver a ella.'};
}
/* Marca visible cuando tu anotación desplaza a un importe YA publicado (los dos existen y difieren). */
function _b6Marca(r){
  if(r.pubDist==null) return '';
  return '<span title="dividendos.json publica '+_evoPf(r.pubDist,4)+' € para '+_evoYear+'; manda tu anotación de '+_evoPf(r.ovr,4)+' €. Borra la casilla para volver al dato publicado." style="cursor:help;margin-right:4px;color:#b45309;font-size:12px">⚠</span>';
}
/* Proyección automática de un año, IGNORANDO su propio override (para el placeholder de la casilla). */
function _evoAutoProj(t, year){
  var prev=_evoBaseProy(t, year-1);
  if(prev==null||!(prev>0)) return null;
  return _evoRound(prev*(1+_evoCrecAno(year)/100),4);
}

/* --- helpers de contexto de la app --- */
function _evoHeldSet(){ try{ return (typeof heldTickerSet==='function')?heldTickerSet():new Set(); }catch(e){ return new Set(); } }
/* "Con informe" = empresas con DOSSIER DE INVERSIÓN (no todo Análisis).
   Cuenta si hay dossier real: dossiers/[T].html (_dossierSet), resumen de
   tesis dossiers/[T].json (_tesisSet), URL de dossier manual o fecha de dossier. */
function _evoInformeSet(){
  var s=new Set();
  try{ if(typeof _dossierSet!=='undefined'&&_dossierSet&&_dossierSet.forEach) _dossierSet.forEach(function(t){ if(t) s.add((''+t).toUpperCase()); }); }catch(e){}
  try{ if(typeof _tesisSet!=='undefined'&&_tesisSet&&_tesisSet.forEach) _tesisSet.forEach(function(t){ if(t) s.add((''+t).toUpperCase()); }); }catch(e){}
  (DB.analisis||[]).forEach(function(a){
    if(!a||!a.ticker) return;
    var t=(a.ticker||'').toUpperCase();
    var url=''; try{ url=(typeof dossierURL==='function')?dossierURL(t,a.dossierUrl):(a.dossierUrl||''); }catch(e){ url=a.dossierUrl||''; }
    if(url || a.dossierFecha) s.add(t);
  });
  return s;
}
/* "En plan" = empresas que aparecen en DIVERSIFICACIÓN: el lote elegido
   (DB.planLote) más cualquier empresa con compras planificadas (planCompras>0),
   igual que normaliza renderPlanLote. */
function _evoPlanSet(){
  var s=new Set();
  (DB.planLote||[]).forEach(function(t){ if(t) s.add((''+t).toUpperCase()); });
  var pc=DB.planCompras||{};
  Object.keys(pc).forEach(function(t){
    var any=Object.keys(pc[t]||{}).some(function(y){ return num(pc[t][y])>0; });
    if(any) s.add((t||'').toUpperCase());
  });
  return s;
}
function _evoPrecio(t){ try{ if(typeof _precioActualDe==='function'){ var p=_precioActualDe(t); if(p>0) return p; } }catch(e){}
  var v=(DB.valores||{})[(t||'').toUpperCase()]||{}; return num(v.precioActual); }

function _evoPf(x,d){ if(x==null||isNaN(x)) return '—'; return num(x).toFixed(d==null?4:d).replace('.',','); }
function _evoEsc(x){ if(typeof _infEsc==='function')return _infEsc(x); return (''+(x==null?'':x)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function _evoFecha(s){ if(!s)return '—'; var p=(''+s).slice(0,10).split('-'); return (p.length===3)?(p[2]+'/'+p[1]+'/'+p[0]):s; }

var EVO_GRUPOS = [
  {k:'cartera',  lbl:'En cartera'},
  {k:'informe',  lbl:'Con informe'},
  {k:'plan',     lbl:'En plan'},
  {k:'condiv',   lbl:'Con dividendo'},
  {k:'sindiv',   lbl:'Sin dividendo'}
];

/* ===== P5 · Chowder + DGR 1/3/5/10 + racha (calidad del dividendo de la cartera) ===== */
function _chowDGR(t,yEnd,n){ var a=(typeof evoDpaBruto==='function')?evoDpaBruto(t,yEnd):null, b=(typeof evoDpaBruto==='function')?evoDpaBruto(t,yEnd-n):null; if(a==null||b==null||b<=0||a<=0)return null; return (Math.pow(a/b,1/n)-1)*100; }
function renderChowder(){
  var el=document.getElementById('evoChowder'); if(!el)return;
  if(!_evoData){ el.innerHTML=''; return; }
  var held=(typeof _evoHeldSet==='function')?_evoHeldSet():null;
  if(!held||!held.size){ el.innerHTML=''; return; }
  var nowY=new Date().getFullYear();
  var pc=function(v,dec){ return v==null?'—':((v>=0?'+':'')+v.toFixed(dec==null?1:dec)+'%'); };
  var rows=[];
  held.forEach(function(t){ t=(t||'').toUpperCase();
    var yBase=null; for(var y=nowY;y>=nowY-2;y--){ if((typeof evoDpaBruto==='function'?evoDpaBruto(t,y):null)>0){yBase=y;break;} }
    if(yBase==null)return;
    var precio=(typeof _evoPrecio==='function')?_evoPrecio(t):0; var dpa=evoDpaBruto(t,yBase);
    var yld=(precio>0&&dpa>0)?(dpa/precio*100):null;
    var d1=_chowDGR(t,yBase,1), d3=_chowDGR(t,yBase,3), d5=_chowDGR(t,yBase,5), d10=_chowDGR(t,yBase,10);
    var a=(typeof evoAnioM==='function')?evoAnioM(t,yBase):null; var racha=(a&&a.racha!=null)?num(a.racha):null;
    var chow=(yld!=null&&d5!=null)?(yld+d5):null;
    var nm=((typeof evoEmpresaM==='function'?evoEmpresaM(t):null)||{}).nombre||t;
    rows.push({t:t,nm:nm,yld:yld,d1:d1,d3:d3,d5:d5,d10:d10,racha:racha,chow:chow,yBase:yBase});
  });
  if(!rows.length){ el.innerHTML=''; return; }
  rows.sort(function(a,b){ return (b.chow==null?-999:b.chow)-(a.chow==null?-999:a.chow); });
  var chCls=function(v,yld){ if(v==null)return ''; var umbral=(yld!=null&&yld<3)?15:12; return v>=umbral?'g':(v>=umbral-4?'a':'r'); };
  var body=rows.map(function(r){
    return '<tr><td class="nm"><span class="tk" data-ficha="'+r.t+'">'+r.t+'</span> <span class="muted" style="font-size:10px">'+r.nm.slice(0,22)+'</span></td>'
      +'<td class="num">'+(r.yld!=null?r.yld.toFixed(1)+'%':'—')+'</td>'
      +'<td class="num '+(r.d1>=0?'up':r.d1<0?'dn':'')+'">'+pc(r.d1)+'</td>'
      +'<td class="num '+(r.d3>=0?'up':r.d3<0?'dn':'')+'">'+pc(r.d3)+'</td>'
      +'<td class="num '+(r.d5>=0?'up':r.d5<0?'dn':'')+'">'+pc(r.d5)+'</td>'
      +'<td class="num '+(r.d10>=0?'up':r.d10<0?'dn':'')+'">'+pc(r.d10)+'</td>'
      +'<td class="num">'+(r.racha!=null?r.racha+' añ'+(r.racha===1?'o':'os'):'—')+'</td>'
      +'<td class="num"><span class="chpill '+chCls(r.chow,r.yld)+'">'+(r.chow!=null?r.chow.toFixed(0):'—')+'</span></td></tr>';
  }).join('');
  var _chOpen=(window._evoChowOpen!==false);
  el.innerHTML='<div class="pos-blk'+(_chOpen?' open':'')+'" data-evoblk="chow"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">🏅 Calidad del dividendo · Chowder + DGR</span><span class="bsum">'+rows.length+' posiciones · ordenadas por Chowder</span></div><div class="pos-blk-b"><div class="blk-pad">'
    +'<div class="chow-intro">El <b>número Chowder</b> = RPD actual + crecimiento del dividendo a 5 años (DGR5). Es un atajo del <b>retorno total esperado</b> de una acción de dividendo: se considera bueno si <b>≥12</b> (o ≥15 si la RPD es baja, &lt;3%). El <b>DGR</b> a 1/3/5/10 años muestra si el crecimiento acelera o se frena, y la <b>racha</b> son los años seguidos subiendo el dividendo.</div>'
    +'<table><thead><tr><th>Empresa</th><th>RPD</th><th>DGR 1a</th><th>DGR 3a</th><th>DGR 5a</th><th>DGR 10a</th><th>Racha</th><th>Chowder</th></tr></thead><tbody>'+body+'</tbody></table>'
    +'<div class="chow-note">RPD = dividendo bruto del último año con dato ÷ cotización. DGR = crecimiento anualizado (CAGR) del dividendo bruto por acción. Datos de tu <code>dividendos.json</code>. Orientativo.</div>'
    +'</div></div></div>';
  if(!el._chowBound){ el._chowBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-ficha]'))return; var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); window._evoChowOpen=b.classList.contains('open'); } }); }
}
function renderEvoDiv(){
  var sec=document.getElementById('view-prevision'); if(!sec) return;
  var host=document.getElementById('evoApp');
  if(!host){ host=document.createElement('div'); host.id='evoApp'; sec.appendChild(host); }
  var _evoPrevScroll=(function(){ var s=document.getElementById('evoScroll'); return s?s.scrollTop:0; })();

  if(!_evoData){ host.innerHTML='<div class="muted" style="padding:10px">Cargando dividendos.json…</div>'; _evoCargar().then(renderEvoDiv); return; }
  _evoMigrar();   /* Opción B: registra el Excel en la app una sola vez; luego se trabaja aquí. */
  try{ if(typeof renderChowder==='function')renderChowder(); }catch(e){}
  var empresas=(_evoData.empresas||[]).slice();
  /* Uni\u00f3n con Universo: cualquier empresa de la Matriz a\u00fan no en dividendos.json aparece como Pte. Revisi\u00f3n. */
  (function(){ var _seen={}; empresas.forEach(function(e){ _seen[(e.ticker||'').toUpperCase()]=1; }); var _uni=DB.universo||{}; Object.keys(_uni).forEach(function(t){ t=(t||'').toUpperCase(); if(!t||_seen[t])return; _seen[t]=1; empresas.push({ticker:t,nombre:(_uni[t]||{}).nombre||t,clasificacion:(_uni[t]||{}).arquetipo||'',paga:false,anios:{},nota:'',origenUniverso:true}); }); var _dd=DB.divData||{}; Object.keys(_dd).forEach(function(t){ t=(t||'').toUpperCase(); if(!t||_seen[t])return; _seen[t]=1; empresas.push({ticker:t,nombre:(_dd[t]||{}).nombre||t,clasificacion:'',paga:!!(_dd[t]||{}).paga,anios:{}}); }); })();
  if(!empresas.length){ host.innerHTML='<div class="empty">Aún no hay empresas. Añádelas en <b>Universo</b> (aparecerán aquí para rellenar sus dividendos) o coloca <code>dividendos.json</code> en el repo para migrarlo a la app.</div>'; return; }

  var years=(_evoData.years||[]).slice();
  var nowY=new Date().getFullYear();
  var maxData=years.length?Math.max.apply(null,years):nowY;
  var minData=years.length?Math.min.apply(null,years):2011;
  var horizon=Math.max(maxData, (DB.divHorizonte!=null?num(DB.divHorizonte):(maxData+6)));
  var allYears=[]; for(var _y=minData;_y<=horizon;_y++) allYears.push(_y);
  if(_evoYear==null){ _evoYear=(allYears.indexOf(nowY)>=0)?nowY:maxData; }
  var esFuturo = _evoYear > nowY;   /* futuro = posterior al año en vigor: proyección, sin pagos/juntas */

  var held=_evoHeldSet(), infoS=_evoInformeSet(), planS=_evoPlanSet();

  /* construir filas del año */
  var rows=empresas.map(function(e){
    var t=(e.ticker||'').toUpperCase();
    var em=evoEmpresaM(t)||e;
    var a=(!esFuturo)?evoAnioM(t,_evoYear):null;
    var dpaB, ovr=null, auto=null;
    if(esFuturo){
      ovr=_evoOverride(t,_evoYear);
      auto=_evoAutoProj(t,_evoYear);
      /* [B6] misma cascada que el resto de la app: override → publicado → proyección.
         `pub` se guarda aparte para poder señalar cuándo tu anotación desplaza a un dato oficial. */
      var _aF=evoAnioM(t,_evoYear); var pub=(_aF&&_aF.dpaBruto!=null&&num(_aF.dpaBruto)>0)?num(_aF.dpaBruto):null;
      dpaB=(ovr!=null)?ovr:((pub!=null)?pub:auto);
      var _pubDist=(ovr!=null&&pub!=null&&Math.abs(pub-ovr)>0.0001)?pub:null;
    } else {
      dpaB=a?(a.dpaBruto!=null?num(a.dpaBruto):null):null;
    }
    var precio=_evoPrecio(t);
    var rpd=(dpaB!=null&&dpaB>0&&precio>0)?(dpaB/precio*100):null;
    var isCartera=held.has(t), isInforme=infoS.has(t), isPlan=planS.has(t);
    var paga=!!(em&&em.paga);
    /* prioridad de orden: cartera(0) informe(1) plan sin informe(2) resto con div por RPD(3) sin div(4) */
    var rank;
    if(isCartera) rank=0; else if(isInforme) rank=1; else if(isPlan) rank=2; else if(paga) rank=3; else rank=4;
    return {e:em,t:t,a:a,dpaB:dpaB,ovr:ovr,auto:auto,pub:(typeof pub!=='undefined'?pub:null),pubDist:(typeof _pubDist!=='undefined'?_pubDist:null),precio:precio,rpd:rpd,paga:paga,
      isCartera:isCartera,isInforme:isInforme,isPlan:isPlan,rank:rank,
      junta:a?a.junta:null,nombre:(em&&em.nombre)||e.nombre||t};
  });

  /* filtro de grupos (aditivo). Sin ninguno activo => todas. */
  var activos=Object.keys(_evoGroups).filter(function(k){return _evoGroups[k];});
  if(activos.length){
    rows=rows.filter(function(r){
      return activos.some(function(k){
        if(k==='cartera')return r.isCartera;
        if(k==='informe')return r.isInforme;
        if(k==='plan')return r.isPlan;
        if(k==='condiv')return r.paga;
        if(k==='sindiv')return !r.paga;
        return false;
      });
    });
  }

  /* orden: rank, luego RPD desc, luego nombre */
  rows.sort(function(x,y){
    if(x.rank!==y.rank)return x.rank-y.rank;
    var xr=(x.rpd==null?-1:x.rpd), yr=(y.rpd==null?-1:y.rpd);
    if(yr!==xr)return yr-xr;
    return x.t.localeCompare(y.t);
  });

  /* KPIs */
  var pag=rows.filter(function(r){return r.dpaB!=null&&r.dpaB>0;});
  var rpdList=rows.filter(function(r){return r.rpd!=null;});
  var rpdMed=rpdList.length?rpdList.reduce(function(s,r){return s+r.rpd;},0)/rpdList.length:0;
  /* [A9 · 26-jul-2026] La fecha de última carga se pintaba tal cual y NUNCA se comparaba con hoy:
     podían pasar meses sin que nada lo indicara. Ahora se muestra la antigüedad y se colorea. */
  var _actTxt='—', _actSub='última carga de dividendos.json';
  if(!esFuturo){
    var _f=(_evoData.actualizado||'').slice(0,10), _ms=_f?Date.parse(_f+'T00:00:00'):NaN;
    if(!isNaN(_ms)){
      var _d=Math.floor((Date.now()-_ms)/86400000);
      var _col=_d>120?'#dc2626':(_d>45?'#d97706':'#16a34a');
      _actTxt='<span style="color:'+_col+'">'+_evoEsc(_f)+'</span>';
      _actSub='hace '+_d+' día'+(_d===1?'':'s')+(_d>120?' — conviene refrescar':'');
    } else { _actTxt=_evoEsc(_evoData.actualizado||'—'); }
  }
  var _actVal = esFuturo?(_evoPf(_evoCrecAno(_evoYear),1)+'%/año'):_actTxt;
  var kpis='<div class="pos-kpis">'
    +'<div class="k hero"><div class="l">Con dividendo '+_evoYear+'</div><div class="v">'+pag.length+'</div><div class="p">de '+rows.length+' empresas del universo</div></div>'
    +'<div class="k"><div class="l">RPD media</div><div class="v">'+_evoPf(rpdMed,2)+'%</div><div class="p">dividendo bruto ÷ cotización</div></div>'
    +'<div class="k"><div class="l">Empresas</div><div class="v">'+rows.length+'</div><div class="p">cartera · informe · plan · radar</div></div>'
    +'<div class="k"><div class="l">'+(esFuturo?'Crecimiento':'Actualizado')+'</div><div class="v" style="font-size:15px">'+_actVal+'</div><div class="p">'+(esFuturo?'proyección de este año':_actSub)+'</div></div>'
    +'</div>';

  /* selector de año (con futuros) + "+ año" + chips de grupo + buscador */
  var yearSel='<select id="evoYearSel" style="margin-left:6px;padding:4px 8px;border:1px solid var(--line);border-radius:6px;font-size:13px">'
    +allYears.slice().reverse().map(function(y){ return '<option value="'+y+'"'+(y===_evoYear?' selected':'')+'>'+y+(y>maxData?' · proyec.':(y>nowY?' · prev':''))+'</option>'; }).join('')
    +'</select>';
  var chips=EVO_GRUPOS.map(function(g){ var on=!!_evoGroups[g.k];
    return '<button class="btn sm" data-evogrp="'+g.k+'" style="border:1px solid '+(on?'var(--brand)':'var(--line)')+';background:'+(on?'#eff6ff':'#fff')+';color:'+(on?'var(--brand)':'inherit')+';font-weight:'+(on?'700':'400')+'">'+g.lbl+'</button>';
  }).join(' ');
  var toolbar='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:4px 0">'
    +'<button class="btn sm" id="evoAddYear" title="Añadir un año futuro para proyectar">+ año</button>'
    +'<span style="display:flex;gap:5px;flex-wrap:wrap">'+chips+'</span>'
    +'<input type="search" id="evoSearch" placeholder="Buscar nombre o ticker…" style="padding:4px 8px;border:1px solid var(--line);border-radius:6px;font-size:13px;min-width:180px">'
    +'<button class="btn sm" id="evoExport" title="Descargar dividendos.json con todos los datos de la app (para regenerar el Excel)">⬇️ Exportar</button>'
    +'</div>';
  var yearTag=(_evoYear>nowY)?' <span style="font-size:11px;color:#92400e">· proyección</span>':'';
  var yearSlider='<div style="display:flex;align-items:center;gap:12px;margin:2px 0 5px;flex-wrap:wrap">'
    +'<span style="font-size:13px;font-weight:700;color:#1f3d6b;min-width:150px">Año: <span id="evoYearLbl" style="font-size:17px">'+_evoYear+'</span><span id="evoYearTag">'+yearTag+'</span></span>'
    +'<input type="range" id="evoYearRange" min="'+minData+'" max="'+horizon+'" step="1" value="'+_evoYear+'" style="flex:1;min-width:220px;max-width:560px;accent-color:#1f3d6b">'
    +'<span class="muted" style="font-size:11px">'+minData+' – '+horizon+'</span>'
    +'</div>';

  /* control de crecimiento (solo en años futuros) */
  var futuroCtrl = esFuturo
    ? '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 10px;padding:8px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px">'
      +'<span style="font-size:13px;font-weight:700;color:#92400e">📈 Proyección '+_evoYear+'</span>'
      +'<label style="font-size:13px">Crecimiento de '+_evoYear+' (desde '+(_evoYear-1)+') <input type="number" id="evoCrecim" step="0.5" value="'+_evoCrecAno(_evoYear)+'" style="width:64px;text-align:right;padding:3px 6px;border:1px solid var(--line);border-radius:6px">%</label>'
      +'<span class="muted" style="font-size:12px">DPA '+_evoYear+' = dividendo '+(_evoYear-1)+' × (1+%). Cada año futuro tiene su propio %. Escribe en la casilla de una empresa para <b>pisar</b> su estimación.</span>'
      +'</div>'
    : '';

  /* tabla */
  var _grpBadge=function(r){
    if(r.isCartera)return '<span style="font-size:9px;background:#dbeafe;color:#1e40af;padding:1px 5px;border-radius:6px">cartera</span>';
    if(r.isInforme)return '<span style="font-size:9px;background:#dcfce7;color:#166534;padding:1px 5px;border-radius:6px">informe</span>';
    if(r.isPlan)return '<span style="font-size:9px;background:#fef9c3;color:#854d0e;padding:1px 5px;border-radius:6px">plan</span>';
    if(r.e&&r.e.origenUniverso)return '<span style="font-size:9px;background:#fef3c7;color:#92400e;padding:1px 5px;border-radius:6px">Pte. Revisi\u00f3n</span>';
    if(!r.paga)return '<span style="font-size:9px;background:#f1f5f9;color:#64748b;padding:1px 5px;border-radius:6px">no paga</span>';
    return '';
  };
  var trs=rows.map(function(r){
    var open=!!_evoOpen[r.t];
    var rpdTxt=r.rpd!=null?(_evoPf(r.rpd,2)+'%'):'—';
    var rpdCol=r.rpd==null?'#94a3b8':(r.rpd>=5?'#16a34a':(r.rpd>=3.5?'#2563eb':'#475569'));
    var divCell;
    if(esFuturo){
      /* [B6] el hueco muestra lo que REALMENTE se usaría si dejas la casilla vacía: el importe ya
         publicado si lo hay, y solo si no lo hay, la proyección. Antes ponía siempre la proyección,
         de modo que la fila decía una cosa y el resto de la app usaba otra. */
      var _fall=_b6Fallback(r), ph=_fall.txt;
      divCell='<td class="num">'+_b6Marca(r)+'<input type="number" step="0.0001" data-ovr="'+_evoEsc(r.t)+'|'+_evoYear+'" value="'+(r.ovr!=null?r.ovr:'')+'" placeholder="'+ph+'" title="'+_fall.tit+'" style="width:86px;text-align:right;border:1px solid '+(r.ovr!=null?'#d97706':'var(--line)')+';border-radius:6px;padding:2px 5px;font-size:12px;background:'+(r.ovr!=null?'#fffbeb':'#fff')+'">'+_evoQuitarBtn(r)+'</td>';
    } else {
      divCell='<td class="num" style="font-weight:600">'+(r.dpaB!=null?_evoPf(r.dpaB,4)+' €':'—')+'</td>';
    }
    var main='<tr class="evo-main" data-evorow="'+_evoEsc(r.t)+'" data-fs="'+_evoEsc((r.t+' '+r.nombre).toLowerCase())+'" style="cursor:pointer'+(r.isCartera?';background:#f8fbff':'')+'">'
      +'<td style="text-align:center;color:#94a3b8">'+(open?'▾':'▸')+'</td>'
      +'<td><b data-ficha="'+_evoEsc(r.t)+'" style="cursor:pointer;color:var(--brand)">'+_evoEsc(r.t)+'</b> <span class="muted" style="font-size:11px">'+_evoEsc((r.nombre||'').slice(0,26))+'</span> '+_grpBadge(r)+((r.e&&r.e.nota)?' <span title="'+_evoEsc(r.e.nota)+'" style="cursor:help">📝</span>':'')+'</td>'
      +divCell
      +'<td class="num" style="font-weight:700;color:'+rpdCol+'">'+rpdTxt+'</td>'
      +'<td>'+_evoFecha(r.junta)+'</td>'
      +'</tr>';
    var det='';
    if(open){
      det='<tr class="evo-det"><td></td><td colspan="4" style="background:#f8fafc;padding:8px 10px">'+_evoDetalleHTML(r)+'</td></tr>';
    }
    return main+det;
  }).join('');

  /* tarjetas para móvil (mismo comportamiento: desplegar → ficha con edición de pagos) */
  var mobCards=rows.map(function(r){
    var open=!!_evoOpen[r.t];
    var rpdTxt=r.rpd!=null?(_evoPf(r.rpd,2)+'%'):'—';
    var rpdC=r.rpd==null?'#94a3b8':(r.rpd>=5?'#16a34a':(r.rpd>=3.5?'#2563eb':'#475569'));
    var divM;
    if(esFuturo){ var _fM=_b6Fallback(r), ph=_fM.txt; divM=_b6Marca(r)+'<input type="number" step="0.0001" data-ovr="'+_evoEsc(r.t)+'|'+_evoYear+'" value="'+(r.ovr!=null?r.ovr:'')+'" placeholder="'+ph+'" title="'+_fM.tit+'" style="width:100%;text-align:right;border:1px solid '+(r.ovr!=null?'#d97706':'var(--line)')+';border-radius:6px;padding:3px 5px;font-size:13px;background:'+(r.ovr!=null?'#fffbeb':'#fff')+'">'+_evoQuitarBtn(r); }
    else { divM=(r.dpaB!=null?_evoPf(r.dpaB,4)+' €':'—'); }
    return '<div class="evo-card'+(open?' open':'')+(r.isCartera?' cart':'')+'" data-evocard="'+_evoEsc(r.t)+'" data-fs="'+_evoEsc((r.t+' '+r.nombre).toLowerCase())+'">'
      +'<div class="ec-h"><div class="ec-tk"><b data-ficha="'+_evoEsc(r.t)+'">'+_evoEsc(r.t)+'</b> <span class="nm">'+_evoEsc((r.nombre||'').slice(0,22))+'</span></div><span class="ec-arw">'+(open?'▾':'▸')+'</span></div>'
      +'<div class="ec-badge">'+_grpBadge(r)+'</div>'
      +'<div class="ec-g"><div class="m"><span>'+(esFuturo?'Div. proyectado':'Dividendo bruto')+'</span><b>'+divM+'</b></div><div class="m"><span>RPD</span><b style="color:'+rpdC+'">'+rpdTxt+'</b></div><div class="m"><span>Junta</span><b>'+(_evoFecha(r.junta)||'—')+'</b></div></div>'
      +(open?('<div class="ec-det">'+_evoDetalleHTML(r)+'</div>'):'')
      +'</div>';
  }).join('');

  var thDiv = esFuturo ? 'Dividendo proyectado (bruto)' : 'Dividendo total (bruto)';
  var _thS='position:sticky;top:0;background:#fff;z-index:2;box-shadow:inset 0 -1px 0 var(--line)';
  var tabla='<div id="evoScroll" style="overflow:auto;border:1px solid var(--line);border-radius:8px;flex:1 1 auto;min-height:0"><table><thead><tr>'
    +'<th style="width:24px;'+_thS+'"></th><th style="'+_thS+'">Empresa</th>'
    +'<th class="num" style="'+_thS+'">'+thDiv+'</th>'
    +'<th class="num" style="'+_thS+'">RPD vs cotización</th>'
    +'<th style="'+_thS+'">Junta</th></tr></thead><tbody>'+trs+'</tbody></table></div>';

  var nota = esFuturo
    ? '<div class="muted" style="font-size:11px;margin-top:8px">Año <b>futuro</b> (posterior al vigente): el dividendo se <b>proyecta</b> = dividendo del año anterior × (1 + % de <b>este</b> año). Cada año futuro tiene su propio %. '
      +'Edita la casilla de una empresa para <b>pisar</b> su estimación; vacíala para volver a la proyección. Con «+ año» amplías el horizonte sin límite. '
      +'Aquí no se registran pagos ni juntas (eso al pasar a año en vigor). Estos valores <b>alimentan el Simulador</b> de cartera. RPD = dividendo proyectado ÷ cotización actual.</div>'
    : '<div class="muted" style="font-size:11px;margin-top:8px">Dividendo total y RPD en <b>bruto</b> (RPD = dividendo bruto ÷ cotización actual). '
      +'Orden: en cartera → con informe → en plan → resto por RPD → sin dividendo. Pulsa una fila para ver el detalle y «✏️ Editar dividendos» para añadir/editar pagos, junta y totales. '
      +'La <b>app es la base de datos</b>: todo se guarda aquí (Drive). Usa <b>⬇️ Exportar</b> para descargar <code>dividendos.json</code> y regenerar el Excel. No es recomendación de compra.</div>';

  var _tbOpen=(window._evoTablaOpen!==false);
  host.innerHTML='<div class="pos-blk'+(_tbOpen?' open':'')+'" data-evoblk="tabla"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">📅 Evolución del Dividendo</span><span class="bsum">'+rows.length+' empresas · año '+_evoYear+'</span></div><div class="pos-blk-b"><div class="blk-pad">'
    +kpis+toolbar+yearSlider+futuroCtrl+_evoClaveHTML()
    +'<div class="pos-desk" style="flex:1 1 auto;min-height:0;display:flex;flex-direction:column">'+tabla+'</div>'
    +'<div class="pos-mob">'+(mobCards||'<div class="muted" style="font-size:12.5px;padding:8px">Sin empresas con este filtro.</div>')+'</div>'
    +nota
    +'</div></div></div>';

  /* wiring */
  if(!host._evoBlkBound){ host._evoBlkBound=true; host.addEventListener('click',function(e){ if(e.target.closest('input,select,button,a,[data-ficha],[data-ovr],[data-evogrp],[data-evoedit],[data-dpaga],[data-df],[data-dy],[data-dp],[data-dpadd],[data-dpdel],[data-dyb],[data-dpb],[data-dpsuma],tr.evo-main,[data-evocard]'))return; var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); window._evoTablaOpen=b.classList.contains('open'); } }); }
  var ys=document.getElementById('evoYearSel');
  if(ys) ys.addEventListener('change',function(){ _evoYear=parseInt(this.value,10)||_evoYear; renderEvoDiv(); });
  var ay=document.getElementById('evoAddYear');
  if(ay) ay.addEventListener('click',function(){ var h=Math.max(maxData,(DB.divHorizonte!=null?num(DB.divHorizonte):(maxData+6))); DB.divHorizonte=h+1; if(typeof scheduleSave==='function')scheduleSave(); _evoYear=DB.divHorizonte; renderEvoDiv(); });
  var cr=document.getElementById('evoCrecim');
  if(cr) cr.addEventListener('change',function(){ DB.divCrecimAno=DB.divCrecimAno||{}; var vv=(this.value||'').trim(); if(vv==='') delete DB.divCrecimAno[String(_evoYear)]; else DB.divCrecimAno[String(_evoYear)]=num(vv.replace(',','.')); if(typeof scheduleSave==='function')scheduleSave(); renderEvoDiv(); });
  var exb=document.getElementById('evoExport');
  if(exb) exb.addEventListener('click',function(){ evoExportarJSON(); });
  var yrg=document.getElementById('evoYearRange');
  if(yrg){ yrg.addEventListener('input',function(){ var lbl=document.getElementById('evoYearLbl'); if(lbl)lbl.textContent=this.value; var tg=document.getElementById('evoYearTag'); if(tg){ var vy=parseInt(this.value,10); tg.innerHTML=(vy>nowY)?' <span style="font-size:11px;color:#92400e">· proyección</span>':''; } });
    yrg.addEventListener('change',function(){ _evoYear=parseInt(this.value,10)||_evoYear; renderEvoDiv(); }); }
  host.querySelectorAll('[data-evogrp]').forEach(function(b){ b.addEventListener('click',function(){ var k=b.getAttribute('data-evogrp'); _evoGroups[k]=!_evoGroups[k]; renderEvoDiv(); }); });
  host.querySelectorAll('button[data-evoquitar]').forEach(function(b){ b.addEventListener('click',function(e){ e.stopPropagation(); e.preventDefault(); _evoQuitarOvr(b.getAttribute('data-evoquitar')); }); });
  host.querySelectorAll('input[data-ovr]').forEach(function(inp){
    inp.addEventListener('click',function(e){ e.stopPropagation(); });
    inp.addEventListener('change',function(){
      var p=(this.getAttribute('data-ovr')||'').split('|'); var t=(p[0]||'').toUpperCase(); var y=p[1];
      DB.divOverride=DB.divOverride||{}; DB.divOverride[t]=DB.divOverride[t]||{};
      var v=(this.value||'').trim();
      if(v==='') delete DB.divOverride[t][y]; else DB.divOverride[t][y]=num(v.replace(',','.'));
      if(DB.divOverride[t]&&!Object.keys(DB.divOverride[t]).length) delete DB.divOverride[t];
      if(typeof scheduleSave==='function')scheduleSave();
      renderEvoDiv();
    });
  });
  /* --- edición de dividendos (capa DB.divData) --- */
  host.querySelectorAll('[data-evoedit]').forEach(function(b){ b.addEventListener('click',function(e){ e.stopPropagation(); var t=(b.getAttribute('data-evoedit')||'').toUpperCase(); _evoEdit[t]=!_evoEdit[t]; _evoOpen[t]=true; _evoScrollTo=t; renderEvoDiv(); }); });
  host.querySelectorAll('[data-dpaga]').forEach(function(c){ c.addEventListener('click',function(e){ e.stopPropagation(); }); c.addEventListener('change',function(){ var t=(this.getAttribute('data-dpaga')||'').toUpperCase(); var o=_evoEnsure(t,null); o.paga=this.checked; _evoSave(t); }); });
  host.querySelectorAll('[data-df]').forEach(function(inp){ inp.addEventListener('click',function(e){ e.stopPropagation(); }); inp.addEventListener('change',function(){ var p=(this.getAttribute('data-df')||'').split('|'); var t=(p[0]||'').toUpperCase(); var f=p[1]; var o=_evoEnsure(t,null); var v=(this.value||'').trim(); if(v==='') delete o[f]; else o[f]=v; _evoSave(t); }); });
  host.querySelectorAll('[data-dy]').forEach(function(inp){ inp.addEventListener('click',function(e){ e.stopPropagation(); }); inp.addEventListener('change',function(){ var p=(this.getAttribute('data-dy')||'').split('|'); var t=(p[0]||'').toUpperCase(); var y=p[1]; var f=p[2]; var ay=_evoEnsure(t,y); var v=(this.value||'').trim(); if(v==='') delete ay[f]; else ay[f]=(f==='dpaBruto'||f==='dpaNeto')?num(v.replace(',','.')):v; if(f==='dpaBruto'){ if(v==='') delete ay.dpaNeto; else ay.dpaNeto=_evoNeto(num(v.replace(',','.'))); } _evoSave(t); }); });
  host.querySelectorAll('[data-dp]').forEach(function(inp){ inp.addEventListener('click',function(e){ e.stopPropagation(); }); inp.addEventListener('change',function(){ var p=(this.getAttribute('data-dp')||'').split('|'); var t=(p[0]||'').toUpperCase(); var y=p[1]; var idx=+p[2]; var f=p[3]; _evoPagosSeed(t,y); var ay=_evoEnsure(t,y); if(!ay.pagos[idx])return; var v=(this.value||'').trim(); var _bAnt=num(ay.pagos[idx].bruto), _nAnt=num(ay.pagos[idx].neto); ay.pagos[idx][f]=(f==='bruto'||f==='neto')?num(v.replace(',','.')):v; /* [27-sep-2026] el neto sigue al bruto si estaba vacío o era el 19 % automático del bruto anterior; un neto tecleado a mano se respeta */ if(f==='bruto' && (!(_nAnt>0) || Math.abs(_nAnt-_evoNeto(_bAnt))<0.00015)) ay.pagos[idx].neto=_evoNeto(num(v.replace(',','.'))); _evoSave(t); }); });
  host.querySelectorAll('[data-dpadd]').forEach(function(b){ b.addEventListener('click',function(e){ e.stopPropagation(); var p=(b.getAttribute('data-dpadd')||'').split('|'); var t=(p[0]||'').toUpperCase(); var y=p[1]; _evoPagosSeed(t,y); var ay=_evoEnsure(t,y); ay.pagos.push({exDiv:'',pago:'',bruto:0,neto:0,tipo:'ordinario'}); _evoEdit[t]=true; _evoOpen[t]=true; _evoScrollTo=t; _evoSave(t); }); });
  host.querySelectorAll('[data-dpdel]').forEach(function(b){ b.addEventListener('click',function(e){ e.stopPropagation(); var p=(b.getAttribute('data-dpdel')||'').split('|'); var t=(p[0]||'').toUpperCase(); var y=p[1]; var idx=+p[2]; _evoPagosSeed(t,y); var ay=_evoEnsure(t,y); ay.pagos.splice(idx,1); _evoSave(t); }); });
  host.querySelectorAll('[data-dyb]').forEach(function(c){ c.addEventListener('click',function(e){ e.stopPropagation(); }); c.addEventListener('change',function(){ var p=(this.getAttribute('data-dyb')||'').split('|'); var t=(p[0]||'').toUpperCase(); var y=p[1]; var f=p[2]; var ay=_evoEnsure(t,y); ay[f]=this.checked; _evoSave(t); }); });
  host.querySelectorAll('[data-dpb]').forEach(function(c){ c.addEventListener('click',function(e){ e.stopPropagation(); }); c.addEventListener('change',function(){ var p=(this.getAttribute('data-dpb')||'').split('|'); var t=(p[0]||'').toUpperCase(); var y=p[1]; var idx=+p[2]; var f=p[3]; _evoPagosSeed(t,y); var ay=_evoEnsure(t,y); if(!ay.pagos[idx])return; ay.pagos[idx][f]=this.checked; _evoSave(t); }); });
  host.querySelectorAll('[data-dpsuma]').forEach(function(b){ b.addEventListener('click',function(e){ e.stopPropagation(); var p=(b.getAttribute('data-dpsuma')||'').split('|'); var t=(p[0]||'').toUpperCase(); var y=p[1]; var s=_evoSumaPagos(evoAnioM(t,y)); var ay=_evoEnsure(t,y); ay.dpaBruto=s.bruto; ay.dpaNeto=s.neto; _evoSave(t); }); });
  host.querySelectorAll('tr.evo-main').forEach(function(tr){ tr.addEventListener('click',function(e){
    if(e.target.closest('[data-ficha]')) return;   /* el clic en el ticker abre la ficha */
    if(e.target.closest('input')) return;          /* el clic en la casilla de override no despliega */
    var t=(tr.getAttribute('data-evorow')||'').toUpperCase(); if(!t)return;
    _evoOpen[t]=!_evoOpen[t]; _evoScrollTo=t; renderEvoDiv();
  }); });
  host.querySelectorAll('[data-evocard]').forEach(function(c){ c.addEventListener('click',function(e){
    if(e.target.closest('[data-ficha]')) return;
    if(e.target.closest('.ec-det')) return;        /* clics dentro de la ficha no la cierran */
    if(e.target.closest('input,select,textarea,button,label')) return;
    var t=(c.getAttribute('data-evocard')||'').toUpperCase(); if(!t)return;
    _evoOpen[t]=!_evoOpen[t]; renderEvoDiv();
  }); });
  if(typeof _wireBuscador==='function'){ _wireBuscador(document.getElementById('evoSearch'), host.querySelectorAll('[data-fs]'), _evoBusca); }
  _evoFit();
  (function(){ var s=document.getElementById('evoScroll'); if(!s)return; void s.scrollHeight; s.scrollTop=_evoPrevScroll; if(_evoScrollTo){ var row=host.querySelector('tr.evo-main[data-evorow="'+_evoScrollTo+'"]'); if(row&&row.scrollIntoView){ try{ row.scrollIntoView({block:'nearest'}); }catch(e){ row.scrollIntoView(); } } _evoScrollTo=null; } })();
  if(!window._evoFitBound){ window._evoFitBound=true; window.addEventListener('resize',_evoFit); }
}

function _evoTipoOpts(sel){ var opts=['ordinario','complementario','a cuenta','extraordinario','scrip','único']; sel=(sel||''); var h='<option value=""></option>'; opts.forEach(function(o){ h+='<option value="'+o+'"'+(o===sel?' selected':'')+'>'+o+'</option>'; }); if(sel&&opts.indexOf(sel)<0)h+='<option value="'+_evoEsc(sel)+'" selected>'+_evoEsc(sel)+'</option>'; return h; }
function _evoEditHTML(r){
  var t=r.t, Y=_evoYear, esc=_evoEsc;
  var em=evoEmpresaM(t)||{}; var a=evoAnioM(t,Y)||{}; var ovy=_evoOvYear(t,Y)||{};
  var fld=function(lbl,attrs,val,ph,w){ return '<label style="font-size:11px;display:inline-flex;flex-direction:column;gap:2px;margin:0 8px 6px 0;color:#475569">'+lbl+'<input '+attrs+' value="'+esc(val==null?'':val)+'"'+(ph?(' placeholder="'+esc(ph)+'"'):'')+' style="width:'+(w||110)+'px;padding:3px 5px;border:1px solid var(--line);border-radius:5px;font-size:12px"></label>'; };
  var comp='<div style="margin-bottom:8px">'
    +'<div style="font-weight:700;font-size:12px;color:#1f3d6b;margin-bottom:4px">Empresa</div>'
    +'<label style="font-size:11px;margin-right:10px"><input type="checkbox" data-dpaga="'+esc(t)+'"'+(em.paga?' checked':'')+'> Paga dividendo</label>'
    +fld('Nombre','data-df="'+esc(t)+'|nombre" type="text"', em.nombre||'', t, 150)
    +fld('Moneda','data-df="'+esc(t)+'|moneda" type="text"', em.moneda||'', 'EUR', 60)
    +fld('Domicilio fiscal','data-df="'+esc(t)+'|domicilioFiscal" type="text"', em.domicilioFiscal||'', '', 130)
    +'<label style="font-size:11px;display:flex;flex-direction:column;gap:2px;color:#475569">Nota<textarea data-df="'+esc(t)+'|nota" rows="2" style="width:100%;padding:3px 5px;border:1px solid var(--line);border-radius:5px;font-size:12px">'+esc(em.nota||'')+'</textarea></label>'
    +'</div>';
  var yr='<div style="margin-bottom:8px">'
    +'<div style="font-weight:700;font-size:12px;color:#1f3d6b;margin-bottom:4px">Año '+Y+'</div>'
    +fld('Junta','data-dy="'+esc(t)+'|'+Y+'|junta" type="date"', (a.junta||'').slice(0,10), '', 150)
    +fld('Presentación resultados','data-dy="'+esc(t)+'|'+Y+'|presentacionResultados" type="date"', (a.presentacionResultados||'').slice(0,10), '', 150)
    +fld('Naturaleza','data-dy="'+esc(t)+'|'+Y+'|naturaleza" type="text"', a.naturaleza||'', 'ordinario', 120)
    +fld('Total bruto (€)','data-dy="'+esc(t)+'|'+Y+'|dpaBruto" type="number" step="0.0001"', (a.dpaBruto!=null?a.dpaBruto:''), '', 110)
    +'<span style="font-size:11px;color:#475569;margin:0 8px 6px 0;display:inline-flex;flex-direction:column;gap:2px">Total neto (auto −19%)<span style="padding:3px 5px;font-size:12px;font-weight:700;background:#f8fafc;border:1px solid var(--line);border-radius:5px;min-width:96px;text-align:right">'+((a.dpaNeto!=null)?_evoPf(a.dpaNeto,4)+' €':'—')+'</span></span>'
    +'<label style="font-size:11px;margin-right:10px"><input type="checkbox" data-dyb="'+esc(t)+'|'+Y+'|totalPrevisto"'+(a.totalPrevisto?' checked':'')+'> Total en previsión</label>'
    +'<button class="btn sm" data-dpsuma="'+esc(t)+'|'+Y+'" title="Poner el total = suma de los pagos" style="font-size:11px">= usar suma de pagos</button>'
    +'<label style="font-size:11px;display:flex;flex-direction:column;gap:2px;color:#475569;margin-top:4px">Nota de la previsión<textarea data-dy="'+esc(t)+'|'+Y+'|notaTotal" rows="1" style="width:100%;padding:3px 5px;border:1px solid var(--line);border-radius:5px;font-size:12px">'+esc(a.notaTotal||'')+'</textarea></label>'
    +'<div class="muted" style="font-size:11px">El <b>total</b> es independiente de los pagos. Márcalo <b>en previsión</b> (con nota) hasta confirmar los pagos con sus fechas ex-dividendo y de pago.</div>'
    +_evoControlHTML(a)
    +'</div>';
  var pagos=a.pagos||[];
  var inpS='width:100%;padding:2px 4px;border:1px solid var(--line);border-radius:4px;font-size:11px';
  var prows=pagos.map(function(p,i){ return '<tr>'
    +'<td style="text-align:center;color:#94a3b8">'+(i+1)+'</td>'
    +'<td><input type="date" data-dp="'+esc(t)+'|'+Y+'|'+i+'|exDiv" value="'+esc((p.exDiv||'').slice(0,10))+'" style="'+inpS+'"></td>'
    +'<td><input type="date" data-dp="'+esc(t)+'|'+Y+'|'+i+'|pago" value="'+esc((p.pago||'').slice(0,10))+'" style="'+inpS+'"></td>'
    +'<td><input type="number" step="0.0001" data-dp="'+esc(t)+'|'+Y+'|'+i+'|bruto" value="'+esc(p.bruto==null?'':p.bruto)+'" style="'+inpS+';text-align:right"></td>'
    +'<td><input type="number" step="0.0001" data-dp="'+esc(t)+'|'+Y+'|'+i+'|neto" value="'+esc(p.neto==null?'':p.neto)+'" style="'+inpS+';text-align:right"></td>'
    +'<td><select data-dp="'+esc(t)+'|'+Y+'|'+i+'|tipo" style="'+inpS+'">'+_evoTipoOpts(p.tipo)+'</select><div style="margin-top:2px">'+_evoTipoBadge(p.tipo,p.previsto,p.clase)+'</div></td>'
    +'<td style="text-align:center"><input type="checkbox" data-dpb="'+esc(t)+'|'+Y+'|'+i+'|previsto"'+(p.previsto?' checked':'')+' title="Pago previsto (sin confirmar)"></td>'
    +'<td><button class="btn sm" data-dpdel="'+esc(t)+'|'+Y+'|'+i+'" title="Borrar pago" style="color:#dc2626">✕</button></td>'
    +'</tr>'; }).join('');
  var pag='<div style="font-weight:700;font-size:12px;color:#1f3d6b;margin-bottom:4px">Pagos '+Y+'</div>'
    +'<div style="overflow:auto"><table style="width:100%;font-size:11px"><thead><tr><th>#</th><th>Ex-dividendo</th><th>Pago</th><th class="num">Bruto (€)</th><th class="num">Neto (€)</th><th>Tipo</th><th title="Pago previsto sin confirmar">Prev.</th><th></th></tr></thead><tbody>'+(prows||'<tr><td colspan="8" class="muted" style="padding:6px">Sin pagos aún. Añade el primero.</td></tr>')+'</tbody></table></div>'
    +'<button class="btn sm" data-dpadd="'+esc(t)+'|'+Y+'" style="margin-top:5px">+ Añadir pago</button>';
  return '<div style="border:1px dashed #93c5fd;border-radius:8px;padding:10px;margin-top:4px;background:#fff">'+comp+yr+pag+'</div>';
}
function _evoDetalleHTML(r){
  var t=r.t;
  var _nowY=new Date().getFullYear(); var esFut=_evoYear>_nowY;
  var editBtn=esFut?'':('<button class="btn sm" data-evoedit="'+_evoEsc(t)+'" style="float:right;font-size:11px;'+(_evoEdit[t]?'background:#1f3d6b;color:#fff;':'')+'">'+(_evoEdit[t]?'✓ Cerrar edición':'✏️ Editar dividendos')+'</button><div style="clear:both"></div>');
  if(!esFut && _evoEdit[t]) return editBtn+_evoEditHTML(r);
  var a=r.a;
  var notaHTML=(r.e&&r.e.nota)?'<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:6px;padding:6px 8px;margin-bottom:8px;font-size:12px;color:#9a3412">📝 '+_evoEsc(r.e.nota)+'</div>':'';
  /* [B6] de dónde sale el importe estimado: anotación tuya / publicado / proyección. Antes solo
     distinguía «pisado a mano» vs «proyección», y el caso publicado se contaba como proyección. */
  var _org = (r.ovr!=null)
      ? (' (anotado por ti'+(r.pubDist!=null?('; dividendos.json publica '+_evoPf(r.pubDist,4)+' € — manda tu anotación'):'')+')')
      : ((r.pub!=null) ? ' (ya publicado en dividendos.json)'
                       : (' (proyección '+_evoPf(_evoCrecAno(_evoYear),1)+'%/año desde '+(_evoYear-1)+')'));
  if(!a){ return editBtn+notaHTML+'<span class="muted" style="font-size:12px">'+((r.dpaB!=null)?('Dividendo <b>estimado</b> '+_evoYear+': <b>'+_evoPf(r.dpaB,4)+' €</b>'+_org+'. Los pagos, la junta y demás se rellenan cuando el año pase a ser el vigente.'):('Sin datos de dividendo para '+_evoYear+'.'+(esFut?'':' Pulsa «✏️ Editar dividendos» para añadirlos a mano.')))+'</span>'; }
  var meta=[];
  if(a.naturaleza) meta.push('Naturaleza: <b>'+_evoEsc(a.naturaleza)+'</b>');
  if(a.nPagos) meta.push('Nº pagos: <b>'+a.nPagos+'</b>');
  if(a.racha) meta.push('Racha: <b>'+a.racha+' años</b>');
  if(a.deltaPct!=null) meta.push('Δ vs año ant.: <b>'+((a.deltaPct>=0?'+':'')+(num(a.deltaPct)*100).toFixed(1)+'%')+'</b>');
  if(a.dpaNeto!=null) meta.push('DPA neto: <b>'+_evoPf(a.dpaNeto,4)+' €</b>');
  if(a.primaAsistencia) meta.push('Prima junta: <b>'+_evoPf(a.primaAsistencia,4)+' €</b>');
  meta.push('Presentación resultados: <b>'+_evoFecha(a.presentacionResultados)+'</b>');
  var metaHTML='<div style="font-size:12px;margin-bottom:6px;color:#334155">'+meta.join(' &nbsp;·&nbsp; ')+'</div>';
  var pagos=a.pagos||[];
  var pagosHTML;
  if(!pagos.length){ pagosHTML='<span class="muted" style="font-size:12px">Sin pagos registrados este año.</span>'; }
  else {
    pagosHTML='<table style="width:auto;font-size:12px"><thead><tr>'
      +'<th>#</th><th>Ex-dividendo</th><th>Pago</th><th class="num">Bruto (€)</th><th class="num">Neto (€)</th><th>Tipo</th></tr></thead><tbody>'
      +pagos.map(function(p,i){ return '<tr><td>'+(i+1)+'</td><td>'+_evoFecha(p.exDiv)+'</td><td>'+_evoFecha(p.pago)+'</td>'
        +'<td class="num">'+_evoPf(p.bruto,4)+'</td><td class="num">'+_evoPf(p.neto,4)+'</td><td>'+_evoTipoBadge(p.tipo,p.previsto,p.clase)+'</td></tr>'; }).join('')
      +'</tbody></table>';
  }
  return editBtn+notaHTML+metaHTML+_evoControlHTML(a)+pagosHTML;
}
