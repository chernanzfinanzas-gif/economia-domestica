/* ============================================================
   CALENDARIO DERIVADO — Motor de eventos (Fase 1)
   -------------------------------------------------------------
   Sustituye el calendario MANUAL (DB.eventos mes/semana + DB.divReparto %)
   por eventos DERIVADOS de una sola verdad, con fechas exactas:

     · Ex-dividendo / Pago / Junta / Resultados anuales  ← evoAnioM(t,year)
       (dividendos.json + tu capa editable DB.divData; ver 18-evodiv.js)
     · Informes trimestrales                              ← -trim.json
       (_cadTrim / _cadenciaDe en 13-radar.js) + próximo estimado (agenda.json)

   Selección temporal: cualquier año.
     · Pasado/vigente  → fechas e importes REALES (acciones a la fecha del pago).
     · Futuro          → PROYECTADO desde el Plan Inversor:
                          acciones = simEffShares(t,year); DPA = evoDpaProyectado(t,year);
                          fechas = patrón del último año con pagos conocido.

   Este archivo SOLO define funciones (motor). No pinta nada todavía.
   ============================================================ */

var CAL_TIPOS = {
  exdiv: { lbl:'Ex-div',  col:'#d97706' },
  pago:  { lbl:'Pago',    col:'#16a34a' },
  junta: { lbl:'Junta',   col:'#c2410c' },
  res:   { lbl:'Result.', col:'#2563eb' }
};
/* etiqueta visible del periodo de resultados (Q2→H1, etc.) */
var _CAL_QLBL = (typeof _QLABEL!=='undefined') ? _QLABEL : {Q1:'Q1',Q2:'H1',Q3:'9M',Q4:'FY'};

function _calNum(x){ return (typeof num==='function')?num(x):(isNaN(parseFloat(x))?0:parseFloat(x)); }
function _calNowY(){ return new Date().getFullYear(); }
function _calHoy(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }

/* ---- conjuntos de empresas ---- */
function _calHeld(){ try{ return (typeof heldTickerSet==='function')?heldTickerSet():new Set(); }catch(e){ return new Set(); } }
function _calPrev(){ var h=_calHeld(); return (DB.planLote||[]).map(function(x){return (x||'').toUpperCase();}).filter(function(t){ return t && !h.has(t); }); }
function calTickers(){ var out=[]; var h=[]; _calHeld().forEach(function(t){h.push(t);}); h.concat(_calPrev()).forEach(function(t){ if(t && out.indexOf(t)<0) out.push(t); }); return out; }
function _calHasDossier(t){ t=(t||'').toUpperCase(); var a=(DB.analisis||[]).find(function(x){return (x.ticker||'').toUpperCase()===t;}); return !!(a && a.dossierFecha); }
function _calGrp(t){ t=(t||'').toUpperCase(); if(_calHeld().has(t))return 'cartera'; var pl=(DB.planLote||[]).map(function(x){return (x||'').toUpperCase();}); if(pl.indexOf(t)>=0)return 'prevista'; return _calHasDossier(t)?'analizada':'universo'; }
/* Empresas sin asignar (ni cartera ni plan): con dossier = «Analizadas»; sin dossier = «Universo». */
function _calNoAsig(pred){ var inCal={}; calTickers().forEach(function(t){ inCal[(t||'').toUpperCase()]=1; }); var out=[]; (DB.analisis||[]).forEach(function(a){ var t=(a.ticker||'').toUpperCase(); if(t && !inCal[t] && pred(a) && out.indexOf(t)<0) out.push(t); }); return out.sort(); }
function _calDossierAna(){ return _calNoAsig(function(a){ return !!a.dossierFecha; }); }
function _calUniversoAna(){ return _calNoAsig(function(a){ return !a.dossierFecha; }); }

/* ---- periodo canónico Q1..Q4 desde cualquier token ---- */
function _calQ(p){
  if(p==null) return '';
  if(typeof _qtoken==='function'){ var q=_qtoken(p); if(q) return q; }
  var s=(''+p).toUpperCase();
  if(/Q4|FY|12M|ANUAL/.test(s)) return 'Q4';
  if(/Q3|9M/.test(s)) return 'Q3';
  if(/Q2|S1|H1|1S|1H|6M|SEM/.test(s)) return 'Q2';
  if(/Q1|3M|1T/.test(s)) return 'Q1';
  return '';
}

/* ---- acciones REALES a una fecha (pasado/vigente): compras − ventas ≤ fecha ---- */
function _calSharesAt(t, fecha, div){   /* div: para un dividendo, una venta del mismo día no resta [27-sep-2026] */
  t=(t||'').toUpperCase(); if(!fecha) return 0;
  var ops=(DB.operaciones||[]).filter(function(o){ return (o.ticker||'').toUpperCase()===t; });
  var sh=0;
  ops.forEach(function(o){ var of=(o.fecha||''); if(of < fecha || (of===fecha && !(div && o.tipo==='venta'))){ var n=_calNum(o.acciones); sh += (o.tipo==='venta' ? -n : n); } });
  return sh<0?0:sh;
}
/* ---- acciones PREVISTAS para un AÑO (Plan/Simulador: reales a hoy + compras planificadas) ---- */
function _calSharesYear(t, year){
  if(typeof simEffShares==='function'){ try{ var s=simEffShares((t||'').toUpperCase(), year, _calNowY()); if(s!=null) return _calNum(s); }catch(e){} }
  return _calSharesAt(t, year+'-12-31');
}
/* ---- acciones para un EVENTO: fecha pasada → reales a la fecha; fecha futura → previstas del Plan ---- */
function _calShEvento(t, fecha, year){
  var f=(fecha||'').slice(0,10);
  if(f && f <= _calHoy()) return _calSharesAt(t, f, 1);
  return _calSharesYear(t, year);
}

/* ---- año más reciente ≤ límite con pagos con fecha (para proyectar el patrón) ---- */
function _calUltimoAnioConPagos(t, limite){
  if(typeof evoAnioM!=='function') return null;
  for(var y=limite; y>=2005; y--){
    var a=evoAnioM(t, y); if(!a) continue;
    var pag=(a.pagos||[]).filter(function(p){ return p.pago || p.exDiv; });
    if(pag.length) return { year:y, pagos:pag, a:a };
  }
  return null;
}

/* ============================================================
   EVENTOS DE DIVIDENDO (ex-div + pago) para una empresa y AÑO
   Real si evoAnioM tiene pagos con fecha; si el año es futuro y no hay
   fechas, se PROYECTA con el patrón del último año conocido escalado a
   evoDpaProyectado (acciones = simEffShares).
   ============================================================ */
function _calEvDiv(t, year){
  t=(t||'').toUpperCase(); var out=[]; if(typeof evoAnioM!=='function') return out;
  var a=evoAnioM(t, year);
  var pagosReales = (a && a.pagos) ? a.pagos.filter(function(p){ return p.pago || p.exDiv; }) : [];

  if(pagosReales.length){
    pagosReales.forEach(function(p){
      var prev=!!p.previsto; var bruto=_calNum(p.bruto);
      var shEx = _calShEvento(t, p.exDiv, year);
      var shPg = _calShEvento(t, p.pago,  year);
      if(p.exDiv) out.push({ t:t, fecha:(''+p.exDiv).slice(0,10), tipo:'exdiv', periodo:'', imp:bruto, sh:shEx, previsto:prev, proyectado:false });
      if(p.pago ) out.push({ t:t, fecha:(''+p.pago ).slice(0,10), tipo:'pago',  periodo:'', imp:bruto, sh:shPg, previsto:prev, proyectado:false });
    });
    return out;
  }

  /* ---- proyección de año futuro sin fechas propias ---- */
  if(year < _calNowY()) return out;                  /* pasado sin datos: nada */
  /* [31-dic-2026 · cambio de año] el año en curso SIN FECHAS DE PAGO se reparte como un futuro (con su importe
     publicado si lo hay, p. ej. SAN 0,32 €, o con la proyección si viene vacío), pero sin crear pagos con fecha ya pasada. */
  var _enCurso = (year === _calNowY());
  /* MISMA cascada que simDpa del Simulador: evoDpaProyectado y, si falta, DB.divPorAccion */
  var dpa = (typeof evoDpaProyectado==='function') ? evoDpaProyectado(t, year) : null;
  if(!(dpa>0)) return out;
  var base = _calUltimoAnioConPagos(t, year-1);
  if(!base) return out;
  /* [27-sep-2026] el patrón de un año futuro NO copia pagos extraordinarios/especiales */
  var _rec=base.pagos.filter(function(p){ var tp=(''+(p.tipo||'')).toLowerCase(); return tp!=='extraordinario' && tp!=='especial'; });
  if(_rec.length) base={ year:base.year, pagos:_rec, a:base.a };
  var sumBase = base.pagos.reduce(function(s,p){ return s + _calNum(p.bruto); }, 0);
  var sh = _calSharesYear(t, year);
  base.pagos.forEach(function(p){
    var frac = sumBase>0 ? _calNum(p.bruto)/sumBase : (1/base.pagos.length);
    var brutoProj = Math.round(dpa * frac * 10000) / 10000;   /* limita a 4 decimales el importe/acción proyectado */
    function shift(f){ if(!f) return ''; var mmdd=(''+f).slice(5,10); return year+'-'+mmdd; }
    var fx=shift(p.exDiv), fp=shift(p.pago);
    if(_enCurso && fp && fp < _calHoy()) return;   /* [31-dic-2026] pago proyectado que ya habría pasado: no se crea */
    if(fx) out.push({ t:t, fecha:fx, tipo:'exdiv', periodo:'', imp:brutoProj, sh:sh, previsto:true, proyectado:true });
    if(fp) out.push({ t:t, fecha:fp, tipo:'pago',  periodo:'', imp:brutoProj, sh:sh, previsto:true, proyectado:true });
  });
  return out;
}

/* ---- junta + resultados anuales (presentación) desde evoAnioM ---- */
function _calEvJuntaRes(t, year){
  t=(t||'').toUpperCase(); var out=[]; if(typeof evoAnioM!=='function') return out;
  var a=evoAnioM(t, year); if(!a) return out;
  if(a.junta) out.push({ t:t, fecha:(''+a.junta).slice(0,10), tipo:'junta', periodo:'', imp:0, sh:0, proyectado:false });
  if(a.presentacionResultados) out.push({ t:t, fecha:(''+a.presentacionResultados).slice(0,10), tipo:'res', periodo:'Q4', imp:0, sh:0, fuente:'divData', estimado:false, proyectado:false });
  return out;
}

/* Patrón de publicación por trimestre canónico: MM-DD del informe MÁS RECIENTE de cada Q
   (Q1/Q2/Q3/Q4). Respeta el año fiscal de cada empresa (p.ej. Logista Q4≈11-03, IBE Q4≈02-26).
   Sirve para PROYECTAR la cadencia completa del año, no solo el próximo informe. */
function _calPatronTrim(t, sinManual){
  var d=(typeof _cadTrim!=='undefined' && _cadTrim) ? _cadTrim[(t||'').toUpperCase()] : null;
  if(!d || !d.revisiones) return null;
  var md={};
  d.revisiones.filter(function(r){ return r.fecha; }).slice().sort(function(a,b){ return (a.fecha||'')<(b.fecha||'')?-1:1; })
    .forEach(function(r){ var q=_calQ(r.periodo); if(q && r.fecha) md[q]=(''+r.fecha).slice(5,10); });
  /* Confirmación MANUAL (Cobertura → DB.cadManual): su día-mes sustituye el del histórico para ese Q. */
  var cm=(typeof DB!=='undefined'&&DB.cadManual)?(DB.cadManual[(t||'').toUpperCase()]||{}):{};
  if(!sinManual) ['Q1','Q2','Q3','Q4'].forEach(function(q){ if(cm[q])md[q]=cm[q]; });
  return Object.keys(md).length ? md : null;
}
/* [30-oct-2026] Fecha del calendario de la CNMV (la de Cobertura) más cercana a una fecha estimada, a menos de
   75 días: la publicada si ya publicó; si no, la anunciada. fuerte = publicada, anunciada por la empresa o Yahoo. */
function _calFechaCnmv(t, fEst){
  try{ if(typeof _cnmvFechas!=='function' || !fEst) return null;
    var e=new Date(fEst+'T00:00:00'), best=null;
    _cnmvFechas(t).forEach(function(x){ var d=new Date(x.fecha+'T00:00:00'), dd=Math.abs(d-e); if(!(dd<75*86400000)) return;
      var rk=x.publicado?0:(x.fuerte?1:2);
      if(!best || rk<best.rk || (rk===best.rk && dd<best.dd)) best={fecha:x.fecha, fuerte:!!(x.publicado||x.fuerte), publicado:!!x.publicado, rk:rk, dd:dd}; });
    return best;
  }catch(err){ return null; } }
/* ---- informes trimestrales desde -trim.json cuya fecha cae en `year` ---- */
function _calEvTrim(t, year){
  t=(t||'').toUpperCase(); var out=[]; var filed={};
  /* Confirmación MANUAL por trimestre (Cobertura → DB.cadManual): corrige la fecha de publicación
     mostrada del informe registrado y hace que ese Q deje de ser "estimado" en la proyección. */
  var cm=(typeof DB!=='undefined'&&DB.cadManual)?(DB.cadManual[t]||{}):{};
  var d=(typeof _cadTrim!=='undefined' && _cadTrim) ? _cadTrim[t] : null;
  if(d && d.revisiones){
    d.revisiones.forEach(function(r){ var q=_calQ(r.periodo); var f=(r.fecha||'').slice(0,10); if(!f) return;
      /* [30-oct-2026 · Carlos: «los calendarios deben decir lo mismo»] Manda el calendario de la CNMV
         (recogida/calendario.json, el mismo que Cobertura): la fecha publicada o, si no, la anunciada, a menos de
         75 días de la estimada. La confirmación manual antigua (DB.cadManual, día-mes que se arrastra cada año)
         solo se usa si la CNMV no tiene fecha. */
      var _f0=f, _est=!!r.fechaEstimada, _cf=_est?_calFechaCnmv(t,_f0):null; if(_cf&&!_cf.fuerte) _cf=null;   /* informe ya presentado: solo vale una fecha publicada o anunciada */
      if(_cf){ f=_cf.fecha; _est=!_cf.fuerte; }
      else if(cm[q]){ f=f.slice(0,4)+'-'+cm[q]; _est=false; }
      if(f.slice(0,4)==String(year)){ out.push({ t:t, fecha:f, tipo:'res', periodo:q, imp:0, sh:0, fuente:'trim', estimado:_est, proyectado:false }); }
      filed[f.slice(0,4)+'-'+q]=1;   /* trimestre YA presentado ese año → no proyectarlo encima */
    });
  }
  /* Proyección de la CADENCIA COMPLETA del año (todos los trimestres con patrón), no solo el
     próximo. Solo futuros (fecha>=hoy) y que no estén ya presentados. Así aparecen 9M, FY, etc. */
  var pat=_calPatronTrim(t); var hoy=(typeof _calHoy==='function')?_calHoy():null;
  if(pat){ ['Q1','Q2','Q3','Q4'].forEach(function(q){ var md=pat[q]; if(!md) return;
    var dt=year+'-'+md;
    if(filed[year+'-'+q]) return;
    /* [30-oct-2026] la proyección también toma la fecha de la CNMV (anunciada o publicada) si la hay; manda sobre la manual */
    var _pb=_calPatronTrim(t,true), _dtb=(_pb&&_pb[q])?(year+'-'+_pb[q]):dt;   /* se busca en la CNMV desde la fecha habitual, no desde la manual */
    /* [31-oct-2026 · ensayo] la confirmación manual (DB.cadManual) guarda solo día-mes: vale para la PRÓXIMA vez de ese
       trimestre, no para todos los años futuros (IBE 2027 salía con FY, H1 y 9M «confirmados»). */
    var _cmOk=false; if(cm[q]&&hoy){ var _y0=+hoy.slice(0,4), _nx=((_y0+'-'+cm[q])>=hoy)?_y0:_y0+1, _dd=(Date.parse(_nx+'-'+cm[q]+'T00:00:00')-Date.parse(hoy+'T00:00:00'))/864e5; _cmOk=(+year===_nx && _dd<=150); }   /* y solo si esa próxima vez está cerca (≤150 días): nadie confirma hoy una fecha de dentro de 9 meses */
    var _est2=!_cmOk, _cf2=_calFechaCnmv(t,_dtb)||_calFechaCnmv(t,dt); if(_cf2){ dt=_cf2.fecha; _est2=!_cf2.fuerte; }
    if(hoy && dt<hoy && !(_cf2&&!_cf2.publicado)) return;   /* pasada: fuera, salvo que la CNMV la tenga aún pendiente (como en Cobertura) */
    out.push({ t:t, fecha:dt, tipo:'res', periodo:q, imp:0, sh:0, fuente:'trim', estimado:_est2, proyectado:false });
  }); }
  return out;
}

/* ---- resultados dedup: por (año-periodo) manda -trim.json; FY de divData rellena ---- */
function _calResDedup(resArr){
  var map={};
  resArr.forEach(function(e){
    var k=e.fecha.slice(0,4)+'-'+(e.periodo||'?');
    var cur=map[k];
    if(!cur){ map[k]=e; return; }
    var score=function(x){ return (x.fuente==='trim'?2:0) + (x.estimado?0:1); };
    if(score(e) > score(cur)) map[k]=e;
  });
  return Object.keys(map).map(function(k){ return map[k]; });
}

/* ============================================================
   API pública
   ============================================================ */
/* Todos los eventos de una empresa en un AÑO (dedup de resultados aplicado). */
function calEventosDe(t, year){
  t=(t||'').toUpperCase();
  var div=_calEvDiv(t, year);
  var jr =_calEvJuntaRes(t, year);
  var trim=_calEvTrim(t, year);
  var res=_calResDedup(jr.filter(function(e){return e.tipo==='res';}).concat(trim));
  var noRes=div.concat(jr.filter(function(e){return e.tipo!=='res';}));
  var all=noRes.concat(res);
  var grp=_calGrp(t);
  all.forEach(function(e){ e.grp=grp; e.t=t; });
  return all.filter(function(e){ return e.fecha; }).sort(function(a,b){ return a.fecha<b.fecha?-1:1; });
}

/* Todos los eventos (todas las empresas) de un AÑO. */
function calEventosAnio(year, incAna, incUni){
  var out=[]; var ticks=calTickers().slice(); var extra={};
  if(incAna){ _calDossierAna().forEach(function(t){ extra[t]=1; }); }
  if(incUni){ _calUniversoAna().forEach(function(t){ extra[t]=1; }); }
  Object.keys(extra).forEach(function(t){ if(ticks.indexOf(t)<0)ticks.push(t); });
  ticks.forEach(function(t){ out=out.concat(calEventosDe(t, year)); });
  return out.sort(function(a,b){ return a.fecha<b.fecha?-1:1; });
}

/* Agenda: próximos eventos desde una fecha (por defecto hoy), horizonte ~15 meses. */
function calAgenda(desde, opts){
  desde=desde||_calHoy(); opts=opts||{};
  var y0=parseInt(desde.slice(0,4),10);
  var evs=calEventosAnio(y0).concat(calEventosAnio(y0+1));
  evs=evs.filter(function(e){ return e.fecha>=desde; });
  if(opts.soloCartera) evs=evs.filter(function(e){ return e.grp==='cartera'; });
  if(opts.tipo && opts.tipo!=='todos') evs=evs.filter(function(e){ return e.tipo===opts.tipo; });
  evs.sort(function(a,b){ return a.fecha<b.fecha?-1:1; });
  return opts.limite ? evs.slice(0, opts.limite) : evs;
}

/* ---- Dividendos REALES cobrados (DB.dividendos) por mes de un año ----
   Cada apunte (fecha, importe/acción) × acciones a la fecha. Devuelve
   { neto[12], bruto } (neto = bruto × 0,81). Es lo que cuadra con la
   pestaña Dividendos y su "Resumen anual de la cartera". */
function _calDivMesReal(year){
  /* Dividendo REAL cobrado del año: suma la realidad de las fichas — posiciones ABIERTAS
     (DB.dividendos), CERRADAS (cerradas[].divs) e histórico anual heredado (DB.divIngresos),
     con acciones a la fecha de cada pago según TODAS las operaciones (_allOps, abiertas+cerradas).
     Dedup: para un ticker CERRADO manda cerradas[].divs (evita el doble conteo de p. ej. TEF,
     que aparece también en DB.dividendos). divIngresos solo para tickers sin operaciones. */
  var neto=new Array(12).fill(0); var bruto=0; var seen={}; var Y=String(year);
  var ops=(typeof _allOps==='function')?_allOps():(DB.operaciones||[]);
  var closed={}; (DB.cerradas||[]).forEach(function(c){ closed[(c.ticker||'').toUpperCase()]=1; });
  var opSet={}; ops.forEach(function(o){ opSet[(o.ticker||'').toUpperCase()]=1; });
  var shAt=function(t,f){ var ms=Date.parse(f+'T00:00:00'); if(isNaN(ms))return 0; var sh=0; ops.forEach(function(o){ if((o.ticker||'').toUpperCase()===t){ var om=Date.parse((o.fecha||'')+'T00:00:00'); if(om<ms||(om===ms&&o.tipo!=='venta')) sh+=(o.tipo==='venta'?-1:1)*_calNum(o.acciones); } }); return sh; };
  var addPago=function(T,f,imp){ var g=shAt(T,f)*_calNum(imp); if(!g)return; var m=parseInt(f.slice(5,7),10)-1; if(m>=0&&m<12)neto[m]+=g*0.81; bruto+=g; seen[T]=1; };
  var dvO=DB.dividendos||{}; Object.keys(dvO).forEach(function(t){ var T=(t||'').toUpperCase(); (dvO[t]||[]).forEach(function(d){ var f=(d.fecha||'').slice(0,10); if(d.enAcciones)return;   /* [22-dic-2026] cobrado en acciones */ if(typeof divEnCicloCerrado==='function'&&divEnCicloCerrado(T,f))return;   /* [B9] solo el ciclo archivado */ if(!(f<=_calHoy()))return;   /* [27-sep] la ficha solo cuenta lo COBRADO */ if(f.slice(0,4)===Y)addPago(T,f,d.importe); }); });
  (DB.cerradas||[]).forEach(function(c){ var T=(c.ticker||'').toUpperCase(); (c.divs||[]).forEach(function(d){ var f=(d.fecha||'').slice(0,10); if(f.slice(0,4)===Y)addPago(T,f,d.importe); }); });
  var dIng=DB.divIngresos||{}; Object.keys(dIng).forEach(function(t){ var T=(t||'').toUpperCase(); if(opSet[T]||closed[T])return; var v=(dIng[t]||{})[Y]; if(v){ var g=_calNum(v); neto[11]+=g*0.81; bruto+=g; seen[T]=1; } });
  return { neto:neto, bruto:bruto, seen:seen };
}
/* [22-dic-2026 · Carlos: «hay que meter los dividendos de la compartida, como sea»] Dividendo NETO COBRADO en dinero de un
   año (las dos carteras, a la fecha de cada pago; lo cobrado en acciones, por su valor) + la devolución real de Hacienda del año
   anterior si está apuntada. Es la misma cuenta que «Dividendos / mes» del calendario; el Plan (fila Real) la usa en vez
   de los apuntes del banco, que no traen lo de la cartera Compartida. */
function calDivCobradoAnio(year){
  var Y=String(year), tot=0, divs=DB.dividendos||{};
  Object.keys(divs).forEach(function(t){ var T=(t||'').toUpperCase(); (divs[t]||[]).forEach(function(d){ var f=(d.fecha||'').slice(0,10);
    if(f.slice(0,4)!==Y || !(f<=_calHoy())) return; tot += d.enAcciones ? _calNum(d.bruto) : _calSharesAt(T,f,1)*_calNum(d.importe)*0.81; }); });
  var dh=_calNum((DB.devolucionHacienda||{})[String(year-1)]);
  return { cobrado:tot, irpf:dh>0?dh:0, total:tot+(dh>0?dh:0) };
}
/* [23-dic-2026 · Carlos: «que cuente lo de la cartera compartida y viscofan»] Lo mismo que calDivCobradoAnio, MES A MES, para el
   Desglose del Presupuesto y las ventanas del mes: dividendo neto cobrado de las dos carteras (lo cobrado en acciones, por su valor)
   y la devolución real de Hacienda en el mes en que entró en el banco (apunte de la categoría Dividendos de ese importe; si no se
   encuentra, abril). Devuelve m[12] (0 = enero). */
function calDivCobradoMes(year){
  var Y=String(year), m=new Array(12).fill(0), divs=DB.dividendos||{}, hoy=_calHoy();
  Object.keys(divs).forEach(function(t){ var T=(t||'').toUpperCase(); (divs[t]||[]).forEach(function(d){ var f=(d.fecha||'').slice(0,10);
    if(f.slice(0,4)!==Y || !(f<=hoy)) return; var i=parseInt(f.slice(5,7),10)-1; if(i<0||i>11) return;
    m[i] += d.enAcciones ? _calNum(d.bruto) : _calSharesAt(T,f,1)*_calNum(d.importe)*0.81; }); });
  var dh=_calNum((DB.devolucionHacienda||{})[String(year-1)]);
  if(dh>0){ var mes=3, cd=(DB.categorias||[]).filter(function(c){ return (c.nombre||'').toLowerCase()==='dividendos'; })[0];
    if(cd) (DB.movimientos||[]).some(function(x){ var f=x.fecha||''; if(x.categoriaId!==cd.id||f.slice(0,4)!==Y) return false;
      if(Math.abs(_calNum(x.importe)-dh)<=1){ mes=parseInt(f.slice(5,7),10)-1; return true; } return false; });
    m[mes]+=dh; }
  return m;
}
/* Dividendo BRUTO de la cartera en un año.
   Pasado → dividendos realmente cobrados (Resumen Anual).
   Año en curso → cartera real cobrada + previsto de lo PENDIENTE DE EJECUTAR (compras planificadas).
   Futuro → proyección completa (cartera + previstas del radar) × acciones del Plan. */
/* [26-sep-2026 · caso Atresmedia] Pagos PREVISTOS aún no registrados de una empresa que YA cobró este año.
   Antes, en el año en curso, una empresa con algún cobro real ignoraba toda su previsión: el
   extraordinario de 0,65 € de diciembre no llegaba a «Dividendos / mes». Se suman solo los pagos
   futuros (fecha > hoy) que no estén ya en DB.dividendos con la misma fecha e importe. */
function _calPendNoReg(T, year){
  /* [27-sep-2026] Año en curso: lo PREVISTO sale de Evolución del Dividendo.
     - pagos con fecha > hoy: siempre (la ficha ya no cuenta futuros);
     - pagos con fecha <= hoy: solo si aún no se han anotado en la ficha (no hay cobro a ±30 días). */
  var hoy=_calHoy(); var Y=String(year);
  var reg=((DB.dividendos||{})[T]||[]).map(function(d){ return (d.fecha||'').slice(0,10); }).filter(function(f){ return f.slice(0,4)===Y && f<=hoy; });
  var dms=function(a,b){ return Math.abs(Date.parse(a+'T00:00:00')-Date.parse(b+'T00:00:00'))/864e5; };
  /* [27-sep-2026 · auditoría, fallo 6] los marcados «No lo cobré» en el Kanban no son pendientes */
  var an=DB.divAnotado||{}, a0=(typeof evoAnioM==='function')?evoAnioM(T,year):null;
  var desc={}; ((a0&&a0.pagos)||[]).forEach(function(p){ var ex=(''+(p.exDiv||'')).slice(0,10); var k=an[T+'|'+ex]; if(ex&&k&&k.tipo==='descartado') desc[(''+(p.pago||'')).slice(0,10)]=1; });
  return _calEvDiv(T, year).filter(function(e){ if(e.tipo!=='pago') return false; if(desc[e.fecha]) return false; if(e.fecha>hoy) return true;
    return !reg.some(function(f){ return dms(f,e.fecha)<=30; }); });
}
function calBrutoCarteraAnio(year){
  var nowY=_calNowY();
  var R=(year<=nowY)?_calDivMesReal(year):{bruto:0,seen:{}};   /* pasado/en curso: realidad completa (abiertas+cerradas+heredado) */
  var tot=R.bruto; var seen=R.seen||{};
  if(year >= nowY){                                  /* previsto: futuro=todas; año en curso=solo lo pendiente aún no cobrado */
    calTickers().forEach(function(t){ var T=(t||'').toUpperCase();
      var _ev=(year===nowY) ? _calPendNoReg(T, year) : _calEvDiv(t, year);
      _ev.forEach(function(e){ if(e.tipo==='pago') tot += _calNum(e.sh)*_calNum(e.imp); });
    });
  }
  return tot;
}

/* €/mes de dividendos de la CARTERA para un año.
   Pasado/vigente → dividendos REALES cobrados. Futuro → PROYECCIÓN.
   IRPF = INGRESO en abril = 19% del bruto del ejercicio ANTERIOR
     (año real: devolución de retenciones; año futuro: previsión de devolución).
   Devuelve { neto[12], irpf, irpfPrevision, netoConIrpf[12], total, proyectado }. */
function calDivMesAnio(year){
  var d=calDivMesEmpresas(year);
  var conIrpf=d.totMes.slice(); conIrpf[3]+=d.irpf;
  return { neto:d.totMes.slice(), irpf:d.irpf, irpfPrevision:d.irpfPrevision, netoConIrpf:conIrpf, total:d.total, proyectado:year>_calNowY() };
}

/* €/mes DESGLOSADO POR EMPRESA para un año.
   Pasado/vigente → cada empresa con dividendos reales cobrados ese año
   (incluye empresas ya vendidas si cobraste de ellas ese año).
   Futuro → proyección de la cartera actual (+ previstas del radar si cobran).
   Devuelve { rows:[{t,neto[12],total}], totMes[12], irpf, irpfPrevision, netoTotal, total }. */
function calDivMesEmpresas(year){
  var nowY=_calNowY();
  var rows=[]; var totMes=new Array(12).fill(0); var seen={};
  function pushRow(t, neto){ var tot=neto.reduce(function(a,b){return a+b;},0); if(tot>=1){
      /* [26-sep-2026] si la empresa ya tiene fila (cobros reales), lo previsto pendiente se SUMA a ella */
      var ex=rows.filter(function(r){ return r.t===t; })[0];
      if(ex){ for(var j=0;j<12;j++) ex.neto[j]+=neto[j]; ex.total+=tot; } else rows.push({t:t, neto:neto, total:tot});
      for(var i=0;i<12;i++) totMes[i]+=neto[i]; } }
  /* 1) CARTERA REAL cobrada (pasado y año en curso) */
  if(year <= nowY){
    var divs=DB.dividendos||{};
    Object.keys(divs).forEach(function(t){ var T=(t||'').toUpperCase(); var neto=new Array(12).fill(0); var any=false;
      (divs[t]||[]).forEach(function(d){ var f=(d.fecha||'').slice(0,10); if(f.slice(0,4)!=String(year)) return; if(!(f<=_calHoy())) return;   /* [27-sep] solo cobrado */
        /* [22-dic-2026 · Carlos: «en Viscofan he cobrado el dividendo y he cobrado acciones, tengo que poner ese cobro»] cobrado en
           acciones (canje de derechos): cuenta por el valor recibido (d.bruto, sin retención), no por acciones × importe × 0,81 */
        var sh=_calSharesAt(T,f,1); var g=d.enAcciones?_calNum(d.bruto):sh*_calNum(d.importe)*0.81; var m=parseInt(f.slice(5,7),10)-1; if(g&&m>=0&&m<12){ neto[m]+=g; any=true; } });
      if(any) seen[T]=1;
      pushRow(T, neto);
    });
  }
  /* 2) PREVISTO: futuro = cartera + previstas; año en curso = solo lo PENDIENTE DE EJECUTAR (no cobrado aún) */
  if(year >= nowY){
    calTickers().forEach(function(t){ var neto=new Array(12).fill(0);
      var _ev=(year===nowY) ? _calPendNoReg((t||'').toUpperCase(), year) : _calEvDiv(t, year);
      _ev.forEach(function(e){ if(e.tipo!=='pago') return; var m=parseInt(e.fecha.slice(5,7),10)-1; if(m>=0&&m<12) neto[m]+=_calNum(e.sh)*_calNum(e.imp)*0.81; });
      pushRow(t, neto);
    });
  }
  rows.sort(function(a,b){ return b.total-a.total; });
  var netoTotal=totMes.reduce(function(a,b){return a+b;},0);
  /* [22-dic-2026] la devolución REAL de Hacienda si ya está apuntada (DB.devolucionHacienda[año anterior]); si no, la estimación */
  var _dh=(DB.devolucionHacienda||{})[String(year-1)];
  var irpf = (_dh!=null && _calNum(_dh)>0) ? _calNum(_dh) : calBrutoCarteraAnio(year-1) * 0.19;
  var irpfPrevision = (year-1) > _calNowY();
  return { rows:rows, totMes:totMes, irpf:irpf, irpfPrevision:irpfPrevision, netoTotal:netoTotal, total:netoTotal+irpf };
}

/* Años con datos disponibles (para el selector temporal).
   Mínimo = primer año de dividendos.json; Máximo = HORIZONTE del Plan/Diversificación
   (planLotePeriodo.hasta + años de planCompras/simShares) para proyectar hasta ahí. */
function calYearsDisponibles(){
  var minY=2011, maxY=_calNowY()+1;
  var ys=(typeof evoYearsDisponibles==='function') ? evoYearsDisponibles() : [];
  if(ys && ys.length){ minY=Math.min.apply(null,ys); maxY=Math.max(maxY, Math.max.apply(null,ys)); }
  var per=DB.planLotePeriodo||{}; if(per.hasta) maxY=Math.max(maxY, parseInt(per.hasta,10)||0);
  var acc=function(obj){ obj=obj||{}; Object.keys(obj).forEach(function(t){ Object.keys(obj[t]||{}).forEach(function(y){ var n=parseInt(y,10); if(n>maxY)maxY=n; }); }); };
  acc(DB.planCompras); acc(DB.simShares);
  var out=[]; for(var y=minY;y<=maxY;y++) out.push(y); return out;
}

/* ============================================================
   CAPA DE RENDER — Pestaña Calendario (Fase 2)
   Vistas: Agenda cronológica · Vista anual (52 semanas) · Dividendos €/mes.
   Selector de año (horizonte del Plan). Solo lectura (derivado).
   ============================================================ */
var _calYearSel=null, _calVista='agenda', _calFil={tipo:'todos',ambito:'todas',empresa:'todas'};
var _calDatosOK=false, _calListo=false, _calCargando=false;
var _calMes=null, _calSelDay=null;
var _CAL_MES=(typeof MESES_ES!=='undefined')?MESES_ES:['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
var _CAL_MESL=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
var _CAL_TT={exdiv:'EX-DIV',pago:'PAGO',junta:'JUNTA',res:'RESULT.'};
var _CAL_QL={Q1:'Q1',Q2:'H1',Q3:'9M',Q4:'FY'};
function _calEsc(s){ return (''+(s==null?'':s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function _calNombre(t){ t=(t||'').toUpperCase(); var v=(DB.valores||{})[t]; if(v&&v.nombre)return v.nombre; if(typeof _evoIndex!=='undefined'&&_evoIndex[t]&&_evoIndex[t].nombre)return _evoIndex[t].nombre; return t; }
function _calEur(n){ return Math.round(n).toLocaleString('es-ES')+' €'; }
function _calDps(n){ return (Math.round(n*1000)/1000).toLocaleString('es-ES',{maximumFractionDigits:3}); }
function _calFmtF(f){ var p=(''+f).split('-'); if(p.length<3)return f; return p[2]+'-'+_CAL_MES[(+p[1])-1].toLowerCase(); }
function _calVistaActiva(){ var v=document.getElementById('view-calendario'); return v && v.classList.contains('active'); }

/* Carga perezosa de dividendos.json (_evoCargar) + trimestrales (_cadCargar) + agenda (_agCargar). */
function _calAsegurarDatos(){
  if(_calDatosOK||_calCargando) return; _calCargando=true;
  var jobs=[];
  if(typeof _evoCargar==='function') jobs.push(Promise.resolve(_evoCargar()).catch(function(){}));
  var tk=calTickers();
  if(typeof _cadCargar==='function' && tk.length) jobs.push(Promise.resolve(_cadCargar(tk)).catch(function(){}));
  if(typeof _agCargar==='function') jobs.push(Promise.resolve(_agCargar()).catch(function(){}));
  Promise.all(jobs).then(function(){ _calDatosOK=true; _calCargando=false; if(_calVistaActiva()) _calPaint(); })
                   .catch(function(){ _calDatosOK=true; _calCargando=false; if(_calVistaActiva()) _calPaint(); });
}

/* Entrada de la vista (VIEW_FNS.calendario). Sustituye a la antigua renderCalendario. */
function renderCalendario(){
  var body=document.getElementById('calBody'); if(!body) return;
  if(_calYearSel==null) _calYearSel=_calNowY();
  _calInitListeners();
  if(!_calDatosOK) _calAsegurarDatos();
  _calPaint();
}
/* La rejilla manual desaparece: renderEventos queda sin efecto (compatibilidad). */
function renderEventos(){}

function _calPaint(){
  var bar=document.getElementById('calBar'), kp=document.getElementById('calKpis'), body=document.getElementById('calBody');
  if(!body) return;
  var years=calYearsDisponibles(); var ymin=years[0], ymax=years[years.length-1];
  if(_calYearSel<ymin)_calYearSel=ymin; if(_calYearSel>ymax)_calYearSel=ymax;
  if(bar) bar.innerHTML=_calBarHTML(ymin,ymax);
  if(kp)  kp.innerHTML=_calKpisHTML();
  if(!_calDatosOK){ body.innerHTML='<div class="card"><div class="muted" style="padding:10px">Cargando calendario…</div></div>'; return; }
  body.innerHTML = _calVista==='agenda'?_calAgendaHTML() : (_calVista==='mensual'?_calMensualHTML() : _calDivsHTML());
}

function _calYearTagHTML(y){ var nowY=_calNowY();
  return y<nowY ? '<span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;background:#dcfce7;color:#166534">histórico</span>'
       : (y===nowY ? '<span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;background:#fef9c3;color:#92400e">año en curso</span>'
       : '<span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;background:#ede9fe;color:#5b21b6">proyectado</span>');
}
function _calBarHTML(ymin,ymax){
  var y=_calYearSel, nowY=_calNowY();
  var sub=function(v,lbl){ return '<button class="btn sm calSubtab'+(_calVista===v?' on':'')+'" data-calv="'+v+'" style="'+(_calVista===v?'background:var(--brand);color:#fff;':'')+'">'+lbl+'</button>'; };
  return '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:10px">'
    +'<div style="display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:5px 9px">'
      +'<button class="btn sm calYbtn" data-caldy="-1"'+(y<=ymin?' disabled':'')+' style="font-weight:700" title="Año anterior">◀</button>'
      +'<span id="calYearNum" style="font-size:20px;font-weight:800;min-width:66px;text-align:center">'+y+'</span>'
      +'<button class="btn sm calYbtn" data-caldy="1"'+(y>=ymax?' disabled':'')+' style="font-weight:700" title="Año siguiente">▶</button>'
      +'<span id="calYearTag">'+_calYearTagHTML(y)+'</span>'
    +'</div>'
    +'<div style="display:flex;align-items:center;gap:8px;flex:1;min-width:240px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:5px 11px">'
      +'<span class="muted" style="font-size:11px">'+ymin+'</span>'
      +'<input type="range" id="calYearRange" min="'+ymin+'" max="'+ymax+'" step="1" value="'+y+'" title="Desliza para cambiar de año" style="flex:1;accent-color:var(--brand);cursor:pointer">'
      +'<span class="muted" style="font-size:11px">'+ymax+'</span>'
      +'<button class="btn sm" id="calHoy" data-calhoy="1" title="Ir al año en curso ('+nowY+')" style="font-weight:700">Hoy</button>'
    +'</div>'
    +'<div style="display:flex;gap:6px;flex-wrap:wrap">'+sub('agenda','Agenda')+sub('mensual','Mensual')+sub('divs','Dividendos €/mes')+'</div>'
    +'<label class="cal-anatgl" title="Empresas CON dossier (método completo, las de la sección Análisis) que no tienes en cartera ni en el plan de compras." style="display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:700;color:#3730a3;background:linear-gradient(120deg,#eef2ff,#e0e7ff);border:1px solid #c7d2fe;border-radius:12px;padding:6px 12px;cursor:pointer">'
      +'<input type="checkbox" id="calShowAna"'+(window._calShowAna?' checked':'')+' style="cursor:pointer;accent-color:#6366f1"> Mostrar analizadas sin asignar</label>'
    +'<label class="cal-anatgl" title="Resto del UNIVERSO seguido (sin dossier) que no tienes en cartera ni en el plan de compras." style="display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:700;color:#334155;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:12px;padding:6px 12px;cursor:pointer">'
      +'<input type="checkbox" id="calShowUni"'+(window._calShowUni?' checked':'')+' style="cursor:pointer;accent-color:#64748b"> Mostrar universo sin asignar</label>'
  +'</div>';
}

function _calKpisHTML(){
  var y=_calYearSel; var ev=calEventosAnio(y); var nP=0, bruto=0;
  ev.forEach(function(e){ if(e.tipo==='pago'){ nP++; bruto+=_calNum(e.sh)*_calNum(e.imp); } });
  var dm=calDivMesAnio(y);
  return '<div class="pos-kpis">'
    +'<div class="k hero"><div class="l">Neto en caja + IRPF</div><div class="v">'+_calEur(dm.total)+'</div><div class="p">dividendos netos + devolución de abril</div></div>'
    +'<div class="k"><div class="l">Dividendo bruto</div><div class="v">'+_calEur(bruto)+'</div><div class="p">'+nP+' pagos en el año</div></div>'
    +'<div class="k"><div class="l">Pagos de dividendo</div><div class="v">'+nP+'</div><div class="p">reparto por empresa y fecha</div></div>'
    +'<div class="k"><div class="l">Eventos totales</div><div class="v">'+ev.length+'</div><div class="p">dividendos, ex-div, juntas, resultados</div></div>'
    +'</div>';
}

function _calChip(tipo,periodo){
  var col={exdiv:'#d97706',pago:'#16a34a',junta:'#c2410c',res:'#2563eb'}[tipo]||'#64748b';
  var lbl=_CAL_TT[tipo]||tipo; if(tipo==='res'&&periodo) lbl+=' '+(_CAL_QL[periodo]||periodo);
  return '<span style="display:inline-block;font-size:10px;font-weight:700;padding:1px 7px;border-radius:20px;color:#fff;background:'+col+'">'+lbl+'</span>';
}
/* 7-nov-2026 (Carlos: «se podrían marcar los ya analizados»): en los resultados de las empresas con análisis, si la revisión del
   método nuevo ya cubre ese informe sale «✓ revisado»; si el informe salió y no está revisado, en rojo; si la fecha pasó y no ha
   salido, en ámbar. Datos: fichas/_resumen.json (revisado_hasta) y recogida/calendario.json (publicado). */
var _calRev=null, _calRevPid=0;
function _calCargarRev(){ if(_calRev||_calRevPid) return; _calRevPid=1;
  var get=function(u){ return fetch(u,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; }); };
  Promise.all([get('fichas/_resumen.json'),get('recogida/calendario.json')]).then(function(a){ var M={};
    ((a[0]&&a[0].empresas)||[]).forEach(function(x){ M[x.ticker]=x; }); _calRev={res:M,cal:(a[1]&&a[1].empresas)||{}};
    try{ if(_calVistaActiva()) _calBodyRepaint(); }catch(e){} }); }
function _calRevEstado(e){ if(e.tipo!=='res') return ''; _calCargarRev(); if(!_calRev) return ''; var R=_calRev.res[e.t]; if(!R) return '';
  var rk={Q1:1,Q2:2,Q3:3,Q4:4}[e.periodo]; if(!rk) return ''; var y=+String(e.fecha).slice(0,4); if(rk===4&&+String(e.fecha).slice(5,7)<=6) y-=1;
  var m=/^(20\d\d)(?:-(\w+))?$/.exec(String(R.revisado_hasta||'')), a=m?[+m[1],m[2]?({'3M':1,Q1:1,S1:2,H1:2,'9M':3,Q3:3,FY:4}[m[2].toUpperCase()]||0):4]:null;
  var pub=null; Object.keys(_calRev.cal[e.t]||{}).forEach(function(k){ var c=_calRev.cal[e.t][k]; if(c&&c.estado==='publicado'&&c.publicado&&Math.abs(Date.parse(c.publicado)-Date.parse(e.fecha))<=40*864e5) pub=c.publicado; });
  var cub=(a&&(a[0]>y||(a[0]===y&&a[1]>=rk)))||(pub&&R.revisado_fecha&&R.revisado_fecha>=pub);
  var sp=function(bg,co,t){ return ' <span style="font-size:10px;font-weight:700;padding:1px 7px;border-radius:20px;background:'+bg+';color:'+co+'">'+t+'</span>'; };
  if(cub) return sp('#dcfce7','#166534','✓ revisado'+(R.revisado_fecha?' '+_calFmtF(R.revisado_fecha):''));
  if(pub) return sp('#fee2e2','#b91c1c','publicado el '+_calFmtF(pub)+' · sin revisar');
  if(e.fecha<_calHoy()) return sp('#fef3c7','#92400e','se esperaba · aún no ha salido');
  return ''; }
function _calDetalle(e){
  if(e.tipo==='pago') return '<span class="muted" style="font-size:12px">'+(_calNum(e.sh)).toLocaleString('es-ES')+' acc × '+_calDps(e.imp)+' = <b>'+_calEur(e.sh*e.imp)+'</b> bruto · <b style="color:#166534">'+_calEur(e.sh*e.imp*0.81)+'</b> neto</span>';
  if(e.tipo==='exdiv') return '<span class="muted" style="font-size:12px">último día con derecho · '+_calDps(e.imp)+' €/acc</span>';
  if(e.tipo==='res') return '<span class="muted" style="font-size:12px">'+(e.periodo==='Q4'?'resultados anuales':'informe '+(_CAL_QL[e.periodo]||e.periodo))+'</span>'+_calRevEstado(e);
  if(e.tipo==='junta') return '<span class="muted" style="font-size:12px">junta general</span>';
  return '';
}
function _calBadge(e){
  if(e.proyectado) return ' <span style="font-size:9px;padding:0 6px;border-radius:20px;font-weight:700;background:#ede9fe;color:#5b21b6">proy</span>';
  if(e.estimado)   return ' <span style="font-size:9px;padding:0 6px;border-radius:20px;font-weight:700;background:#fffbeb;color:#b45309;border:1px solid #fde68a">est</span>';
  return '';
}

function _calAgendaHTML(){
  var y=_calYearSel, nowY=_calNowY(), hoy=_calHoy();
  var empSel=(_calFil.empresa==null?'todas':_calFil.empresa);
  var ev=calEventosAnio(y, window._calShowAna, window._calShowUni).filter(function(e){ return (_calFil.tipo==='todos'||e.tipo===_calFil.tipo)&&(_calFil.ambito==='todas'||e.grp==='cartera')&&(empSel==='todas'||e.t===empSel); });
  var fb=function(v,lbl,key){ return '<button class="btn sm calFbtn'+((_calFil[key==='a'?'ambito':'tipo'])===v?' on':'')+'" data-cal'+key+'="'+v+'" style="'+((_calFil[key==='a'?'ambito':'tipo'])===v?'background:#0f172a;color:#fff;':'')+'font-size:12px">'+lbl+'</button>'; };
  var amb=fb('todas','Cartera + radar','a')+fb('cartera','Solo cartera','a');
  var tip=['todos','exdiv','pago','junta','res'].map(function(x){ return fb(x, x==='todos'?'Todos':_CAL_TT[x],'f'); }).join('');
  var emps=calTickers().slice(); if(window._calShowAna)emps=emps.concat(_calDossierAna()); if(window._calShowUni)emps=emps.concat(_calUniversoAna()); emps=emps.filter(function(v,i,s){return s.indexOf(v)===i;}).sort();
  var empDD='<select class="calEmpSel" title="Filtrar por empresa" style="font-size:12px;padding:3px 6px;border:1px solid var(--line);border-radius:8px;cursor:pointer"><option value="todas"'+(empSel==='todas'?' selected':'')+'>Todas las empresas</option>'+emps.map(function(t){ return '<option value="'+_calEsc(t)+'"'+(empSel===t?' selected':'')+'>'+_calEsc(t)+(_calHeld().has(t)?'':' · radar')+'</option>'; }).join('')+'</select>';
  var nPas=0;
  var rows=ev.map(function(e){
    var pasado=(y>=nowY)&&(e.fecha<hoy); if(pasado)nPas++;
    var bg=e.grp==='cartera'?'background:#fffbeb':'background:#f6f8fc';
    var tag=e.grp==='cartera'?'<span style="font-size:9px;font-weight:700;padding:1px 6px;border-radius:20px;background:#fde68a;color:#92400e">cartera</span>':(e.grp==='analizada'?'<span style="font-size:9px;font-weight:700;padding:1px 6px;border-radius:20px;background:#e0e7ff;color:#3730a3">analizada</span>':(e.grp==='universo'?'<span style="font-size:9px;font-weight:700;padding:1px 6px;border-radius:20px;background:#e2e8f0;color:#334155">universo</span>':'<span style="font-size:9px;font-weight:700;padding:1px 6px;border-radius:20px;background:#dbe4f5;color:#1e3a63">radar</span>'));
    return '<tr style="'+bg+(pasado?';opacity:.4':'')+'"><td style="white-space:nowrap;font-weight:600;color:#334155;font-variant-numeric:tabular-nums">'+_calFmtF(e.fecha)+(pasado&&e.tipo!=='res'?' <span style="font-size:9px;color:#94a3b8;font-weight:700">✓</span>':'')+'</td>'
      +'<td>'+_calChip(e.tipo,e.periodo)+'</td>'
      +'<td><span data-ficha="'+_calEsc(e.t)+'" style="cursor:pointer;font-weight:700;color:var(--brand)">'+_calEsc(e.t)+'</span> '+tag+_calBadge(e)+' <span class="muted" style="font-size:11px">'+_calEsc((_calNombre(e.t)||'').slice(0,22))+'</span></td>'
      +'<td>'+_calDetalle(e)+'</td></tr>';
  }).join('');
  var mob=ev.map(function(e){
    var pasado=(y>=nowY)&&(e.fecha<hoy);
    var tag=e.grp==='cartera'?'<span class="cal-gtag cart">cartera</span>':(e.grp==='analizada'?'<span class="cal-gtag ana">analizada</span>':(e.grp==='universo'?'<span class="cal-gtag uni">universo</span>':'<span class="cal-gtag rad">radar</span>'));
    return '<div class="cal-ecard '+(e.grp==='cartera'?'e-cart':'e-rad')+(pasado?' e-past':'')+'"><div class="ec-h"><span class="cal-fdate">'+_calFmtF(e.fecha)+(pasado&&e.tipo!=='res'?' ✓':'')+'</span>'+_calChip(e.tipo,e.periodo)+tag+_calBadge(e)+'</div><div class="ec-t"><span class="tk" data-ficha="'+_calEsc(e.t)+'" style="cursor:pointer">'+_calEsc(e.t)+'</span> <span class="muted" style="font-size:11px">'+_calEsc((_calNombre(e.t)||'').slice(0,24))+'</span></div><div class="cal-det">'+_calDetalle(e)+'</div></div>';
  }).join('');
  var notaPas=(nPas&&y===nowY)?(' Los <b>'+nPas+'</b> eventos ya pasados van atenuados (✓) para resaltar lo pendiente.'):'';
  return '<div class="card"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px">'+amb+'<span style="width:1px;height:18px;background:var(--line);margin:0 4px"></span>'+tip+'<span style="width:1px;height:18px;background:var(--line);margin:0 4px"></span>'+empDD+'</div>'
    +'<div class="pos-desk" style="overflow:auto"><table style="width:100%"><tbody>'+(rows||'<tr><td class="muted" style="padding:8px">Sin eventos con este filtro.</td></tr>')+'</tbody></table></div>'
    +'<div class="pos-mob">'+(mob||'<div class="muted" style="font-size:12.5px;padding:6px">Sin eventos con este filtro.</div>')+'</div>'
    +'<div class="muted" style="font-size:11px;margin-top:6px">Eventos de '+y+'. Fondo ámbar = cartera · azul = prevista del radar. Clic en la empresa para abrir su ficha.'+notaPas+'</div></div>';
}

function _calPad2(n){ return (n<10?'0':'')+n; }
function _calMensualHTML(){
  var y=_calYearSel, nowY=_calNowY();
  if(_calMes==null) _calMes=(y===nowY)?new Date().getMonth():0;
  if(_calMes<0)_calMes=0; if(_calMes>11)_calMes=11;
  var ev=calEventosAnio(y, window._calShowAna, window._calShowUni).filter(function(e){ return e.fecha && (''+e.fecha).slice(0,4)==String(y); });
  var cnt=[0,0,0,0,0,0,0,0,0,0,0,0]; ev.forEach(function(e){ var m=(+(''+e.fecha).slice(5,7))-1; if(m>=0&&m<12)cnt[m]++; });
  var chips=''; for(var i=0;i<12;i++){ chips+='<button class="calMchip'+(i===_calMes?' on':'')+(cnt[i]?'':' empty')+'" data-calmes="'+i+'">'+_CAL_MES[i]+(cnt[i]?'<span class="cm-cnt">'+cnt[i]+'</span>':'')+'</button>'; }
  var mnav='<div class="cal-mnav"><button class="btn sm calMarw" data-calmd="-1" title="Mes anterior">◀</button><span class="cal-mtitle">'+_CAL_MESL[_calMes]+'</span><button class="btn sm calMarw" data-calmd="1" title="Mes siguiente">▶</button><div class="cal-mchips">'+chips+'</div></div>';
  /* eventos del mes por día */
  var EVD={}; ev.forEach(function(e){ var m=(+(''+e.fecha).slice(5,7))-1; if(m===_calMes){ var k=(''+e.fecha).slice(0,10); (EVD[k]=EVD[k]||[]).push(e); } });
  var col={exdiv:'#d97706',pago:'#16a34a',junta:'#c2410c',res:'#2563eb'};
  var first=new Date(y,_calMes,1); var fw=(first.getDay()+6)%7; var dim=new Date(y,_calMes+1,0).getDate();
  var hoy=_calHoy();
  var dow=['L','M','X','J','V','S','D'];
  var grid='<div class="cal-grid">'+dow.map(function(d,i){ return '<div class="cal-dow'+(i>=5?' we':'')+'">'+d+'</div>'; }).join('');
  var cells=[]; for(var a=0;a<fw;a++)cells.push(null); for(var d=1;d<=dim;d++)cells.push(d); while(cells.length%7!==0)cells.push(null);
  cells.forEach(function(d){
    if(d===null){ grid+='<div class="cal-cell out"></div>'; return; }
    var iso=y+'-'+_calPad2(_calMes+1)+'-'+_calPad2(d);
    var es=(EVD[iso]||[]).slice().sort(function(a,b){ var P={pago:0,exdiv:1,res:2,junta:3}; return (P[a.tipo]==null?9:P[a.tipo])-(P[b.tipo]==null?9:P[b.tipo]); });
    var we=((new Date(y,_calMes,d).getDay()+6)%7)>=5;
    var isToday=(iso===hoy);
    var cls='cal-cell'+(we?' we':'')+(isToday?' today':'')+(_calSelDay===iso?' sel':'');
    var pills='<div class="cal-evwrap">';
    es.slice(0,3).forEach(function(e){ var c=col[e.tipo]||'#64748b'; var am=(e.tipo==='pago'&&e.sh&&e.imp)?'<span class="am">'+_calEur(e.sh*e.imp*0.81)+'</span>':''; pills+='<span class="cal-evp '+(e.grp==='cartera'?'cart':'rad')+(e.proyectado?' proy':(e.estimado?' est':''))+'"><i style="background:'+c+'"></i>'+_calEsc(e.t)+am+'</span>'; });
    if(es.length>3)pills+='<span class="cal-more">+'+(es.length-3)+' más</span>';
    pills+='</div>';
    grid+='<div class="'+cls+'" data-calday="'+iso+'"><span class="cal-dn">'+d+'</span>'+(es.length?pills:'')+'</div>';
  });
  grid+='</div>';
  var leg='<div class="cal-leg"><span><i style="background:#16a34a"></i>dividendo</span><span><i style="background:#d97706"></i>ex-div</span><span><i style="background:#2563eb"></i>resultados</span><span><i style="background:#c2410c"></i>junta</span><span class="muted">· etiqueta ámbar = cartera · azul = radar · borde punteado = proyectado/estimado</span></div>';
  /* detalle: día seleccionado o lista del mes */
  var det='';
  if(_calSelDay && (''+_calSelDay).slice(0,7)===y+'-'+_calPad2(_calMes+1)){
    var dd=_calSelDay.split('-'); var des=(EVD[_calSelDay]||[]).slice().sort(function(a,b){ var P={pago:0,exdiv:1,res:2,junta:3}; return (P[a.tipo]==null?9:P[a.tipo])-(P[b.tipo]==null?9:P[b.tipo]); });
    det='<div class="cal-detail"><h4>'+(+dd[2])+' de '+_CAL_MESL[_calMes]+' '+y+' · '+(des.length||'sin')+' evento'+(des.length===1?'':'s')+' <button class="btn sm calDayClr" data-caldayclr="1">ver todo el mes</button></h4>'+(des.length?des.map(_calDetRow).join(''):'<div class="muted" style="font-size:12.5px">Sin eventos este día.</div>')+'</div>';
  } else {
    var me=ev.filter(function(e){ return (+(''+e.fecha).slice(5,7))-1===_calMes; }).sort(function(a,b){ return a.fecha<b.fecha?-1:1; });
    det='<div class="cal-detail"><h4>Eventos de '+_CAL_MESL[_calMes]+' '+y+' ('+me.length+')</h4>'+(me.length?me.map(_calDetRow).join(''):'<div class="muted" style="font-size:12.5px">Sin eventos este mes.</div>')+'</div>';
  }
  return '<div class="card cal-monthcard">'+mnav+grid+leg+det+'</div>';
}
function _calDetRow(e){
  var dd=(''+e.fecha).split('-');
  var grp=e.grp==='cartera'?'<span class="cal-gtag cart">cartera</span>':'<span class="cal-gtag rad">radar</span>';
  return '<div class="cal-drow"><div class="cal-dd">'+dd[2]+' '+_CAL_MES[(+dd[1])-1].toLowerCase()+'</div><div>'+_calChip(e.tipo,e.periodo)+'</div><div style="flex:1"><span class="tk" data-ficha="'+_calEsc(e.t)+'" style="cursor:pointer">'+_calEsc(e.t)+'</span> '+grp+_calBadge(e)+' <span class="muted" style="font-size:11px">'+_calEsc((_calNombre(e.t)||'').slice(0,22))+'</span><div class="cal-det">'+_calDetalle(e)+'</div></div></div>';
}

function _calDivsHTML(){
  var y=_calYearSel, nowY=_calNowY(); var d=calDivMesEmpresas(y);
  var head='<tr><th style="text-align:left">Empresa</th>'+_CAL_MES.map(function(m){ return '<th>'+m+'</th>'; }).join('')+'<th>Total</th></tr>';
  var body=d.rows.map(function(r){
    return '<tr><td style="text-align:left;white-space:nowrap"><span data-ficha="'+_calEsc(r.t)+'" style="cursor:pointer;font-weight:700;color:var(--brand)">'+_calEsc(r.t)+'</span> <span class="muted" style="font-size:11px">'+_calEsc((_calNombre(r.t)||'').slice(0,18))+'</span></td>'
      +r.neto.map(function(v){ return v>=1?'<td style="color:#166534;font-weight:600;font-variant-numeric:tabular-nums">'+_calEur(v)+'</td>':'<td class="muted">·</td>'; }).join('')
      +'<td style="font-weight:800;background:#f8fafc;font-variant-numeric:tabular-nums">'+_calEur(r.total)+'</td></tr>';
  }).join('');
  if(!body) body='<tr><td colspan="14" class="muted" style="padding:8px">Sin dividendos este año.</td></tr>';
  var totMes='<tr style="font-weight:800;background:#eef2f7"><td style="text-align:left">Total cobrado / mes</td>'+d.totMes.map(function(v){ return '<td style="font-variant-numeric:tabular-nums">'+(v>=1?_calEur(v):'·')+'</td>'; }).join('')+'<td style="font-variant-numeric:tabular-nums">'+_calEur(d.netoTotal)+'</td></tr>';
  var lbl=d.irpfPrevision?('Previsión devolución IRPF (retenc. '+(y-1)+')'):('Devolución IRPF dividendos (retenc. '+(y-1)+')');
  var irpfRow='<tr style="color:#166534;font-weight:700;background:#ecfdf5"><td style="text-align:left">'+lbl+'</td>'+_CAL_MES.map(function(m,i){ return '<td style="font-variant-numeric:tabular-nums">'+((i===3&&d.irpf)?'+'+_calEur(d.irpf):'·')+'</td>'; }).join('')+'<td style="font-variant-numeric:tabular-nums">+'+_calEur(d.irpf)+'</td></tr>';
  var net=d.totMes.slice(); net[3]+=d.irpf;
  var netRow='<tr style="font-weight:800;background:#f1f5f9"><td style="text-align:left">Neto en caja / mes</td>'+net.map(function(v){ return '<td style="font-variant-numeric:tabular-nums">'+(v>=1?_calEur(v):'·')+'</td>'; }).join('')+'<td style="font-variant-numeric:tabular-nums">'+_calEur(d.total)+'</td></tr>';
  var nota = y>nowY ? 'Año <b>proyectado</b> (dividendos.json + Plan/Simulador, incluye previstas del radar).'
           : (y===nowY ? 'Año en curso: <b>cartera real cobrada</b> + previsto de las <b>compras pendientes de ejecutar</b>.'
           : 'Año real: dividendos <b>cobrados</b> por empresa (cuadra con tu pestaña Dividendos).');
  var mob=d.rows.map(function(r){ var chips=r.neto.map(function(v,i){ return v>=1?'<span class="cal-mchip2"><b>'+_CAL_MES[i]+'</b> '+_calEur(v)+'</span>':''; }).filter(Boolean).join('');
    return '<div class="cal-lcard"><div class="cal-lh"><div class="tk" data-ficha="'+_calEsc(r.t)+'" style="cursor:pointer">'+_calEsc(r.t)+' <span class="muted" style="font-size:10px">'+_calEsc((_calNombre(r.t)||'').slice(0,16))+'</span></div><div class="cal-ty">'+_calEur(r.total)+'<span>año</span></div></div><div class="cal-dchips">'+chips+'</div></div>';
  }).join('');
  var mobSum='<div class="cal-lcard sumc"><div class="cal-lh"><div class="tk">Resumen '+y+'</div><div class="cal-ty">'+_calEur(d.total)+'<span>neto en caja</span></div></div><div class="cal-lg"><div class="m"><span>Total cobrado</span><b class="pos">'+_calEur(d.netoTotal)+'</b></div><div class="m"><span>Devolucion IRPF (abr)</span><b class="pos">+'+_calEur(d.irpf)+'</b></div></div></div>';
  function _calPayMonths(t){ var mm=[0,0,0,0,0,0,0,0,0,0,0,0], n=0; calEventosDe(t,y).forEach(function(e){ if(e.tipo==='pago' && (''+e.fecha).slice(0,4)==String(y)){ var m=(+(''+e.fecha).slice(5,7))-1; if(m>=0&&m<12&&!mm[m]){ mm[m]=1; n++; } } }); return {t:t,mm:mm,n:n}; }
  function _calXSection(tickers,label,col,bg){
    var arr=tickers.map(_calPayMonths).filter(function(r){return r.n>0;}).sort(function(a,b){return a.t.localeCompare(b.t);});
    if(!arr.length) return {rows:'',mob:''};
    var rows='<tr style="background:'+bg+'"><td colspan="14" style="text-align:left;font-weight:800;color:'+col+'">'+label+' &#10005; = mes con pago (no en cartera)</td></tr>'
      +arr.map(function(r){ return '<tr><td style="text-align:left;white-space:nowrap"><span data-ficha="'+_calEsc(r.t)+'" style="cursor:pointer;font-weight:700;color:'+col+'">'+_calEsc(r.t)+'</span> <span class="muted" style="font-size:11px">'+_calEsc((_calNombre(r.t)||'').slice(0,18))+'</span></td>'
        +r.mm.map(function(v){ return v?'<td style="color:'+col+';font-weight:800;text-align:center">&#10005;</td>':'<td class="muted" style="text-align:center">&#183;</td>'; }).join('')
        +'<td style="text-align:center;font-weight:800;color:'+col+'">'+r.n+'</td></tr>'; }).join('');
    var mob='<div class="cal-lcard sumc" style="background:'+bg+'"><div class="cal-lh"><div class="tk" style="color:'+col+'">'+label+' &#10005; mes con pago</div></div></div>'
      +arr.map(function(r){ var chips=r.mm.map(function(v,i){ return v?'<span class="cal-mchip2" style="color:'+col+'"><b>'+_CAL_MES[i]+'</b> &#10005;</span>':''; }).filter(Boolean).join(''); return '<div class="cal-lcard"><div class="cal-lh"><div class="tk" data-ficha="'+_calEsc(r.t)+'" style="cursor:pointer;color:'+col+'">'+_calEsc(r.t)+'</div><div class="cal-ty">'+r.n+'<span>pagos</span></div></div><div class="cal-dchips">'+chips+'</div></div>'; }).join('');
    return {rows:rows,mob:mob};
  }
  var _sA=window._calShowAna?_calXSection(_calDossierAna(),'Analizadas sin asignar (con dossier)','#6366f1','#eef2ff'):{rows:'',mob:''};
  var _sU=window._calShowUni?_calXSection(_calUniversoAna(),'Universo sin asignar (sin dossier)','#334155','#eef2f7'):{rows:'',mob:''};
  var anaRows=_sA.rows+_sU.rows;
  var anaMob=_sA.mob+_sU.mob;
  var anaNota=(window._calShowAna||window._calShowUni)?' Las empresas <b>sin asignar</b> se marcan con <b>&#10005;</b> en sus meses de pago (no tienes acciones, sin importe): <b style="color:#6366f1">analizadas</b> con dossier, <b style="color:#334155">universo</b> sin dossier.':'';
  if(false){
    anaRows=''
      +[].map(function(r){ return '<tr><td style="text-align:left;white-space:nowrap"><span data-ficha="'+_calEsc(r.t)+'" style="cursor:pointer;font-weight:700;color:#6366f1">'+_calEsc(r.t)+'</span> <span class="muted" style="font-size:11px">'+_calEsc((_calNombre(r.t)||'').slice(0,18))+'</span></td>'
        +r.mm.map(function(v){ return v?'<td style="color:#6366f1;font-weight:800;text-align:center">&#10005;</td>':'<td class="muted" style="text-align:center">·</td>'; }).join('')
        +'<td style="text-align:center;font-weight:800;color:#6366f1">'+r.n+'</td></tr>'; }).join('');
  }
  return '<div class="card cal-divcard"><div class="pos-desk" style="overflow:auto"><table class="calDivt" style="border-collapse:collapse;width:100%">'
    +'<style>.calDivt th,.calDivt td{border:1px solid var(--line);padding:3px 6px;text-align:right;font-size:12px}.calDivt th:first-child,.calDivt td:first-child{text-align:left}</style>'
    +head+body+totMes+irpfRow+netRow+anaRows+'</table></div>'
    +'<div class="pos-mob">'+(mob||'<div class="muted" style="font-size:12.5px;padding:6px">Sin dividendos este ano.</div>')+(d.rows.length?mobSum:'')+anaMob+'</div>'
    +'<div class="muted" style="font-size:11px;margin-top:6px">'+nota+' Cada celda = neto de esa empresa ese mes (× 0,81). En abril el IRPF entra como <b>ingreso</b> (devolución de retenciones del año anterior).'+anaNota+'</div>';
}

/* Cambia solo el número de año y la etiqueta (feedback en vivo del slider, sin reconstruir la barra). */
function _calYearNumLive(ny){
  var n=document.getElementById('calYearNum'); if(n) n.textContent=ny;
  var g=document.getElementById('calYearTag'); if(g) g.innerHTML=_calYearTagHTML(ny);
}
/* Repinta KPIs + cuerpo para el año actual SIN tocar la barra (mantiene el slider mientras se arrastra). */
function _calBodyRepaint(){
  var kp=document.getElementById('calKpis'); if(kp) kp.innerHTML=_calKpisHTML();
  var body=document.getElementById('calBody'); if(!body) return;
  body.innerHTML = !_calDatosOK ? '<div class="card"><div class="muted" style="padding:10px">Cargando calendario…</div></div>'
    : (_calVista==='agenda'?_calAgendaHTML() : (_calVista==='mensual'?_calMensualHTML() : _calDivsHTML()));
}
function _calClampYear(ny){ var ys=calYearsDisponibles(); if(!ys.length)return ny; return Math.max(ys[0],Math.min(ys[ys.length-1],ny)); }
function _calInitListeners(){
  if(_calListo) return; _calListo=true;
  document.addEventListener('click', function(e){
    var t=e.target; if(!t||!t.closest) return;
    var hy=t.closest('[data-calhoy]'); if(hy){ _calYearSel=_calClampYear(_calNowY()); _calMes=new Date().getMonth(); _calSelDay=null; _calPaint(); return; }
    var yb=t.closest('.calYbtn'); if(yb){ var dd=parseInt(yb.getAttribute('data-caldy'),10)||0; _calYearSel=_calClampYear(_calYearSel+dd); _calPaint(); return; }
    var sb=t.closest('.calSubtab'); if(sb){ _calVista=sb.getAttribute('data-calv')||'agenda'; _calPaint(); return; }
    var fb=t.closest('.calFbtn'); if(fb){ var vt=fb.getAttribute('data-calf'), va=fb.getAttribute('data-cala'); if(vt!=null)_calFil.tipo=vt; if(va!=null)_calFil.ambito=va; _calPaint(); return; }
    var mc=t.closest('.calMchip'); if(mc){ _calMes=parseInt(mc.getAttribute('data-calmes'),10)||0; _calSelDay=null; _calBodyRepaint(); return; }
    var ma=t.closest('.calMarw'); if(ma){ var md=parseInt(ma.getAttribute('data-calmd'),10)||0; _calSelDay=null; var nm=(_calMes==null?0:_calMes)+md; if(nm<0){ if(_calYearSel>calYearsDisponibles()[0]){ _calYearSel--; _calMes=11; } else _calMes=0; _calPaint(); return; } if(nm>11){ var ys=calYearsDisponibles(); if(_calYearSel<ys[ys.length-1]){ _calYearSel++; _calMes=0; } else _calMes=11; _calPaint(); return; } _calMes=nm; _calBodyRepaint(); return; }
    var cd=t.closest('[data-calday]'); if(cd){ if(t.closest('[data-ficha]'))return; var iso=cd.getAttribute('data-calday'); _calSelDay=(_calSelDay===iso)?null:iso; _calBodyRepaint(); return; }
    var dc=t.closest('.calDayClr'); if(dc){ _calSelDay=null; _calBodyRepaint(); return; }
  });
  /* Slider de año: en vivo solo actualiza el número (fluido al arrastrar); al soltar repinta el contenido. */
  document.addEventListener('input', function(e){ var r=e.target; if(!r||r.id!=='calYearRange') return; _calYearSel=_calClampYear(parseInt(r.value,10)||_calNowY()); _calYearNumLive(_calYearSel); });
  document.addEventListener('change', function(e){ var s=e.target; if(!s) return;
    if(s.id==='calYearRange'){ _calYearSel=_calClampYear(parseInt(s.value,10)||_calNowY()); _calBodyRepaint(); return; }
    if(s.id==='calShowAna'){ window._calShowAna=!!s.checked; _calPaint(); return; }
    if(s.id==='calShowUni'){ window._calShowUni=!!s.checked; _calPaint(); return; }
    if(s.classList&&s.classList.contains('calEmpSel')){ _calFil.empresa=s.value||'todas'; _calBodyRepaint(); return; }
  });
}
