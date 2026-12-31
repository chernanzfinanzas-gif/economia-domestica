function addYear(){
  const dataYears=[...new Set(DB.presupuesto.map(pAnio))].sort((a,b)=>b-a);
  const src=dataYears.length?dataYears[0]:(presYear||new Date().getFullYear());
  let ty=prompt('¿Año del nuevo presupuesto? (se copiará del más reciente: '+src+')', String(src+1));
  ty=parseInt(ty,10); if(!ty) return;
  if(DB.presupuesto.some(p=>pAnio(p)===ty)){
    if(!confirm('Ya existe presupuesto para '+ty+'. ¿Sobrescribirlo copiando de '+src+'?')) return;
    DB.presupuesto=DB.presupuesto.filter(p=>pAnio(p)!==ty);
  }
  DB.presupuesto.filter(p=>pAnio(p)===src).forEach(p=>{
    DB.presupuesto.push({id:uid(),categoriaId:p.categoriaId,importe:p.importe,frecuencia:p.frecuencia,metodoPago:p.metodoPago,renovacion:p.renovacion,anio:ty});
  });
  presYear=ty; fillPresYear(); renderPres(); scheduleSave();
  /* [P·REV] A propósito NO se copia el campo `rev` de las filas de origen: el presupuesto
     nuevo nace con todas las partidas SIN revisar, que es justo lo que hace útil la marca. */
  var _n=DB.presupuesto.filter(function(p){return pAnio(p)===ty;}).length;
  if(typeof showToast==='function')showToast('Presupuesto '+ty+' creado copiando '+src+' · '+_n+' partidas sin revisar');
}

/* [B1 · 26-jul-2026] Etiqueta del mes a prueba de arranque. `curMonth` se fija en initPeriod(),
   que corre después de cargar la base; si algo repinta el Panel antes (o initPeriod falla),
   MESES[undefined] reventaba con «Cannot read properties of undefined (reading 'replace')» y el
   Panel entero se quedaba EN BLANCO, avisos incluidos. Detectado al probar B1. */
function _mesLbl(m){ var i=(m==null||isNaN(m))?new Date().getMonth():((+m%12)+12)%12;
  var s=(typeof MESES!=='undefined'&&MESES&&MESES[i])?MESES[i]:''; return s?s.replace(/^./,function(c){return c.toUpperCase();}):''; }
function initPeriod(){
  const now=new Date();
  curYear = curYear || now.getFullYear();
  curMonth = (curMonth!=null)? curMonth : now.getMonth();
  const ys=$('#mYear'); ys.innerHTML='';
  const years=new Set([now.getFullYear(), now.getFullYear()-1, curYear]);
  DB.movimientos.forEach(m=>years.add(+m.fecha.slice(0,4)));
  [...years].sort((a,b)=>b-a).forEach(y=>{const o=document.createElement('option');o.value=y;o.textContent=y;ys.appendChild(o);});
  ys.value=curYear;
  const ms=$('#mMonth'); ms.innerHTML='';
  MESES.forEach((m,i)=>{const o=document.createElement('option');o.value=i;o.textContent=m.charAt(0).toUpperCase()+m.slice(1);ms.appendChild(o);});
  ms.value=curMonth;
}

let presYear;
let panelMode='mes';
let movFiltCats=new Set(), movFiltTits=new Set(), movFiltCom=new Set(), movFiltDet=new Set();
let movSoloSin=false;              /* filtro «solo sin comprobar» (conciliación bancaria) */
window._mvVisibles=[];             /* ids mostrados ahora mismo — lo usa «Marcar los visibles» */
function catById(id){ return DB.categorias.find(c=>c.id===id); }
/* Efecto de un movimiento en los TOTALES DE PRESUPUESTO (gasto/ingreso del mes), con
   REGULARIZACIÓN: un ingreso dentro de una categoría de GASTO resta del gasto (es una
   devolución que reduce ese gasto, no un ingreso nuevo); simétrico para un gasto en categoría
   de ingreso. Sin categoría → se clasifica por el tipo del movimiento. NO se usa para el saldo
   de cuentas (ese sí cuenta el dinero que entra/sale por su tipo real). */
function _movBudget(m){
  /* REEMBOLSABLE: adelanto que se recupera integro por transferencia. Se ve en la lista de
     Movimientos —para no olvidarlo ni duplicarlo— pero NO computa en ningun total del hogar:
     ni gasto, ni ingreso, ni tasa de ahorro, ni inflacion personal, ni Cumplimiento. Su suma y
     su resta viven en la pestana Reembolsables, que es una vista sobre estos mismos apuntes. */
  if(m && m.reemb) return {ing:0, gas:0};
  var imp=num(m&&m.importe), tt=m&&m.tipo; var c=catById(m&&m.categoriaId); var ct=c?c.tipo:null;
  if(ct==='gasto') return {ing:0, gas:(tt==='gasto'?imp:(tt==='ingreso'?-imp:0))};
  if(ct==='ingreso') return {ing:(tt==='ingreso'?imp:(tt==='gasto'?-imp:0)), gas:0};
  if(tt==='gasto') return {ing:0, gas:imp};
  if(tt==='ingreso') return {ing:imp, gas:0};
  return {ing:0, gas:0};
}
function _sumBudget(movs){ var ing=0, gas=0; (movs||[]).forEach(function(m){ var e=_movBudget(m); ing+=e.ing; gas+=e.gas; }); return {ing:ing, gas:gas}; }
function baseYear(){ return (DB.config&&DB.config.anioBasePresupuesto)||2026; }
function pAnio(p){ return p.anio||baseYear(); }
function presFor(id,year){ return DB.presupuesto.find(p=>p.categoriaId===id && pAnio(p)===year); }
function presYears(){ const s=new Set(DB.presupuesto.map(pAnio)); s.add(new Date().getFullYear()); if(presYear) s.add(presYear); return [...s].sort((a,b)=>b-a); }
function fillPresYear(){
  const ys=presYears();
  const sel=$('#presYear');
  if(sel){ sel.innerHTML=''; ys.forEach(y=>{const o=document.createElement('option');o.value=y;o.textContent=y;sel.appendChild(o);}); sel.value=presYear; }
  const sel2=$('#presDesgloseYear');
  if(sel2){ sel2.innerHTML=''; ys.forEach(y=>{const o=document.createElement('option');o.value=y;o.textContent=y;sel2.appendChild(o);}); sel2.value=presYear; }
}

function fillCatSelects(){
  const groups={};
  DB.categorias.forEach(c=>{(groups[c.grupo]=groups[c.grupo]||[]).push(c);});
  const sel=$('#movCat'); if(sel){ sel.innerHTML='';
    Object.keys(groups).sort().forEach(g=>{
      const og=document.createElement('optgroup');og.label=g;
      groups[g].forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.nombre;og.appendChild(o);});
      sel.appendChild(og);
    }); }
  renderCatDD();
}
function renderCatDD(){
  const p=$('#catDDpanel'); if(!p) return;
  const groups={};
  DB.categorias.forEach(c=>{(groups[c.grupo]=groups[c.grupo]||[]).push(c);});
  let html='<label style="font-weight:700"><input type="checkbox" id="catDDall">Todas / ninguna</label>';
  Object.keys(groups).sort().forEach(g=>{
    html+='<div class="g">'+g+'</div>';
    groups[g].forEach(c=>{ const ck=movFiltCats.has(c.id)?'checked':''; html+='<label><input type="checkbox" class="catCk" value="'+c.id+'" '+ck+'>'+c.nombre+'</label>'; });
  });
  p.innerHTML=html; updateCatDDbtn();
}
function updateCatDDbtn(){ const b=$('#catDDbtn'); if(b) b.textContent='Categorías'+(movFiltCats.size?' ('+movFiltCats.size+')':'')+' ▾'; }
function fillGrupoList(){
  const dl=$('#grupoList'); dl.innerHTML='';
  [...new Set(DB.categorias.map(c=>c.grupo))].sort().forEach(g=>{const o=document.createElement('option');o.value=g;dl.appendChild(o);});
}

function monthMovs(){
  const pref = curYear+'-'+String(curMonth+1).padStart(2,'0');
  return DB.movimientos.filter(m=>m.fecha.startsWith(pref));
}
function semClass(ratio){ return ratio<=1?'g':ratio<=1.1?'a':'r'; }
function barColor(cls){ return cls==='g'?'var(--green)':cls==='a'?'var(--amber)':'var(--red)'; }

/* ----- PANEL ----- */
function _pnlSpark(vals,w,h,col,fill){
  if(!vals||!vals.length) return '';
  var mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals),rg=(mx-mn)||1;
  var P=vals.map(function(v,i){return [i/(vals.length-1)*w, h-((v-mn)/rg)*(h-4)-2];});
  var L=P.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);}).join(' ');
  var A='M0 '+h+' '+P.map(function(p){return 'L'+p[0].toFixed(1)+' '+p[1].toFixed(1);}).join(' ')+' L'+w+' '+h+' Z';
  return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" style="width:100%;height:'+h+'px;display:block">'+(fill?'<path d="'+A+'" fill="'+fill+'"/>':'')+'<path d="'+L+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function _pnl12m(){
  var out={ing:[],gas:[],aho:[]};
  for(var i=11;i>=0;i--){ var mmn=curMonth-i, yy=curYear; while(mmn<0){mmn+=12;yy--;} var pref=yy+'-'+String(mmn+1).padStart(2,'0');
    var mv=(DB.movimientos||[]).filter(function(x){return (x.fecha||'').indexOf(pref)===0;});
    /* [C13 · 27-jul-2026] Sumaba por m.tipo directo, sin mirar el tipo de la CATEGORÍA: era el
       último sitio del hogar que no regularizaba las devoluciones. Resultado: el punto del mes
       actual de este sparkline no coincidía con el KPI grande que tiene justo encima —que sí usa
       _movBudget—, y la diferencia eran exactamente tus reembolsos. Ahora los dos cuentan igual. */
    var ii=0, gg=0;
    mv.forEach(function(x){ var b=_movBudget(x); ii+=b.ing||0; gg+=b.gas||0; });
    out.ing.push(ii); out.gas.push(gg); out.aho.push(ii-gg);
  }
  return out;
}
function _pnlDelta(cur,prev,upGood){
  if(prev==null||Math.abs(prev)<0.005) return '';
  var d=(cur-prev)/Math.abs(prev); var up=d>=0; var good=(up===upGood);
  return '<span class="kdelta '+(good?'up':'dn')+'">'+(up?'▲':'▼')+' '+Math.abs(d*100).toFixed(0)+'%</span>';
}
/* ===== P1 · Tasa de ahorro: racha + tendencia (Panel) ===== */
function renderPanelAhorro(){
  var el=document.getElementById('panelAhorro'); if(!el)return;
  var movs=DB.movimientos||[]; var cy=(typeof curYear!=='undefined')?curYear:new Date().getFullYear();
  // objetivo % derivado del ahorro objetivo anual ÷ ingresos previstos
  var ingPrev=0; (DB.categorias||[]).filter(function(c){return c.tipo==='ingreso';}).forEach(function(c){ var p=presFor(c.id,cy); if(p)ingPrev+=(typeof mensual==='function'?mensual(p):num(p.importe))*12; });
  var objE=(typeof _presAhorroObj==='function')?_presAhorroObj(cy):0;
  var objPct=(objE>0&&ingPrev>0)?(objE/ingPrev*100):null; var objUsed=objPct!=null?objPct:20, objDef=objPct==null;
  /* [C15 · 27-jul-2026] Sumaba por m.tipo y encima con Math.abs(), así que fallaba DOS veces:
     una devolución cruzada (ingreso dentro de una categoría de gasto) inflaba ingreso y gasto a la
     vez, y un gasto apuntado en negativo —la otra forma de anotar un reembolso— se contaba con el
     signo cambiado, sumando en lugar de restar. En la base real eran 8 devoluciones (746,61 €) y
     2 gastos negativos (22,01 €). Ahora usa _movBudget, como el hero, el Desglose, Cumplimiento e
     Inflación personal: el signo lo pone el tipo de la CATEGORÍA, no el del movimiento. */
  // serie mensual de tasa
  var bym={}; movs.forEach(function(m){ var k=(''+(m.fecha||'')).slice(0,7); if(k.length!==7)return; bym[k]=bym[k]||{i:0,g:0}; var b=_movBudget(m); bym[k].i+=b.ing||0; bym[k].g+=b.gas||0; });
  var meses=Object.keys(bym).sort(); if(meses.length<2){ el.innerHTML=''; return; }
  function tOf(k){ var d=bym[k]; return d&&d.i? (d.i-d.g)/d.i*100 : 0; }
  var racha=0; for(var i=meses.length-1;i>=0;i--){ if(tOf(meses[i])>=objUsed)racha++; else break; }
  var last12=meses.slice(-12); var cumpl=last12.filter(function(k){return tOf(k)>=objUsed;}).length;
  var t12=last12.reduce(function(a,k){return {i:a.i+bym[k].i,g:a.g+bym[k].g};},{i:0,g:0}); var tasa12=t12.i?((t12.i-t12.g)/t12.i*100):0;
  function med(a){ if(!a.length)return 0; var s=a.slice().sort(function(x,y){return x-y;}); var n=s.length; return n%2? s[(n-1)/2] : (s[n/2-1]+s[n/2])/2; }
  function medY(y){ return med(meses.filter(function(k){return k.slice(0,4)===(''+y);}).map(tOf)); }
  var mcur=medY(cy), mprev=medY(cy-1), hasPrev=meses.some(function(k){return k.slice(0,4)===(''+(cy-1));}), yoy=mcur-mprev;
  // sparkline con línea de objetivo
  var ML=['','E','F','M','A','M','J','J','A','S','O','N','D'];
  var vals=last12.map(tOf); var W=520,H=54,pl=4,pr=4,pt=6,pb=14; var pw=W-pl-pr,ph=H-pt-pb;
  var mn=Math.min.apply(null,vals.concat([objUsed,0])), mx=Math.max.apply(null,vals.concat([objUsed]));
  var X=function(i){return pl+pw*(vals.length>1?i/(vals.length-1):0.5);}, Y=function(v){return pt+ph*(1-(v-mn)/((mx-mn)||1));};
  var poly=vals.map(function(v,i){return X(i).toFixed(0)+','+Y(v).toFixed(0);}).join(' ');
  var dots=vals.map(function(v,i){return '<circle cx="'+X(i).toFixed(0)+'" cy="'+Y(v).toFixed(0)+'" r="2.6" fill="'+(v>=objUsed?'#16a34a':'#dc2626')+'"/>';}).join('');
  var xlab=last12.map(function(k,i){return '<text x="'+X(i).toFixed(0)+'" y="'+(H-3)+'" text-anchor="middle" font-size="8" fill="#94a3b8">'+ML[+k.slice(5,7)]+'</text>';}).join('');
  var oY=Y(objUsed).toFixed(0);
  var svg='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:54px"><line x1="'+pl+'" y1="'+oY+'" x2="'+(W-pr)+'" y2="'+oY+'" stroke="#16a34a" stroke-dasharray="3 3" stroke-width="1"/><text x="'+(W-pr)+'" y="'+(+oY-2)+'" text-anchor="end" font-size="8" fill="#16a34a">obj '+objUsed.toFixed(0)+'%</text><polyline points="'+poly+'" fill="none" stroke="#94a3b8" stroke-width="1.3"/>'+dots+xlab+'</svg>';
  var k=function(l,v,vcls,p){return '<div class="pah-k"><div class="l">'+l+'</div><div class="v '+(vcls||'')+'">'+v+'</div>'+(p?'<div class="p">'+p+'</div>':'')+'</div>';};
  el.innerHTML='<div class="pah"><div class="pah-h">🐖 Tasa de ahorro <span class="pah-obj">objetivo '+objUsed.toFixed(0)+'%'+(objDef?' (por defecto)':'')+'</span></div>'
    +'<div class="pah-kpis">'
    +k('Tasa a 12 meses',tasa12.toFixed(0)+'%',tasa12>=objUsed?'g':'r','de tus ingresos, últimos 12 m')
    +k('Racha actual',racha+' '+(racha===1?'mes':'meses'),racha>=3?'g':'','seguidos ≥ objetivo')
    +k('Típica (mediana)',mcur.toFixed(0)+'%',yoy>=0?'g':'r',hasPrev?((cy-1)+': '+mprev.toFixed(0)+'% ('+(yoy>=0?'+':'')+yoy.toFixed(0)+' pp)'):'mediana mensual '+cy)
    +k('Meses cumplidos',cumpl+'/'+last12.length,'','de los últimos meses')
    +'</div><div class="pah-spark">'+svg+'</div>'
    +(objDef?'<div class="pah-note">Estás usando un objetivo por defecto del <b>20%</b>. Define tu <b>ahorro objetivo</b> anual en Presupuesto y la racha se calculará con tu meta real.</div>':'')
    +'</div>';
}
/* ===== H1 · Autonomía de ingresos (Panel) ===== */
function renderPanelAutonomia(){
  var el=document.getElementById('panelAutonomia'); if(!el)return;
  var movs=DB.movimientos||[]; var cm={}; (DB.categorias||[]).forEach(function(c){cm[c.id]=c;});
  var last=null; movs.forEach(function(m){ if(m.fecha&&(!last||m.fecha>last))last=m.fecha; });
  if(!last){ el.innerHTML=''; return; }
  var start=new Date(last+'T00:00:00'); start.setMonth(start.getMonth()-11); start.setDate(1);
  var startISO=start.getFullYear()+'-'+String(start.getMonth()+1).padStart(2,'0');
  var PAS=/dividend|interes|interés|alquiler|renta|cup[oó]n/i;
  var src={}, totIng=0, pas=0;
  movs.forEach(function(m){ if(m.tipo!=='ingreso'||!m.fecha)return; if(m.fecha.slice(0,7)<startISO)return; var c=cm[m.categoriaId]; var nm=c?c.nombre:'(sin)'; var v=Math.abs(num(m.importe)); src[nm]=src[nm]||{v:0,pas:PAS.test(nm)}; src[nm].v+=v; totIng+=v; if(PAS.test(nm))pas+=v; });
  if(totIng<=0){ el.innerHTML=''; return; }
  var srcArr=Object.keys(src).map(function(k){return {k:k,v:src[k].v,pas:src[k].pas,pct:src[k].v/totIng*100};}).sort(function(a,b){return b.v-a.v;});
  var pasPct=pas/totIng*100, topPct=srcArr[0].pct, topN=srcArr[0].k;
  var FE=(typeof fondoEmergencia==='function')?fondoEmergencia():null; var meses=(FE&&FE.meses!=null)?FE.meses:null;
  var gastoAnual=(FE&&FE.gastoMes)?FE.gastoMes*12:0; var covPas=gastoAnual>0?pas/gastoAnual*100:0;
  var eur0=function(v){return Math.round(v).toLocaleString('es-ES')+' €';};
  var mesCls=meses==null?'':(meses<3?'r':(meses<6?'a':'g'));
  var depCls=topPct>=60?'r':(topPct>=40?'a':'g');
  var k=function(l,v,vcls,p){return '<div class="pau-k"><div class="l">'+l+'</div><div class="v '+(vcls||'')+'">'+v+'</div>'+(p?'<div class="p">'+p+'</div>':'')+'</div>';};
  var kpis='<div class="pau-kpis">'
    +k('Ingreso pasivo',pasPct.toFixed(0)+'%',pasPct>=25?'g':'',eur0(pas)+'/año (dividendos, intereses…)')
    +k('Dependencia',topPct.toFixed(0)+'%',depCls,'de tu mayor fuente ('+topN+')')
    +k('Meses de colchón',meses==null?'—':meses.toFixed(1),mesCls,'efectivo ÷ gasto mensual')
    +k('Cobertura pasiva',covPas.toFixed(0)+'%',covPas>=100?'g':'',eur0(pas)+' de '+eur0(gastoAnual)+' de gasto')
    +'</div>';
  var maxV=srcArr[0].v||1;
  var rows=srcArr.slice(0,7).map(function(s){ var w=(s.v/maxV*100).toFixed(0); var col=s.pas?'linear-gradient(90deg,#16a34a,#22c55e)':'linear-gradient(90deg,#4f46e5,#6366f1)'; return '<div class="pau-row"><div class="nm">'+s.k+'<span class="tag '+(s.pas?'p':'a')+'">'+(s.pas?'pasivo':'activo')+'</span></div><div class="pau-bar"><i style="width:'+w+'%;background:'+col+'"></i></div><div class="pc">'+s.pct.toFixed(0)+'% · '+eur0(s.v)+'</div></div>'; }).join('');
  el.innerHTML='<div class="pau"><div class="pau-h">🧭 Autonomía de ingresos</div>'
    +'<div class="pau-sub">Últimos 12 meses. De dónde viene tu dinero, cuánto dependes de una sola fuente y cuánto aguantarías sin ingresos activos.</div>'
    +kpis
    +'<div class="pau-src">'+rows+'</div>'
    +'<div class="pau-note">Cuanto <b>mayor la dependencia</b> de una fuente (p. ej. dos nóminas), más frágil tu autonomía; cuanto <b>más ingreso pasivo y más meses de colchón</b>, más libre eres para decidir. Tu dividendo ya cubre el '+covPas.toFixed(0)+'% de tu gasto.</div>'
    +'</div>';
}
function renderPanel(){
  const isYear = panelMode==='anio';
  const bm=$('#mModeMes'), ba=$('#mModeAnio'); if(bm)bm.classList.toggle('on',!isYear); if(ba)ba.classList.toggle('on',isYear);
  const mm=$('#mMonth'); if(mm){ mm.disabled=isYear; mm.style.opacity=isYear?0.45:1; }
  const suf = isYear?'del año':'del mes';
  $('#panelTitle').textContent='Panel';
  const _pph=$('#panelHeroPer'); if(_pph)_pph.textContent=isYear? (''+curYear) : (_mesLbl(curMonth)+' '+curYear);
  /* El KPI del banner (#panelHeroKpi) se rellena en renderPanelDash() (js/04-plan.js), con el MISMO
     cálculo de saludFinanciera() que usa la sección "Salud financiera" de más abajo — así los dos
     números nunca pueden desincronizarse (antes se calculaba también aquí, por separado). */
  const _bOpen=window._pBudOpen!==false;
  const bh=$('#panelBudgetH'); if(bh){ bh.innerHTML='<span class="pcol-arw'+(_bOpen?' open':'')+'">▶</span>Seguimiento del presupuesto ('+(isYear?'año':'mes')+')'; bh.classList.add('pcol-h'); }
  const pref = isYear? (''+curYear) : (curYear+'-'+String(curMonth+1).padStart(2,'0'));
  const movs = DB.movimientos.filter(m=>m.fecha.startsWith(pref));
  const _sM=_sumBudget(movs); const ing=_sM.ing, gas=_sM.gas;
  const ahorro=ing-gas;
  const mult = isYear?12:1;
  let presGasto=0, presIng=0;
  DB.presupuesto.filter(p=>pAnio(p)===curYear).forEach(p=>{const c=catById(p.categoriaId); if(!c)return; const v=(!isYear&&typeof presMesDe==='function')?presMesDe(p,curYear,curMonth):mensual(p)*mult; if(c.tipo==='gasto') presGasto+=v; else presIng+=v;});
  const prevPref = isYear? (''+(curYear-1)) : ((curYear-1)+'-'+String(curMonth+1).padStart(2,'0'));
  const prevMovs = DB.movimientos.filter(m=>m.fecha.startsWith(prevPref));
  const _sP=_sumBudget(prevMovs); const pIng=_sP.ing, pGas=_sP.gas;
  const pAho=pIng-pGas; const hasPrev=prevMovs.length>0;
  const yMovs=DB.movimientos.filter(m=>(m.fecha||'').startsWith(''+curYear));
  const _sY=_sumBudget(yMovs); const ingA=_sY.ing, gasA=_sY.gas;
  const ahoA=ingA-gasA;
  const tasa = ing>0? (ahorro/ing*100):0;
  const tasaA = ingA>0? (ahoA/ingA*100):0;
  const s12=_pnl12m();
  const yoyHero = (hasPrev&&Math.abs(pAho)>=0.005)? (' · vs '+(curYear-1)+': '+((ahorro-pAho)>=0?'+':'')+(((ahorro-pAho)/Math.abs(pAho))*100).toFixed(0)+'%') : '';
  const heroPer = isYear? (''+curYear) : (_mesLbl(curMonth)+' '+curYear);
  const ph=$('#panelHero');
  if(ph) ph.innerHTML='<div class="ph"><div class="ph-main"><div class="ph-per">Ahorro · '+heroPer+'</div>'
    +'<div class="ph-big '+(ahorro<0?'ph-neg':'')+'">'+fmt(ahorro)+(ing>0?'<span class="ph-tasa">tasa '+tasa.toFixed(0)+'%</span>':'')+'</div>'
    +'<div class="ph-cap">Previsto '+fmt(presIng-presGasto)+yoyHero+'</div></div>'
    +'<div class="ph-spark">'+_pnlSpark(s12.aho,190,52,'#fff','rgba(255,255,255,.18)')+'</div></div>';
  const budPct = presGasto? Math.round(gas/presGasto*100) : 0;
  const budCls = semClass(presGasto? gas/presGasto : (gas?2:0));
  const budColor = budCls==='g'?'var(--green)':budCls==='a'?'var(--amber)':'var(--red)';
  const kIn='<div class="kpi k-in"><div class="k-top"><span class="k-ic">↘</span><span class="k-lbl">Ingresos '+suf+'</span>'+_pnlDelta(ing,pIng,true)+'</div>'
    +'<div class="k-val">'+fmt(ing)+'</div><div class="k-year">Año <b>'+fmt(ingA)+'</b> · ppto '+fmt(presIng)+'</div>'
    +'<div class="k-spark">'+_pnlSpark(s12.ing,200,24,'var(--green)','rgba(22,163,74,.10)')+'</div></div>';
  const kOut='<div class="kpi k-out"><div class="k-top"><span class="k-ic">↗</span><span class="k-lbl">Gastos '+suf+'</span>'+_pnlDelta(gas,pGas,false)+'</div>'
    +'<div class="k-val">'+fmt(gas)+'</div><div class="k-year">Año <b>'+fmt(gasA)+'</b> · ppto '+fmt(presGasto)+'</div>'
    +'<div class="k-spark">'+_pnlSpark(s12.gas,200,24,'var(--red)','rgba(220,38,38,.08)')+'</div></div>';
  const kSave='<div class="kpi k-save"><div class="k-top"><span class="k-ic">＝</span><span class="k-lbl">Ahorro '+suf+'</span>'+_pnlDelta(ahorro,pAho,true)+'</div>'
    +'<div class="k-val '+(ahorro<0?'neg':'')+'">'+fmt(ahorro)+'</div><div class="k-year">Año <b>'+fmt(ahoA)+'</b> · tasa '+tasaA.toFixed(0)+'%</div>'
    +'<div class="k-spark">'+_pnlSpark(s12.aho,200,24,'var(--brand)','rgba(37,99,235,.10)')+'</div></div>';
  const kBud='<div class="kpi k-bud"><div class="k-top"><span class="k-ic">◐</span><span class="k-lbl">Salud del ppto.</span></div>'
    +'<div class="k-body"><div class="k-ring" style="--p:'+Math.min(100,budPct)+';--rc:'+budColor+'"><div class="k-ring-in">'+budPct+'%</div></div>'
    +'<div class="k-year">Consumido<br><b>'+fmt(gas)+'</b> de '+fmt(presGasto)+'<br>'+(presGasto>=gas?'<span style="color:var(--green)">quedan '+fmt(presGasto-gas)+'</span>':'<span style="color:var(--red)">excede '+fmt(gas-presGasto)+'</span>')+'</div></div></div>';
  $('#panelCards').innerHTML=kIn+kOut+kSave+kBud;
  if(typeof renderPanelAhorro==='function')renderPanelAhorro();
  if(typeof renderPanelAutonomia==='function')renderPanelAutonomia();
  const groups={};
  DB.categorias.filter(c=>c.tipo==='gasto').forEach(c=>{
    const p=presFor(c.id,curYear); const pres=(p?mensual(p):0)*mult;
    const real=movs.filter(m=>m.categoriaId===c.id).reduce((s,m)=>s+_movBudget(m).gas,0);
    const g=groups[c.grupo]=groups[c.grupo]||{pres:0,real:0};
    g.pres+=pres; g.real+=real;
  });
  const rowsHTML=Object.keys(groups).sort().map(g=>{
    const o=groups[g]; const ratio=o.pres?o.real/o.pres:(o.real?2:0); const cls=semClass(ratio);
    const pct=o.pres?Math.min(100,Math.round(o.real/o.pres*100)):0; const dev=o.pres-o.real;
    return '<div class="pbud-row"><div class="pbud-top"><span class="pbud-name">'+g+'</span><span class="pbud-fig"><b>'+fmt(o.real)+'</b> / '+fmt(o.pres)+'</span></div>'
      +'<div class="pbud-bar"><i style="width:'+pct+'%;background:'+barColor(cls)+'"></i></div>'
      +'<div class="pbud-bot"><span class="pill '+cls+'">'+(o.pres?Math.round(o.real/o.pres*100):0)+'%</span>'
      +'<span class="pbud-dev '+(dev>=0?'pos':'neg')+'">'+(dev>=0?'queda ':'excede ')+fmt(Math.abs(dev))+'</span></div></div>';
  }).join('');
  const tot=Object.values(groups).reduce((a,o)=>({pres:a.pres+o.pres,real:a.real+o.real}),{pres:0,real:0});
  const totDev=tot.pres-tot.real;
  $('#panelBudget').innerHTML = rowsHTML? ('<div class="pbud">'+rowsHTML+'<div class="pbud-total"><span>TOTAL</span><span class="pbud-fig"><b>'+fmt(tot.real)+'</b> / '+fmt(tot.pres)+' · '+(totDev>=0?'<span style="color:var(--green)">quedan '+fmt(totDev)+'</span>':'<span style="color:var(--red)">excede '+fmt(-totDev)+'</span>')+' · <span class="pill '+semClass(tot.pres?tot.real/tot.pres:0)+'">'+(tot.pres?Math.round(tot.real/tot.pres*100):0)+'%</span></span></div></div>')
    : '<div class="empty">No hay categorías de gasto.</div>';
  var _pb=$('#panelBudget'); if(_pb)_pb.style.display=(window._pBudOpen!==false)?'':'none';
  if(typeof renderPanelDash==='function')renderPanelDash();
  if(typeof renderInformeBlock==='function')renderInformeBlock();
}

/* ============ Informe / PDF (Panel) ============ */
var INF_LOGO='';
function _infEsc(x){ return (''+(x==null?'':x)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function _infPad(n){ return String(n).padStart(2,'0'); }
function _infTitulares(){ var base=(typeof perfilTitulares==='function'?perfilTitulares():[]); var s=base.slice(); if(s.indexOf('Dos')<0)s.push('Dos'); (DB.movimientos||[]).forEach(function(m){ if(m.titular&&s.indexOf(m.titular)<0)s.push(m.titular); }); if(!s.length)s=['Carlos','Susana','Dos']; return s; }
function _infMonthsInRange(d0,d1){ var out=[]; var y=d0.getFullYear(), m=d0.getMonth(); var ey=d1.getFullYear(), em=d1.getMonth(); while(y<ey||(y===ey&&m<=em)){ out.push({y:y,m:m}); m++; if(m>11){m=0;y++;} } return out; }
function _infDetalle(list,tipo,modo){
  var movs=list.filter(function(m){return m.tipo===tipo;}).sort(function(a,b){return (a.fecha||'').localeCompare(b.fecha||'');});
  if(!movs.length)return {html:'<p class="muted">Sin '+(tipo==='ingreso'?'ingresos':'gastos')+' con estos filtros.</p>',total:0};
  if(modo==='totales'){
    var byGt={},tot0=0;
    movs.forEach(function(m){ var c=catById(m.categoriaId); var g=(c&&c.grupo)||'Sin grupo'; byGt[g]=(byGt[g]||0)+num(m.importe); });
    var rows='';
    Object.keys(byGt).sort().forEach(function(g){ tot0+=byGt[g]; rows+='<tr><td>'+_infEsc(g)+'</td><td class="num">'+fmt(byGt[g])+'</td></tr>'; });
    return {html:'<table><thead><tr><th>Secci\u00f3n</th><th class="num">Importe</th></tr></thead><tbody>'+rows+'<tr class="tot"><td>TOTAL</td><td class="num">'+fmt(tot0)+'</td></tr></tbody></table>',total:tot0};
  }
  var byG={};
  movs.forEach(function(m){ var c=catById(m.categoriaId); var g=(c&&c.grupo)||'Sin grupo'; var cn=(c&&c.nombre)||'Sin categor\u00eda'; byG[g]=byG[g]||{}; byG[g][cn]=byG[g][cn]||[]; byG[g][cn].push(m); });
  var html='',total=0;
  Object.keys(byG).sort().forEach(function(g){
    var gTot=0,gRows='';
    Object.keys(byG[g]).sort().forEach(function(cn){
      var arr=byG[g][cn],cTot=0;
      arr.forEach(function(m){ var v=num(m.importe); cTot+=v; gRows+='<tr><td>'+ddmmyyyy(m.fecha)+'</td><td>'+_infEsc(m.concepto)+'</td><td>'+_infEsc(m.comercio)+'</td><td>'+_infEsc(cn)+'</td><td>'+_infEsc(m.titular)+'</td><td class="num">'+fmt(v)+'</td></tr>'; });
      gRows+='<tr class="sub"><td colspan="5">Subtotal '+_infEsc(cn)+'</td><td class="num">'+fmt(cTot)+'</td></tr>';
      gTot+=cTot;
    });
    total+=gTot;
    html+='<div class="sec"><h3>'+_infEsc(g)+'</h3><table><thead><tr><th>Fecha</th><th>Concepto</th><th>Comercio</th><th>Categor\u00eda</th><th>Titular</th><th class="num">Importe</th></tr></thead><tbody>'+gRows+'<tr class="tot"><td colspan="5">TOTAL '+_infEsc(g)+'</td><td class="num">'+fmt(gTot)+'</td></tr></tbody></table></div>';
  });
  return {html:html,total:total};
}
function _infEnsurePrint(){
  var host=document.getElementById('informePrint');
  if(!host){ host=document.createElement('div'); host.id='informePrint'; document.body.appendChild(host); }
  if(!document.getElementById('informePrintCSS')){
    var st=document.createElement('style'); st.id='informePrintCSS';
    st.textContent="@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,440;9..144,560;9..144,620&family=Public+Sans:wght@400;500;600;700&display=swap');"
      +'#informePrint{display:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      +'@media print{ body>*:not(#informePrint){display:none!important} #informePrint{display:block!important} @page{margin:12mm} }'
      +"#informePrint{font-family:'Public Sans',Arial,Helvetica,sans-serif;color:#1A2330;font-size:13px;padding:8px}"
      +'#informePrint .infHdr{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #1E3A5F;padding-bottom:10px}'
      +'#informePrint .infHdr img{height:78px;width:auto}'
      +'#informePrint .infHdr .tt{text-align:right}'
      +'#informePrint .infHdr .tt h1{font-size:30px;margin:0;color:#1E3A5F;letter-spacing:.3px}'
      +'#informePrint .infHdr .tt .sub{font-size:14px;color:#5b6b7d;margin-top:4px}'
      /* [16-sep-2026] .infHdr era del diseño ANTERIOR de la portada y ya no lo genera
         infHeaderHTML (usa .infCover) -- por eso el logo salia sin ningun limite de
         tamano (a resolucion nativa del fichero) y se veia enorme al imprimir. */
      +'#informePrint .infCover{text-align:center;padding-bottom:8px;margin-bottom:2px}'
      +'#informePrint .infCover img{height:64px;width:auto;display:inline-block;margin-bottom:6px}'
      +"#informePrint .covTitle{font-family:'Fraunces',Georgia,serif;font-size:30px;font-weight:600;margin:6px 0 2px;color:#152238;letter-spacing:.2px}"
      +'#informePrint .covSub{font-size:13px;color:#5b6b7d}'
      +'#informePrint .covRule{height:3px;background:linear-gradient(90deg,#1E3A5F 0 55%,#2E7D42 55% 100%);margin:8px auto 6px;max-width:420px;border-radius:2px}'
      +'#informePrint .accent{height:4px;background:linear-gradient(90deg,#1E3A5F 0 55%,#2E7D42 55% 100%);margin:0 0 6px}'
      +'#informePrint .metaline{font-size:12px;color:#6b7280;margin:4px 0 0}'
      +'#informePrint h1{font-size:30px;margin:0}'
      +'#informePrint h2{font-size:11.5px;margin:20px 0 8px;color:#2E7D42;border-bottom:1px solid #e2e8f0;padding-bottom:4px;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;page-break-after:avoid;break-after:avoid}'
      +'#informePrint h3{font-size:13.5px;margin:9px 0 3px;color:#2E7D42;font-weight:700;break-after:avoid;page-break-after:avoid}'
      +'#informePrint table{width:100%;border-collapse:collapse;font-size:12px;margin:2px 0 8px}'
      +'#informePrint th,#informePrint td{border:1px solid #e2e8f0;padding:3px 7px;text-align:left;vertical-align:top;font-variant-numeric:tabular-nums}'
      +'#informePrint th{background:#1E3A5F;color:#fff;font-weight:600;font-size:11.5px}'
      +'#informePrint td.num,#informePrint th.num{text-align:right;white-space:nowrap}'
      +'#informePrint tr{page-break-inside:avoid;break-inside:avoid}'
      +'#informePrint tr.sub td{background:#f3f6f9;font-style:italic;color:#475569}'
      +'#informePrint tr.tot td{background:#e8eef4;font-weight:700;color:#1E3A5F}'
      +'#informePrint .kpis{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}'
      +'#informePrint .kpi{flex:1;border:1px solid #e2e8f0;border-top:3px solid #1E3A5F;border-radius:8px;padding:10px 14px;min-width:105px;background:#fbfaf7}'
      +'#informePrint .kpi:nth-child(even){border-top-color:#2E7D42}'
      +'#informePrint .kpi .l{font-size:10px;color:#64748b;text-transform:uppercase;letter-spacing:.6px}'
      +"#informePrint .kpi .v{font-family:'Fraunces',Georgia,serif;font-size:19px;font-weight:600;color:#152238;margin-top:4px}"
      +'#informePrint .muted{color:#6b7280}'
      +'#informePrint .sec{margin-bottom:6px}'
      +'#informePrint .foot{margin-top:22px;border-top:1px solid #d7dee6;padding-top:6px;font-size:10px;color:#94a3b8;display:flex;justify-content:space-between}'
      +'#informePrint .infDoc+.infDoc{page-break-before:always;break-before:page}'
      /* [16-sep-2026] Sin esto, cuando la fila de graficos no cabe entera en lo que
         queda de pagina, Chrome la parte a mitad de un grafico (un SVG no se puede
         cortar como el texto) y deja cachos sueltos entre las dos hojas. Con
         break-inside:avoid en la fila Y en cada tarjeta, si no caben los tres juntos
         se empujan ENTEROS a la pagina siguiente. */
      +'#informePrint .infCharts{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 12px;break-inside:avoid;page-break-inside:avoid}'
      +'#informePrint .infCharts>*{flex:1 1 240px;min-width:220px;max-width:370px;break-inside:avoid;page-break-inside:avoid}'
      +'#informePrint .infCharts .card{border:1px solid #e2e8f0;border-radius:8px;padding:8px;background:#fff;margin:0;box-shadow:none;break-inside:avoid;page-break-inside:avoid}'
      /* Cebra en las tablas largas (no toca las filas ya coloreadas por su clase/estilo propio) */
      +'#informePrint tbody tr:nth-child(even):not(.sub):not(.tot){background:#f9fafb}'
      +'#informePrint svg{max-width:100%;height:auto}';
    document.head.appendChild(st);
  }
  return host;
}
async function generarInforme(){ if(typeof ensureInfLogos==='function')await ensureInfLogos();
  var per=document.getElementById('infPeriodo').value;
  var d0,d1,label;
  if(per==='mes'){ var v=document.getElementById('infMes').value; if(!v){alert('Elige un mes');return;} var pp=v.split('-'); var Y=+pp[0],M=+pp[1]; d0=new Date(Y,M-1,1); d1=new Date(Y,M,0); var mn=(typeof MESES!=='undefined'?MESES[M-1]:''+M); label='Mes de '+(mn.charAt(0).toUpperCase()+mn.slice(1))+' '+Y; }
  else if(per==='anio'){ var Ya=parseInt(document.getElementById('infAnio').value,10); if(!Ya){alert('Pon un año');return;} d0=new Date(Ya,0,1); d1=new Date(Ya,11,31); label='Año '+Ya; }
  else { var a=document.getElementById('infDesde').value, b=document.getElementById('infHasta').value; if(!a||!b){alert('Pon fecha desde y hasta');return;} d0=new Date(a+'T00:00:00'); d1=new Date(b+'T00:00:00'); if(d1<d0){var t=d0;d0=d1;d1=t;} label='Del '+ddmmyyyy(a)+' al '+ddmmyyyy(b); }
  var s0=d0.getFullYear()+'-'+_infPad(d0.getMonth()+1)+'-'+_infPad(d0.getDate());
  var s1=d1.getFullYear()+'-'+_infPad(d1.getMonth()+1)+'-'+_infPad(d1.getDate());
  var tipo=document.getElementById('infTipo').value;
  var selTits=[].slice.call(document.querySelectorAll('.infTitCk:checked')).map(function(x){return x.value;});
  var selCats=[].slice.call(document.querySelectorAll('.infCatCk:checked')).map(function(x){return x.value;});
  var conc=(document.getElementById('infConcepto').value||'').trim().toLowerCase();
  var com=(document.getElementById('infComercio').value||'').trim().toLowerCase();
  var list=(DB.movimientos||[]).filter(function(m){
    if(!m.fecha||m.fecha<s0||m.fecha>s1)return false;
    if(tipo!=='ambos'&&m.tipo!==tipo)return false;
    if(selTits.length&&selTits.indexOf(m.titular||'')<0)return false;
    if(selCats.length&&selCats.indexOf(m.categoriaId)<0)return false;
    if(conc&&(m.concepto||'').toLowerCase().indexOf(conc)<0)return false;
    if(com&&(m.comercio||'').toLowerCase().indexOf(com)<0)return false;
    return true;
  });
  if(!list.length){ alert('No hay movimientos con esos filtros en ese periodo.'); return; }
  var modo=(document.getElementById('infDetalle')||{}).value||'completo';
  var ingD=_infDetalle(list,'ingreso',modo), gasD=_infDetalle(list,'gasto',modo);
  var ing=ingD.total, gas=gasD.total, ahorro=ing-gas, tasa=ing?ahorro/ing*100:0;
  // presupuesto vs real (solo de lo filtrado)
  var months=_infMonthsInRange(d0,d1);
  var catsInScope=selCats.length?selCats.slice():Object.keys(list.reduce(function(o,m){o[m.categoriaId]=1;return o;},{}));
  var ingRows='',gasRows='',tPresI=0,tRealI=0,tPresG=0,tRealG=0,overList=[];
  catsInScope.forEach(function(cid){ var c=catById(cid); if(!c)return; var pres=0; months.forEach(function(mm){ var p=presFor(cid,mm.y); if(p)pres+=(typeof presMesDe==='function'?presMesDe(p,mm.y,mm.m):mensual(p)); }); var real=0; list.forEach(function(m){ if(m.categoriaId===cid)real+=num(m.importe); }); if(pres===0&&real===0)return; var esGasto=(c.tipo==='gasto'); var ratio=pres?real/pres:(real?2:0); var dev=esGasto?(pres-real):(real-pres); var bg='transparent'; if(esGasto){ bg=ratio<=1?'#dcfce7':ratio<=1.1?'#fef9c3':'#fee2e2'; if(real>pres+0.005)overList.push(c.nombre); } else { bg=ratio>=1?'#dcfce7':ratio>=0.9?'#fef9c3':'#fee2e2'; } var pct=pres?Math.round(real/pres*100):0; var rowHtml='<tr><td>'+_infEsc(c.nombre)+' <span class="muted">('+_infEsc(c.grupo)+')</span></td><td class="num">'+fmt(pres)+'</td><td class="num">'+fmt(real)+'</td><td class="num">'+(dev>=0?'+':'')+fmt(dev)+'</td><td class="num" style="background:'+bg+'">'+(pres?pct+'%':'—')+'</td></tr>'; if(esGasto){ gasRows+=rowHtml; tPresG+=pres; tRealG+=real; } else { ingRows+=rowHtml; tPresI+=pres; tRealI+=real; } });
  var _presSub=function(lbl,tp,tr,esG){ var d=esG?(tp-tr):(tr-tp); return '<tr class="tot"><td>'+lbl+'</td><td class="num">'+fmt(tp)+'</td><td class="num">'+fmt(tr)+'</td><td class="num">'+(d>=0?'+':'')+fmt(d)+'</td><td class="num">'+(tp?Math.round(tr/tp*100)+'%':'—')+'</td></tr>'; };
  var presBody='';
  if(ingRows)presBody+='<tr class="sub"><td colspan="5">INGRESOS</td></tr>'+ingRows+_presSub('Total ingresos',tPresI,tRealI,false);
  if(gasRows)presBody+='<tr class="sub"><td colspan="5">GASTOS</td></tr>'+gasRows+_presSub('Total gastos',tPresG,tRealG,true);
  // resumen
  var gGroups={}; list.filter(function(m){return m.tipo==='gasto';}).forEach(function(m){ var c=catById(m.categoriaId); var g=(c&&c.grupo)||'Sin grupo'; gGroups[g]=(gGroups[g]||0)+num(m.importe); });
  var topG=Object.keys(gGroups).sort(function(a,b){return gGroups[b]-gGroups[a];})[0];
  var resumen='<p>En <b>'+_infEsc(label)+'</b> los ingresos sumaron <b>'+fmt(ing)+'</b> y los gastos <b>'+fmt(gas)+'</b>, con un '+(ahorro>=0?'ahorro':'desahorro')+' de <b>'+fmt(Math.abs(ahorro))+'</b>'+(ing?' (tasa de ahorro '+tasa.toFixed(0)+'%)':'')+'.</p>';
  if(topG)resumen+='<p>El grupo de mayor gasto fue <b>'+_infEsc(topG)+'</b> ('+fmt(gGroups[topG])+').</p>';
  if(overList.length)resumen+='<p>Categorías por encima del presupuesto: <b>'+overList.map(_infEsc).join('</b>, <b>')+'</b>.</p>';
  else if(presBody)resumen+='<p>Ninguna categoría superó su presupuesto en el periodo.</p>';
  resumen+='<p class="muted">'+list.length+' movimientos analizados.</p>';
  // ensamblado
  var kpi=function(l,vv){return '<div class="kpi"><div class="l">'+l+'</div><div class="v">'+vv+'</div></div>';};
  var td=new Date(); var todayS=td.getFullYear()+'-'+_infPad(td.getMonth()+1)+'-'+_infPad(td.getDate());
  var filt=[]; if(tipo!=='ambos')filt.push('Tipo: '+(tipo==='ingreso'?'ingresos':'gastos')); if(selTits.length)filt.push('Titular: '+selTits.join(', ')); if(selCats.length)filt.push('Categorías: '+selCats.length+' sel.'); if(conc)filt.push('Concepto ~ "'+_infEsc(conc)+'"'); if(com)filt.push('Comercio ~ "'+_infEsc(com)+'"');
  var html=infHeaderHTML('Informe Financiero');
  html+='<div class="metaline">'+_infEsc(label)+' · emitido el '+ddmmyyyy(todayS)+'</div>';
  if(filt.length)html+='<div class="metaline">Filtros — '+filt.join(' · ')+'</div>';
  html+='<h2>Situación financiera</h2><div class="kpis">'+kpi('Ingresos',fmt(ing))+kpi('Gastos',fmt(gas))+kpi('Ahorro',fmt(ahorro))+kpi('Tasa de ahorro',(ing?tasa.toFixed(0)+'%':'—'))+kpi('Nº movimientos',String(list.length))+'</div>';
  if(tipo!=='gasto')html+='<h2>'+(modo==='totales'?'Ingresos por secci\u00f3n':'Ingresos detallados')+'</h2>'+ingD.html;
  if(tipo!=='ingreso')html+='<h2>'+(modo==='totales'?'Gastos por secci\u00f3n':'Gastos detallados')+'</h2>'+gasD.html;
  html+='<h2>Presupuesto vs real'+((selCats.length||conc||com)?' (de lo filtrado)':'')+'</h2>'+(presBody?('<table><thead><tr><th>Categoría</th><th class="num">Presupuesto</th><th class="num">Real</th><th class="num">Desviación</th><th class="num">%</th></tr></thead><tbody>'+presBody+'</tbody></table>'):'<p class="muted">Sin presupuesto asignado a las categorías filtradas.</p>');
  html+='<h2>Resumen</h2>'+resumen;
  html+='<div class="foot"><span>KHB Equity Investment · Informes y Gestión de Carteras</span><span></span></div>';
  var host=_infEnsurePrint(); host.innerHTML=html; window.print();
}
function _infUpdateChips(){
  var wrap=document.getElementById('informeWrap'); if(!wrap)return;
  var sel=[].slice.call(wrap.querySelectorAll('.infCatCk:checked'));
  var chips=document.getElementById('infSelChips'), cnt=document.getElementById('infSelCount');
  if(cnt)cnt.textContent=sel.length;
  if(!chips)return;
  if(!sel.length){ chips.innerHTML='<span class="muted" style="font-size:11px">Ninguna (= todas)</span>'; return; }
  chips.innerHTML=sel.map(function(x){ return '<span class="tag" style="display:inline-flex;align-items:center;gap:5px;font-size:11px;margin:0">'+_infEsc(x.getAttribute('data-name'))+'<b class="infChipX" data-cid="'+x.value+'" title="Quitar" style="cursor:pointer;color:#b91c1c">✕</b></span>'; }).join('');
}
function _infSyncGrp(grp){
  var wrap=document.getElementById('informeWrap'); if(!wrap)return;
  var cks=[].slice.call(wrap.querySelectorAll('.infCatCk[data-grp="'+grp+'"]'));
  var gc=wrap.querySelector('.infGrpCk[data-grp="'+grp+'"]'); if(!gc)return;
  var n=cks.filter(function(x){return x.checked;}).length;
  gc.checked=(n>0&&n===cks.length); gc.indeterminate=(n>0&&n<cks.length);
}
/* === Franja de estado del Panel (26-oct-2026) ===
   Sustituye a los 4 botones manuales (cotizaciones/fundamentales/informe semanal/alertas):
   los cuatro procesos ya corren solos (Actions + tareas programadas de los lunes).
   La franja solo informa si llegaron a su hora; el enlace de lanzar a mano solo aparece
   si algo falló. Fuentes: precios/_estado.json, hallazgos.json, recogida/estado-v3.json
   (este último lo escribe el método v3 en cada subida; puede no existir aún). */
function _estFetchJSON(url){ return fetch(url,{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}); }
function _estFechaUTC(iso){ var m=(''+iso).match(/(\d{4})-(\d{2})-(\d{2})/); return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):null; }
function _estDiasDesde(iso){ var d=_estFechaUTC(iso); return d?Math.floor((Date.now()-d.getTime())/86400000):null; }
function _estFmtFecha(iso){ var d=_estFechaUTC(iso); if(!d)return null; var dias=['dom','lun','mar','mié','jue','vie','sáb']; return dias[d.getUTCDay()]+' '+d.getUTCDate(); }
function _estFmtFechaCorta(iso){ var d=_estFechaUTC(iso); if(!d)return null; var meses=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']; return d.getUTCDate()+'-'+meses[d.getUTCMonth()]; }
function _estProximoLunes(iso){ var d=_estFechaUTC(iso)||new Date(); d=new Date(d.getTime()); do{ d.setUTCDate(d.getUTCDate()+1); }while(d.getUTCDay()!==1); return d._isoL(); }
function _estProximoPrimerLunes(iso){ var b=_estFechaUTC(iso)||new Date(); var d=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth()+1,1)); while(d.getUTCDay()!==1){ d.setUTCDate(d.getUTCDate()+1); } return d._isoL(); }
function renderInformeBlock(){
  var sec=document.getElementById('view-panel'); if(!sec) return;
  if(document.getElementById('panelEstadoStrip')) return;
  var _ref=document.getElementById('panelAvisos')||document.getElementById('panelPeriodo');
  var _wrap=document.createElement('div'); _wrap.id='panelEstadoStrip'; _wrap.className='sub';
  _wrap.style.cssText='font-size:12px;margin:0 0 12px;line-height:1.7';
  _wrap.innerHTML='Cargando estado del sistema…';
  if(_ref&&_ref.parentNode===sec)sec.insertBefore(_wrap,_ref); else sec.insertBefore(_wrap,sec.firstChild);

  // Órdenes de respaldo para lanzar a mano (Claude en este ordenador): solo se enganchan si algo falló.
  var _khCarpeta='C:/Users/carlo/OneDrive/CoWork Análisis Financiero/Análisis Financiero KH&Claude';
  var _infOrden='genera el informe semanal de cartera';
  var _infHref='claude://cowork/new?folder='+encodeURIComponent(_khCarpeta)+'&q='+encodeURIComponent(_infOrden)+'&prompt='+encodeURIComponent(_infOrden);
  var _appCarpeta='C:/Users/carlo/OneDrive/Economia Doméstica/Economía Doméstica';
  var _alOrden='revisa alertas y universo: busca noticias recientes de OPAs, concursos de acreedores, suspensiones de cotización, sanciones o litigios relevantes en las empresas de mi universo (tickers.json), y actualiza hallazgos.json (raiz del repo) via el helper kh_hallazgos: anade lo nuevo, sella la cobertura del pase universo en cada empresa revisada y marca como resueltas las que ya no apliquen. No reescribas el fichero entero: escribe empresa a empresa';
  var _alHref='claude://cowork/new?folder='+encodeURIComponent(_appCarpeta)+'&q='+encodeURIComponent(_alOrden)+'&prompt='+encodeURIComponent(_alOrden);

  Promise.all([
    _estFetchJSON('precios/_estado.json'),
    _estFetchJSON('hallazgos.json'),
    _estFetchJSON('recogida/estado-v3.json')
  ]).then(function(r){
    var pEstado=r[0], hall=r[1], v3=r[2];
    var chips=[];

    // 1 · Cotizaciones (Action cotizaciones.yml + cierre de Google + intradía)
    var cFecha=pEstado&&pEstado.actualizado, cDias=_estDiasDesde(cFecha);
    var cOk=(pEstado==null)?null:(cDias!=null&&cDias<=3);
    /* 29-nov-2026 (auditoría): «cierre sáb 28» era la fecha en que corrió la descarga, no la del cierre. Ahora: el cierre más reciente de las empresas. */
    var cCierre=null; try{ Object.keys((pEstado&&pEstado.empresas)||{}).forEach(function(k){ var u=pEstado.empresas[k]&&pEstado.empresas[k].ultima; if(u&&(!cCierre||u>cCierre)) cCierre=u; }); }catch(_e){}
    chips.push({ ic:'📊', txt:'Cotizaciones: '+((cCierre||cFecha)?('cierre '+_estFmtFecha(cCierre||cFecha)):'—'), ok:cOk });

    // 2 · Revisiones pendientes (recogida/estado-v3.json)
    if(v3){ chips.push({ ic:'📋', txt:'Revisiones pendientes: '+(v3.n_pendientes||0), ok:(v3.n_pendientes?null:true) }); }
    else { chips.push({ ic:'📋', txt:'Revisiones pendientes: —', ok:null }); }

    // 3 · Datos subidos (recogida/estado-v3.json)
    if(v3){
      var sub=v3.ultima_subida, hayRechazo=!!(v3.rechazos&&v3.rechazos.length);
      var subTxt = hayRechazo?'rechazado, revisar':(sub&&sub.cuando?('hoy '+(''+sub.cuando).slice(11,16)):'sin subida aún');
      chips.push({ ic:'⬆️', txt:'Datos subidos: '+subTxt, ok: hayRechazo?false:!!(sub&&sub.cuando) });
    } else { chips.push({ ic:'⬆️', txt:'Datos subidos: —', ok:null }); }

    // 4 · Informe semanal (hallazgos.generadoEl; tarea programada de los lunes, 4:30)
    var semFecha=hall&&hall.generadoEl, semDias=_estDiasDesde(semFecha);
    var semOk=(hall==null)?null:(semDias!=null&&semDias<=8);
    chips.push({ ic:'🧾', txt:'Informe semanal: '+(semFecha?_estFmtFecha(semFecha):'—')+(semOk?'':(' (siguiente '+_estFmtFechaCorta(_estProximoLunes(semFecha))+')')),
      ok:semOk, href:(semOk===false?_infHref:null), ordenPrep:_infOrden, tarea:'el informe semanal', carpeta:'del método' });

    // 5 · Alertas / Universo (máxima cobertura.universo en hallazgos.json; primer lunes del mes, 1:30)
    var uniFecha=null;
    if(hall&&hall.empresas){ Object.keys(hall.empresas).forEach(function(k){ var c=hall.empresas[k]&&hall.empresas[k].cobertura; if(c&&c.universo&&(!uniFecha||c.universo>uniFecha)) uniFecha=c.universo; }); }
    var uniDias=_estDiasDesde(uniFecha);
    var uniOk=(hall==null)?null:(uniDias!=null&&uniDias<=135);
    chips.push({ ic:'⚠️', txt:'Alertas: '+(uniFecha?_estFmtFecha(uniFecha):'—')+(uniOk?'':(' (siguiente '+_estFmtFechaCorta(_estProximoPrimerLunes(uniFecha))+')')),
      ok:uniOk, href:(uniOk===false?_alHref:null), ordenPrep:_alOrden, tarea:'la revisión de alertas', carpeta:'de Economía Doméstica' });

    /* 29-nov-2026: registro de errores de la app (n-9j) — sin revisar de los últimos 7 días */
    try{ if(typeof window.nErrores==='function'){ var _er=window.nErrores(7); chips.push({ ic:'🐞', txt:'Errores de la app: '+(_er.length?_er.length+' sin revisar':'ninguno'), ok:!_er.length }); } }catch(_e){}
    try{ var _r4=(typeof nR4Xls==='function')?nR4Xls():null, _r4d=_r4?Math.round((Date.now()-new Date(_r4.fecha+'T12:00:00'))/864e5):null; chips.push({ ic:'🏦', txt:'Extracto R4: '+(_r4?_estFmtFechaCorta(_r4.fecha):'sin subir'), ok:(_r4&&_r4d<=31)?true:false }); }catch(_e){}
    _wrap.innerHTML = chips.map(function(c,i){
      var color = c.ok===true?'#16a34a':(c.ok===false?'#dc2626':'#64748b');
      var marca = c.ok===true?' ✓':(c.ok===false?' ⚠':'');
      var inner = c.ic+' '+c.txt+marca;
      return c.href ? ('<a href="'+c.href+'" data-estchip="'+i+'" style="color:'+color+';text-decoration:none;cursor:pointer" title="No llegó solo: lanzarlo a mano (Claude en este ordenador)">'+inner+'</a>') : ('<span style="color:'+color+'">'+inner+'</span>');
    }).join(' &nbsp;·&nbsp; ');
    [].slice.call(_wrap.querySelectorAll('[data-estchip]')).forEach(function(el){
      var c=chips[+el.getAttribute('data-estchip')];
      el.addEventListener('click', function(){ if(typeof _prepInfSemanal==='function') _prepInfSemanal(c.ordenPrep,{carpeta:c.carpeta,tarea:c.tarea}); });
    });
  });
}
function _hemEsc(s){ return (''+s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function _hemFecha(n){ var m=(''+n).match(/(\d{4})-(\d{2})-(\d{2})/); return m?(m[1]+m[2]+m[3]):'00000000'; }
function renderHemeroteca(){
  var sec=document.getElementById('view-hemeroteca'); if(!sec) return;
  var api='https://api.github.com/repos/chernanzfinanzas-gif/economia-domestica/contents/informes-semanales';
  var pages='https://chernanzfinanzas-gif.github.io/economia-domestica/informes-semanales/';
  sec.innerHTML='<div class="sub" style="margin-bottom:12px">Informes semanales de cartera (coyuntura y riesgo) archivados en el repositorio. Se generan con «🧾 Informe semanal (Claude)» en el Centro de informes y se abren desde GitHub Pages.</div>'
    +'<div class="pos-blk" data-hemblk="sem"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">🗞️ Informes semanales publicados</span><span class="bsum" id="hemSemSum">cargando…</span></div><div class="pos-blk-b"><div class="blk-pad"><div id="hemeroKpis" class="hem-kpis"></div><div id="hemeroSemanal"><div class="muted" style="font-size:13px">Cargando informes…</div></div></div></div></div>';
  if(!sec._hemBlkBound){ sec._hemBlkBound=true; sec.addEventListener('click',function(e){ if(e.target.closest('a,input,select,button'))return; var h=e.target.closest('.pos-blk-h'); if(h){ h.parentElement.classList.toggle('open'); } }); }
  if(typeof renderInfoBoxes==='function')renderInfoBoxes();
  var host=document.getElementById('hemeroSemanal'); var kp=document.getElementById('hemeroKpis');
  /* [30-jul-2026 · FASE 3] Antes esto era la cuarta llamada a la API pública de GitHub
     (60 peticiones/hora por IP). Ahora se lee del índice publicado —una sola petición
     compartida con los otros tres sitios— y la API queda solo como respaldo, para que
     un repo sin `_indice.json` siga funcionando igual. Al agotarse la cuota, esta lista
     se quedaba vacía sin decir nada: parecía que no había informes archivados. */
  var _hemLista = (typeof khIndice==='function')
    ? khIndice().then(function(idx){ return (idx&&idx.informes)?idx.informes.map(function(n){return {name:n};}):null; })
    : Promise.resolve(null);
  _hemLista.then(function(pre){
    if(pre) return pre;
    return fetch(api,{cache:'no-store',headers:{'Accept':'application/vnd.github+json'}}).then(function(r){return r.ok?r.json():null;});
  }).then(function(arr){
    if(!Array.isArray(arr))arr=[];
    var pdfs=arr.filter(function(f){return /\.pdf$/i.test((f&&f.name)||'');});
    pdfs.sort(function(a,b){ var fa=_hemFecha(a.name), fb=_hemFecha(b.name); return fa<fb?1:(fa>fb?-1:0); }); // más reciente arriba (por fecha del nombre)
    var _ss=document.getElementById('hemSemSum'); if(_ss)_ss.textContent=pdfs.length?(pdfs.length+' informe'+(pdfs.length===1?'':'s')):'sin informes';
    if(!pdfs.length){ if(kp)kp.innerHTML=''; host.innerHTML='<div class="muted" style="font-size:13px">Aún no hay informes archivados. Genera uno con «🧾 Informe semanal (Claude)» en el Centro de informes: Claude deja el PDF en el buzón <code>_publicar/</code> y lo subes con «Publicar al repo (1 clic)».</div>'; return; }
    var _dd=function(n){ var m=(''+n).match(/(\d{4})-(\d{2})-(\d{2})/); return m?(m[3]+'/'+m[2]+'/'+m[1]):(''+n); };
    var nowY=String(new Date().getFullYear());
    var ult=_dd(pdfs[0].name); var esteAno=pdfs.filter(function(f){ return _hemFecha(f.name).slice(0,4)===nowY; }).length;
    if(kp)kp.innerHTML=''
      +'<div class="k hero"><div class="l">Informes archivados</div><div class="v">'+pdfs.length+'</div><div class="p">en el repositorio</div></div>'
      +'<div class="k"><div class="l">Último informe</div><div class="v">'+ult+'</div><div class="p">semana más reciente</div></div>'
      +'<div class="k"><div class="l">De este año</div><div class="v">'+esteAno+' / '+pdfs.length+'</div><div class="p">'+nowY+'</div></div>'
      +'<div class="k"><div class="l">Cadencia</div><div class="v">Semanal</div><div class="p">coyuntura + riesgo</div></div>';
    var byY={}; pdfs.forEach(function(f){ var y=_hemFecha(f.name).slice(0,4); (byY[y]=byY[y]||[]).push(f); });
    var years=Object.keys(byY).sort().reverse();
    var deskRows=years.map(function(y){ var n=byY[y].length; return '<tr class="yr"><td colspan="3">'+y+' · '+n+' informe'+(n===1?'':'s')+'</td></tr>'+byY[y].map(function(f){ var url=pages+encodeURIComponent(f.name); return '<tr><td class="l"><b>'+_dd(f.name)+'</b></td><td class="l fn">'+_hemEsc(f.name||'')+'</td><td style="text-align:right"><a class="opb" href="'+url+'" target="_blank" rel="noopener">📄 Abrir PDF</a></td></tr>'; }).join(''); }).join('');
    var mob=years.map(function(y){ var n=byY[y].length; return '<div class="yhead">'+y+' · '+n+' informe'+(n===1?'':'s')+'</div>'+byY[y].map(function(f){ var url=pages+encodeURIComponent(f.name); return '<div class="hcard"><div class="hc-l"><div class="hc-f">'+_dd(f.name)+'</div><div class="hc-n">'+_hemEsc(f.name||'')+'</div></div><a class="opb" href="'+url+'" target="_blank" rel="noopener">📄 Abrir</a></div>'; }).join(''); }).join('');
    host.innerHTML='<div class="hem-panel"><div class="hem-desk"><table><thead><tr><th>Semana</th><th>Archivo</th><th style="text-align:right">PDF</th></tr></thead><tbody>'+deskRows+'</tbody></table></div><div class="hem-mob">'+mob+'</div></div><div class="muted" style="font-size:11px;margin-top:6px">'+pdfs.length+' informe(s) · se abren desde GitHub Pages.</div>';
  }).catch(function(){ if(kp)kp.innerHTML=''; var _ss=document.getElementById('hemSemSum'); if(_ss)_ss.textContent='sin conexión'; host.innerHTML='<div class="muted" style="font-size:13px">No se pudo cargar la lista (sin conexión o límite temporal de la API de GitHub). Reinténtalo en un rato.</div>'; });
}
/* ----- MOVIMIENTOS ----- */
let movTipo='gasto';
var NEGOCIO_SEED=[
 {kw:'repsol',base:'Repsol'},{kw:'cepsa',base:'Cepsa'},{kw:'galp',base:'Galp'},
 {kw:'mercadona',base:'Mercadona'},{kw:'carrefour',base:'Carrefour'},{kw:'lidl',base:'Lidl'},
 {kw:'alcampo',base:'Alcampo'},{kw:'ahorramas',base:'Ahorram\u00e1s'},{kw:'ahorram\u00e1s',base:'Ahorram\u00e1s'},
 {kw:'eroski',base:'Eroski'},{kw:'consum',base:'Consum'},
 {kw:'amazon',base:'Amazon'},{kw:'aliexpress',base:'AliExpress'},{kw:'decathlon',base:'Decathlon'},
 {kw:'ikea',base:'Ikea'},{kw:'leroy',base:'Leroy Merlin'},{kw:'mediamarkt',base:'MediaMarkt'},
 {kw:'corte ingl',base:'El Corte Ingl\u00e9s'}
];
function normTxt(s){ return (s==null?'':s).toString().toLowerCase().trim(); }
function baseComercio(detalle){
  var d=normTxt(detalle); if(!d) return '';
  var al=(DB.config&&DB.config.comercioAlias)||{};
  if(al[d]) return al[d];
  var rules=(DB.config&&DB.config.negocioRules)||[];
  for(var i=0;i<rules.length;i++){ if(rules[i].kw && d.indexOf(rules[i].kw)>=0) return rules[i].base; }
  return '';
}
function aplicarBaseComercio(){ if(typeof pushSnapshot==='function')pushSnapshot('antes de aplicar reglas a movimientos'); (DB.movimientos||[]).forEach(function(m){ var b=baseComercio(m.detalle||m.comercio); if(b) m.comercio=b; }); }
function escAttr(s){ return (s==null?'':s).toString().replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
function _sugUniq(arr){ var seen={},out=[]; arr.forEach(function(x){ var v=(x==null?'':x).toString().trim(); var k=v.toLowerCase(); if(v&&!seen[k]){seen[k]=1;out.push(v);} }); return out; }
var SUGSRC={
  movConcepto:function(){ return _sugUniq((DB.movimientos||[]).map(function(m){return m.concepto;})); },
  movComercio:function(){ return _sugUniq((DB.movimientos||[]).map(function(m){return m.comercio;})); },
  movDetalle:function(){ return _sugUniq((DB.movimientos||[]).map(function(m){return m.detalle;})); },
  amaConcepto:function(){ return _sugUniq(((typeof reembMovs==='function')?reembMovs():[]).map(function(e){return e.concepto;})); },
  amaNota:function(){ return _sugUniq(((typeof reembMovs==='function')?reembMovs():[]).map(function(e){return e.nota;})); }
};
function wireSuggest(inp,key,minChars){
  if(!inp||inp._sugWired)return; inp._sugWired=true; var mn=minChars||5;
  var dl=document.createElement('datalist'); dl.id='dl_'+key+'_'+Math.random().toString(36).slice(2,7);
  document.body.appendChild(dl); inp.setAttribute('autocomplete','off');
  inp.addEventListener('input',function(){
    var v=(inp.value||'').trim().toLowerCase();
    if(v.length<mn){ inp.removeAttribute('list'); dl.innerHTML=''; return; }
    var src=(SUGSRC[key]?SUGSRC[key]():[]);
    var vals=src.filter(function(x){ var lx=x.toLowerCase(); return lx.indexOf(v)>=0 && lx!==v; }).slice(0,15);
    dl.innerHTML=vals.map(function(x){ return '<option value="'+x.replace(/"/g,'&quot;')+'"></option>'; }).join('');
    if(vals.length) inp.setAttribute('list',dl.id); else inp.removeAttribute('list');
  });
}
function wireAllSuggests(){
  wireSuggest(document.getElementById('movConcepto'),'movConcepto');
  wireSuggest(document.getElementById('movDetalle'),'movDetalle',3);
  wireSuggest(document.getElementById('amaConcepto'),'amaConcepto');
  wireSuggest(document.getElementById('amaNota'),'amaNota');
}
/* ==================================================================
   MOVIMIENTOS — lenguaje visual de Análisis + conciliación bancaria
   ------------------------------------------------------------------
   · Tile de importe con color (ocupa el sitio del «score» de Análisis)
   · Píldora de categoría coloreada por GRUPO (paleta del kit de cabeceras)
   · Fila desplegable (mismo patrón que tr.ana-det)
   · Separador de mes con el neto del mes
   · Casilla «✓ Banco» + estado ⚠ discrepancia, persistidos en el movimiento:
       m.conc  = true       comprobado contra el extracto
       m.concF = 'YYYY-MM-DD'  fecha del cotejo
       m.concW = true       discrepancia detectada
       m.concN = 'texto'    nota de la discrepancia
     Solo se escriben cuando son ciertos/no vacíos, para no engordar el JSON.
   ================================================================== */
const MV_MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MV_DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
/* grupo de categoría → clase de color. Palabras clave primero; si no hay coincidencia,
   hash estable del nombre para que ese grupo tenga SIEMPRE el mismo color. */
const MV_GRPKW=[
  {c:'ing', k:['ingres','nómina','nomina','salario','sueldo','dividend','extra']},
  {c:'casa',k:['casa','vivienda','hogar','hipotec','alquiler','comunidad','sumin']},
  {c:'coch',k:['coche','auto','veh','moto']},
  {c:'tel', k:['internet','teléfono','telefono','móvil','movil','comunicac']},
  {c:'ali', k:['aliment','superm','comida','mercado']},
  {c:'fam', k:['familia','hijo','colegio','educa','niñ']},
  {c:'ocio',k:['ocio','restaur','cultura','cine']},
  {c:'comp',k:['compra','ropa','regalo']},
  {c:'tran',k:['transport','tren','bus','taxi','metro']},
  {c:'dep', k:['deporte','gimnas','salud','médic','medic','farmac']},
  {c:'vac', k:['vacacion','viaje','turism']},
  {c:'soft',k:['software','suscrip','tecnolog','banco','seguro','impuesto']}
];
const MV_CLS=['ing','casa','coch','tel','ali','fam','ocio','comp','tran','dep','vac','soft'];
function _mvGrpCls(g){
  var s=(g||'').toLowerCase(); if(!s) return 'soft';
  for(var i=0;i<MV_GRPKW.length;i++){ var kk=MV_GRPKW[i].k; for(var j=0;j<kk.length;j++){ if(s.indexOf(kk[j])>=0) return MV_GRPKW[i].c; } }
  var h=0; for(var n=0;n<s.length;n++) h=(h*31+s.charCodeAt(n))>>>0;
  return MV_CLS[h%MV_CLS.length];
}
function _mvMesLbl(f){ var p=(f||'').split('-'); return (MV_MESES[(+p[1]||1)-1]||'')+' '+(p[0]||''); }
function _mvDia(f){ try{ return MV_DIAS[new Date(f+'T00:00:00').getDay()]||''; }catch(e){ return ''; } }
function _mvHoy(){ return new Date()._isoL(); }
/* Bloque desplegable de una fila (detalle + caja de conciliación) */
function _mvDetalle(m){
  var c=catById(m.categoriaId);
  return '<div class="mv-det-wrap">'+
    '<div class="mv-dets2">'+
      '<div class="d"><span>Comercio</span>'+(m.comercio?_infEsc(m.comercio):'—')+'</div>'+
      '<div class="d"><span>Titular</span>'+_infEsc(m.titular||'—')+'</div>'+
      '<div class="d"><span>Categoría</span>'+(c?_infEsc((c.grupo?c.grupo+' · ':'')+c.nombre):'—')+'</div>'+
      '<div class="d"><span>Detalle</span><input class="movDetInp" data-mid="'+m.id+'" value="'+escAttr(m.detalle||'')+'" placeholder="detalle del apunte…"></div>'+
      '<div class="d full"><span>Acciones</span><div class="mv-acts2">'+
        '<button class="btn ghost sm" data-edit="'+m.id+'">✎ Editar</button>'+
        '<button class="btn danger sm" data-del="'+m.id+'">🗑 Eliminar</button></div></div>'+
    '</div>'+
    '<div class="mv-conc-box">'+
      '<div class="t">Conciliación bancaria</div>'+
      '<label><input type="checkbox" class="mvCk" data-mid="'+m.id+'"'+(m.conc?' checked':'')+'> Cuadra con el extracto</label>'+
      '<label class="w"><input type="checkbox" class="mvWk" data-mid="'+m.id+'"'+(m.concW?' checked':'')+'> ⚠ Marcar discrepancia</label>'+
      '<input class="mvNota" data-mid="'+m.id+'" placeholder="Nota de la discrepancia…" value="'+escAttr(m.concN||'')+'">'+
      (m.conc&&m.concF?'<div class="cf">Comprobado el '+ddmmyyyy(m.concF)+'</div>':'')+
    '</div>'+
  '</div>';
}
/* Refresca en sitio una fila/tarjeta tras marcar la casilla, SIN repintar toda la lista
   (así no se cierra el desplegable que el usuario tiene abierto). */
function _mvRefreshFila(id){
  var m=(DB.movimientos||[]).find(function(x){return x.id===id;}); if(!m)return;
  var st=m.concW?'warn':(m.conc?'ok':'');
  var ckd=(m.conc&&m.concF)?ddmmyyyy(m.concF).slice(0,5):'';
  $$('#movTable [data-mvid="'+id+'"]').forEach(function(el){
    el.classList.remove('ok','warn'); if(st)el.classList.add(st);
    var cd=el.querySelector('.mv-ckw .cd'); if(cd)cd.textContent=ckd;
    var fl=el.querySelector('.mv-flag'), tx=el.querySelector('.mv-tx');
    if(m.concW&&!fl&&tx) tx.insertAdjacentHTML('afterend','<span class="mv-flag">⚠ discrepancia</span>');
    if(!m.concW&&fl) fl.remove();
  });
  $$('#movTable input.mvCk[data-mid="'+id+'"]').forEach(function(i){ i.checked=!!m.conc; });
  $$('#movTable input.mvWk[data-mid="'+id+'"]').forEach(function(i){ i.checked=!!m.concW; });
  _mvRefreshKPI();
}
/* Recalcula solo la tarjeta de conciliación (nº comprobados / barra) */
function _mvRefreshKPI(){
  var k=$('#movConcK'); if(!k)return;
  var ids=window._mvKpiIds||[];
  var tot=ids.length, ok=0, wr=0;
  ids.forEach(function(id){ var m=(DB.movimientos||[]).find(function(x){return x.id===id;}); if(!m)return; if(m.conc)ok++; if(m.concW)wr++; });
  var p=tot?Math.round(ok/tot*100):0;
  var v=k.querySelector('.val'); if(v)v.textContent=ok+'/'+tot;
  var s=k.querySelector('.mv-conc-p'); if(s)s.textContent=p+'% comprobado · '+(tot-ok)+' pendientes'+(wr?(' · '+wr+' ⚠'):'');
  var b=k.querySelector('.mv-conc-bar i'); if(b)b.style.width=p+'%';
}
function renderMovs(){
  wireAllSuggests();
  renderComDD(); renderComReg(); ensureDetDD(); renderDetDD(); ensureComercioSelect();
  const txt=$('#fltText').value.toLowerCase().trim();
  const desde=$('#fltDesde').value, hasta=$('#fltHasta').value;
  let list=DB.movimientos.slice();
  if(desde) list=list.filter(m=>m.fecha>=desde);
  if(hasta) list=list.filter(m=>m.fecha<=hasta);
  if(movFiltCats.size) list=list.filter(m=>movFiltCats.has(m.categoriaId));
  if(movFiltTits.size) list=list.filter(m=>movFiltTits.has(m.titular));
  if(movFiltCom.size) list=list.filter(m=>movFiltCom.has(m.comercio||''));
  if(movFiltDet.size) list=list.filter(m=>movFiltDet.has((m.detalle||'').trim()));
  if(txt) list=list.filter(m=>((m.concepto||'')+' '+(m.comercio||'')).toLowerCase().includes(txt));
  const ord=($('#fltOrden')||{}).value||'fecha_desc';
  list.sort((a,b)=>{
    if(ord==='fecha_asc') return a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0;
    if(ord==='imp_desc') return num(b.importe)-num(a.importe);
    if(ord==='imp_asc') return num(a.importe)-num(b.importe);
    return a.fecha<b.fecha?1:a.fecha>b.fecha?-1:0;
  });
  const _sMov=_sumBudget(list); const ing=_sMov.ing, gas=_sMov.gas;
  const neto=ing-gas;
  /* La conciliación se mide sobre TODO lo filtrado; el filtro «solo sin comprobar»
     afecta únicamente a lo que se pinta, no al contador. */
  const nTot=list.length, nOK=list.filter(m=>m.conc).length, nWarn=list.filter(m=>m.concW).length;
  const pOK=nTot?Math.round(nOK/nTot*100):0;
  window._mvKpiIds=list.map(m=>m.id);
  $('#movCards').innerHTML=
    '<div class="card"><div class="lbl">Ingresos (filtro)</div><div class="val pos">'+fmt(ing)+'</div></div>'+
    '<div class="card"><div class="lbl">Gastos (filtro)</div><div class="val neg">'+fmt(gas)+'</div></div>'+
    '<div class="card"><div class="lbl">Resultado neto</div><div class="val '+(neto>=0?'pos':'neg')+'">'+fmt(neto)+'</div></div>'+
    '<div class="card mv-conc-k" id="movConcK"><div class="lbl">Conciliación bancaria</div>'+
      '<div class="val">'+nOK+'/'+nTot+'</div>'+
      '<div class="mv-conc-p">'+pOK+'% comprobado · '+(nTot-nOK)+' pendientes'+(nWarn?(' · '+nWarn+' ⚠'):'')+'</div>'+
      '<div class="mv-conc-bar"><i style="width:'+pOK+'%"></i></div></div>';
  const visAll = movSoloSin ? list.filter(m=>!m.conc) : list;
  /* [27-sep-2026 · auditoría, fallo 4] Se pintan los primeros N (400 por defecto) y el resto a demanda:
     pintar los 2.119 de golpe era lo más lento de la app. Totales y conciliación siguen sobre TODO. */
  const _lim=(window._mvLimite>0)?window._mvLimite:400;
  const vis = visAll.slice(0,_lim);
  window._mvVisibles=vis.map(m=>m.id);
  const _ssBtn=$('#fltSoloSin'); if(_ssBtn)_ssBtn.classList.toggle('on',movSoloSin);
  $('#movCount').textContent = visAll.length+' mov.'+(movSoloSin?' sin comprobar':'')+(!movSoloSin&&nTot-nOK?(' · '+(nTot-nOK)+' por comprobar'):'');
  if(!vis.length){ $('#movTable').innerHTML='<div class="empty" style="padding:22px;text-align:center;color:#94a3b8">'+(movSoloSin?'✓ No queda ningún movimiento por comprobar con estos filtros.':'No hay movimientos con los filtros aplicados.')+'</div>'; return; }
  /* El separador de mes solo tiene sentido si la lista va ordenada por fecha */
  const porMes = (ord==='fecha_desc'||ord==='fecha_asc');
  let trs='', cds='', mesAct='';
  vis.forEach(m=>{
    if(porMes){
      const mk=(m.fecha||'').slice(0,7);
      if(mk!==mesAct){
        mesAct=mk;
        const sM=_sumBudget(visAll.filter(x=>(x.fecha||'').slice(0,7)===mk));
        const nt=sM.ing-sM.gas;
        const ntTxt=(nt>=0?'+':'−')+fmt(Math.abs(nt));
        trs+='<tr class="mv-mes"><td colspan="8">'+_mvMesLbl(m.fecha)+'<span class="rg '+(nt>=0?'pos':'neg')+'">Neto '+ntTxt+'</span></td></tr>';
        cds+='<div class="mvc-mes">'+_mvMesLbl(m.fecha)+'<span class="'+(nt>=0?'pos':'neg')+'">Neto '+ntTxt+'</span></div>';
      }
    }
    const c=catById(m.categoriaId);
    const isIng=m.tipo==='ingreso';
    const eff=(isIng? num(m.importe) : -num(m.importe));
    const signed=(eff>=0?'+':'−')+fmt(Math.abs(eff));
    const icls=isIng?'ing':(Math.abs(eff)<25?'gas peq':'gas');
    const ilbl=isIng?'ingreso':(Math.abs(eff)<25?'gasto menor':'gasto');
    const gcls=_mvGrpCls(c?c.grupo:'');
    const st=(m.concW?' warn':(m.conc?' ok':''))+(m.reemb?' reemb':'');
    const ckd=(m.conc&&m.concF)?ddmmyyyy(m.concF).slice(0,5):'';
    const concepto=(m.concepto||'').trim(), detalle=(m.detalle||'').trim();
    const main=concepto||detalle||'—';
    const sub=(detalle&&detalle.toLowerCase()!==concepto.toLowerCase())?detalle:'';
    const flag=(m.concW?'<span class="mv-flag">⚠ discrepancia</span>':'')
      +(m.reemb?'<span class="mv-reemb" title="Reembolsable: no cuenta en gastos ni en ingresos. Su saldo está en Reembolsables">↩ reembolsable</span>':'');
    const ckHtml='<span class="mv-ckw"><input type="checkbox" class="mvCk" data-mid="'+m.id+'"'+(m.conc?' checked':'')+' title="Comprobado contra el extracto del banco"><span class="cd">'+ckd+'</span></span>';
    trs+='<tr class="mv-row'+st+'" data-mvid="'+m.id+'" data-movrow>'+
      '<td class="ctr mv-ckcell">'+ckHtml+'</td>'+
      '<td class="ctr"><span class="mv-imp2 '+icls+'"><span class="n">'+signed+'</span><span class="l">'+ilbl+'</span></span></td>'+
      '<td class="lft"><span class="mv-rarw">▶</span><span class="mv-fch2">'+ddmmyyyy(m.fecha)+'<small>'+_mvDia(m.fecha)+'</small></span></td>'+
      '<td class="lft mv-con"><span class="mv-tx">'+_infEsc(main)+'</span>'+flag+(sub?('<div class="mv-sub2">'+_infEsc(sub)+'</div>'):'')+'</td>'+
      '<td class="ctr"><span class="mv-cat g-'+gcls+'">'+(c?_infEsc(c.nombre):'—')+'</span></td>'+
      '<td class="lft mv-com">'+(m.comercio?_infEsc(m.comercio):'—')+'</td>'+
      '<td class="ctr"><span class="mv-tit">'+_infEsc(m.titular||'—')+'</span></td>'+
      '<td class="ctr"><button class="btn ghost sm" data-edit="'+m.id+'" title="Editar">✎</button></td>'+
    '</tr><tr class="mv-det2"><td colspan="8">'+_mvDetalle(m)+'</td></tr>';
    cds+='<div class="mvc'+st+'" data-mvid="'+m.id+'">'+
      '<div class="mvc-h" data-movcard>'+ckHtml+
        '<div class="mid"><div class="nm2"><span class="mv-tx">'+_infEsc(main)+'</span>'+flag+'</div>'+
        '<div class="s2"><span class="mv-cat g-'+gcls+'">'+(c?_infEsc(c.nombre):'—')+'</span>'+
        '<span class="mv-tit">'+_infEsc(m.titular||'—')+'</span><span class="fch-s">'+ddmmyyyy(m.fecha)+'</span></div></div>'+
        '<span class="imp '+(eff>=0?'pos':'neg')+'">'+signed+'</span>'+
      '</div><div class="mvc-b">'+_mvDetalle(m)+'</div></div>';
  });
  $('#movTable').innerHTML=
    '<div class="mvtable"><table class="mv-tbl2"><thead><tr>'+
      '<th class="ctr" title="Comprobado contra el extracto del banco">✓ Banco</th>'+
      '<th class="ctr">Importe</th><th class="lft">Fecha</th><th class="lft">Concepto</th>'+
      '<th class="ctr">Categoría</th><th class="lft">Comercio</th><th class="ctr">Titular</th><th></th>'+
    '</tr></thead><tbody>'+trs+'</tbody></table></div>'+
    '<div class="mvcards">'+cds+'</div>'+
    (visAll.length>vis.length?('<div style="text-align:center;margin:14px 0;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'+
      '<span class="muted" style="align-self:center;font-size:12px">Mostrando '+vis.length+' de '+visAll.length+'</span>'+
      '<button class="btn ghost sm" onclick="_mvMas(400)">Mostrar 400 más</button>'+
      '<button class="btn ghost sm" onclick="_mvMas(0)">Mostrar todos</button></div>'):'');
}
function _mvMas(n){ window._mvLimite = n>0 ? ((window._mvLimite>0?window._mvLimite:400)+n) : 1e9; renderMovs(); }
function comBases(){ var s={}; (DB.movimientos||[]).forEach(function(m){ var b=(m.comercio||'').trim(); if(b) s[b]=(s[b]||0)+1; }); return Object.keys(s).sort(function(a,b){return s[b]-s[a]||a.localeCompare(b);}).map(function(k){return {name:k,n:s[k]};}); }
function renderComDD(){ var p=$('#comDDpanel'); if(!p)return; var bs=comBases(); var html='<label style="font-weight:700"><input type="checkbox" id="comDDall">Todas / ninguna</label>'; bs.forEach(function(b){ var ck=movFiltCom.has(b.name)?'checked':''; html+='<label><input type="checkbox" class="comCk" value="'+b.name.replace(/"/g,'&quot;')+'" '+ck+'>'+_infEsc(b.name)+' <span class="muted">('+b.n+')</span></label>'; }); p.innerHTML=html; var btn=$('#comDDbtn'); if(btn) btn.textContent='Comercio'+(movFiltCom.size?' ('+movFiltCom.size+')':'')+' \u25be'; }
function comRegItems(){ var s={}; (DB.movimientos||[]).forEach(function(m){ var d=((m.detalle||m.comercio)||'').trim(); if(!d)return; var k=d.toLowerCase(); if(!s[k])s[k]={detalle:d,base:m.comercio||'',n:0}; s[k].n++; }); return Object.keys(s).map(function(k){return s[k];}).sort(function(a,b){ return b.n-a.n || a.detalle.localeCompare(b.detalle); }); }
function renderComReg(){ var body=$('#comRegBody'); if(!body)return; var f=normTxt(($('#comRegFilter')||{}).value||''); var items=comRegItems(); if(f) items=items.filter(function(it){ return it.detalle.toLowerCase().indexOf(f)>=0 || (it.base||'').toLowerCase().indexOf(f)>=0; }); if(!items.length){ body.innerHTML='<div class="muted" style="padding:8px">Sin comercios que coincidan.</div>'; return; } var html='<table style="width:100%;font-size:13px"><thead><tr><th></th><th>Detalle</th><th>Base actual</th><th class="num">N\u00ba</th></tr></thead><tbody>'; items.forEach(function(it){ var same=normTxt(it.base)===normTxt(it.detalle)||!it.base; html+='<tr><td><input type="checkbox" class="comRegCk" data-det="'+it.detalle.replace(/"/g,'&quot;')+'"></td><td>'+_infEsc(it.detalle)+'</td><td>'+(it.base?('<span class="tag">'+_infEsc(it.base)+'</span>'):'<span class="muted">\u2014</span>')+(same?' <span class="muted" title="sin regularizar">\u2022</span>':'')+'</td><td class="num">'+it.n+'</td></tr>'; }); html+='</tbody></table>'; body.innerHTML=html; }
function comRegAsignar(){ var base=(($('#comRegBase')||{}).value||'').trim(); if(!base){ alert('Escribe el negocio base a asignar.'); return; } var cks=$$('#comRegBody .comRegCk:checked'); if(!cks.length){ alert('Selecciona al menos un detalle de la lista.'); return; } DB.config=DB.config||{}; DB.config.comercioAlias=DB.config.comercioAlias||{}; DB.config.negocioRules=DB.config.negocioRules||[]; var sel={}; cks.forEach(function(c){ var d=c.getAttribute('data-det'); sel[normTxt(d)]=1; DB.config.comercioAlias[normTxt(d)]=base; }); var mkRule=(($('#comRegRule')||{}).checked); if(mkRule){ var kw=normTxt(base); if(kw && !DB.config.negocioRules.some(function(r){return r.kw===kw;})) DB.config.negocioRules.push({kw:kw,base:base}); } (DB.movimientos||[]).forEach(function(m){ var d=normTxt(m.detalle||m.comercio); if(sel[d]) m.comercio=base; }); if(mkRule) aplicarBaseComercio(); var bi=$('#comRegBase'); if(bi)bi.value=''; renderMovs(); scheduleSave(); }
function detValues(){ var s={}; (DB.movimientos||[]).forEach(function(m){ var d=(m.detalle||'').trim(); if(d) s[d]=(s[d]||0)+1; }); return Object.keys(s).sort(function(a,b){return s[b]-s[a]||a.localeCompare(b);}).map(function(k){return {name:k,n:s[k]};}); }
function detShown(){ var q=((document.getElementById('detDDsearch')||{}).value||'').trim().toLowerCase(); var all=detValues(); return q?all.filter(function(d){return d.name.toLowerCase().indexOf(q)>=0;}):all.slice(0,30); }
function renderDetDD(){ var list=document.getElementById('detDDlist'); if(!list)return; var q=((document.getElementById('detDDsearch')||{}).value||'').trim().toLowerCase(); var all=detValues(); var shown=detShown().slice(); movFiltDet.forEach(function(nm){ if(!shown.some(function(d){return d.name===nm;})){ var f=all.find(function(d){return d.name===nm;}); shown.unshift(f||{name:nm,n:0}); } }); var html='<label style="font-weight:700"><input type="checkbox" id="detDDall">Todas / ninguna (mostradas)</label>'; if(!q && all.length>30) html+='<div class="muted" style="font-size:10px;margin:2px 0">Mostrando 30 de '+all.length+'. Escribe para buscar.</div>'; shown.forEach(function(d){ var ck=movFiltDet.has(d.name)?'checked':''; html+='<label><input type="checkbox" class="detCk" value="'+escAttr(d.name)+'" '+ck+'>'+_infEsc(d.name)+' <span class="muted">('+d.n+')</span></label>'; }); list.innerHTML=html; var btn=document.getElementById('detDDbtn'); if(btn) btn.textContent='Detalle'+(movFiltDet.size?' ('+movFiltDet.size+')':'')+' ▾'; }
function ensureDetDD(){ if(document.getElementById('detDDbtn'))return; var comBtn=document.getElementById('comDDbtn'); if(!comBtn)return; var comWrap=comBtn.closest('.dd'); if(!comWrap)return; var wrap=document.createElement('div'); wrap.className='dd'; wrap.id='detDDwrap'; wrap.innerHTML='<button type="button" class="btn ghost sm" id="detDDbtn">Detalle ▾</button><div class="dd-panel" id="detDDpanel"><input type="search" id="detDDsearch" placeholder="Escribe para filtrar…" style="width:100%;margin-bottom:6px;padding:4px;border:1px solid var(--line);border-radius:6px"><div id="detDDlist"></div></div>'; comWrap.insertAdjacentElement('afterend',wrap); document.getElementById('detDDbtn').addEventListener('click',function(e){ e.stopPropagation(); document.getElementById('detDDpanel').classList.toggle('open'); renderDetDD(); }); var panel=document.getElementById('detDDpanel'); panel.addEventListener('click',function(e){ e.stopPropagation(); }); document.getElementById('detDDsearch').addEventListener('input',renderDetDD); panel.addEventListener('change',function(e){ if(e.target.id==='detDDall'){ var shown=detShown(); if(e.target.checked){ shown.forEach(function(d){movFiltDet.add(d.name);}); } else { shown.forEach(function(d){movFiltDet.delete(d.name);}); } } else if(e.target.classList.contains('detCk')){ if(e.target.checked)movFiltDet.add(e.target.value); else movFiltDet.delete(e.target.value); } renderMovs(); }); document.addEventListener('click',function(){ var p=document.getElementById('detDDpanel'); if(p)p.classList.remove('open'); }); }
function comercioOptions(){ var s={}; (DB.movimientos||[]).forEach(function(m){ var b=(m.comercio||'').trim(); if(b) s[b]=1; }); ((DB.config&&DB.config.comercios)||[]).forEach(function(b){ b=(b||'').trim(); if(b) s[b]=1; }); return Object.keys(s).sort(function(a,b){return a.localeCompare(b);}); }
function fillComercioSelect(){ var sel=document.getElementById('movComercio'); if(!sel||sel.tagName!=='SELECT')return; var cur=sel.value; var opts=comercioOptions(); sel.innerHTML='<option value="">— sin comercio —</option>'+opts.map(function(b){ return '<option value="'+escAttr(b)+'">'+_infEsc(b)+'</option>'; }).join(''); sel.value=cur; if(sel.value!==cur) sel.value=''; }
function addComercioBase(){ var n=prompt('Nombre del nuevo comercio base (p. ej. Repsol):'); if(n===null)return; var nombre=n.trim(); if(!nombre)return; DB.config=DB.config||{}; DB.config.comercios=DB.config.comercios||[]; var existe=comercioOptions().some(function(b){return b.toLowerCase()===nombre.toLowerCase();}); if(!existe){ DB.config.comercios.push(nombre); if(typeof scheduleSave==='function')scheduleSave(); } fillComercioSelect(); var sel=document.getElementById('movComercio'); if(sel){ var match=comercioOptions().find(function(b){return b.toLowerCase()===nombre.toLowerCase();})||nombre; sel.value=match; } }
function ensureComercioSelect(){ var el=document.getElementById('movComercio'); if(!el)return; if(el.tagName!=='SELECT'){ var sel=document.createElement('select'); sel.id='movComercio'; sel.style.flex='1'; var wrap=document.createElement('span'); wrap.style.display='flex'; wrap.style.gap='6px'; wrap.style.alignItems='center'; el.parentNode.replaceChild(wrap,el); wrap.appendChild(sel); var btn=document.createElement('button'); btn.type='button'; btn.className='btn ghost sm'; btn.id='movComercioAdd'; btn.textContent='＋'; btn.title='Añadir comercio nuevo'; wrap.appendChild(btn); btn.addEventListener('click',addComercioBase); } fillComercioSelect(); }
function editMov(id){
  const m=DB.movimientos.find(x=>x.id===id); if(!m)return;
  $('#movId').value=m.id; $('#movFecha').value=m.fecha; $('#movConcepto').value=m.concepto||'';
  $('#movComercio').value=m.comercio||''; $('#movDetalle').value=m.detalle||''; $('#movCat').value=m.categoriaId; $('#movTitular').value=m.titular||'Dos';
  $('#movImporte').value=m.importe; setMovTipo(m.tipo);
  var _rk=$('#movReemb'); if(_rk)_rk.checked=!!m.reemb;
  if(typeof movReembUI==='function')movReembUI();
  $('#movSubmit').textContent='Guardar cambios'; $('#movCancel').style.display='inline-block';
  var _b=document.getElementById('blkMovAdd'); if(_b){ _b.classList.add('open'); _b.scrollIntoView({behavior:'smooth',block:'start'}); } else { window.scrollTo({top:0,behavior:'smooth'}); }
}
function resetMovForm(){
  $('#movForm').reset(); $('#movId').value=''; setMovTipo('gasto');
  if(typeof movReembUI==='function')movReembUI();
  /* [29-sep-2026 · arreglo 9] Antes el día se topaba en 28: del 29 al 31 proponía el 28 y el apunte
     caía con fecha equivocada si no te fijabas. Ahora: si miras el mes en curso, HOY; si miras otro
     mes, ese mes con el día de hoy ajustado a su último día (30-feb → 28/29-feb). */
  { const hoy=new Date(), ult=new Date(curYear,curMonth+1,0).getDate();
    const d=(curYear===hoy.getFullYear()&&curMonth===hoy.getMonth())?hoy.getDate():Math.min(hoy.getDate(),ult);
    $('#movFecha').value = curYear+'-'+String(curMonth+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'); }
  $('#movSubmit').textContent='Añadir'; $('#movCancel').style.display='none';
}
function setMovTipo(t){ movTipo=t; $$('#movTipoSeg button').forEach(b=>b.classList.toggle('on',b.dataset.t===t)); }
/* Un reembolsable no se clasifica: al marcarlo desaparecen Comercio, Categoria y Detalle, y la
   categoria deja de ser obligatoria (si no, un campo oculto y vacio bloquearia el envio). */
function movReembUI(){
  var ck=document.getElementById('movReemb'); var on=!!(ck&&ck.checked);
  ['movComercio','movCat','movDetalle'].forEach(function(id){
    var el=document.getElementById(id); if(!el)return;
    var fld=el.closest('.mv-fld'); if(fld)fld.style.display=on?'none':'';
    if(id==='movCat'){ if(on)el.removeAttribute('required'); else el.setAttribute('required',''); }
    if(on)el.value='';
  });
}

/* ----- PRESUPUESTO ----- */
/* ===== PRESUPUESTO v2 · planificador (ingresos + ahorro objetivo → disponible; capítulos y fichas) ===== */
function _presFrecCap(f){ f=(f||'mensual'); return f.charAt(0).toUpperCase()+f.slice(1); }
function _presMesOf(p){ return p?mensual(p):0; }
function _presAhorroObj(y){ DB.config=DB.config||{}; var a=DB.config.ahorroObjetivo||{}; return num(a[y]); }
function _presIcon(g){ var M={'Casa':'🏠','Coche':'🚗','Alimentación':'🛒','Ocio':'🎬','Compras':'🛍️','Deporte':'🏃','Vacaciones':'🏖️','Gastos Varios':'🧾','Software Entretenimiento':'📺','Software Productividad':'💻','Salud':'⚕️','Suministros':'💡'}; return M[g]||'📁'; }
function _presGruposGasto(){
  var set=[]; (DB.categorias||[]).forEach(function(c){ if(c.tipo!=='ingreso' && set.indexOf(c.grupo)<0) set.push(c.grupo); });
  ((DB.config&&DB.config.capitulosExtra)||[]).forEach(function(g){ if(set.indexOf(g)<0) set.push(g); });
  return set;
}
/* ===== [P·REV · ago-2026] Marca de «partida revisada» ==================================
   Qué resuelve: addYear() crea el presupuesto del año nuevo COPIANDO el anterior entero
   (importe, frecuencia, pago y renovación). El resultado es visualmente idéntico a un
   presupuesto ya trabajado, así que no había forma de saber si un importe está ahí porque
   lo has revisado o porque nadie lo ha tocado desde el año pasado.
   Modelo: campo `rev` (fecha ISO del día de la revisión) en la fila de DB.presupuesto.
   Esas filas ya son por año, así que la marca es por año sin tocar el modelo de datos.
   addYear NO copia `rev` (mira la lista de campos que copia) → el año nuevo nace en gris.
   Marcado híbrido: cambiar importe o frecuencia marca sola la partida (cableado en
   06-main.js, función up()); las que siguen igual necesitan el ✓ manual, porque si no se
   quedarían grises para siempre y el indicador no serviría de nada.
   Lo que NO se guarda: nada por capítulo ni por año. El estado del capítulo y el del año
   se DERIVAN contando partidas, para que no haya dos verdades que puedan discrepar. */
function _presHoyISO(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function _presFechaCorta(iso){ return iso?(''+iso).slice(0,10).split('-').reverse().join('/'):''; }
function _presRowFor(cid,y){
  var p=presFor(cid,y);
  if(!p){ p={id:uid(),categoriaId:cid,importe:0,frecuencia:'mensual',metodoPago:'',renovacion:'',anio:y}; DB.presupuesto.push(p); }
  return p;
}
function _presIsRev(cid,y){ var p=presFor(cid,y); return !!(p&&p.rev); }
function _presSetRev(cid,y,on){ var p=_presRowFor(cid,y); if(on){ p.rev=_presHoyISO(); } else { delete p.rev; } }
/* Recuento de una lista de categorías: {tot, rev, pend, pct} */
function _presRevStats(cats,y){
  var tot=cats.length, rev=0;
  cats.forEach(function(c){ if(_presIsRev(c.id,y))rev++; });
  return {tot:tot, rev:rev, pend:tot-rev, pct:tot?Math.round(rev/tot*100):0};
}
/* Estado de color derivado: n = nada revisado · a = a medias · g = completo */
function _presRevCls(st){ return !st.tot?'g':(st.rev===0?'n':(st.pend===0?'g':'a')); }
function _presRevChip(st,lbl){
  if(!st.tot) return '';
  var cls=_presRevCls(st);
  var txt=st.pend===0?('✓ '+(lbl||'todo revisado')):(st.rev+'/'+st.tot+' revisadas');
  return '<span class="pres-revchip '+cls+'" title="'+st.rev+' de '+st.tot+' partidas revisadas en este presupuesto">'+txt+'</span>';
}
/* Referencia del año anterior, en euros/mes para que la comparación sea a prueba de
   frecuencias (una partida anual y otra mensual se comparan igual de bien). */
function _presPrevRef(c,y){
  var pa=presFor(c.id,y-1);
  if(!pa) return '<span class="pref new">Partida nueva · sin dato en '+(y-1)+'</span>';
  var ant=_presMesOf(pa), act=_presMesOf(presFor(c.id,y));
  if(!ant) return '<span class="pref new">'+(y-1)+': sin importe</span>';
  var d=act-ant, pc=d/ant*100;
  var eq=Math.abs(pc)<0.05;
  var cls=eq?'eq':(d>0?'up':'dn'), sig=d>0?'+':(d<0?'−':'');
  var v=eq?'sin cambio':(sig+fmt(Math.abs(d))+'/mes · '+sig+Math.abs(pc).toFixed(1).replace('.',',')+'%');
  return '<span class="pref '+cls+'">'+(y-1)+': '+fmt(ant)+'/mes → '+v+'</span>';
}
function _presFicha(c,y,income,open){
  var PAGOS=['—','Recibo','Tarjeta','Efectivo','Nómina','Domiciliado'];
  var p=presFor(c.id,y)||{importe:0,frecuencia:'mensual',metodoPago:'',renovacion:''};
  var fr=(p.frecuencia||'mensual'), mes=_presMesOf(p), isOpen=!!open['p:'+c.id], isPer=fr!=='mensual';
  var perLabel=fr==='anual'?'al año':fr==='bianual'?'cada 2 años':'al mes';
  var imp=num(p.importe);
  var anualEq=fr==='anual'?imp:(fr==='bianual'?imp/2:imp*12);
  var divNote=fr==='anual'?'(importe anual ÷ 12)':fr==='bianual'?'(importe ÷ 24)':'';
  var perSub=fr==='anual'?fmt(imp)+'/año':fr==='bianual'?fmt(imp)+' cada 2 años':'';
  var isRev=!!p.rev, revF=_presFechaCorta(p.rev), revCls=isRev?'rev-ok':'rev-pend';
  var revDot=isRev
    ?'<button class="par-revq on" data-presrev="'+c.id+'|0" title="Revisada el '+revF+'. Pulsa para quitar la marca">✓</button>'
    :'<button class="par-revq" data-presrev="'+c.id+'|1" title="Marcar como revisada: la he mirado y se queda como está">✓</button>';
  var revBtn=isRev
    ?'<button class="btn ghost sm" data-presrev="'+c.id+'|0" title="Quitar la marca de revisada">✓ Revisada el '+revF+'</button>'
    :'<button class="btn sm pres-revbtn" data-presrev="'+c.id+'|1" title="Dejarla como está y darla por revisada">✓ Marcar revisada</button>';
  var escTag=(!income)?('<span class="par-esc '+(c.esencial?'esc-nec':'esc-pre')+'">'+(c.esencial?'Necesario':'Prescindible')+'</span>'):'';
  var head='<div class="par-h" data-presp="'+c.id+'"><span class="par-arw">▶</span><span class="par-n">'+(c.nombre||'')+'</span>'
    +'<span class="par-frec '+(isPer?'anual':'')+'">'+_presFrecCap(fr)+'</span>'+escTag
    +(!income&&p.metodoPago?'<span class="par-pago">'+p.metodoPago+'</span>':'')
    +revDot
    +'<span class="par-right"><span class="par-mes">'+fmt(mes)+'/mes</span>'+(isPer?'<div class="par-anual">'+perSub+((!income&&p.renovacion)?' · renov '+(''+p.renovacion).split('-').reverse().join('/'):'')+'</div>':'')+'</span></div>';
  if(!isOpen) return '<div class="par '+revCls+'">'+head+'</div>';
  var clasif=income?'':'<div class="fld"><label>Clasificación</label><div class="fldseg"><button class="'+(c.esencial?'on':'')+'" data-presesc="'+c.id+'|1">Necesario</button><button class="'+(!c.esencial?'on':'')+'" data-presesc="'+c.id+'|0">Prescindible</button></div></div>'
    +'<div class="fld"><label>Seguir en inflación personal</label><div class="fldseg"><button class="'+(c.seguirInfla?'on':'')+'" data-presinfla="'+c.id+'|1">Sí</button><button class="'+(!c.seguirInfla?'on':'')+'" data-presinfla="'+c.id+'|0">No</button></div></div>';
  var extra=income?'':'<div class="fld"><label>Pago (informativo)</label><select data-prespago="'+c.id+'">'+PAGOS.map(function(x){ var sel=((x===p.metodoPago)||(x==='—'&&!p.metodoPago))?' selected':''; return '<option'+sel+'>'+x+'</option>'; }).join('')+'</select></div>'
    +'<div class="fld"><label>Renovación</label><input type="date" value="'+(p.renovacion||'')+'" data-presrenov="'+c.id+'"></div>';
  var form='<div class="par-form">'
    +'<div class="fld"><label>Frecuencia</label><div class="fldseg">'
      +'<button class="'+(fr==='mensual'?'on':'')+'" data-presfrec="'+c.id+'|mensual">Mensual</button>'
      +'<button class="'+(fr==='anual'?'on':'')+'" data-presfrec="'+c.id+'|anual">Anual</button>'
      +'<button class="'+(fr==='bianual'?'on':'')+'" data-presfrec="'+c.id+'|bianual">Bianual</button></div></div>'
    +'<div class="fld"><label>Cantidad ('+perLabel+')</label><input type="number" step="0.01" value="'+imp+'" data-prescant="'+c.id+'"><div class="pres-ref">'+_presPrevRef(c,y)+'</div></div>'
    +clasif+extra
    +'<div class="par-calc"><span class="cc">'+(income?'Suma':'Aporta al presupuesto')+': <b>'+fmt(mes)+'/mes</b> · <b>'+fmt(anualEq)+'/año</b> <span class="muted">'+divNote+'</span></span><span class="par-acts">'+revBtn+'<button class="btn ghost sm" data-presedit="'+c.id+'">Editar ficha</button><button class="btn danger sm" data-presdel="'+c.id+'">Eliminar</button></span></div>'
    +'</div>';
  return '<div class="par open '+revCls+'">'+head+form+'</div>';
}
function renderPres(){
  var host=$('#presBody'); if(!host) return;
  var y=presYear, open=window._presOpen=window._presOpen||{ing:false};
  var t=$('#presTitle'); if(t)t.textContent='Presupuesto '+y;
  /* [P·REV] «Solo pendientes» es el modo repaso: esconde lo revisado y abre lo que falta,
     para poder cerrar un presupuesto nuevo sin ir capítulo por capítulo buscando huecos. */
  var soloPend=!!window._presSoloPend;
  // ---- Ingresos ----
  var ingCats=(DB.categorias||[]).filter(function(c){return c.tipo==='ingreso';});
  var ingMes=ingCats.reduce(function(s,c){return s+_presMesOf(presFor(c.id,y));},0), ingAnio=ingMes*12;
  var ingSt=_presRevStats(ingCats,y);
  var ingOpen=soloPend?(ingSt.pend>0):(open.ing!==false);
  var ingShow=soloPend?ingCats.filter(function(c){return !_presIsRev(c.id,y);}):ingCats;
  var ingLines=ingShow.map(function(c){return _presFicha(c,y,true,open);}).join('')+(soloPend?'':'<button class="par-add" data-presaddpart="Ingresos">+ Añadir ingreso</button>');
  var ingHTML=(soloPend&&!ingSt.pend)?'':'<div class="blk '+(ingOpen?'open':'')+'"><div class="blk-h" data-presi="ing"><span class="blk-arw">▶</span><span class="blk-ic">💰</span><div><div class="blk-t">Ingresos previstos</div><div class="blk-sub">'+ingCats.length+' partidas · mete la cifra mensual o la anual</div></div>'+_presRevChip(ingSt)+(ingSt.pend?'<button class="pres-revall" data-presrevcap="__ing" title="Dar por revisadas las '+ingSt.pend+' partidas de ingresos que quedan, sin cambiarles nada">✓ Dar por revisadas ('+ingSt.pend+')</button>':'')+'<div class="blk-right"><div class="blk-amount pos">'+fmt(ingAnio)+'</div><div class="blk-mes">'+fmt(ingMes)+'/mes</div></div></div><div class="blk-b">'+ingLines+'</div></div>';
  // ---- Capítulos de gasto + totales ----
  var grupos=_presGruposGasto();
  var gastoMes=0;
  var capData=grupos.map(function(g){ var cats=(DB.categorias||[]).filter(function(c){return c.tipo!=='ingreso'&&c.grupo===g;}); var cm=cats.reduce(function(s,c){return s+_presMesOf(presFor(c.id,y));},0); gastoMes+=cm; return {g:g,cats:cats,cm:cm}; });
  // ---- Planificador ----
  var ahorro=_presAhorroObj(y);
  var dispAnio=ingAnio-ahorro, dispMes=dispAnio/12;
  var gastoAnio=gastoMes*12, restMes=dispMes-gastoMes, restAnio=restMes*12;
  var asignadoPct=dispAnio>0?Math.min(100,gastoAnio/dispAnio*100):0, over=restAnio<-0.5;
  var _phk=$('#presHeroKpi');
  if(_phk){ _phk.innerHTML='<div class="big" style="color:'+(over?'#fecaca':'#fff')+'">'+(restMes>=0?'':'−')+fmt(Math.abs(restMes))+'<span>/mes</span></div><div class="cap">'+(over?'Te has pasado':'Restante por asignar')+'</div>'; }
  var planHTML='<div class="plan"><div class="plan-row">'
    +'<div class="pcell"><div class="pl">Ingresos previstos</div><div class="pv">'+fmt(ingAnio)+'<small> /año</small></div></div>'
    +'<div class="op">−</div>'
    +'<div class="pcell"><div class="pl">Ahorro objetivo (año)</div><div style="display:flex;align-items:center;gap:6px;margin-top:2px"><input id="presAhorroInp" class="ahorro-inp" value="'+ahorro+'"><span style="font-size:12px;color:#dbeafe">€</span></div></div>'
    +'<div class="op">=</div>'
    +'<div class="pcell"><div class="pl">Disponible para gastar</div><div class="pv">'+fmt(dispAnio)+'<small> /año</small></div></div></div>'
    +'<div class="plan-big"><div class="pb-main"><div class="pb-l">Gasto disponible al mes</div><div class="pb-v">'+fmt(dispMes)+'<small> /mes</small></div>'
    +'<div class="assignbar"><i style="width:'+asignadoPct.toFixed(0)+'%;background:'+(over?'#fecaca':'#fff')+'"></i></div>'
    +'<div style="font-size:11px;color:#dbeafe;margin-top:5px">Asignado en capítulos: '+fmt(gastoMes)+'/mes ('+asignadoPct.toFixed(0)+'%)</div></div>'
    +'<div class="pb-rest"><div class="pb-l">'+(over?'Te has pasado':'Restante por asignar')+'</div><div class="rv" style="color:'+(over?'#fecaca':'#bbf7d0')+'">'+(restMes>=0?'':'−')+fmt(Math.abs(restMes))+'<small style="font-size:12px;color:#dbeafe"> /mes</small></div></div></div></div>';
  var capsHTML=capData.map(function(o){
    var st=_presRevStats(o.cats,y);
    if(soloPend&&!st.pend)return '';
    var gOpen=soloPend?true:!!open[o.g], share=dispMes>0?Math.min(100,o.cm/dispMes*100):0;
    var lista=soloPend?o.cats.filter(function(c){return !_presIsRev(c.id,y);}):o.cats;
    var parts=gOpen?(lista.map(function(c){return _presFicha(c,y,false,open);}).join('')+(soloPend?'':'<button class="par-add" data-presaddpart="'+o.g+'">+ Añadir partida a '+o.g+'</button>')):'';
    return '<div class="blk '+(gOpen?'open':'')+'"><div class="blk-h" data-presg="'+o.g+'"><span class="blk-arw">▶</span><span class="blk-ic">'+_presIcon(o.g)+'</span><div><div class="blk-t">'+o.g+' <button class="blk-edit" data-pressec="'+o.g+'" title="Editar o eliminar capítulo">✎</button></div><div class="blk-sub">'+o.cats.length+' partidas · '+share.toFixed(0)+'% del disponible</div></div>'+_presRevChip(st)+(st.pend?'<button class="pres-revall" data-presrevcap="'+o.g+'" title="Dar por revisadas las '+st.pend+' partidas que quedan en '+o.g+', dejándolas como están">✓ Dar por revisadas ('+st.pend+')</button>':'')+'<div class="blk-right"><div class="blk-amount">'+fmt(o.cm*12)+'</div><div class="blk-mes">'+fmt(o.cm)+'/mes</div></div></div><div class="blk-barwrap"><div class="blk-bar"><i style="width:'+share.toFixed(0)+'%;background:var(--brand)"></i></div></div><div class="blk-b">'+parts+'</div></div>';
  }).join('');
  /* Recuento del año = ingresos + todas las partidas de gasto. Se deriva aquí, no se guarda. */
  var todas=ingCats.concat(capData.reduce(function(a,o){return a.concat(o.cats);},[]));
  var stAll=_presRevStats(todas,y);
  var _rc=$('#presRevChip');
  if(_rc){
    _rc.className='pres-revchip big '+_presRevCls(stAll);
    _rc.innerHTML=stAll.pend===0
      ? '✓ Presupuesto '+y+' revisado entero ('+stAll.tot+' partidas)'
      : 'Revisión '+y+': <b>'+stAll.rev+'/'+stAll.tot+'</b> ('+stAll.pct+'%) · faltan '+stAll.pend;
    _rc.title='Una partida cuenta como revisada cuando cambias su importe o su frecuencia, o cuando la marcas con el ✓ porque se queda igual. Al crear un año nuevo todas vuelven a estar sin revisar.';
  }
  var _rf=$('#presRevFilter');
  if(_rf){ _rf.classList.toggle('on',soloPend); _rf.textContent=soloPend?'Ver todas':'Solo pendientes ('+stAll.pend+')'; _rf.disabled=(!soloPend&&!stAll.pend); }
  var vacio=(soloPend&&!stAll.pend)?'<div class="pres-revdone">✓ No queda ninguna partida por revisar en '+y+'. Quita el filtro para ver el presupuesto completo.</div>':'';
  var aviso=soloPend?'<div class="pres-revfilt">Filtro activo: solo se ven las <b>'+stAll.pend+'</b> partidas sin revisar. Los capítulos ya cerrados están ocultos.</div>':'';
  host.innerHTML=aviso+ingHTML+(soloPend?'':planHTML)+(soloPend?'':'<div class="subhead">Capítulos de gasto — reparte el disponible</div>')+capsHTML+vacio;
  if(typeof renderPresAna==='function')renderPresAna();
}

/* ============ ANÁLISIS DEL PRESUPUESTO · Cumplimiento + Comparativas ============ */
/* [C9 · 27-jul-2026] Sumaba num(m.importe) a secas, sin mirar m.tipo: una devolución (un ingreso
   anotado en una partida de gasto) SUMABA en vez de restar. El Panel y el Desglose sí la restaban
   —usan _movBudget—, así que el mismo mes daba dos cifras distintas según dónde lo miraras. Ahora
   todos usan la misma regla: si te devuelven 40 € de la luz, ese mes gastaste 40 € menos. */
function _anaRealMap(){ var r={}; (DB.movimientos||[]).forEach(function(m){ var f=m.fecha||''; var y=+(''+f).slice(0,4),mo=+(''+f).slice(5,7); if(!y||!mo)return; var cid=m.categoriaId; if(!cid)return; (r[cid]=r[cid]||{}); (r[cid][y]=r[cid][y]||{}); var b=_movBudget(m); r[cid][y][mo]=(r[cid][y][mo]||0)+((b.gas||0)+(b.ing||0)); }); return r; }
function _anaYears(){ var s={}; (DB.presupuesto||[]).forEach(function(p){ s[pAnio(p)]=1; }); (DB.movimientos||[]).forEach(function(m){ var y=+(''+(m.fecha||'')).slice(0,4); if(y)s[y]=1; }); return Object.keys(s).map(Number).sort(function(a,b){return a-b;}); }
function _anaPresMes(cid,y){ var p=presFor(cid,y); return p?mensual(p):0; }
function _anaRealFor(R,cid,y,per,curY,curMonth){ var rr=(R[cid]||{})[y]; if(!rr)return 0; var s=0,m; if(per==='year'){for(m=1;m<=12;m++)s+=rr[m]||0;} else if(per==='ytd'){var lim=(y===curY)?curMonth:12;for(m=1;m<=lim;m++)s+=rr[m]||0;} else {s=rr[+per]||0;} return s; }
function _anaMonths(y,per,curY,curMonth){ if(per==='year')return 12; if(per==='ytd')return (y===curY)?curMonth:12; return 1; }
function _anaGruposDe(ing){ var s=[]; (DB.categorias||[]).forEach(function(c){ var isIng=c.tipo==='ingreso'; if(isIng===ing && s.indexOf(c.grupo)<0)s.push(c.grupo); }); return s.sort(); }
function _anaPill(P,G,ing){ if(!P)return ''; var r=G/P; if(ing)return r>=1?'g':r>=0.9?'a':'r'; return r<=1?'g':r<=1.1?'a':'r'; }
function _anaDevCls(d){ return d>=0?'pos':'neg'; }
function _anaSc(l,v,extra){ return '<div class="sc"><div class="l">'+l+'</div><div class="v">'+v+'</div>'+(extra?('<div>'+(String(extra).charAt(0)==='<'?extra:'<small>'+extra+'</small>')+'</div>'):'')+'</div>'; }
function _anaBar(pct,ratio){ var w=Math.min(100,pct); var col=!isFinite(ratio)?'#94a3b8':ratio<=1?'#16a34a':ratio<=1.1?'#d97706':'#dc2626'; return '<div class="bar"><i style="width:'+w+'%;background:'+col+'"></i></div>'; }
function _anaCell(label,v,cls){ return '<span class="a-num '+(cls||'')+'">'+v+'</span><div class="mcell"><span>'+label+'</span><b class="'+(cls||'')+'">'+v+'</b></div>'; }
function _anaDcol(v,cls){ return '<span class="a-num '+(cls||'')+'">'+v+'</span>'; }
function _anaKey(sec,g){ return sec+'::'+g; }
function _anaFillYears(id,list,val){ var sel=document.getElementById(id); if(!sel)return; sel.innerHTML=list.map(function(y){return '<option value="'+y+'">'+y+'</option>';}).join(''); sel.value=val; }
function _anaState(){ if(!window._anaSt){ var ys=_anaYears(); var cur=new Date().getFullYear(); var last=ys.length?ys[ys.length-1]:cur; var prev=ys.length>1?ys[ys.length-2]:last; var cy=(ys.indexOf(cur)>=0)?cur:last; window._anaSt={cumpYear:cy,cumpPer:'ytd',cmpA:prev,cmpB:last,cmpiA:prev,cmpiB:last}; } window._anaOpen=window._anaOpen||{}; return window._anaSt; }
function renderPresAna(){
  if(!document.getElementById('presAna'))return;
  var st=_anaState(); var R=_anaRealMap(); var d=new Date(), curY=d.getFullYear(), curMonth=d.getMonth()+1;
  var ys=_anaYears();
  if(!ys.length){ ['cumpBody','cmpBody','cmpiBody'].forEach(function(id){var e=document.getElementById(id); if(e)e.innerHTML='<div class="row"><div class="rh"><span class="nm">Sin datos de presupuesto todavía.</span></div></div>';}); return; }
  ['cumpYear','cmpA','cmpB','cmpiA','cmpiB'].forEach(function(k){ if(ys.indexOf(+st[k])<0) st[k]=ys[ys.length-1]; });
  _anaFillYears('cumpYear',ys,st.cumpYear); var cp=document.getElementById('cumpPer'); if(cp)cp.value=st.cumpPer;
  _anaFillYears('cmpA',ys,st.cmpA); _anaFillYears('cmpB',ys,st.cmpB);
  _anaFillYears('cmpiA',ys,st.cmpiA); _anaFillYears('cmpiB',ys,st.cmpiB);
  _anaCump(R,curY,curMonth); _anaCmp(R,curY,curMonth,false); _anaCmp(R,curY,curMonth,true);
  if(typeof renderInflacionPersonal==='function'){ try{ renderInflacionPersonal(); }catch(e){ var _ib=document.getElementById('inflaBody'); if(_ib)_ib.innerHTML='<div class="row"><div class="rh"><span class="nm">No se pudo calcular la inflación personal.</span></div></div>'; } }
  if(typeof renderSuscripciones==='function'){ try{ renderSuscripciones(); }catch(e){ var _sb=document.getElementById('subsBody'); if(_sb)_sb.innerHTML='<div class="subs-empty">No se pudo calcular el chequeo de suscripciones.</div>'; } }
  if(!renderPresAna._bound){ renderPresAna._bound=true; var host=document.getElementById('view-presupuesto');
    if(host){
      host.addEventListener('click',function(e){
        var sp=e.target.closest('[data-subpaid]'); if(sp){ e.stopPropagation(); _subMarcarPagada(sp.getAttribute('data-subpaid')); renderSuscripciones(); return; }
        var bh=e.target.closest('#presAna [data-anablk]'); if(bh){ var blk=document.getElementById(bh.getAttribute('data-anablk')); if(blk)blk.classList.toggle('open'); return; }
        var gr=e.target.closest('#presAna [data-anagrp]'); if(gr){ var key=gr.getAttribute('data-anagrp'); window._anaOpen=window._anaOpen||{}; window._anaOpen[key]=!window._anaOpen[key]; var grp=gr.closest('.grp'); if(grp)grp.classList.toggle('open'); return; }
      });
      host.addEventListener('change',function(e){ var t=e.target; if(!t||!t.id)return; var F={cumpYear:1,cumpPer:1,cmpA:1,cmpB:1,cmpiA:1,cmpiB:1}; if(F[t.id]){ window._anaSt=window._anaSt||{}; window._anaSt[t.id]=(t.id==='cumpPer')?t.value:(+t.value); renderPresAna(); } });
    }
  }
}
/* ===== D4 · Inflación personal (bloque en Análisis del presupuesto) =====
   Seguimiento año a año del PRESUPUESTO de las categorías que el usuario marca
   (casilla "Seguir en inflación"), más dos sondas de precio con datos reales:
   gasolina €/L (Mazinger Z) y consumición media Bar/Restaurante (ticket medio). */
var _INFLA_DEFAULT=['Alimentación','Comunidad','Luz','Seguro Casa','IBI / Tasa Basuras','Pepephone','Movistar','Alarma Ring'];
function renderInflacionPersonal(){
  var el=document.getElementById('inflaBody'); if(!el)return;
  var cats=DB.categorias||[], movs=DB.movimientos||[], pr=DB.presupuesto||[]; var cm={}; cats.forEach(function(c){cm[c.id]=c;});
  var MES=['','ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  var eur0=function(v){return Math.round(v).toLocaleString('es-ES')+' €';};
  var eur=function(v){return v.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';};
  var pctS=function(p){return (p>=0?'+':'')+p.toFixed(1)+'%';};
  var cls=function(p){return p>0.5?'up':(p<-0.5?'dn':'');};
  function anual(p){ return (typeof mensual==='function'?mensual(p):num(p.importe))*12; }
  // --- categorías seguidas ---
  var anyFlag=cats.some(function(c){return c.tipo!=='ingreso'&&c.seguirInfla===true;});
  var tracked=cats.filter(function(c){return c.tipo!=='ingreso' && (anyFlag? c.seguirInfla===true : _INFLA_DEFAULT.indexOf(c.nombre)>=0);});
  // --- GASTO REAL: media mensual de cada año (total del año ÷ sus meses con datos) ---
  function _y(m){return (''+(m.fecha||'')).slice(0,4);} function _mo(m){return +(''+(m.fecha||'')).slice(5,7);}
  var mByY={}; movs.forEach(function(m){ if(m.tipo!=='gasto')return; var y=_y(m),mo=_mo(m); if(!y||!mo)return; (mByY[y]=mByY[y]||{})[mo]=1; });
  var yYears=Object.keys(mByY).map(Number).sort(function(a,b){return a-b;});
  var nMonY={}; yYears.forEach(function(y){ nMonY[y]=Object.keys(mByY[y]).length||12; });
  if(tracked.length===0 || yYears.length<2){ el.innerHTML='<div class="infla-empty">Marca categorías con la casilla <b>«Seguir en inflación»</b> (en cada partida del presupuesto) y ten al menos dos años de movimientos. Años disponibles: '+(yYears.join(', ')||'ninguno')+'.</div>'; var _h=document.getElementById('inflaHeadD'); if(_h){_h.textContent='—';_h.className='blk-amount';} return; }
  var curY=yYears[yYears.length-1], prevY=yYears[yYears.length-2]; var extraYears=[];
  // gasto real por categoría/año
  /* [C9 · 27-jul-2026] Ignoraba los ingresos anotados en partidas de gasto (las devoluciones), así
     que la inflación personal se medía sobre un gasto bruto que nunca pagaste. Ahora resta, igual
     que el Panel, el Desglose y el bloque de Cumplimiento. */
  var cb2={}; movs.forEach(function(m){ var cid=m.categoriaId; var y=+_y(m); if(!cid||!y)return;
    var bb=_movBudget(m); var vv=(bb.gas||0)+(bb.ing||0); if(!vv)return;
    cb2[cid]=cb2[cid]||{}; cb2[cid][y]=(cb2[cid][y]||0)+vv; });
  function catY(cid,y){ return ((cb2[cid]&&cb2[cid][y])||0)/(nMonY[y]||12); } // media mensual real del año
  // agrupar por capítulo
  var grupos=[]; var gmap={}; tracked.forEach(function(c){ if(!gmap[c.grupo]){gmap[c.grupo]={g:c.grupo,cats:[]}; grupos.push(gmap[c.grupo]);} gmap[c.grupo].cats.push(c); });
  grupos.sort(function(a,b){return a.g<b.g?-1:1;});
  var GT={}; [prevY,curY].concat(extraYears).forEach(function(y){GT[y]=0;});
  var aliD=null, gInfo={};
  var body='';
  grupos.forEach(function(G){
    var gt={}; [prevY,curY].concat(extraYears).forEach(function(y){gt[y]=0;});
    G.cats.sort(function(a,b){return catY(b.id,curY)-catY(a.id,curY);});
    var rows=G.cats.map(function(c){ var a=catY(c.id,prevY), b=catY(c.id,curY), d=a?(b/a-1)*100:0; [prevY,curY].concat(extraYears).forEach(function(y){gt[y]+=catY(c.id,y);}); if(c.nombre==='Alimentación')aliD={a:a,b:b,d:d};
      return '<tr><td class="nm sub">'+c.nombre+'</td><td class="num">'+eur0(a)+'</td><td class="num">'+eur0(b)+'</td>'+extraYears.map(function(y){return '<td class="num fut">'+eur0(catY(c.id,y))+'</td>';}).join('')+'<td class="num '+cls(d)+'">'+(a?pctS(d):'—')+'</td></tr>'; }).join('');
    var gd=gt[prevY]?(gt[curY]/gt[prevY]-1)*100:0; [prevY,curY].concat(extraYears).forEach(function(y){GT[y]+=gt[y];});
    gInfo[G.g]={a:gt[prevY],b:gt[curY],d:gd};
    if(G.cats.length>1){
      body+='<tr class="grp"><td class="nm">'+G.g+' <small>(suma)</small></td><td class="num">'+eur0(gt[prevY])+'</td><td class="num">'+eur0(gt[curY])+'</td>'+extraYears.map(function(y){return '<td class="num fut">'+eur0(gt[y])+'</td>';}).join('')+'<td class="num '+cls(gd)+'">'+(gt[prevY]?pctS(gd):'—')+'</td></tr>'+rows;
    } else {
      var c=G.cats[0], a=catY(c.id,prevY), b=catY(c.id,curY), d=a?(b/a-1)*100:0;
      body+='<tr><td class="nm">'+c.nombre+'</td><td class="num">'+eur0(a)+'</td><td class="num">'+eur0(b)+'</td>'+extraYears.map(function(y){return '<td class="num fut">'+eur0(catY(c.id,y))+'</td>';}).join('')+'<td class="num '+cls(d)+'">'+(a?pctS(d):'—')+'</td></tr>';
    }
  });
  var GTd=GT[prevY]?(GT[curY]/GT[prevY]-1)*100:0;
  // grupo fijo del hogar para KPI (el mayor grupo con >1 categoría, típicamente "Casa")
  var homeG=null; grupos.forEach(function(G){ if(G.cats.length>1 && (!homeG||G.cats.length>gmap[homeG].cats.length))homeG=G.g; });
  var totRow='<tr class="tot"><td class="nm">TOTAL seguido</td><td class="num">'+eur0(GT[prevY])+'</td><td class="num">'+eur0(GT[curY])+'</td>'+extraYears.map(function(y){return '<td class="num fut">'+eur0(GT[y])+'</td>';}).join('')+'<td class="num '+cls(GTd)+'">'+pctS(GTd)+'</td></tr>';
  var thead='<tr><th>Capítulo / categoría</th><th>'+prevY+'</th><th>'+curY+'</th>'+extraYears.map(function(y){return '<th>'+y+'</th>';}).join('')+'<th>Δ '+prevY+'→'+curY+'</th></tr>';
  var mainTbl='<table class="infla-tbl infla-seg"><thead>'+thead+'</thead><tbody>'+body+totRow+'</tbody></table>';
  if(!aliD)aliD={a:0,b:0,d:0};
  // --- sondas con datos reales ---
  function yOf(m){return (''+(m.fecha||'')).slice(0,4);} function moOf(m){return +(''+(m.fecha||'')).slice(5,7);}
  var myset={}; movs.forEach(function(m){var y=yOf(m); if(y)myset[y]=1;}); var myrs=Object.keys(myset).map(Number).sort(function(a,b){return a-b;});
  var mcur=myrs.length?myrs[myrs.length-1]:curY, mprev=myrs.length>1?myrs[myrs.length-2]:mcur-1;
  var mos={}; movs.forEach(function(m){ if(yOf(m)==(''+mcur)){var mo=moOf(m); if(mo)mos[mo]=1;}}); var mk=Object.keys(mos).map(Number); var minMo=mk.length?Math.min.apply(null,mk):1, maxMo=mk.length?Math.max.apply(null,mk):12;
  // gasolina €/L
  var cbu=(DB.combustible||[]).filter(function(r){return num(r.litros)>0&&num(r.precio)>0;});
  var fy={}; cbu.forEach(function(r){var y=(''+r.fecha).slice(0,4); (fy[y]=fy[y]||[]).push(num(r._eurL)||num(r.precio)/num(r.litros));});
  function avg(a){return a&&a.length?a.reduce(function(s,x){return s+x;},0)/a.length:0;}
  var fyrs=Object.keys(fy).map(Number).sort(function(a,b){return a-b;});
  var fCur=fyrs.length?fyrs[fyrs.length-1]:0, fPrev=fyrs.length>1?fyrs[fyrs.length-2]:0;
  var fu25=fPrev?avg(fy[''+fPrev]):0, fu26=fCur?avg(fy[''+fCur]):0, fuD=fu25?(fu26/fu25-1)*100:0;
  var hasFuel=fu25>0&&fu26>0;
  // consumición Bar/Restaurante
  var CONSUMO=/bar|restaurante|cafeter|pasteler|helader|panader/i;
  var byCo={}; movs.forEach(function(m){ if(m.reemb)return; var c=cm[m.categoriaId]; if(!c||c.tipo!=='gasto')return; var y=yOf(m),mo=moOf(m); if(mo<minMo||mo>maxMo)return; if(y!=(''+mcur)&&y!=(''+mprev))return; var co=(m.comercio||'').trim(); if(!CONSUMO.test(co))return; byCo[co]=byCo[co]||{an:0,as:0,bn:0,bs:0}; if(y==(''+mprev)){byCo[co].an++;byCo[co].as+=Math.abs(num(m.importe));} else {byCo[co].bn++;byCo[co].bs+=Math.abs(num(m.importe));}});
  var coRows=Object.keys(byCo).map(function(k){var d=byCo[k]; var t25=d.an?d.as/d.an:0,t26=d.bn?d.bs/d.bn:0; return {k:k,n25:d.an,n26:d.bn,tk25:t25,tk26:t26,dtk:t25&&t26?(t26/t25-1)*100:0,vol:d.as+d.bs};}).filter(function(r){return r.n25>=8&&r.n26>=6;}).sort(function(a,b){return b.vol-a.vol;});
  var star=null; coRows.forEach(function(r){if(r.k==='Bar/Restaurante')star=r;}); if(!star)star=coRows[0]||{tk25:0,tk26:0,dtk:0,n25:0,n26:0};
  // --- KPIs ---
  var hg=homeG?gInfo[homeG]:null;
  var kpis='<div class="infla-kpis">'
    +'<div class="ik hero"><div class="l">📊 Tu inflación personal</div><div class="v '+cls(GTd)+'">'+pctS(GTd)+'</div><div class="p">gasto real medio '+prevY+'→'+curY+': '+eur0(GT[prevY])+' → '+eur0(GT[curY])+'/mes</div></div>'
    +'<div class="ik"><div class="l">🛒 Alimentación</div><div class="v '+cls(aliD.d)+'">'+pctS(aliD.d)+'</div><div class="p">'+eur0(aliD.a)+' → '+eur0(aliD.b)+'/mes</div></div>'
    +(hg?'<div class="ik"><div class="l">🏠 '+homeG+' (fijos)</div><div class="v '+cls(hg.d)+'">'+pctS(hg.d)+'</div><div class="p">'+eur0(hg.a)+' → '+eur0(hg.b)+'/mes</div></div>':'')
    +(hasFuel?'<div class="ik"><div class="l">⛽ Gasolina €/L</div><div class="v '+cls(fuD)+'">'+fu25.toFixed(3).replace('.',',')+'→'+fu26.toFixed(3).replace('.',',')+'</div><div class="p">'+pctS(fuD)+' · precio real ('+fPrev+'→'+fCur+')</div></div>':'')
    +'</div>';
  // --- sondas HTML ---
  var probes='';
  if(hasFuel||coRows.length){
    probes='<div class="infla-sec"><div class="infla-h">🔎 Sondas de precio con datos reales <small>de tus movimientos</small></div>';
    probes+='<div class="infla-intro">Complementan el presupuesto con <b>precio real</b>: la gasolina por €/litro (cantidad conocida) y la consumición media de los locales <b>homogéneos y con volumen</b> (bar, pastelería…), que la app selecciona sola. Ventana '+MES[minMo]+'–'+MES[maxMo]+'.</div>';
    probes+='<table class="infla-tbl"><thead><tr><th>Sonda</th><th>Tickets</th><th>'+mprev+'</th><th>'+mcur+'</th><th>Δ</th></tr></thead><tbody>';
    if(hasFuel)probes+='<tr><td class="nm">Gasolina €/L <span class="rel ok">precio directo</span></td><td class="num">'+((fy[''+fPrev]||[]).length)+' / '+((fy[''+fCur]||[]).length)+'</td><td class="num">'+fu25.toFixed(3).replace('.',',')+' €</td><td class="num">'+fu26.toFixed(3).replace('.',',')+' €</td><td class="num '+cls(fuD)+'">'+pctS(fuD)+'</td></tr>';
    coRows.forEach(function(r){ probes+='<tr><td class="nm">'+r.k+' <span class="rel">indicativo</span></td><td class="num">'+r.n25+' / '+r.n26+'</td><td class="num">'+eur(r.tk25)+'</td><td class="num">'+eur(r.tk26)+'</td><td class="num '+cls(r.dtk)+'">'+pctS(r.dtk)+'</td></tr>'; });
    probes+='</tbody></table></div>';
  }
  // nota histórica 2019 (referencia manual de Carlos)
  var A2019=450, H2019=490; var _cmpl=(nMonY[curY]||0)>=12; var aYr=_cmpl?curY:prevY; var aliNow=_cmpl?aliD.b:aliD.a, homeNow=hg?(_cmpl?hg.b:hg.a):0;
  var anchor='<div class="infla-anchor">📜 <b>Referencia 2019:</b> Alimentación <b>450 €/mes</b> → en '+aYr+' ~'+eur0(aliNow)+'/mes ('+pctS(aliNow?(aliNow/A2019-1)*100:0)+')'+(homeNow?'; Hogar <b>490 €/mes</b> → en '+aYr+' ~'+eur0(homeNow)+'/mes ('+pctS((homeNow/H2019-1)*100)+')':'')+'. La <b>lista de la compra</b> ha subido bastante más que los <b>gastos del hogar</b>. <span style="color:#7c6f9c">('+aYr+' es el último año completo.)</span></div>';
  el.innerHTML=kpis
    +'<div class="infla-sec"><div class="infla-h">📈 Seguimiento año a año <small>gasto real medio mensual de cada año (€/mes)</small></div>'
    +'<div class="infla-intro">El <b>gasto real medio al mes</b> de cada categoría, año contra año — el total gastado en el año ÷ sus meses ('+prevY+' completo; '+curY+' con '+(nMonY[curY]||12)+' meses hasta la fecha). Te sirve para ver cómo sube de verdad tu coste de vida y <b>presupuestar el año que viene</b>. '+(anyFlag?'Sigues '+tracked.length+' categorías; cámbialas con la casilla «Seguir en inflación».':'Mostrando una selección por defecto — marca la casilla «Seguir en inflación» en las partidas para personalizarla.')+'</div>'
    +mainTbl+anchor+'</div>'
    +probes
    +'<div class="infla-hyp">⚠️ Usa <b>gasto real</b>: cada año es su media mensual (total ÷ meses con datos), así '+curY+' (aún incompleto) se compara en €/mes con '+prevY+'. Ojo: los pagos anuales (seguros, IBI) caen en un mes suelto, así que en el corto plazo pueden distorsionar su media; se estabiliza al cerrar el año. Descartado como señal de precio el ticket de Supermercado/Compras. Orientativo.</div>';
  var hd=document.getElementById('inflaHeadD'); if(hd){ hd.textContent=pctS(GTd); hd.className='blk-amount '+(GTd>0.5?'neg':GTd<-0.5?'pos':''); }
}
/* ===== P2 · Chequeo de suscripciones (todas, con fecha de renovación; roja=vencida, verde=al día) ===== */
var _SUBS_RX=/Software|Deporte|Streaming|Suscrip/i, _SUBS_NAMES=['Amazon Prime','Audible','YouTube Premium','Netflix','Spotify','HBO Max','Disney+','Movistar Plus'], _SUBS_EXCL=['Gimnasio'];
function _subPartida(cid){ var cands=(DB.presupuesto||[]).filter(function(q){return q.categoriaId===cid;}); if(!cands.length)return null; var withR=cands.filter(function(q){return q.renovacion;}); if(withR.length)return withR.sort(function(a,b){return (''+b.renovacion).localeCompare(''+a.renovacion);})[0]; return cands.sort(function(a,b){return pAnio(b)-pAnio(a);})[0]; }
function _subsList(){
  var pr=DB.presupuesto||[]; var today=new Date(); today.setHours(0,0,0,0); var seen={}, out=[];
  pr.forEach(function(p){ var c=catById(p.categoriaId); if(!c||c.tipo!=='gasto')return; if(_SUBS_EXCL.indexOf(c.nombre)>=0)return; if(!(_SUBS_RX.test(c.grupo)||_SUBS_NAMES.indexOf(c.nombre)>=0))return; if(seen[c.id])return; seen[c.id]=1;
    var use=_subPartida(c.id); if(!use)return;
    var anual=(typeof mensual==='function'?mensual(use):num(use.importe))*12;
    var renov=use.renovacion||null; var rd=renov?new Date(renov+'T00:00:00'):null; var dias=rd?Math.round((rd-today)/86400000):null;
    var estado=renov?(dias<0?'venc':'ok'):'nofecha';
    out.push({cid:c.id,nombre:c.nombre,grupo:c.grupo,anual:anual,renov:renov,dias:dias,estado:estado});
  });
  out.sort(function(a,b){ var o={venc:0,ok:1,nofecha:2}; if(o[a.estado]!==o[b.estado])return o[a.estado]-o[b.estado]; if(a.renov&&b.renov)return (''+a.renov).localeCompare(''+b.renov); return b.anual-a.anual; });
  return out;
}
function _subMarcarPagada(cid){
  var p=_subPartida(cid); if(!p||!p.renovacion)return;
  var f=(p.frecuencia||'').toLowerCase(); var stepM=f==='mensual'?1:(f==='bianual'?24:12);
  var d=new Date(p.renovacion+'T00:00:00'); var today=new Date(); today.setHours(0,0,0,0); var g=0;
  do{ d.setMonth(d.getMonth()+stepM); g++; }while(d<=today&&g<600);
  p.renovacion=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  if(typeof scheduleSave==='function')scheduleSave();
}
function renderSuscripciones(){
  var el=document.getElementById('subsBody'); if(!el)return;
  var list=_subsList(); var eur0=function(v){return Math.round(v).toLocaleString('es-ES')+' €';};
  var venc=list.filter(function(s){return s.estado==='venc';}).length;
  var head=document.getElementById('subsHeadD'); if(head){ head.textContent=venc?String(venc):'✓'; head.className='blk-amount '+(venc?'neg':'pos'); }
  if(!list.length){ el.innerHTML='<div class="subs-empty">No tienes suscripciones registradas (grupos Software/Deporte/streaming con partida en el presupuesto).</div>'; return; }
  var html='<div class="subs-intro">Todas tus suscripciones con su <b>fecha de renovación</b>. En <b style="color:#dc2626">rojo</b> las <b>vencidas</b> (toca pagar); cuando pagues pulsa <b>Marcar pagada</b> y avanzan al siguiente ciclo, quedando en <b style="color:#16a34a">verde</b>. Las sin fecha, ponles una en su partida del presupuesto.</div>';
  html+=list.map(function(s){
    var cl=s.estado==='venc'?'r':(s.estado==='ok'?'g':'done'); var ic=s.estado==='venc'?'🔴':(s.estado==='ok'?'🟢':'⚪');
    var fecha=s.renov?s.renov.split('-').reverse().join('/'):'sin fecha';
    var est=s.estado==='venc'?('Vencida hace '+(-s.dias)+' día'+(-s.dias===1?'':'s')):(s.estado==='ok'?('Próxima'+(s.dias<=45?' en '+s.dias+' d':'')):'Sin fecha de renovación');
    var right=s.estado==='venc'?'<button class="subs-btn" data-subpaid="'+s.cid+'">✓ Marcar pagada</button>':(s.estado==='ok'?'<span class="subs-tag g">al día</span>':'<span class="subs-tag">—</span>');
    return '<div class="subs-al '+cl+'"><span class="ai">'+ic+'</span><div class="ab"><b>'+s.nombre+'</b> <span class="ag">'+s.grupo+'</span><div class="at">'+est+' · renov. '+fecha+'</div></div><div class="ar"><span class="av">'+eur0(s.anual)+'/año</span>'+right+'</div></div>';
  }).join('');
  el.innerHTML=html;
}
function _anaCumpGroups(R,ing,y,per,mf,curY,curMonth){
  return _anaGruposDe(ing).map(function(g){
    var cs=(DB.categorias||[]).filter(function(c){return (c.tipo==='ingreso')===ing && c.grupo===g;});
    var parts=cs.map(function(c){var P=_anaPresMes(c.id,y)*mf,G=_anaRealFor(R,c.id,y,per,curY,curMonth);return {c:c,P:P,G:G};}).filter(function(p){return p.P||p.G;});
    var P=0,G=0; parts.forEach(function(p){P+=p.P;G+=p.G;});
    return {g:g,parts:parts,P:P,G:G};
  }).filter(function(o){return o.P||o.G;});
}
function _anaCumpGrpHtml(o,ing){
  var key=_anaKey(ing?'ci':'cg',o.g), isOpen=!!window._anaOpen[key];
  var p=o.P?Math.round(o.G/o.P*100):0, cls=_anaPill(o.P,o.G,ing);
  var dv=ing?(o.G-o.P):(o.P-o.G), lblB=ing?'Recibido':'Gastado';
  var parts=o.parts.map(function(pt){var pp=pt.P?Math.round(pt.G/pt.P*100):0,pc=_anaPill(pt.P,pt.G,ing);var pdv=ing?(pt.G-pt.P):(pt.P-pt.G);
    var tag=ing?'':(pt.c.esencial?'<span class="tag nec">Nec</span>':'<span class="tag pre">Pre</span>');
    return '<div class="row part"><div class="rh"><span class="nm">'+_infEsc(pt.c.nombre)+' '+tag+'</span>'+
      _anaCell('Previsto',fmt(pt.P))+_anaCell(lblB,fmt(pt.G))+_anaCell('Desv.',(pdv>=0?'+':'−')+fmt(Math.abs(pdv)),_anaDevCls(pdv))+
      '<span class="a-num">'+(pt.P?'<span class="pill '+pc+'">'+pp+'%</span>':'—')+'</span>'+
      '<div class="mcell"><span>Acierto</span>'+(pt.P?'<span class="pill '+pc+'">'+pp+'%</span>':'—')+'</div></div></div>';}).join('');
  return '<div class="row grp'+(isOpen?' open':'')+'"><div class="rh" data-anagrp="'+key+'"><span class="nm"><span class="arw">▶</span>'+_infEsc(o.g)+'</span>'+
    _anaCell('Previsto',fmt(o.P))+_anaCell(lblB,fmt(o.G))+_anaCell('Desv.',(dv>=0?'+':'−')+fmt(Math.abs(dv)),_anaDevCls(dv))+
    '<span class="a-num">'+(o.P?'<span class="pill '+cls+'">'+p+'%</span>':'—')+'</span>'+
    '<div class="mcell"><span>Acierto</span>'+(o.P?'<span class="pill '+cls+'">'+p+'%</span>':'—')+'</div>'+
    '</div><div class="parts">'+parts+'</div></div>';
}
function _anaCump(R,curY,curMonth){
  var st=window._anaSt, y=+st.cumpYear, per=st.cumpPer, mf=_anaMonths(y,per,curY,curMonth);
  var ing=_anaCumpGroups(R,true,y,per,mf,curY,curMonth), gas=_anaCumpGroups(R,false,y,per,mf,curY,curMonth);
  var iP=0,iG=0; ing.forEach(function(o){iP+=o.P;iG+=o.G;});
  var gP=0,gG=0; gas.forEach(function(o){gP+=o.P;gG+=o.G;});
  var pct=gP?Math.round(gG/gP*100):0, dev=gP-gG, iAci=iP?Math.round(iG/iP*100):0, iDev=iG-iP;
  var head=document.getElementById('cumpHeadPct'); head.textContent=gP?pct+'%':'—'; head.className='blk-amount '+(gP?(gG/gP<=1?'pos':gG/gP<=1.1?'warnc':'neg'):'');
  document.getElementById('cumpSum').innerHTML=
    _anaSc('Ingresos',fmt(iG)+' de '+fmt(iP),'acierto '+(iP?iAci+'%':'—')+(iDev>=0?' · +'+fmt(iDev):' · −'+fmt(Math.abs(iDev))))+
    _anaSc('Gastado real',fmt(gG)+' de '+fmt(gP),pct+'% del presupuesto')+
    _anaSc(dev>=0?'Te sobran':'Te has pasado',(dev>=0?'':'−')+fmt(Math.abs(dev))+' €',_anaBar(pct,gP?gG/gP:NaN));
  var totIng='<div class="tot"><span>TOTAL INGRESOS</span>'+_anaCell('Previsto',fmt(iP))+_anaCell('Recibido',fmt(iG))+_anaCell('Desv.',(iDev>=0?'+':'−')+fmt(Math.abs(iDev)),_anaDevCls(iDev))+'<span class="a-num">'+(iP?iAci+'%':'—')+'</span><div class="mcell"><span>Acierto</span><b>'+(iP?iAci+'%':'—')+'</b></div></div>';
  var totGas='<div class="tot"><span>TOTAL GASTOS</span>'+_anaCell('Presup.',fmt(gP))+_anaCell('Gastado',fmt(gG))+_anaCell('Desv.',(dev>=0?'+':'−')+fmt(Math.abs(dev)),_anaDevCls(dev))+'<span class="a-num">'+(gP?pct+'%':'—')+'</span><div class="mcell"><span>%</span><b>'+(gP?pct+'%':'—')+'</b></div></div>';
  document.getElementById('cumpBody').innerHTML=
    (ing.length?('<div class="minihd">💰 Ingresos previstos vs recibidos</div>'+ing.map(function(o){return _anaCumpGrpHtml(o,true);}).join('')+totIng):'')+
    '<div class="minihd">🧾 Gastos presupuestados vs gastados</div>'+gas.map(function(o){return _anaCumpGrpHtml(o,false);}).join('')+totGas;
}
function _anaMetrics(R,cid,y,curY,curMonth){ return {p:_anaPresMes(cid,y)*12, g:_anaRealFor(R,cid,y,'year',curY,curMonth)}; }
function _anaCmp(R,curY,curMonth,ing){
  var st=window._anaSt, A=ing?+st.cmpiA:+st.cmpA, B=ing?+st.cmpiB:+st.cmpB;
  var lblB=ing?'Recib.':'Gasto', pref=ing?'ci':'cc';
  var dv=function(o){return ing?(o.g-o.p):(o.p-o.g);};
  var TA={p:0,g:0},TB={p:0,g:0};
  var groups=_anaGruposDe(ing).map(function(g){
    var cs=(DB.categorias||[]).filter(function(c){return (c.tipo==='ingreso')===ing && c.grupo===g;});
    var parts=cs.map(function(c){return {c:c,a:_anaMetrics(R,c.id,A,curY,curMonth),b:_anaMetrics(R,c.id,B,curY,curMonth)};}).filter(function(p){return p.a.p||p.b.p||p.a.g||p.b.g;});
    var a={p:0,g:0},b={p:0,g:0}; parts.forEach(function(p){a.p+=p.a.p;a.g+=p.a.g;b.p+=p.b.p;b.g+=p.b.g;});
    TA.p+=a.p;TA.g+=a.g;TB.p+=b.p;TB.g+=b.g; return {g:g,parts:parts,a:a,b:b};
  }).filter(function(o){return o.a.p||o.b.p||o.a.g||o.b.g;});
  var dP=TB.p-TA.p, pcP=TA.p?Math.round((TB.p/TA.p-1)*100):0;
  var headD=document.getElementById(ing?'cmpiHeadD':'cmpHeadD'); headD.textContent=(dP>=0?'+':'−')+fmt(Math.abs(dP))+' €'; headD.className='blk-amount neu';
  document.getElementById(ing?'cmpiHead2':'cmpHead2').innerHTML='<span>Sección / partida</span><span class="ya">'+(ing?'Ingresos ':'Presupuesto ')+A+'</span><span class="yb">'+(ing?'Ingresos ':'Presupuesto ')+B+'</span><span>Δ Previsto</span>';
  document.getElementById(ing?'cmpiHead':'cmpHead').innerHTML='<span></span><span>Previsto</span><span>'+lblB+'</span><span>Desv.</span><span>Previsto</span><span>'+lblB+'</span><span>Desv.</span><span>B−A</span>';
  document.getElementById(ing?'cmpiSum':'cmpSum').innerHTML=
    _anaSc('Previsto',fmt(TA.p)+' → '+fmt(TB.p),'año '+A+' vs '+B)+
    _anaSc(ing?'Recibido real':'Gastado real',fmt(TA.g)+' → '+fmt(TB.g),'lo '+(ing?'recibido':'ejecutado')+' cada año')+
    _anaSc('Variación del previsto',(dP>=0?'+':'−')+fmt(Math.abs(dP))+' €',(pcP>=0?'+':'')+pcP+'% respecto a '+A);
  var rowFor=function(nm,a,b,isGrp,key){
    var dp=b.p-a.p, pc=a.p?Math.round((b.p/a.p-1)*100):0, da=dv(a), db=dv(b);
    var arw=isGrp?'<span class="arw">▶</span>':'';
    var deskA=_anaDcol(fmt(a.p))+_anaDcol(fmt(a.g))+_anaDcol((da>=0?'+':'−')+fmt(Math.abs(da)),_anaDevCls(da));
    var deskB=_anaDcol(fmt(b.p))+_anaDcol(fmt(b.g))+_anaDcol((db>=0?'+':'−')+fmt(Math.abs(db)),_anaDevCls(db));
    var deskD=_anaDcol((dp>=0?'+':'−')+fmt(Math.abs(dp))+(isGrp&&a.p?' ('+(pc>=0?'+':'')+pc+'%)':''),'neu');
    var mob='<div class="mcmp">'+
      '<div class="mcrow"><span>'+A+'</span><b>Prev '+fmt(a.p)+' · '+lblB+' '+fmt(a.g)+' · <span class="'+_anaDevCls(da)+'">Desv '+(da>=0?'+':'−')+fmt(Math.abs(da))+'</span></b></div>'+
      '<div class="mcrow"><span>'+B+'</span><b>Prev '+fmt(b.p)+' · '+lblB+' '+fmt(b.g)+' · <span class="'+_anaDevCls(db)+'">Desv '+(db>=0?'+':'−')+fmt(Math.abs(db))+'</span></b></div>'+
      '<div class="mcrow"><span>Δ Previsto</span><b class="neu">'+(dp>=0?'+':'−')+fmt(Math.abs(dp))+(a.p?' ('+(pc>=0?'+':'')+pc+'%)':'')+'</b></div></div>';
    return '<div class="rh"'+(isGrp?(' data-anagrp="'+key+'"'):'')+'><span class="nm">'+arw+_infEsc(nm)+'</span>'+deskA+deskB+deskD+mob+'</div>';
  };
  var dTA=dv(TA),dTB=dv(TB);
  document.getElementById(ing?'cmpiBody':'cmpBody').innerHTML=groups.map(function(o){
    var key=_anaKey(pref,o.g), isOpen=!!window._anaOpen[key];
    var parts=o.parts.map(function(pt){return '<div class="row part">'+rowFor(pt.c.nombre,pt.a,pt.b,false)+'</div>';}).join('');
    return '<div class="row grp'+(isOpen?' open':'')+'">'+rowFor(o.g,o.a,o.b,true,key)+'<div class="parts">'+parts+'</div></div>';
  }).join('')+
    '<div class="tot"><span>TOTAL</span>'+_anaDcol(fmt(TA.p))+_anaDcol(fmt(TA.g))+_anaDcol((dTA>=0?'+':'−')+fmt(Math.abs(dTA)),_anaDevCls(dTA))+_anaDcol(fmt(TB.p))+_anaDcol(fmt(TB.g))+_anaDcol((dTB>=0?'+':'−')+fmt(Math.abs(dTB)),_anaDevCls(dTB))+_anaDcol((dP>=0?'+':'−')+fmt(Math.abs(dP)),'neu')+
    '<div class="mcmp"><div class="mcrow"><span>'+A+'</span><b>Prev '+fmt(TA.p)+' · '+lblB+' '+fmt(TA.g)+'</b></div><div class="mcrow"><span>'+B+'</span><b>Prev '+fmt(TB.p)+' · '+lblB+' '+fmt(TB.g)+'</b></div><div class="mcrow"><span>Δ Previsto</span><b class="neu">'+(dP>=0?'+':'−')+fmt(Math.abs(dP))+'</b></div></div></div>';
}

/* ----- PRESUPUESTO · DESGLOSE MENSUAL (réplica hoja anual del Excel) ----- */
/* Cada concepto = 2 filas: Pres. (presupuestado) y Real (ejecutado). 15 columnas:
   Concepto | Tipo | Ene..Dic | Total. Orden: INGRESOS, bloque resumen, gastos. */
function renderPresDesglose(){
  const el=$('#presDesglose'); if(!el) return;
  const year=+presYear || new Date().getFullYear();
  const ysel=$('#presDesgloseYear'); if(ysel && +ysel.value!==year) ysel.value=year;
  // Realizado por categoría y mes (desde Movimientos)
  const realCat={};
  (DB.movimientos||[]).forEach(m=>{
    if(!m.fecha || (+m.fecha.slice(0,4))!==year) return;
    const mi=(+m.fecha.slice(5,7))-1; if(mi<0||mi>11) return;
    const _c=catById(m.categoriaId); const _sg=(_c&&m.tipo&&m.tipo!==_c.tipo)?-1:1; // regularización = signo opuesto
    (realCat[m.categoriaId]=realCat[m.categoriaId]||new Array(12).fill(0))[mi]+=_sg*num(m.importe);
  });
  /* [23-dic-2026 · Carlos] Dividendos «Real» = lo cobrado de las dos carteras (Compartida incluida; lo cobrado en acciones, por su
     valor) + la devolución de Hacienda, no los apuntes del banco, que no traen la Compartida (calDivCobradoMes, 19-calendario). */
  try{ const _cd=(DB.categorias||[]).find(c=>(c.nombre||'').toLowerCase()==='dividendos');
    if(_cd && typeof calDivCobradoMes==='function') realCat[_cd.id]=calDivCobradoMes(year); }catch(e){}
  // Presupuestado mensual por categoría (constante según frecuencia)
  const presMens={};
  DB.categorias.forEach(c=>{ const p=presFor(c.id,year); presMens[c.id]= p?mensual(p):0; });
  /* [23-dic-2026] presupuesto de cada mes: dividendos y pagas extra van repartidos por meses (presMesDe, n-13) */
  const presM=(cid,mi)=>{ const p=presFor(cid,year); return p?((typeof presMesDe==='function')?presMesDe(p,year,mi):mensual(p)):0; };
  const realOf=(cid,mi)=>(realCat[cid]||[])[mi]||0;
  const realYear=cid=>{ const a=realCat[cid]; return a?a.reduce((s,v)=>s+v,0):0; };
  const short=MESES.map(m=>m.slice(0,3).replace(/^./,x=>x.toUpperCase()));
  const f2=v=>fmt(v).replace(/\s?€/,''); // sin símbolo € para estrechar columnas
  // celda presupuesto (fondo gris) y celda real (verde=mejora / rojo=empeora vs su mes presupuestado)
  const cellB=(v)=> (Math.abs(v)>0.005)?`<td class="num dg-b">${f2(v)}</td>`:'<td class="num muted dg-b">·</td>';
  const cellR=(r,b,esGasto)=>{
    let cls='';
    if(b>0.005 && Math.abs(r)>0.005){ const mejora= esGasto ? (r<=b+0.005) : (r>=b-0.005); cls=' '+(mejora?'dg-up':'dg-dn'); }
    return (Math.abs(r)>0.005)?`<td class="num${cls}">${f2(r)}</td>`:`<td class="num muted${cls}">·</td>`;
  };
  // Par de filas Pres./Real de un concepto
  const conceptRows=(c)=>{
    const b=presMens[c.id]||0, esG=c.tipo==='gasto'; let bTds='',rTds='',bTot=0,rTot=0;
    for(let mi=0;mi<12;mi++){ const bm=presM(c.id,mi); bTds+=cellB(bm); bTot+=bm; const r=realOf(c.id,mi); rTds+=cellR(r,bm,esG); rTot+=r; }
    const ok = esG ? (rTot<=bTot+0.005) : (rTot>=bTot-0.005);
    const rColor=(bTot>0&&rTot>0)?` style="color:${ok?'#16a34a':'#dc2626'}"`:'';
    return `<tr class="dg-pres">`+
        `<td rowspan="2" class="dg-name">${c.nombre}${c.tipo==='ingreso'?' <span class="tag in">ing</span>':''}</td>`+
        `<td class="muted dg-b">Pres.</td>${bTds}<td class="num col-tot">${bTot?f2(bTot):'·'}</td></tr>`+
      `<tr class="dg-real"><td class="muted">Real</td>${rTds}<td class="num col-tot"${rColor}><b>${rTot?f2(rTot):'·'}</b></td></tr>`;
  };
  // Agrupar categorías (Ingresos primero, resto alfabético)
  const groups={};
  DB.categorias.forEach(c=>{(groups[c.grupo]=groups[c.grupo]||[]).push(c);});
  const order=Object.keys(groups).sort((a,b)=> a==='Ingresos'?-1:b==='Ingresos'?1:a.localeCompare(b));
  const catsConDato=g=> (groups[g]||[]).filter(c=> (presMens[c.id]||0)>0 || (realCat[c.id]&&realCat[c.id].some(v=>Math.abs(v)>0.005)) );
  window._dgDeskOpen=window._dgDeskOpen||{};
  const isDk=g=>!!window._dgDeskOpen[g];
  const bandRow=(g)=>{
    let bp=0,br=0; (groups[g]||[]).forEach(c=>{ bp+=(presMens[c.id]||0)*12; br+=realYear(c.id); });
    return `<tr class="dg-band${g==='Ingresos'?' ing':''}" data-dgdk="${g}"><td colspan="15"><span class="dg-arw">${isDk(g)?'▼':'▶'}</span> ${g} <span class="bmeta">· Pres. ${fmt(bp)} / Real ${fmt(br)}</span></td></tr>`;
  };
  // Bloque resumen (espejo del Excel)
  const ingCats=DB.categorias.filter(c=>c.tipo==='ingreso'), gasCats=DB.categorias.filter(c=>c.tipo==='gasto');
  const sumMonth=(cats,fn)=>{ const a=new Array(12).fill(0); for(let mi=0;mi<12;mi++) cats.forEach(c=>a[mi]+=fn(c,mi)); return a; };
  const ingReal=sumMonth(ingCats,(c,mi)=>realOf(c.id,mi));
  const ingPres=sumMonth(ingCats,(c,mi)=>presM(c.id,mi));
  const gasReal=sumMonth(gasCats,(c,mi)=>realOf(c.id,mi));
  const gasPres=sumMonth(gasCats,(c,mi)=>presM(c.id,mi));
  const combo=(a,b,sg)=>a.map((v,i)=>v+sg*b[i]);
  const ahoPrev=combo(ingPres,gasPres,-1), ahoLog=combo(ingReal,gasReal,-1);
  const sumRow=(lbl,arr,cls,signo)=>{
    let tds='',tot=0; arr.forEach(v=>{ tot+=v; const neg=signo&&v<0; tds+= (Math.abs(v)<0.005?'<td class="num muted">·</td>':`<td class="num${neg?' dg-neg':''}">${f2(v)}</td>`); });
    const negT=signo&&tot<0;
    return `<tr class="${cls}"><td colspan="2"><b>${lbl}</b></td>${tds}<td class="num col-tot${negT?' dg-neg':''}"><b>${f2(tot)}</b></td></tr>`;
  };
  const resumen =
      sumRow('Total INGRESOS (real)',ingReal,'r-sum strong')+
      sumRow('Ingreso presupuestado',ingPres,'r-sum')+
      sumRow('Gasto presupuestado',gasPres,'r-sum')+
      sumRow('Gasto realizado',gasReal,'r-sum')+
      sumRow('Ahorro presupuestado',ahoPrev,'r-sum',true)+
      sumRow('Ahorro logrado',ahoLog,'r-sum strong',true);
  // Fila de KPIs (mismo componente que el resto de pestañas)
  (function(){ var kEl=document.getElementById('dgKpis'); if(!kEl) return;
    var tot=function(a){return a.reduce(function(s,v){return s+v;},0);};
    var iR=tot(ingReal), iP=tot(ingPres), gR=tot(gasReal), gP=tot(gasPres);
    var aR=iR-gR, aP=iP-gP;
    var tR=iR>0?(aR/iR*100):0, tP=iP>0?(aP/iP*100):0;
    kEl.innerHTML='<div class="pos-kpis">'+
      '<div class="k"><div class="l">Ingresos (real)</div><div class="v">'+fmt(iR)+'</div><div class="p">Pres. '+fmt(iP)+'</div></div>'+
      '<div class="k"><div class="l">Gastos (real)</div><div class="v">'+fmt(gR)+'</div><div class="p">Pres. '+fmt(gP)+'</div></div>'+
      '<div class="k hero"><div class="l">Ahorro logrado</div><div class="v">'+fmt(aR)+'</div><div class="p">Presupuestado '+fmt(aP)+'</div></div>'+
      '<div class="k"><div class="l">Tasa de ahorro</div><div class="v'+(aR<0?' neg':'')+'">'+tR.toFixed(1)+' %</div><div class="p">Pres. '+tP.toFixed(1)+' %</div></div>'+
    '</div>';
  })();
  // Montaje: INGRESOS → resumen → gastos (cada capítulo plegable; cerrado por defecto)
  let body='';
  const ing=catsConDato('Ingresos'); if(ing.length){ body+=bandRow('Ingresos'); if(isDk('Ingresos')) body+=ing.map(conceptRows).join(''); }
  body+=`<tr class="r-amar"><td colspan="15"><b>RESUMEN</b></td></tr>`+resumen;
  order.filter(g=>g!=='Ingresos').forEach(g=>{ const cs=catsConDato(g); if(!cs.length)return; body+=bandRow(g); if(isDk(g)) body+=cs.map(conceptRows).join(''); });
  const head=`<tr><th style="text-align:left">Concepto</th><th></th>${short.map(m=>`<th class="num">${m}</th>`).join('')}<th class="num tot">Total</th></tr>`;
  const hasData=ing.length || order.some(g=>g!=='Ingresos'&&catsConDato(g).length);
  el.innerHTML=`<table class="tbl-desglose"><thead>${head}</thead><tbody>${body}</tbody></table>`
    + (hasData?'':`<p class="muted" style="margin-top:8px">Sin conceptos con presupuesto o movimientos en ${year}.</p>`);
  var _tgl=document.getElementById('dgToggleAll');
  if(_tgl){ var _grp={}; DB.categorias.forEach(function(c){_grp[c.grupo]=1;}); var _any=Object.keys(_grp).some(function(g){return window._dgDeskOpen&&window._dgDeskOpen[g];}); _tgl.textContent=_any?'Colapsar todo':'Desplegar todo'; }
  if(typeof _dgMobileRender==='function') _dgMobileRender(year, realCat, presMens);
  if(!renderPresDesglose._bound){ renderPresDesglose._bound=true; var _sec=document.getElementById('view-presupuesto')||document.getElementById('view-desglose');
    if(_sec){
      _sec.addEventListener('click',function(e){
        if(e.target.closest('#dgToggleAll')){ var _g={}; DB.categorias.forEach(function(c){_g[c.grupo]=1;}); var keys=Object.keys(_g); window._dgDeskOpen=window._dgDeskOpen||{}; var anyOpen=keys.some(function(g){return window._dgDeskOpen[g];}); keys.forEach(function(g){ window._dgDeskOpen[g]=!anyOpen; }); renderPresDesglose(); return; }
        var dk=e.target.closest('[data-dgdk]'); if(dk){ var gg=dk.getAttribute('data-dgdk'); window._dgDeskOpen=window._dgDeskOpen||{}; window._dgDeskOpen[gg]=!window._dgDeskOpen[gg]; renderPresDesglose(); return; }
        var ch=e.target.closest('[data-dgch]'); if(ch){ var g=ch.getAttribute('data-dgch'); window._dgOpen=window._dgOpen||{}; window._dgOpen[g]=!window._dgOpen[g]; var blk=ch.closest('.dg-mblk'); if(blk)blk.classList.toggle('open'); return; }
        if(e.target.closest('#dgPrev')){ _dgStep(-1); return; }
        if(e.target.closest('#dgNext')){ _dgStep(1); return; }
      });
      _sec.addEventListener('change',function(e){ var t=e.target; if(!t||!t.id)return;
        if(t.id==='dgYearM'){ presYear=+t.value; if(typeof fillPresYear==='function')fillPresYear(); if(typeof renderPres==='function')renderPres(); renderPresDesglose(); return; }
        if(t.id==='dgMonthSel'){ window._dgMonth=(t.value==='year')?'year':(+t.value); renderPresDesglose(); return; }
      });
    }
  }
}
function _dgStep(d){ var seq=[0,1,2,3,4,5,6,7,8,9,10,11,'year']; var m=(typeof window._dgMonth==='undefined')?new Date().getMonth():window._dgMonth; var i=seq.indexOf(m); if(i<0)i=0; i=(i+d+13)%13; window._dgMonth=seq[i]; renderPresDesglose(); }
function _dgMobileRender(year, realCat, presMens){
  var host=document.getElementById('dgMobile'); if(!host) return;
  var MM=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  if(typeof window._dgMonth==='undefined') window._dgMonth=new Date().getMonth();
  window._dgOpen=window._dgOpen||{};
  var per=window._dgMonth;
  var realOf=function(cid,mi){ return (realCat[cid]||[])[mi]||0; };
  var realYr=function(cid){ var a=realCat[cid]; return a?a.reduce(function(s,v){return s+v;},0):0; };
  var presOf=function(cid){ return per==='year'?(presMens[cid]||0)*12:(presMens[cid]||0); };
  var realP=function(cid){ return per==='year'?realYr(cid):realOf(cid,per); };
  var f2=function(v){ return Math.abs(v)<0.5?'·':fmt(v).replace(/\s?€/,''); };
  var groups={}; (DB.categorias||[]).forEach(function(c){(groups[c.grupo]=groups[c.grupo]||[]).push(c);});
  var order=Object.keys(groups).sort(function(a,b){return a==='Ingresos'?-1:b==='Ingresos'?1:a.localeCompare(b);});
  var withData=function(g){ return (groups[g]||[]).filter(function(c){ return (presMens[c.id]||0)>0 || (realCat[c.id]&&realCat[c.id].some(function(v){return Math.abs(v)>0.5;})); }); };
  var ingC=(DB.categorias||[]).filter(function(c){return c.tipo==='ingreso';}), gasC=(DB.categorias||[]).filter(function(c){return c.tipo!=='ingreso';});
  var sum=function(cs,fn){return cs.reduce(function(s,c){return s+fn(c);},0);};
  var iP=sum(ingC,function(c){return presOf(c.id);}), iR=sum(ingC,function(c){return realP(c.id);});
  var gP=sum(gasC,function(c){return presOf(c.id);}), gR=sum(gasC,function(c){return realP(c.id);});
  var ahP=iP-gP, ahR=iR-gR;
  // Totales anuales (siempre, para tener el resumen del año a la vista aunque se mire un mes)
  var iPy=sum(ingC,function(c){return (presMens[c.id]||0)*12;}), iRy=sum(ingC,function(c){return realYr(c.id);});
  var gPy=sum(gasC,function(c){return (presMens[c.id]||0)*12;}), gRy=sum(gasC,function(c){return realYr(c.id);});
  var ahPy=iPy-gPy, ahRy=iRy-gRy;
  var years={}; (DB.presupuesto||[]).forEach(function(p){years[pAnio(p)]=1;}); (DB.movimientos||[]).forEach(function(m){var y=+(''+(m.fecha||'')).slice(0,4); if(y)years[y]=1;});
  var yl=Object.keys(years).map(Number).sort(function(a,b){return a-b;});
  var yopts=yl.map(function(y){return '<option value="'+y+'"'+(y===year?' selected':'')+'>'+y+'</option>';}).join('');
  var mopts=''; for(var i=0;i<12;i++)mopts+='<option value="'+i+'"'+(per===i?' selected':'')+'>'+MM[i]+'</option>'; mopts+='<option value="year"'+(per==='year'?' selected':'')+'>Año completo</option>';
  var perLbl=per==='year'?('Año completo '+year):(MM[per]+' '+year);
  var kpiTrio=function(iR,iP,gR,gP,ahR,ahP){ return ''+
    '<div class="c"><div class="l">Ingresos</div><div class="v">'+f2(iR)+'</div><div class="p">de '+f2(iP)+' prev.</div></div>'+
    '<div class="c"><div class="l">Gastos</div><div class="v">'+f2(gR)+'</div><div class="p">de '+f2(gP)+' prev.</div></div>'+
    '<div class="c"><div class="l">Ahorro</div><div class="v '+(ahR>=0?'pos':'neg')+'">'+(ahR>=0?'+':'−')+f2(Math.abs(ahR))+'</div><div class="p">prev. '+(ahP>=0?'+':'−')+f2(Math.abs(ahP))+'</div></div>'; };
  var esMes=(per!=='year');
  var sumHtml=(esMes?'<div class="dg-msum-lbl">Del mes · '+MM[per]+'</div>':'')+
    '<div class="dg-msum">'+kpiTrio(iR,iP,gR,gP,ahR,ahP)+'</div>'+
    (esMes?('<div class="dg-msum-lbl">Acumulado del año '+year+'</div><div class="dg-msum year">'+kpiTrio(iRy,iPy,gRy,gPy,ahRy,ahPy)+'</div>'):'');
  var chapters=order.map(function(g){ var cs=withData(g); if(!cs.length)return ''; var isIng=g==='Ingresos';
    var gp=0,gr=0; cs.forEach(function(c){gp+=presOf(c.id);gr+=realP(c.id);});
    var dvG=isIng?(gr-gp):(gp-gr);
    var open=!!window._dgOpen[g];
    var rows=cs.map(function(c){ var p=presOf(c.id), r=realP(c.id); var dv=(c.tipo==='ingreso')?(r-p):(p-r);
      var dvZero=Math.abs(dv)<0.5; var dvTxt=dvZero?'·':((dv>=0?'+':'−')+f2(Math.abs(dv))); var dvCls=dvZero?'':(dv>=0?'pos':'neg');
      return '<div class="dg-mrow"><span class="nm">'+_infEsc(c.nombre)+'</span>'+
        '<span class="v"><span class="k">Pres</span>'+f2(p)+'</span>'+
        '<span class="v"><span class="k">Real</span>'+f2(r)+'</span>'+
        '<span class="v dv '+dvCls+'"><span class="k">Desv</span>'+dvTxt+'</span></div>'; }).join('');
    return '<div class="dg-mblk'+(open?' open':'')+'"><div class="dg-mblk-h" data-dgch="'+_infEsc(g)+'"><span class="arw">▶</span>'+_infEsc(g)+'<span class="bt" style="color:'+(dvG>=0?'#16a34a':'#dc2626')+'">'+f2(gr)+' / '+f2(gp)+'</span></div>'+
      '<div class="dg-mblk-b">'+rows+'<div class="dg-mrow tot"><span class="nm">Total '+_infEsc(g)+'</span><span class="v">'+f2(gp)+'</span><span class="v">'+f2(gr)+'</span><span class="v dv '+(dvG>=0?'pos':'neg')+'">'+(dvG>=0?'+':'−')+f2(Math.abs(dvG))+'</span></div></div></div>';
  }).join('');
  host.innerHTML='<div class="dg-mpager"><select id="dgYearM">'+yopts+'</select><button class="nav" id="dgPrev">‹</button><select id="dgMonthSel">'+mopts+'</select><button class="nav" id="dgNext">›</button></div>'+
    '<div class="dg-mnote">'+perLbl+' · <b>PRES</b> = Presupuesto · <b>REAL</b> = Movimientos</div>'+sumHtml+chapters;
}

/* ============ Patrimonio ============ */
function patSnaps(){ return [...(DB.patrimonio||[])].sort((a,b)=> a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0); }
function snapTot(s){ let ef=0,inv=0; (s.lineas||[]).forEach(l=>{ef+=num(l.ef);inv+=num(l.inv);}); return {ef,inv,total:ef+inv}; }
function ddmmyyyy(f){ return f.split('-').reverse().join('/'); }

function renderPat(){
  const snaps=patSnaps();
  const obj=(DB.config&&DB.config.objetivoReparto!=null)?DB.config.objetivoReparto:0.5;
  const heroEl=$('#patCards'), repEl=$('#patReparto');
  if(!snaps.length){
    if(heroEl)heroEl.innerHTML='<div class="empty" style="padding:16px">Aún no hay registros de patrimonio. Añade uno abajo o importa tu histórico.</div>';
    if(repEl)repEl.innerHTML=''; if($('#patEvol'))$('#patEvol').textContent='';
    const cv=$('#patChart'); if(cv){const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);}
    renderPatCuentas(); renderPatForm(); renderPatList(); return;
  }
  const last=snaps[snaps.length-1], first=snaps[0];
  const t=snapTot(last), tf=snapTot(first);
  const prev=snaps.length>1?snapTot(snaps[snaps.length-2]):null;
  const pctInv=t.total?t.inv/t.total:0;
  const rendIni=tf.total?(t.total-tf.total)/tf.total:0;
  const rendPrev=prev&&prev.total?(t.total-prev.total)/prev.total:0;
  let _liqMini='';
  try{ const _F=(typeof fiscalidadData==='function')?fiscalidadData():null; if(_F&&_F.valorCartera>0){ _liqMini='<div class="ph-mini liq"><div class="l">💧 Neto si liquido acciones</div><div class="v">'+fmt(_F.netoLiq)+'</div><div class="p">tras impuesto '+fmt(_F.impuestoLiq)+'</div></div>'; } }catch(e){}
  if(heroEl)heroEl.innerHTML=
    '<div><div class="ph-l">Patrimonio total</div><div class="ph-amt">'+fmt(t.total)+'</div><div class="ph-s">al '+ddmmyyyy(last.fecha)+' · '+snaps.length+' registros</div></div>'+
    '<div class="ph-rend">'+(rendIni>=0?'+':'')+(rendIni*100).toFixed(0)+'% desde el inicio</div>'+
    '<div class="ph-sp"></div><div class="ph-minis">'+
      '<div class="ph-mini"><div class="l">Efectivo</div><div class="v">'+fmt(t.ef)+'</div><div class="p">'+Math.round((1-pctInv)*100)+'%</div></div>'+
      '<div class="ph-mini"><div class="l">Invertido</div><div class="v">'+fmt(t.inv)+'</div><div class="p">'+Math.round(pctInv*100)+'%</div></div>'+
      '<div class="ph-mini"><div class="l">vs anterior</div><div class="v">'+(rendPrev>=0?'+':'')+(rendPrev*100).toFixed(1)+'%</div><div class="p">último registro</div></div>'+
      _liqMini+
    '</div>';
  const pInv=Math.round(pctInv*100), pEf=100-pInv, oInv=Math.round(obj*100);
  if(repEl)repEl.innerHTML='<div class="pr-l">Reparto efectivo / invertido</div>'+
    '<div class="pr-bar"><i style="width:'+pEf+'%;background:var(--brand)"></i><i style="width:'+pInv+'%;background:var(--green,#16a34a)"></i></div>'+
    '<div class="pr-leg"><span><span class="pr-dot" style="background:var(--brand)"></span>Efectivo '+pEf+'%</span><span><span class="pr-dot" style="background:var(--green,#16a34a)"></span>Invertido '+pInv+'%</span><span>| objetivo invertido <input type="number" id="patObj" min="0" max="100" value="'+oInv+'">%</span></div>';
  drawPatChart(snaps);
  if($('#patEvol'))$('#patEvol').textContent=snaps.length+' registros · desde '+ddmmyyyy(first.fecha)+' ('+fmt(tf.total)+') hasta '+ddmmyyyy(last.fecha)+' ('+fmt(t.total)+')';
  renderPatCuentas(); renderPatForm(); renderPatList();
}

function drawPatChart(snaps){
  const cv=$('#patChart'); if(!cv) return;
  const ctx=cv.getContext('2d');
  const W=cv.width=cv.clientWidth||700, H=cv.height=220;
  ctx.clearRect(0,0,W,H);
  const pad={l:8,r:8,t:26,b:18};
  const n=snaps.length; if(!n) return;
  const tot=snaps.map(s=>snapTot(s).total);
  const ef=snaps.map(s=>snapTot(s).ef);
  const inv=snaps.map(s=>snapTot(s).inv);
  const max=Math.max(...tot,1), min=Math.min(...tot,...ef,...inv,0);
  const X=i=> pad.l + (W-pad.l-pad.r)*(n<=1?0.5:i/(n-1));
  const Y=v=> pad.t + (H-pad.t-pad.b)*(1-(v-min)/((max-min)||1));
  // area bajo el patrimonio total
  ctx.beginPath(); ctx.moveTo(X(0),Y(tot[0]));
  for(let i=1;i<n;i++) ctx.lineTo(X(i),Y(tot[i]));
  ctx.lineTo(X(n-1),H-pad.b); ctx.lineTo(X(0),H-pad.b); ctx.closePath();
  ctx.fillStyle='rgba(37,99,235,.10)'; ctx.fill();
  function line(arr,color,w){ ctx.beginPath(); ctx.moveTo(X(0),Y(arr[0])); for(let i=1;i<n;i++) ctx.lineTo(X(i),Y(arr[i])); ctx.strokeStyle=color; ctx.lineWidth=w; ctx.stroke(); }
  line(inv,'#f59e0b',2);        // invertido en acciones
  line(ef,'#16a34a',2);         // efectivo
  line(tot,'#2563eb',2.5);      // patrimonio total
  // etiquetas de anos
  ctx.fillStyle='#6b7280'; ctx.font='10px sans-serif'; ctx.textAlign='center';
  const seen={};
  snaps.forEach((s,i)=>{ const yr=(s.fecha||'').slice(0,4); if(yr&&!seen[yr]){seen[yr]=1; ctx.fillText(yr, X(i), H-5);} });
  // leyenda
  ctx.textAlign='left'; ctx.font='10px sans-serif';
  const leg=[['Patrimonio','#2563eb'],['Efectivo','#16a34a'],['Invertido acciones','#f59e0b']]; let lx=pad.l+2;
  leg.forEach(function(g){ ctx.fillStyle=g[1]; ctx.fillRect(lx,6,9,9); ctx.fillStyle='#374151'; ctx.fillText(g[0],lx+12,14); lx+=12+ctx.measureText(g[0]).width+16; });
}

function renderPatForm(){
  const el=$('#patFormFields'); if(!el) return;
  const today=new Date()._isoL();
  let html='<div class="pat-fld"><label>Fecha</label><input type="date" id="patFecha" value="'+today+'"></div>';
  /* [25-ago-2026] Las cuentas ARCHIVADAS (c.baja) no piden importe en las fotos nuevas: ya no se usan,
     pero su histórico sigue intacto en DB.patrimonio. Archivar es la salida no destructiva de una
     cuenta con pasado; borrar solo tiene sentido en una cuenta creada por error. */
  (DB.cuentas||[]).filter(function(c){return !c.baja;}).forEach(function(c){
    html+='<div class="pat-fld acc"><div class="an">'+_infEsc(c.nombre)+'</div><div class="prow">'+
      '<div><label>Efectivo</label><input type="number" step="0.01" class="patEf" data-c="'+c.id+'" placeholder="0"></div>'+
      '<div><label>Invertido</label><input type="number" step="0.01" class="patInv" data-c="'+c.id+'" placeholder="0"></div></div></div>';
  });
  el.innerHTML=html;
}
function editSnapshot(id){
  var s=(DB.patrimonio||[]).find(function(x){return x.id===id;}); if(!s)return;
  var b=$('#blkPatReg'); if(b)b.classList.add('open');
  renderPatForm();
  if($('#patFecha'))$('#patFecha').value=s.fecha||'';
  var efs=$$('.patEf'), invs=$$('.patInv');
  (s.lineas||[]).forEach(function(l){ var ef=efs.find(function(i){return i.dataset.c===l.cuentaId;}); var iv=invs.find(function(i){return i.dataset.c===l.cuentaId;}); if(ef)ef.value=(num(l.ef)||''); if(iv)iv.value=(num(l.inv)||''); });
  var rc=$('#patRegCancel'); if(rc)rc.style.display='inline-block';
  if(b)b.scrollIntoView({behavior:'smooth',block:'start'});
}
function resetPatForm(){ renderPatForm(); var rc=$('#patRegCancel'); if(rc)rc.style.display='none'; }
// Celda de variación (desktop): % coloreado + € pequeño debajo
function _patVar(cur, base, hasBase){
  if(!hasBase) return '<td class="pv"><span class="pv-mut">—</span></td>';
  var d=cur-base; var pct=base>0?(d/base*100):null;
  var cls=d>0.5?'up':(d<-0.5?'dn':'eq'); var arr=d>0.5?'▲':(d<-0.5?'▼':'·');
  var pTxt=(pct==null)?arr:(arr+' '+(d>=0?'+':'')+pct.toFixed(1)+'%');
  return '<td class="pv '+cls+'"><span class="pv-p">'+pTxt+'</span><span class="pv-e">'+(d>=0?'+':'')+fmt(d)+'</span></td>';
}
// Variación (móvil): texto inline
function _patVarM(cur, base, hasBase){
  if(!hasBase) return '<span class="eq">—</span>';
  var d=cur-base; var pct=base>0?(d/base*100):null;
  var cls=d>0.5?'up':(d<-0.5?'dn':'eq'); var arr=d>0.5?'▲':(d<-0.5?'▼':'·');
  return '<span class="'+cls+'">'+arr+' '+(d>=0?'+':'')+(pct==null?fmt(d):(pct.toFixed(1)+'%'))+'</span>';
}
function renderPatList(){
  const asc=patSnaps().slice();                 // orden cronológico ascendente
  const cnt=$('#patCount'); if(cnt)cnt.textContent=asc.length+' registros';
  const listEl=$('#patList'); if(!listEl)return;
  if(!asc.length){ listEl.innerHTML='<div class="empty" style="padding:22px;text-align:center;color:#94a3b8">Sin registros.</div>'; return; }
  const cById=function(id){return (DB.cuentas||[]).find(function(c){return c.id===id;});};
  const tFirst=snapTot(asc[0]);
  const head='<thead><tr>'+
    '<th class="l">Fecha</th>'+
    '<th class="grp">Efectivo</th><th>vs ant.</th><th>vs inicio</th>'+
    '<th class="grp">Invertido</th><th>vs ant.</th><th>vs inicio</th>'+
    '<th class="grp">Total</th><th>vs ant.</th><th>vs inicio</th>'+
    '<th class="grp">% Inv.</th></tr></thead>';
  let rows='', cards='';
  for(let i=asc.length-1;i>=0;i--){
    const s=asc[i]; const t=snapTot(s); const pInv=t.total?Math.round(t.inv/t.total*100):0;
    const prev=i>0?asc[i-1]:null; const tPrev=prev?snapTot(prev):null; const isFirst=(i===0);
    const brk=(s.lineas||[]).map(function(l){ var c=cById(l.cuentaId); return '<tr><td>'+(c?_infEsc(c.nombre):'—')+'</td><td class="num">'+fmt(num(l.ef))+'</td><td class="num">'+fmt(num(l.inv))+'</td><td class="num">'+fmt(num(l.ef)+num(l.inv))+'</td></tr>'; }).join('');
    const acts='<div class="pat-acts"><button class="btn ghost sm" data-editsnap="'+s.id+'">✎ Editar</button><button class="btn danger sm" data-delsnap="'+s.id+'">🗑 Eliminar</button></div>';
    // ---- fila de tabla (desktop) ----
    rows+='<tr class="pr-row" data-patrow>'+
      '<td class="l"><span class="pr-arw">▶</span>'+ddmmyyyy(s.fecha)+'</td>'+
      '<td class="v grp">'+fmt(t.ef)+'</td>'+_patVar(t.ef, tPrev?tPrev.ef:0, !!tPrev)+_patVar(t.ef, tFirst.ef, !isFirst)+
      '<td class="v grp">'+fmt(t.inv)+'</td>'+_patVar(t.inv, tPrev?tPrev.inv:0, !!tPrev)+_patVar(t.inv, tFirst.inv, !isFirst)+
      '<td class="v grp tot">'+fmt(t.total)+'</td>'+_patVar(t.total, tPrev?tPrev.total:0, !!tPrev)+_patVar(t.total, tFirst.total, !isFirst)+
      '<td class="grp pinv">'+pInv+'%</td>'+
      '</tr>'+
      '<tr class="pr-detail"><td colspan="11"><div class="pr-detwrap"><table class="pat-brk"><thead><tr><th>Cuenta</th><th class="num">Efectivo</th><th class="num">Invertido</th><th class="num">Total</th></tr></thead><tbody>'+brk+'</tbody></table>'+acts+'</div></td></tr>';
    // ---- tarjeta (móvil) ----
    const cell=(lbl,val,cur,base)=>'<div class="prm-cell"><div class="prm-cl"><span class="l">'+lbl+'</span><span class="v">'+fmt(val)+'</span></div><div class="d"><span class="k">ant.</span> '+_patVarM(cur, tPrev?base.p:0, !!tPrev)+' <span class="k">· inicio</span> '+_patVarM(cur, base.f, !isFirst)+'</div></div>';
    cards+='<div class="prm-card" data-prm><div class="prm-h"><span class="prm-f">▶ '+ddmmyyyy(s.fecha)+'</span><span class="prm-t">'+fmt(t.total)+'</span><span class="prm-pinv">'+pInv+'% inv.</span></div>'+
      '<div class="prm-grid">'+
        cell('Efectivo', t.ef, t.ef, {p:tPrev?tPrev.ef:0, f:tFirst.ef})+
        cell('Invertido', t.inv, t.inv, {p:tPrev?tPrev.inv:0, f:tFirst.inv})+
        cell('Total', t.total, t.total, {p:tPrev?tPrev.total:0, f:tFirst.total})+
      '</div>'+
      '<div class="prm-det"><table class="pat-brk"><thead><tr><th>Cuenta</th><th class="num">Efect.</th><th class="num">Invert.</th><th class="num">Total</th></tr></thead><tbody>'+brk+'</tbody></table>'+acts+'</div>'+
      '</div>';
  }
  listEl.innerHTML='<div class="pat-reg-wrap"><table class="pat-reg">'+head+'<tbody>'+rows+'</tbody></table></div><div class="pat-reg-mob">'+cards+'</div>';
}
function addSnapshot(){
  const fE=$('#patFecha'); const fecha=fE?fE.value:''; if(!fecha){alert('Pon una fecha');return;}
  const efs=$$('.patEf'), invs=$$('.patInv');
  /* Solo las cuentas activas: a una archivada no se le escribe una línea a 0, que se leería como
     «esa cuenta cayó a cero» en vez de «esa cuenta ya no se sigue». */
  const lineas=DB.cuentas.filter(c=>!c.baja).map(c=>{
    const ef=num((efs.find(i=>i.dataset.c===c.id)||{}).value);
    const inv=num((invs.find(i=>i.dataset.c===c.id)||{}).value);
    return {cuentaId:c.id, ef, inv};
  });
  DB.patrimonio=DB.patrimonio||[];
  const ex=DB.patrimonio.find(s=>s.fecha===fecha);
  if(ex){ if(!confirm('Ya hay un registro en esa fecha. ¿Reemplazarlo?'))return; ex.lineas=lineas; }
  else DB.patrimonio.push({id:uid(),fecha,lineas});
  renderPat(); scheduleSave();
}
function importPatrimonio(file){ if(typeof pushSnapshot==='function')pushSnapshot('antes de importar patrimonio');
  file.text().then(txt=>{
    let data; try{ data=JSON.parse(txt); }catch(e){ alert('JSON no válido'); return; }
    const arr=Array.isArray(data)?data:(data.patrimonio||[]);
    if(!arr.length){ alert('El archivo no contiene registros de patrimonio'); return; }
    const byName={}; DB.cuentas.forEach(c=>byName[c.nombre.toLowerCase()]=c.id);
    function cid(nombre){ const k=(nombre||'').toLowerCase(); if(byName[k])return byName[k]; const id=uid(); DB.cuentas.push({id,nombre:nombre||'Cuenta',tipo:'otro',naturaleza:'efectivo',saldoInicial:0}); byName[k]=id; return id; }
    DB.patrimonio = arr.map(s=>({ id:uid(), fecha:s.fecha, lineas:(s.lineas||[]).map(l=> l.cuentaId? {cuentaId:l.cuentaId,ef:num(l.ef),inv:num(l.inv)} : {cuentaId:cid(l.cuenta),ef:num(l.ef),inv:num(l.inv)}) }));
    renderPat(); saveNow(); alert('Importados '+DB.patrimonio.length+' registros de patrimonio.');
  });
}

function renderPatCuentas(){
  const el=$('#patCuentas'); if(!el) return;
  if(!(DB.cuentas||[]).length){ el.innerHTML='<span class="muted">No hay cuentas todavía.</span>'; return; }
  const act=DB.cuentas.filter(function(c){return !c.baja;}), arc=DB.cuentas.filter(function(c){return !!c.baja;});
  let h=act.map(function(c){ return '<span class="pat-ctag">'+_infEsc(c.nombre)+'<button data-delcuenta="'+c.id+'" title="Archivar o borrar esta cuenta">✕</button></span>'; }).join('');
  if(arc.length) h+='<span class="muted" style="font-size:11.5px;margin:0 4px 0 8px;align-self:center">archivadas:</span>'
    +arc.map(function(c){ return '<span class="pat-ctag" style="background:#f1f5f9;color:#64748b" title="Archivada: no pide importe en las fotos nuevas, pero conserva su histórico">'
      +_infEsc(c.nombre)+'<button data-reactcuenta="'+c.id+'" title="Volver a usar esta cuenta" style="color:#2563eb;font-weight:800">↻</button></span>'; }).join('');
  el.innerHTML=h;
}
function addCuenta(){
  const n=prompt('Nombre de la nueva cuenta (p. ej. Bankinter):'); if(n===null) return;
  const nombre=n.trim(); if(!nombre) return;
  const dup=DB.cuentas.find(c=>c.nombre.toLowerCase()===nombre.toLowerCase());
  if(dup){
    if(dup.baja){ if(confirm('«'+dup.nombre+'» ya existe, archivada.\n\n¿Volver a usarla? Recupera su histórico y vuelve a pedirte importe en las fotos nuevas.')){ reactivarCuenta(dup.id); } return; }
    alert('Ya existe una cuenta con ese nombre.'); return;
  }
  DB.cuentas.push({id:uid(),nombre,tipo:'banco',naturaleza:'efectivo',saldoInicial:0});
  renderPat(); scheduleSave();
}
/* ===== BAJA DE UNA CUENTA (25-ago-2026) =====
   Antes, la ✕ hacía dos cosas en un clic y solo avisaba de una: quitaba la cuenta de DB.cuentas Y
   arrancaba su línea de TODOS los registros de DB.patrimonio. Con 84 fotos desde 2019, borrar la
   cuenta del bróker reescribía siete años de patrimonio hacia abajo — sin decir cuántos registros
   tocaba y sin ninguna vuelta atrás (no pasaba por undoableDelete).
   Ahora: ARCHIVAR es la salida por defecto de una cuenta con histórico (deja de pedir importe en las
   fotos nuevas, el pasado queda intacto) y BORRAR es la opción secundaria, con las cifras delante y
   con deshacer desde la Papelera. */
function _patCuentaUso(id){
  let regs=0, prim='', ult='', ultImp=0;
  patSnaps().forEach(function(s){
    const l=(s.lineas||[]).find(function(x){return x.cuentaId===id;});
    if(!l)return;
    const v=num(l.ef)+num(l.inv);
    regs++; if(!prim)prim=s.fecha; ult=s.fecha; ultImp=v;
  });
  return {regs:regs, prim:prim, ult:ult, ultImp:ultImp};
}
function reactivarCuenta(id){
  const c=(DB.cuentas||[]).find(function(x){return x.id===id;}); if(!c)return;
  delete c.baja; renderPat(); if(typeof saveNow==='function')saveNow();
  if(typeof showToast==='function')showToast('↻ «'+c.nombre+'» vuelve a estar activa');
}
function _patCtaClose(){ const o=document.getElementById('patCtaWrap'); if(o)o.remove(); }
function delCuenta(id){
  const c=(DB.cuentas||[]).find(function(x){return x.id===id;}); if(!c) return;
  const U=_patCuentaUso(id);
  const totUlt=(function(){ const sn=patSnaps(); return sn.length?snapTot(sn[sn.length-1]).total:0; })();
  _patCtaClose();
  const o=document.createElement('div'); o.id='patCtaWrap';
  o.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px';
  const cifras=U.regs
    ? '<div style="background:#f8fafc;border:1px solid #eef2f7;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.8">'
        +'<div>Aparece en <b>'+U.regs+' registro'+(U.regs===1?'':'s')+'</b> de patrimonio, del <b>'+ddmmyyyy(U.prim)+'</b> al <b>'+ddmmyyyy(U.ult)+'</b>.</div>'
        +'<div>En el último figuraban <b>'+fmt(U.ultImp)+'</b>'
        +(totUlt>0?(' — el patrimonio de esa fecha pasaría de '+fmt(totUlt)+' a <b>'+fmt(totUlt-U.ultImp)+'</b>'):'')+'.</div></div>'
    : '<div style="font-size:12.5px;color:#64748b;line-height:1.7">No tiene ningún importe registrado: no hay histórico que perder.</div>';
  const btnArch=U.regs
    ? '<button class="btn sm" data-patarch="1" style="width:100%;padding:9px">📥 Archivar — conserva el histórico</button>'
      +'<div style="font-size:11px;color:#94a3b8;margin:5px 0 12px;line-height:1.5">Deja de pedirte importe en las fotos nuevas y sale en gris bajo «archivadas», con un ↻ para volver a usarla. Los '+U.regs+' registros antiguos siguen contando.</div>'
    : '';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:min(470px,100%);box-shadow:0 20px 60px rgba(0,0,0,.32);overflow:hidden">'
    +'<div style="padding:13px 16px;border-bottom:1px solid #eef2f7;display:flex;justify-content:space-between;align-items:center">'
      +'<b style="font-size:15px">Quitar la cuenta «'+_infEsc(c.nombre)+'»</b>'
      +'<span data-patx="1" style="cursor:pointer;color:#94a3b8;font-size:19px;line-height:1">✕</span></div>'
    +'<div style="padding:14px 16px">'+cifras+'<div style="height:12px"></div>'+btnArch
    +'<button class="btn ghost sm" data-patdel="1" style="width:100%;padding:9px;color:#b91c1c;border-color:#fecaca">🗑️ Borrar la cuenta'
      +(U.regs?(' y sus '+U.regs+' línea'+(U.regs===1?'':'s')+' del histórico'):'')+'</button>'
    +'<div style="font-size:11px;color:#94a3b8;margin-top:5px;line-height:1.5">'
      +(U.regs?'Reescribe el patrimonio de esas fechas. Podrás deshacerlo desde el aviso o la Papelera.':'Podrás deshacerlo desde el aviso o la Papelera.')+'</div></div>'
    +'<div style="padding:12px 16px;text-align:right;border-top:1px solid #eef2f7"><button class="btn ghost sm" data-patx="1">Cancelar</button></div></div>';
  o.addEventListener('click',function(e){
    if(e.target===o||e.target.closest('[data-patx]')){ _patCtaClose(); return; }
    if(e.target.closest('[data-patarch]')){ _patCtaClose(); _patArchivarCuenta(id); return; }
    if(e.target.closest('[data-patdel]')){ _patCtaClose(); _patBorrarCuenta(id); return; }
  });
  o.addEventListener('keydown',function(e){ if(e.key==='Escape')_patCtaClose(); });
  document.body.appendChild(o);
}
function _patArchivarCuenta(id){
  const c=(DB.cuentas||[]).find(function(x){return x.id===id;}); if(!c)return;
  c.baja=true; renderPat(); if(typeof saveNow==='function')saveNow();
  if(typeof showToast==='function')showToast('📥 «'+c.nombre+'» archivada — histórico intacto','Deshacer',function(){ reactivarCuenta(id); });
}
function _patBorrarCuenta(id){
  const c=(DB.cuentas||[]).find(function(x){return x.id===id;}); if(!c)return;
  const U=_patCuentaUso(id);
  /* El payload guarda la posición exacta: qué línea vivía en qué registro de patrimonio. */
  const lineas=[];
  (DB.patrimonio||[]).forEach(function(s){
    (s.lineas||[]).forEach(function(l){ if(l.cuentaId===id) lineas.push({snap:s.id, fecha:s.fecha, linea:Object.assign({},l)}); });
  });
  const idx=(DB.cuentas||[]).findIndex(function(x){return x.id===id;});
  const quitar=function(){
    DB.cuentas=(DB.cuentas||[]).filter(function(x){return x.id!==id;});
    (DB.patrimonio||[]).forEach(function(s){ s.lineas=(s.lineas||[]).filter(function(l){return l.cuentaId!==id;}); });
    if(typeof saveNow==='function')saveNow();
  };
  const label=c.nombre+(U.regs?(' — cuenta y '+U.regs+' línea'+(U.regs===1?'':'s')+' de patrimonio'):' — cuenta');
  if(typeof undoableDelete==='function')
    undoableDelete('cuenta', label, {cuenta:Object.assign({},c), idx:idx, lineas:lineas}, quitar, ['renderPat']);
  else { quitar(); renderPat(); }
}
/* ============ Proyección (modelo KH&Claude) ============ */
function proyDefaults(){
  if(!DB.config)DB.config={};
  const p=DB.config.proyeccion;
  if(p && p.modeloEvo2){ if(!p.aportaciones)p.aportaciones={}; if(!p.ingresosExtra)p.ingresosExtra={}; if(!p.gastos)p.gastos={}; if(!p.eventos)p.eventos=[]; if(p.anioTrasJub==null)p.anioTrasJub=2039; return; }
  const yr=new Date().getFullYear();
  const inv=DB.inversiones||[];
  let cartera=0,coste=0,divB=0;
  inv.forEach(x=>{cartera+=num(x.acciones)*num(x.precioActual); coste+=num(x.acciones)*num(x.precioCompra); divB+=num(x.acciones)*num(x.divAccion);});
  const snaps=patSnaps(); const last=snaps.length?snapTot(snaps[snaps.length-1]):{ef:0,inv:0};
  if(!cartera) cartera=last.inv||354620;
  if(!coste) coste=169916;
  if(!divB) divB=14151;
  const byName={}; DB.categorias.forEach(c=>byName[c.nombre]=c);
  const mes=(n)=>{const c=byName[n]; if(!c)return 0; const pp=presFor(c.id,yr); return pp?mensual(pp):0;};
  const _titN=(typeof perfilTitulares==='function'&&perfilTitulares().length)?perfilTitulares():['Carlos','Susana']; const nominaMes=_titN.reduce(function(a,n){return a+mes('Nómina '+n);},0)+mes('Pagas Extra');
  let gastosAnu=0; DB.presupuesto.filter(x=>pAnio(x)===yr).forEach(x=>{const c=DB.categorias.find(cc=>cc.id===x.categoriaId); if(c&&c.tipo==='gasto')gastosAnu+=anual(x);});
  /* [10-sep-2026] El sembrado tambien arranca del cierre del 31-dic anterior, no de hoy: si
     no, un instalador nuevo nace con el mismo doble conteo que hubo que arreglar. Lo que no
     se pueda calcular conserva el valor de esta siembra. */
  let _h=null; try{ _h=proyHipotesisHoy(); }catch(e){}
  if(_h){ ['efectivo','invertidoCoste','carteraInicial','dividendoBruto'].forEach(function(k){
    if(num(_h[k])>0){ if(k==='efectivo')last.ef=num(_h.efectivo); if(k==='invertidoCoste')coste=num(_h.invertidoCoste);
                      if(k==='carteraInicial')cartera=num(_h.carteraInicial); if(k==='dividendoBruto')divB=num(_h.dividendoBruto); } }); }
  DB.config.proyeccion={ modeloEvo2:true, anioBase:yr, edadActual:55, edadFin:90, edadFinAportar:70,
    efectivo:Math.round(last.ef)||9000, invertidoCoste:Math.round(coste), carteraInicial:Math.round(cartera),
    dividendoBruto:Math.round(divB), nominaMes:Math.round(nominaMes)||5675, gastoMes:Math.round(gastosAnu/12)||3450,
    crecCartera:0.04, crecDividendo:0.025, rpdNuevas:0.05, inflacionNomina:0.025, crecAhorro:0.01, anioTrasJub:2039,
    aportacionDefault:25000, aportaciones:{}, ingresosExtra:{}, gastos:{}, eventos:[] };
  scheduleSave();
}
/* [A8 · 26-jul-2026] La hipótesis de la Proyección se sembraba UNA sola vez (proyDefaults sale
   por la primera línea si ya existe) y nunca volvía a mirar la realidad. Como computeProy().aInversion
   es la fuente del presupuesto anual del Plan, el plan de compras podía estar colgando de una foto
   del hogar de hace meses. Estas dos funciones permiten refrescarla a mano y detectar que está vieja. */
/* [10-sep-2026] LA HIPOTESIS ES LA FOTO DEL 31-DIC DEL AÑO ANTERIOR, NO LA DE HOY.
   Lo destapo Carlos: «Invertido» decia 204.789 € y el coste de sus posiciones 179.724,89 €.
   La cifra de partida se rellenaba con la situacion de HOY, pero el modelo la trata como el
   punto de arranque del año base y despues le suma TODAS las operaciones de ese año desde el
   1 de enero (`computeProy` y `proyRealAgg`). Resultado: todo lo comprado en el año base
   antes de pulsar «Refrescar» se contaba DOS VECES -- dentro de la foto y otra vez encima.
   Y no se quedaba ahi: el presupuesto anual del Plan cuelga de esta hipotesis, asi que un
   punto de partida inflado ensuciaba tambien el plan de compras.
   La propia pantalla ya decia lo que hacia falta: el campo de al lado se llama «Cartera
   teorica inicial = cierre 31-dic año prev.». Ahora las cuatro cifras de stock -efectivo,
   coste, cartera y dividendo- se calculan a esa fecha. Los flujos (nomina, gasto) siguen
   siendo los del año en curso, que es lo correcto: el modelo los aplica ENCIMA del stock. */
function proyHipotesisHoy(){
  const yr=new Date().getFullYear();
  const yBase=yr-1;                     /* el cierre del que arranca el modelo */
  const cut=Date.UTC(yBase,11,31);
  /* Acciones que tenias el 31-dic del año anterior */
  const sh={};
  try{ (typeof _allOps==='function'?_allOps():[]).forEach(function(o){
    if(!o||!o.fecha) return;
    const om=Date.parse(o.fecha+'T00:00:00'); if(isNaN(om)||om>cut) return;
    const t=(o.ticker||'').toUpperCase(); if(!t) return;
    sh[t]=(sh[t]||0)+((o.tipo==='venta')?-1:1)*num(o.acciones);
  }); }catch(e){}
  /* [10-sep-2026] EL DIVIDENDO ES LA EXCEPCION, Y VA CON LA CARTERA DE HOY.
     Lo corrigio Carlos el mismo dia: «el dividendo de 2026 no es el de la cartera de
     diciembre, es eso y lo cobrado de lo comprado este año». Y tiene razon, porque las
     cuatro cifras no son la misma clase de dato:
       · efectivo, coste y cartera son FOTOS de un instante -- el modelo arranca de ellas y
         le suma encima las operaciones del año, asi que tienen que ser del 31-dic;
       · el dividendo es un FLUJO del año base, y el modelo NO le suma nada durante ese año
         (`Div` solo crece a partir del segundo: `Div=Div*gD+prevS*rpdN`, dentro de `i>0`).
     Con la cartera de diciembre se quedaria corto justo en lo comprado este año, y ese
     hueco no lo taparia nadie mas abajo. Asi que sale de las posiciones VIVAS, como antes.
     Sigue siendo una aproximacion -- cobra el año entero de lo comprado a mitad de año, y
     no cuenta lo que cobro de lo vendido -- pero es la convencion que ya usaba la app. */
  let divB=0;
  try{ (typeof invPositions==='function'?invPositions():[]).forEach(function(p){
    if(!(p.acciones>0.0001))return;
    const t=(p.ticker||'').toUpperCase();
    let d=(typeof dpaAnual==='function')?dpaAnual(t,yr):null;
    if(d==null) d=num(((DB.valores||{})[t]||{}).divAccion);
    divB+=num(p.acciones)*num(d);
  }); }catch(e){}
  let cartera=0, coste=0;
  try{ cartera=(typeof carteraAtClose==='function')?num(carteraAtClose(yBase)):0; }catch(e){}
  try{ coste  =(typeof costeAtClose==='function')  ?num(costeAtClose(yBase))  :0; }catch(e){}
  /* Si los cierres del repo aun no han llegado, `carteraAtClose` da 0. No se inventa nada:
     sale 0 y quien refresca conserva el valor anterior y lo dice. */
  const snaps=(typeof patSnaps==='function')?patSnaps():[];
  const last=snaps.length?snapTot(snaps[snaps.length-1]):{ef:0,inv:0};
  const byName={}; (DB.categorias||[]).forEach(c=>byName[c.nombre]=c);
  const mes=n=>{ const c=byName[n]; if(!c)return 0; const pp=presFor(c.id,yr); return pp?mensual(pp):0; };
  const tit=(typeof perfilTitulares==='function'&&perfilTitulares().length)?perfilTitulares():['Carlos','Susana'];
  const nominaMes=tit.reduce((a,n)=>a+mes('Nómina '+n),0)+mes('Pagas Extra');
  let gastosAnu=0; (DB.presupuesto||[]).filter(x=>pAnio(x)===yr).forEach(x=>{ const c=(DB.categorias||[]).find(cc=>cc.id===x.categoriaId); if(c&&c.tipo==='gasto')gastosAnu+=anual(x); });
  /* Efectivo a esa misma fecha. `efectivoRealAt` ya arrastra las compras posteriores a la
     ultima foto de Patrimonio (arreglo del 09-sep), asi que da el saldo del 31-dic. */
  let _ef=null;
  try{ _ef=(typeof efectivoRealAt==='function')?efectivoRealAt(yBase):null; }catch(e){}
  const efectivo=(_ef!=null)?num(_ef):num(last.ef);
  return { anioBase:yr, efectivo:Math.round(efectivo), invertidoCoste:Math.round(coste),
           carteraInicial:Math.round(cartera), dividendoBruto:Math.round(divB),
           nominaMes:Math.round(nominaMes), gastoMes:Math.round(gastosAnu/12) };
}
/* ¿Está la hipótesis desfasada? Devuelve null si está al día, o el motivo. */
function proyHipotesisVieja(){
  const c=(DB.config&&DB.config.proyeccion)||null; if(!c||!c.modeloEvo2) return null;
  const yr=new Date().getFullYear();
  if(num(c.anioBase)>0 && num(c.anioBase)<yr) return {tipo:'anio', txt:'la hipótesis es del año '+num(c.anioBase)};
  /* [10-sep-2026] ANTES SE COMPARABA CONTRA LA CARTERA VIVA, y con la hipotesis puesta ya
     en el cierre del 31-dic anterior eso saltaria SIEMPRE: en un año bueno la cartera de hoy
     se separa mas de un 10% de la de diciembre sin que nada este mal. Un aviso que salta
     siempre no es un aviso: es ruido que enseña a ignorar los avisos de verdad.
     Lo que hay que comparar es contra el cierre de esa MISMA fecha. */
  /* 25-nov-2026: solo se compara si están TODAS las cotizaciones de ese 31-dic. Mientras se van bajando, carteraAtClose
     suma solo las que han llegado y salía un aviso falso («548 % de diferencia») que desaparecía al rato. */
  const _faltaPx=(function(){ try{ if(typeof _allOps!=='function'||typeof priceRepoAt!=='function') return true; var cut=Date.UTC(yr-1,11,31), sh={};
    _allOps().forEach(function(o){ if(!o.fecha)return; var om=Date.parse(o.fecha+'T00:00:00'); if(isNaN(om)||om>cut)return; var t=(o.ticker||'').toUpperCase(); sh[t]=(sh[t]||0)+(o.tipo==='venta'?-1:1)*num(o.acciones); });
    return Object.keys(sh).some(function(t){ return sh[t]>0.0001 && !(priceRepoAt(t,cut)>0); }); }catch(e){ return true; } })();
  if(_faltaPx) return null;
  const cierreBase=(typeof carteraAtClose==='function')?num(carteraAtClose(yr-1)):0;
  const base=num(c.carteraInicial);
  if(cierreBase>0 && base>0){ const d=Math.abs(cierreBase-base)/cierreBase;
    if(d>0.10) return {tipo:'cartera', txt:'la hipótesis no cuadra con tu cierre del 31-dic ('+Math.round(d*100)+'% de diferencia)'}; }
  return null;
}
/* Refresca la hipótesis mostrando antes qué cambia exactamente. */
function proyRefrescarHipotesis(){
  const c=(DB.config&&DB.config.proyeccion)||null;
  if(!c||!c.modeloEvo2){ alert('Aún no hay hipótesis que refrescar.'); return; }
  /* [31-dic-2026] si ha cambiado el año, refrescar ES cerrar el año: así nunca se pierden la fila del año que acaba ni
     el plan original (si falta la foto del 31-dic, el cierre lo dice y no toca nada). */
  if(Math.round(num(c.anioBase))>0 && Math.round(num(c.anioBase))<new Date().getFullYear() && typeof proyCerrarAnio==='function'){ proyCerrarAnio(); return; }
  const h=proyHipotesisHoy();
  /* [31-dic-2026 · cambio de año] al avanzar el año base, la edad avanza lo mismo (antes se quedaba en 55 y la
     jubilación se iba un año más tarde: 2041 → 2042). */
  const _dA=Math.round(num(h.anioBase)-num(c.anioBase)); h.edadActual=num(c.edadActual)+(_dA>0?_dA:0);
  const ETIQ={anioBase:'Año base',edadActual:'Edad',efectivo:'Efectivo a 31-dic año prev.',invertidoCoste:'Invertido / coste a 31-dic año prev.',
              carteraInicial:'Cartera a 31-dic año prev.',dividendoBruto:'Dividendo bruto/año',
              nominaMes:'Nómina hogar/mes',gastoMes:'Gasto mensual'};
  /* Si un dato no se puede calcular hoy (p. ej. no hay presupuesto del año en curso, y nómina o gasto
     saldrían 0), se conserva el valor anterior: refrescar nunca debe vaciar el modelo. */
  const OMITIDOS=[];
  /* [10-sep-2026] Se añaden `invertidoCoste` y `dividendoBruto`: desde que salen del cierre
     del 31-dic tambien pueden dar 0 si el historico del repo no ha llegado, y vaciar el
     punto de partida del modelo por una descarga lenta seria mucho peor que no refrescar. */
  ['nominaMes','gastoMes','efectivo','carteraInicial','invertidoCoste','dividendoBruto'].forEach(k=>{ if(!(num(h[k])>0) && num(c[k])>0){ h[k]=num(c[k]); OMITIDOS.push(ETIQ[k]); } });
  const _v=(k,x)=>(k==='anioBase')?String(Math.round(x)):((typeof fmt==='function')?fmt(x):String(x));
  const cambios=[]; Object.keys(ETIQ).forEach(k=>{ const a=Math.round(num(c[k])), b=Math.round(num(h[k]));
    if(a!==b) cambios.push(' · '+ETIQ[k]+': '+_v(k,a)+'  →  '+_v(k,b)); });
  if(!cambios.length){ alert('La hipótesis ya coincide con tus datos actuales: no hay nada que cambiar.'); return; }
  const _nota=OMITIDOS.length?('\n\nSe conservan sin tocar (hoy no hay dato para calcularlos): '+OMITIDOS.join(', ')+'.'):'';
  if(!confirm('Refrescar la Hipótesis Inicial con tu foto del 31-dic-'+(new Date().getFullYear()-1)+'.\n\n'
              +'El modelo arranca en ese cierre y le suma encima las operaciones del año, así que el punto de partida NO es tu situación de hoy.\n\nCambia '+cambios.length+' valor(es):\n'+cambios.join('\n')+_nota+
              '\n\nNo se tocan los porcentajes de crecimiento, las aportaciones ni los eventos.\n'+
              'La aportación anual a inversión NO se toca, así que tu plan de compras se queda igual.')) return;
  Object.keys(ETIQ).forEach(k=>{ c[k]=num(h[k]); });
  if(typeof _planRepartoInval==='function') _planRepartoInval();
  if(typeof saveNow==='function')saveNow(); else if(typeof scheduleSave==='function')scheduleSave();
  if(typeof renderProy==='function')renderProy();
  if(typeof renderAll==='function')renderAll();
  alert('Hipótesis actualizada con '+cambios.length+' cambio(s).');
}
/* ===== CIERRE DE AÑO (31-dic-2026 · pedido por Carlos, primer cambio de año de la app) =====
   Antes, al «Refrescar desde mis datos» el 1-ene, la fila del año que acababa y el plan original desaparecían: el modelo se
   re-anclaba en el año nuevo y no quedaba con qué comparar. Ahora el cambio de año es un CIERRE que pulsa Carlos:
     · guarda UNA VEZ el plan original completo (la serie de computeProy con la hipótesis de partida); no se pisa en los
       cierres siguientes → DB.config.proyeccion.planOriginal = {fecha, anioBase, serie:{año:{…}}};
     · guarda el año cerrado: su fila de Plan y su fila Real (con el «invertido» real a coste del 31-dic, costeAtClose)
       → DB.config.proyeccion.cerrados[año] = {cerrado, edad, plan:{…}, real:{…}};
     · y re-ancla la hipótesis en el 31-dic (lo de «Refrescar», con la edad sumando los años que avanza).
   El año cerrado sigue en «Detalle año a año», cerrado y sin casillas; y la tabla «Plan original frente a hoy» compara, a
   final de cada año (= 1 de enero del siguiente), efectivo, patrimonio y dividendo del plan original con lo de ahora.
   No se usa fotoInicial: congela la tabla y bloquea las aportaciones. Si falta la foto de Patrimonio del 31-dic, no se cierra. */
var _PROY_CAMPOS=['edad','efectivo','invertido','cartera','patrimonio','nominaMes','dividendoAnual','ingresosExtra','ahorroTotal','aInversion','aGasto','aEfectivo','disponibleMes'];
function _proyFilaCopia(r){ var o={}; _PROY_CAMPOS.forEach(function(k){ if(r&&r[k]!=null) o[k]=(k==='edad')?Math.round(num(r[k])):Math.round(num(r[k])*100)/100; }); return o; }
function proyFoto31dic(year){ return ((typeof patSnaps==='function')?patSnaps():[]).find(function(s){ return (s.fecha||'').slice(0,10)===year+'-12-31'; })||null; }
/* Qué haría el cierre, sin tocar nada. */
function proyCierrePreparar(){
  var c=(DB.config&&DB.config.proyeccion)||null; if(!c||!c.modeloEvo2) return {ok:false, motivo:'Aún no hay hipótesis que cerrar.'};
  var yr=new Date().getFullYear(), base=Math.round(num(c.anioBase));
  if(!(base>0)||base>=yr) return {ok:false, motivo:'La hipótesis ya está en '+base+': no hay ningún año que cerrar.'};
  var yC=yr-1;
  if(!proyFoto31dic(yC)) return {ok:false, falta:'foto', motivo:'Falta la foto de Patrimonio del 31-dic-'+yC+'. Hazla en Patrimonio (con el efectivo de ese día) y después podrás cerrar el año.'};
  var ser=computeProy(c), filas={}; ser.forEach(function(r){ filas[r.anio]=r; });
  var cerr=[];
  for(var y=base; y<=yC; y++){
    var R=(typeof proyRealAgg==='function')?proyRealAgg(y):null; if(!R) continue;
    var inv=(typeof costeAtClose==='function')?num(costeAtClose(y)):num(R.invertido);
    cerr.push({anio:y, edad:Math.round(num(c.edadActual)+(y-base)), plan:_proyFilaCopia(filas[y]||{}), planSig:_proyFilaCopia(filas[y+1]||{}),
      real:{efectivo:R.efectivo, invertido:Math.round(inv*100)/100, cartera:R.cartera, patrimonio:(R.cartera!=null?num(R.cartera)+num(R.efectivo):null),
            nomina:R.nomina, dividendo:R.dividendo, extra:R.extra, ahorro:R.ahorro, aInversion:R.aInversion, aEfectivo:R.aEfectivo, gastoMes:R.gastoMes}});
  }
  var h=proyHipotesisHoy();
  var ETIQ={anioBase:'Año base',edadActual:'Edad',efectivo:'Efectivo a 31-dic-'+yC,invertidoCoste:'Invertido / coste a 31-dic-'+yC,
            carteraInicial:'Cartera a 31-dic-'+yC,dividendoBruto:'Dividendo bruto/año',nominaMes:'Nómina hogar/mes',gastoMes:'Gasto mensual'};
  var OMIT=[]; ['nominaMes','gastoMes','efectivo','carteraInicial','invertidoCoste','dividendoBruto'].forEach(function(k){ if(!(num(h[k])>0) && num(c[k])>0){ h[k]=num(c[k]); OMIT.push(ETIQ[k]); } });
  h.edadActual=num(c.edadActual)+(Math.round(num(h.anioBase))-base);
  var cambios=[]; Object.keys(ETIQ).forEach(function(k){ var a=Math.round(num(c[k])), b=Math.round(num(h[k])); if(a!==b) cambios.push({k:k, txt:ETIQ[k], de:a, a:b}); });
  var orig={}; ser.forEach(function(r){ orig[r.anio]=_proyFilaCopia(r); });
  return {ok:true, yC:yC, yN:yr, base:base, cerrados:cerr, h:h, etiq:ETIQ, cambios:cambios, omitidos:OMIT, serieOrig:orig, yaHayOriginal:!!(c.planOriginal&&c.planOriginal.serie)};
}
function proyCerrarAnio(){
  var P=proyCierrePreparar(); if(!P.ok){ alert(P.motivo); return; }
  var c=DB.config.proyeccion, f=function(x,k){ return (k==='anioBase'||k==='edadActual')?String(x):((typeof fmt==='function')?fmt(x):String(x)); };
  var lin=P.cambios.map(function(x){ return ' · '+x.txt+': '+f(x.de,x.k)+'  →  '+f(x.a,x.k); });
  var msg='Cerrar '+P.yC+' y empezar '+P.yN+'.\n\n'
    +'1) '+P.cerrados.map(function(x){ return x.anio; }).join(', ')+' queda CERRADO en «Detalle año a año» (plan y real, sin casillas).\n'
    +'2) '+(P.yaHayOriginal?('El plan original del '+_proyFechaCorta(c.planOriginal.fecha)+' se conserva tal cual.'):'Se guarda el plan original de hoy (base '+P.base+') para compararlo con lo real todos los años.')+'\n'
    +'3) La hipótesis arranca en tu cierre del 31-dic-'+P.yC+':\n'+(lin.length?lin.join('\n'):' · (sin cambios)')
    +(P.omitidos.length?('\n\nSe conservan sin tocar (hoy no hay dato para calcularlos): '+P.omitidos.join(', ')+'.'):'')
    +'\n\nNo se tocan los porcentajes de crecimiento, las aportaciones ni los eventos.';
  if(!confirm(msg)) return;
  if(!P.yaHayOriginal) c.planOriginal={fecha:new Date()._isoL(), anioBase:P.base, serie:P.serieOrig};
  c.cerrados=c.cerrados||{};
  P.cerrados.forEach(function(x){ c.cerrados[String(x.anio)]={cerrado:new Date()._isoL(), edad:x.edad, plan:x.plan, planSig:x.planSig, real:x.real}; });
  Object.keys(P.etiq).forEach(function(k){ c[k]=num(P.h[k]); });
  if(typeof _planRepartoInval==='function') _planRepartoInval();
  if(typeof saveNow==='function')saveNow(); else if(typeof scheduleSave==='function')scheduleSave();
  if(typeof renderProy==='function')renderProy();
  if(typeof renderAll==='function')renderAll();
  if(typeof showToast==='function')showToast(P.yC+' cerrado: el modelo empieza en '+P.yN+'.');
}
/* Franja visible (y aviso dentro de la Hipótesis) cuando toca cerrar el año. */
function _proyCierreAvisoHTML(){
  var c=(DB.config&&DB.config.proyeccion)||null; if(!c||!c.modeloEvo2) return '';
  var yr=new Date().getFullYear(), base=Math.round(num(c.anioBase)); if(!(base>0)||base>=yr) return '';
  var yC=yr-1, foto=!!proyFoto31dic(yC);
  return '<div class="proy-cierre" style="background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:10px;padding:10px 12px;margin:0 0 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
    +'<span style="flex:1;min-width:220px">📅 <b>Cambio de año.</b> El modelo sigue empezando en '+base+'. '
    +(foto?('Cierra '+yC+' para que quede guardado (plan y real) y el modelo arranque en tu cierre del 31-dic.')
          :('<b>Falta la foto de Patrimonio del 31-dic-'+yC+'</b>: hazla en Patrimonio y podrás cerrar el año.'))+'</span>'
    +(foto?'<button class="btn sm" data-proycerrar="1" style="white-space:nowrap">Cerrar '+yC+' y empezar '+yr+'</button>':'')+'</div>';
}
/* [31-dic-2026 · Carlos: «quiero saber dentro de unos años cuánto me alejé cada año de mi previsión, comparando lo que pensaba
   que saldría al cierre de cada año y lo que salió de verdad»] Para cada año cerrado: lo previsto para su 31-dic (los saldos —efectivo,
   invertido, cartera, patrimonio— son la fila del AÑO SIGUIENTE del plan, que arranca en esa foto; lo cobrado y gastado en el año
   —nómina, dividendo, extra, ahorro, reparto, gasto/mes— es la fila del propio año), frente a lo real de ese cierre. Dos previsiones:
   la que había al empezar ese año (plan vigente) y la del plan original. */
var _PROY_DESV=[['efectivo','Efectivo',0],['invertido','Invertido (coste)',0],['cartera','Cartera',0],['patrimonio','Patrimonio',0],
  ['nomina','Nómina · pensión del año',0],['dividendo','Dividendo del año',0],['extra','Ingresos extra',0],['ahorro','Ahorro del año',0],
  ['aInversion','→ a inversión',0],['aEfectivo','→ a efectivo',0],['gastoMes','Gasto al mes',1]];
function _proyPrev(fy,fy1){ if(!fy&&!fy1) return null; fy=fy||{}; fy1=fy1||{};
  return {efectivo:fy1.efectivo, invertido:fy1.invertido, cartera:fy1.cartera, patrimonio:fy1.patrimonio,
          nomina:(fy.nominaMes!=null?num(fy.nominaMes)*12:null), dividendo:fy.dividendoAnual, extra:fy.ingresosExtra, ahorro:fy.ahorroTotal,
          aInversion:fy.aInversion, aEfectivo:fy.aEfectivo, gastoMes:fy.disponibleMes}; }
function _proyDesvHTML(c){
  var C=c.cerrados||{}, O=(c.planOriginal&&c.planOriginal.serie)?c.planOriginal:null;
  var ys=Object.keys(C).map(Number).filter(function(y){ return C[String(y)]&&C[String(y)].real; }).sort(function(a,b){ return b-a; });
  if(!ys.length) return '';
  var pf=function(v){ return (v==null||isNaN(v))?'·':Math.round(num(v)).toLocaleString('es-ES'); };
  var dcel=function(p,r,inv){ if(p==null||r==null) return '<td class="num soft">·</td><td class="num soft">·</td>';
    var d=Math.round(num(r))-Math.round(num(p)), bueno=inv?(d<=0):(d>=0), cl=d===0?'':(bueno?'preal-up':'preal-dn');
    var pc=(Math.abs(num(p))>=1)?((d/Math.abs(num(p)))*100):null;
    return '<td class="num '+cl+'">'+(d>0?'+':'')+pf(d)+'</td><td class="num '+cl+'">'+(pc==null?'·':((pc>0?'+':'')+pc.toFixed(1).replace('.',',')+' %'))+'</td>'; };
  /* resumen: una fila por año */
  var rs='';
  ys.forEach(function(y){ var z=C[String(y)], R=z.real, V=_proyPrev(z.plan,z.planSig), Og=O?_proyPrev(O.serie[y],O.serie[y+1]):null;
    rs+='<tr><td><b>'+y+'</b></td>'+['patrimonio','efectivo','cartera','dividendo','ahorro'].map(function(k){ return dcel(V&&V[k],R[k],false).split('</td>')[0]+'</td>'; }).join('')
      +(Og?dcel(Og.patrimonio,R.patrimonio,false).split('</td>')[0]+'</td>':'<td class="num soft">·</td>')+'</tr>'; });
  var html='<div class="proy-desv" style="margin-top:18px"><style>.proy-desv .preal-up{color:#15803d;background:#f0fdf4;font-weight:600}.proy-desv .preal-dn{color:#b91c1c;background:#fef2f2;font-weight:600}.proy-desv .soft{color:#94a3b8}.proy-desv .pof-w{overflow-x:auto;-webkit-overflow-scrolling:touch}.proy-desv table{border-collapse:collapse;font-size:12px;width:100%;min-width:560px}.proy-desv th,.proy-desv td{padding:4px 6px;border-bottom:1px solid #eef2f7;white-space:nowrap}.proy-desv details{margin-top:10px}.proy-desv summary{cursor:pointer;font-weight:700;font-size:13px}</style>'
    +'<div style="margin-bottom:6px"><b style="font-size:14px">📏 Cómo cerró cada año frente a lo previsto</b> <span class="muted" style="font-size:12px">lo que pensabas que tendrías el 31-dic frente a lo que salió de verdad · verde = mejor que lo previsto</span></div>'
    +'<div class="pof-w"><table><thead><tr><th>Año</th><th class="num">Patrimonio</th><th class="num">Efectivo</th><th class="num">Cartera</th><th class="num">Dividendo</th><th class="num">Ahorro</th><th class="num" title="Desviación del patrimonio frente al plan original">Patrimonio vs plan original</th></tr></thead><tbody>'+rs+'</tbody></table></div>'
    +'<div class="muted" style="font-size:11px;margin-top:2px">Diferencia en euros frente a lo previsto al empezar cada año (lo real menos lo previsto).</div>';
  /* detalle por año (el último, abierto) */
  ys.forEach(function(y,i){ var z=C[String(y)], R=z.real, V=_proyPrev(z.plan,z.planSig), Og=O?_proyPrev(O.serie[y],O.serie[y+1]):null;
    var dosPlanes=!!(Og && O && Math.round(num(O.anioBase))<y);
    var th='<tr><th>'+y+'</th><th class="num">Pensabas al empezar '+y+'</th><th class="num">Salió</th><th class="num">Diferencia</th><th class="num">%</th>'
      +(dosPlanes?'<th class="num">Plan original</th><th class="num">Dif. con el original</th><th class="num">%</th>':'')+'</tr>';
    var trs=_PROY_DESV.map(function(f){ var k=f[0], inv=!!f[2];
      return '<tr><td>'+f[1]+'</td><td class="num">'+pf(V&&V[k])+'</td><td class="num"><b>'+pf(R[k])+'</b></td>'+dcel(V&&V[k],R[k],inv)
        +(dosPlanes?('<td class="num">'+pf(Og[k])+'</td>'+dcel(Og[k],R[k],inv)):'')+'</tr>'; }).join('');
    html+='<details'+(i===0?' open':'')+'><summary>'+y+' · '+(z.edad!=null?z.edad+' años · ':'')+'cerrado el '+_proyFechaCorta(z.cerrado)+'</summary>'
      +'<div class="pof-w" style="margin-top:6px"><table><thead>'+th+'</thead><tbody>'+trs+'</tbody></table></div>'
      +'<div class="muted" style="font-size:11px;margin-top:2px">Saldos (efectivo, invertido, cartera, patrimonio): a 31-dic-'+y+'. El resto: lo del año '+y+'. En el gasto, verde = gastaste menos de lo previsto.</div></details>';
  });
  return html+'</div>';
}
/* Tabla «Plan original frente a hoy». Cada fila del modelo es la situación AL EMPEZAR su año, es decir, la foto del 31-dic
   anterior (Carlos, 31-dic-2026: «las fotos son el 31/12 antes de la cena de nochevieja»; la de 2026 es la del 31-dic-2025), así que se comparan filas del mismo año: efectivo y patrimonio a 1-ene, y el dividendo cobrado en
   ese año. «Ahora» es lo REAL en lo ya vivido (🔒: el arranque de la hipótesis vigente y los años cerrados) y el modelo de hoy
   en lo que queda. */
/* [31-dic-2026 · Carlos 20:46: «una tabla como la de detalle año a año: preveía iniciar 2027 con x y lo inicio con esto; 2028 lo
   pretendía iniciar con… (el plan original) y lo iniciaré con otra cantidad… para ver cómo me desvío de lo que predije»]
   Mismas columnas que «Detalle año a año». Por año, dos filas: el PLAN ORIGINAL y lo REAL (años ya empezados: el arranque con la foto
   del 31-dic anterior y, en los cerrados, lo cobrado y gastado en el año) o lo de AHORA (años por llegar: el modelo de hoy). */
function _proyOrigHTML(c,ser){
  var O=c.planOriginal; if(!O||!O.serie) return '';
  var C=c.cerrados||{}, hoy={}, base=Math.round(num(c.anioBase)), b0=Math.round(num(O.anioBase)); ser.forEach(function(r){ hoy[r.anio]=r; });
  var pf=function(v){ return (v==null||isNaN(v))?'·':Math.round(num(v)).toLocaleString('es-ES'); };
  var cel=function(rv,tv,lowGood,extra){ if(rv==null) return '<td class="num soft'+(extra||'')+'">·</td>'; var r=Math.round(num(rv)), t=(tv==null)?null:Math.round(num(tv));
    var cl=(t==null||r===t)?'':((lowGood?(r<=t):(r>=t))?'preal-up':'preal-dn'); return '<td class="num '+cl+(extra||'')+'" title="'+(t==null?'':('Plan original: '+pf(t)+' · diferencia: '+(r-t>0?'+':'')+pf(r-t)))+'">'+pf(r)+'</td>'; };
  var anios=Object.keys(O.serie).map(Number).sort(function(a,b){ return a-b; });
  var trs='', n=0;
  anios.forEach(function(y){ var o=O.serie[y], a=null, tipo='Ahora';
    if(y<base){ /* año ya vivido y cerrado */
      tipo='Real'; var prev=C[String(y-1)], z=C[String(y)], R=(z&&z.real)||{};
      var st=(y===b0)?o:((prev&&prev.real)?prev.real:{});
      a={efectivo:st.efectivo, invertido:st.invertido, cartera:st.cartera, patrimonio:st.patrimonio,
         nominaA:R.nomina, dividendoAnual:R.dividendo, ingresosExtra:R.extra, ahorroTotal:R.ahorro, aInversion:R.aInversion, aGasto:null, aEfectivo:R.aEfectivo, disponibleMes:R.gastoMes};
    } else if(hoy[y]){ var h=hoy[y]; if(y===base) tipo='Inicio real';   /* saldos reales (foto del 31-dic); lo del año, aún previsto */
      a={efectivo:h.efectivo, invertido:h.invertido, cartera:h.cartera, patrimonio:h.patrimonio, nominaA:num(h.nominaMes)*12, dividendoAnual:h.dividendoAnual,
         ingresosExtra:h.ingresosExtra, ahorroTotal:h.ahorroTotal, aInversion:h.aInversion, aGasto:h.aGasto, aEfectivo:h.aEfectivo, disponibleMes:h.disponibleMes}; }
    var ed=Math.round(num(o.edad)), ver=(n<3)||ed===70||ed===80, oc=ver?'':' oc'; n++;
    var oN=num(o.nominaMes)*12;
    trs+='<tr class="plan'+oc+'"><td><b>'+y+'</b></td><td class="num" style="color:#475569">'+ed+'</td><td class="num">'+pf(o.efectivo)+'</td><td class="num">'+pf(o.invertido)+'</td><td class="num">'+pf(o.cartera)+'</td><td class="num tot"><b>'+pf(o.patrimonio)+'</b></td><td class="num">'+pf(oN)+'</td><td class="num">'+pf(o.dividendoAnual)+'</td><td class="num">'+(num(o.ingresosExtra)?pf(o.ingresosExtra):'·')+'</td><td class="num"><b>'+pf(o.ahorroTotal)+'</b></td><td class="num">'+pf(o.aInversion)+'</td><td class="num">'+pf(o.aGasto||0)+'</td><td class="num">'+pf(o.aEfectivo)+'</td><td class="num">'+pf(o.disponibleMes)+'</td></tr>';
    if(a){ trs+='<tr class="real'+oc+'"><td class="preal-lbl">'+tipo+(tipo==='Real'?' 🔒':'')+'</td><td class="rper"></td>'+cel(a.efectivo,o.efectivo)+cel(a.invertido,o.invertido)+cel(a.cartera,o.cartera)+cel(a.patrimonio,o.patrimonio,false,' tot')
        +cel(a.nominaA,oN)+cel(a.dividendoAnual,o.dividendoAnual)+cel(a.ingresosExtra,o.ingresosExtra)+cel(a.ahorroTotal,o.ahorroTotal)+cel(a.aInversion,o.aInversion)+cel(a.aGasto,o.aGasto)+cel(a.aEfectivo,o.aEfectivo)+cel(a.disponibleMes,o.disponibleMes,true)+'</tr>'; }
  });
  var th='<tr><th>Año</th><th class="num">Ed.</th><th class="num">Efectivo</th><th class="num">Invertido</th><th class="num">Cartera</th><th class="num tot">Patrimonio</th><th class="num">Nómina · pensión/año</th><th class="num">Div./año</th><th class="num">Extra</th><th class="num">Ahorro</th><th class="num">→&nbsp;Inv.</th><th class="num">→&nbsp;Gasto</th><th class="num">→&nbsp;Efec.</th><th class="num">Disponible/mes</th></tr>';
  return '<div class="proy-orig" style="margin-top:16px"><style>.proy-orig .preal-up{color:#15803d;background:#f0fdf4;font-weight:600}.proy-orig .preal-dn{color:#b91c1c;background:#fef2f2;font-weight:600}.proy-orig .soft{color:#94a3b8}.proy-orig tr.oc{display:none}.proy-orig.todo tr.oc{display:table-row}.proy-orig .pof-w{overflow-x:auto;-webkit-overflow-scrolling:touch}.proy-orig table{border-collapse:collapse;font-size:11px;width:100%;min-width:900px}.proy-orig th,.proy-orig td{padding:4px 6px;border-bottom:1px solid #eef2f7;white-space:nowrap}.proy-orig tr.plan td{border-top:1px solid #cbd5e1}.proy-orig .preal-lbl{font-size:10px;font-weight:700;color:#1d4ed8}</style>'
    +'<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:6px"><b style="font-size:14px">📐 Plan original frente a lo real</b>'
    +'<span class="muted" style="font-size:12px">plan guardado el '+_proyFechaCorta(O.fecha)+' (empezaba en '+b0+') · cada año: con qué pensabas empezarlo y con qué lo empezaste (foto del 31-dic anterior) · <b>Real 🔒</b> = año ya vivido · <b>Inicio real</b> = el año en curso: saldos de tu foto del 31-dic y el resto aún previsto · <b>Ahora</b> = el plan de hoy · verde mejor / rojo peor (en Disponible/mes, verde = gastas menos)</span>'
    +'<button class="btn ghost sm" data-proyorigtodo="1" style="margin-left:auto">Ver todos los años</button></div>'
    +'<div class="pof-w"><table><thead>'+th+'</thead><tbody>'+trs+'</tbody></table></div></div>';
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-proycerrar]'); if(b){ e.preventDefault(); e.stopPropagation(); proyCerrarAnio(); return; }
  var t=e.target.closest&&e.target.closest('[data-proyorigtodo]'); if(t){ e.preventDefault(); e.stopPropagation(); var w=t.closest('.proy-orig'); if(w){ w.classList.toggle('todo'); t.textContent=w.classList.contains('todo')?'Ver solo los principales':'Ver todos los años'; } }
},true);
function computeProy(c){
  const N=Math.max(0,Math.round(c.edadFin-c.edadActual));
  const Sof=(anio,edad)=>{const ap=c.aportaciones||{}; if(ap[anio]!=null&&ap[anio]!=='')return num(ap[anio]); return edad<=c.edadFinAportar?num(c.aportacionDefault):0;};
  const Tof=(anio)=>{let t=0,con=''; (c.eventos||[]).forEach(e=>{if(parseInt(e.anio,10)===anio){t+=num(e.importe); con=con?con+', '+(e.concepto||''):(e.concepto||'');}}); return{t,con};};
  /* Ingresos extra por año (lotería, herencia, otros): tercer origen del ahorro, junto a nóminas y dividendo. */
  const Xof=(anio)=>{const xp=c.ingresosExtra||{}; return (xp[anio]!=null&&xp[anio]!=='')?num(xp[anio]):0;};
  /* [16-sep-2026] Tercera pata del reparto, a petición de Carlos: cuánto del ahorro del año se
     dedica a GASTO — sube el disponible de ESTE MISMO año (no del siguiente, como → Efectivo). */
  const Gof=(anio)=>{const gp=c.gastos||{}; return (gp[anio]!=null&&gp[anio]!=='')?num(gp[anio]):0;};
  const gC=1+num(c.crecCartera), gD=1+num(c.crecDividendo), gN=1+num(c.inflacionNomina), gA=1+num(c.crecAhorro), rpdN=num(c.rpdNuevas);
  let Ef=num(c.efectivo), I=num(c.invertidoCoste), C=num(c.carteraInicial), Div=num(c.dividendoBruto), Nom=num(c.nominaMes);
  let AN=(num(c.nominaMes)-num(c.gastoMes))*12; if(AN<0)AN=0;
  /* [29-sep-2026] Una sola edad de jubilación: «Aportar hasta edad». El antiguo «Año objetivo» (2039 → 68) ya no se usa. */
  const yJub=Math.round(num(c.anioBase)+(num(c.edadFinAportar)||70)-num(c.edadActual));
  let prevR=0,prevT=0,prevS=0;
  const yrNow=new Date().getFullYear(); const LV=(typeof carteraLive==='function'?carteraLive():0);
  const out=[];
  for(let i=0;i<=N;i++){
    const edad=Math.round(c.edadActual)+i, anio=Math.round(c.anioBase)+i;
    const S=Sof(anio,edad); const X=Xof(anio); const G=Gof(anio); const ev=Tof(anio); const T=ev.t; const trasJub=anio>=yJub;
    if(i>0){
      Nom=Nom*gN; AN=AN*gA;
      Div=Div*gD + prevS*rpdN;
      I=I+prevS;
      C=C*gC+prevS;
      Ef=Ef+prevR-prevT;
    }
    /* [16-sep-2026] Rediseño a petición de Carlos: el ahorro del año (nóminas + dividendo +
       extra) se reparte en TRES, no en dos — → Inversión (S, la elige él) va a cartera;
       → Gasto (G, la elige él) sube el disponible de ESTE año; → Efectivo (R, el resto,
       automático) pasa a efectivo el 1-ene del año siguiente, igual que antes. Ya NO hay un
       año de jubilación que cambie la fórmula: es siempre igual, todos los años del estudio. */
    const Q=AN+Div+X; const R=Q-S-G; const patrim=C+Ef;
    /* «Disponible/mes» = nómina − ahorro de nóminas presupuestado (con su propia subida); el
       dividendo NO entra aquí, fluye por el reparto de arriba. Fijo todos los años, más lo
       que este año dediques a → Gasto. */
    const dividendoMes=Div/12; const rentaMes=dividendoMes+Nom; const dispMes=(Nom-AN/12)+G/12;
    const _cr=anio<yrNow?carteraAtClose(anio):(anio===yrNow?LV:null); const _crv=(_cr!=null&&_cr>0)?_cr:null;
    const _efR=(anio<=yrNow)?efectivoRealAt(anio):null;
    const _patR=(_crv!=null)?(_crv+(_efR!=null?_efR:Ef)):null;
    out.push({anio,edad,trasJub,efectivo:Ef,invertido:I,cartera:C,carteraReal:_crv,patrimonio:patrim,patrimonioReal:_patR,efectivoReal:(_patR!=null?(_efR!=null?_efR:Ef):null),dividendoAnual:Div,dividendoMes,ingresosExtra:X,ahorroTotal:Q,aInversion:S,aGasto:G,aEfectivo:R,nominaMes:Nom,rentaMes,disponibleMes:dispMes,gasto:T,gastoCon:ev.con,plusvalia:C-I});
    prevR=R; prevT=T; prevS=S;
  }
  return out;
}
function renderProyParams(c){
  const el=$('#proyParams'); if(!el) return; const pc=x=>+(x*100).toFixed(2);
  const f=[
    ['edadActual','Edad actual',c.edadActual,'1',0],
    ['anioBase','Año actual',c.anioBase,'1',0],
    ['edadFin','Edad final',c.edadFin,'1',0],
    ['edadFinAportar','Edad de jubilación (aportar hasta; también la usa el Coast FIRE)',c.edadFinAportar,'1',0],
    ['efectivo','Efectivo inicial = 31-dic año prev. (€)',Math.round(c.efectivo),'100',0],
    ['invertidoCoste','Invertido / coste a 31-dic año prev. (€)',Math.round(c.invertidoCoste),'500',0],
    ['carteraInicial','Cartera teórica inicial = cierre 31-dic año prev. (€)',Math.round(c.carteraInicial),'500',0],
    ['dividendoBruto','Dividendo bruto/año esperado, cartera de hoy (€)',Math.round(c.dividendoBruto),'100',0],
    ['nominaMes','Nómina hogar/mes (con extras)',Math.round(c.nominaMes),'50',0],
    ['gastoMes','Gasto mensual presupuestado (€)',Math.round(c.gastoMes),'50',0],
    ['aportacionDefault','Aportación inversión/año (€)',Math.round(c.aportacionDefault),'500',0],
    ['crecCartera','Revalorización cartera %/año',pc(c.crecCartera),'0.5',1],
    ['crecDividendo','Subida dividendo %/año',pc(c.crecDividendo),'0.1',1],
    ['rpdNuevas','RPD nuevas aportaciones %',pc(c.rpdNuevas),'0.1',1],
    ['inflacionNomina','Subida nómina %/año',pc(c.inflacionNomina),'0.1',1],
    ['crecAhorro','Subida ahorro nóminas %/año',pc(c.crecAhorro),'0.1',1]
  ];
  el.innerHTML=f.map(x=>`<label>${x[1]}<input type="number" step="${x[3]}" data-proy="${x[0]}" data-pct="${x[4]}" value="${x[2]}"></label>`).join('');
  /* [A8] aviso en la propia vista cuando la hipótesis se ha quedado vieja */
  const av=$('#proyHipAviso');
  if(av){ const vj=(typeof proyHipotesisVieja==='function')?proyHipotesisVieja():null;
    if(vj && vj.tipo==='anio' && typeof _proyCierreAvisoHTML==='function'){ av.innerHTML=_proyCierreAvisoHTML(); return; }   /* [31-dic-2026] cierre de año */
    av.innerHTML = vj ? ('<span style="color:#b45309;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:5px 9px;display:inline-block">⚠️ Hipótesis desfasada: '+vj.txt+'. El presupuesto del Plan se calcula con estos valores — pulsa «Refrescar desde mis datos».</span>') : '';
  }
}
function renderProyEventos(c){
  const el=$('#proyEventos'); if(!el) return; const evs=c.eventos||[];
  if(!evs.length){ el.innerHTML='<span class="muted">Sin gastos puntuales. Añade uno (p. ej. Coche 2028, Casa 2030).</span>'; return; }
  el.innerHTML='<table><thead><tr><th>Año</th><th>Concepto</th><th class="num">Importe</th><th></th></tr></thead><tbody>'+
    evs.map((ev,i)=>`<tr><td>${ev.anio}</td><td>${ev.concepto||''}</td><td class="num">${fmt(ev.importe)}</td><td class="right"><button class="btn danger sm" data-delev="${i}">✕</button></td></tr>`).join('')+'</tbody></table>';
}
function drawProyChart(ser){
  const cv=$('#proyChart'); if(!cv) return;
  const ctx=cv.getContext('2d'); const W=cv.width=cv.clientWidth||700, H=cv.height=220;
  ctx.clearRect(0,0,W,H); const pad={l:8,r:8,t:14,b:18};
  const vals=ser.map(r=>r.patrimonio); const max=Math.max(...vals), min=Math.min(...vals,0); const n=ser.length;
  const X=i=>pad.l+(W-pad.l-pad.r)*(n<=1?0.5:i/(n-1));
  const Y=v=>pad.t+(H-pad.t-pad.b)*(1-(v-min)/((max-min)||1));
  ctx.beginPath(); ctx.moveTo(X(0),Y(vals[0])); for(let i=1;i<n;i++)ctx.lineTo(X(i),Y(vals[i]));
  ctx.lineTo(X(n-1),H-pad.b); ctx.lineTo(X(0),H-pad.b); ctx.closePath(); ctx.fillStyle='rgba(22,163,74,.10)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(X(0),Y(vals[0])); for(let i=1;i<n;i++)ctx.lineTo(X(i),Y(vals[i]));
  ctx.strokeStyle='#16a34a'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#6b7280'; ctx.font='10px sans-serif'; ctx.textAlign='center';
  ser.forEach((r,i)=>{ if(r.edad%5===0) ctx.fillText(r.edad, X(i), H-5); });
}
function carteraLive(){ var v=0; try{ (typeof invPositions==='function'?invPositions():[]).forEach(function(p){ if(p.acciones>0.0001)v+=num(p.acciones)*num(p.precioActual); }); }catch(e){} return v; }
/* [10-sep-2026] LO QUE TE HABIAN COSTADO las acciones que tenias el 31-dic de ese año.
   Hermana de `carteraAtClose` (que da lo que VALIAN) y con el mismo criterio de coste que
   `invPositions`, que es la fuente unica del precio medio en toda la app: la comision entra
   en el coste de compra, y una venta rebaja el coste en proporcion a lo vendido -- nunca por
   lo que te ingresaron, que es otra cosa. */
function costeAtClose(year){
  if(typeof _allOps!=='function') return 0;
  var cut=Date.UTC(year,11,31), m={};
  var ops=_allOps().filter(function(o){
    if(!o||!o.fecha) return false;
    var om=Date.parse(o.fecha+'T00:00:00');
    return !isNaN(om) && om<=cut;
  }).sort(function(a,b){ return (a.fecha<b.fecha)?-1:((a.fecha>b.fecha)?1:0); });
  ops.forEach(function(o){
    var t=(o.ticker||'').toUpperCase(); if(!t) return;
    var x=m[t]||(m[t]={acc:0,cost:0});
    var nAcc=num(o.acciones);
    if(o.tipo==='venta'){
      var avg=x.acc?x.cost/x.acc:0;
      x.acc-=nAcc; if(x.acc<0)x.acc=0;
      x.cost=x.acc*avg;
    } else {
      var com=(typeof khComision==='function')?num(khComision(o)):0;
      x.acc+=nAcc; x.cost+=nAcc*num(o.precio)+com;
    }
  });
  var tot=0; Object.keys(m).forEach(function(t){ if(m[t].acc>0.0001) tot+=m[t].cost; });
  return tot;
}
function carteraAtClose(year){
  // Valor de cartera a cierre del 31-dic de 'year' = Sigma (acciones que tenias ese dia) x (cierre real del repo)
  if(typeof _allOps!=='function' || typeof priceRepoAt!=='function') return 0;
  var cut=Date.UTC(year,11,31); var sh={};
  _allOps().forEach(function(o){ if(!o.fecha)return; var om=Date.parse(o.fecha+'T00:00:00'); if(isNaN(om)||om>cut)return; var t=(o.ticker||'').toUpperCase(); var sg=o.tipo==='venta'?-1:1; sh[t]=(sh[t]||0)+sg*num(o.acciones); });
  var val=0; Object.keys(sh).forEach(function(t){ if(sh[t]>0.0001){ var px=priceRepoAt(t,cut); if(px>0)val+=sh[t]*px; } });
  return val;
}
/* [09-sep-2026] EL EFECTIVO REAL NO ES SOLO LA FOTO, Y ESA ERA LA AVERIA.
   El «invertido» de esta tabla se calcula EN VIVO con las operaciones, pero el efectivo salia
   tal cual del ultimo apunte de Patrimonio, que es una FOTO con fecha. Entre foto y foto, el
   dinero de cada compra se contaba DOS VECES: seguia entero en el efectivo y ya estaba dentro
   de la cartera. El patrimonio salia inflado exactamente por el importe de la compra, y el
   error era invisible porque los dos numeros, por separado, parecian correctos.
   Se arrastran compras y ventas POSTERIORES a la foto, con su comision: es lo unico que mueve
   dinero de una columna a la otra. La nomina, los dividendos y los gastos NO se arrastran —
   viven en el Presupuesto y la foto sigue siendo su referencia. El efectivo no queda perfecto;
   queda SIN el euro contado dos veces, que es el error que enganya.
   Una operacion del MISMO DIA que la foto se considera ya incluida en ella. */
function efectivoRealDet(year){
  var cut=Date.UTC(year,11,31);
  var snaps=(typeof patSnaps==='function')?patSnaps():[]; var best=null;
  snaps.forEach(function(s){ if(!s.fecha)return; var sm=Date.parse(s.fecha+'T00:00:00'); if(isNaN(sm)||sm>cut)return; best=s; });
  if(!best) return {ef:null, foto:null, fecha:'', ajuste:0, nOps:0};
  var foto=snapTot(best).ef, desde=Date.parse((best.fecha||'')+'T00:00:00');
  if(isNaN(desde)) return {ef:foto, foto:foto, fecha:(best.fecha||''), ajuste:0, nOps:0};
  var aj=0, n=0, ops=(typeof _allOps==='function')?_allOps():[];
  ops.forEach(function(o){
    if(!o||!o.fecha) return;
    var om=Date.parse(o.fecha+'T00:00:00');
    if(isNaN(om)||om<=desde||om>cut) return;
    var imp=num(o.acciones)*num(o.precio);
    var com=(typeof khComision==='function')?num(khComision(o)):0;
    aj += (o.tipo==='venta') ? (imp-com) : -(imp+com);
    n++;
  });
  return {ef:foto+aj, foto:foto, fecha:(best.fecha||''), ajuste:aj, nOps:n};
}
function efectivoRealAt(year){ return efectivoRealDet(year).ef; }
function proyColor(real,teor){ if(real==null||!teor||teor<=0)return 'transparent'; var r=real/teor; if(r>=1)return '#dcfce7'; if(r>=0.95)return '#fef9c3'; return '#fee2e2'; }
/* ===== FASE 2 — valores REALES del año (de tus datos), para comparar con el pronóstico =====
   Solo años ya empezados (≤ año en curso). El año en curso va parcial ("YTD"). TODO sale de tu
   contabilidad, así reconcilia: Nóminas + Dividendo + Extra − Gastos = Ahorro → → Inversión / → Efectivo.
   Fuentes: efectivo ← último snapshot de Patrimonio · cartera ← acciones×cotización real ·
   invertido = coste inicial + aportación NETA acumulada (compras − ventas, incluye DB.cerradas) ·
   Movimientos por categoría → nómina (Nómina/Pagas), dividendo (categoría «Dividendos», ya incluye
   la devolución de Hacienda ≈ bruto), extra (resto de ingresos no presupuestados: intereses, otros),
   gastos → ahorro=ingresos−gastos y gasto medio/mes · → Inversión = aportación NETA del año. */
function proyRealAgg(year){
  var yrNow=new Date().getFullYear(); year=+year;
  if(year>yrNow) return null;
  var _cart=(year<yrNow)?(typeof carteraAtClose==='function'?carteraAtClose(year):0):(typeof carteraLive==='function'?carteraLive():0);
  var cartera=_cart>0?_cart:null;
  var _efd=(typeof efectivoRealDet==='function')?efectivoRealDet(year):{ef:null,foto:null,fecha:'',ajuste:0,nOps:0};
  var efectivo=(_efd.ef!=null)?_efd.ef:null;
  var patrimonio=(cartera!=null)?(cartera+(efectivo!=null?efectivo:0)):null;
  /* Movimientos del año por categoría */
  var nomina=0,divi=0,ing=0,gas=0,meses={};
  (DB.movimientos||[]).forEach(function(m){ var f=(''+(m.fecha||'')); if(f.slice(0,4)!==(''+year))return; if(f.length>=7)meses[f.slice(0,7)]=1;
    var c=(typeof catById==='function')?catById(m.categoriaId):null; var tp=c?c.tipo:m.tipo; var nm=((c&&c.nombre)||'').toLowerCase(); var sg=(tp&&m.tipo&&m.tipo!==tp)?-1:1; var v=sg*num(m.importe);
    if(tp==='ingreso'){ ing+=v; if(nm.indexOf('mina')>=0||nm.indexOf('paga')>=0||nm.indexOf('sueldo')>=0)nomina+=v; else if(nm.indexOf('dividend')>=0)divi+=v; }
    else if(tp==='gasto'){ gas+=v; } });
  /* [22-dic-2026 · Carlos: «hay que meter los dividendos de la compartida, como sea»] Los apuntes del banco no traen lo
     cobrado por la cartera Compartida (Endesa y Santander desde julio de 2026). El dividendo Real pasa a ser el COBRADO del
     calendario (las dos carteras, sin lo cobrado en acciones) + la devolución real de Hacienda; la diferencia con el banco
     entra también en ingresos y ahorro para que siga cuadrando: Nóminas + Dividendo + Extra − Gastos = Ahorro. */
  var divBanco=divi;
  if(typeof calDivCobradoAnio==='function'){ try{ var _dc=calDivCobradoAnio(year); if(_dc && _dc.total>0){ divi=_dc.total; ing+=divi-divBanco; } }catch(e){} }
  var extra=ing-nomina-divi;               /* resto de ingresos no presupuestados (intereses, otros) */
  var ahorro=ing-gas;
  var nMes=Object.keys(meses).length||12; var gastoMes=gas/nMes;
  /* aportación NETA del año + acumulada desde el año base (para «invertido» real) */
  var aNeta=0,netAcum=0; var ops=(typeof _allOps==='function')?_allOps():[];
  var base=(DB.config&&DB.config.proyeccion)?Math.round(num(DB.config.proyeccion.anioBase)):year;
  ops.forEach(function(o){ if(!o.fecha)return; var yy=(''+o.fecha).slice(0,4); if(!/^\d{4}$/.test(yy))return; var eur=num(o.acciones)*num(o.precio); var s=(o.tipo==='venta'?-1:1); if(yy===(''+year))aNeta+=s*eur; if(+yy>=base&&+yy<=year)netAcum+=s*eur; });
  var invIni=(DB.config&&DB.config.proyeccion)?num(DB.config.proyeccion.invertidoCoste):0;
  return {efectivo:efectivo,efectivoFoto:_efd.foto,efectivoFecha:_efd.fecha,efectivoAjuste:_efd.ajuste,efectivoNops:_efd.nOps,invertido:invIni+netAcum,cartera:cartera,patrimonio:patrimonio,nomina:nomina,dividendo:divi,dividendoBanco:divBanco,extra:extra,ahorro:ahorro,aInversion:aNeta,aEfectivo:(ahorro-aNeta),gastoMes:gastoMes,ytd:(year===yrNow)};
}
/* ===== FASE 2b — FOTO INICIAL congelada =====
   Guarda el plan de HOY (computeProy) como línea base fija. La fila Real se compara contra
   esta foto (el plan original) en vez del pronóstico vivo, que se re-ancla cada año. */
function proyFijarFotoInicial(){
  proyDefaults(); var c=DB.config.proyeccion; var ser=computeProy(c); var serie={};
  ser.forEach(function(r){ serie[r.anio]={patrimonio:r.patrimonio,efectivo:r.efectivo,cartera:r.cartera,invertido:r.invertido,nominaMes:r.nominaMes,dividendoAnual:r.dividendoAnual,ingresosExtra:r.ingresosExtra,ahorroTotal:r.ahorroTotal,aInversion:r.aInversion,aGasto:r.aGasto,aEfectivo:r.aEfectivo,disponibleMes:r.disponibleMes}; });
  c.fotoInicial={fecha:new Date()._isoL(), serie:serie};
  if(typeof showToast==='function')showToast('📸 Foto inicial fijada ('+c.fotoInicial.fecha+')');
  if(typeof scheduleSave==='function')scheduleSave(); renderProy();
}
function proyBorrarFotoInicial(){ if(DB.config&&DB.config.proyeccion&&DB.config.proyeccion.fotoInicial){ delete DB.config.proyeccion.fotoInicial; if(typeof scheduleSave==='function')scheduleSave(); renderProy(); } }
function _proyFechaCorta(f){ f=(''+(f||'')).slice(0,10); var p=f.split('-'); return p.length===3?(p[2]+'/'+p[1]+'/'+p[0]):f; }
function proyRefreshBase(c){
  // Ancla de la CARTERA TEORICA = valor de cartera a cierre del 31-dic del ano ANTERIOR al ano base,
  // reconstruido con cotizaciones reales del repo. Es historico y fijo (no se mueve con el mercado).
  var anch=carteraAtClose(num(c.anioBase)-1);
  if(anch>0 && Math.round(anch)!==Math.round(num(c.carteraInicial))){ c.carteraInicial=Math.round(anch); scheduleSave(); }
}
function renderProy(){
  try{ _proyWireToggles(); }catch(e){}
  proyDefaults(); const c=DB.config.proyeccion;
  if(typeof cargarPreciosCartera==='function' && typeof _allOps==='function' && typeof _precioCache!=='undefined'){
    const _tt=_allOps().map(o=>(o.ticker||'').toUpperCase()).filter(Boolean);
    if(_tt.some(t=>_precioCache[t]===undefined)){ cargarPreciosCartera().then(()=>renderProy()); }
  }
  proyRefreshBase(c);
  renderProyParams(c);
  const ser=computeProy(c); const fin=ser[ser.length-1];
  const jub=ser.find(r=>r.edad>=c.edadFinAportar)||fin;
  const _kp=[
    {hero:1,l:'Patrimonio a los '+Math.round(c.edadFin),v:fmt(fin.patrimonio),p:'cartera teórica '+fmt(fin.cartera)},
    {l:'Dividendos/mes a los '+Math.round(c.edadFin),v:fmt(fin.dividendoMes),p:fmt(fin.dividendoAnual)+'/año'},
    {l:'Plusvalía latente a los '+Math.round(c.edadFin),v:fmt(fin.plusvalia),p:'cartera − invertido'},
    {l:'Renta/mes al jubilar ('+Math.round(c.edadFinAportar)+')',v:fmt(jub.rentaMes),p:'dividendos + pensión (= nómina)'}
  ];
  /* [31-dic-2026] franja de cambio de año, encima de las cifras (la Hipótesis va plegada) */
  try{ const _pc=document.getElementById('proyCards'); if(_pc&&_pc.parentNode){ let _av=document.getElementById('proyCierreAviso');
    if(!_av){ _av=document.createElement('div'); _av.id='proyCierreAviso'; _pc.parentNode.insertBefore(_av,_pc); } _av.innerHTML=(typeof _proyCierreAvisoHTML==='function')?_proyCierreAvisoHTML():''; } }catch(e){}
  $('#proyCards').innerHTML=_kp.map(x=>`<div class="k${x.hero?' hero':''}"><div class="l">${x.l}</div><div class="v">${x.v}</div><div class="p">${x.p}</div></div>`).join('');
  renderProyEventos(c);
  /* plegables cerrados por defecto */
  window._proyBlk=window._proyBlk||{hip:false,mc:false,ev:false,det:false};
  [['blkProyHip','hip'],['blkProyMC','mc'],['blkProyEv','ev'],['blkProyDet','det']].forEach(function(p){ var b=document.getElementById(p[0]); if(b)b.classList.toggle('open',!!window._proyBlk[p[1]]); });
  window._proyYr=window._proyYr||{};
  const _pcls=(real,teor)=>{ if(real==null||!teor||teor<=0)return ''; const r=real/teor; if(r>=1)return 'g'; if(r>=0.95)return 'a'; return 'r'; };
  /* ---- ESCRITORIO — modelo PLAN (foto) / REAL (se cierra el 31-dic) ---- */
  /* Formato compacto: entero redondeado, sin decimales ni € (para que entren las columnas). */
  const pf=(v)=>Math.round(num(v)).toLocaleString('es-ES');
  const _fi=c.fotoInicial;
  const yrNow=new Date().getFullYear();
  let drows='';
  /* [31-dic-2026] años CERRADOS: su plan y su real tal como quedaron al cerrar, sin casillas */
  const _CZ=c.cerrados||{}, _czA=Object.keys(_CZ).map(Number).filter(y=>y<num(c.anioBase)).sort((a,b)=>a-b);
  _czA.forEach(y=>{ const z=_CZ[String(y)]||{}, P=z.plan||{}, R=z.real||{};
    const _c2=(rv,tv,lowGood)=> (rv==null)?'<td class="num soft">·</td>':`<td class="num ${(tv==null)?'':((lowGood?(rv<=tv):(rv>=tv))?'preal-up':'preal-dn')}">${pf(rv)}</td>`;
    drows+=`<tr class="plan cerrado" style="background:#f8fafc" title="Año cerrado el ${_proyFechaCorta(z.cerrado)}: no se puede editar"><td><b>${y}</b> 🔒</td><td class="num" style="color:#475569">${z.edad!=null?z.edad:''}</td><td class="num">${pf(P.efectivo)}</td><td class="num">${pf(P.invertido)}</td><td class="num">${pf(P.cartera)}</td><td class="num tot"><b>${pf(P.patrimonio)}</b></td><td class="num">${pf((P.nominaMes||0)*12)}</td><td class="num">${pf(P.dividendoAnual)}</td><td class="num extra">${P.ingresosExtra?pf(P.ingresosExtra):'·'}</td><td class="num split1"><b>${pf(P.ahorroTotal)}</b></td><td class="num split2">${pf(P.aInversion)}</td><td class="num split4">${pf(P.aGasto||0)}</td><td class="num split3">${pf(P.aEfectivo)}</td><td class="num gcol">${pf(P.disponibleMes)}</td></tr>`;
    drows+=`<tr class="real cerrado"><td class="preal-lbl">Real</td><td class="rper">FY</td>${_c2(R.efectivo,P.efectivo)}${_c2(R.invertido,P.invertido)}${_c2(R.cartera,P.cartera)}<td class="num tot ${num(R.patrimonio)>=num(P.patrimonio)?'preal-up':'preal-dn'}"><b>${pf(R.patrimonio)}</b></td>${_c2(R.nomina,(P.nominaMes||0)*12)}${_c2(R.dividendo,P.dividendoAnual)}<td class="num extra">${R.extra?pf(R.extra):'·'}</td>${_c2(R.ahorro,P.ahorroTotal)}${_c2(R.aInversion,P.aInversion)}<td class="num soft">·</td>${_c2(R.aEfectivo,P.aEfectivo)}${_c2(R.gastoMes,P.disponibleMes,true)}</tr>`;
  });
  ser.forEach(r=>{
    /* Plan: la foto congelada si existe (fija), si no el plan vivo (editable) */
    const FI=(_fi&&_fi.serie)?_fi.serie[r.anio]:null; const P=FI||r; const fija=!!FI;
    const nomA=(P.nominaMes||0)*12;
    const extraCell = fija
      ? `<td class="num extra">${P.ingresosExtra?pf(P.ingresosExtra):'·'}</td>`
      : `<td class="num extra"><input type="number" step="500" class="extraInput" data-anio="${r.anio}" value="${r.ingresosExtra?Math.round(r.ingresosExtra):''}" placeholder="0"></td>`;
    const invCell = fija
      ? `<td class="num split2">${pf(P.aInversion)}</td>`
      : `<td class="num split2"><input type="number" step="500" class="aporInput" data-anio="${r.anio}" value="${Math.round(r.aInversion)}"></td>`;
    const gastoCell = fija
      ? `<td class="num split4">${pf(P.aGasto||0)}</td>`
      : `<td class="num split4"><input type="number" step="500" class="gastoInput" data-anio="${r.anio}" value="${Math.round(r.aGasto||0)}"></td>`;
    drows+=`<tr class="plan${r.trasJub?' tj':''}"><td><b>${r.anio}</b></td><td class="num" style="color:#475569">${r.edad}</td><td class="num">${pf(P.efectivo)}</td><td class="num">${pf(P.invertido)}</td><td class="num">${pf(P.cartera)}</td><td class="num tot"><b>${pf(P.patrimonio)}</b></td><td class="num">${pf(nomA)}</td><td class="num">${pf(P.dividendoAnual)}</td>${extraCell}<td class="num split1"><b>${pf(P.ahorroTotal)}</b></td>${invCell}${gastoCell}<td class="num split3 ${P.aEfectivo>=0?'':'neg'}">${pf(P.aEfectivo)}</td><td class="num gcol">${pf(P.disponibleMes)}</td></tr>`;
    /* Real: sale de tu contabilidad y compara vs el Plan (P). Años futuros: fila en espera. */
    { const R=(r.anio<=yrNow)?proyRealAgg(r.anio):null;
      if(R){
        const _c=(rv,tv,lowGood,tit)=> (rv==null)?'<td class="num soft">·</td>':`<td class="num ${(tv==null)?'':((lowGood?(rv<=tv):(rv>=tv))?'preal-up':'preal-dn')}"${tit||''}>${pf(rv)}</td>`;
        /* Por que el efectivo no es el de la foto: se dice al pasar el raton, no en la celda. */
        const _efT=R.efectivoAjuste?` title="Foto de Patrimonio del ${R.efectivoFecha?ddmmyyyy(R.efectivoFecha):'?'}: ${fmt(R.efectivoFoto)}\u000a${R.efectivoNops} operación${R.efectivoNops===1?'':'es'} después: ${fmt(R.efectivoAjuste)}\u000aHaz una foto nueva en Patrimonio y este ajuste desaparece."`:'';
        const nomAP=(P.nominaMes||0)*12;
        const _per=R.ytd?'YTD':'FY';
        /* No hay «real» que comparar con → Gasto (es una decisión de reparto, no una categoría
           de movimientos): celda en blanco, como el resto de columnas sin dato. */
        drows+=`<tr class="real"><td class="preal-lbl">Real</td><td class="rper">${_per}</td>${_c(R.efectivo,P.efectivo,false,_efT)}${_c(R.invertido,P.invertido)}${_c(R.cartera,P.cartera)}<td class="num tot ${R.patrimonio>=P.patrimonio?'preal-up':'preal-dn'}"><b>${pf(R.patrimonio)}</b></td>${_c(R.nomina,nomAP)}${_c(R.dividendo,P.dividendoAnual)}<td class="num extra ${R.extra>=(P.ingresosExtra||0)?'preal-up':''}">${R.extra?pf(R.extra):'·'}</td>${_c(R.ahorro,P.ahorroTotal)}${_c(R.aInversion,P.aInversion)}<td class="num soft">·</td>${_c(R.aEfectivo,P.aEfectivo)}${_c(R.gastoMes,P.disponibleMes,true)}</tr>`;
      } else {
        drows+=`<tr class="real"><td class="preal-lbl">Real</td><td class="pend" colspan="13">— se irá cerrando con tus datos; a 31-dic queda como la foto del año —</td></tr>`;
      }
    }
  });
  const dhead=`<tr><th>Año</th><th class="num">Ed.</th><th class="num">Efectivo</th><th class="num">Invertido</th><th class="num">Cartera</th><th class="num tot">Patrimonio</th><th class="num" title="Hasta la jubilación, nómina; después, pensión (se estima igual a la nómina)">Nómina · pensión/año</th><th class="num">Div./año</th><th class="num extra">Extra</th><th class="num split1">Ahorro</th><th class="num split2">→&nbsp;Inv.</th><th class="num split4">→&nbsp;Gasto</th><th class="num split3">→&nbsp;Efec.</th><th class="num gcol">Disponible/mes</th></tr>`;
  const _fibtn=_fi
    ? `<span class="proy-fi">📸 Plan fijado: <b>${_proyFechaCorta(_fi.fecha)}</b> <button class="btn ghost sm" id="proyFotoFijar">Actualizar</button> <button class="btn ghost sm" id="proyFotoBorrar" title="Borrar la foto (vuelve a plan editable)">✕</button></span>`
    : `<button class="btn sm" id="proyFotoFijar" title="Congela el plan de hoy como foto fija; a partir de ahí la fila Real compara contra él">📸 Fijar plan (foto)</button>`;
  const _bar=`<div class="proy-cmp"><span class="proy-hint"><span class="badge b-plan">PLAN</span> foto ${_fi?'fija':'editable'} · <span class="badge b-real">REAL</span> de tus datos, cierra el 31-dic</span>${_fibtn}</div>`;
  const deskHTML=`<div class="proy-desk">${_bar}<div class="ptable"><table><thead>${dhead}</thead><tbody>${drows}</tbody></table></div><div class="proy-leg">Fila <b>Real</b> vs Plan: <span class="lg g">mejor/≥</span> <span class="lg r">peor/&lt;</span> · en <b>Gasto·mes</b> verde = gastas ≤ lo previsto · bajo Edad: <b>YTD</b> = año en curso · <b>FY</b> = año cerrado. Reconcilia: Nóminas + Dividendo + Extra − Gastos = Ahorro.</div></div>`;
  /* ---- MÓVIL: fila desplegable por año ---- */
  const mrows=ser.map(r=>{ const pc=_pcls(r.patrimonioReal,r.patrimonio); const rb=r.patrimonioReal!=null?`<span class="rbadge ${pc}">real ${fmt(r.patrimonioReal)}</span>`:''; const op=window._proyYr[r.anio]?' open':'';
    return `<div class="yr${op}${r.trasJub?' tj':''}" data-yr="${r.anio}"><div class="yr-h"><div class="yy"><b>${r.anio}</b><span>${r.edad} años</span></div><div class="yp">${fmt(r.patrimonio)}${rb}</div><span class="arw">▶</span></div><div class="yr-b"><div class="mg"><div class="m"><span>Efectivo</span><b>${fmt(r.efectivo)}</b></div><div class="m"><span>Invertido</span><b>${fmt(r.invertido)}</b></div><div class="m"><span>Cartera teórica</span><b>${fmt(r.cartera)}</b></div><div class="m"><span>Cartera real</span><b>${r.carteraReal!=null?fmt(r.carteraReal):'—'}</b></div><div class="m"><span>Dividendo/año</span><b>${fmt(r.dividendoAnual)}</b></div><div class="m"><span>Disponible/mes</span><b>${fmt(r.disponibleMes)}</b></div></div><div class="split"><div class="split-t">Reparto del ahorro <b>${fmt(r.ahorroTotal)}</b></div><div class="split-row"><label>💶 Ingreso extra<input type="number" step="500" class="extraInput" data-anio="${r.anio}" value="${r.ingresosExtra?Math.round(r.ingresosExtra):''}" placeholder="0"></label><label>→ A inversión<input type="number" step="500" class="aporInput" data-anio="${r.anio}" value="${Math.round(r.aInversion)}"></label><label>→ A gasto<input type="number" step="500" class="gastoInput" data-anio="${r.anio}" value="${Math.round(r.aGasto||0)}"></label><div class="split-ef"><span>→ A efectivo (${r.anio+1})</span><b class="${r.aEfectivo>=0?'':'neg'}">${fmt(r.aEfectivo)}</b></div></div></div>${r.gasto?`<div class="gasto">💸 Gasto puntual ${r.gastoCon||''}: <b class="neg">−${fmt(r.gasto)}</b></div>`:''}</div></div>`;
  }).join('');
  const mcz=_czA.map(y=>{ const z=_CZ[String(y)]||{}, P=z.plan||{}, R=z.real||{}; const op=window._proyYr[y]?' open':'';
    const m2=(l,a,b)=>`<div class="m"><span>${l}</span><b>${b!=null?fmt(b):'—'}</b><span style="font-size:11px;color:#64748b">plan ${a!=null?fmt(a):'—'}</span></div>`;
    return `<div class="yr${op}" data-yr="${y}" style="background:#f8fafc"><div class="yr-h"><div class="yy"><b>${y} 🔒</b><span>${z.edad!=null?z.edad+' años':''}</span></div><div class="yp">${fmt(R.patrimonio)}<span class="rbadge">cerrado</span></div><span class="arw">▶</span></div><div class="yr-b"><div class="mg">${m2('Efectivo',P.efectivo,R.efectivo)}${m2('Invertido',P.invertido,R.invertido)}${m2('Cartera',P.cartera,R.cartera)}${m2('Patrimonio',P.patrimonio,R.patrimonio)}${m2('Dividendo',P.dividendoAnual,R.dividendo)}${m2('Ahorro',P.ahorroTotal,R.ahorro)}</div></div></div>`;
  }).join('');
  const pt=$('#proyTabla'); pt.innerHTML=deskHTML+`<div class="proy-mob">${mcz}${mrows}</div>`+((typeof _proyOrigHTML==='function')?_proyOrigHTML(c,ser):'');   /* [31-dic-2026 20:46] una sola tabla, formato Detalle (Carlos); _proyDesvHTML queda sin usar */
  try{ if(typeof renderProyMonteCarlo==='function')renderProyMonteCarlo(); }catch(e){}
}
/* [16-sep-2026] Editar una celda (-> Inv., -> Gasto, Extra...) se llevaba la pantalla
   arriba: renderProy() rehace TODO #proyTabla, incluida la propia tabla con scroll
   propio, así que al reconstruirla el navegador perdía tanto el scroll de la página
   como el scroll interno de la tabla. Se guardan los dos antes de redibujar y se
   reponen después -dos veces, por si el navegador intenta moverlos al perder el foco
   del input que se acaba de editar-. Usar SIEMPRE esta función (no renderProy directo)
   en los manejadores de cambio de un input de la Proyección. */
function renderProyConScroll(){
  const sy=window.scrollY;
  const ptb=document.querySelector('#proyTabla .ptable');
  const st=ptb?ptb.scrollTop:0, sl=ptb?ptb.scrollLeft:0;
  renderProy();
  const fijar=()=>{ window.scrollTo(0,sy); const p2=document.querySelector('#proyTabla .ptable'); if(p2){ p2.scrollTop=st; p2.scrollLeft=sl; } };
  fijar();
  requestAnimationFrame(fijar);
}
/* Plegables de Proyección (Hipótesis Inicial / Eventos) y filas por año — enlazado
   ESTÁTICO (una vez) sobre #view-proyeccion, independiente de renderProy: así los
   desplegables funcionan aunque el render falle a mitad. */
function _proyWireToggles(){
  var pv=document.getElementById('view-proyeccion'); if(!pv||pv._proyTogBound)return; pv._proyTogBound=true;
  pv.addEventListener('click',function(e){
    /* Botones de la foto inicial (antes del guard que ignora botones). */
    if(e.target.closest('#proyFotoFijar')){ var _has=!!(DB.config&&DB.config.proyeccion&&DB.config.proyeccion.fotoInicial); if(!_has || confirm('¿Actualizar la foto inicial con el plan de hoy? Se sustituye la anterior.')){ if(typeof proyFijarFotoInicial==='function')proyFijarFotoInicial(); } return; }
    if(e.target.closest('#proyFotoBorrar')){ if(confirm('¿Borrar la foto inicial? La fila Real volverá a compararse con el pronóstico vivo.')){ if(typeof proyBorrarFotoInicial==='function')proyBorrarFotoInicial(); } return; }
    if(e.target.closest('input,button,a,label,select'))return;
    var bh=e.target.closest('.blk-h[data-proyblk]');
    if(bh){ var k=bh.getAttribute('data-proyblk'); var b=bh.parentElement; b.classList.toggle('open'); window._proyBlk=window._proyBlk||{}; window._proyBlk[k]=b.classList.contains('open'); return; }
    var yh=e.target.closest('.yr-h');
    if(yh){ var y=yh.parentElement; y.classList.toggle('open'); var a=y.getAttribute('data-yr'); if(a){ window._proyYr=window._proyYr||{}; window._proyYr[a]=y.classList.contains('open'); } }
  });
}
try{ _proyWireToggles(); }catch(e){}
function addEvento(){
  const a=prompt('Año del gasto (p. ej. 2030):'); if(a===null) return; const anio=parseInt(a,10); if(!anio) return;
  /* [27-ago-2026] `||''` se tragaba el Cancelar: seguías y quedaba un gasto futuro SIN etiqueta en la
     proyección — sabes que hay 30.000 € en 2031 pero no de qué. Cancelar aborta como en los otros dos
     prompts; dejarlo en blanco a propósito sigue valiendo. */
  const _c=prompt('Concepto (p. ej. Casa):'); if(_c===null) return; const concepto=_c.trim();
  const im=prompt('Importe (€):'); const importe=num(im); if(!importe) return;
  DB.config.proyeccion.eventos=DB.config.proyeccion.eventos||[];
  DB.config.proyeccion.eventos.push({anio,concepto,importe});
  renderProy(); scheduleSave();
}
/* ============ Reembolsables ============ */
/* Adelantos que se recuperan integros por transferencia. NO son un almacen aparte: son
   MOVIMIENTOS con la marca `reemb`. Esta vista es solo eso, una vista sobre ellos —por eso no
   puede haber doble conteo—. El numero que manda es el SALDO PENDIENTE, que es literalmente el
   importe de la proxima transferencia. Una transferencia salda VARIOS adelantos a la vez, asi que
   NO se empareja apunte con apunte: se lleva un saldo con signo. */
function reembMovs(){ return (DB.movimientos||[]).filter(function(m){ return m && m.reemb; }); }
function _reembEsAdel(m){ return (m&&m.tipo)!=='ingreso'; }   /* gasto = adelanto · ingreso = reembolso */
function amaliaSorted(){ return reembMovs().slice().sort(function(a,b){ var x=a.fecha||'',y=b.fecha||''; return x<y?-1:x>y?1:0; }); }
function amaliaSaldo(){ var s=0; reembMovs().forEach(function(m){ s += _reembEsAdel(m)? num(m.importe) : -num(m.importe); }); return s; }
function _amaFmt(v){ return fmt(Math.abs(num(v))<0.005?0:num(v)); }
function setAmaTipo(t){ var h=$('#amaTipo'); if(h)h.value=t; $$('#amaTipoSeg button').forEach(function(b){ b.classList.toggle('on',b.dataset.t===t); }); }

/* Migracion unica: los apuntes del almacen antiguo (DB.amalia) pasan a ser movimientos marcados.
   Si el adelanto YA estaba apuntado como movimiento —mismo dia e mismo importe— no se duplica:
   se marca el que existe, con lo que ademas deja de inflar el gasto de ese mes.
   NO destructiva: DB.amalia se conserva como copia. Idempotente por DB.config.migReemb. */
function migrarReembolsables(){
  DB.config=DB.config||{};
  if(DB.config.migReemb) return null;
  var viejos=DB.amalia||[];
  DB.movimientos=DB.movimientos||[];
  var creados=0, marcados=0;
  var idx={};
  DB.movimientos.forEach(function(m){
    if(m.reemb) return;
    var k=(m.fecha||'')+'|'+(Math.round(num(m.importe)*100)/100);
    (idx[k]=idx[k]||[]).push(m);
  });
  viejos.forEach(function(e){
    var imp=num(e.importe); if(!e.fecha||!imp) return;
    var esAdel=(e.tipo!=='reembolso');
    var k=(e.fecha||'')+'|'+(Math.round(imp*100)/100);
    var cand=(idx[k]||[]).filter(function(m){ return (m.tipo==='ingreso')!==esAdel; });
    if(cand.length){ var mm=cand[0]; mm.reemb=true; if(e.nota&&!mm.nota)mm.nota=e.nota;
      /* un reembolsable no se clasifica: se le quitan comercio, categoria y detalle */
      mm.comercio=''; mm.detalle=''; mm.categoriaId=''; marcados++; return; }
    DB.movimientos.push({ id:(typeof uid==='function'?uid():'r'+Math.random().toString(36).slice(2,10)),
      fecha:e.fecha, concepto:e.concepto||'Reembolsable', comercio:'', detalle:'',
      categoriaId:'', titular:'Dos', tipo:(esAdel?'gasto':'ingreso'), importe:imp,
      reemb:true, nota:e.nota||'' });
    creados++;
  });
  DB.config.migReemb=1;
  return {creados:creados, marcados:marcados, total:viejos.length};
}

function renderAmalia(){
  wireAllSuggests();
  var fE=$('#amaFecha'); if(fE && !fE.value) fE.value=new Date()._isoL();
  var movs=reembMovs();
  var tG=0,tR=0; movs.forEach(function(m){ if(_reembEsAdel(m))tG+=num(m.importe); else tR+=num(m.importe); });
  var saldo=tG-tR, settled=Math.abs(saldo)<0.005, n=movs.length;
  var hero=$('#amaHero');
  if(hero) hero.innerHTML=
    '<div><div class="big">'+(settled?'Nada que transferir':'Próxima transferencia')+'</div><div class="amt">'+_amaFmt(saldo)+'</div>'+
    '<div class="st">'+(settled?'todo saldado ahora mismo':'es lo que hay que transferir para saldarlo')+'</div></div>'+
    (settled?'<div class="settled">✓ saldado</div>':'')+
    '<div class="spacer"></div><div class="ama-minis">'+
    '<div class="ama-mini"><div class="l">Adelantado</div><div class="v">'+fmt(tG)+'</div></div>'+
    '<div class="ama-mini"><div class="l">Reembolsado</div><div class="v">'+fmt(tR)+'</div></div>'+
    '<div class="ama-mini"><div class="l">Apuntes</div><div class="v">'+n+'</div></div></div>';
  var chrono=amaliaSorted(); var run=0; var salMap={};
  chrono.forEach(function(m){ run += _reembEsAdel(m)? num(m.importe):-num(m.importe); salMap[m.id]=run; });
  var txt=(($('#amaBuscar')||{}).value||'').toLowerCase().trim();
  var ft=(($('#amaFtipo')||{}).value||'');
  var ord=(($('#amaOrden')||{}).value||'desc');
  var list=chrono.slice();
  if(ft) list=list.filter(function(m){ return (_reembEsAdel(m)?'gasto':'reembolso')===ft; });
  if(txt) list=list.filter(function(m){ return ((m.concepto||'')+' '+(m.nota||'')+' '+(m.detalle||'')).toLowerCase().indexOf(txt)>=0; });
  if(ord==='desc') list=list.reverse();
  var cnt=$('#amaCount'); if(cnt) cnt.textContent=list.length+' apuntes';
  if(!list.length){ $('#amaList').innerHTML='<div class="empty" style="padding:22px;text-align:center;color:#94a3b8">'+(n?'Sin apuntes con esos filtros.':'Todavía no hay ningún movimiento marcado como reembolsable. Se marcan en <b>Movimientos</b>, con la casilla del formulario.')+'</div>'; return; }
  $('#amaList').innerHTML=list.map(function(m){
    var g=_reembEsAdel(m); var signed=(g?'+':'−')+fmt(m.importe);
    var nota=(m.nota||m.detalle||'');
    return '<div class="ama-item" data-amaid="'+m.id+'">'
      +'<div class="ama-ih" data-amarow>'
      +'<span class="ama-arw">▶</span>'
      +'<span class="ama-fch">'+ddmmyyyy(m.fecha)+'</span>'
      +'<span class="ama-main">'+_infEsc(m.concepto||'—')+(nota?'<small>'+_infEsc(nota)+'</small>':'')+'</span>'
      +'<span class="ama-tp"><span class="ama-tag '+(g?'g':'r')+'">'+(g?'Adelanto':'Reembolso')+'</span></span>'
      +'<span class="ama-imp '+(g?'g':'r')+'">'+signed+'</span>'
      +'<span class="ama-sal">'+_amaFmt(salMap[m.id])+'</span>'
      +'</div>'
      +'<div class="ama-b">'
      +'<div class="ama-dets">'
      +'<div class="d"><span>Nota</span>'+(nota?_infEsc(nota):'—')+'</div>'
      +'<div class="d"><span>Saldo tras el apunte</span>'+_amaFmt(salMap[m.id])+'</div>'
      +'</div>'
      +'<div class="ama-acts">'
      +'<button class="btn ghost sm" data-editama="'+m.id+'">✎ Editar</button>'
      +'<button class="btn danger sm" data-delama="'+m.id+'">🗑 Eliminar</button>'
      +'</div></div></div>';
  }).join('');
}
function resetAmaForm(){
  $('#amaId').value=''; $('#amaConcepto').value=''; $('#amaImporte').value=''; $('#amaNota').value='';
  setAmaTipo('gasto'); $('#amaAdd').textContent='Añadir apunte'; var c=$('#amaCancel'); if(c)c.style.display='none';
}
function editAmalia(id){
  var m=reembMovs().find(function(x){return x.id===id;}); if(!m)return;
  $('#amaId').value=m.id; $('#amaFecha').value=m.fecha||''; $('#amaConcepto').value=m.concepto||'';
  $('#amaImporte').value=m.importe; $('#amaNota').value=m.nota||m.detalle||'';
  setAmaTipo(_reembEsAdel(m)?'gasto':'reembolso');
  $('#amaAdd').textContent='Guardar cambios'; var c=$('#amaCancel'); if(c)c.style.display='inline-block';
  var b=$('#blkAmaAdd'); if(b){ b.classList.add('open'); b.scrollIntoView({behavior:'smooth',block:'start'}); }
}
/* El alta rapida de esta pestana crea un MOVIMIENTO marcado: un solo sitio donde viven los datos. */
function addAmalia(){
  var fecha=$('#amaFecha').value; if(!fecha){alert('Pon una fecha');return;}
  var importe=num($('#amaImporte').value); if(!importe){alert('Pon un importe');return;}
  var esAdel=($('#amaTipo').value!=='reembolso');
  DB.movimientos=DB.movimientos||[];
  var id=$('#amaId').value;
  var data={ fecha:fecha, concepto:$('#amaConcepto').value.trim()||(esAdel?'Adelanto':'Reembolso'),
             tipo:(esAdel?'gasto':'ingreso'), importe:importe, nota:$('#amaNota').value.trim(), reemb:true };
  if(id){ var ex=DB.movimientos.find(function(x){return x.id===id;}); if(ex)Object.assign(ex,data); }
  else { DB.movimientos.push(Object.assign({id:uid(),comercio:'',detalle:'',categoriaId:'',titular:'Dos'},data)); }
  resetAmaForm();
  renderAmalia(); if(typeof renderMovs==='function')renderMovs(); scheduleSave();
}
function importAmalia(file){ if(typeof pushSnapshot==='function')pushSnapshot('antes de importar reembolsables');
  file.text().then(function(txt){ var d; try{d=JSON.parse(txt);}catch(e){alert('JSON no válido');return;}
    var arr=Array.isArray(d)?d:(d.amalia||d.reembolsables||[]); if(!arr.length){alert('El archivo no contiene apuntes');return;}
    DB.movimientos=(DB.movimientos||[]).filter(function(m){return !m.reemb;});
    arr.forEach(function(e){ DB.movimientos.push({ id:uid(), fecha:e.fecha, concepto:e.concepto||'Reembolsable',
      comercio:'', detalle:'', categoriaId:'', titular:'Dos',
      tipo:(e.tipo==='reembolso'||e.tipo==='ingreso')?'ingreso':'gasto', importe:num(e.importe),
      reemb:true, nota:e.nota||'' }); });
    renderAmalia(); if(typeof renderMovs==='function')renderMovs(); saveNow();
    alert('Importados '+arr.length+' apuntes reembolsables.'); });
}
const R4_RET=0.19; // retención fiscal sobre plusvalía (España, primer tramo)
function r4DesdeRetencion(ret){ ret=num(ret); if(ret<=0) return {retencion:0,bruto:0,neto:0}; const bruto=ret/R4_RET; return {retencion:ret,bruto,neto:bruto-ret}; }
function easySorted(){ return [...(DB.easy||[])].sort((a,b)=> (a.fecha||'')<(b.fecha||'')?-1:(a.fecha||'')>(b.fecha||'')?1:0); }
// === Asignación por clase de activo (asset allocation) + rebalanceo ===
function addClase(){ DB.asignacion=DB.asignacion||[]; DB.asignacion.push({id:'k'+Math.random().toString(36).slice(2,9),nombre:'Nueva clase',actual:0,objetivo:0}); if(typeof saveNow==='function')saveNow(); renderAsignacion(); }
function autorellenarAsignacion(){ DB.asignacion=DB.asignacion||[]; const find=n=>DB.asignacion.find(c=>(c.nombre||'').toLowerCase()===n.toLowerCase());
  const snaps=(typeof patSnaps==='function')?patSnaps():[]; const last=snaps[snaps.length-1]; let ef=0; if(last)(last.lineas||[]).forEach(l=>ef+=num(l.ef));
  const rv=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001).reduce((s,p)=>s+p.acciones*num(p.precioActual),0);
  const setC=(n,val)=>{ let c=find(n); if(!c){ c={id:'k'+Math.random().toString(36).slice(2,9),nombre:n,actual:0,objetivo:0}; DB.asignacion.push(c); } c.actual=Math.round(val); };
  if(ef>0)setC('Efectivo',ef); if(rv>0)setC('Renta variable',rv);
  if(typeof saveNow==='function')saveNow(); renderAsignacion(); }
function renderAsignacion(){ const el=$('#asignBody'); if(!el)return; const cs=DB.asignacion=DB.asignacion||[];
  const total=cs.reduce((s,c)=>s+num(c.actual),0); const totObj=cs.reduce((s,c)=>s+num(c.objetivo),0);
  const rows=cs.map(c=>{ const act=num(c.actual),obj=num(c.objetivo); const actPct=total>0?act/total*100:0; const objEur=total*obj/100; const aMover=objEur-act; const desvPp=actPct-obj;
    const off=obj>0&&Math.abs(desvPp)>5; const col=off?(desvPp>0?'#dc2626':'#d97706'):'#16a34a';
    return `<tr>
      <td><input class="anaInp" data-asign="${c.id}|nombre" value="${(c.nombre||'').replace(/"/g,'&quot;')}" style="width:150px"></td>
      <td class="num"><input type="number" class="anaInp" data-asign="${c.id}|actual" value="${act||''}" style="width:105px;text-align:right"></td>
      <td class="num">${actPct.toFixed(1)}%</td>
      <td class="num"><input type="number" class="anaInp" data-asign="${c.id}|objetivo" value="${obj||''}" style="width:62px;text-align:right"> %</td>
      <td class="num" style="color:${col}">${desvPp>=0?'+':''}${desvPp.toFixed(1)} pp</td>
      <td class="num">${fmt(objEur)}</td>
      <td class="num" style="color:${aMover>=0?'#16a34a':'#dc2626'};font-weight:600">${aMover>=0?'+':''}${fmt(aMover)}</td>
      <td><button class="btn danger sm" data-asigndel="${c.id}">✕</button></td>
    </tr>`; }).join('');
  el.innerHTML=`<div class="toolbar" style="margin-bottom:8px;gap:8px;flex-wrap:wrap"><button class="btn sm" id="asignAdd">+ Clase</button><button class="btn ghost sm" id="asignAuto">Autorrellenar (Efectivo + R.Variable)</button></div>`+(cs.length?`<div style="overflow:auto"><table style="font-size:12px"><thead><tr><th>Clase de activo</th><th class="num">Actual €</th><th class="num">% actual</th><th class="num">% objetivo</th><th class="num">Desviación</th><th class="num">Objetivo €</th><th class="num">A mover</th><th></th></tr></thead><tbody>${rows}<tr style="font-weight:700;background:#eef2f7"><td>TOTAL</td><td class="num">${fmt(total)}</td><td class="num">100%</td><td class="num ${Math.abs(totObj-100)<0.5?'':'neg'}">${totObj.toFixed(0)}%</td><td></td><td></td><td></td><td></td></tr></tbody></table></div><div class="sub" style="margin-top:6px">Rellena <b>Actual €</b> y <b>% objetivo</b> de cada clase. "A mover" = objetivo − actual (verde = aportar/comprar en esa clase; rojo = reducir). Desviación en rojo si te alejas más de 5 puntos del objetivo. ${Math.abs(totObj-100)>=0.5?'<b style="color:#dc2626">⚠ Los % objetivo deberían sumar 100 (ahora '+totObj.toFixed(0)+'%).</b>':''}</div>`:'<div class="empty">Sin clases. Pulsa «Autorrellenar» para partir de Efectivo + Renta variable, o «+ Clase» y añade Renta fija, Inmuebles, Fondos, Oro…</div>');
}
// === Fotos de asignación: congela el reparto por clase en una fecha para ver la evolución ===
function _afEsc(s){ return (''+s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function guardarFotoAsign(){
  const cs=(DB.asignacion||[]);
  if(!cs.length || cs.reduce((s,c)=>s+num(c.actual),0)<=0){ if(typeof showToast==='function')showToast('Rellena antes el «Actual €» de tus clases de activo en la tabla de arriba.',null,null,3800); return; }
  const total=cs.reduce((s,c)=>s+num(c.actual),0);
  const fecha=new Date()._isoL();
  DB.asignacionFotos=(DB.asignacionFotos||[]).filter(f=>f.fecha!==fecha); // una foto por día: reemplaza la de hoy
  DB.asignacionFotos.push({ id:'af'+Math.random().toString(36).slice(2,9), fecha:fecha, total:total, clases:cs.map(c=>({nombre:(c.nombre||'—'), actual:num(c.actual)})) });
  if(typeof saveNow==='function')saveNow();
  renderAsignFotos();
  if(typeof showToast==='function')showToast('📸 Foto de asignación guardada ('+ddmmyyyy(fecha)+')',null,null,2500);
}
function renderAsignFotos(){
  const el=document.getElementById('asignFotosBody'); if(!el) return;
  const info=document.getElementById('asignFotoInfo');
  const fotos=(DB.asignacionFotos=DB.asignacionFotos||[]).slice().sort((a,b)=>(a.fecha<b.fecha?-1:(a.fecha>b.fecha?1:0)));
  if(!fotos.length){ el.innerHTML='<div class="empty" style="padding:22px">Aún no hay fotos. Pulsa «📸 Guardar foto de hoy» para empezar a registrar la evolución de tu asignación.</div>'; if(info)info.textContent=''; return; }
  // Columnas = nombres de clase; orden según la foto más reciente + extras de fotos antiguas
  const cols=[]; const seen={};
  fotos[fotos.length-1].clases.forEach(c=>{ if(!seen[c.nombre]){seen[c.nombre]=1; cols.push(c.nombre);} });
  fotos.forEach(f=>f.clases.forEach(c=>{ if(!seen[c.nombre]){seen[c.nombre]=1; cols.push(c.nombre);} }));
  const PAL=['#2563eb','#16a34a','#7c3aed','#d97706','#0891b2','#db2777','#65a30d','#0d9488','#9333ea','#e11d48','#f59e0b','#475569'];
  const col={}; cols.forEach((n,i)=>col[n]=PAL[i%PAL.length]);
  const totOf=f=>f.total||f.clases.reduce((s,c)=>s+num(c.actual),0);
  const pctOf=(f,n)=>{ const t=totOf(f); const c=f.clases.find(x=>x.nombre===n); if(!c)return null; return t>0?num(c.actual)/t*100:0; };
  const eurOf=(f,n)=>{ const c=f.clases.find(x=>x.nombre===n); return c?num(c.actual):null; };
  const mix=f=>'<div class="afmix">'+cols.map(n=>{const p=pctOf(f,n);return p?`<i style="width:${p}%;background:${col[n]}"></i>`:'';}).join('')+'</div>';
  const dlt=(f,prev,n)=>{ if(!prev)return ''; const p=pctOf(f,n),pp=pctOf(prev,n); if(p==null||pp==null)return ''; const d=p-pp; const cls=d>0.05?'up':(d<-0.05?'dn':'eq'); const s=d>0.05?'▲':(d<-0.05?'▼':'·'); return `<span class="afdelta ${cls}">${s} ${d>0?'+':''}${d.toFixed(0)}pp</span>`; };
  const leg='<div class="afleg">'+cols.map(n=>`<span><i style="background:${col[n]}"></i>${_afEsc(n)}</span>`).join('')+'</div>';
  const head='<tr><th>Fecha</th>'+cols.map(n=>`<th class="afnum">${_afEsc(n)}</th>`).join('')+'<th class="afnum">Mezcla</th><th class="afnum">Total</th><th></th></tr>';
  let rows='', mob='';
  for(let i=fotos.length-1;i>=0;i--){
    const f=fotos[i], prev=i>0?fotos[i-1]:null, last=i===fotos.length-1;
    rows+=`<tr class="${last?'aflast':''}"><td class="affecha">${ddmmyyyy(f.fecha)}${last?' <span class="afmini">· última</span>':''}</td>`;
    cols.forEach(n=>{ const p=pctOf(f,n); if(p==null){ rows+='<td class="afnum afmuted">—</td>'; return; } rows+=`<td class="afnum"><span class="afpct">${p.toFixed(0)}%</span><span class="afeur">${fmt(eurOf(f,n))}</span>${dlt(f,prev,n)}</td>`; });
    rows+=`<td class="afnum">${mix(f)}</td><td class="afnum aftot">${fmt(totOf(f))}</td><td><button class="btn danger sm" data-asignfotodel="${f.id}">✕</button></td></tr>`;
    mob+=`<div class="afcard ${last?'aflastp':''}"><div class="afcard-h"><span class="afd">${ddmmyyyy(f.fecha)}</span>${last?'<span class="afmini">última</span>':''}<span class="aft">${fmt(totOf(f))}</span><button class="btn danger sm" data-asignfotodel="${f.id}" style="margin-left:4px">✕</button></div>${mix(f)}`;
    cols.forEach(n=>{ const p=pctOf(f,n); if(p==null)return; let dt='—',dc='eq'; if(prev){const pp=pctOf(prev,n); if(pp!=null){const d=p-pp; dc=d>0.05?'up':(d<-0.05?'dn':'eq'); dt=`${d>0?'+':''}${d.toFixed(0)}pp`;}} mob+=`<div class="afrow"><span class="afdot" style="background:${col[n]}"></span><span class="afn">${_afEsc(n)}</span><span class="afp">${p.toFixed(0)}%</span><span class="afdl afdelta ${dc}">${dt}</span></div>`; });
    mob+='</div>';
  }
  el.innerHTML=leg+'<div class="afdesk"><table class="aftbl"><thead>'+head+'</thead><tbody>'+rows+'</tbody></table></div><div class="afmob">'+mob+'</div>';
  if(info)info.textContent=fotos.length+' foto'+(fotos.length>1?'s':'')+' · desde '+ddmmyyyy(fotos[0].fecha);
}
// === Metas financieras: objetivo € + fecha → progreso y ahorro mensual necesario ===
function addMeta(){ DB.metas=DB.metas||[]; DB.metas.push({id:'m'+Math.random().toString(36).slice(2,9),nombre:'Nueva meta',objetivo:0,fecha:'',actual:0,aporte:0}); if(typeof saveNow==='function')saveNow(); renderMetas(); }
function metaCalc(m){ const now=new Date(); const obj=num(m.objetivo),act=num(m.actual),ap=num(m.aporte); const falta=Math.max(0,obj-act); const prog=obj>0?Math.min(1,act/obj):0;
  let mesesRest=null; if(m.fecha){ const d=new Date(m.fecha+'T00:00:00'); if(!isNaN(d.getTime()))mesesRest=(d.getFullYear()-now.getFullYear())*12+(d.getMonth()-now.getMonth()); }
  const apNec=(mesesRest!=null&&mesesRest>0)?falta/mesesRest:(falta<=0?0:null);
  let estim=''; if(falta>0&&ap>0){ const mm=Math.ceil(falta/ap); const de=new Date(now); de.setMonth(de.getMonth()+mm); estim=de._isoL().slice(0,7); }
  return {obj,act,ap,falta,prog,mesesRest,apNec,estim}; }
function _metaEstado(c){ let etxt='—',ecol='#64748b';
  if(c.falta<=0&&c.obj>0){ etxt='✓ conseguida'; ecol='#16a34a'; }
  else if(c.mesesRest!=null&&c.mesesRest<=0){ etxt='fecha vencida'; ecol='#dc2626'; }
  else if(c.apNec!=null){ if(c.ap>0){ if(c.ap>=c.apNec-0.005){ etxt='en camino'; ecol='#16a34a'; } else { etxt='aporte corto'; ecol='#dc2626'; } } else { etxt='pon '+fmt(c.apNec)+'/mes'; ecol='#d97706'; } }
  return {etxt,ecol}; }
function renderMetas(){ const el=$('#metasBody'); if(!el)return; const metas=DB.metas=DB.metas||[];
  const explainHTML='<div class="mt-explain">Tus <b>objetivos de ahorro</b> con importe y fecha (entrada de casa, coche, viaje, jubilación…). Tú pones el <b>objetivo</b>, la <b>fecha</b> y lo que llevas <b>ahorrado</b>; la app calcula el <b>progreso</b>, cuánto <b>apartar cada mes</b> para llegar a tiempo y, con tu aporte previsto, <b>cuándo llegarías</b> y si vas en camino.</div>';
  const toolbarHTML='<div class="toolbar" style="margin:0 0 10px"><button class="btn sm" id="metaAdd">+ Meta</button></div>';
  if(!metas.length){ el.innerHTML=explainHTML+toolbarHTML+'<div class="empty">Sin metas. Pulsa «+ Meta» para crear una (entrada de casa, coche, jubilación, viaje…).</div>'; return; }
  const totObj=metas.reduce((s,m)=>s+num(m.objetivo),0), totAct=metas.reduce((s,m)=>s+num(m.actual),0); const gProg=totObj?totAct/totObj:0;
  const kpisHTML='<div class="mt-kpis">'
    +`<div class="k"><div class="l">Objetivo total</div><div class="v">${fmt(totObj)}</div><div class="p">${metas.length} meta${metas.length===1?'':'s'}</div></div>`
    +`<div class="k"><div class="l">Ahorrado</div><div class="v">${fmt(totAct)}</div><div class="p">${(gProg*100).toFixed(0)}% del total</div></div>`
    +`<div class="k hero"><div class="l">Falta por ahorrar</div><div class="v">${fmt(Math.max(0,totObj-totAct))}</div><div class="p">para todas las metas</div></div>`
    +'</div>';
  const rows=metas.map(m=>{ const c=metaCalc(m); const {etxt,ecol}=_metaEstado(c);
    return `<tr>
      <td class="l"><input class="anaInp" data-meta="${m.id}|nombre" value="${(m.nombre||'').replace(/"/g,'&quot;')}" style="width:150px"></td>
      <td><input type="number" class="anaInp" data-meta="${m.id}|objetivo" value="${c.obj||''}" style="width:95px;text-align:right"></td>
      <td class="l"><input type="date" class="anaInp" data-meta="${m.id}|fecha" value="${m.fecha||''}" style="width:132px"></td>
      <td><input type="number" class="anaInp" data-meta="${m.id}|actual" value="${c.act||''}" style="width:95px;text-align:right"></td>
      <td style="min-width:140px"><div class="bar"><i style="width:${(c.prog*100).toFixed(0)}%;background:${c.prog>=1?'#16a34a':'#2563eb'}"></i></div><div class="pl">${(c.prog*100).toFixed(0)}% · falta ${fmt(c.falta)}</div></td>
      <td>${c.mesesRest!=null?c.mesesRest:'—'}</td>
      <td><input type="number" class="anaInp" data-meta="${m.id}|aporte" value="${c.ap||''}" placeholder="${c.apNec!=null?Math.round(c.apNec):''}" style="width:85px;text-align:right"></td>
      <td>${c.apNec!=null?fmt(c.apNec):'—'}</td>
      <td class="l" style="color:${ecol};font-size:11.5px;white-space:nowrap">${etxt}${c.estim?'<br><span class="muted">llegas '+c.estim+'</span>':''}</td>
      <td class="l"><button class="btn danger sm" data-metadel="${m.id}">✕</button></td>
    </tr>`; }).join('');
  const deskHTML='<div class="mt-desk"><table><thead><tr><th>Meta</th><th>Objetivo</th><th>Fecha</th><th>Ahorrado</th><th>Progreso</th><th>Meses</th><th>Aporte/mes</th><th>Necesario</th><th>Estado</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  const mcards=metas.map(m=>{ const c=metaCalc(m); const {etxt,ecol}=_metaEstado(c);
    return `<div class="mcard"><div class="mc-h"><input class="anaInp mc-nm" data-meta="${m.id}|nombre" value="${(m.nombre||'').replace(/"/g,'&quot;')}"><button class="btn danger sm" data-metadel="${m.id}">✕</button></div>
    <div class="bar big"><i style="width:${(c.prog*100).toFixed(0)}%;background:${c.prog>=1?'#16a34a':'#2563eb'}"></i></div>
    <div class="pl2">${(c.prog*100).toFixed(0)}% · falta ${fmt(c.falta)} · <span style="color:${ecol};font-weight:700">${etxt}</span></div>
    <div class="mg"><label class="m"><span>Objetivo</span><input type="number" class="anaInp" data-meta="${m.id}|objetivo" value="${c.obj||''}"></label><label class="m"><span>Fecha</span><input type="date" class="anaInp" data-meta="${m.id}|fecha" value="${m.fecha||''}"></label><label class="m"><span>Ahorrado</span><input type="number" class="anaInp" data-meta="${m.id}|actual" value="${c.act||''}"></label><label class="m"><span>Aporte/mes</span><input type="number" class="anaInp" data-meta="${m.id}|aporte" value="${c.ap||''}" placeholder="${c.apNec!=null?Math.round(c.apNec):''}"></label></div>
    <div class="mt-info">Necesario/mes: <b>${c.apNec!=null?fmt(c.apNec):'—'}</b>${c.mesesRest!=null?' · '+c.mesesRest+' meses':''}${c.estim?' · a tu ritmo llegas <b>'+c.estim+'</b>':''}</div></div>`; }).join('');
  const mobHTML='<div class="mt-mob">'+mcards+'</div>';
  const legendHTML='<div class="mt-legend"><div class="lt">¿Qué significa cada valor?</div><dl><dt>Objetivo</dt><dd>La cantidad total que quieres reunir para esa meta.</dd><dt>Fecha</dt><dd>Cuándo quieres tenerla lista. Vacía = no se calculan meses ni aporte necesario.</dd><dt>Ahorrado</dt><dd>Lo que llevas guardado. <b>Lo actualizas tú</b>.</dd><dt>Progreso</dt><dd>Qué parte del objetivo ya tienes (ahorrado ÷ objetivo) y cuánto falta.</dd><dt>Meses</dt><dd>Los que quedan hasta la fecha objetivo.</dd><dt>Aporte/mes</dt><dd>Lo que prevés apartar cada mes (lo pones tú).</dd><dt>Necesario</dt><dd>Lo que <b>deberías</b> apartar al mes para llegar a tiempo: lo que falta ÷ meses restantes.</dd><dt>Estado</dt><dd><b style="color:#16a34a">En camino</b> si tu aporte cubre el necesario; <b style="color:#dc2626">aporte corto</b> si no; y a qué mes llegarías a tu ritmo.</dd></dl></div>';
  el.innerHTML=explainHTML+kpisHTML+toolbarHTML+deskHTML+mobHTML+legendHTML;
}
function setR4Tipo(t){ var h=$('#r4Tipo'); if(h)h.value=t; $$('#r4TipoSeg button').forEach(function(b){ b.classList.toggle('on',b.dataset.t===t); }); var rw=$('#r4NetoWrap'); if(rw)rw.style.display=(t==='retirada'?'':'none'); }
function renderFondoR4(){
  try{ if(typeof r4ExtMontar==='function') r4ExtMontar(); }catch(e){}
  const fE=$('#r4Fecha'); if(fE && !fE.value) fE.value=new Date()._isoL();
  const asc=easySorted();
  const Y=new Date().getFullYear();
  let inv=0, valorAct=null, valorFecha='', netoAnio=0, brutoAnio=0, netoTot=0;
  const acumMap={}, plusMap={};
  asc.forEach(e=>{ inv += e.tipo==='retirada'? -num(e.importe): num(e.importe); acumMap[e.id]=inv;
    const val=(e.valor!=null&&e.valor!=='')?num(e.valor):null; plusMap[e.id]=(val!=null)?val-inv:null;
    if(val!=null){ valorAct=val; valorFecha=e.fecha||''; }
    if(e.tipo==='retirada' && e.neto!=null && e.neto!==''){ const n=num(e.neto), b=num(e.bruto); netoTot+=n; if((e.fecha||'').slice(0,4)===String(Y)){ netoAnio+=n; brutoAnio+=b; } }
  });
  const plusv=(valorAct!=null)?valorAct-inv:null;
  /* [09-sep-2026] LAS TARJETAS TIENEN QUE CONTAR LA VIDA DEL FONDO, NO UN TROZO.
     Las cuatro de antes respondian a dos preguntas y media: «Saldo aportado» se llamaba asi
     pero era el COSTE de lo que queda dentro (habia aportado 54.964 EUR, no 10.042), y
     «Plusvalia latente» ensenaba 28 EUR cuando lo ganado eran 113. Un vistazo rapido salia
     con una idea equivocada, que es peor que no tener tarjeta.
     Con extracto de R4 guardado, cada tarjeta responde a UNA pregunta: cuanto tengo, cuanto
     he ganado, a que ritmo y como va el ano. Sin extracto se deja lo de antes: mejor la
     cuenta corta que una invencion. */
  const _ext=(typeof r4ExtCalcGuardado==='function')?r4ExtCalcGuardado():null;
  const cardEl=$('#r4Cards');
  if(cardEl && _ext){
    const _aV=_ext.ventas.filter(v=>(v.fecha||'').slice(0,4)===String(Y));
    const _aB=_aV.reduce((a,v)=>a+v.bruta,0), _aR=_aV.reduce((a,v)=>a+v.reten,0);
    const _mm=Math.round(_ext.dias/30.44);
    /* [29-sep-2026 · arreglo 10] Las tarjetas leen SOLO el extracto. Si después anotaste movimientos
       a mano (p. ej. la retirada del 11-sep), el «Valor del fondo» enseñaba un saldo que ya no existe.
       Aviso en rojo con cuántos hay y el último valor anotado; la cifra buena llega al pegar otro extracto. */
    const _post=asc.filter(e=>(e.fecha||'')>(_ext.hasta||''));
    let _avPost='';
    if(_post.length){
      const _nR=_post.filter(e=>e.tipo==='retirada'&&num(e.importe)>0).reduce((a,e)=>a+num(e.importe),0);
      const _nA=_post.filter(e=>e.tipo!=='retirada'&&num(e.importe)>0).reduce((a,e)=>a+num(e.importe),0);
      const _uv=_post.filter(e=>e.valor!=null&&e.valor!=='').slice(-1)[0];
      _avPost='<div style="grid-column:1/-1;background:#fee2e2;border:1px solid #fecaca;color:#991b1b;border-radius:10px;padding:8px 12px;font-size:12.5px">⚠ Hay <b>'+_post.length+' movimiento'+(_post.length===1?'':'s')+'</b> anotado'+(_post.length===1?'':'s')+' después del extracto ('+ddmmyyyy(_ext.hasta)+')'
        +(_nR?' · retiradas '+fmt(_nR):'')+(_nA?' · aportaciones '+fmt(_nA):'')
        +(_uv?' · último valor anotado <b>'+fmt(num(_uv.valor))+'</b> al '+ddmmyyyy(_uv.fecha):'')
        +'. Estas tarjetas <b>no los cuentan</b>: pega un extracto nuevo de R4 para ponerlas al día.</div>';
    }
    cardEl.innerHTML=_avPost+
      '<div class="r4-kpi"><div class="l">Valor del fondo</div><div class="v">'+fmt(_ext.valor)+'</div><div class="s">al '+ddmmyyyy(_ext.hasta)+' · coste '+fmt(_ext.coste)+'</div></div>'+
      '<div class="r4-kpi"><div class="l">Ganancia total (bruta)</div><div class="v pos">+'+fmt(_ext.bruta)+'</div><div class="s">'+fmt(_ext.realizada)+' retirada + '+fmt(_ext.latente)+' dentro · retenido '+fmt(_ext.reten)+'</div></div>'+
      '<div class="r4-kpi"><div class="l">Rentabilidad</div><div class="v '+((_ext.pctAnual||0)>=0?'pos':'neg')+'">'+(_ext.pctAnual!=null?(_ext.pctAnual.toFixed(2)+' %'):'—')+'</div><div class="s">anual, sobre '+fmt(_ext.saldoMedio)+' de saldo medio en '+_mm+' meses</div></div>'+
      '<div class="r4-kpi"><div class="l">Realizado en '+Y+'</div><div class="v '+(_aB>=0?'pos':'neg')+'">'+(_aB>=0?'+':'')+fmt(_aB)+'</div><div class="s">'+_aV.length+' reembolso'+(_aV.length===1?'':'s')+' · retenido '+fmt(_aR)+'</div></div>';
  } else if(cardEl) cardEl.innerHTML=
    '<div class="r4-kpi"><div class="l">Valor del fondo</div><div class="v">'+(valorAct!=null?fmt(valorAct):'—')+'</div><div class="s">'+(valorFecha?('al '+ddmmyyyy(valorFecha)):'sin valor registrado')+'</div></div>'+
    '<div class="r4-kpi"><div class="l">Saldo aportado (neto)</div><div class="v">'+fmt(inv)+'</div><div class="s">'+(DB.easy||[]).length+' movimientos</div></div>'+
    '<div class="r4-kpi"><div class="l">Plusvalía latente</div><div class="v '+(plusv!=null?(plusv>=0?'pos':'neg'):'')+'">'+(plusv!=null?((plusv>=0?'+':'')+fmt(plusv)):'—')+'</div><div class="s">'+(plusv!=null&&inv>0?((plusv/inv>=0?'+':'')+(plusv/inv*100).toFixed(2)+'%'):'')+'</div></div>'+
    '<div class="r4-kpi"><div class="l">Interés neto '+Y+'</div><div class="v '+(netoAnio>=0?'pos':'neg')+'">'+(netoAnio>=0?'+':'')+fmt(netoAnio)+'</div><div class="s">bruto '+fmt(brutoAnio)+' · histórico '+fmt(netoTot)+'</div></div>';
  /* El sello dice de cuando es el extracto: sin el, uno de hace medio ano se confunde con
     uno de hoy y las tarjetas mienten sin que nada lo diga. */
  try{
    const _g=(typeof r4ExtGuardado==='function')?r4ExtGuardado():null;
    const _sel=document.getElementById('r4ExtSello'), _del=document.getElementById('r4ExtDel');
    if(_sel) _sel.textContent=_g?('extracto al '+ddmmyyyy(_ext.hasta)+' · '+_g.movs.length+' apuntes'):'sin extracto';
    if(_del) _del.style.display=_g?'':'none';
  }catch(e){}
  const listEl=$('#r4List'); if(!listEl) return;
  const txt=(($('#r4Buscar')||{}).value||'').toLowerCase().trim();
  const ft=(($('#r4Ftipo')||{}).value||'');
  let list=asc.slice();
  if(ft) list=list.filter(e=>e.tipo===ft);
  if(txt) list=list.filter(e=>(ddmmyyyy(e.fecha)||'').toLowerCase().indexOf(txt)>=0 || (e.fecha||'').indexOf(txt)>=0);
  const ord=(($('#r4Orden')||{}).value||'desc');
  if(ord==='desc') list=list.slice().reverse();
  const cnt=$('#r4Count'); if(cnt)cnt.textContent=list.length+' movimientos';
  if(!list.length){ listEl.innerHTML='<div class="empty" style="padding:22px;text-align:center;color:#94a3b8">Sin movimientos con esos filtros.</div>'; return; }
  listEl.innerHTML=list.map(e=>{
    const ap=e.tipo==='aportacion'; const esVal=num(e.importe)===0; const signed=esVal?'—':((ap?'+':'−')+fmt(num(e.importe)));
    const acum=acumMap[e.id], plus=plusMap[e.id];
    const val=(e.valor!=null&&e.valor!=='')?num(e.valor):null;
    return '<div class="r4-item" data-r4id="'+e.id+'"><div class="r4-ih" data-r4row="'+e.id+'">'+
      '<span class="r4-arw">▶</span>'+
      '<span class="r4-fch">'+ddmmyyyy(e.fecha)+'</span>'+
      '<span class="r4-tp"><span class="r4-tag '+(ap?'ap':'re')+'"'+(esVal?' style="background:#eef2ff;color:#4338ca"':'')+'>'+(esVal?'Valoración':(ap?'Aportación':'Retirada'))+'</span></span>'+
      '<span class="r4-imp '+(ap?'pos':'neg')+'"'+(esVal?' style="color:#94a3b8"':'')+'>'+signed+'</span>'+
      '<span class="r4-n">'+fmt(acum)+'</span>'+
      '<span class="r4-n">'+(val!=null?fmt(val):'—')+'</span>'+
      '<span class="r4-meta">Acum. '+fmt(acum)+' · Valor '+(val!=null?fmt(val):'—')+'</span>'+
      '</div><div class="r4-b"><div class="r4-dets">'+
        '<div class="d"><span>Plusvalía</span>'+(plus!=null?('<b class="'+(plus>=0?'pos':'neg')+'">'+(plus>=0?'+':'')+fmt(plus)+'</b>'):'—')+'</div>'+
        '<div class="d"><span>Retención</span>'+((e.retencion!=null&&e.retencion!=='')?fmt(num(e.retencion))+' €':'—')+'</div>'+
        '<div class="d"><span>Interés bruto</span>'+((e.bruto!=null&&e.bruto!=='')?fmt(num(e.bruto))+' €':'—')+'</div>'+
        '<div class="d"><span>Interés neto</span>'+((e.neto!=null&&e.neto!=='')?'<b class="pos">'+fmt(num(e.neto))+' €</b>':'—')+'</div>'+
      '</div><div class="r4-acts"><button class="btn ghost sm" data-editr4="'+e.id+'">✎ Editar</button><button class="btn danger sm" data-delr4="'+e.id+'">🗑 Eliminar</button></div></div></div>';
  }).join('');
}
function resetR4Form(){
  $('#r4Id').value=''; $('#r4Importe').value=''; $('#r4Valor').value=''; if($('#r4Ret'))$('#r4Ret').value=''; if($('#r4RetCalc'))$('#r4RetCalc').textContent='';
  setR4Tipo('aportacion'); $('#r4Add').textContent='Añadir movimiento'; var c=$('#r4Cancel'); if(c)c.style.display='none';
}
function editFondoR4(id){
  var e=(DB.easy||[]).find(x=>x.id===id); if(!e)return;
  $('#r4Id').value=e.id; $('#r4Fecha').value=e.fecha||''; $('#r4Importe').value=num(e.importe);
  $('#r4Valor').value=(e.valor!=null&&e.valor!=='')?num(e.valor):'';
  setR4Tipo(e.tipo==='retirada'?'retirada':'aportacion');
  if($('#r4Ret')) $('#r4Ret').value=(e.retencion!=null&&e.retencion!=='')?num(e.retencion):'';
  if($('#r4RetCalc')){ if(e.retencion){ var c=r4DesdeRetencion(e.retencion); $('#r4RetCalc').textContent=' → bruto '+fmt(c.bruto)+' · neto '+fmt(c.neto); } else $('#r4RetCalc').textContent=''; }
  $('#r4Add').textContent='Guardar cambios'; var cc=$('#r4Cancel'); if(cc)cc.style.display='inline-block';
  var b=$('#blkR4Add'); if(b){ b.classList.add('open'); b.scrollIntoView({behavior:'smooth',block:'start'}); }
}
function addFondoR4(){
  const fecha=$('#r4Fecha').value; if(!fecha){alert('Pon una fecha');return;}
  const importe=num($('#r4Importe').value);
  const valRaw=$('#r4Valor').value; const retRaw=$('#r4Ret')?$('#r4Ret').value:'';
  /* Se permite importe 0 siempre que se anote el valor del fondo: sirve para registrar solo la
     valoración en una fecha (la plusvalía = valor − aportado acumulado marca la rentabilidad
     acumulada en ese momento, sin aportar ni retirar). */
  if(!importe && valRaw===''){ alert('Pon un importe, o solo el valor del fondo para anotar la valoración (0 €)'); return; }
  const tipo=$('#r4Tipo').value==='retirada'?'retirada':'aportacion';
  DB.easy=DB.easy||[];
  const ret=(tipo==='retirada' && retRaw!=='' && num(retRaw)>0)?r4DesdeRetencion(retRaw):null;
  const id=$('#r4Id').value;
  if(id){ const ex=DB.easy.find(x=>x.id===id); if(ex){ ex.fecha=fecha; ex.tipo=tipo; ex.importe=Math.abs(importe);
      if(valRaw!=='') ex.valor=num(valRaw); else delete ex.valor;
      if(ret){ ex.retencion=ret.retencion; ex.bruto=ret.bruto; ex.neto=ret.neto; } else { delete ex.retencion; delete ex.bruto; delete ex.neto; } } }
  else { const mov={id:uid(),fecha,tipo,importe:Math.abs(importe)}; if(valRaw!=='') mov.valor=num(valRaw); if(ret){ mov.retencion=ret.retencion; mov.bruto=ret.bruto; mov.neto=ret.neto; } DB.easy.push(mov); }
  resetR4Form();
  renderFondoR4(); scheduleSave();
}
function importFondoR4(file){ if(typeof pushSnapshot==='function')pushSnapshot('antes de importar Fondo R4');
  file.text().then(txt=>{ let d; try{d=JSON.parse(txt);}catch(e){alert('JSON no válido');return;}
    const arr=Array.isArray(d)?d:(d.easy||d.movimientos||[]); if(!arr.length){alert('El archivo no contiene movimientos');return;}
    DB.easy=arr.map(e=>{ const m={id:uid(),fecha:e.fecha,tipo:(e.tipo==='retirada'?'retirada':'aportacion'),importe:Math.abs(num(e.importe))};
      if(e.valor!=null&&e.valor!=='') m.valor=num(e.valor);
      if(e.retencion!=null&&e.retencion!==''&&num(e.retencion)>0){ const c=r4DesdeRetencion(e.retencion); m.retencion=c.retencion; m.bruto=c.bruto; m.neto=c.neto; }
      else { if(e.bruto!=null&&e.bruto!=='') m.bruto=num(e.bruto); if(e.neto!=null&&e.neto!=='') m.neto=num(e.neto); }
      return m; });
    renderFondoR4(); saveNow(); alert('Importados '+DB.easy.length+' movimientos del Fondo R4.'); });
}
/* [C8 · 27-jul-2026] Aquí vivían renderPresExtras() y renderPresAnalisis(), 70 líneas que
   NADIE llamaba y que pintaban sobre contenedores desaparecidos del HTML (#presAnalisis,
   #ahorroWrap, #varGastoWrap). Eran ruido: al leer el fichero parecían parte del Presupuesto.
   Se retiran. Si alguna vez vuelven esos bloques, están en el historial de commits. */
function importPresupuesto(file){ if(typeof pushSnapshot==='function')pushSnapshot('antes de importar presupuesto');
  file.text().then(txt=>{ let d; try{d=JSON.parse(txt);}catch(e){alert('JSON no válido');return;}
    const arr=Array.isArray(d)?d:(d.presupuesto||[]); if(!arr.length){alert('El archivo no contiene presupuesto');return;}
    if(!confirm('Esto reemplazará el presupuesto actual (todos los años) por el del archivo. Tus movimientos no se tocan. ¿Continuar?')) return;
    const byName={}; DB.categorias.forEach(c=>byName[c.nombre.toLowerCase()]=c.id);
    function cid(n,grupo,tipo){ const k=(n||'').toLowerCase(); if(byName[k])return byName[k]; const id=uid(); DB.categorias.push({id,grupo:grupo||'Otros',nombre:n,tipo:tipo||'gasto'}); byName[k]=id; return id; }
    DB.presupuesto = arr.map(e=>({id:uid(),categoriaId:cid(e.nombre,e.grupo,e.tipo),importe:num(e.importe),frecuencia:e.frecuencia||'anual',metodoPago:e.metodoPago||'',renovacion:e.renovacion||'',anio:+e.anio}));
    fillCatSelects(); fillGrupoList(); renderAll(); saveNow(); alert('Presupuesto importado: '+DB.presupuesto.length+' entradas.');
  });
}
/* ============ Inversiones (operaciones) ============ */

/* ===== P4.2 · «El origen»: bloque dinámico «entonces → hoy» (solo lectura) ===== */
function renderOrigen(){
  var sec=document.getElementById('view-origen'); if(!sec) return;
  var host=document.getElementById('origenEval');
  var oldD=document.getElementById('origenDinamico'); if(oldD)oldD.remove();
  if(!renderOrigen._bound){ renderOrigen._bound=true;
    sec.addEventListener('click',function(ev){ var h=ev.target.closest('[data-orblk]'); if(!h)return; var b=document.getElementById(h.getAttribute('data-orblk')); if(b)b.classList.toggle('open'); });
  }
  if(!host) return;
  var snaps=(typeof patSnaps==='function')?patSnaps():[];
  var last=snaps.length?snapTot(snaps[snaps.length-1]):{ef:0,inv:0};
  var efHoy=num(last.ef), invHoy=num(last.inv), totHoy=efHoy+invHoy;
  var efPctHoy=totHoy>0?(efHoy/totHoy*100):0;
  var yr=(typeof baseYear==='function')?baseYear():new Date().getFullYear();
  var byId={}; (DB.categorias||[]).forEach(function(c){byId[c.id]=c;});
  var ingMes=0,gasAnu=0;
  (DB.categorias||[]).forEach(function(c){ if(c.tipo==='ingreso'){ var pp=(typeof presFor==='function')?presFor(c.id,yr):null; if(pp)ingMes+=mensual(pp); } });
  (DB.presupuesto||[]).filter(function(x){return pAnio(x)===yr;}).forEach(function(x){ var c=byId[x.categoriaId]; if(c&&c.tipo==='gasto')gasAnu+=anual(x); });
  var gasMes=gasAnu/12;
  var INI=102621.74, P={total:222000,ef:112000,rv:110000,efPct:50.5,ing:6830.68,gas:3457};
  var crec=INI>0?(totHoy/INI):0;
  var pctCumpl=P.total>0?(totHoy/P.total):0;
  var rumboCls,rumboTxt;
  if(pctCumpl>=1){rumboCls='';rumboTxt='Por delante del plan';}
  else if(pctCumpl>=0.9){rumboCls=' amber';rumboTxt='En línea con el plan';}
  else {rumboCls=' red';rumboTxt='Por detrás del plan';}
  function eur(v){return fmt(v);}
  function rowE(label,plan,hoy,higherBetter){ var d=hoy-plan; var fav=higherBetter?(d>=0):(d<=0); return '<tr><td>'+label+'</td><td class="num">'+eur(plan)+'</td><td class="num"><b>'+eur(hoy)+'</b></td><td class="num '+(fav?'pos':'neg')+'">'+(d>=0?'+':'')+fmt(d)+'</td></tr>'; }
  function rowP(label,plan,hoy){ var d=hoy-plan; return '<tr><td>'+label+'</td><td class="num">'+plan.toFixed(1)+'%</td><td class="num"><b>'+hoy.toFixed(1)+'%</b></td><td class="num">'+(d>=0?'+':'')+d.toFixed(1)+' pp</td></tr>'; }
  host.innerHTML=
    '<div class="et">Entonces → hoy · el plan frente a la realidad</div>'+
    '<div class="ed">Se calcula con tus datos actuales (patrimonio, ingresos y gastos del año '+yr+'). Solo lectura.</div>'+
    '<div class="or-growth">'+
      '<div class="or-gcard"><div class="l">Patrimonio en el origen (05/02/2019)</div><div class="v">'+eur(INI)+'</div></div>'+
      '<div class="or-gcard"><div class="l">Patrimonio hoy</div><div class="v">'+eur(totHoy)+'</div></div>'+
      '<div class="or-gcard"><div class="l">Crecimiento</div><div class="v">×'+crec.toFixed(2)+' · '+(crec>=1?'+':'')+((crec-1)*100).toFixed(0)+'%</div></div>'+
    '</div>'+
    '<div class="or-tw"><table class="or-evt"><thead><tr><th>Concepto</th><th class="num">Plan 2026</th><th class="num">Hoy</th><th class="num">&#916;</th></tr></thead><tbody>'+
      rowE('Patrimonio total',P.total,totHoy,true)+
      rowE('Efectivo',P.ef,efHoy,true)+
      rowE('R. Variable',P.rv,invHoy,true)+
      rowP('% Efectivo',P.efPct,efPctHoy)+
      rowE('Ingresos / mes',P.ing,ingMes,true)+
      rowE('Gastos / mes',P.gas,gasMes,false)+
    '</tbody></table></div>'+
    '<div style="margin-top:12px"><span class="or-badge'+rumboCls+'">'+rumboTxt+' &middot; '+(pctCumpl*100).toFixed(0)+'% del objetivo 2026</span></div>';
}


/* ═══════════ EXTRACTO DE RENTA 4 · el libro del fondo, tal cual lo da el banco ═══════════
   [09-sep-2026] POR QUE EXISTE.
   Los movimientos que se apuntan a mano en esta pestaña sirven para la caja —cuanto entra y
   cuanto sale— pero NO pueden dar la ganancia real, y esa noche se vio por que: al retirar,
   R4 vende participaciones por el capital MAS la plusvalia, y el apunte manual solo recoge
   el capital. La ganancia sale del fondo sin dejar rastro. Con 71 movimientos apuntados, el
   total que se podia deducir eran 28,47 EUR cuando la verdad son 113,70.

   Y ademas el apunte manual del interes se olvida: de los 16 reembolsos, dos se habian
   quedado sin `neto`. Un sistema que pide un dato a mano en cada operacion acaba perdiendo
   alguno; no es cuestion de cuidado.

   QUE HACE. Lee el extracto de «Operaciones de Fondos» de R4 pegado tal cual —con sus
   participaciones, su valor liquidativo y sus retenciones— y calcula la ganancia por FIFO,
   que es el criterio de Hacienda. El extracto NO sustituye a los movimientos: se guarda
   aparte, en `DB.easyExtracto`, y manda solo en las cifras de rentabilidad. Los apuntes
   siguen siendo suyos y nadie los toca.                                                    */

/* '1.063,491777' y '10,53' -> numero. Vacio o basura -> 0. */
function r4ExtNum(s){
  s=(''+(s==null?'':s)).replace(/\s|€/g,'');
  if(!s) return 0;
  var v=parseFloat(s.replace(/\./g,'').replace(',','.'));
  return isNaN(v)?0:v;
}
/* Una linea del extracto -> apunte. Devuelve null si no es una linea de datos. */
function r4ExtLinea(ln){
  var m=(''+ln).match(/^\s*(\d{2})\/(\d{2})\/(\d{4})\s+(VALORACI[ÓO]N|SUSCRIPCI[ÓO]N NUEVA|SUSCRIPCI[ÓO]N|REEMBOLSO TOTAL|REEMBOLSO)\s+(.*)$/i);
  if(!m) return null;
  var fecha=m[3]+'-'+m[2]+'-'+m[1];
  var con=m[4].toUpperCase().replace('Ó','O');
  var nums=((''+m[5]).replace(/EUR/gi,' ').match(/[\d.]+,\d+|\b\d+\b/g)||[]).map(r4ExtNum);
  var esVal=con.indexOf('VALORACION')===0;
  if(nums.length < (esVal?3:5)) return null;
  /* El orden del extracto es: participaciones · valor liquidativo · importe bruto ·
     comision · retencion · efectivo. La retencion se lee desde el FINAL (la penultima)
     para que siga saliendo bien el dia que R4 quite o anada una columna intermedia. */
  return {fecha:fecha,
          tipo: esVal?'valoracion':(con.indexOf('SUSCRIPCION')===0?'suscripcion':'reembolso'),
          part:nums[0], vl:nums[1],
          bruto: esVal?0:nums[2],
          reten: esVal?0:nums[nums.length-2],
          efectivo:nums[nums.length-1]};
}
function r4ExtParse(txt){
  var movs=[], lineas=(''+(txt||'')).split(/\r?\n/), ilegibles=0;
  for(var i=0;i<lineas.length;i++){
    var ln=lineas[i]; if(!ln.trim()) continue;
    var r=r4ExtLinea(ln);
    if(r) movs.push(r);
    /* Solo cuenta como ilegible una linea que PARECE un apunte: el extracto trae arriba la
       fecha de conexion y la de impresion, y contarlas asustaria sin motivo. */
    else if(/\d{2}\/\d{2}\/\d{4}/.test(ln) && /(VALORACI|SUSCRIPCI|REEMBOLSO)/i.test(ln)) ilegibles++;
  }
  movs.sort(function(a,b){ return a.fecha<b.fecha?-1:(a.fecha>b.fecha?1:0); });
  return {movs:movs, ilegibles:ilegibles};
}
/* La cuenta entera: FIFO como Hacienda, y de ahi todo lo demas. */
function r4ExtCalc(movs){
  movs=(movs||[]).slice().sort(function(a,b){ return a.fecha<b.fecha?-1:(a.fecha>b.fecha?1:0); });
  if(!movs.length) return null;
  var lotes=[], realizada=0, reten=0, aport=0, reemb=0, nSus=0, nRee=0, ventas=[];
  var flujos=[];   /* [fecha, participaciones +/-, valor liquidativo] para el saldo medio */
  for(var i=0;i<movs.length;i++){
    var m=movs[i];
    if(m.tipo==='valoracion') continue;
    if(m.tipo==='suscripcion'){
      lotes.push({p:m.part, vl:m.vl}); aport+=m.bruto; nSus++;
      flujos.push([m.fecha, m.part, m.vl]);
    } else {
      reemb+=m.bruto; reten+=m.reten; nRee++;
      var q=m.part, coste=0;
      while(q>1e-9 && lotes.length){
        var t=Math.min(q,lotes[0].p); coste+=t*lotes[0].vl; lotes[0].p-=t; q-=t;
        if(lotes[0].p<=1e-9) lotes.shift();
      }
      var g=m.part*m.vl-coste; realizada+=g;
      ventas.push({fecha:m.fecha, bruta:g, reten:m.reten, neta:g-m.reten, efectivo:m.efectivo});
      flujos.push([m.fecha, -m.part, m.vl]);
    }
  }
  /* La foto final: la ultima VALORACION si la hay; si no, lo que quede en los lotes. */
  var val=null;
  for(var j=movs.length-1;j>=0;j--){ if(movs[j].tipo==='valoracion'){ val=movs[j]; break; } }
  var partF=0; for(var k=0;k<lotes.length;k++) partF+=lotes[k].p;
  var vlF = val? val.vl : movs[movs.length-1].vl;
  var fechaF = val? val.fecha : movs[movs.length-1].fecha;
  var valorF = val? (val.efectivo||val.part*val.vl) : partF*vlF;
  var costeF=0; for(var k2=0;k2<lotes.length;k2++) costeF+=lotes[k2].p*lotes[k2].vl;
  var latente=partF*vlF-costeF;
  /* Saldo medio ponderado por dias: es el denominador honesto de un % cuando el dinero
     entra y sale todo el rato. Dividir la ganancia entre el saldo de hoy diria cualquier
     cosa el mes que se retira casi todo. */
  var _d=function(s){ var p=(''+s).split('-'); return Date.UTC(+p[0],+p[1]-1,+p[2])/86400000; };
  var area=0, part=0, prev=flujos.length?_d(flujos[0][0]):0;
  for(var f=0;f<flujos.length;f++){
    area += part*flujos[f][2]*(_d(flujos[f][0])-prev);
    prev=_d(flujos[f][0]); part+=flujos[f][1];
  }
  area += part*vlF*(_d(fechaF)-prev);
  var dias = flujos.length ? (_d(fechaF)-_d(flujos[0][0])) : 0;
  var medio = dias>0 ? area/dias : 0;
  var bruta=realizada+latente;
  var vl0=movs[0].vl;
  return {
    desde:movs[0].fecha, hasta:fechaF, dias:dias,
    nSus:nSus, nRee:nRee, nMovs:movs.length,
    aportado:aport, reembolsado:reemb, valor:valorF, coste:costeF, part:partF, vl:vlF,
    realizada:realizada, latente:latente, bruta:bruta, reten:reten, neta:bruta-reten,
    ventas:ventas, saldoMedio:medio,
    pctAnual: (medio>0&&dias>0) ? (bruta/medio)*(365/dias)*100 : null,
    fondoPct: (vl0>0&&dias>0) ? (Math.pow(vlF/vl0,365/dias)-1)*100 : null,
    /* El cuadre que lo valida todo: valor + reembolsos − aportaciones tiene que dar la
       ganancia. Si no cuadra, el extracto viene incompleto y la pantalla lo dice. */
    cuadre: valorF+reemb-aport
  };
}
function r4ExtGuardado(){ try{ return (DB.easyExtracto&&DB.easyExtracto.movs&&DB.easyExtracto.movs.length)?DB.easyExtracto:null; }catch(e){ return null; } }
function r4ExtCalcGuardado(){ var g=r4ExtGuardado(); return g?r4ExtCalc(g.movs):null; }

/* ───────── El cuadro de pegado, y las tarjetas que salen de el ───────── */
function _r4ExtCSS(){
  if(document.getElementById('r4ExtCss')) return;
  var st=document.createElement('style'); st.id='r4ExtCss';
  st.textContent='#blkR4Ext .r4x-ta{width:100%;min-height:110px;font-family:ui-monospace,Consolas,monospace;font-size:11.5px;line-height:1.35}'
   +'#blkR4Ext .r4x-res{margin-top:8px;font-size:12px}'
   +'#blkR4Ext .r4x-tbl{width:100%;border-collapse:collapse;font-size:11.5px;margin-top:6px}'
   +'#blkR4Ext .r4x-tbl th,#blkR4Ext .r4x-tbl td{padding:3px 6px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}'
   +'#blkR4Ext .r4x-tbl th:first-child,#blkR4Ext .r4x-tbl td:first-child{text-align:left}'
   +'#blkR4Ext .r4x-wrap{max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:4px 8px;margin-top:6px}'
   +'#blkR4Ext .r4x-ok{color:#166534;font-weight:700}#blkR4Ext .r4x-ko{color:#b91c1c;font-weight:700}'
   +'#blkR4Ext .r4x-sello{font-size:11.5px;color:#64748b;margin-bottom:6px}'
   /* [09-sep-2026] El aviso de "copia TODA la tabla". Es la unica forma de equivocarse
      con esta pieza: con medio extracto los numeros salen mal y parecen buenos. */
   +'#blkR4Ext .r4x-avi{background:#fffbeb;border:1px solid #fcd34d;border-left:4px solid #f59e0b;'
   +'border-radius:8px;padding:8px 10px;margin-bottom:8px;font-size:12px;line-height:1.45;color:#78350f}'
   +'#blkR4Ext .r4x-avi b{color:#78350f}'
   +'#blkR4Ext .r4x-avi .r4x-avi-t{font-size:12.5px;font-weight:800;margin-bottom:3px}';
  document.head.appendChild(st);
}
/* El bloque se INYECTA desde aqui: no hace falta tocar index.html, y asi esta pieza entra y
   sale de una vez sin dejar HTML huerfano si algun dia se quita. */
function r4ExtMontar(){
  var sec=document.getElementById('view-fondor4'); if(!sec) return;
  if(document.getElementById('blkR4Ext')) return;
  var ancla=document.getElementById('blkR4Add'); if(!ancla) return;
  _r4ExtCSS();
  var d=document.createElement('div');
  d.className='blk r4-blk'; d.id='blkR4Ext';
  d.innerHTML='<div class="blk-h" data-r4blk="blkR4Ext"><span class="blk-arw">▶</span><span class="blk-ic">🧾</span>'
    +'<div><div class="blk-t">Extracto de Renta 4</div><div class="blk-sub">Pega el extracto y la ganancia sale calculada por FIFO, como Hacienda</div></div>'
    +'<div class="blk-right"><span class="blk-sub" id="r4ExtSello"></span></div></div>'
    +'<div class="blk-b"><div style="padding:4px 2px">'
    +'<div class="r4x-avi">'
    +'<div class="r4x-avi-t">⚠️ Copia TODA la tabla de Renta 4 — importante</div>'
    +'En R4: <b>Operaciones de Fondos</b> → despliega el histórico <b>desde el principio</b>, selecciona la tabla entera y pégala aquí. '
    +'Si copias solo un trozo, las cifras salen mal <b>y parecen buenas</b>.'
    /* [29-sep-2026] Los 5 pasos completos: faltaba el 5.º (el botón «Reconstruir» de abajo), y sin él
       los movimientos no cambian aunque se haya visto el antes/después. */
    +'<div style="margin-top:5px">Luego, siempre en este orden:</div>'
    +'<ol style="margin:3px 0 0 18px;padding:0">'
    +'<li><b>Pega</b> la tabla aquí abajo.</li>'
    +'<li><b>Ver qué sale</b> — comprueba que diga «cuadra con la ganancia».</li>'
    +'<li><b>Guardar este extracto</b> — el sello de arriba pasa a la fecha nueva y las tarjetas salen de él.</li>'
    +'<li><b>Reconstruir mis movimientos</b> — enseña el antes y el después.</li>'
    +'<li><b>Reconstruir</b> (el botón de debajo de esa tabla) y aceptar el aviso. Así los apuntes son los de Renta 4 y no dependen de lo que interpretes tú.</li>'
    +'</ol>'
    +'<div style="margin-top:5px">⛔ Si en el paso 5 el botón dice <b>«Reconstruir de todos modos»</b>, PARA: el extracto empieza más tarde que tu histórico (has copiado solo un trozo) y reconstruir borraría los movimientos antiguos.</div>'
    +'</div>'
    +'<textarea id="r4ExtTa" class="r4x-ta" placeholder="09/09/2026   VALORACIÓN   925,701586   10,879376 EUR   10.071,06 EUR&#10;03/09/2026   SUSCRIPCIÓN  101,123036   10,877838 EUR   1.100,00  0,00  0,00  1.100,00 EUR"></textarea>'
    +'<div style="margin-top:5px;display:flex;gap:6px;flex-wrap:wrap">'
    +'<button type="button" class="btn ghost sm" id="r4ExtVer">Ver qué sale</button>'
    +'<button type="button" class="btn ghost sm" id="r4ExtRec">Reconstruir mis movimientos</button>'
    +'<button type="button" class="btn ghost sm" id="r4ExtDel" style="display:none">Olvidar el extracto</button></div>'
    +'<div id="r4ExtPrev" class="r4x-res"></div>'
    +'</div></div>';
  ancla.parentNode.insertBefore(d, ancla.nextSibling);
  d.addEventListener('click', function(ev){
    var t=ev.target;
    if(t.closest && t.closest('#r4ExtVer')){ r4ExtPrevia(); return; }
    if(t.closest && t.closest('#r4ExtAplicar')){ r4ExtAplicar(); return; }
    if(t.closest && t.closest('#r4ExtRec')){ r4RecPrevia(); return; }
    if(t.closest && t.closest('#r4RecAplicar')){ r4RecAplicar(); return; }
    if(t.closest && t.closest('#r4ExtDel')){ r4ExtBorrar(); return; }
    /* [09-sep-2026] AQUI NO SE PLIEGA NADA, Y ES DELIBERADO.
       La cabecera lleva `data-r4blk`, y `#view-fondor4` ya tiene un manejador global que
       abre y cierra estos bloques por ese atributo. Al poner aqui OTRO toggle, los dos
       saltaban con el mismo clic: uno abria y el otro cerraba, y el bloque no se abria
       nunca. El sintoma era el peor posible -- se veia la cabecera y nada debajo, como si
       faltara la mitad del codigo. */
  });
}
function _r4f(v){ return (typeof fmt==='function')?fmt(v):(Number(v).toFixed(2)+' €'); }
function _r4dd(f){ return (typeof ddmmyyyy==='function')?ddmmyyyy(f):f; }
function r4ExtPrevia(){
  var ta=document.getElementById('r4ExtTa'), cont=document.getElementById('r4ExtPrev');
  if(!ta||!cont) return;
  var p=r4ExtParse(ta.value);
  if(!p.movs.length){
    cont.innerHTML='<div class="r4x-ko" style="margin-top:6px">No he encontrado ningún apunte. Pega las líneas del extracto tal cual, con su fecha y su concepto.</div>';
    return;
  }
  var c=r4ExtCalc(p.movs); window._r4ExtTmp=p.movs;
  var desv=Math.abs(c.cuadre-c.bruta);
  var filas=c.ventas.map(function(v){
    return '<tr><td>'+_r4dd(v.fecha)+'</td><td>'+_r4f(v.efectivo)+'</td><td>'+_r4f(v.bruta)+'</td><td>'+_r4f(v.reten)+'</td><td><b>'+_r4f(v.neta)+'</b></td></tr>';
  }).join('');
  cont.innerHTML=
    '<div><b>'+p.movs.length+' apuntes</b> · '+c.nSus+' suscripciones, '+c.nRee+' reembolsos · del '+_r4dd(c.desde)+' al '+_r4dd(c.hasta)+
      (p.ilegibles?(' · <span class="r4x-ko">'+p.ilegibles+' líneas que no he sabido leer</span>'):'')+'</div>'
    +'<div style="margin-top:6px">Ganancia <b>bruta '+_r4f(c.bruta)+'</b> ('+_r4f(c.realizada)+' retirada + '+_r4f(c.latente)+' todavía dentro) · retenido '+_r4f(c.reten)+' · <b>neta '+_r4f(c.neta)+'</b></div>'
    +'<div>Rentabilidad <b>'+(c.pctAnual!=null?c.pctAnual.toFixed(2)+' %':'—')+' anual</b> sobre un saldo medio de '+_r4f(c.saldoMedio)+' en '+c.dias+' días'
      +(c.fondoPct!=null?(' · el fondo rentó '+c.fondoPct.toFixed(2)+' %'):'')+'</div>'
    /* La comprobacion que decide si el extracto esta completo. Sale ANTES del boton a
       proposito: si no cuadra, que se vea antes de guardar y no despues. */
    +'<div style="margin-top:6px">Comprobación: valor + reembolsos − aportaciones = '+_r4f(c.cuadre)+' · '
      +(desv<0.05?'<span class="r4x-ok">cuadra con la ganancia</span>':'<span class="r4x-ko">NO cuadra, faltan apuntes ('+_r4f(desv)+' de diferencia)</span>')+'</div>'
    +(filas?('<div class="r4x-wrap"><table class="r4x-tbl"><thead><tr><th>Reembolso</th><th>Efectivo</th><th>Bruta</th><th>Retención</th><th>Neta</th></tr></thead><tbody>'+filas+'</tbody></table></div>'):'')
    +'<button type="button" class="btn sm" id="r4ExtAplicar" style="margin-top:8px">Guardar este extracto</button>';
}
function r4ExtAplicar(){
  var movs=window._r4ExtTmp||[];
  if(!movs.length){ alert('Primero pulsa «Ver qué sale».'); return; }
  if(typeof pushSnapshot==='function') pushSnapshot('antes de guardar el extracto de R4');
  DB.easyExtracto={guardado:new Date().toISOString().slice(0,19), fuente:'Renta 4 · Operaciones de Fondos', movs:movs};
  if(typeof saveNow==='function') saveNow();
  renderFondoR4();
  var ta=document.getElementById('r4ExtTa'); if(ta) ta.value='';
  var pv=document.getElementById('r4ExtPrev'); if(pv) pv.innerHTML='<div class="r4x-ok" style="margin-top:6px">Extracto guardado. Las tarjetas de arriba ya salen de él.</div>';
}
function r4ExtBorrar(){
  if(!confirm('¿Olvidar el extracto guardado?\n\nLas tarjetas volverán a calcularse solo con tus movimientos apuntados a mano. No se borra ningún movimiento.')) return;
  if(typeof pushSnapshot==='function') pushSnapshot('antes de olvidar el extracto de R4');
  delete DB.easyExtracto;
  if(typeof saveNow==='function') saveNow();
  renderFondoR4();
}

/* ───────── Reconstruir los movimientos desde el extracto ─────────────────────────────────
   [09-sep-2026] Carlos: «los desajustes los produje yo porque no entendia el extracto y
   queria que me saliera lo mismo que en R4; de hecho modificaba cifras». Al cruzar los dos
   libros salieron 25 apuntes con fecha distinta, tres suscripciones agrupadas en una y las
   retiradas sin la plusvalia dentro. No son errores del banco: son una reconstruccion a
   mano de algo que ya venia dado.

   Asi que el libro pasa a ser el del banco. Esto NO empareja ni adivina: tira lo apuntado y
   escribe los movimientos tal cual vienen en el extracto. Es reconstruccion, no fusion, y
   por eso es fiable — un emparejador con esas tres diferencias a la vez acertaria el 90% y
   el 10% restante serian duplicados o movimientos perdidos en registros de dinero.

   EL PELIGRO, Y SU GUARDA. Si algun dia R4 sirve un extracto recortado (solo los ultimos
   meses), reconstruir con el se llevaria por delante el historico. Por eso se compara la
   fecha del primer apunte: si el extracto empieza DESPUES de lo que ya hay guardado, se
   avisa y hay que confirmarlo aparte. */
function r4RecConstruir(movs){
  movs=(movs||[]).slice().sort(function(a,b){ return a.fecha<b.fecha?-1:(a.fecha>b.fecha?1:0); });
  var lotes=[], part=0, out=[], i=0, ult=null;
  for(i=0;i<movs.length;i++){
    var m=movs[i];
    if(m.tipo==='valoracion'){ ult=m; continue; }
    var e={id:'r4x'+m.fecha.replace(/-/g,'')+'-'+i, fecha:m.fecha};
    if(m.tipo==='suscripcion'){
      lotes.push({p:m.part, vl:m.vl}); part+=m.part;
      e.tipo='aportacion'; e.importe=Math.round(m.efectivo*100)/100;
    } else {
      var q=m.part, coste=0;
      while(q>1e-9 && lotes.length){
        var t=Math.min(q,lotes[0].p); coste+=t*lotes[0].vl; lotes[0].p-=t; q-=t;
        if(lotes[0].p<=1e-9) lotes.shift();
      }
      part-=m.part;
      var g=m.part*m.vl-coste;
      e.tipo='retirada';
      /* El importe es el EFECTIVO que se movio de verdad, no el capital a secas: es lo que
         entro en la cuenta, y es lo que la caja tiene que ver. Con este criterio el «saldo
         aportado» pasa a ser dinero neto puesto, y valor − saldo da la ganancia TOTAL. */
      e.importe=Math.round(m.efectivo*100)/100;
      e.bruto=Math.round(g*100)/100;
      e.retencion=Math.round(m.reten*100)/100;
      e.neto=Math.round((g-m.reten)*100)/100;
    }
    e.valor=Math.round(part*m.vl*100)/100;
    out.push(e);
  }
  /* La valoracion final entra como apunte de importe 0, que es como esta pestana ha
     registrado siempre «hoy el fondo vale esto» sin mover dinero. */
  if(ult) out.push({id:'r4xval'+ult.fecha.replace(/-/g,''), fecha:ult.fecha, tipo:'aportacion',
                    importe:0, valor:Math.round((ult.efectivo||ult.part*ult.vl)*100)/100});
  return out;
}
/* El antes y el despues, para que se vea lo que cambia ANTES de cambiarlo. */
function r4RecDiff(nuevos){
  var viejos=(DB.easy||[]).slice();
  var _s=function(l){ var a=0; for(var i=0;i<l.length;i++){ var v=parseFloat(l[i].importe)||0; a += (l[i].tipo==='retirada'? -v : v); } return a; };
  var _f=function(l){ var f=l.map(function(x){return x.fecha||'';}).filter(Boolean).sort(); return f.length?[f[0],f[f.length-1]]:['','']; };
  var _val=function(l){ var v=null; l.slice().sort(function(a,b){return (a.fecha||'')<(b.fecha||'')?-1:1;}).forEach(function(x){ if(x.valor!=null&&x.valor!=='') v=parseFloat(x.valor); }); return v; };
  var fv=_f(viejos), fn=_f(nuevos);
  return {nAntes:viejos.length, nDespues:nuevos.length,
          saldoAntes:_s(viejos), saldoDespues:_s(nuevos),
          valorAntes:_val(viejos), valorDespues:_val(nuevos),
          desdeAntes:fv[0], desdeDespues:fn[0], hastaAntes:fv[1], hastaDespues:fn[1],
          recorta: !!(fv[0] && fn[0] && fn[0] > fv[0])};
}
function r4RecPrevia(){
  var cont=document.getElementById('r4ExtPrev'); if(!cont) return;
  var movs=(window._r4ExtTmp && window._r4ExtTmp.length) ? window._r4ExtTmp
           : ((typeof r4ExtGuardado==='function' && r4ExtGuardado()) ? r4ExtGuardado().movs : []);
  if(!movs.length){ alert('Primero pega un extracto y pulsa «Ver qué sale».'); return; }
  var nuevos=r4RecConstruir(movs), d=r4RecDiff(nuevos);
  window._r4RecTmp=nuevos;
  var _e=function(v){ return (typeof fmt==='function')?fmt(v):(Number(v).toFixed(2)+' €'); };
  var _d=function(f){ return (typeof ddmmyyyy==='function')?ddmmyyyy(f):f; };
  cont.innerHTML=
    '<div style="margin-top:4px"><b>Reconstruir los movimientos desde el extracto</b></div>'
    +'<div class="r4x-wrap"><table class="r4x-tbl"><thead><tr><th></th><th>ahora</th><th>quedaría</th></tr></thead><tbody>'
    +'<tr><td>Movimientos</td><td>'+d.nAntes+'</td><td><b>'+d.nDespues+'</b></td></tr>'
    +'<tr><td>Primero</td><td>'+_d(d.desdeAntes)+'</td><td>'+_d(d.desdeDespues)+'</td></tr>'
    +'<tr><td>Último</td><td>'+_d(d.hastaAntes)+'</td><td>'+_d(d.hastaDespues)+'</td></tr>'
    +'<tr><td>Saldo aportado</td><td>'+_e(d.saldoAntes)+'</td><td><b>'+_e(d.saldoDespues)+'</b></td></tr>'
    +'<tr><td>Valor del fondo</td><td>'+(d.valorAntes!=null?_e(d.valorAntes):'—')+'</td><td>'+(d.valorDespues!=null?_e(d.valorDespues):'—')+'</td></tr>'
    +'</tbody></table></div>'
    +'<div class="muted" style="font-size:11.5px;margin-top:6px">El saldo aportado cambia a propósito: las retiradas pasan a llevar dentro la plusvalía que cobraste, que es el dinero que de verdad se movió. Desde entonces, <b>valor − saldo aportado</b> es tu ganancia total.</div>'
    +(d.recorta?('<div class="r4x-ko" style="margin-top:6px">⚠ El extracto empieza el '+_d(d.desdeDespues)+' y tus apuntes vienen del '+_d(d.desdeAntes)+'. Reconstruir con él BORRARÍA ese histórico. Baja de R4 el extracto completo antes de seguir.</div>'):'')
    +'<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">'
    +'<button type="button" class="btn '+(d.recorta?'ghost ':'')+'sm" id="r4RecAplicar">'+(d.recorta?'Reconstruir de todos modos':'Reconstruir')+'</button>'
    +'<button type="button" class="btn ghost sm" id="r4ExtVer">Volver</button></div>';
}
function r4RecAplicar(){
  var nuevos=window._r4RecTmp||[];
  if(!nuevos.length){ alert('No hay nada que reconstruir.'); return; }
  var d=r4RecDiff(nuevos);
  if(!confirm('Se van a SUSTITUIR tus '+d.nAntes+' movimientos del Fondo R4 por los '+d.nDespues+' del extracto de Renta 4.\n\n'
    +'Queda un punto de restauración en la Papelera, y tus datos de inversiones, gastos y todo lo demás no se tocan.\n\n¿Sigo?')) return;
  if(typeof pushSnapshot==='function') pushSnapshot('antes de reconstruir el Fondo R4 desde el extracto');
  DB.easy=nuevos;
  /* [29-sep-2026] Reconstruir desde un extracto RECIÉN PEGADO lo guarda también. Antes la
     pantalla de «Reconstruir» sustituía a la de «Ver qué sale» y el botón «Guardar este
     extracto» desaparecía: los movimientos quedaban al día y las tarjetas seguían en el
     extracto viejo (caso real: movimientos al 29-sep, tarjetas al 09-sep). */
  var _ext=(window._r4ExtTmp&&window._r4ExtTmp.length)?window._r4ExtTmp:null, _extG=false;
  if(_ext){ DB.easyExtracto={guardado:new Date().toISOString().slice(0,19), fuente:'Renta 4 · Operaciones de Fondos', movs:_ext}; _extG=true; }
  if(typeof saveNow==='function') saveNow();
  if(typeof renderAll==='function') renderAll(); else renderFondoR4();
  var _ta=document.getElementById('r4ExtTa'); if(_ta&&_extG) _ta.value='';
  alert('Hecho: '+d.nDespues+' movimientos, tal cual los da Renta 4.'+(_extG?'\n\nEl extracto queda guardado también: las tarjetas ya salen de él.':''));
}
