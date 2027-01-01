/* [C18 · 27-jul-2026] La inflacion FIRE se leia de DOS sitios distintos: el bloque de Coast FIRE
   la buscaba en DB.config.proyeccion.fireInfla y el de FIRE por dividendo en la raiz DB.config.fireInfla.
   Rellenar una NO afectaba al otro bloque y los dos caian al 2,5 % por separado, asi que la app mostraba
   dos anios de independencia calculados con supuestos distintos sin decirlo. Un unico punto de lectura. */
function fireInflaPct(){
  var p=(typeof DB!=='undefined'&&DB.config&&DB.config.proyeccion)||{};
  var raiz=(typeof DB!=='undefined'&&DB.config)||{};
  var v=null;
  if(p.fireInfla!=null) v=p.fireInfla;
  else if(raiz.fireInfla!=null) v=raiz.fireInfla;
  else if(p.inflacionNomina!=null) v=p.inflacionNomina;
  v=(typeof num==='function')?num(v):parseFloat(v);
  return (v!=null&&isFinite(v)&&v>0)?v:0.025;
}
let grafYear=new Date().getFullYear(); let _objCache={};
const GRAF_COLS=['#2563eb','#16a34a','#d97706','#dc2626','#7c3aed','#0891b2','#db2777','#65a30d','#ea580c','#0d9488','#9333ea','#475569'];
const SECTOR={"IBE": "REGULADAS", "SAN": "FINANCIERAS", "REP": "COMMODITY", "MAP": "FINANCIERAS", "ELE": "REGULADAS", "A3M": "CONSUMO", "VIS": "CONSUMO", "ITX": "INDUSTRIAL", "EBRO": "CONSUMO", "FAE": "SALUD", "ACS": "INDUSTRIAL", "VID": "INDUSTRIAL", "AENA": "CONCESIONAL", "CABK": "FINANCIERAS", "PRM": "SALUD", "BKT": "FINANCIERAS", "R4": "FINANCIERAS", "MCM": "CONSUMO", "SCYR": "CONCESIONAL", "FCC": "CONCESIONAL", "ENG": "REGULADAS", "BBVA": "FINANCIERAS", "ANA": "CONCESIONAL", "TEF": "ESCALABLES", "ACX": "COMMODITY", "AIR": "INDUSTRIAL", "FER": "CONCESIONAL", "MTS": "COMMODITY", "IAG": "CONSUMO", "IDR": "ESCALABLES", "ANE": "CONCESIONAL", "GRF": "SALUD", "CIE": "INDUSTRIAL", "ROVI": "SALUD", "COL": "INMOBILIARIAS", "ALM": "SALUD", "PUIG": "CONSUMO", "APAM.AS": "COMMODITY", "GRE": "CONCESIONAL", "TRE": "INDUSTRIAL", "SLR": "CONCESIONAL", "ENO": "CONCESIONAL", "CAF": "INDUSTRIAL", "MAKS": "ESCALABLES", "HOME": "INMOBILIARIAS", "GEST": "INDUSTRIAL", "MEL": "CONSUMO", "LLN": "ESCALABLES", "RLIA": "INMOBILIARIAS", "CEV": "INMOBILIARIAS", "MVC": "INMOBILIARIAS", "PHM": "SALUD", "PSG": "ESCALABLES", "ART": "INDUSTRIAL", "ECO": "CONCESIONAL", "LDA": "FINANCIERAS", "AEDAS": "INMOBILIARIAS", "COXG": "CONCESIONAL", "ADX": "CONCESIONAL", "ENC": "COMMODITY", "GSJ": "INDUSTRIAL", "OHLA": "INDUSTRIAL", "PRS": "CONSUMO", "GIGA": "ESCALABLES", "TUB": "INDUSTRIAL", "AMP": "ESCALABLES", "NXT": "INDUSTRIAL", "TLGO": "INDUSTRIAL", "ALNT": "FINANCIERAS", "ECR": "COMMODITY", "BKY": "COMMODITY", "AZK": "INDUSTRIAL", "RJF": "SALUD", "ARM": "INMOBILIARIAS", "AI": "INDUSTRIAL", "NEA": "INDUSTRIAL", "OLE": "CONSUMO", "VOC": "CONSUMO", "TRG": "INDUSTRIAL", "LGT": "INDUSTRIAL", "ADZ": "CONSUMO", "EZE": "ESCALABLES", "REN": "INMOBILIARIAS", "RIO": "CONSUMO", "PVA": "CONSUMO", "CCEP": "CONSUMO", "NYE": "INMOBILIARIAS", "SEC": "CONSUMO", "UBS": "INDUSTRIAL", "NTGY": "REGULADAS", "LOG": "CONSUMO", "AMS": "ESCALABLES", "RED": "REGULADAS", "UNI": "FINANCIERAS", "FDR": "INDUSTRIAL", "CLNX": "CONCESIONAL", "MRL": "INMOBILIARIAS", "IBG": "COMMODITY", "ORY": "SALUD", "CIRSA": "CONSUMO"};
const SUBTIPO={"IBE": "Eléctrica + Renovables", "SAN": "Banca Universal", "REP": "Oil & Gas Integrado", "MAP": "Seguros Multirramo", "ELE": "Eléctrica Integrada", "A3M": "Medios / Publicidad TV", "VIS": "Envoltura Cárnica (Defens.)", "ITX": "Retail Moda (Fast Fashion)", "EBRO": "Alimentación (Defensivo)", "FAE": "Genéricos + Specialty", "ACS": "Construcción / Ingeniería", "VID": "Envases de Vidrio", "AENA": "Infraestructura Aeroportuaria", "CABK": "Banca Retail + Seguros", "PRM": "Productos Sanitarios", "BKT": "Banca Privada/Pymes", "R4": "Banca de Inversión", "MCM": "Papel de Fumar (Defensivo)", "SCYR": "Autopistas + Construcción", "FCC": "Servicios Amb. + Agua", "ENG": "Red Gas Natural", "BBVA": "Banca Universal", "ANA": "Agua + Infraestructuras", "TEF": "Telecomunicaciones", "ACX": "Acero Inoxidable", "AIR": "Aeronáutica / Defensa", "FER": "Autopistas + Aeropuertos", "MTS": "Acero / Minería", "IAG": "Aviación Comercial", "IDR": "IT Defensa / Transporte", "ANE": "Renovables (PPA+Mercado)", "GRF": "Hemoderivados / Diagnóstico", "CIE": "Automoción / Componentes", "ROVI": "CDMO + Specialty Pharma", "COL": "SOCIMI Oficinas Prime", "ALM": "Dermatología / Especialidades", "PUIG": "Lujo / Fragancias", "APAM.AS": "Acero Inoxidable", "GRE": "Renovables Emergentes", "TRE": "Ingeniería EPC", "SLR": "Fotovoltaica (PPA+Mercado)", "ENO": "Ingeniería + Renovables", "CAF": "Fabricación Ferroviaria", "MAKS": "Marketing Digital / Tech", "HOME": "Promotora Residencial", "GEST": "Automoción / Estampación", "MEL": "Hotelero / Turismo", "LLN": "SaaS Comunicaciones Cert.", "RLIA": "Patrimonio + Promotora", "CEV": "SOCIMI Residencial", "MVC": "Promotora Residencial", "PHM": "Oncología Marina / Biotech", "PSG": "Seguridad Privada", "ART": "Componentes Red Eléctrica", "ECO": "Renovables (PPA)", "LDA": "Seguros No Vida", "AEDAS": "Promotora Residencial", "COXG": "Renovables Emergentes", "ADX": "Comercializadora + Gen.", "ENC": "Celulosa + Energía Biomasa", "GSJ": "Construcción / Promotora", "OHLA": "Construcción / Ingeniería", "PRS": "Medios / Educación", "GIGA": "Cloud / Hosting", "TUB": "Tubería Industrial", "AMP": "Electrónica / Defensa", "NXT": "Textil Técnico", "TLGO": "Fabricación Ferroviaria", "ALNT": "Banca de Inversión/M&A", "ECR": "Química / Cloro", "BKY": "Minería / Uranio", "AZK": "Vending / Automatización", "RJF": "CDMO + Specialty Pharma", "ARM": "SOCIMI Oficinas", "AI": "Aeronáutica / Defensa", "NEA": "Máquinas Herramienta", "OLE": "Aceite de Oliva / Marcas", "VOC": "Medios / Prensa Regional", "TRG": "Tubería Industrial", "LGT": "Fundición / Automoción", "ADZ": "Retail Moda", "EZE": "Servicios Técnicos Redes", "REN": "Trading Inmobiliario", "RIO": "Vinos y Bebidas", "PVA": "Alimentación / Acuicultura", "CCEP": "Embotelladora Bebidas", "NYE": "Promotora / Suelo", "SEC": "Producción Audiovisual", "UBS": "Construcción / Promotora", "NTGY": "Gas + Eléctrica", "LOG": "Distribución Logística", "AMS": "Software B2B Travel", "RED": "Red Eléctrica Transporte", "UNI": "Banca Retail Regional", "FDR": "Equipamiento Piscinas", "CLNX": "Torres Telecom", "MRL": "SOCIMI Diversificada", "IBG": "Papel / Energía", "ORY": "Biotech / Oncología", "CIRSA": "Juego / Casino"};
function grafYears(){ const s=new Set(); (DB.movimientos||[]).forEach(m=>{ if(m.fecha)s.add(+m.fecha.slice(0,4)); }); (DB.presupuesto||[]).forEach(p=>{ if(typeof pAnio==='function')s.add(pAnio(p)); }); s.add(new Date().getFullYear()); return [...s].filter(Boolean).sort((a,b)=>b-a); }
function gAbrev(v){ const a=Math.abs(v); if(a>=1e6)return (v/1e6).toFixed(1).replace('.',',')+'M€'; if(a>=1000)return Math.round(v/1000)+'k€'; return Math.round(v)+'€'; }
/* [C16 · 27-jul-2026] Tercera unidad. Hasta ahora el eje solo sabía euros o porcentajes, y la
   gráfica de consumo de Mazinger (L/100km) salía rotulada en € y redondeada a entero: con consumos
   entre 4,8 y 7,1 el eje ponía «0€ · 2€ · 4€ · 5€ · 7€». `unit` es opcional y sin ella el
   comportamiento es exactamente el de antes, así que las otras gráficas no se enteran. */
function gUnitLbl(v,unit){ return (Math.round(v*10)/10).toString().replace('.',',')+(unit?' '+unit:''); }
function gYAxis(mn,mx,padL,padT,plotH,W,pct,unit){ const N=4; let g=''; for(let i=0;i<=N;i++){ const v=mn+(mx-mn)*i/N; const y=padT+plotH-((mx-mn)?((v-mn)/(mx-mn)):0)*plotH; const lbl=unit?gUnitLbl(v,unit):(pct?(v.toFixed(0)+'%'):gAbrev(v)); g+=`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W-12}" y2="${y.toFixed(1)}" stroke="#eef2f7"/><text x="${(padL-4).toFixed(1)}" y="${(y+3).toFixed(1)}" text-anchor="end" font-size="11" fill="#64748b">${lbl}</text>`; } return g; }
function gEsc(x){ return (''+x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function gBars(title,labels,series,opt){ opt=opt||{}; const W=Math.max(340,labels.length*(series.length>1?40:30)+50),H=num(opt.h)||280,padL=46,padB=26,padT=10;
  const max=Math.max(1,...series.reduce((a,sg)=>a.concat(sg.vals.map(v=>Math.abs(num(v)))),[]));
  const plotH=H-padB-padT,plotW=W-padL-12,gw=plotW/labels.length,bw=Math.min(26,(gw-6)/series.length);
  let bars='',xlab='';
  labels.forEach((lb,i)=>{ const gx=padL+i*gw+(gw-bw*series.length)/2;
    series.forEach((sg,si)=>{ const v=num(sg.vals[i]); const h=Math.round(Math.abs(v)/max*plotH); const x=gx+si*bw; const y=padT+plotH-h;
      bars+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw-2).toFixed(1)}" height="${h}" fill="${sg.color}"><title>${gEsc(lb)} · ${sg.name}: ${opt.pct?v.toFixed(1)+'%':fmt(v)}</title></rect>`; });
    xlab+=`<text x="${(padL+i*gw+gw/2).toFixed(1)}" y="${H-7}" font-size="11" text-anchor="middle" fill="#64748b">${gEsc(lb)}</text>`; });
  const yax=gYAxis(0,max,padL,padT,plotH,W,opt.pct);
  const leg=series.length>1?`<div style="display:flex;gap:12px;font-size:11px;margin-top:2px">${series.map(sg=>`<span><span style="display:inline-block;width:10px;height:10px;background:${sg.color};border-radius:2px;margin-right:4px"></span>${sg.name}</span>`).join('')}</div>`:'';
  return `<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${title}</div><div style="overflow-x:auto"><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" preserveAspectRatio="xMidYMid meet">${yax}${bars}${xlab}</svg></div>${leg}</div>`; }
function gDonut(title,items,opt){ opt=opt||{}; const _dsz=num(opt.size)||140; items=items.filter(x=>num(x.val)>0).sort((a,b)=>b.val-a.val); const tot=items.reduce((s,x)=>s+num(x.val),0);
  if(!tot)return `<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${title}</div><div class="muted" style="font-size:12px">Sin datos.</div></div>`;
  const cx=70,cy=70,r=58,rin=34; let segs='';
  if(items.length===1){ const col=items[0].color||GRAF_COLS[0]; segs=`<circle cx="${cx}" cy="${cy}" r="${((r+rin)/2).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${r-rin}"><title>${gEsc(items[0].label)}: ${fmt(items[0].val)} (100%)</title></circle>`; }
  else { let a0=-Math.PI/2; items.forEach((x,i)=>{ const frac=num(x.val)/tot; const a1=a0+frac*2*Math.PI; const lg=frac>0.5?1:0; const col=x.color||GRAF_COLS[i%GRAF_COLS.length];
    const x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1),xi1=cx+rin*Math.cos(a1),yi1=cy+rin*Math.sin(a1),xi0=cx+rin*Math.cos(a0),yi0=cy+rin*Math.sin(a0);
    segs+=`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${lg} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L${xi1.toFixed(1)} ${yi1.toFixed(1)} A${rin} ${rin} 0 ${lg} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${col}"><title>${gEsc(x.label)}: ${fmt(x.val)} (${(frac*100).toFixed(1)}%)</title></path>`; a0=a1; }); }
  const leg=items.map((x,i)=>`<div style="font-size:11px;margin:1px 0;white-space:nowrap"><span style="display:inline-block;width:10px;height:10px;background:${x.color||GRAF_COLS[i%GRAF_COLS.length]};border-radius:2px;margin-right:5px"></span>${gEsc(x.label)} <b>${fmt(x.val)}</b> <span class="muted">${(x.val/tot*100).toFixed(0)}%</span></div>`).join('');
  return `<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${title}</div><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><svg width="${_dsz}" height="${_dsz}" viewBox="0 0 140 140">${segs}<text x="70" y="74" font-size="10" text-anchor="middle" fill="#475569">${fmt(tot)}</text></svg><div style="flex:1;min-width:150px">${leg}</div></div></div>`; }
/* ===== [09-sep-2026] AVISO AL PASAR EL RATON (O EL DEDO) POR UNA BARRA =====
   Las graficas de LINEA ya tenian su aviso (_gtBind, justo debajo). Las de BARRAS no:
   unas no decian nada y otras usaban el <title> del navegador, que tarda casi un segundo
   en aparecer, no se puede dar estilo y EN EL MOVIL NO SALE NUNCA.
   Esto es deliberadamente simple y no toca el sistema de las lineas -- son dos piezas
   independientes para que arreglar una no rompa la otra. Cada barra (o mejor, cada zona
   sensible de columna entera, que es mas facil de acertar con el raton) lleva su texto en
   `data-bartip`, y UN solo manejador en el documento lo pinta. Los saltos de linea del
   texto se respetan: van como &#10; en el atributo y salen por `white-space:pre-line`. */
var _btEl=null, _btBound=false, _btTouch=0;
/* Texto -> atributo HTML. Sin esto, un apostrofe o un < de un concepto rompen el SVG entero. */
function _btAttr(txt){
  return (''+txt).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
                 .replace(/"/g,'&quot;').replace(/\n/g,'&#10;');
}
function _btNodo(){
  if(_btEl && document.body && document.body.contains(_btEl)) return _btEl;
  _btEl=document.createElement('div');
  _btEl.className='barTip';
  _btEl.style.cssText='position:fixed;z-index:9999;pointer-events:none;display:none;'
    +'background:#0f172a;color:#fff;font-size:11.5px;line-height:1.4;padding:6px 9px;'
    +'border-radius:7px;box-shadow:0 4px 14px rgba(0,0,0,.25);max-width:240px;white-space:pre-line';
  document.body.appendChild(_btEl);
  return _btEl;
}
function _btOcultar(){ if(_btEl) _btEl.style.display='none'; }
function _btMostrar(txt,x,y){
  if(!txt) { _btOcultar(); return; }
  var n=_btNodo(); n.textContent=txt; n.style.display='block';
  /* Que no se salga de la pantalla: por defecto arriba a la derecha del cursor, y si no
     cabe se da la vuelta. En el movil el dedo tapa el punto, asi que arriba es lo util. */
  var w=n.offsetWidth||160, h=n.offsetHeight||40;
  var px=x+14, py=y-h-12;
  if(px+w>window.innerWidth-8) px=Math.max(8,window.innerWidth-w-8);
  if(py<8) py=y+20;
  n.style.left=px+'px'; n.style.top=py+'px';
}
function barTipBind(){
  if(_btBound || typeof document==='undefined') return; _btBound=true;
  document.addEventListener('mousemove',function(e){
    var b=(e.target&&e.target.closest)?e.target.closest('[data-bartip]'):null;
    if(!b){ if(Date.now()-_btTouch>2500) _btOcultar(); return; }
    _btMostrar(b.getAttribute('data-bartip'), e.clientX, e.clientY);
  });
  /* Tactil: un toque en la columna enseña el aviso. No hay «quitar el raton», asi que se
     va al tocar fuera o cuando pasan un par de segundos y vuelve a moverse el raton. */
  document.addEventListener('touchstart',function(e){
    var b=(e.target&&e.target.closest)?e.target.closest('[data-bartip]'):null;
    if(!b){ _btOcultar(); return; }
    var t=(e.touches&&e.touches[0])||null; if(!t) return;
    _btTouch=Date.now();
    _btMostrar(b.getAttribute('data-bartip'), t.clientX, t.clientY);
  },{passive:true});
  window.addEventListener('scroll',_btOcultar,true);
  window.addEventListener('resize',_btOcultar);
}
/* Zona sensible de una columna entera. Se pinta ENCIMA de las barras y es transparente:
   asi se acierta con el raton aunque la barra sea de tres pixeles o valga cero. */
function btZona(x,y,w,h,txt){
  return '<rect x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" width="'+(+w).toFixed(1)+'" height="'+(+h).toFixed(1)+'"'
       +' fill="transparent" pointer-events="all" data-bartip="'+_btAttr(txt)+'"/>';
}

// === Tooltip interactivo genérico para gLine/gLines (guía vertical + puntos + etiqueta con fecha/valor al pasar el ratón) ===
const _gtReg={}; let _gtSeq=0, _gtBound=false;
function _gtHideAll(){ document.querySelectorAll('.gtTip').forEach(t=>t.style.display='none'); document.querySelectorAll('.gtGuide,.gtDotH').forEach(el=>el.style.display='none'); }
function _gtBind(){ if(_gtBound)return; _gtBound=true;
  document.addEventListener('mousemove',e=>{
    const svg=(e.target&&e.target.closest)?e.target.closest('.gtSvg'):null;
    if(!svg){ _gtHideAll(); return; }
    const id=svg.getAttribute('data-gt'); const D=_gtReg[id]; if(!D){ _gtHideAll(); return; }
    const r=svg.getBoundingClientRect(); if(!r.width)return;
    const vx=(e.clientX-r.left)*D.W/r.width;
    let bi=0,bd=Infinity; for(let i=0;i<D.xs.length;i++){ const dd=Math.abs(D.xs[i]-vx); if(dd<bd){bd=dd;bi=i;} }
    const gx=D.xs[bi];
    document.querySelectorAll('.gtTip').forEach(t=>{ if(t.getAttribute('data-gt')!==id)t.style.display='none'; });
    const g=svg.querySelector('.gtGuide'); if(g){ g.setAttribute('x1',gx); g.setAttribute('x2',gx); g.style.display=''; }
    D.series.forEach((s,si)=>{ const c=svg.querySelector('.gtDotH'+si); if(c){ c.setAttribute('cx',gx); c.setAttribute('cy',D.Y(s.vals[bi]).toFixed(1)); c.style.display=''; } });
    const wrap=svg.parentNode; const tip=wrap?wrap.querySelector('.gtTip'):null;
    if(tip){ let h=`<div style="font-weight:700;margin-bottom:2px">${gEsc(D.labels[bi])}</div>`;
      D.series.forEach(s=>{ const v=num(s.vals[bi]); const nm=s.name?`${gEsc(s.name)}: `:''; h+=`<div><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${s.color};margin-right:5px"></span>${nm}<b>${D.unit?gUnitLbl(v,D.unit):(D.pct?v.toFixed(1)+'%':fmt(v))}</b></div>`; });
      tip.innerHTML=h; const left=gx*r.width/D.W; tip.style.left=Math.max(58,Math.min(r.width-58,left))+'px'; tip.style.top='4px'; tip.style.display=''; }
  },{passive:true});
}
// Registra un gráfico y devuelve {id, guide, dots, tip} para inyectar en el SVG. geom:{W,padL,padT,plotH,plotW,mn,rng,pct}
function _gtRegister(labels,series,geom){
  if(Object.keys(_gtReg).length>300){ for(const k in _gtReg)delete _gtReg[k]; }
  const id='gt'+(++_gtSeq);
  const X=i=> labels.length>1 ? geom.padL+i*geom.plotW/(labels.length-1) : geom.padL+geom.plotW/2;
  const Y=v=> geom.padT+geom.plotH-((num(v)-geom.mn)/geom.rng)*geom.plotH;
  const xs=labels.map((_,i)=>X(i));
  _gtReg[id]={labels,series,xs,W:geom.W,Y,pct:!!geom.pct,unit:geom.unit||''};
  _gtBind();
  const guide=`<line class="gtGuide" x1="0" x2="0" y1="${geom.padT}" y2="${(geom.padT+geom.plotH).toFixed(1)}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" style="display:none"/>`;
  const dots=series.map((s,si)=>`<circle class="gtDotH gtDotH${si}" r="3.5" fill="${s.color}" stroke="#fff" stroke-width="1" style="display:none"/>`).join('');
  const tip=`<div class="gtTip" data-gt="${id}" style="display:none;position:absolute;pointer-events:none;background:#0f172a;color:#fff;font-size:11.5px;line-height:1.4;padding:6px 9px;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.25);z-index:20;white-space:nowrap;transform:translateX(-50%)"></div>`;
  return {id,guide,dots,tip};
}
function gLine(title,labels,vals,opt){ opt=opt||{}; const W=Math.max(340,labels.length*30+50),H=240,padL=44,padB=24,padT=12;
  const mn=Math.min(0,...vals.map(num)),mx=Math.max(1,...vals.map(num)),rng=(mx-mn)||1,plotH=H-padB-padT,plotW=W-padL-12;
  const X=i=>padL+(labels.length>1?i*plotW/(labels.length-1):plotW/2), Yf=v=>padT+plotH-((num(v)-mn)/rng)*plotH;
  const pts=vals.map((v,i)=>`${X(i).toFixed(1)},${Yf(v).toFixed(1)}`).join(' ');
  /* [C17] El <title> nativo del punto seguía rotulando en EUROS aunque C16 ya hubiera puesto la
     unidad en el eje y en el tooltip interactivo: al pasar el ratón sobre un punto de consumo salía
     «5,70 €». Se le pasa la misma unidad. */
  const _fmtV=v=>opt.unit?gUnitLbl(num(v),opt.unit):(opt.pct?num(v).toFixed(1)+'%':fmt(v));
  const dots=vals.map((v,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Yf(v).toFixed(1)}" r="2.5" fill="${opt.color||'#2563eb'}"><title>${gEsc(labels[i])}: ${_fmtV(v)}</title></circle>`).join('');
  /* [C17 · 27-jul-2026] Las etiquetas del eje X se pintaban TODAS, sin mirar si cabían. Con 19
     repostajes la separación es de ~31 px y una fecha «15/03/26» ocupa ~50: se solapaban hasta ser
     ilegibles. (Con «15/03» ya iban justas; al añadir el año en C16 se rompió del todo.) Ahora se
     calcula el paso a partir del ancho real de la etiqueta más larga y se pinta una de cada N,
     mostrando siempre la última. No se pierde nada: el tooltip sigue dando la fecha exacta de
     cualquier punto. Genérico, así que arregla también cualquier otra gráfica con muchos puntos. */
  const _lbAncho=labels.reduce((m,l)=>Math.max(m,(''+l).length),0)*6.2+8;
  const _lbSep=labels.length>1?plotW/(labels.length-1):plotW;
  const _lbPaso=Math.max(1,Math.ceil(_lbAncho/Math.max(1,_lbSep)));
  const _lbUlt=labels.length-1;
  const xlab=labels.map((lb,i)=>{ const pinta=(i%_lbPaso===0)||(i===_lbUlt&&(_lbUlt%_lbPaso!==0)&&(_lbUlt-Math.floor(_lbUlt/_lbPaso)*_lbPaso)>=_lbPaso*0.6);
    return pinta?`<text x="${X(i).toFixed(1)}" y="${H-7}" font-size="11" text-anchor="middle" fill="#64748b">${gEsc(lb)}</text>`:''; }).join('');
  const _gt=_gtRegister(labels,[{name:'',color:opt.color||'#2563eb',vals}],{W,padL,padT,plotH,plotW,mn,rng,pct:!!opt.pct,unit:opt.unit||''});
  return `<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${title}</div><div style="overflow-x:auto"><div style="position:relative"><svg class="gtSvg" data-gt="${_gt.id}" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;cursor:crosshair" preserveAspectRatio="xMidYMid meet">${gYAxis(mn,mx,padL,padT,plotH,W,opt.pct,opt.unit)}<line x1="${padL}" y1="${Yf(0).toFixed(1)}" x2="${W-12}" y2="${Yf(0).toFixed(1)}" stroke="#cbd5e1" stroke-dasharray="2 2"/>${_gt.guide}<polyline points="${pts}" fill="none" stroke="${opt.color||'#2563eb'}" stroke-width="2"/>${dots}${_gt.dots}${xlab}</svg>${_gt.tip}</div></div></div>`; }
function gStack(title,labels,sA,sB,names){ const n=labels.length,W=Math.max(340,n*20+50),H=280,padL=46,padB=30,padT=10;
  const tot=labels.map((_,i)=>num(sA[i])+num(sB[i])),mx=Math.max(1,...tot),plotH=H-padB-padT,plotW=W-padL-12,gw=plotW/n,bw=Math.min(28,gw-6);
  let bars='',xlab=''; const step=Math.ceil(n/10)||1;
  labels.forEach((lb,i)=>{ const x=padL+i*gw+(gw-bw)/2; const ha=Math.round(num(sA[i])/mx*plotH),hb=Math.round(num(sB[i])/mx*plotH),ya=padT+plotH-ha,yb=ya-hb;
    bars+=`<rect x="${x.toFixed(1)}" y="${ya.toFixed(1)}" width="${bw.toFixed(1)}" height="${ha}" fill="#16a34a"><title>${gEsc(lb)} ${names[0]}: ${fmt(sA[i])}</title></rect><rect x="${x.toFixed(1)}" y="${yb.toFixed(1)}" width="${bw.toFixed(1)}" height="${hb}" fill="#2563eb"><title>${gEsc(lb)} ${names[1]}: ${fmt(sB[i])}</title></rect>`;
    if(i%step===0)xlab+=`<text x="${(x+bw/2).toFixed(1)}" y="${H-7}" font-size="10" text-anchor="middle" fill="#64748b">${gEsc(lb)}</text>`; });
  const leg=`<div style="display:flex;gap:12px;font-size:11px;margin-top:2px"><span><span style="display:inline-block;width:10px;height:10px;background:#16a34a;border-radius:2px;margin-right:4px"></span>${names[0]}</span><span><span style="display:inline-block;width:10px;height:10px;background:#2563eb;border-radius:2px;margin-right:4px"></span>${names[1]}</span></div>`;
  return `<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${title}</div><div style="overflow-x:auto"><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" preserveAspectRatio="xMidYMid meet">${gYAxis(0,mx,padL,padT,plotH,W,false)}${bars}${xlab}</svg></div>${leg}</div>`; }
function gHBars(title,items,opt){ opt=opt||{}; items=(items||[]).slice(0,opt.top||10);
  if(!items.length)return `<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${title}</div><div class="muted" style="font-size:12px">Sin datos.</div></div>`;
  const rowH=22,padT=8,W=360,labelW=opt.labelW||118,barX=labelW+8,barW=W-barX-50,H=padT*2+items.length*rowH;
  const mx=Math.max(1,...items.map(x=>Math.abs(num(x.val))));
  let g='';
  items.forEach((x,i)=>{ const v=num(x.val); const w=Math.round(Math.abs(v)/mx*barW); const y=padT+i*rowH; const col=x.color||(opt.signColor?(v>=0?'#16a34a':'#dc2626'):GRAF_COLS[i%GRAF_COLS.length]);
    g+=`<text x="2" y="${y+14}" font-size="11" fill="#475569">${gEsc(x.label).slice(0,20)}</text><rect x="${barX}" y="${y+4}" width="${w}" height="${rowH-9}" rx="2" fill="${col}"></rect><text x="${barX+w+4}" y="${y+14}" font-size="11" fill="#334155">${opt.pct?(v>=0?'+':'')+v.toFixed(1)+'%':fmt(v)}</text>`; });
  return `<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${title}</div><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" preserveAspectRatio="xMidYMid meet">${g}</svg></div>`; }
/* [09-sep-2026] `comision` se añade a la reconstrucción de las cerradas: de aquí come el FIFO de
   Fiscalidad (04-plan.js), y sin el campo una posición archivada tributaría por una ganancia mayor
   de la real. Solo se copia si venía: ausente sigue significando «no registrada». */
function _allOps(){ const out=(DB.operaciones||[]).slice(); (DB.cerradas||[]).forEach(c=>{ const t=(c.ticker||'').toUpperCase(); (c.ops||[]).forEach(o=>{ const _o={ticker:t,fecha:o.fecha,tipo:o.tipo,acciones:o.acciones,precio:o.precio}; if(o.comision!=null&&o.comision!=='') _o.comision=o.comision; out.push(_o); }); }); return out; }
function cargarPreciosCartera(){ const need=[...new Set([..._allOps().map(o=>(o.ticker||'').toUpperCase()).filter(Boolean),'IBEX','IBEXTR'])]; const pend=need.filter(t=>_precioCache[t]===undefined); if(!pend.length)return Promise.resolve(); return Promise.all(pend.map(t=>fetch('precios/'+t+'.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{_precioCache[t]=j;}).catch(()=>{_precioCache[t]=null;}))); }
/* [15-oct-2026] Devuelve el precio PUBLICADO (lo que valía una acción ese día): se multiplica por las
   acciones de tus operaciones, que son las de entonces. La serie viene en acciones de hoy. */
function priceRepoAt(t,ms){ const pj=_precioCache[(t||'').toUpperCase()]; if(!pj||!pj.data||!pj.data.length)return 0; const arr=pj.data; let lo=0,hi=arr.length-1,res=0,resD=''; while(lo<=hi){ const md=(lo+hi)>>1; const mt=Date.parse(arr[md][0]+'T00:00:00'); if(mt<=ms){res=arr[md][1];resD=arr[md][0];lo=md+1;}else hi=md-1; } return num(res)*((resD&&typeof khEvFactor==='function')?khEvFactor(t,resD):1); }
function opPriceAt(t,ms){ t=(t||'').toUpperCase(); let best=0,bt=-1,first=0,ft=Infinity; (typeof _allOps==='function'?_allOps():[]).forEach(o=>{ if((o.ticker||'').toUpperCase()!==t)return; const p=num(o.precio); if(p<=0)return; const om=Date.parse((o.fecha||'')+'T00:00:00'); if(isNaN(om))return; if(om<=ms&&om>bt){bt=om;best=p;} if(om<ft){ft=om;first=p;} }); return best||first; }
function priceAtFB(t,ms){ return priceRepoAt(t,ms)||opPriceAt(t,ms); }
// Rentabilidad por dividendos anual estimada del IBEX-35 (para convertir el índice de PRECIO en TOTAL-RETURN). Editable en DB.config.ibexYield.
function _ibexYield(){ return (typeof DB!=='undefined'&&DB.config&&DB.config.ibexYield!=null)?num(DB.config.ibexYield):0.03; }
// P2.3: si existe el índice oficial IBEX-35 CON dividendos (IBEXTR = INDJ.MC, total-return de BME) lo usamos como benchmark y NO añadimos yield sintético (ya lo lleva dentro). Si no hay datos aún, fallback al IBEX de precio + yield estimado.
function _ibexBenchSym(){ const tr=_precioCache['IBEXTR']; return (tr&&tr.data&&tr.data.length>250)?'IBEXTR':'IBEX'; }
function _ibexAccYield(){ return _ibexBenchSym()==='IBEXTR'?0:_ibexYield(); }
// Editable desde la nota de Rentabilidad: fija el yield de dividendo del IBEX (%) usado en el total-return del benchmark.
function setIbexYield(v){ const y=parseFloat((''+v).replace(',','.')); if(!isFinite(y)||y<0||y>20)return; DB.config=DB.config||{}; DB.config.ibexYield=y/100; if(typeof saveNow==='function')saveNow(); if(typeof renderRentabEmpresas==='function')renderRentabEmpresas(); if(typeof renderPanelDash==='function')renderPanelDash(); }

function gLines(title,labels,series,opt){ opt=opt||{}; const W=Math.max(360,labels.length*7+60),H=opt.h||420,padL=54,padB=26,padT=10;
  const allv=series.reduce((a,sg)=>a.concat(sg.vals.map(num)),[]); const mn=Math.min(0,...allv),mx=Math.max(1,...allv),rng=(mx-mn)||1,plotH=H-padB-padT,plotW=W-padL-12;
  const X=i=>padL+(labels.length>1?i*plotW/(labels.length-1):plotW/2), Yf=v=>padT+plotH-((num(v)-mn)/rng)*plotH;
  const lines=series.map(sg=>`<polyline points="${sg.vals.map((v,i)=>X(i).toFixed(1)+','+Yf(v).toFixed(1)).join(' ')}" fill="none" stroke="${sg.color}" stroke-width="2"${sg.dash?' stroke-dasharray="'+sg.dash+'"':''}/>`).join('');
  const yax=gYAxis(mn,mx,padL,padT,plotH,W,false);
  const step=Math.ceil(labels.length/8)||1; let xl=''; labels.forEach((lb,i)=>{ if(i%step===0)xl+=`<text x="${X(i).toFixed(1)}" y="${H-7}" font-size="10" text-anchor="middle" fill="#64748b">${gEsc(lb)}</text>`; });
  const leg=`<div style="display:flex;gap:12px;font-size:11px;margin-top:2px">${series.map(sg=>`<span><span style="display:inline-block;width:10px;height:10px;background:${sg.color};border-radius:2px;margin-right:4px"></span>${sg.name}</span>`).join('')}</div>`;
  const _gt=_gtRegister(labels,series.map(sg=>({name:sg.name,color:sg.color,vals:sg.vals})),{W,padL,padT,plotH,plotW,mn,rng,pct:false});
  return `<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${title}</div><div style="position:relative"><svg class="gtSvg" data-gt="${_gt.id}" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;cursor:crosshair" preserveAspectRatio="xMidYMid meet">${yax}${_gt.guide}${lines}${_gt.dots}${xl}</svg>${_gt.tip}</div></div>${leg}`; }
// === Serie mes a mes de la cartera: coste (aportado neto), valor por cotización y valor+dividendos ===
/* [1-ene-2027] Recordar el último cálculo: se rehace entera desde 2011 (~0,2 s) y la llaman el Panel, Rentabilidad, la gráfica,
   la tabla por años… varias veces por pintada. Se reutiliza mientras no cambie nada de lo que usa: operaciones, dividendos,
   cotizaciones cargadas, precio de hoy y el día. */
var _cevMemo=null;
function _cevFirma(){ try{ var h=0, add=function(x){ x=String(x); for(var i=0;i<x.length;i++){ h=((h<<5)-h+x.charCodeAt(i))|0; } };
  _allOps().forEach(function(o){ add((o.ticker||'')+(o.fecha||'')+(o.tipo||'')+o.acciones+'|'+o.precio+';'); });
  var dv=DB.dividendos||{}; Object.keys(dv).forEach(function(t){ (dv[t]||[]).forEach(function(d){ add(t+(d.fecha||'')+d.importe); }); });
  (DB.cerradas||[]).forEach(function(c){ add((c.ticker||'')+((c.divs||[]).length)+((c.ops||[]).length)); });
  var di=DB.divIngresos||{}; Object.keys(di).forEach(function(t){ add(t+JSON.stringify(di[t])); });
  var va=DB.valores||{}; Object.keys(va).forEach(function(t){ add(t+(va[t].precioActual||'')+(va[t].precioFecha||'')); });
  Object.keys(_precioCache||{}).forEach(function(t){ var p=_precioCache[t]; add(t+(p&&p.data?p.data.length+(p.data[p.data.length-1]||[''])[0]:'x')); });
  add(new Date().toDateString()); add((DB.config||{}).ibexYield); return h; }catch(e){ return Math.random(); } }
function carteraEvolData(reRender){ const _f=_cevFirma(); if(_cevMemo&&_cevMemo.f===_f) return _cevMemo.r;
  const _r=_carteraEvolDataCalc(reRender); if(_r&&_r.ok) _cevMemo={f:_f,r:_r}; return _r; }
function _carteraEvolDataCalc(reRender){ const _ops2=_allOps().filter(o=>o.fecha).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||''));
  if(!_ops2.length) return {empty:true};
  const _needP=[...new Set([..._ops2.map(o=>(o.ticker||'').toUpperCase()).filter(Boolean),'IBEX','IBEXTR'])]; const _faltaP=_needP.filter(t=>_precioCache[t]===undefined);
  if(_faltaP.length){ if(typeof cargarPreciosCartera==='function')cargarPreciosCartera().then(()=>{ if(typeof reRender==='function')reRender(); }); return {loading:true}; }
  // === SERIE DIARIA (por sesión): valor de cartera cada día = Σ participaciones(día) × cierre(día) del repo. ===
  const sharesAt=(t,ms)=>{ let sh=0; _ops2.forEach(o=>{ if((o.ticker||'').toUpperCase()===t){ const om=Date.parse((o.fecha||'')+'T00:00:00'); if(om<ms||(om===ms&&o.tipo!=='venta'))sh+=(o.tipo==='venta'?-1:1)*num(o.acciones); } }); return sh; };
  const divEv=[]; const _dvO=DB.dividendos||{}; Object.keys(_dvO).forEach(t=>{ const T=(t||'').toUpperCase(); (_dvO[t]||[]).forEach(d=>{ if(typeof divEnCicloCerrado==='function'&&divEnCicloCerrado(T,d.fecha))return;   /* [B9] se descarta solo lo del ciclo ARCHIVADO, no el ticker entero */ if(d.fecha&&divEsCobrado(d)){ const dm=Date.parse(d.fecha+'T00:00:00'); if(!isNaN(dm))divEv.push({ms:dm,eur:sharesAt(T,dm)*num(d.importe),t:T}); } }); });
  (DB.cerradas||[]).forEach(c=>{ const T=(c.ticker||'').toUpperCase(); (c.divs||[]).forEach(d=>{ if(d.fecha){ const dm=Date.parse(d.fecha+'T00:00:00'); if(!isNaN(dm))divEv.push({ms:dm,eur:sharesAt(T,dm)*num(d.importe),t:T}); } }); });
  const _opSet=new Set(_ops2.map(o=>(o.ticker||"").toUpperCase())); const _dIng=DB.divIngresos||{}; Object.keys(_dIng).forEach(t=>{ if(_opSet.has((t||"").toUpperCase()))return; Object.keys(_dIng[t]||{}).forEach(y=>{ divEv.push({ms:Date.UTC(+y,11,31),eur:num(_dIng[t][y]),t:(t||'').toUpperCase()}); }); }); /* [31-oct-2026] la venta de derechos cuenta como renta cobrada */ (DB.ventaDerechos||[]).forEach(v=>{ if(v.fecha&&v.fecha<=_divHoyISO()){ const dm=Date.parse(v.fecha+'T00:00:00'); if(!isNaN(dm)&&num(v.importe))divEv.push({ms:dm,eur:num(v.importe)}); } });
  divEv.sort((a,b)=>a.ms-b.ms);
  const heldT=[...new Set(_ops2.map(o=>(o.ticker||'').toUpperCase()).filter(Boolean))];
  const firstD=(_ops2[0].fecha||'').slice(0,10); const now=new Date(); const todayD=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  const _bsym=_ibexBenchSym(); const _ibexJ=_precioCache[_bsym]; const hayIbex=!!(_ibexJ&&_ibexJ.data&&_ibexJ.data.length);
  // Eje temporal = unión de SESIONES (fechas de cierre) de las empresas en cartera + IBEX, de la 1ª operación a hoy.
  const _dset={}; heldT.forEach(t=>{ const pj=_precioCache[t]; if(pj&&pj.data){ for(let i=0;i<pj.data.length;i++){ const ds=pj.data[i][0]; if(ds>=firstD&&ds<=todayD)_dset[ds]=1; } } });
  if(hayIbex){ for(let i=0;i<_ibexJ.data.length;i++){ const ds=_ibexJ.data[i][0]; if(ds>=firstD&&ds<=todayD)_dset[ds]=1; } }
  _dset[firstD]=1; let dates=Object.keys(_dset).sort(); if(!dates.length||dates[dates.length-1]<todayD)dates.push(todayD);
  // Punteros por empresa: acciones acumuladas y último cierre conocido (carry-forward, = priceRepoAt).
  const opsByT={}; heldT.forEach(t=>opsByT[t]=[]); _ops2.forEach(o=>{ const t=(o.ticker||'').toUpperCase(); if(opsByT[t])opsByT[t].push(o); });
  const _pj={},_pi={},_oi={},_sh={},_px={}; heldT.forEach(t=>{ const pj=_precioCache[t]; _pj[t]=(pj&&pj.data)?pj.data:[]; _pi[t]=-1; _oi[t]=0; _sh[t]=0; _px[t]=0; });
  /* [1-ene-2027 · encargo de Carlos, punto 1] COMPARACIÓN CON EL IBEX CON DIVIDENDOS (IBEXTR). Antes la cartera sumaba los
     dividendos como valor y, además, al IBEX le llegaban TODAS las compras, también las pagadas con esos dividendos: el dinero de
     los dividendos contaba dos veces a favor del índice. Ahora al IBEX solo le llega el DINERO DE TU BOLSILLO de cada día
     (compras − ventas − dividendos brutos cobrados − venta de derechos), y se compara con el VALOR de mercado de la cartera (sin
     sumar dividendos). IBEX equivalente = Σ(dinero del día / IBEXTR del día) × IBEXTR final. Si falta IBEXTR, el respaldo IBEX +
     rentabilidad estimada reinvierte esa rentabilidad en el índice (mismo criterio). Esto sustituye, para la comparación en euros,
     la idea del 15-sep-2026 de tratar lo reinvertido como dinero nuevo (el índice de rendimiento por precio, khb22, no cambia). */
  const _ibx0=(hayIbex&&_ibexJ.data.length)?num(_ibexJ.data[0][1]):0;
  const _ibxData=hayIbex?_ibexJ.data:[]; let _ibxi=-1,ibexUnits=0,_acc=1,_pendF=0;
  const labels=[],aport=[],valor=[],valdiv=[],ibexVal=[],bolsillo=[],divAcum=[],ibexIdx=[]; let divAc=0,di=0,apRun=0,opGi=0,_prevOwn=0;
  /* [1-ene-2027 · encargo, punto 6] lo mismo empresa a empresa: su dinero de bolsillo al IBEX y su valor de hoy. Suman el total. */
  const _apT={},_dvT={},_prT={},_unT={},_pdT={},_valT={}; const _tk=t=>{ if(_apT[t]===undefined){ _apT[t]=0; _dvT[t]=0; _prT[t]=0; _unT[t]=0; _pdT[t]=0; _valT[t]=0; } }; const lastD=dates[dates.length-1];
  for(let k=0;k<dates.length;k++){ const d=dates[k]; const dms=Date.parse(d+'T00:00:00'); const isLast=(d===lastD);
    while(opGi<_ops2.length&&(_ops2[opGi].fecha||'').slice(0,10)<=d){ const o=_ops2[opGi]; apRun+=(o.tipo==='venta'?-1:1)*num(o.acciones)*num(o.precio); const _T=(o.ticker||'').toUpperCase(); _tk(_T); _apT[_T]+=(o.tipo==='venta'?-1:1)*num(o.acciones)*num(o.precio); opGi++; }
    while(di<divEv.length&&divEv[di].ms<=dms){ divAc+=divEv[di].eur; const _T=divEv[di].t||'?'; _tk(_T); _dvT[_T]+=divEv[di].eur; di++; }
    let val=0;
    for(let h=0;h<heldT.length;h++){ const t=heldT[h]; const ol=opsByT[t]; while(_oi[t]<ol.length&&(ol[_oi[t]].fecha||'').slice(0,10)<=d){ const o=ol[_oi[t]]; _sh[t]+=(o.tipo==='venta'?-1:1)*num(o.acciones); _oi[t]++; }
      if(_sh[t]>0.0001){ const pa=_pj[t]; while(_pi[t]+1<pa.length&&pa[_pi[t]+1][0]<=d){ _pi[t]++; _px[t]=num(pa[_pi[t]][1])*((typeof khEvFactor==='function')?khEvFactor(t,pa[_pi[t]][0]):1); }
        let px=_px[t];
        if(isLast){ const v=(DB.valores||{})[t]||{}; const lp=num(v.precioActual), lf=(v.precioFecha||''); const rf=(_pi[t]>=0)?pa[_pi[t]][0]:''; if(lp>0&&(lf>=rf||!(px>0)))px=lp; }
        if(!(px>0)&&typeof opPriceAt==='function')px=num(opPriceAt(t,dms));
        if(px>0){ val+=_sh[t]*px; if(isLast){ _tk(t); _valT[t]=_sh[t]*px; } } } }
    const own=apRun-divAc; const flow=own-_prevOwn; _prevOwn=own;
    let ibxV=0, lvl=0; if(hayIbex){ while(_ibxi+1<_ibxData.length&&_ibxData[_ibxi+1][0]<=d){ _ibxi++; if(_ibxi>0){ const y=_ibexAccYield(); if(y>0) _acc*=(1+y/252); } }
      const ipx=(_ibxi>=0)?num(_ibxData[_ibxi][1]):_ibx0; lvl=ipx*_acc;
      if(lvl>0){ ibexUnits+=(flow+_pendF)/lvl; _pendF=0; ibxV=ibexUnits*lvl; } else _pendF+=flow;
      for(const _T in _apT){ const ow=_apT[_T]-_dvT[_T], fl=ow-_prT[_T]; if(Math.abs(fl)<1e-9&&!_pdT[_T]) continue; _prT[_T]=ow; if(lvl>0){ _unT[_T]+=(fl+_pdT[_T])/lvl; _pdT[_T]=0; } else _pdT[_T]+=fl; } }
    labels.push(d); aport.push(apRun); valor.push(val); valdiv.push(val+divAc); bolsillo.push(own); divAcum.push(divAc); if(hayIbex){ ibexVal.push(ibxV); ibexIdx.push(lvl); }
  }
  const _lvlF=ibexIdx.length?ibexIdx[ibexIdx.length-1]:0;
  const porEmpresa=Object.keys(_apT).map(t=>({t, valor:_valT[t], bolsillo:_apT[t]-_dvT[t], compras:_apT[t], div:_dvT[t], ibexEq:_unT[t]*_lvlF, ventaja:_valT[t]-_unT[t]*_lvlF, viva:_valT[t]>0.5}))
    .sort((a,b)=>b.ventaja-a.ventaja);
  return {ok:true,labels,dates:labels,aport,valor,valdiv,ibexVal,bolsillo,divAcum,ibexIdx,hayIbex,daily:true,porEmpresa}; }
/* [1-ene-2027] Rentabilidad encadenada (TWR) de la cartera entre dos días: cada día (valor hoy + dividendos de hoy − compras netas de hoy)
   / valor de ayer; el primer tramo, valor / coste. Y la del IBEX con dividendos: nivel final / nivel inicial. Las usan Rentabilidad,
   los botones 1S–Máx, la tabla por años y los plazos. */
function twrCarteraRango(d,i0,i1){ if(!d||!d.ok) return null; const V=d.valor,A=d.aport,D=d.divAcum||[]; let r=1,ok=false;
  if(i0===0){ const c0=num(A[0]); if(c0>0.01){ r*=(num(V[0])+num(D[0]))/c0; ok=true; } }
  for(let m=i0+1;m<=i1;m++){ const st=num(V[m-1]), fl=num(A[m])-num(A[m-1]), dv=num(D[m])-num(D[m-1]), en=num(V[m]);
    if(st>0.01){ r*=(en+dv-fl)/st; ok=true; } else if(fl>0.01){ r*=(en+dv)/fl; ok=true; } }
  return ok?r-1:null; }
function twrIbexRango(d,i0,i1){ if(!d||!d.ok||!d.hayIbex||!d.ibexIdx) return null; let a=num(d.ibexIdx[i0]); const b=num(d.ibexIdx[i1]);
  if(i0===0){ /* desde el inicio: nivel del día de la primera compra */ }
  return (a>0&&b>0)?b/a-1:null; }

// === Khb22: índice de RENDIMIENTO de tus acciones (no de valor), vs el cierre del IBEX a secas ===
// [15-sep-2026] Carlos: «mi cartera solo descuenta el dividendo en la cotización cuando la empresa
// paga (como el IBEX); no hay que comparar con un IBEX con dividendos». Y: «los dividendos
// reinvertidos son compras nuevas, igual que mi dinero» → no deben inflar el % de "cuánto ha
// subido" igual que tampoco debe inflarlo una aportación nueva cualquiera.
// Por eso esto NO mide el valor en euros (ese ya lo hace carteraEvolData/pintaTodo): mide un
// ÍNDICE que solo se mueve por PRECIO, encadenando el retorno diario de cada empresa que
// tenías ponderado por el REPARTO REAL de ESE día (reconstruido de _allOps, no el reparto de
// hoy aplicado hacia atrás) — así que meter o sacar dinero no cambia el número, solo cambia
// los pesos que se usan A PARTIR de ese momento.
// Dos variantes en el mismo cálculo: `pond` (ponderado por lo que pesaba cada empresa ese día)
// y `glob` (igual peso entre las que tenías, sea grande o pequeña la posición).
// `ibex` es el cierre del IBEX a secas (ticker 'IBEX', el mismo que ya se descarga para la
// cartera), rebasado a 100 el primer día, para que las tres líneas arranquen del mismo sitio.
function khb22Serie(reRender){
  const ops=_allOps().filter(o=>o.fecha).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||''));
  if(!ops.length) return {empty:true};
  const heldT=[...new Set(ops.map(o=>(o.ticker||'').toUpperCase()).filter(Boolean))];
  const need=[...new Set([...heldT,'IBEX'])];
  const falta=need.filter(t=>_precioCache[t]===undefined);
  if(falta.length){ if(typeof cargarPreciosCartera==='function') cargarPreciosCartera().then(()=>{ if(typeof reRender==='function') reRender(); }); return {loading:true}; }
  const ibexJ=_precioCache['IBEX']; const hayIbex=!!(ibexJ&&ibexJ.data&&ibexJ.data.length);
  if(!hayIbex) return {sinIbex:true};

  const firstD=(ops[0].fecha||'').slice(0,10);
  const now=new Date(); const todayD=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  // Eje temporal = unión de sesiones de las empresas en cartera + IBEX, igual criterio que carteraEvolData.
  const dset={}; heldT.forEach(t=>{ const pj=_precioCache[t]; if(pj&&pj.data) pj.data.forEach(r=>{ if(r[0]>=firstD&&r[0]<=todayD) dset[r[0]]=1; }); });
  ibexJ.data.forEach(r=>{ if(r[0]>=firstD&&r[0]<=todayD) dset[r[0]]=1; });
  dset[firstD]=1;
  let dates=Object.keys(dset).sort();
  if(!dates.length||dates[dates.length-1]<todayD) dates.push(todayD);

  // Punteros de acciones por empresa (mismo patrón que carteraEvolData): O(días×empresas), no
  // O(días×empresas×operaciones) — necesario con 15 años de histórico.
  const opsByT={}; heldT.forEach(t=>opsByT[t]=[]);
  ops.forEach(o=>{ const t=(o.ticker||'').toUpperCase(); if(opsByT[t]) opsByT[t].push(o); });
  const _oi={}, _sh={}; heldT.forEach(t=>{ _oi[t]=0; _sh[t]=0; });
  function avanzaA(d){
    heldT.forEach(t=>{ const ol=opsByT[t];
      while(_oi[t]<ol.length && (ol[_oi[t]].fecha||'').slice(0,10)<=d){
        const o=ol[_oi[t]]; _sh[t]+=(o.tipo==='venta'?-1:1)*num(o.acciones); _oi[t]++;
      } });
  }

  avanzaA(dates[0]);
  const prevSh={}; heldT.forEach(t=>prevSh[t]=_sh[t]);
  let prevMs=Date.parse(dates[0]+'T00:00:00');
  let prevIbexPx=priceRepoAt('IBEX',prevMs)||num(ibexJ.data[0][1]);

  const labels=[dates[0]], pond=[100], glob=[100], ibex=[100], compras=_khComprasPorDia();
  const marcas={};

  for(let k=1;k<dates.length;k++){
    const d=dates[k], dms=Date.parse(d+'T00:00:00');
    // El reparto que cuenta es el de AYER (antes de que la sesión de hoy mueva nada): así una
    // compra fechada hoy no se cuela en el rendimiento de hoy, solo pesa desde mañana.
    const activos=heldT.filter(t=>prevSh[t]>0.0001);
    let valorPrev=0; const pxPrev={};
    activos.forEach(t=>{ const p=priceRepoAt(t,prevMs); pxPrev[t]=p; valorPrev+=prevSh[t]*p; });

    let retPond=0, retGlob=0, nEfec=0;
    activos.forEach(t=>{
      const p0=pxPrev[t]; if(!(p0>0)) return;
      const p1=priceRepoAt(t,dms)||p0;
      const ret=p1/p0-1;
      const w=(valorPrev>0)?(prevSh[t]*p0)/valorPrev:0;
      retPond+=w*ret; retGlob+=ret; nEfec++;
    });
    if(nEfec>0) retGlob/=nEfec;
    pond.push(pond[pond.length-1]*(1+retPond));
    glob.push(glob[glob.length-1]*(1+retGlob));

    const ipx=priceRepoAt('IBEX',dms)||prevIbexPx;
    ibex.push(ibex[ibex.length-1]*(prevIbexPx>0?(ipx/prevIbexPx):1));
    prevIbexPx=ipx;

    labels.push(d);
    if(compras[d]) marcas[k]=1;
    avanzaA(d);
    heldT.forEach(t=>prevSh[t]=_sh[t]);
    prevMs=dms;
  }
  return {ok:true, labels, pond, glob, ibex, marcas};
}

// === Rentabilidad real: TIR/XIRR (ponderada por dinero) y TWR (ponderada por tiempo) + benchmark IBEX ===
function _xirr(cf){ if(!cf||cf.length<2)return null; const pos=cf.some(c=>c.a>0),neg=cf.some(c=>c.a<0); if(!pos||!neg)return null;
  const t0=Math.min(...cf.map(c=>c.t)); const yr=c=>(c.t-t0)/(365.25*86400000);
  const npv=r=>cf.reduce((s,c)=>s+c.a/Math.pow(1+r,yr(c)),0);
  let lo=-0.9999,hi=100,flo=npv(lo),fhi=npv(hi); if(!isFinite(flo)||!isFinite(fhi))return null;
  if((flo<0)===(fhi<0)){ let r=0.1; for(let i=0;i<100;i++){ const f=npv(r); const d=(npv(r+1e-5)-f)/1e-5; if(!isFinite(f)||!isFinite(d)||d===0)break; let nr=r-f/d; if(!isFinite(nr))break; if(nr<=-0.999)nr=-0.999; if(Math.abs(nr-r)<1e-8)return nr; r=nr; } return (isFinite(npv(r))&&Math.abs(npv(r))<1)?r:null; }
  for(let i=0;i<200;i++){ const mid=(lo+hi)/2,fm=npv(mid); if(Math.abs(fm)<1e-7||(hi-lo)<1e-10)return mid; if((flo<0)!==(fm<0)){hi=mid;}else{lo=mid;flo=fm;} } return (lo+hi)/2; }
function carteraRentabilidad(reRender){ const d=carteraEvolData(reRender); if(!d.ok)return null;
  const aport=d.aport, valor=d.valor, valdiv=d.valdiv, ibex=d.ibexVal||[], n=aport.length; if(n<2)return null;
  // TWR: retornos mensuales encadenados. Cuenta total = valor de mercado + dividendos acumulados; flujo externo del mes = variación de aportación neta.
  // FIX (alfa): primer tramo desde el COSTE aportado (serie[0]/aport[0]) para capturar el retorno del primer mes en AMBAS series (cartera e IBEX) y evitar el sesgo de base desalineada que podía anular o invertir la alfa.
  /* [1-ene-2027] cartera: TWR diaria sobre el VALOR (los dividendos del día cuentan como salida, no se quedan parados en la cuenta);
     IBEX: IBEXTR final / IBEXTR inicial. */
  const twr=twrCarteraRango(d,0,n-1), ibexTwr=d.hayIbex?twrIbexRango(d,0,n-1):null;
  const _lab=d.labels||[]; const _spanMs=(_lab.length>1)?(Date.parse(_lab[_lab.length-1]+'T00:00:00')-Date.parse(_lab[0]+'T00:00:00')):0; const anios=Math.max(_spanMs/(365.25*86400000),1/12); const anual=x=>x==null?null:(Math.pow(1+x,1/Math.max(anios,1))-1); // P2.3: no anualizar (extrapolar) historiales <1 año; evita que la alfa se dispare en carteras jóvenes
  const twrAnual=anual(twr), ibexTwrAnual=anual(ibexTwr); const alfa=(twrAnual!=null&&ibexTwrAnual!=null)?twrAnual-ibexTwrAnual:null;
  const valFinal=num(valor[n-1]), ibexFinal=d.hayIbex?num(ibex[n-1]):null, valDif=(ibexFinal!=null)?valFinal-ibexFinal:null;   /* [1-ene-2027] valor SIN sumar dividendos frente al IBEX con tu dinero neto */
  const bolsilloFinal=num((d.bolsillo||[])[n-1]), divCobrados=num((d.divAcum||[])[n-1]);
  // XIRR (money-weighted): flujos datados = compras(−)/ventas(+)/dividendos(+) + valor de mercado actual como flujo terminal(+)
  const ops=(typeof _allOps==='function'?_allOps():[]); const cf=[];
  ops.forEach(o=>{ if(!o.fecha)return; const ms=Date.parse(o.fecha+'T00:00:00'); if(isNaN(ms))return; const eur=num(o.acciones)*num(o.precio); if(!eur)return; cf.push({t:ms,a:(o.tipo==='venta'?eur:-eur)}); });
  const shAt=(t,ms)=>{ let sh=0; ops.forEach(o=>{ if((o.ticker||'').toUpperCase()===t&&o.fecha){ const om=Date.parse(o.fecha+'T00:00:00'); if(om<ms||(om===ms&&o.tipo!=='venta'))sh+=(o.tipo==='venta'?-1:1)*num(o.acciones); } }); return sh; };
  const _dvO=DB.dividendos||{}; Object.keys(_dvO).forEach(t=>{ const T=(t||'').toUpperCase(); (_dvO[t]||[]).forEach(dd=>{ if(typeof divEnCicloCerrado==='function'&&divEnCicloCerrado(T,dd.fecha))return;   /* [B9] */ if(dd.fecha&&divEsCobrado(dd)){ const dm=Date.parse(dd.fecha+'T00:00:00'); if(!isNaN(dm)){ const e=shAt(T,dm)*num(dd.importe); if(e)cf.push({t:dm,a:e}); } } }); });
  (DB.cerradas||[]).forEach(c=>{ const T=(c.ticker||'').toUpperCase(); (c.divs||[]).forEach(dd=>{ if(dd.fecha){ const dm=Date.parse(dd.fecha+'T00:00:00'); if(!isNaN(dm)){ const e=shAt(T,dm)*num(dd.importe); if(e)cf.push({t:dm,a:e}); } } }); });
  const _opSet=new Set(ops.map(o=>(o.ticker||'').toUpperCase())); const _dIng=DB.divIngresos||{}; Object.keys(_dIng).forEach(t=>{ if(_opSet.has((t||'').toUpperCase()))return; Object.keys(_dIng[t]||{}).forEach(y=>{ const e=num(_dIng[t][y]); if(e)cf.push({t:Date.UTC(+y,11,31),a:e}); }); }); /* [31-oct-2026] venta de derechos en la TIR */ (DB.ventaDerechos||[]).forEach(v=>{ if(v.fecha&&v.fecha<=_divHoyISO()){ const dm=Date.parse(v.fecha+'T00:00:00'); if(!isNaN(dm)&&num(v.importe))cf.push({t:dm,a:num(v.importe)}); } });
  const term=num(valor[n-1]); if(term>0)cf.push({t:Date.now(),a:term});
  const xirr=_xirr(cf);
  return {xirr,twr,twrAnual,ibexTwrAnual,alfa,valFinal,ibexFinal,valDif,anios,hayIbex:d.hayIbex,bolsilloFinal,divCobrados}; }
// === Atribución del crecimiento de la cartera: de dónde viene el cambio de valor+dividendos ===
// total (valor+div) = aportación neta + revalorización de mercado + dividendos cobrados, en un periodo.
function crecimientoAtribucion(mesesAtras){ const d=(typeof carteraEvolData==='function')?carteraEvolData():null; if(!d||!d.ok)return null; const n=d.labels.length; if(n<2)return null;
  const end=n-1; const _mm=(mesesAtras||12); const _lastMs=Date.parse(d.labels[end]+'T00:00:00'); const _cutMs=_lastMs-_mm*30.4375*86400000; let start=0; for(let i=0;i<n;i++){ if(Date.parse(d.labels[i]+'T00:00:00')<=_cutMs)start=i; else break; } const A=_atribFrom(_evoState(d,start),_evoState(d,end)); A.desde=d.labels[start]; A.hasta=d.labels[end]; A.meses=_mm; return A; }
// Atribución generalizada por rango de meses / por año (reusa carteraEvolData)
function _labelYM(lb){ const p=(lb||'').split('-'); return (+p[0])*100 + (+p[1]); }
function _evoState(d,idx){ if(idx==null||idx<0)return {aport:0,valor:0,valdiv:0}; return {aport:num(d.aport[idx]),valor:num(d.valor[idx]),valdiv:num(d.valdiv[idx])}; }
function _idxLE(d,ym){ let idx=null; for(let i=0;i<d.labels.length;i++){ if(_labelYM(d.labels[i])<=ym)idx=i; else break; } return idx; }
// Atribución sobre el VALOR de mercado de la cartera (reconcilia con lo que ves en Cartera).
// crecimiento del valor = aportación + mercado. Los dividendos del periodo van aparte (a caja, no son valor de acciones).
function _atribFrom(s0,s1){ const aportacion=s1.aport-s0.aport; const dividendos=(s1.valdiv-s1.valor)-(s0.valdiv-s0.valor); const crecValor=s1.valor-s0.valor; const revaloriz=crecValor-aportacion; const retorno=revaloriz+dividendos; return {aportacion,revaloriz,dividendos,crecValor,retorno,total:crecValor,valIni:s0.valor,valFin:s1.valor}; }
function atribucionRango(desdeYM,hastaYM){ const d=(typeof carteraEvolData==='function')?carteraEvolData():null; if(!d||!d.ok)return null; const endIdx=_idxLE(d,hastaYM); if(endIdx==null)return null; const dm=desdeYM%100,dy=Math.floor(desdeYM/100); const prevYM=dm>1?(dy*100+(dm-1)):((dy-1)*100+12); const startIdx=_idxLE(d,prevYM); return _atribFrom(_evoState(d,startIdx),_evoState(d,endIdx)); }
function atribucionPorAnio(){ const d=(typeof carteraEvolData==='function')?carteraEvolData():null; if(!d||!d.ok)return []; const years=[...new Set(d.labels.map(lb=>+lb.split('-')[0]))].sort((a,b)=>a-b); return years.map(Y=>{ const s0=_evoState(d,_idxLE(d,(Y-1)*100+12)); const s1=_evoState(d,_idxLE(d,Y*100+12)); return Object.assign({anio:Y},_atribFrom(s0,s1)); }); }
function gWaterfall(steps){ const W=600,H=300,padL=56,padB=42,padT=16; const plotH=H-padB-padT,plotW=W-padL-14;
  let cum=0; const bars=[]; let mx=0,mn=0; const cumAfter=[];
  steps.forEach(s=>{ if(s.base!=null){ bars.push({label:s.label,lo:Math.min(0,s.base),hi:Math.max(0,s.base),val:s.base,kind:'base'}); cum=s.base; }
    else if(s.over!=null){ const start=cum,end=cum+s.over; bars.push({label:s.label,lo:Math.min(start,end),hi:Math.max(start,end),val:s.over,kind:'over',up:s.over>=0}); }
    else { const start=cum,end=cum+s.delta; bars.push({label:s.label,lo:Math.min(start,end),hi:Math.max(start,end),val:s.delta,kind:'delta',up:s.delta>=0}); cum=end; }
    cumAfter.push(cum); });
  bars.forEach(b=>{ mx=Math.max(mx,b.hi,0); mn=Math.min(mn,b.lo,0); });
  const rng=(mx-mn)||1; const Y=v=>padT+plotH-((v-mn)/rng)*plotH; const gw=plotW/bars.length, bw=Math.min(60,gw-16);
  let g=gYAxis(mn,mx,padL,padT,plotH,W,false);
  bars.forEach((b,i)=>{ const x=padL+i*gw+(gw-bw)/2; const yTop=Y(b.hi),yBot=Y(b.lo); const h=Math.max(1,yBot-yTop); const col=b.kind==='base'?'#64748b':(b.up?'#16a34a':'#dc2626'); const over=b.kind==='over'; const pre=(b.kind!=='base'&&b.val>=0)?'+':'';
    g+=`<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${col}"${over?' fill-opacity="0.3" stroke="#16a34a" stroke-dasharray="3 2"':''}><title>${b.label}: ${pre+fmt(b.val)}${over?' (a caja, aparte)':''}</title></rect>`;
    g+=`<text x="${(x+bw/2).toFixed(1)}" y="${(yTop-4).toFixed(1)}" font-size="10" text-anchor="middle" fill="${over?'#16a34a':'#334155'}">${pre+gAbrev(b.val)}</text>`;
    g+=`<text x="${(x+bw/2).toFixed(1)}" y="${H-24}" font-size="10" text-anchor="middle" fill="#64748b">${b.label}</text>${over?`<text x="${(x+bw/2).toFixed(1)}" y="${H-12}" font-size="8" text-anchor="middle" fill="#94a3b8">a caja</text>`:''}`;
    if(i<bars.length-1&&bars[i+1].kind!=='over'){ const yc=Y(cumAfter[i]); const x2=padL+(i+1)*gw+(gw-bw)/2; g+=`<line x1="${(x+bw).toFixed(1)}" y1="${yc.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${yc.toFixed(1)}" stroke="#cbd5e1" stroke-dasharray="3 2"/>`; }
  });
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;max-width:660px" preserveAspectRatio="xMidYMid meet">${g}</svg>`; }
let atribSel={modo:'12m',anio:null,desde:'',hasta:''};
function renderAtribucion(){ const el=$('#atribBody'); if(!el)return; const kp=$('#atribKpis'); const d=(typeof carteraEvolData==='function')?carteraEvolData(renderAtribucion):null;
  if(!d||d.empty){ el.innerHTML='<div class="empty">Sin operaciones registradas.</div>'; if(kp)kp.innerHTML=''; return; }
  if(!d.ok){ el.innerHTML='<div class="muted" style="font-size:12px">Cargando cotizaciones del repo…</div>'; if(kp)kp.innerHTML=''; return; }
  const years=[...new Set(d.labels.map(lb=>+lb.split('-')[0]))].sort((a,b)=>b-a); const selEl=$('#atribAnio'); if(selEl){ selEl.innerHTML='<option value="">— año —</option>'+years.map(y=>`<option value="${y}"${(atribSel.modo==='anio'&&+atribSel.anio===y)?' selected':''}>${y}</option>`).join(''); }
  const nowY=new Date().getFullYear(); let A=null, titulo='';
  if(atribSel.modo==='ytd'){ A=atribucionRango(nowY*100+1,nowY*100+12); titulo='Año en curso ('+nowY+')'; }
  else if(atribSel.modo==='anio'&&atribSel.anio){ A=atribucionRango(atribSel.anio*100+1,atribSel.anio*100+12); titulo='Año '+atribSel.anio; }
  else if(atribSel.modo==='todo'){ A=Object.assign(_atribFrom(_evoState(d,null),_evoState(d,d.labels.length-1)),{}); titulo='Desde el inicio'; }
  else if(atribSel.modo==='rango'&&atribSel.desde&&atribSel.hasta){ const dY=+atribSel.desde.slice(0,4),dM=+atribSel.desde.slice(5,7),hY=+atribSel.hasta.slice(0,4),hM=+atribSel.hasta.slice(5,7); A=atribucionRango(dY*100+dM,hY*100+hM); titulo='Del '+atribSel.desde+' al '+atribSel.hasta; }
  else { A=crecimientoAtribucion(12); titulo='Últimos 12 meses'; }
  if(!A){ el.innerHTML='<div class="empty">No hay datos para ese periodo.</div>'; if(kp)kp.innerHTML=''; return; }
  const sg=x=>(x>=0?'+':'')+fmt(x); const efectivo=A.aportacion-A.dividendos;
  // botón de periodo activo
  try{ document.querySelectorAll('#blkAtrib [data-atrib]').forEach(b=>b.classList.toggle('atrib-on',b.dataset.atrib===atribSel.modo)); }catch(e){}
  // KPIs héroe
  if(kp)kp.innerHTML='<div class="pos-kpis">'
    +`<div class="k hero"><div class="l">Retorno (mercado + dividendos)</div><div class="v">${sg(A.retorno)}</div><div class="p">lo que generó tu cartera en el periodo</div></div>`
    +`<div class="k"><div class="l">Mercado (revalorización)</div><div class="v ${A.revaloriz>=0?'pos':'neg'}">${sg(A.revaloriz)}</div><div class="p">subida/bajada de las cotizaciones</div></div>`
    +`<div class="k"><div class="l">Dividendo (reinvertido)</div><div class="v pos">${sg(A.dividendos)}</div><div class="p">dividendos cobrados en el periodo</div></div>`
    +`<div class="k"><div class="l">Efectivo (dinero nuevo)</div><div class="v">${sg(efectivo)}</div><div class="p">aportaciones de tu bolsillo</div></div>`
    +'</div>';
  const vi=num(A.valIni), vf=num(A.valFin);
  const wf=_atribWaterfall([{label:'Inicio',base:vi},{label:'Dividendo reinvertido',delta:A.dividendos,col:'#16a34a'},{label:'Efectivo nuevo',delta:efectivo,col:'#2563eb'},{label:'Mercado',delta:A.revaloriz,col:'#0d9488'},{label:'Valor final',base:vf}]);
  const wfNote=`<div class="atrib-note">Tu cartera pasó de <b>${fmt(vi)}</b> a <b>${fmt(vf)}</b>. De ese crecimiento, el <b style="color:#2563eb">efectivo nuevo</b> (dinero de tu bolsillo) aportó ${sg(efectivo)}; el resto lo generó la cartera sola: <b style="color:#16a34a">dividendos</b> ${sg(A.dividendos)} + <b style="color:#0d9488">mercado</b> ${sg(A.revaloriz)} = retorno ${sg(A.retorno)}.</div>`;
  const cascada=`<div class="atrib-wtitle">${titulo} · ${fmt(vi)} → ${fmt(vf)}</div>${wf}${wfNote}`;
  // por año
  const porY=atribucionPorAnio().slice().reverse(); let tE=0,tD=0,tM=0,tR=0,tC=0; porY.forEach(r=>{tD+=r.dividendos;tM+=r.revaloriz;tR+=r.retorno;tC+=r.crecValor;tE+=(r.aportacion-r.dividendos);});
  const yhead='<tr><th class="l">Año</th><th>Efectivo</th><th>Dividendo</th><th>Mercado</th><th>Retorno</th><th>Crec. valor</th></tr>';
  const yrows=porY.map(r=>{ const ef=r.aportacion-r.dividendos; return `<tr><td class="l"><b>${r.anio}</b></td><td class="num ${ef>=0?'':'neg'}">${sg(ef)}</td><td class="num pos">${sg(r.dividendos)}</td><td class="num ${r.revaloriz>=0?'pos':'neg'}">${sg(r.revaloriz)}</td><td class="num ${r.retorno>=0?'pos':'neg'}">${sg(r.retorno)}</td><td class="num ${r.crecValor>=0?'pos':'neg'}" style="font-weight:700">${sg(r.crecValor)}</td></tr>`; }).join('');
  const totRow=`<tr class="mt-sub"><td class="l">TOTAL</td><td>${sg(tE)}</td><td class="mt-pos">${sg(tD)}</td><td class="${tM>=0?'mt-pos':'mt-neg'}">${sg(tM)}</td><td class="${tR>=0?'mt-pos':'mt-neg'}">${sg(tR)}</td><td><b>${fmt(tC)}</b></td></tr>`;
  const ydesk=`<div class="mt-wrap"><table class="mt-tbl"><thead>${yhead}</thead><tbody>${yrows}${totRow}</tbody></table></div>`;
  const ymob=porY.map(r=>{ const ef=r.aportacion-r.dividendos; return `<div class="lcard"><div class="lc-h"><div class="tk">${r.anio}</div><div class="ty ${r.crecValor>=0?'g':'r'}">${sg(r.crecValor)}<span>crec. valor</span></div></div><div class="lg"><div class="m"><span>Efectivo nuevo</span><b>${sg(ef)}</b></div><div class="m"><span>Dividendo</span><b class="pos">${sg(r.dividendos)}</b></div><div class="m"><span>Mercado</span><b class="${r.revaloriz>=0?'pos':'neg'}">${sg(r.revaloriz)}</b></div><div class="m"><span>Retorno</span><b class="${r.retorno>=0?'pos':'neg'}">${sg(r.retorno)}</b></div></div></div>`; }).join('');
  const yearBlk=`<div class="atrib-note" style="margin-top:0;margin-bottom:12px">Efectivo (dinero nuevo) + Dividendo (reinvertido) + Mercado = crecimiento del valor de cada año. La suma de «Crec. valor» reconstruye el valor actual de tu cartera.</div><div class="pos-desk">${ydesk}</div><div class="pos-mob">${ymob}</div>`;
  // === C5 · Contribución al retorno por posición ===
  window._c5Per=window._c5Per||'todo';
  const _c5L={todo:'Desde inicio',ytd:'Año (YTD)','1a':'1 año','3a':'3 años'};
  const pv0=x=>(x*100).toFixed(0)+'%';
  const RE=(typeof rentabilidadEmpresas==='function')?rentabilidadEmpresas(renderAtribucion):null;
  let contribInner, contribSum='—';
  const _c5seg='<div class="c5-seg">'+Object.keys(_c5L).map(k=>`<button data-c5per="${k}" class="${k===window._c5Per?'on':''}">${_c5L[k]}</button>`).join('')+'</div>';
  if(!RE||RE.empty){ contribInner=_c5seg+'<div class="atrib-note">Sin posiciones en cartera.</div>'; }
  else if(RE.loading){ contribInner=_c5seg+'<div class="atrib-note">Cargando cotizaciones del repo… (necesita conexión)</div>'; }
  else {
    const per=window._c5Per; const totCoste=RE.rows.reduce((s,r)=>s+r.coste,0)||1;
    const items=RE.rows.map(r=>{ let ret,eur=null; if(per==='todo'){ ret=r.rentTot; eur=r.pl+r.divCob; } else { ret=(per==='ytd'?r.trYTD:(per==='1a'?r.tr1A:r.tr3A)); }
      const pp=(per==='todo')?((r.pl+r.divCob)/totCoste*100):(ret==null?null:r.peso*ret*100);
      return {t:r.t,peso:r.peso,ret,pp,eur}; });
    const V=items.filter(x=>x.pp!=null).sort((a,b)=>b.pp-a.pp);
    if(!V.length){ contribInner=_c5seg+'<div class="atrib-note">Ese periodo necesita las cotizaciones del repo (sin conexión ahora). Prueba con «Desde inicio».</div>'; }
    else {
      contribSum=V[0].t+' lidera · '+RE.rows.length+' posiciones';
      const totPP=V.reduce((s,x)=>s+x.pp,0);
      const maxAbs=Math.max.apply(null,V.map(x=>Math.abs(x.pp)))||1;
      const top=V.slice(0,3), bot=V.slice(-3).reverse();
      const spp=x=>(x>=0?'+':'')+x.toFixed(1)+' pp';
      const detail=x=>(per==='todo')?sg(x.eur):(((x.ret>=0?'+':'')+(x.ret*100).toFixed(1)+'% × '+pv0(x.peso)));
      const chip=(x,cls)=>`<div class="c5-chip ${cls}"><b class="tk" data-ficha="${x.t}">${x.t}</b><span class="v ${x.pp>=0?'pos':'neg'}">${spp(x.pp)}</span><span class="e">${detail(x)}</span></div>`;
      const row=x=>{ const w=(Math.abs(x.pp)/maxAbs*50).toFixed(1); const p=x.pp>=0; return `<div class="c5-row"><div class="c5-tk" data-ficha="${x.t}">${x.t}</div><div class="c5-track"><div class="c5-zero"></div>${p?`<div class="c5-fill pos" style="left:50%;width:${w}%"></div>`:`<div class="c5-fill neg" style="right:50%;width:${w}%"></div>`}</div><div class="c5-v ${p?'pos':'neg'}">${spp(x.pp)}</div><div class="c5-e">${detail(x)}</div></div>`; };
      const totLine=(per==='todo')
        ? `Retorno total de la cartera (con dividendos): <b class="pos">${(totPP>=0?'+':'')+totPP.toFixed(1)}%</b>. Cada empresa aporta su parte; las contribuciones suman ese total.`
        : `Rentabilidad de la cartera en el periodo (aprox., suma de contribuciones peso×TR): <b class="${totPP>=0?'pos':'neg'}">${(totPP>=0?'+':'')+totPP.toFixed(1)}%</b>.`;
      contribInner=_c5seg
        +`<div class="c5-tot">${totLine}</div>`
        +`<div class="c5-cols"><div><div class="c5-cap up">▲ Los 3 que más suman</div>${top.map(x=>chip(x,'up')).join('')}</div><div><div class="c5-cap dn">▼ Los 3 que menos aportan</div>${bot.map(x=>chip(x,'dn')).join('')}</div></div>`
        +`<div class="c5-tlbl">Contribución de cada posición <span class="muted" style="font-weight:400">(en puntos del retorno · ${per==='todo'?'€ de balance':'TR del activo × peso'})</span></div>`
        +`<div class="c5-head"><span>Empresa</span><span></span><span>Contrib.</span><span>${per==='todo'?'Balance €':'TR × peso'}</span></div>`
        +V.map(row).join('')
        +`<div class="atrib-note" style="margin-top:12px">Contribución = ${per==='todo'?'balance de cada posición (valor − coste + dividendos cobrados) sobre el coste total; suman el retorno total':'peso × rentabilidad total-return del activo en el periodo'}. Revela si tu resultado depende de uno o dos nombres (fragilidad) y ayuda a tomar beneficios/rebalancear.</div>`;
    }
  }
  window._atribBlk=window._atribBlk||{cascada:false,contrib:false,anual:false};
  const B=(key,icon,title,sum,inner)=>{ const op=window._atribBlk[key]?' open':''; return `<div class="pos-blk${op}" data-atribblk="${key}"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">${icon} ${title}</span><span class="bsum">${sum}</span></div><div class="pos-blk-b"><div class="atrib-pad">${inner}</div></div></div>`; };
  el.innerHTML=B('cascada','📊','Cascada del periodo',titulo,cascada)+B('contrib','🏅','Contribución al retorno por posición',contribSum,contribInner)+B('anual','📅','Atribución por año',porY.length+' años · '+fmt(tC)+' acumulado',yearBlk);
  if(!el._atribBlkBound){ el._atribBlkBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-c5per]')){ window._c5Per=e.target.closest('[data-c5per]').getAttribute('data-c5per'); renderAtribucion(); return; } if(e.target.closest('input,select,button,a,[data-ficha]'))return; var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); var k=b.getAttribute('data-atribblk'); if(k){window._atribBlk=window._atribBlk||{};window._atribBlk[k]=b.classList.contains('open');} } }); }
}
function _atribWaterfall(steps){
  const W=680,H=300,pl=56,pr=16,pt=18,pb=46; const plotH=H-pt-pb,plotW=W-pl-pr;
  const _ab=v=>{const a=Math.abs(v);const s=v<0?'-':'+';if(a>=1000)return s+(a/1000).toFixed(a>=10000?0:1)+'k';return s+Math.round(a);};
  let cum=0; const bars=[]; let mx=0,mn=0;
  steps.forEach(s=>{ if(s.base!=null){bars.push({label:s.label,lo:Math.min(0,s.base),hi:Math.max(0,s.base),val:s.base,kind:'base'});cum=s.base;}
   else{const st=cum,en=cum+num(s.delta);bars.push({label:s.label,lo:Math.min(st,en),hi:Math.max(st,en),val:num(s.delta),kind:'delta',col:s.col});cum=en;} });
  bars.forEach(b=>{mx=Math.max(mx,b.hi);mn=Math.min(mn,b.lo,0);});
  const rng=(mx-mn)||1; const Y=v=>pt+plotH-((v-mn)/rng)*plotH; const gw=plotW/bars.length, bw=Math.min(66,gw-18);
  let g=''; for(let k=0;k<=4;k++){const gv=mn+(mx-mn)*k/4;g+=`<line x1="${pl}" y1="${Y(gv).toFixed(1)}" x2="${W-pr}" y2="${Y(gv).toFixed(1)}" stroke="#eef2f7"/><text x="${pl-6}" y="${(Y(gv)+3).toFixed(1)}" text-anchor="end" font-size="9" fill="#94a3b8">${Math.round(gv/1000)}k</text>`;}
  const cumA=[]; let c2=0; bars.forEach(b=>{ if(b.kind==='base')c2=b.val; else c2=c2+b.val; cumA.push(c2); });
  bars.forEach((b,i)=>{ const x=pl+i*gw+(gw-bw)/2; const yTop=Y(b.hi),yBot=Y(b.lo); const h=Math.max(2,yBot-yTop);
   const col=b.kind==='base'?'#64748b':(b.col||(b.val>=0?'#16a34a':'#dc2626')); const pre=b.kind==='delta'&&b.val>=0?'+':'';
   g+=`<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${col}"/>`;
   g+=`<text x="${(x+bw/2).toFixed(1)}" y="${(yTop-5).toFixed(1)}" font-size="10.5" font-weight="700" text-anchor="middle" fill="${b.kind==='base'?'#334155':col}">${b.kind==='base'?fmt(b.val):_ab(b.val)}</text>`;
   const lines=(b.label||'').split(' ');
   g+=`<text x="${(x+bw/2).toFixed(1)}" y="${H-22}" font-size="10" text-anchor="middle" fill="#475569" font-weight="600">${lines[0]}</text>`+(lines[1]?`<text x="${(x+bw/2).toFixed(1)}" y="${H-10}" font-size="9" text-anchor="middle" fill="#94a3b8">${lines.slice(1).join(' ')}</text>`:'');
   if(i<bars.length-1){ const yc=Y(cumA[i]); const x2=pl+(i+1)*gw+(gw-bw)/2; g+=`<line x1="${(x+bw).toFixed(1)}" y1="${yc.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${yc.toFixed(1)}" stroke="#cbd5e1" stroke-dasharray="3 3"/>`; }
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:700px;display:block">${g}</svg>`;
}

/* === [11-sep-2026] SITUACION DE MI INVERSION ==========================================
   Banner de cabecera de la vista Rentabilidad. Responde a UNA pregunta del operador:
   «cuanto dinero ha salido de mi nomina y cuanto tengo hoy».

   LA REGLA, y es DECISION SUYA del 11-sep-2026: el dinero que NO salio de la nomina no
   cuenta como aportacion. Eso son dos cosas, y las dos «se han reinvertido siempre»
   (palabras suyas): los DIVIDENDOS cobrados y la GANANCIA de lo ya vendido.

       aportado  = coste de las abiertas - dividendos cobrados - resultado de lo vendido
       resultado = valor de mercado hoy - aportado

   Es ARITMETICAMENTE IDENTICO a «plusvalia + dividendos + resultado de cerradas»: el
   resultado en EUROS no depende de esta decision, solo el PORCENTAJE. Medido sobre su
   cartera el 11-sep-2026: +154,1 % sobre el coste bruto contra +247,4 % con esta regla.
   Los 93 puntos de diferencia son el denominador, no el dinero.

   POR ESO EL ROTULO NO DICE «RENTABILIDAD». Con el dividendo restado del denominador y
   sumado al numerador, este numero NO es comparable con un indice ni con un fondo. Para
   eso esta la TIR, que no tiene denominador y por construccion es inmune al dinero
   reciclado: una venta entra como flujo positivo y la compra siguiente como negativo,
   asi que el euro que vuelve a invertirse no se cuenta dos veces. Fue la objecion que
   planteo el operador —«el dinero de la venta se usa en compras nuevas y apareceria como
   invertido dos veces»— y la TIR es su respuesta.

   La comision de COMPRA ya va dentro del coste (`invPositions`, 09-sep-2026), asi que el
   aportado la lleva descontada. Fuera quedan la CUSTODIA y la comision de VENTA, y el
   pie del banner lo dice, porque un numero al que le falta algo tiene que declarar que
   le falta.

   EL SUPUESTO, y conviene no perderlo de vista: restar los dividendos del aportado solo
   es exacto si NINGUNO se ha quedado sin invertir. El operador lo confirmo el 11-sep-2026
   -«no hay nada, la compra de Vidrala ultima gasto el ultimo dividendo de Logista»-, y
   por eso el pie ya no menciona el efectivo parado en el broker. Si algun dia empieza a
   dejar dividendo sin reinvertir, ese dinero SI salio de la nomina, el aportado real sera
   mayor y este porcentaje saldra alto. No se detecta solo: se sabe preguntando.
   -------------------------------------------------------------------------------------
   `_cerradasNeto` recoge las DOS clases de posicion cerrada que maneja la app, con el
   mismo criterio que `posLots()`: las archivadas en DB.cerradas y los ciclos vendidos
   del todo que aun no se han archivado. Si un ticker apareciera en las dos a la vez, sus
   dividendos se contarian dos veces: medido el 11-sep-2026 no ocurre (3 archivadas -BME,
   ENG, TEF- y ninguna abierta coincide), pero el caso se VIGILA y se dice en el banner
   en vez de fiarlo a que siga sin pasar.                                                */
function _cerradasNeto(){
  const _com=o=>(typeof khComision==='function')?num(khComision(o)):num(o&&o.comision);
  let coste=0,venta=0,divs=0,n=0; const archT=new Set();
  (DB.cerradas||[]).forEach(c=>{
    const cc=(typeof cerradaCalc==='function')?cerradaCalc(c):null; if(!cc)return;
    const T=(cc.ticker||'').toUpperCase(); if(T)archT.add(T);
    coste+=num(cc.coste); venta+=num(cc.venta); divs+=num(cc.dividendos); n++; });
  const openT=new Set(((typeof invPositions==='function')?invPositions():[]).filter(p=>p.acciones>0.0001).map(p=>(p.ticker||'').toUpperCase()));
  const dobles=[...archT].filter(t=>openT.has(t));
  const opsAll=DB.operaciones||[];
  [...new Set(opsAll.map(o=>(o.ticker||'').toUpperCase()).filter(Boolean))].forEach(t=>{
    if(openT.has(t)||archT.has(t))return;
    const tops=opsAll.filter(o=>(o.ticker||'').toUpperCase()===t);
    const buys=tops.filter(o=>o.tipo!=='venta'), sells=tops.filter(o=>o.tipo==='venta');
    const bAcc=buys.reduce((s,o)=>s+num(o.acciones),0), sAcc=sells.reduce((s,o)=>s+num(o.acciones),0);
    if(!(sAcc>0.0001&&Math.abs(bAcc-sAcc)<0.0001))return;   // solo ciclos cerrados del todo
    coste+=buys.reduce((s,o)=>s+num(o.acciones)*num(o.precio)+_com(o),0);
    venta+=sells.reduce((s,o)=>s+num(o.acciones)*num(o.precio)-_com(o),0);
    ((DB.dividendos||{})[t]||[]).forEach(dd=>{ if(!dd.fecha)return;
      let held=0; tops.forEach(o=>{ if((o.fecha||'')<dd.fecha||((o.fecha||'')===dd.fecha&&o.tipo!=='venta'))held+=(o.tipo==='venta'?-1:1)*num(o.acciones); });
      if(held>0.0001)divs+=held*num(dd.importe); });
    n++; });
  return {n,coste,venta,divs,neto:venta-coste+divs,dobles}; }


/* [11-sep-2026] LA VENTA PARCIAL, que es el hueco que abrio la pregunta del operador
   -«si vendo alguna empresa... se calculara todo acorde a eso, no?»-.
   Con la venta TOTAL si: el ticker sale de las abiertas y entra aqui como ciclo cerrado.
   Con la PARCIAL no. `invPositions` baja el coste por precio medio y la ganancia de la
   parte vendida no queda anotada en ningun sitio: la posicion sigue abierta, asi que no
   es una «cerrada», y el coste que desaparece es solo el coste, no lo que se cobro.
   Consecuencia: ese dinero vuelve al broker, financia la compra siguiente y el aportado
   sube por una compra que en realidad no pago la nomina.
       vendes media posicion de coste 5.000 por 8.000  ->  vuelven 8.000 a la cuenta
       el coste baja 5.000  ->  faltan 3.000 de ganancia realizada por restar
   Se calcula aqui, con el mismo precio medio movil que usa `invPositions`, y se suma al
   resultado de lo vendido. Medido el 11-sep-2026 sobre su cartera: 0,00 EUR, porque sus
   tres ventas han sido totales. Es una guarda para el dia que no lo sea.                */
function _realizadoParciales(){
  const _com=o=>(typeof khComision==='function')?num(khComision(o)):num(o&&o.comision);
  const openT=new Set(((typeof invPositions==='function')?invPositions():[]).filter(p=>p.acciones>0.0001).map(p=>(p.ticker||'').toUpperCase()));
  const porT={}; let real=0, n=0;
  (DB.operaciones||[]).slice().sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||'')).forEach(o=>{
    const t=(o.ticker||'').toUpperCase(); if(!t||!openT.has(t))return;   // las totales ya van por `_cerradasNeto`
    const m=porT[t]=porT[t]||{acc:0,cost:0};
    const a=num(o.acciones), pr=num(o.precio);
    if(o.tipo==='venta'){
      const avg=m.acc?m.cost/m.acc:0; const vend=Math.min(a,m.acc);
      real+=vend*pr-_com(o)-vend*avg; if(vend>0.0001)n++;
      m.acc=Math.max(0,m.acc-a); m.cost=m.acc*avg;
    } else { m.acc+=a; m.cost+=a*pr+_com(o); }
  });
  return {n,real};
}

/* Calculo puro, sin DOM: el banner, la prueba y cualquier otra pantalla leen de aqui.
   Misma razon que `_rentaTotales`: un solo numero, varios sitios donde se ensena. */
function _situacionInversion(R,CR){
  if(!R||!R.ok)return null;
  const T=_rentaTotales(R.rows), C=_cerradasNeto(), PA=_realizadoParciales();
  C.neto+=PA.real; C.parciales=PA;            // la ganancia de las ventas parciales cuenta igual que la de las cerradas
  const aportado=T.coste-T.divCob-C.neto, valor=T.valor, resultado=valor-aportado;
  /* Guarda de identidad: si estas dos formas de contar dejan de coincidir es que alguien
     ha tocado una de las dos mitades. Se avisa en consola y NO se rompe la pantalla. */
  const alt=T.pl+T.divCob+C.neto;
  if(Math.abs(alt-resultado)>0.5&&typeof console!=='undefined')console.warn('[situacion] descuadre',resultado,alt);
  let f0=''; (DB.operaciones||[]).forEach(o=>{ if(o.fecha&&(!f0||o.fecha<f0))f0=o.fecha; });
  (DB.cerradas||[]).forEach(c=>(c.ops||[]).forEach(o=>{ if(o.fecha&&(!f0||o.fecha<f0))f0=o.fecha; }));
  return {aportado,valor,resultado,
          pct:(aportado>0.01)?resultado/aportado:null,                 // aportado <=0: no hay % que dar
          tir:(CR&&CR.xirr!=null&&num(CR.anios)>=1)?CR.xirr:null,      // <1 ano: no se extrapola (P2.3)
          anio0:f0?f0.slice(0,4):'', coste:T.coste, divCob:T.divCob, pl:T.pl, cerr:C, n:R.rows.length}; }

/* [11-sep-2026] El CSS del banner se inyecta DESDE AQUI, con su propio id.
   Primero lo meti en `_khCSS()` y el banner salio sin formato: esa funcion solo la
   llama `khModal()`, o sea que el estilo solo existia si antes habias abierto una
   ventana de grafica. Un bloque de estilo tiene que colgar de quien lo usa, no de
   quien lo tenia a mano. */
function _siCSS(){
  if(document.getElementById('si-css'))return;
  const st=document.createElement('style'); st.id='si-css';
  st.textContent=`
.si-ban{background:linear-gradient(180deg,#f8fafc,#fff);border:1px solid #cbd5e1;border-radius:14px;padding:14px 16px;margin:0 0 14px;box-shadow:0 2px 10px rgba(15,23,42,.06)}
.si-ban .si-h{font-weight:800;font-size:13px;letter-spacing:.06em;color:#0f172a;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.si-ban .si-fe{font-weight:600;font-size:11px;color:#64748b;letter-spacing:0}
.si-ban .si-nums{display:flex;gap:14px;flex-wrap:wrap;margin:12px 0 14px}
.si-ban .si-n{flex:1 1 150px;min-width:130px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px}
.si-ban .si-n.hero{flex:1 1 210px;background:#0f172a;border-color:#0f172a}
.si-ban .si-n.hero .v{color:#fff}.si-ban .si-n.hero .l{color:#cbd5e1}
.si-ban .si-n .v{font-size:24px;font-weight:800;line-height:1.15;color:#0f172a}
.si-ban .si-n.hero .v.pos,.si-ban .si-n.hero .v.neg{color:#fff}
.si-ban .si-n .v.pos{color:#16a34a}.si-ban .si-n .v.neg{color:#dc2626}
.si-ban .si-n .l{font-size:11px;color:#64748b;margin-top:3px;font-weight:600}
.si-ban .si-cas{border-top:1px solid #e2e8f0;padding-top:10px}
.si-ban .si-r{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:13.5px;color:#0f172a;padding:3px 0}
.si-ban .si-r .v{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.si-ban .si-r.tot{border-top:2px solid #0f172a;margin-top:7px;padding-top:7px;font-weight:800}
.si-ban .si-r.tot .l{font-weight:800;letter-spacing:.03em}
.si-ban .si-r .v.pos{color:#16a34a}.si-ban .si-r .v.neg{color:#dc2626}
.si-ban .si-s{font-size:11px;color:#64748b;margin:0 0 6px;padding-left:2px}
.si-ban .si-d{margin-top:11px;padding-top:9px;border-top:1px dashed #e2e8f0;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.si-ban .si-dt{font-size:10.5px;font-weight:800;letter-spacing:.05em;color:#94a3b8;text-transform:uppercase}
.si-ban .si-di{font-size:11.5px;color:#475569;background:#f1f5f9;border-radius:7px;padding:3px 8px}
.si-ban .si-di b{color:#0f172a}.si-ban .si-di b.pos{color:#16a34a}.si-ban .si-di b.neg{color:#dc2626}
.si-ban .si-av{margin-top:9px;font-size:11.5px;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:6px 9px}
.si-ban .si-p{margin-top:9px;font-size:11px;color:#64748b;line-height:1.5}
@media(max-width:640px){.si-ban .si-nums{gap:8px}.si-ban .si-n{flex:1 1 100%}.si-ban .si-n .v{font-size:21px}}
`;
  document.head.appendChild(st);
}
function _situacionBanner(S){
  if(!S)return '';
  _siCSS();
  const sg=x=>(x>=0?'+':'')+fmt(x);
  const pc=x=>x==null?'—':((x>=0?'+':'')+(x*100).toFixed(1)+'%');
  const cl=x=>x>=0?'pos':'neg';
  const cN=S.cerr.neto;
  const hayV=S.cerr.n||(S.cerr.parciales&&S.cerr.parciales.n);
  const restaC=hayV?((cN>=0?' − ganancia de lo vendido ':' + pérdida de lo vendido ')+fmt(Math.abs(cN))):'';
  const av=(S.cerr.dobles&&S.cerr.dobles.length)
    ?'<div class="si-av">⚠ '+S.cerr.dobles.join(', ')+' figura archivado como cerrado y a la vez en cartera: revisa, sus dividendos pueden estar contándose dos veces.</div>':'';
  return '<div class="si-ban">'
    +'<div class="si-h">SITUACIÓN DE MI INVERSIÓN<span class="si-fe">a '+new Date().toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'numeric'})+'</span></div>'
    +'<div class="si-nums">'
      +'<div class="si-n hero"><div class="v '+cl(S.resultado)+'">'+sg(S.resultado)+'</div><div class="l">resultado total</div></div>'
      +'<div class="si-n"><div class="v '+(S.pct==null?'':cl(S.pct))+'">'+pc(S.pct)+'</div><div class="l">sobre mi dinero</div></div>'
      +'<div class="si-n"><div class="v '+(S.tir==null?'':cl(S.tir))+'">'+pc(S.tir)+'</div><div class="l">anual'+(S.anio0?(' · desde '+S.anio0):'')+'</div></div>'
    +'</div>'
    +'<div class="si-cas">'
      +'<div class="si-r"><span class="l">De mi nómina ha salido</span><span class="v">'+fmt(S.aportado)+'</span></div>'
      +'<div class="si-s">compras '+fmt(S.coste)+' − dividendos cobrados '+fmt(S.divCob)+restaC+'</div>'
      +'<div class="si-r"><span class="l">Hoy tengo</span><span class="v">'+fmt(S.valor)+'</span></div>'
      +'<div class="si-s">valor de mercado de la cartera · '+S.n+' posiciones</div>'
      +'<div class="si-r tot"><span class="l">RESULTADO</span><span class="v '+cl(S.resultado)+'">'+sg(S.resultado)+'</span></div>'
    +'</div>'
    +'<div class="si-d"><span class="si-dt">de dónde sale</span>'
      +'<span class="si-di">dividendos cobrados y reinvertidos <b>'+fmt(S.divCob)+'</b></span>'
      +(hayV?('<span class="si-di">'+(cN>=0?'ganancia':'pérdida')+' de lo ya vendido <b class="'+cl(cN)+'">'+sg(cN)+'</b></span>'):'')
      +'<span class="si-di">plusvalía latente de lo que tengo <b class="'+cl(S.pl)+'">'+sg(S.pl)+'</b></span>'
    +'</div>'
    +av
    +'<div class="si-p">El porcentaje se mide sobre <b>tu dinero</b> (compras menos lo que se reinvirtió solo), así que <b>no es comparable con un índice</b>: para eso está la cifra anual. No incluye gastos de custodia ni comisiones de venta.</div>'
  +'</div>'; }

// === Rentabilidad por empresa: TIR de tu posición + rentab. total + TR del valor por periodos (YTD/1A/3A) ===
function rentabilidadEmpresas(reRender){
  const pos=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001);
  if(!pos.length)return {empty:true};
  const tickers=[...new Set(pos.map(p=>(p.ticker||'').toUpperCase()))];
  const falta=tickers.filter(t=>_precioCache[t]===undefined);
  if(falta.length){ if(typeof cargarPreciosCartera==='function')cargarPreciosCartera().then(()=>{ if(typeof reRender==='function')reRender(); }); return {loading:true}; }
  const ops=(typeof _allOps==='function'?_allOps():[]).filter(o=>o.fecha&&num(o.acciones)>0);
  const opsByT={}; ops.forEach(o=>{ const t=(o.ticker||'').toUpperCase(); (opsByT[t]=opsByT[t]||[]).push(o); });
  const sharesAt=(t,ms)=>{ let sh=0; (opsByT[t]||[]).forEach(o=>{ const om=Date.parse((o.fecha||'')+'T00:00:00'); if(om<ms||(om===ms&&o.tipo!=='venta'))sh+=(o.tipo==='venta'?-1:1)*num(o.acciones); }); return sh; };
  const dvO=DB.dividendos||{}; const nowMs=Date.now(); const nowY=new Date().getFullYear();
  const msY1=nowMs-365.25*86400000, msY3=nowMs-3*365.25*86400000, msYTD=Date.UTC(nowY,0,1);
  const totVal=pos.reduce((s,p)=>s+p.acciones*num(p.precioActual),0);
  /* [14-ago-2026] UNA FILA POR EMPRESA, NO POR CARTERA. ESTE ERA UN FALLO DE VERDAD.
     `invPositions()` devuelve una fila por pareja (cartera, ticker), asi que una empresa
     que esta en Propia y en Compartida salia DOS veces. Y el dividendo cobrado no se
     reparte por cartera: `sharesAt()` suma TODAS las acciones que tenias ese dia, mires
     la fila que mires. Resultado, con 1.000 acciones desde 2011 y 200 heredadas en
     feb-2026: a las 200 se les atribuian los dividendos de 2024 y 2025 -que jamas
     cobraron- y ademas el conjunto contaba el dividendo DOS VECES.
     Lo destapo la columna «Plusv.+Div.» al poner el importe en euros y sumarlo: en
     porcentaje el error se camuflaba, en euros no habia donde esconderlo.
     Se consolida por ticker antes de calcular nada. El dividendo se cuenta una sola vez,
     que es como se cobro. Es ademas lo que dice el titulo de la vista -«por Empresa»- y
     lo que ya hacia Mi Cartera; tener dos vistas contando distinto era el problema. */
  const _porT={};
  pos.forEach(p=>{ const tk=(p.ticker||'').toUpperCase(); if(!tk)return;
    const a=num(p.acciones), m=_porT[tk]=_porT[tk]||{t:tk,acc:0,coste:0,pa:0,carteras:[]};
    m.acc+=a; m.coste+=a*num(p.precioCompra);
    const _pa=num(p.precioActual); if(_pa>0)m.pa=_pa;
    if(p.cartera&&m.carteras.indexOf(p.cartera)<0)m.carteras.push(p.cartera);
  });
  const rows=Object.keys(_porT).map(_k=>{ const _m=_porT[_k];
    const t=_m.t; const acc=_m.acc, pa=_m.pa;
    const coste=_m.coste, valor=acc*pa, pl=valor-coste;
    let divCob=0; (dvO[t]||[]).forEach(dd=>{ if(dd.fecha&&divEsCobrado(dd)){ const dm=Date.parse(dd.fecha+'T00:00:00'); if(!isNaN(dm))divCob+=sharesAt(t,dm)*num(dd.importe); } });
    const rentTot=coste>0?(pl+divCob)/coste:null;
    const cf=[]; (opsByT[t]||[]).forEach(o=>{ const ms=Date.parse(o.fecha+'T00:00:00'); if(isNaN(ms))return; const eur=num(o.acciones)*num(o.precio); if(!eur)return; cf.push({t:ms,a:(o.tipo==='venta'?eur:-eur)}); });
    (dvO[t]||[]).forEach(dd=>{ if(dd.fecha&&divEsCobrado(dd)){ const dm=Date.parse(dd.fecha+'T00:00:00'); if(!isNaN(dm)){ const e=sharesAt(t,dm)*num(dd.importe); if(e)cf.push({t:dm,a:e}); } } });
    (DB.ventaDerechos||[]).forEach(v=>{ if((v.ticker||'').toUpperCase()===t&&v.fecha&&v.fecha<=_divHoyISO()){ const dm=Date.parse(v.fecha+'T00:00:00'); if(!isNaN(dm)&&num(v.importe))cf.push({t:dm,a:num(v.importe)}); } });   /* [31-oct-2026] TIR por empresa con la venta de derechos */
    if(valor>0)cf.push({t:nowMs,a:valor});
    const xirr=(typeof _xirr==='function')?_xirr(cf):null;
    const prNow=pa>0?pa:((typeof priceAtFB==='function')?priceAtFB(t,nowMs):0);
    const trOf=(msStart)=>{ const p0=(typeof priceAtFB==='function')?priceAtFB(t,msStart):0; if(!(p0>0)||!(prNow>0))return null; let divS=0; (dvO[t]||[]).forEach(dd=>{ if(dd.fecha){ const dm=Date.parse(dd.fecha+'T00:00:00'); if(dm>=msStart&&dm<=nowMs)divS+=num(dd.importe); } }); return (prNow-p0+divS)/p0; };
    return {t,acc,pa,coste,valor,pl,plPct:coste>0?pl/coste:null,divCob,balance:pl+divCob,rentTot,xirr,carteras:_m.carteras,peso:totVal>0?valor/totVal:0,trYTD:trOf(msYTD),tr1A:trOf(msY1),tr3A:trOf(msY3)};
  }).sort((a,b)=>b.peso-a.peso);
  return {ok:true,rows,totVal}; }
/* [14-ago-2026] LOS TOTALES, EN UNA FUNCION APARTE Y SIN DOM.
   La fila TOTAL de la tabla, la tarjeta TOTAL del movil y la prueba automatica leen
   de aqui: un solo numero, tres sitios donde se ensena. Si cada uno lo sumara por su
   cuenta acabarian discrepando, que es como empiezan los cuadres que no cuadran.
   Ojo con la rentabilidad total del conjunto: NO es la media de las rentabilidades
   de cada empresa, es el balance total sobre el coste total -una posicion de 50.000
   pesa mil veces mas que una de 50-. Y el TIR de la cartera tampoco se suma: lo
   calcula `carteraRentabilidad()` con todos los flujos juntos. */
function _rentaTotales(rows){
  const R=rows||[]; let coste=0,valor=0,pl=0,divCob=0;
  R.forEach(function(r){ coste+=num(r.coste); valor+=num(r.valor); pl+=num(r.pl); divCob+=num(r.divCob); });
  const balance=pl+divCob;
  return {n:R.length,coste:coste,valor:valor,pl:pl,divCob:divCob,balance:balance,
          plPct:coste>0?pl/coste:null, rentTot:coste>0?balance/coste:null};
}
const _RENTA_ORD=[['rentTot','Rentabilidad total'],['xirr','TIR (anual)'],['peso','Peso en cartera'],['valor','Valor'],['pl','Plusvalía'],['tr1A','TR 1 año']];
function rentaSetOrden(k){ if(!k)return; window._rentaOrd=k; renderRentabEmpresas(); }
/* [05-ago-2026] Tercera línea: la cartera SIN los dividendos cobrados (d.valor, que carteraEvolData
   ya devuelve). Las otras dos llevan el dividendo dentro —la tuya el cobrado, el IBEX el del índice
   TR—, así que el hueco entre la verde fuerte y la verde clara es, en euros, exactamente lo que has
   cobrado en dividendos. Sin ella no había forma de ver cuánto de lo ganado es renta y cuánto precio. */
function _rentaVsIbexSVG(d){ if(!d||!d.ok||!d.hayIbex)return ''; const L=d.labels||[],V=d.valdiv||[],I=d.ibexVal||[],SD=d.valor||[];   /* [1-ene-2027] se comparan SD (valor) e I (IBEX con tu dinero neto); V (valor + dividendos) queda de referencia */ const n=L.length; if(n<2)return '';
  const step=Math.max(1,Math.ceil(n/160)); const idx=[]; for(let i=0;i<n;i+=step)idx.push(i); if(idx[idx.length-1]!==n-1)idx.push(n-1);
  const W=680,H=250,pl=54,pr=14,pt=14,pb=26; let mx=0; idx.forEach(i=>{ mx=Math.max(mx,num(V[i]),num(I[i])); }); mx=mx*1.05||1;   /* la línea sin dividendos siempre va por debajo de V: no cambia la escala */
  const X=k=>pl+(W-pl-pr)*k/(idx.length-1), Y=v=>pt+(H-pt-pb)*(1-num(v)/mx);
  const path=arr=>idx.map((i,k)=>(k?'L':'M')+X(k).toFixed(1)+','+Y(arr[i]).toFixed(1)).join(' ');
  let grid=''; for(let g=0;g<=4;g++){ const gv=mx*g/4; grid+=`<line x1="${pl}" y1="${Y(gv).toFixed(1)}" x2="${W-pr}" y2="${Y(gv).toFixed(1)}" stroke="#eef2f7"/><text x="${pl-6}" y="${(Y(gv)+3).toFixed(1)}" text-anchor="end" font-size="9" fill="#94a3b8">${Math.round(gv/1000)}k</text>`; }
  let xl=''; const yrs={}; idx.forEach((i,k)=>{ const y=(L[i]||'').slice(0,4); if(!yrs[y]){yrs[y]=1; if(+y%2===0)xl+=`<text x="${X(k).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="9" fill="#94a3b8">${y}</text>`;} });
  const _ap=d.aport||[]; const apF=num(_ap[n-1]), vdF=num(V[n-1]), vF=num(SD[n-1]);
  const divF=vdF-vF, gan=vdF-apF;
  const _e=x=>(typeof fmt==='function')?fmt(x):Math.round(x).toLocaleString('es-ES');
  const nota=(gan>0&&divF>0)
    ? `<div class="cmp-divnote">De los <b>${_e(gan)}</b> que llevas ganados sobre lo aportado, <b style="color:#16a34a">${_e(divF)}</b> son <b>dividendos cobrados</b> — el <b>${(divF/gan*100).toFixed(0)}%</b>. El resto lo ha puesto la cotización.</div>`
    : (divF>0?`<div class="cmp-divnote">Dividendos cobrados hasta hoy: <b style="color:#16a34a">${_e(divF)}</b>.</div>`:'');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:700px;display:block">${grid}<path d="${path(V)}" fill="none" stroke="#86c99b" stroke-width="1.2" stroke-dasharray="2 3"/><path d="${path(I)}" fill="none" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="6 4"/><path d="${path(SD)}" fill="none" stroke="#16a34a" stroke-width="2.4"/>${xl}</svg><div class="cmp-leg"><span><i style="background:#16a34a"></i>Valor de tu cartera</span><span><i style="background:#f59e0b"></i>IBEX-35 con dividendos, con el mismo dinero de tu bolsillo</span><span><i style="background:#86c99b"></i>Valor + dividendos cobrados (referencia)</span></div>${nota}`;
}
function renderRentabEmpresas(){ const el=$('#rentaBody'); if(!el)return; const kp=$('#rentaKpis'); const R=rentabilidadEmpresas(renderRentabEmpresas);
  if(!R||R.empty){ el.innerHTML='<div class="empty">Sin posiciones abiertas.</div>'; if(kp)kp.innerHTML=''; return; }
  if(R.loading){ el.innerHTML='<div class="muted" style="font-size:12px">Cargando cotizaciones del repo… (necesita conexión)</div>'; if(kp)kp.innerHTML=''; return; }
  const pc=x=>x==null?'—':((x>=0?'+':'')+(x*100).toFixed(1)+'%');
  const CR=(typeof carteraRentabilidad==='function')?carteraRentabilidad(renderRentabEmpresas):null; const sgv=x=>(x>=0?'+':'')+fmt(x);
  const nm=t=>((DB.valores||{})[t]||{}).nombre||t;
  // KPIs hero
  if(kp)kp.innerHTML='<div class="pos-kpis">'
    +`<div class="k hero"><div class="l">TIR cartera (anual)</div><div class="v">${CR?pc(CR.xirr):'—'}</div><div class="p">rentabilidad anual ponderada por dinero</div></div>`
    +`<div class="k"><div class="l">Alfa vs IBEX (anual)</div><div class="v ${(CR&&CR.alfa!=null&&CR.alfa>=0)?'pos':'neg'}">${(CR&&CR.alfa!=null)?pc(CR.alfa):'—'}</div><div class="p">exceso sobre el índice</div></div>`
    +`<div class="k"><div class="l">Ventaja vs IBEX</div><div class="v ${(CR&&CR.valDif>=0)?'pos':'neg'}">${(CR&&CR.valDif!=null)?sgv(CR.valDif):'—'}</div><div class="p">€ frente a invertir en IBEX-TR</div></div>`
    +`<div class="k"><div class="l">Valor cartera</div><div class="v">${fmt(R.totVal)}</div><div class="p">${R.rows.length} posiciones</div></div>`
    +'</div>';
  // orden
  const ordK=window._rentaOrd||'rentTot';
  const rows=R.rows.slice().sort((a,b)=>{ const va=a[ordK],vb=b[ordK]; return (vb==null?-1e18:vb)-(va==null?-1e18:va); });
  const selOpts=_RENTA_ORD.map(o=>`<option value="${o[0]}"${o[0]===ordK?' selected':''}>${o[1]}</option>`).join('');
  const rk=$('#rentaOrden'); if(rk)rk.innerHTML=selOpts;
  // tabla
  const T=_rentaTotales(R.rows);
  const head='<tr><th class="l">Empresa</th><th>Peso</th><th>Valor</th><th>Plusvalía</th><th>Plusv.+Div.</th><th>Rent. total</th><th>TIR</th></tr>';
  /* [14-ago-2026] La fila TOTAL va SIEMPRE la primera y no se despliega: es el resumen
     de la tabla, no una posicion mas. Por eso no lleva la clase `mt-row` -que es la que
     el listener usa para abrir el detalle- ni fila `mt-det` debajo. */
  const totRow=`<tr class="mt-tot" style="background:#f1f5f9"><td class="emp" style="font-weight:800">TOTAL <span style="font-weight:600;color:#64748b;font-size:11px">${T.n} posiciones</span></td><td style="font-weight:700">100.0%</td><td><b>${fmt(T.valor)}</b></td><td><span class="${T.pl>=0?'mt-pos':'mt-neg'}" style="font-weight:700">${(T.pl>=0?'+':'')+fmt(T.pl)}</span> <span class="mt-pill ${T.pl>=0?'g':'r'}">${pc(T.plPct)}</span></td><td><span class="${T.balance>=0?'mt-pos':'mt-neg'}" style="font-weight:700">${(T.balance>=0?'+':'')+fmt(T.balance)}</span></td><td><span class="mt-pill ${(T.rentTot!=null&&T.rentTot>=0)?'g':'r'}">${pc(T.rentTot)}</span></td><td><span class="mt-pill ${(CR&&CR.xirr!=null&&CR.xirr>=0)?'g':'r'}">${CR?pc(CR.xirr):'—'}</span></td></tr>`;
  const body=rows.map(r=>`<tr class="mt-row"><td class="emp"><span class="mt-arw">▶</span><b class="renta-tk" data-ficha="${r.t}" style="cursor:pointer;color:var(--brand)">${r.t}</b> <span style="font-weight:600;color:#334155;font-size:11px">${nm(r.t)}</span>${(r.carteras&&r.carteras.length>1)?' <span class="mt-pill" style="background:#e0e7ff;color:#3730a3" title="'+r.carteras.join(' + ')+'">2 carteras</span>':''}</td><td>${(r.peso*100).toFixed(1)}%</td><td><b>${fmt(r.valor)}</b></td><td><span class="${r.pl>=0?'mt-pos':'mt-neg'}" style="font-weight:700">${(r.pl>=0?'+':'')+fmt(r.pl)}</span> <span class="mt-pill ${r.pl>=0?'g':'r'}">${pc(r.plPct)}</span></td><td><span class="${r.balance>=0?'mt-pos':'mt-neg'}" style="font-weight:700">${(r.balance>=0?'+':'')+fmt(r.balance)}</span></td><td><span class="mt-pill ${(r.rentTot!=null&&r.rentTot>=0)?'g':'r'}">${pc(r.rentTot)}</span></td><td><span class="mt-pill ${(r.xirr!=null&&r.xirr>=0)?'g':'r'}">${pc(r.xirr)}</span></td></tr><tr class="mt-det"><td colspan="7"><div class="mt-nums">${_mtNum('Div. cobrado',fmt(r.divCob),'mt-pos')}${_mtNum('TR YTD',pc(r.trYTD),(r.trYTD||0)>=0?'mt-pos':'mt-neg')}${_mtNum('TR 1A',pc(r.tr1A),(r.tr1A||0)>=0?'mt-pos':'mt-neg')}${_mtNum('TR 3A',pc(r.tr3A),(r.tr3A||0)>=0?'mt-pos':'mt-neg')}</div></td></tr>`).join('');
  const tblDesk=`<div class="pos-desk"><div class="mt-wrap"><table class="mt-tbl"><thead>${head}</thead><tbody>${totRow}${body}</tbody></table></div></div>`;
  const mcards=rows.map(r=>`<div class="lcard"><div class="lc-h"><div class="tk" data-ficha="${r.t}" style="cursor:pointer">${r.t} <span class="nm">${nm(r.t)}</span></div><div class="ty ${(r.rentTot||0)>=0?'g':'r'}">${pc(r.rentTot)}<span>rent. total</span></div></div><div class="lc-row"><span class="pl ${r.pl>=0?'pos':'neg'}">${r.pl>=0?'+':''}${fmt(r.pl)}</span> <span class="muted">plusvalía</span> · TIR <b class="${(r.xirr||0)>=0?'pos':'neg'}">${pc(r.xirr)}</b> · peso <b>${(r.peso*100).toFixed(1)}%</b></div><div class="lg"><div class="m"><span>Valor</span><b>${fmt(r.valor)}</b></div><div class="m"><span>Div. cobrado</span><b class="pos">${fmt(r.divCob)}</b></div><div class="m"><span>Plusv.+Div.</span><b class="${r.balance>=0?'pos':'neg'}">${(r.balance>=0?'+':'')+fmt(r.balance)}</b></div><div class="m"><span>TR YTD</span><b class="${(r.trYTD||0)>=0?'pos':'neg'}">${pc(r.trYTD)}</b></div><div class="m"><span>TR 1A</span><b class="${(r.tr1A||0)>=0?'pos':'neg'}">${pc(r.tr1A)}</b></div><div class="m"><span>TR 3A</span><b class="${(r.tr3A||0)>=0?'pos':'neg'}">${pc(r.tr3A)}</b></div><div class="m"><span>Plusv. %</span><b class="${r.pl>=0?'pos':'neg'}">${pc(r.plPct)}</b></div></div></div>`).join('');
  /* [14-ago-2026] La misma fila TOTAL, en formato tarjeta, para que el movil ensene lo
   mismo que el escritorio. Sale de `T`, no de una suma repetida aqui. */
  const totCard=`<div class="lcard" style="background:#f1f5f9"><div class="lc-h"><div class="tk" style="font-weight:800">TOTAL <span class="nm">${T.n} posiciones</span></div><div class="ty ${(T.rentTot||0)>=0?'g':'r'}">${pc(T.rentTot)}<span>rent. total</span></div></div><div class="lc-row"><span class="pl ${T.pl>=0?'pos':'neg'}">${T.pl>=0?'+':''}${fmt(T.pl)}</span> <span class="muted">plusvalía</span> · TIR <b class="${(CR&&CR.xirr!=null&&CR.xirr>=0)?'pos':'neg'}">${CR?pc(CR.xirr):'—'}</b></div><div class="lg"><div class="m"><span>Valor</span><b>${fmt(T.valor)}</b></div><div class="m"><span>Div. cobrado</span><b class="pos">${fmt(T.divCob)}</b></div><div class="m"><span>Plusv.+Div.</span><b class="${T.balance>=0?'pos':'neg'}">${(T.balance>=0?'+':'')+fmt(T.balance)}</b></div><div class="m"><span>Coste</span><b>${fmt(T.coste)}</b></div></div></div>`;
  const tblBlk=tblDesk+`<div class="pos-mob">${totCard}${mcards}</div>`;
  // comparativa barras
  const bsort=R.rows.slice().sort((a,b)=>(b.rentTot==null?-1e18:b.rentTot)-(a.rentTot==null?-1e18:a.rentTot));
  const maxAbs=Math.max(...bsort.map(r=>Math.abs(r.rentTot||0)))||1;
  const bars=bsort.map(r=>{const w=Math.abs(r.rentTot||0)/maxAbs*100;const g=(r.rentTot||0)>=0;return `<div class="bar-row"><div class="bar-lb">${r.t}</div><div class="bar-tr"><div class="bar-fill ${g?'g':'r'}" style="width:${w.toFixed(1)}%"></div></div><div class="bar-val ${g?'pos':'neg'}">${pc(r.rentTot)}</div><div class="bar-tir">TIR ${pc(r.xirr)}</div></div>`;}).join('');
  const barBlk=`<div class="bar-note">Rentabilidad <b>total</b> de cada posición (plusvalía + dividendos sobre el coste), ordenada de mayor a menor. A la derecha, la <b>TIR</b> anualizada para poder comparar posiciones con distinta antigüedad.</div><div class="bars">${bars}</div>`;
  // vs IBEX
  const d=(typeof carteraEvolData==='function')?carteraEvolData(renderRentabEmpresas):null;
  let ibexBlk='';
  if(CR&&CR.hayIbex){
    const dif=CR.valDif, alfa=CR.alfa;
    const cmpNote=`<div class="cmp-note">Compara el <b>valor de tu cartera</b> con haber metido en el IBEX-35 con dividendos (<b>total-return</b>) <b>el mismo dinero de tu bolsillo, en las mismas fechas</b>: compras − ventas − dividendos cobrados. Los dividendos no se suman a tu cartera porque el índice ya reinvierte los suyos y lo que tú reinviertes ya no sale de tu bolsillo. Usa los precios de <b>IBEX-TR del repositorio</b>.<br><br>⚠️ La <b>alfa</b> puede ser positiva (${pc(alfa)}) y la <b>diferencia en €</b> del otro signo a la vez: la alfa mide la rentabilidad <b>anual media</b> (ponderada por tiempo, ignora cuándo aportaste); la diferencia en € mide el <b>resultado final</b> teniendo en cuenta que gran parte del dinero pudo entrar en años recientes, con menos tiempo para componer. Ambas son ciertas y miden cosas distintas.<br><br>Dividendo del IBEX asumido para su total-return: <input type="number" step="0.1" min="0" value="${(_ibexYield()*100).toFixed(1)}" onchange="setIbexYield(this.value)" style="width:52px;padding:1px 4px;border:1px solid #cbd5e1;border-radius:4px;font-size:12px" title="Yield de dividendo del IBEX asumido"> %/año (editable).</div>`;
    const cmpGrid=`<div class="cmp-grid"><div class="cmp-c cart"><div class="cmp-t">TU CARTERA</div><div class="cmp-v">${fmt(CR.valFinal)}</div><div class="cmp-s">valor de mercado (sin sumar dividendos)</div><div class="cmp-r">${pc(CR.twrAnual)} <span>anual (TWR)</span></div></div><div class="cmp-c ibex"><div class="cmp-t">IBEX-35 (TOTAL RETURN)</div><div class="cmp-v">${fmt(CR.ibexFinal)}</div><div class="cmp-s">mismo dinero de tu bolsillo, mismas fechas</div><div class="cmp-r">${pc(CR.ibexTwrAnual)} <span>anual (TWR)</span></div></div><div class="cmp-c dif"><div class="cmp-t">DIFERENCIA</div><div class="cmp-v ${dif>=0?'pos':'neg'}">${sgv(dif)}</div><div class="cmp-s">ventaja de tu cartera vs índice</div><div class="cmp-r ${alfa>=0?'pos':'neg'}">${pc(alfa)} <span>alfa anual</span></div></div></div>`;
    ibexBlk=cmpNote+cmpGrid+_rentaVsIbexSVG(d);
  } else { ibexBlk='<div class="muted" style="font-size:12px">Cargando cotizaciones del IBEX…</div>'; }
  // metodología
  const methBlk=`<div class="meth">
<div class="meth-item"><div class="meth-h">📈 Rentabilidad total</div><p>Es <b>cuánto ha crecido en total</b> el dinero de esa posición, sumando la subida de la cotización (plusvalía) y <b>todos los dividendos cobrados</b>, sobre lo que te costó:</p><p><span class="meth-f">Rent. total = (Plusvalía + Dividendos cobrados) ÷ Coste</span></p><p><i>Ejemplo:</i> invertiste 10.000 €, hoy la posición vale 13.000 € (plusvalía +3.000 €) y has cobrado 2.000 € de dividendos → (3.000 + 2.000) / 10.000 = <b>+50 %</b>. Es una cifra <b>acumulada</b>, no anual: un +50 % en 2 años es mucho mejor que en 10. Para comparar por tiempo, mira la TIR.</p></div>
<div class="meth-item"><div class="meth-h">🎯 TIR (tasa interna de retorno · anual)</div><p>Es la <b>rentabilidad anual equivalente</b> de tu dinero <b>teniendo en cuenta cuándo</b> metiste y sacaste cada euro. Trata cada <b>compra</b> como dinero que sale (−), cada <b>dividendo o venta</b> como dinero que entra (+) y el <b>valor actual</b> como si vendieras hoy; busca el porcentaje anual que hace que todo cuadre (es el XIRR de una hoja de cálculo).</p><p>A diferencia de la rentabilidad total, <b>sí pondera el tiempo y el tamaño</b> de cada aportación: es la cifra más honesta para saber <i>«¿a qué % anual ha trabajado mi dinero?»</i>. Una TIR de <b>${CR?pc(CR.xirr):'—'}</b> significa que, en conjunto, tu dinero ha rentado como un depósito imaginario a ese interés anual compuesto.</p></div>
<div class="meth-item"><div class="meth-h">🏢 TR YTD / 1A / 3A (rendimiento del activo)</div><p>Total-Return de la <b>empresa</b> en el año en curso, último año y últimos 3 años: (precio hoy − precio al inicio + dividendos/acción del periodo) ÷ precio al inicio. Mide cómo se ha comportado <b>la acción</b>, <b>sin importar cuándo entraste tú</b> — sirve para comparar empresas entre sí. TR 3A es <b>acumulado</b> (no anual). Usa las cotizaciones del repositorio.</p></div></div>`;
  window._rentaBlk=window._rentaBlk||{tabla:false,barras:false,ibex:false,meto:false};
  const B=(key,icon,title,sum,inner)=>{ const op=window._rentaBlk[key]?' open':''; return `<div class="pos-blk${op}" data-rentablk="${key}"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">${icon} ${title}</span><span class="bsum">${sum}</span></div><div class="pos-blk-b"><div class="renta-pad">${inner}</div></div></div>`; };
  const SI=_situacionInversion(R,CR);
  el.innerHTML=_situacionBanner(SI)
    +B('tabla','📈','Rentabilidad por empresa',R.rows.length+' posiciones · TIR '+(CR?pc(CR.xirr):'—'),tblBlk)
    +B('barras','📊','Comparativa de rentabilidad','rent. total y TIR por empresa',barBlk)
    +B('ibex','⚖️','Tu cartera vs el IBEX-35',(CR&&CR.valDif!=null)?('ventaja '+sgv(CR.valDif)+' · alfa '+pc(CR.alfa)):'',ibexBlk)
    +B('meto','ℹ️','Cómo se calcula la rentabilidad','rentabilidad total · TIR · TR',methBlk);
  if(!el._rentaBlkBound){ el._rentaBlkBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-ficha],input,select,a,button'))return; var rr=e.target.closest('tr.mt-row'); if(rr){ rr.classList.toggle('open'); return; } var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); var k=b.getAttribute('data-rentablk'); if(k){window._rentaBlk=window._rentaBlk||{};window._rentaBlk[k]=b.classList.contains('open');} } }); }
}

// === D6 · Independencia financiera: Coast FIRE (inversión y dividendo), colchón, tasa de ahorro ===
function renderIndependencia(){
  var el=document.getElementById('indepBody'); if(!el)return;
  if(typeof proyDefaults==='function')proyDefaults();
  var c=(DB.config&&DB.config.proyeccion)||{}; var nowY=new Date().getFullYear();
  var snaps=(typeof patSnaps==='function')?patSnaps():[]; var last=snaps.length?snapTot(snaps[snaps.length-1]):null;
  var patrimonio=last?last.total:(num(c.carteraInicial)+num(c.efectivo));
  var valorCartera=last?last.inv:num(c.carteraInicial);
  var ingA=0,gasA=0; (DB.presupuesto||[]).forEach(function(p){ if((typeof pAnio==='function'?pAnio(p):p.anio)!==nowY)return; var cat=(DB.categorias||[]).find(function(x){return x.id===p.categoriaId;}); if(!cat)return; var v=(typeof anual==='function'?anual(p):num(p.importe)*12); if(cat.tipo==='gasto')gasA+=v; else if(cat.tipo==='ingreso')ingA+=v; });
  var gastoAnual=gasA>0?gasA:num(c.gastoMes)*12;
  var divAnual=0; try{ (invPositions()||[]).forEach(function(p){ if(p.acciones>0.0001){ var v=(DB.valores||{})[(p.ticker||'').toUpperCase()]||{}; divAnual+=p.acciones*num(v.divAccion); } }); }catch(e){}
  if(!(divAnual>0))divAnual=num(c.dividendoBruto);
  if(gastoAnual<=0){ el.innerHTML='<div class="empty">Necesito tu gasto anual (Presupuesto) y la Proyección para calcular la independencia.</div>'; return; }
  var rpd=valorCartera>0?divAnual/valorCartera:0.04;
  var infla=fireInflaPct();
  /* [29-sep-2026 · decisiones de Carlos] (1) UNA sola edad de jubilación en toda la pestaña: la de
     «Aportar hasta edad» (70). Antes el Coast FIRE usaba el «Año objetivo» (2039 → 68).
     (2) Rentabilidad TOTAL = revalorización + dividendo (RPD de tu cartera): el Coast FIRE es
     «dejarlo crecer sin aportar», y el dividendo reinvertido también crece. Antes solo el 4 %. */
  var rTot=num(c.crecCartera)+rpd;
  var rReal=(1+rTot)/(1+infla)-1;
  var edadHoy=num(c.edadActual)+(nowY-num(c.anioBase));
  var edadObj=Math.round(num(c.edadFinAportar))||70;
  var n=Math.max(0,edadObj-edadHoy); var growth=Math.pow(1+rReal,n);
  var eur=function(v){ return fmt(v); };
  function fireOf(numF){ var coast=growth>0?numF/growth:numF; var prog=coast>0?Math.min(100,patrimonio/coast*100):0; var ya=patrimonio>=coast; return {num:numF,coast:coast,prog:prog,ya:ya,falta:Math.max(0,coast-patrimonio)}; }
  var FI=fireOf(gastoAnual*25), FD=fireOf(rpd>0?gastoAnual/rpd:gastoAnual*25);
  var covDiv=divAnual/gastoAnual*100, anosColchon=patrimonio/gastoAnual, tasaAhorro=ingA>0?((ingA-gasA)/ingA*100):null;
  /* cabecera: titular vivo = cobertura de gastos por dividendo (la esencia de "independencia hoy") */
  try{ var _hk=document.getElementById('indHeroKpi'); if(_hk){ var _cv=Math.round(covDiv);
    _hk.innerHTML='<div class="big">'+(_cv>=100?'✅':_cv+'%')+'</div><div class="cap">'+(_cv>=100?'¡vives del dividendo!':'de tus gastos ya cubiertos por dividendo')+'</div>'; } }catch(e){}
  var panel=function(cls,ic,nm,sub,F,extra){ return '<div class="ind-fp '+cls+'"><div class="ind-fph"><span class="ic">'+ic+'</span><div class="ind-nm"><b>'+nm+'</b><span>'+sub+'</span></div><div class="ind-pct'+(F.ya?' ya':'')+'">'+(F.ya?'✅':F.prog.toFixed(0)+'%')+'</div></div>'
    +'<div class="ind-bar"><i style="width:'+F.prog+'%"></i></div>'
    +'<div class="ind-row"><span>Objetivo (número FIRE)</span><b>'+eur(F.num)+'</b></div>'
    +'<div class="ind-row"><span>Coast FIRE (necesario hoy)</span><b>'+eur(F.coast)+'</b></div>'
    +'<div class="ind-row"><span>'+(F.ya?'Ya lo alcanzas':'Te falta')+'</span><b class="'+(F.ya?'pos':'neg')+'">'+(F.ya?'✔':eur(F.falta))+'</b></div>'+(extra||'')+'</div>'; };
  var covExtra='<div class="ind-cov"><b>Cobertura hoy:</b> tu dividendo ('+eur(divAnual)+'/año) ya cubre el <b>'+covDiv.toFixed(0)+'%</b> de tu gasto.<div class="cbar"><i style="width:'+Math.min(100,covDiv)+'%"></i></div></div>';
  window._indepBlk=window._indepBlk||{coast:false,retirada:false};
  // --- Bloque 1: Coast FIRE (acumulación) ---
  var coastInner='<div class="ind-intro"><b class="h">🏖️ ¿Qué es el Coast FIRE?</b>El punto en el que ya tienes <b>suficiente patrimonio invertido</b> para que, <b>sin aportar más</b> y dejándolo crecer solo, llegue a tu <b>número FIRE</b> a la edad objetivo. A partir de ahí solo cubres gastos corrientes: el interés compuesto hace el resto.</div>'
    +'<div class="ind-fires">'
    +panel('inv','💰','FIRE por Inversión','vendes un 4% al año (regla del 4%)',FI,'')
    +panel('div','🪙','FIRE por Dividendo','vives del dividendo, sin vender (RPD '+(rpd*100).toFixed(1)+'%)',FD,covExtra)
    +'</div>'
    +'<div class="ind-kpis"><div class="k"><div class="l">Años de colchón</div><div class="v">'+anosColchon.toFixed(1)+' años</div><div class="p">patrimonio ÷ gasto anual ('+eur(gastoAnual)+')</div></div>'
    +'<div class="k"><div class="l">Tasa de ahorro</div><div class="v">'+(tasaAhorro!=null?tasaAhorro.toFixed(0)+'%':'—')+'</div><div class="p">de tus ingresos netos</div></div>'
    +'<div class="k"><div class="l">Patrimonio actual</div><div class="v">'+eur(patrimonio)+'</div><div class="p">efectivo + invertido</div></div></div>'
    +'<div class="ind-hyp">⚠️ <b>Muy sensible a las hipótesis</b>: gasto anual <b>'+eur(gastoAnual)+'</b>; retorno <b>real '+(rReal*100).toFixed(1)+'%</b> (revalorización '+(num(c.crecCartera)*100).toFixed(0)+'% + dividendo '+(rpd*100).toFixed(1)+'% − inflación '+(infla*100).toFixed(1)+'%); edad objetivo <b>'+edadObj+'</b> ('+n+' años); RPD cartera <b>'+(rpd*100).toFixed(1)+'%</b>. Todo sale de tu Proyección y tu cartera; la volatilidad y la inflación FIRE no tienen campo: se editan en el fichero de datos. Pequeños cambios mueven mucho el Coast FIRE. Orientativo, no es asesoramiento.</div>';
  // --- Bloque 2: D2 · Retirada dinámica (decumulación / sequence risk + guardrails) ---
  var retiInner='', retiSum='';
  try{
    var edadJub=Math.round(num(c.edadFinAportar))||70;
    var edadFin=Math.round(num(c.edadFin))||90;
    var ser=(typeof computeProy==='function')?computeProy(c):[];
    var jubRow=null; for(var _j=0;_j<ser.length;_j++){ if(ser[_j].edad>=edadJub){ jubRow=ser[_j]; break; } }
    if(!jubRow&&ser.length)jubRow=ser[ser.length-1];
    var capJub=jubRow?num(jubRow.patrimonio):patrimonio;
    var jubY=jubRow?jubRow.anio:nowY; var edadJubReal=jubRow?jubRow.edad:edadJub;
    var yrsRet=Math.max(1,edadFin-edadJubReal);
    var mu=(num(c.crecCartera)||0.04)+rpd, sigma=num(c.mcVol)||0.18, sigSrc='estimada '+(sigma*100).toFixed(0)+'%';   /* [29-sep-2026] rentabilidad total */
    /* [29-sep-2026 · decisión de Carlos] La pensión se estima IGUAL a la nómina (sube un 2,5 %/año
       hasta el final). Del patrimonio solo sale lo que la pensión no cubre. Antes todo el gasto
       salía del capital, como si no hubiera pensión. */
    var pensionJub=jubRow?num(jubRow.nominaMes)*12:0;
    var gastoBrutoJub=gastoAnual*Math.pow(1+infla,Math.max(0,(jubRow?jubRow.anio:nowY)-nowY));
    var gastoJub=Math.max(0,gastoBrutoJub-pensionJub);   /* lo que tiene que salir del patrimonio */
    try{ if(typeof riesgoData==='function'){ var R=riesgoData(renderIndependencia); if(R&&R.ok&&R.volPort>0){ sigma=R.volPort; sigSrc='real de tu cartera ('+(sigma*100).toFixed(0)+'%)'; } else if(R&&R.loading){ sigSrc='estimada '+(sigma*100).toFixed(0)+'% (afinando con tu histórico al cargar cotizaciones…)'; } } }catch(e){}
    if(capJub>0&&gastoBrutoJub>0&&!(gastoJub>0)){
      retiSum='la pensión cubre el gasto';
      retiInner='<div class="d2-intro"><b class="h">✅ Tu pensión cubre todo el gasto</b>Con tu hipótesis (pensión = nómina, subiendo '+(num(c.inflacionNomina)*100).toFixed(1)+'%/año) no tendrás que vender nada para vivir: el riesgo de secuencia no aplica.</div>'
        +'<div class="d2-kpis">'
        +'<div class="k"><div class="l">Pensión al jubilarte ('+jubY+')</div><div class="v">'+eur(pensionJub)+'</div><div class="p">'+eur(pensionJub/12)+'/mes · igual a la nómina</div></div>'
        +'<div class="k"><div class="l">Gasto en jubilación</div><div class="v">'+eur(gastoBrutoJub)+'</div><div class="p">tu gasto de hoy con inflación</div></div>'
        +'<div class="k"><div class="l">Sobra cada año</div><div class="v">'+eur(pensionJub-gastoBrutoJub)+'</div><div class="p">antes de contar el dividendo</div></div>'
        +'<div class="k"><div class="l">Capital al jubilarte</div><div class="v">'+eur(capJub)+'</div><div class="p">queda intacto como colchón y herencia</div></div>'
        +'</div>'
        +'<div class="d2-hyp">⚠️ Todo depende de que la pensión sea como la nómina. Si fuera menor, baja «Nómina/mes» o su subida en la Hipótesis inicial y aquí volverá a salir la simulación con lo que falte.</div>';
    } else if(!(capJub>0)||!(gastoJub>0)){
      retiInner='<div class="empty">Necesito tu proyección de patrimonio a la jubilación y tu gasto anual para simular la retirada.</div>';
    } else {
      var _run=function(cap,g0,guard,collect){ var M=collect?2500:2000; var ok=0; var paths=collect?[]:null;
        for(var p=0;p<M;p++){ var bal=cap,g=g0; var row=collect?[bal]:null;
          for(var y=0;y<yrsRet;y++){ var r=mu+sigma*_mcNormal(); bal=bal*(1+r);
            if(guard&&bal>0){ var wr=g/bal, wr0=g0/cap; if(wr>wr0*1.2)g=g*0.9; else if(wr<wr0*0.8)g=g*1.1; }
            bal-=g; g=g*(1+infla); if(bal<0)bal=0; if(collect)row.push(bal); }
          if(bal>0)ok++; if(collect)paths.push(row); }
        return {ok:ok/M,paths:paths}; };
      var fija=_run(capJub,gastoJub,false,true);
      var guardR=_run(capJub,gastoJub,true,false);
      var tasaIni=gastoJub/capJub*100;
      var _okRate=function(rate){ var M=1200,ok=0; for(var p=0;p<M;p++){ var bal=capJub,g=capJub*rate; for(var y=0;y<yrsRet;y++){ var r=mu+sigma*_mcNormal(); bal=bal*(1+r); bal-=g; g=g*(1+infla); if(bal<0)bal=0; } if(bal>0)ok++; } return ok/M; };
      var lo=0.02,hi=0.10; for(var it=0;it<14;it++){ var mid=(lo+hi)/2; if(_okRate(mid)>=0.90)lo=mid; else hi=mid; } var safe=lo;
      var npt=yrsRet+1, p10=[],p50=[],p90=[];
      for(var y=0;y<npt;y++){ var col=fija.paths.map(function(pp){return pp[y];}).sort(function(a,b){return a-b;}); var q=function(f){return col[Math.floor(f*(col.length-1))];}; p10.push(q(0.10)); p50.push(q(0.50)); p90.push(q(0.90)); }
      var _eurK=function(v){ return Math.abs(v)>=1e6?(v/1e6).toFixed(1).replace('.',',')+'M':(Math.round(v/1000)+'k'); };
      var _svg=(function(){ var W=680,H=240,pl=46,pr=12,pt=12,pb=26; var pw=W-pl-pr,ph=H-pt-pb;
        var vmax=Math.max.apply(null,p90.concat([capJub])); if(!(vmax>0))vmax=capJub||1;
        var X=function(i){return pl+pw*(i/(npt-1));}, Y=function(v){return pt+ph*(1-v/vmax);};
        var line=function(a){return a.map(function(v,i){return (i?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1);}).join(' ');};
        var band=p90.map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1);}).join(' ')+' '+p10.map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1);}).reverse().join(' ');
        var grid=''; for(var k=0;k<=4;k++){ var vv=vmax*k/4, yy=Y(vv); grid+='<line x1="'+pl+'" y1="'+yy.toFixed(1)+'" x2="'+(W-pr)+'" y2="'+yy.toFixed(1)+'" stroke="#eef2f7"/><text x="'+(pl-5)+'" y="'+(yy+3).toFixed(1)+'" text-anchor="end" font-size="9" fill="#94a3b8">'+_eurK(vv)+'</text>'; }
        var xl='', step=(yrsRet>16?5:3); for(var e=edadJubReal;e<=edadFin;e+=step){ var i=e-edadJubReal; xl+='<text x="'+X(i).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="9" fill="#94a3b8">'+e+'</text>'; }
        return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto;display:block">'+grid+xl+'<polygon points="'+band+'" fill="#93c5fd" fill-opacity=".35"/><path d="'+line(p90)+'" fill="none" stroke="#93c5fd" stroke-width="1"/><path d="'+line(p10)+'" fill="none" stroke="#93c5fd" stroke-width="1"/><path d="'+line(p50)+'" fill="none" stroke="#1d4ed8" stroke-width="2"/><line x1="'+pl+'" y1="'+Y(0).toFixed(1)+'" x2="'+(W-pr)+'" y2="'+Y(0).toFixed(1)+'" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="4 3"/><text x="'+(W-pr)+'" y="'+(Y(0)-4).toFixed(1)+'" text-anchor="end" font-size="9" fill="#dc2626">ruina (0 €)</text></svg>';
      })();
      retiSum='éxito '+(fija.ok*100).toFixed(0)+'% fijo · '+(guardR.ok*100).toFixed(0)+'% guardrails';
      retiInner='<div class="d2-intro"><b class="h">📉 El riesgo de secuencia (lo que un «retorno medio» esconde)</b>Al vivir de la cartera, <b>el orden de los años importa muchísimo</b>: si te tocan <b>caídas al principio</b>, vendes con el mercado bajo y el capital se agota, <b>aunque la rentabilidad media a largo plazo sea buena</b>. Simulamos <b>miles de futuros posibles</b> (Monte Carlo) desde tu jubilación ('+edadJubReal+') hasta los '+edadFin+', y contamos en cuántos <b>no te quedas sin dinero</b>.</div>'
        +'<div class="d2-cmp">'
        +'<div class="d2-cc bad"><div class="l">Gasto fijo (rígido)</div><div class="v">'+(fija.ok*100).toFixed(0)+'%</div><div class="p">de éxito: sacas '+eur(gastoJub)+'/año pase lo que pase. Con una cartera muy en bolsa (volátil), una mala secuencia te puede hundir.</div></div>'
        +'<div class="d2-cc good"><div class="l">Con guardrails</div><div class="v">'+(guardR.ok*100).toFixed(0)+'%</div><div class="p">de éxito: si un año va mal, recortas el gasto ~10%; si va bien, lo subes. La flexibilidad lo cambia todo.</div></div>'
        +'</div>'
        +'<div class="d2-kpis">'
        +'<div class="k"><div class="l">Capital al jubilarte ('+jubY+')</div><div class="v">'+eur(capJub)+'</div><div class="p">lo que proyectas tener</div></div>'
        +'<div class="k"><div class="l">Sale del patrimonio</div><div class="v">'+eur(gastoJub)+'</div><div class="p">gasto '+eur(gastoBrutoJub)+' − pensión '+eur(pensionJub)+'</div></div>'
        +'<div class="k"><div class="l">Tasa de retirada inicial</div><div class="v">'+tasaIni.toFixed(1)+'%</div><div class="p">gasto ÷ capital</div></div>'
        +'<div class="k"><div class="l">Tasa segura (90% éxito)</div><div class="v">'+(safe*100).toFixed(1)+'%</div><div class="p">≈ '+eur(capJub*safe)+'/año fijo</div></div>'
        +'</div>'
        +'<div class="d2-ct">Cómo evoluciona tu patrimonio en la jubilación (gasto fijo)</div>'
        +'<div class="d2-cs">Línea azul = escenario mediano · banda = del 10% peor al 10% mejor · línea roja = ruina. Cuantos más caminos toquen el cero antes de los '+edadFin+', más frágil es el plan rígido.</div>'
        +_svg
        +'<div class="d2-gr"><b>🛡️ ¿Qué son los «guardrails» (barandillas de Guyton-Klinger)?</b> Una regla de gasto <b>flexible</b>: fijas una tasa de retirada y, cada año, si por una mala racha tu tasa efectiva se dispara (&gt;20% sobre la inicial) <b>recortas el gasto ~10%</b>; si por una buena racha baja mucho (&lt;20%), te <b>das un capricho</b> y lo subes. Con pequeños ajustes evitas quedarte sin dinero en los escenarios malos — por eso el éxito sube tanto. Requiere que puedas <b>apretarte el cinturón</b> algún año.</div>'
        +'<div class="d2-hyp">⚠️ <b>Hipótesis y cautelas</b>: retorno medio '+(mu*100).toFixed(0)+'%, volatilidad '+(sigma*100).toFixed(0)+'% ('+sigSrc+'), inflación '+(infla*100).toFixed(1)+'%, '+yrsRet+' años de retirada. Se aplica el rendimiento de mercado a todo el patrimonio (simplificación). Las tasas «seguras» clásicas (4–4,7%) vienen de estudios de EE. UU. con carteras 60/40; una cartera muy en bolsa es más volátil, por eso pide más flexibilidad o menos tasa. Orientativo, no es asesoramiento.</div>';
    }
  }catch(e){ retiInner='<div class="empty">No se pudo simular la retirada dinámica ('+(e&&e.message||e)+').</div>'; }
  var IB=function(key,ic,title,sum,inner){ var op=window._indepBlk[key]?' open':''; return '<div class="pos-blk'+op+'" data-indepblk="'+key+'"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">'+ic+' '+title+'</span><span class="bsum">'+sum+'</span></div><div class="pos-blk-b"><div class="ind-pad">'+inner+'</div></div></div>'; };
  el.innerHTML=IB('coast','🏖️','Coast FIRE — ¿cuándo puedo dejar de aportar?',anosColchon.toFixed(0)+' años de colchón',coastInner)
    +IB('retirada','📉','Retirada dinámica — ¿cuánto puedo gastar sin quedarme sin dinero?',retiSum,retiInner);
  if(!el._indepBound){ el._indepBound=true; el.addEventListener('click',function(e){ if(e.target.closest('input,select,button,a,[data-ficha]'))return; var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); var k=b.getAttribute('data-indepblk'); if(k){ window._indepBlk=window._indepBlk||{}; window._indepBlk[k]=b.classList.contains('open'); } } }); }
}
// === Cobertura de gastos por dividendos (independencia financiera / FIRE) ===
// Dividendo BRUTO (simYearTotal) vs GASTO REAL (movimientos últimos 12m). Proyecta dividendo con su
// crecimiento estimado (CAGR de la trayectoria del plan; fallback histórico; fallback 5%) y gasto con
// inflación (fireInflaPct(): proyeccion.fireInfla → raíz → inflacionNomina → 2,5%) hasta el cruce → año de independencia.
function coberturaDivGastos(){ if(typeof simYearTotal!=='function')return null; const nowY=new Date().getFullYear();
  const gp=(typeof gastoMensualPresu==='function')?gastoMensualPresu():null; let gastoReal;
  if(gp!=null&&gp>0){ gastoReal=gp*12; }
  else { const hoy=Date.now(), y1=hoy-365.25*86400000; gastoReal=0; (DB.movimientos||[]).forEach(m=>{ if((m.tipo||'')==='gasto'&&m.fecha){ const ms=Date.parse(m.fecha+'T00:00:00'); if(!isNaN(ms)&&ms>=y1&&ms<=hoy)gastoReal+=num(m.importe); } }); if(gastoReal<=0){ const porY={}; (DB.movimientos||[]).forEach(m=>{ if((m.tipo||'')==='gasto'&&m.fecha){ const y=+m.fecha.slice(0,4); if(y)porY[y]=(porY[y]||0)+num(m.importe); } }); const ys=Object.keys(porY).map(Number).sort((a,b)=>b-a); if(ys.length)gastoReal=porY[ys[0]]; } }
  const divNow=num(simYearTotal(nowY)); if(gastoReal<=0)return {gastoReal:0,divNow,cobertura:null};
  const cobertura=divNow>0?divNow/gastoReal:0;
  const horizon=Math.max(nowY,(typeof maxDataYear==='function'?maxDataYear():nowY)); let lastY=nowY,divLast=divNow;
  for(let Y=nowY;Y<=horizon;Y++){ const v=num(simYearTotal(Y)); if(v>0){lastY=Y;divLast=v;} }
  const cagr=(a,b,yrs)=>(a>0&&b>0&&yrs>0)?Math.pow(b/a,1/yrs)-1:null;
  let gDiv=cagr(divNow,divLast,lastY-nowY);
  if(gDiv==null){ let a=null,ay=null; for(let Y=nowY-6;Y<nowY;Y++){ const v=num(simYearTotal(Y)); if(v>0){a=v;ay=Y;break;} } gDiv=(a!=null&&divNow>0&&(nowY-ay)>0)?cagr(a,divNow,nowY-ay):0.05; }
  if(gDiv==null||!isFinite(gDiv))gDiv=0.05; gDiv=Math.max(-0.3,Math.min(gDiv,0.4));
  const infla=fireInflaPct();
  let anioIndep=null; const fullY=[],fullDiv=[],fullGasto=[];
  for(let Y=nowY;Y<=nowY+60;Y++){ let dv; if(Y<=lastY){ dv=num(simYearTotal(Y)); if(!(dv>0))dv=divLast*Math.pow(1+gDiv,Y-lastY); } else dv=divLast*Math.pow(1+gDiv,Y-lastY); const gs=gastoReal*Math.pow(1+infla,Y-nowY); fullY.push(Y);fullDiv.push(dv);fullGasto.push(gs); if(anioIndep==null&&dv>=gs)anioIndep=Y; }
  const chartEnd=anioIndep?Math.min(anioIndep+2,nowY+60):(nowY+15);
  const years=[],divSerie=[],gastoSerie=[]; for(let i=0;i<fullY.length;i++){ if(fullY[i]<=chartEnd){ years.push(fullY[i]);divSerie.push(fullDiv[i]);gastoSerie.push(fullGasto[i]); } }
  return {gastoReal,divNow,cobertura,gDiv,infla,anioIndep,horizon,lastY,years,divSerie,gastoSerie}; }

// === Riesgo y diversificación: volatilidad, drawdown, correlaciones (pesos actuales + precios diarios del repo) ===
function riesgoData(reRender){
  const pos=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001);
  if(!pos.length)return {empty:true};
  const tickers=[...new Set(pos.map(p=>(p.ticker||'').toUpperCase()))];
  const need=[...new Set([...tickers,'IBEX'])]; const falta=need.filter(t=>_precioCache[t]===undefined);
  if(falta.length){ if(typeof cargarPreciosCartera==='function')cargarPreciosCartera().then(()=>{ if(typeof reRender==='function')reRender(); }); return {loading:true}; }
  /* [26-ago-2026] Antes, lo que no tenía histórico se caía de `usable` y AQUÍ SE ACABABA LA HISTORIA:
     los pesos se renormalizaban al 100 % entre las supervivientes y el panel entero —volatilidad,
     drawdown, beta, correlaciones, Nº efectivo, concentración, sector— describía una cartera que no
     era la del usuario, sin decirlo. Y la que se cae es justo la que menos se conoce (recién salida a
     bolsa, ilíquida): la que más riesgo aporta era la única invisible en la pestaña de riesgo.
     Ahora se sigue calculando con lo que hay, pero se DEVUELVE quién falta, por qué y cuánto pesa. */
  const _valAll={}; let _totAll=0;
  pos.forEach(p=>{ const t=(p.ticker||'').toUpperCase(); const v=p.acciones*num(p.precioActual); _valAll[t]=(_valAll[t]||0)+v; _totAll+=v; });
  const _omit=((DB.config&&DB.config.riesgoOmitir)||'').toUpperCase();
  const _conSerie=tickers.filter(t=>{ const pj=_precioCache[t]; return pj&&pj.data&&pj.data.length>30; });
  const usable=_conSerie.filter(t=>t!==_omit);
  const excl=tickers.filter(t=>usable.indexOf(t)<0).map(t=>{
    const pj=_precioCache[t]; const n=(pj&&pj.data&&pj.data.length)||0;
    return {t:t, n:n, w:_totAll>0?((_valAll[t]||0)/_totAll):0,
      motivo:(t===_omit&&_conSerie.indexOf(t)>=0)?'apartada por ti para alargar la ventana'
             :(n?('histórico corto: '+n+' sesión'+(n===1?'':'es')):'sin histórico en el repo')};
  });
  if(usable.length<1)return {noData:true, excl:excl, nPos:tickers.length};
  const maps={}; usable.forEach(t=>{ const m={}; _precioCache[t].data.forEach(r=>{ m[r[0]]=num(r[1]); }); maps[t]=m; });
  const ibexData=_precioCache['IBEX']&&_precioCache['IBEX'].data; const ibexMap={}; if(ibexData)ibexData.forEach(r=>ibexMap[r[0]]=num(r[1]));
  const N=520;
  /* La ventana es la INTERSECCIÓN de fechas: una serie corta no se excluye, pero recorta el periodo
     de TODAS. Se identifica cuál manda (la de arranque más tardío) y cuánto se ganaría sin ella, para
     poder decirlo y ofrecer el cambio en vez de encoger el análisis en silencio. */
  const _inter=list=>{ if(!list.length)return []; let d=Object.keys(maps[list[0]]); list.slice(1).forEach(t=>{ const mm=maps[t]; d=d.filter(x=>mm[x]!=null); }); d.sort(); return d; };
  let dates=_inter(usable);
  let ventana=null;
  if(dates.length<N && usable.length>1){
    const first={}; usable.forEach(t=>{ const k=Object.keys(maps[t]); k.sort(); first[t]=k[0]||''; });
    const culpable=usable.slice().sort((a,b)=>(first[b]||'').localeCompare(first[a]||''))[0];
    const sinEl=_inter(usable.filter(t=>t!==culpable));
    const nSin=Math.min(N, sinEl.length);
    if(nSin>dates.length+20) ventana={corto:culpable, desdeCorto:first[culpable], nSin:nSin};
  }
  if(dates.length>N)dates=dates.slice(dates.length-N);
  if(dates.length<20)return {noData:true, excl:excl, nPos:tickers.length};
  let totV=0; const valById={}; pos.forEach(p=>{ const t=(p.ticker||'').toUpperCase(); if(usable.includes(t)){ const v=p.acciones*num(p.precioActual); valById[t]=(valById[t]||0)+v; totV+=v; } });
  const W={}; usable.forEach(t=>W[t]=totV>0?(valById[t]||0)/totV:0);
  const ret={}; usable.forEach(t=>{ const arr=[]; for(let i=1;i<dates.length;i++){ const p0=maps[t][dates[i-1]],p1=maps[t][dates[i]]; arr.push(p0>0?(p1/p0-1):0); } ret[t]=arr; });
  const n=dates.length-1;
  const portRet=[]; for(let i=0;i<n;i++){ let r=0; usable.forEach(t=>{ r+=W[t]*ret[t][i]; }); portRet.push(r); }
  let ibexRet=null; if(ibexData&&dates.every(d=>ibexMap[d]!=null)){ ibexRet=[]; for(let i=1;i<dates.length;i++){ const p0=ibexMap[dates[i-1]],p1=ibexMap[dates[i]]; ibexRet.push(p0>0?(p1/p0-1):0); } }

  const mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1);
  const std=a=>{ if(a.length<2)return 0; const m=mean(a); return Math.sqrt(a.reduce((s,x)=>s+(x-m)*(x-m),0)/(a.length-1)); };
  const corr=(a,b)=>{ if(a.length<2)return 0; const ma=mean(a),mb=mean(b); let nu=0,da=0,db=0; for(let i=0;i<a.length;i++){ nu+=(a[i]-ma)*(b[i]-mb); da+=(a[i]-ma)*(a[i]-ma); db+=(b[i]-mb)*(b[i]-mb); } return (da&&db)?nu/Math.sqrt(da*db):0; };
  const ANN=Math.sqrt(252);
  const volPort=std(portRet)*ANN; const volById={}; usable.forEach(t=>volById[t]=std(ret[t])*ANN);
  let idx=100,peak=100,ddMax=0; for(let i=0;i<n;i++){ idx*=(1+portRet[i]); if(idx>peak)peak=idx; const dd=idx/peak-1; if(dd<ddMax)ddMax=dd; }
  const retPort=idx/100-1;
  /* [27-ago-2026] Las mismas tres medidas SOBRE EL ÍNDICE. Una volatilidad del 13 % no dice nada sola:
     lo que la convierte en un juicio es tenerla al lado de la del mercado. La serie del IBEX ya se
     descarga aquí para la beta, así que esto no añade ni una petición de red. */
  let volIbex=null, ddIbex=null, retIbex=null;
  if(ibexRet&&ibexRet.length){
    volIbex=std(ibexRet)*ANN;
    let ix=100,pk=100,dd0=0;
    for(let i=0;i<ibexRet.length;i++){ ix*=(1+ibexRet[i]); if(ix>pk)pk=ix; const dd=ix/pk-1; if(dd<dd0)dd0=dd; }
    ddIbex=dd0; retIbex=ix/100-1;
  }
  let beta=null,corrIbex=null; if(ibexRet){ corrIbex=corr(portRet,ibexRet); const mI=mean(ibexRet),mP=mean(portRet); let cov=0; for(let i=0;i<n;i++)cov+=(portRet[i]-mP)*(ibexRet[i]-mI); cov/=(n-1); const vI=std(ibexRet); beta=(vI>0)?cov/(vI*vI):null; }
  const corrM={}; usable.forEach(a=>{ corrM[a]={}; usable.forEach(b=>{ corrM[a][b]=(a===b)?1:corr(ret[a],ret[b]); }); });
  let cs=0,cc=0; for(let i=0;i<usable.length;i++)for(let j=i+1;j<usable.length;j++){ cs+=corrM[usable[i]][usable[j]]; cc++; } const avgCorr=cc?cs/cc:null;
  let hhi=0; usable.forEach(t=>hhi+=W[t]*W[t]); const effN=hhi>0?1/hhi:0; const topT=usable.slice().sort((a,b)=>W[b]-W[a])[0]; const topW=topT?W[topT]:0;
  const secW={}; usable.forEach(t=>{ const s=(typeof SECTOR!=='undefined'&&SECTOR[t])||'Sin sector'; secW[s]=(secW[s]||0)+W[t]; });
  return {ok:true,tickers:usable,W,volPort,volById,ddMax,beta,corrIbex,corrM,avgCorr,effN,topT,topW,secW,nDays:dates.length,desde:dates[0],hasta:dates[dates.length-1],
          retPort:retPort, volIbex:volIbex, ddIbex:ddIbex, retIbex:retIbex,
          excl:excl, nPos:tickers.length, exclW:excl.reduce((s2,e)=>s2+e.w,0), ventana:ventana, omitido:_omit||''};
}
// === C4 · Exposición a factores de estilo vs IBEX (desde fundamentales.json) ===
function _factorExpo(reRender){
  var fund=(typeof _radFundCache!=='undefined')?_radFundCache:undefined;
  if(fund===null||fund===undefined){ if(typeof _radCargarFund==='function')_radCargarFund().then(function(){ if(typeof reRender==='function')reRender(); }); return {loading:true}; }
  var emp=(fund&&fund.empresas)||[]; if(!emp.length)return {noData:true};
  var n0=function(v){ v=num(v); return isFinite(v)?v:null; };
  var byT={}; emp.forEach(function(e){ var t=(e.ticker||e.symbol||'').toUpperCase().replace('.MC',''); if(t&&!byT[t])byT[t]=e; });
  var uni=Object.keys(byT).map(function(t){ var e=byT[t]; var per=n0(e.per),pbv=n0(e.pbv),eveb=n0(e.evEbitda),mc=n0(e.marketCap),beta=n0(e.beta);
    return {t:t, ey:(per>0?1/per:null), by:(pbv>0?1/pbv:null), evy:(eveb>0?1/eveb:null), roe:n0(e.roe), mn:n0(e.margenNeto), dne:n0(e.dnEbitda), cbpa:n0(e.crecBpa), lmc:(mc>0?Math.log(mc):null), nbeta:(beta!=null?-beta:null), rpd:n0(e.rpd), mc:mc }; });
  function zmap(f){ var vals=uni.map(function(x){return x[f];}).filter(function(v){return v!=null&&isFinite(v);}); var n=vals.length; if(n<3)return null; var m=vals.reduce(function(a,b){return a+b;},0)/n; var sd=Math.sqrt(vals.reduce(function(a,b){return a+(b-m)*(b-m);},0)/n)||1; var z={}; uni.forEach(function(x){ z[x.t]=(x[f]!=null&&isFinite(x[f]))?(x[f]-m)/sd:null; }); return z; }
  var Z={}; ['ey','by','evy','roe','mn','dne','cbpa','lmc','nbeta','rpd'].forEach(function(f){ Z[f]=zmap(f); });
  var avg=function(t,keys,signs){ var s=0,c=0; keys.forEach(function(k,i){ var zz=Z[k]&&Z[k][t]; if(zz!=null&&isFinite(zz)){ s+=(signs&&signs[i]===-1?-zz:zz); c++; } }); return c?s/c:null; };
  var fZ={}; uni.forEach(function(x){ var t=x.t; fZ[t]={ value:avg(t,['ey','by','evy']), quality:avg(t,['roe','mn','dne','cbpa'],[1,1,-1,1]), size:(Z.lmc&&Z.lmc[t]!=null?Z.lmc[t]:null), lowvol:(Z.nbeta&&Z.nbeta[t]!=null?Z.nbeta[t]:null), yield:(Z.rpd&&Z.rpd[t]!=null?Z.rpd[t]:null) }; });
  var pos=(typeof invPositions==='function'?invPositions():[]).filter(function(p){return p.acciones>0.0001;});
  var pw={},tv=0; pos.forEach(function(p){ var t=(p.ticker||'').toUpperCase(); var v=p.acciones*num(p.precioActual); pw[t]=(pw[t]||0)+v; tv+=v; });
  var ibx=uni.filter(function(x){return x.mc>0;}).sort(function(a,b){return b.mc-a.mc;}).slice(0,35); var ibxTot=ibx.reduce(function(s,x){return s+x.mc;},0)||1;
  var iw={}; ibx.forEach(function(x){ iw[x.t]=x.mc/ibxTot; });
  var wscore=function(W,f){ var s=0,w=0; Object.keys(W).forEach(function(t){ var z=fZ[t]&&fZ[t][f]; if(z!=null&&isFinite(z)){ s+=W[t]*z; w+=W[t]; } }); return w>0?s/w:null; };
  var FACS=['value','quality','size','lowvol','yield'];
  var tilts=FACS.map(function(f){ var p=wscore(pw,f),i=wscore(iw,f); return {f:f,p:p,i:i,tilt:(p!=null&&i!=null)?(p-i):null}; });
  var wraw=function(W,field){ var s=0,w=0; Object.keys(W).forEach(function(t){ var e=byT[t]; var v=e?n0(e[field]):null; if(v!=null){ s+=W[t]*v; w+=W[t]; } }); return w>0?s/w:null; };
  var medMc=function(W){ var arr=Object.keys(W).map(function(t){return byT[t]?n0(byT[t].marketCap):null;}).filter(function(v){return v!=null;}).sort(function(a,b){return a-b;}); return arr.length?arr[Math.floor(arr.length/2)]:null; };
  var covered=Object.keys(pw).filter(function(t){return byT[t];});
  return {ok:true, tilts:tilts, wraw:wraw, medMc:medMc, pw:pw, iw:iw, covered:covered.length, nPos:Object.keys(pw).length, actualizado:(fund&&fund.actualizado)||''};
}
function _factorBlockHTML(FX){
  if(!FX||FX.loading)return '<div class="rz-note">Cargando <code>fundamentales.json</code>… (necesita conexión)</div>';
  if(FX.noData)return '<div class="rz-note">No hay <code>fundamentales.json</code> en el repo, o está vacío. Ejecuta «Actualizar fundamentales» y súbelo.</div>';
  if(!FX.covered)return '<div class="rz-note">Ninguna de tus posiciones está en <code>fundamentales.json</code> todavía.</div>';
  var sig=function(x){ return (x>=0?'+':'')+x.toFixed(1).replace('.',',')+'σ'; };
  var fuerza=function(a){ a=Math.abs(a); return a>=1?'sesgo fuerte':(a>=0.5?'sesgo moderado':'casi como el IBEX'); };
  var eur=function(v){ if(v==null)return '—'; if(v>=1e9)return (v/1e9).toFixed(1).replace('.',',')+' B€'; return Math.round(v/1e6).toLocaleString('es-ES')+' M€'; };
  var pct=function(v,d){ return v==null?'—':v.toFixed(d==null?1:d).replace('.',',')+'%'; };
  var num1=function(v){ return v==null?'—':v.toFixed(1).replace('.',','); };
  var META={
    value:{ic:'💰',nm:'Valor (barato/caro)',mide:'Cómo de barata está tu cartera: cuánto pagas por cada euro de beneficio o de patrimonio (PER, P/B, EV/EBITDA).',
      up:'Tus empresas están <b>más baratas</b> que la media: mejor margen de seguridad, aunque suelen ser negocios más maduros.', dn:'Tus empresas están <b>más caras</b> que la media: pagas por crecimiento/calidad esperada.',
      raw:function(FX){ return 'PER '+num1(FX.wraw(FX.pw,'per'))+' · P/B '+num1(FX.wraw(FX.pw,'pbv')); }, rawI:function(FX){ return 'PER '+num1(FX.wraw(FX.iw,'per'))+' · P/B '+num1(FX.wraw(FX.iw,'pbv')); }},
    quality:{ic:'⭐',nm:'Calidad',mide:'Cómo de buenos son los negocios: rentabilidad (ROE), margen y poca deuda.',
      up:'Negocios <b>mejores</b> que la media (más rentables y menos endeudados): aporta solidez.', dn:'Calidad <b>por debajo</b> de la media: vigila deuda y rentabilidad.',
      raw:function(FX){ return 'ROE '+pct(FX.wraw(FX.pw,'roe'))+' · margen '+pct(FX.wraw(FX.pw,'margenNeto')); }, rawI:function(FX){ return 'ROE '+pct(FX.wraw(FX.iw,'roe')); }},
    size:{ic:'🏛️',nm:'Tamaño',mide:'El tamaño de tus empresas (capitalización). Grandes = consolidadas; pequeñas = más crecimiento y riesgo.',
      up:'Sesgo a <b>empresas grandes</b> y consolidadas: más estables y líquidas, pero crecen menos.', dn:'Sesgo a <b>empresas pequeñas/medianas</b>: más margen de crecimiento y más riesgo.',
      raw:function(FX){ return 'mediana '+eur(FX.medMc(FX.pw)); }, rawI:function(FX){ return 'mediana '+eur(FX.medMc(FX.iw)); }},
    lowvol:{ic:'🛡️',nm:'Baja volatilidad',mide:'Cuánto se mueve tu cartera (vía beta). Baja = sube y baja con más suavidad que el mercado.',
      up:'Tu cartera se mueve <b>menos</b> que el mercado: tranquila en las caídas, pero se queda atrás en las subidas fuertes.', dn:'Tu cartera se mueve <b>más</b> que el mercado: más nervios en ambas direcciones.',
      raw:function(FX){ return 'beta '+num1(FX.wraw(FX.pw,'beta')); }, rawI:function(FX){ return 'beta '+num1(FX.wraw(FX.iw,'beta')); }},
    yield:{ic:'💶',nm:'Dividendo (yield)',mide:'Cuánto dividendo reparte tu cartera respecto a su precio (RPD).',
      up:'Cobras <b>más dividendo</b> que el mercado — tu estrategia. A cambio, suelen crecer menos y sufren más cuando suben los tipos.', dn:'Cobras <b>menos dividendo</b> que el mercado.',
      raw:function(FX){ return 'RPD '+pct(FX.wraw(FX.pw,'rpd')); }, rawI:function(FX){ return 'RPD '+pct(FX.wraw(FX.iw,'rpd')); }}
  };
  var MAX=2;
  var cards=FX.tilts.map(function(o){ var m=META[o.f]; if(!m)return ''; if(o.tilt==null)return '<div class="fx-c"><div class="fx-h"><span class="ic">'+m.ic+'</span><b class="nm">'+m.nm+'</b><span class="tilt">—</span></div><div class="fx-mide"><b>Qué mide:</b> '+m.mide+'</div><div class="fx-raw muted">Sin datos suficientes en fundamentales.</div></div>';
    var pos=o.tilt>=0; var w=(Math.min(Math.abs(o.tilt),MAX)/MAX*50).toFixed(1);
    return '<div class="fx-c"><div class="fx-h"><span class="ic">'+m.ic+'</span><b class="nm">'+m.nm+'</b><span class="tilt '+(pos?'pos':'neg')+'">'+sig(o.tilt)+'</span></div>'
      +'<div class="fx-sub">'+(pos?'▲ más que el IBEX':'▼ menos que el IBEX')+' · <span class="muted">'+fuerza(o.tilt)+'</span></div>'
      +'<div class="fx-track"><div class="fx-zero"></div>'+(pos?'<div class="fx-fill pos" style="left:50%;width:'+w+'%"></div>':'<div class="fx-fill neg" style="right:50%;width:'+w+'%"></div>')+'</div>'
      +'<div class="fx-mide"><b>Qué mide:</b> '+m.mide+'</div>'
      +'<div class="fx-int"><b>Lo tuyo:</b> '+(pos?m.up:m.dn)+'</div>'
      +'<div class="fx-raw">Tu cartera: <b>'+m.raw(FX)+'</b> · IBEX: '+m.rawI(FX)+'</div></div>';
  }).join('');
  var tget=function(f){ var o=FX.tilts.find(function(x){return x.f===f;}); return o?o.tilt:null; };
  var doble=(tget('value')>0&&tget('lowvol')>0&&tget('yield')>0);
  var whatfor='<div class="fx-whatfor"><b class="h">🧭 ¿Qué es esto y para qué sirve?</b>'
    +'Tu cartera tiene "estilos" o <b>sesgos</b> aunque no los hayas elegido a propósito (p. ej. muchas eléctricas = mucho dividendo y poca volatilidad, sin quererlo). Esta vista pone <b>número</b> a esos sesgos y los compara con el mercado (el IBEX), para responder a dos preguntas:'
    +'<br>• <b>¿Mi cartera hace lo que yo creo?</b> (confirma tu estrategia con datos).'
    +'<br>• <b>¿Estoy doblando la misma apuesta sin darme cuenta?</b> Varios sesgos que apuntan a lo mismo amplifican el riesgo en las malas rachas.'
    +'<br><span class="muted">No hay un perfil "correcto": es una radiografía para conocerte, no una recomendación de compra o venta.</span></div>';
  var howread='<div class="fx-howread"><div class="box"><b>Cómo leer el número (σ).</b> Cada sesgo se mide en "desviaciones típicas" respecto al IBEX. En cristiano: <b>0σ</b> = igual que el mercado · <b>±0,5σ</b> = un poco por encima/debajo · <b>±1σ</b> = sesgo claro · <b>±2σ</b> = extremo. El <b>signo</b> dice el lado; el <b>tamaño</b>, la fuerza.'
    +'<div class="fx-scale"><div class="seg l2"></div><div class="seg l1"></div><div class="seg z"></div><div class="seg r1"></div><div class="seg r2"></div></div><div class="fx-scale-lbl"><span>−2σ menos</span><span>IBEX</span><span>+2σ más</span></div></div>'
    +'<div class="box"><b>Las barras.</b> La línea gris central es el IBEX. Barra a la <b style="color:#0d9488">derecha (verde)</b> = tienes <b>más</b> de ese factor que el índice; a la <b style="color:#d97706">izquierda (ámbar)</b> = <b>menos</b>. Debajo de cada una te explico qué significa <b>tu</b> resultado.</div></div>';
  var warn=doble
    ? '<div class="fx-warn"><b>⚠️ La trampa a vigilar: la doble apuesta.</b> Tienes altos a la vez <b>Valor</b>, <b>Baja volatilidad</b> y <b>Dividendo</b>, que tienden a ser <b>la misma familia</b> de empresas (utilities, defensivas). No es diversificar tres cosas: es <b>triplicar la misma apuesta</b>. Funciona en mercados tranquilos, pero si a esa familia le toca sufrir (p. ej. subidas fuertes de tipos), caen varias a la vez. Mira el <b>conjunto</b> y crúzalo con las correlaciones y los Escenarios.</div>'
    : '<div class="fx-warn" style="background:#f0f6ff;border-color:#cfe0fb;color:#334155"><b>💡 Interpreta el conjunto.</b> Algunos factores solapan (yield, baja volatilidad y value suelen ir juntos). Mira el perfil completo y crúzalo con las correlaciones y los Escenarios, no cada factor por separado.</div>';
  var cov=(FX.covered<FX.nPos)?('<div class="muted" style="font-size:11px;margin-top:8px">Calculado con '+FX.covered+' de tus '+FX.nPos+' posiciones (el resto no está en fundamentales.json). IBEX aprox. = 35 mayores por capitalización.</div>'):('<div class="muted" style="font-size:11px;margin-top:8px">IBEX aprox. = 35 mayores por capitalización'+(FX.actualizado?(' · fundamentales '+FX.actualizado):'')+'.</div>');
  return whatfor+howread+'<div class="fx-grid">'+cards+'</div>'+warn+cov;
}
/* Aviso de cobertura del panel de Riesgo — mismo papel que la nota «Calculado con X de tus Y
   posiciones» que ya lleva la tarjeta de factores unas líneas más abajo. Dos cosas que antes se
   callaban: qué posiciones no entran en el cálculo (y cuánto pesan) y por qué la ventana es corta. */
/* [27-ago-2026] Compara una medida de la cartera con la misma medida del IBEX. Devuelve la frase que
   va bajo el número: sin referencia, un porcentaje de volatilidad o de drawdown no es interpretable.
   `mayorEsMejor` invierte el juicio (en drawdown y rentabilidad, más alto es mejor). */
/* [27-ago-2026] EXPOSICIÓN POR FACTOR — sensibilidad × peso real del dinero.
   `sensibilidad.json` (que el propio informe semanal genera a partir de los drivers de cada ficha) da,
   por empresa, una sensibilidad con signo de −2 a +2 a once factores. Cruzarla con los pesos de la
   cartera contesta una pregunta que hasta ahora no estaba en ninguna pantalla: a qué está expuesto el
   dinero, en qué dirección y cuánto. Descubrió dos cosas en la cartera de Carlos: LatAm es su mayor
   apuesta (40 % del dinero, las cuatro empresas en el mismo sentido, nada que compense) y en tipos está
   casi cubierto (28,5 % a favor contra 48,1 % en contra), así que una subida del BCE le afecta menos de
   lo que sugiere el titular.
   Lee la MISMA variable que Escenarios (SENS_FICHA), así que no añade puente ni petición de red. */
/* [27-ago-2026 · fix] `sensibilidad.json` lo carga también 17-escenarios.js, pero ese fichero está
   ENVUELTO EN UN IIFE —(function(){…})() en las líneas 11 y 390—, así que su SENS_FICHA es privada y
   desde aquí `typeof SENS_FICHA` da 'undefined' SIEMPRE. El bloque caía a «falta el fichero» aunque el
   fichero estuviera publicado. Riesgo carga su propia copia con el patrón de puente de la app
   (memoizado, `cache:'no-store'`, fallo silencioso a vacío y repintado cuando llega). Dos fetch del
   mismo JSON son más baratos que un acoplamiento entre módulos que no se ve venir. */
let _rzSens=null, _rzSensEl='';
function _rzSensCargar(){
  if(_rzSens) return Promise.resolve(_rzSens);
  return fetch('sensibilidad.json',{cache:'no-store'})
    .then(function(r){ return r.ok?r.json():null; })
    .then(function(j){ _rzSens=(j&&j.matriz)?j.matriz:{}; _rzSensEl=(j&&j.generadoEl)||''; return _rzSens; })
    .catch(function(){ _rzSens={}; return _rzSens; });
}
const RZ_FACT={BOLSA:'Bolsa / IBEX', TIPOS:'Tipos BCE', CRED:'Prima de riesgo', PIB:'PIB España',
  CONSD:'Consumo discrecional', CONSB:'Consumo defensivo', LATAM:'Divisas LatAm', EUR:'EUR/USD',
  BRENT:'Brent', GAS:'Gas TTF', REG:'Regulación energética'};
function _rzExpoData(){
  const pos=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001);
  if(!pos.length)return null;
  if(_rzSens===null)return {cargando:true};
  const M=_rzSens;
  if(!Object.keys(M).length)return {sinPuente:true};
  const val={}; let tot=0;
  pos.forEach(p=>{ const t=(p.ticker||'').toUpperCase(); const v=p.acciones*num(p.precioActual); val[t]=(val[t]||0)+v; tot+=v; });
  if(!(tot>0))return null;
  const filas=[]; let cubierto=0;
  Object.keys(val).forEach(t=>{ if(M[t])cubierto+=val[t]; });
  Object.keys(RZ_FACT).forEach(f=>{
    let net=0, pro=0, con=0; const tksP=[], tksC=[];
    Object.keys(val).forEach(t=>{
      const sv=(M[t]||{})[f]; if(sv==null)return;
      const w=val[t]/tot; net+=w*sv;
      if(sv>0){ pro+=w; tksP.push(t); } else if(sv<0){ con+=w; tksC.push(t); }
    });
    if(tksP.length||tksC.length) filas.push({f:f, lab:RZ_FACT[f], net:net, pro:pro, con:con, tksP:tksP, tksC:tksC});
  });
  filas.sort((a,b)=>Math.abs(b.net)-Math.abs(a.net));
  return {filas:filas, cubierto:cubierto/tot, nPos:pos.length, nCub:Object.keys(val).filter(t=>M[t]).length};
}
function _rzExpoCnt(){ const E=_rzExpoData(); if(!E||E.sinPuente)return 'sin datos'; if(E.cargando)return '…'; return E.filas.length+' factores'; }
function _rzExpoHTML(){
  const E=_rzExpoData();
  if(!E)return '';
  if(E.cargando)return '<div class="rz-note">Cargando <code>sensibilidad.json</code>…</div>';
  if(E.sinPuente)return '<div class="rz-note">Falta <code>sensibilidad.json</code> en el repo: es el fichero que el informe semanal genera con los drivers de cada ficha. Sin él este bloque no puede calcularse.</div>';
  const pc=x=>(x*100).toFixed(1)+'%';
  const barra=r=>{
    /* Escala: la longitud es el PESO del dinero, centrada. Verde a la derecha (gana si el factor sube),
       rojo a la izquierda. Así se ve de un vistazo si un factor tiene contrapeso o es una apuesta neta. */
    return '<span class="rz-xbar">'+
      (r.con>0?'<i class="con" style="width:'+(r.con*50).toFixed(1)+'%"></i>':'')+
      (r.pro>0?'<i class="pro" style="width:'+(r.pro*50).toFixed(1)+'%"></i>':'')+
      '<span class="mid"></span></span>';
  };
  const filas=E.filas.map(r=>'<div class="rz-xr"><span class="nm">'+r.lab+'</span>'+barra(r)+
      '<span class="tk">'+(r.tksP.join(' ')||'')+(r.tksP.length&&r.tksC.length?' · ':'')+
      (r.tksC.length?'<span class="neg">'+r.tksC.join(' ')+'</span>':'')+'</span></div>').join('');
  /* Titular: el factor con mayor exposición neta sin contrapeso, que es el que más conviene mirar. */
  const solo=E.filas.filter(r=>r.pro>0.15&&r.con<0.02)[0];
  const cubre=E.filas.filter(r=>r.pro>0.05&&r.con>0.05).sort((a,b)=>Math.abs(a.net)-Math.abs(b.net))[0];
  let nota='';
  if(solo)nota+='<b>'+solo.lab+'</b> es tu apuesta más unidireccional: '+pc(solo.pro)+' del dinero en el mismo sentido y nada que compense ('+solo.tksP.join(', ')+'). ';
  if(cubre)nota+='En <b>'+cubre.lab+'</b>, en cambio, estás casi cubierto: '+pc(cubre.pro)+' gana si sube y '+pc(cubre.con)+' pierde, así que un movimiento te afecta menos de lo que parece.';
  return (nota?'<div class="rz-note">'+nota+'</div>':'')
    +'<div class="rz-xwrap">'+filas+'</div>'
    +'<div class="rz-xleg"><span><i class="pro"></i>gana si el factor sube</span><span><i class="con"></i>pierde si sube</span><span>la longitud es el peso de tu dinero</span></div>'
    +(E.nCub<E.nPos?('<div class="rz-note" style="margin-top:8px">Calculado con '+E.nCub+' de tus '+E.nPos+' posiciones ('+pc(E.cubierto)+' del valor): el resto no tiene ficha de sensibilidad todavía.</div>'):'')
    +(_rzSensEl?('<div class="rz-note" style="margin-top:8px">Sensibilidades del informe del <b>'+ddmmyyyy(_rzSensEl)+'</b>.</div>'):'');
}
function _rzVs(mio, idx, labBien, labMal, uni, mayorEsMejor){
  if(idx==null||!isFinite(idx)) return 'sin referencia del IBEX';
  const dif=(mio-idx)*100;
  const bien=mayorEsMejor?(dif>0):(dif<0);
  const cls=Math.abs(dif)<0.5?'':(bien?'pos':'neg');
  const txt=Math.abs(dif).toFixed(1)+' '+uni+' '+(bien?labBien:labMal);
  return 'IBEX <b>'+(idx*100).toFixed(1)+'%</b> · <span class="'+cls+'">'+(Math.abs(dif)<0.5?'igual que el mercado':txt)+'</span>';
}
function _rzCobertura(R){
  let h='';
  const ex=(R.excl||[]).filter(e=>e.motivo.indexOf('apartada')<0);
  const om=(R.excl||[]).filter(e=>e.motivo.indexOf('apartada')>=0);
  if(ex.length){
    h+='<div class="rz-cov" style="background:#fffbeb;border:1px solid #fde68a;border-radius:9px;padding:8px 11px;font-size:11.5px;color:#92400e;line-height:1.6;margin-bottom:10px">'
      +'⚠️ Calculado con <b>'+R.tickers.length+' de tus '+R.nPos+' posiciones</b>. Fuera: '
      +ex.map(e=>'<b>'+e.t+'</b> ('+e.motivo+')').join(', ')
      +' — <b>'+(R.exclW*100).toFixed(1)+'%</b> de la cartera. Los pesos de abajo están repartidos solo entre las '+R.tickers.length+' analizadas.</div>';
  }
  if(om.length){
    h+='<div class="rz-cov" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:9px;padding:8px 11px;font-size:11.5px;color:#1e40af;line-height:1.6;margin-bottom:10px">'
      +'Apartaste '+om.map(e=>'<b>'+e.t+'</b> ('+(e.w*100).toFixed(1)+'% de la cartera)').join(', ')+' para alargar la ventana a '+R.nDays+' sesiones — sus pesos no entran en el cálculo. '
      +'<a href="#" data-rzomit="" style="font-weight:700;color:#1d4ed8">Volver a incluirla</a></div>';
  }
  if(R.ventana){
    h+='<div class="rz-cov" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:8px 11px;font-size:11.5px;color:#475569;line-height:1.6;margin-bottom:10px">'
      +'📏 La ventana se queda en <b>'+R.nDays+' sesiones</b> porque <b>'+R.ventana.corto+'</b> solo cotiza desde el '+ddmmyyyy(R.ventana.desdeCorto)+', '
      +'y el periodo es el común a todas. Sin ella serían <b>'+R.ventana.nSin+'</b> — un tramo más largo incluye caídas que esta ventana no ve. '
      +'<a href="#" data-rzomit="'+R.ventana.corto+'" style="font-weight:700;color:#1d4ed8">Calcular sin '+R.ventana.corto+'</a></div>';
  }
  return h;
}
function renderRiesgo(){ const el=$('#riesgoBody'); if(!el)return; const kp=$('#riesgoKpis'); const R=riesgoData(renderRiesgo);
  var _rsec0=document.getElementById('view-riesgo');
  if(_rsec0 && !renderRiesgo._bound){ renderRiesgo._bound=true; _rsec0.addEventListener('click',function(e){ if(e.target.closest('[data-ficha]'))return;
    var om=e.target.closest('[data-rzomit]');
    if(om){ e.preventDefault(); DB.config=DB.config||{}; DB.config.riesgoOmitir=om.getAttribute('data-rzomit')||'';
            if(typeof saveNow==='function')saveNow(); renderRiesgo(); return; }
    var pf=e.target.closest('.pd-h'); if(pf){ var fold=pf.closest('.plan-fold'); if(fold)fold.classList.toggle('open'); return; }
    var h=e.target.closest('.rz-blk-h'); if(h){ var k=h.parentElement.getAttribute('data-rzblk'); window._riesgoOpen[k]=!window._riesgoOpen[k]; h.parentElement.classList.toggle('open'); } }); }
  if(!R||R.empty){ el.innerHTML='<div class="empty">Sin posiciones abiertas.</div>'; if(kp)kp.innerHTML=''; return; }
  if(R.loading){ el.innerHTML='<div class="muted" style="font-size:12px">Cargando cotizaciones del repo… (necesita conexión)</div>'; if(kp)kp.innerHTML=''; return; }
  if(R.noData){ el.innerHTML='<div class="empty">No hay suficiente histórico de precios en el repo para calcular el riesgo. Ejecuta la actualización de cotizaciones.</div>'; if(kp)kp.innerHTML=''; return; }
  window._riesgoOpen=window._riesgoOpen||{pos:false,sec:false,ingreso:false,corr:false,factores:false,expo:false};
  if(_rzSens===null&&!renderRiesgo._sensPedido){ renderRiesgo._sensPedido=true; _rzSensCargar().then(function(){ renderRiesgo(); }); }
  const FX=_factorExpo(renderRiesgo);
  const pv=x=>x==null?'—':(x*100).toFixed(1)+'%';
  const corrCol=v=>v>=0.6?'#dc2626':v>=0.4?'#d97706':'#16a34a';
  const corrBg=v=>{ if(v==null)return '#fff'; const x=Math.max(-1,Math.min(1,v)); if(x>=0){const c=Math.round(255-x*105);return 'rgb(255,'+c+','+c+')';} const c2=Math.round(255+x*105); return 'rgb('+c2+',255,'+c2+')'; };
  const avgCorrOf=t=>{ let s=0,c=0; R.tickers.forEach(o=>{ if(o!==t){s+=R.corrM[t][o];c++;} }); return c?s/c:null; };
  if(kp)kp.innerHTML=
    '<div class="rz-c hero"><div class="l">Volatilidad anual</div><div class="v">'+pv(R.volPort)+'</div><div class="p">'+_rzVs(R.volPort,R.volIbex,'menos movida','más movida','pp')+'</div></div>'+
    '<div class="rz-c"><div class="l">Drawdown máximo</div><div class="v neg">'+pv(R.ddMax)+'</div><div class="p">'+_rzVs(R.ddMax,R.ddIbex,'menos castigo','más castigo','pp',true)+'</div></div>'+
    '<div class="rz-c"><div class="l">Rentabilidad del periodo</div><div class="v '+(R.retPort>=0?'pos':'neg')+'">'+((R.retPort>=0?'+':'')+(R.retPort*100).toFixed(1)+'%')+'</div><div class="p">'+_rzVs(R.retPort,R.retIbex,'de ventaja','por detrás','pp',true)+'</div></div>'+
    '<div class="rz-c"><div class="l">Beta vs IBEX</div><div class="v">'+(R.beta==null?'—':R.beta.toFixed(2))+'</div><div class="p">'+(R.beta==null?'':(R.beta>1?'más que el mercado':'menos que el mercado'))+'</div></div>'+
    '<div class="rz-c"><div class="l">Correlación media</div><div class="v '+(R.avgCorr!=null&&R.avgCorr<0.5?'pos':(R.avgCorr>=0.7?'neg':''))+'">'+(R.avgCorr==null?'—':R.avgCorr.toFixed(2))+'</div><div class="p">'+(R.avgCorr!=null&&R.avgCorr<0.5?'diversifica bien':'poco diversificada')+'</div></div>'+
    '<div class="rz-c"><div class="l">Nº efectivo posiciones</div><div class="v">'+R.effN.toFixed(1)+' / '+R.tickers.length+'</div><div class="p">'
      +((R.nPos&&R.nPos>R.tickers.length)?('<b style="color:#b45309">analizadas · tienes '+R.nPos+'</b>'):'diversificación real')+'</div></div>'+
    '<div class="rz-c"><div class="l">Concentración top</div><div class="v '+(R.topW>=0.35?'neg':'')+'">'+R.topT+' '+pv(R.topW)+'</div><div class="p">mayor posición</div></div>';
  const perT=R.tickers.slice().sort((a,b)=>R.W[b]-R.W[a]);
  const trows=perT.map(t=>{ const a=avgCorrOf(t); return '<tr><td class="l"><b data-ficha="'+t+'" class="rz-tk">'+t+'</b></td><td>'+pv(R.W[t])+'</td><td>'+pv(R.volById[t])+'</td><td style="color:'+(a==null?'#64748b':corrCol(a))+';font-weight:600">'+(a==null?'—':a.toFixed(2))+'</td></tr>'; }).join('');
  const posDesk='<div class="rz-desk"><table><thead><tr><th class="l">Empresa</th><th>Peso</th><th>Volat.</th><th>Corr. media</th></tr></thead><tbody>'+trows+'</tbody></table></div>';
  const posCards=perT.map(t=>{ const a=avgCorrOf(t); return '<div class="rz-icard"><div class="top"><b data-ficha="'+t+'" class="rz-tk">'+t+'</b><span style="font-weight:700">'+pv(R.W[t])+'</span></div><div class="g"><div class="m"><div class="l">Peso</div><div class="v">'+pv(R.W[t])+'</div></div><div class="m"><div class="l">Volat.</div><div class="v">'+pv(R.volById[t])+'</div></div><div class="m"><div class="l">Corr. media</div><div class="v" style="color:'+(a==null?'#64748b':corrCol(a))+'">'+(a==null?'—':a.toFixed(2))+'</div></div></div></div>'; }).join('');
  const secArr=Object.keys(R.secW).map(s=>({s,w:R.secW[s]})).sort((a,b)=>b.w-a.w);
  const secInner=secArr.map(x=>{ const p=x.w*100; const col=p>=35?'#dc2626':p>=25?'#d97706':'#2563eb'; return '<div class="rz-secbar"><div class="top"><span><b>'+x.s+'</b></span><span style="font-weight:800;color:'+col+'">'+p.toFixed(0)+'%</span></div><div class="bar"><i style="width:'+Math.min(100,p)+'%;background:'+col+'"></i></div></div>'; }).join('');
  const chead='<tr><th class="l"></th>'+perT.map(t=>'<th>'+t+'</th>').join('')+'</tr>';
  const crows=perT.map(a=>'<tr><th class="l">'+a+'</th>'+perT.map(b=>{ const v=R.corrM[a][b]; return '<td style="background:'+corrBg(v)+'">'+v.toFixed(2)+'</td>'; }).join('')+'</tr>').join('');
  const corrDesk='<div class="rz-desk"><table class="rz-heat"><thead>'+chead+'</thead><tbody>'+crows+'</tbody></table></div>';
  const corrCards=perT.map(t=>{ const peers=perT.filter(o=>o!==t).map(o=>({o,v:R.corrM[t][o]})).sort((x,y)=>y.v-x.v).slice(0,3); const a=avgCorrOf(t);
    return '<div class="rz-pcard"><div class="top"><b data-ficha="'+t+'" class="rz-tk">'+t+'</b><span style="font-size:11px;color:#64748b">corr. media '+(a==null?'—':a.toFixed(2))+'</span></div><div class="facs">'+peers.map(p=>'<span class="rz-pfac" style="background:'+(p.v>=0.6?'#fef2f2':p.v>=0.4?'#fff7ed':'#f0fdf4')+';color:'+corrCol(p.v)+'">'+p.o+' '+p.v.toFixed(2)+'</span>').join('')+'</div></div>'; }).join('');
  // === Concentración del INGRESO por dividendos + income-at-risk ===
  const _dsOf=t=>{ t=(t||'').toUpperCase(); const a=(DB.analisis||[]).find(x=>(x.ticker||'').toUpperCase()===t); if(a&&a.dividendSafety)return a.dividendSafety; const c=(typeof _tesisCache!=='undefined'&&_tesisCache)?_tesisCache[t]:null; return (c&&c.dividendSafety)||null; };
  const _dsCol2=b=>({'Muy seguro':'#16a34a','Seguro':'#4d7c0f','Vigilar':'#d97706','Frágil':'#ea580c','Recorte probable':'#dc2626'}[b]||'#94a3b8');
  const _incAgg={}; (typeof invPositions==='function'?invPositions():[]).forEach(p=>{ if(p.acciones<=0.0001)return; const t=(p.ticker||'').toUpperCase(); const v=(DB.valores||{})[t]||{}; const d=p.acciones*num(v.divAccion); if(d>0)_incAgg[t]=(_incAgg[t]||0)+d; });
  const _incR=Object.keys(_incAgg).map(t=>({t,div:_incAgg[t],ds:_dsOf(t)})).sort((a,b)=>b.div-a.div);
  const _incTot=_incR.reduce((s,x)=>s+x.div,0);
  let ingInner, ingCnt='—';
  if(_incTot<=0){ ingInner='<div class="rz-note">Sin dividendo estimado en las posiciones (falta div/acción en cotizaciones).</div>'; }
  else {
    let _c=0; _incR.forEach(x=>{ x.share=x.div/_incTot; _c+=x.share; x.cum=_c; });
    const _hhi=_incR.reduce((s,x)=>s+x.share*x.share,0), _neff=1/_hhi;
    const _t3=_incR.slice(0,3).reduce((s,x)=>s+x.share,0);
    const _riskyInc=_incR.reduce((s,x)=>s+((x.ds&&x.ds.score!=null&&x.ds.score<60)?x.div:0),0); const _riskyShare=_incTot>0?_riskyInc/_incTot:0;
    const _lvl=_hhi>=0.18?{t:'alta',c:'#dc2626'}:(_hhi>=0.10?{t:'media',c:'#d97706'}:{t:'baja',c:'#16a34a'});
    const _scn=[1,2,3].filter(k=>k<=_incR.length).map(k=>{ const lost=_incR.slice(0,k).reduce((s,x)=>s+x.div,0)*0.5; return {k,lost,lp:lost/_incTot,rest:_incTot-lost,names:_incR.slice(0,k).map(x=>x.t).join(' + ')}; });
    const pc1=x=>(x*100).toFixed(1)+'%', pc0=x=>(x*100).toFixed(0)+'%'; const iar=_scn[1]||_scn[0];
    ingCnt=_incR.length+' pagadores · '+fmt(_incTot)+'/año';
    const metrics='<div class="rz-imet">'
      +'<div class="im"><div class="l">Nº efectivo de pagadores</div><div class="v">'+_neff.toFixed(1)+' / '+_incR.length+'</div><div class="p">1/HHI del ingreso</div></div>'
      +'<div class="im"><div class="l">Top-3 del ingreso</div><div class="v '+(_t3>=0.5?'neg':'')+'">'+pc0(_t3)+'</div><div class="p">'+_incR.slice(0,3).map(x=>x.t).join(' · ')+'</div></div>'
      +'<div class="im"><div class="l">Concentración (HHI)</div><div class="v" style="color:'+_lvl.c+'">'+Math.round(_hhi*10000)+'</div><div class="p">'+_lvl.t+'</div></div>'
      +'<div class="im"><div class="l">Income-at-risk</div><div class="v neg">−'+pc0(iar.lp)+'</div><div class="p">si los '+iar.k+' mayores −50%</div></div>'
      +'<div class="im"><div class="l">Renta poco fiable</div><div class="v '+(_riskyShare>=0.25?'neg':'')+'" style="color:'+(_riskyShare>=0.25?'#dc2626':(_riskyShare>0?'#d97706':'#16a34a'))+'">'+pc0(_riskyShare)+'</div><div class="p">Dividend Safety &lt; 60</div></div>'
      +'</div>';
    const _mx=_incR[0].share||1;
    const bars=_incR.map((x,i)=>'<div class="rz-cbar"><div class="tk" data-ficha="'+x.t+'">'+x.t+(x.ds&&x.ds.score!=null?' <span title="Dividend Safety '+((x.ds.banda||'')).replace(/"/g,'&quot;')+'" style="font-size:9px;font-weight:800;color:'+_dsCol2(x.ds.banda)+'">💧'+x.ds.score+'</span>':'')+'</div><div class="trk"><i class="'+(i<3?'top':'')+'" style="width:'+(x.share/_mx*100).toFixed(1)+'%"></i></div><div class="val"><b>'+pc1(x.share)+'</b><span>'+fmt(x.div)+'</span></div><div class="cum">'+pc0(x.cum)+'</div></div>').join('');
    const scnRows=_scn.map(s=>'<tr><td class="l">Los '+s.k+' mayor'+(s.k>1?'es':'')+' recortan 50% <span class="muted">('+s.names+')</span></td><td class="neg">−'+fmt(s.lost)+'</td><td class="neg">−'+pc1(s.lp)+'</td><td><b>'+fmt(s.rest)+'</b></td></tr>').join('');
    const scnCards=_scn.map(s=>'<div class="rz-icard"><div class="top"><b>Los '+s.k+' mayor'+(s.k>1?'es':'')+' −50%</b><span class="neg" style="font-weight:800">−'+pc1(s.lp)+'</span></div><div style="font-size:11.5px;color:#64748b;margin-top:4px">'+s.names+' · pierdes <b class="neg">−'+fmt(s.lost)+'</b>, quedan <b>'+fmt(s.rest)+'</b></div></div>').join('');
    ingInner=metrics
      +'<div class="rz-cbar-h"><span>Empresa</span><span></span><span>Peso · €/año</span><span>Acum.</span></div>'+bars
      +'<div class="rz-iar-t">Income-at-risk — renta anual que se evapora si recortan el dividendo</div>'
      +'<div class="rz-desk"><table><thead><tr><th class="l">Escenario</th><th>Renta perdida</th><th>% del total</th><th>Renta restante</th></tr></thead><tbody>'+scnRows+'</tbody></table></div>'
      +'<div class="rz-mob">'+scnCards+'</div>';
  }
  const blk=(key,ic,title,cnt,note,inner)=>{ const op=window._riesgoOpen[key]; return '<div class="rz-blk'+(op?' open':'')+'" data-rzblk="'+key+'"><div class="rz-blk-h"><span class="ic">'+ic+'</span><span class="t">'+title+'</span><span class="cnt">'+cnt+'</span><span class="arw">▶</span></div><div class="rz-blk-b">'+(note?'<div class="rz-note">'+note+'</div>':'')+inner+'</div></div>'; };
  el.innerHTML='<div class="sub" style="margin-bottom:12px">Riesgo de tu cartera <b>actual</b> (pesos de hoy) con las cotizaciones diarias del repo · '+R.nDays+' días · '+R.desde+' → '+R.hasta+'. Volatilidad y beta anualizadas.</div>'+_rzCobertura(R)+
    blk('pos','📊','Por posición',R.tickers.length+' empresas','Peso, volatilidad individual y correlación media de cada empresa con el resto (rojo = se mueve con la cartera).',posDesk+'<div class="rz-mob">'+posCards+'</div>')+
    blk('sec','🏭','Peso por sector',Object.keys(R.secW).length+' sectores','Rojo ≥35% (sobreconcentración) · ámbar ≥25%.',secInner)+
    blk('ingreso','🎯','Concentración del ingreso',ingCnt,'Aplica la concentración al <b>flujo de dividendos</b>, no al capital: una cartera bien repartida en valor puede tener la <b>renta</b> en pocos nombres. Mide la fragilidad de la "nómina" que financiará tu independencia. Marca además la <b>renta poco fiable</b> (Dividend Safety &lt; 60) y el 💧score de seguridad de cada pagador. No capta que una recesión recorte a varios pagadores del mismo sector a la vez (crúzalo con Escenarios).',ingInner)+
    blk('corr','🔗','Matriz de correlaciones','media '+(R.avgCorr==null?'—':R.avgCorr.toFixed(2)),'Verde = baja correlación (diversifica) · rojo = alta (se mueven juntas). En móvil, por empresa sus pares más correlacionados.',corrDesk+'<div class="rz-mob">'+corrCards+'</div>')+
    blk('expo','🎛️','A qué está expuesto tu dinero',_rzExpoCnt(),'Sensibilidad de cada empresa (de <code>sensibilidad.json</code>, que sale de los drivers del informe) multiplicada por su peso real en la cartera.',_rzExpoHTML())+
    blk('factores','🧭','Exposición a factores vs IBEX',(FX&&FX.ok?'perfil de estilo de tu cartera':'—'),'',_factorBlockHTML(FX));
}
// === Gráfico interactivo de evolución de la cartera para el Panel (coste / valor / valor+div) con tooltip al pasar el ratón ===
const _evoReg={}; let _evoBound=false;
var _evoStState={}; function _evoSt(id){ _evoStState[id]=_evoStState[id]||{range:'max',zoom:null}; return _evoStState[id]; }
var _evoDrag=null;
const _EVO_DAYS={'1s':7,'1m':31,'3m':92,'6m':183,'1y':366,'5y':1827,'max':null};
function _evoHideAll(){ document.querySelectorAll('.evoTip').forEach(t=>t.style.display='none'); document.querySelectorAll('.evoGuide,.evoDot').forEach(el=>el.style.display='none'); }
function _evoBindHover(){ if(_evoBound)return; _evoBound=true;
  document.addEventListener('mousemove',e=>{
    if(_evoDrag){ _evoHideAll(); return; }
    const svg=(e.target&&e.target.closest)?e.target.closest('.evoSvg'):null;
    if(!svg){ _evoHideAll(); return; }
    const id=svg.getAttribute('data-evo'); const D=_evoReg[id]; if(!D)return;
    const r=svg.getBoundingClientRect(); if(!r.width)return;
    const vx=(e.clientX-r.left)*D.W/r.width; let bi=0,bd=Infinity; for(let i=0;i<D.xs.length;i++){ const dd=Math.abs(D.xs[i]-vx); if(dd<bd){bd=dd;bi=i;} }
    const gx=D.xs[bi]; const Yv=v=>D.padT+D.plotH-((num(v)-D.mn)/D.rng)*D.plotH;
    document.querySelectorAll('.evoTip').forEach(t=>{ if(t.getAttribute('data-evo')!==id)t.style.display='none'; });
    const g=svg.querySelector('.evoGuide'); if(g){ g.setAttribute('x1',gx); g.setAttribute('x2',gx); g.style.display=''; }
    const setDot=(cls,val)=>{ const c=svg.querySelector('.'+cls); if(c){ c.setAttribute('cx',gx); c.setAttribute('cy',Yv(val)); c.style.display=''; } };
    setDot('evoDotC',D.coste[bi]); setDot('evoDotV',D.valor[bi]); setDot('evoDotD',D.valdiv[bi]); if(D.hayIbex)setDot('evoDotX',D.ibex[bi]);
    const c=num(D.coste[bi]),v=num(D.valor[bi]),dv=num(D.valdiv[bi]); const rev=c>0?((dv-c)/c*100):0; const revc=c>0?((v-c)/c*100):0;
    const p=(D.labels[bi]||'').split('-'); const fecha=p.length===3?(p[2]+'/'+p[1]+'/'+p[0]):D.labels[bi];
    const wrap=svg.parentNode; const tip=wrap?wrap.querySelector('.evoTip'):null;
    if(tip){ let h=`<div style="font-weight:700;margin-bottom:3px">${fecha}</div><div><span style="color:#94a3b8">Precio de coste:</span> ${fmt(c)}</div><div><span style="color:#60a5fa">Valor (cotización):</span> ${fmt(v)}</div><div><span style="color:#4ade80">Valor + dividendo:</span> ${fmt(dv)}</div>`+(D.nomina?`<div><span style="color:#c4b5fd">De mi nómina:</span> ${fmt(num(D.nomina[bi]))}</div>`:'');
      if(D.hayIbex)h+=`<div><span style="color:#fbbf24">Si fuera IBEX-35 (c/div):</span> ${fmt(num(D.ibex[bi]))}</div>`;
      h+=`<div style="margin-top:3px;border-top:1px solid #334155;padding-top:3px">Revalorización con dividendo: <b style="color:${rev>=0?'#4ade80':'#f87171'}">${rev>=0?'+':''}${rev.toFixed(1)}%</b></div><div style="color:#94a3b8">Solo cotización: ${revc>=0?'+':''}${revc.toFixed(1)}%</div>`;
      tip.innerHTML=h; const left=gx*r.width/D.W; tip.style.left=Math.max(70,Math.min(r.width-70,left))+'px'; tip.style.top='4px'; tip.style.display=''; }
  });
  // --- zoom por arrastre (brush) ---
  document.addEventListener('mousedown',e=>{ const svg=(e.target&&e.target.closest)?e.target.closest('.evoSvg'):null; if(!svg)return; const id=svg.getAttribute('data-evo'); const D=_evoReg[id]; if(!D||!D.ranges)return; const r=svg.getBoundingClientRect(); if(!r.width)return; let vx=(e.clientX-r.left)*D.W/r.width; vx=Math.max(D.L,Math.min(D.L+D.pw,vx)); _evoDrag={id,svg,r,x0:vx}; const br=svg.querySelector('.evoBrush'); if(br){ br.setAttribute('x',vx); br.setAttribute('width',0); br.style.display=''; } e.preventDefault(); });
  document.addEventListener('mousemove',e=>{ if(!_evoDrag)return; const D=_evoReg[_evoDrag.id]; if(!D)return; let vx=(e.clientX-_evoDrag.r.left)*D.W/_evoDrag.r.width; vx=Math.max(D.L,Math.min(D.L+D.pw,vx)); const br=_evoDrag.svg.querySelector('.evoBrush'); if(br){ br.setAttribute('x',Math.min(_evoDrag.x0,vx)); br.setAttribute('width',Math.abs(vx-_evoDrag.x0)); } });
  document.addEventListener('mouseup',e=>{ if(!_evoDrag)return; const D=_evoReg[_evoDrag.id], drag=_evoDrag; _evoDrag=null; if(!D)return; const br=drag.svg.querySelector('.evoBrush'); if(br)br.style.display='none'; let vx=(e.clientX-drag.r.left)*D.W/drag.r.width; vx=Math.max(D.L,Math.min(D.L+D.pw,vx)); const xa=Math.min(drag.x0,vx), xb=Math.max(drag.x0,vx); if(xb-xa<8)return; const px2t=px=>D.t0ms+(px-D.L)/D.pw*(D.t1ms-D.t0ms); const st=_evoSt(drag.id); st.zoom={t0:px2t(xa),t1:px2t(xb)}; if(typeof D.reRender==='function')D.reRender(); });
  document.addEventListener('dblclick',e=>{ const svg=(e.target&&e.target.closest)?e.target.closest('.evoSvg'):null; if(!svg)return; const id=svg.getAttribute('data-evo'); const st=_evoSt(id); if(st.zoom){ st.zoom=null; const D=_evoReg[id]; if(D&&typeof D.reRender==='function')D.reRender(); } });
  document.addEventListener('click',e=>{ const b=(e.target&&e.target.closest)?e.target.closest('[data-evorange],[data-evozreset]'):null; if(!b)return;
    if(b.hasAttribute('data-evozreset')){ const id=b.getAttribute('data-evozreset'); const st=_evoSt(id); st.zoom=null; const D=_evoReg[id]; if(D&&typeof D.reRender==='function')D.reRender(); return; }
    const p=(b.getAttribute('data-evorange')||'').split('|'); const key=p[0], id=p[1]; const st=_evoSt(id); st.range=key; st.zoom=null; const D=_evoReg[id]; if(D&&typeof D.reRender==='function')D.reRender(); });
  /* Edición manual del periodo de zoom con los dos campos de fecha (afinar la selección). */
  document.addEventListener('change',e=>{ const el=e.target; if(!el||!el.getAttribute)return; const idf=el.getAttribute('data-evozfrom'), idt=el.getAttribute('data-evozto'); const id=idf||idt; if(!id)return; const ms=Date.parse((el.value||'')+'T00:00:00'); if(isNaN(ms))return; const D=_evoReg[id]; const st=_evoSt(id); if(!st.zoom) st.zoom={t0:(D?D.t0ms:ms),t1:(D?D.t1ms:ms)}; if(idf) st.zoom.t0=ms; else st.zoom.t1=ms; if(st.zoom.t0>st.zoom.t1){ var _t=st.zoom.t0; st.zoom.t0=st.zoom.t1; st.zoom.t1=_t; } if(D&&typeof D.reRender==='function')D.reRender(); });
}
// Renderizador único e interactivo. opts: {id, reRender, ibex, goto, title, head, foot, mt}
function evoChartHTML(opts){ opts=opts||{}; const id=opts.id||'evo'; const d=carteraEvolData(opts.reRender);
  if(d.empty) return '';
  if(!d.ok) return `<div style="margin-top:${opts.mt!==undefined?opts.mt:16}px"><div class="muted" style="font-size:12px">Cargando cotizaciones…</div></div>`;
  _evoBindHover();
  const wantIbex=!!(opts.ibex&&d.hayIbex); const wantRanges=!!opts.ranges;
  const labF=d.labels, costeF=d.aport, valorF=d.valor, valdivF=d.valdiv, ibexF=d.ibexVal||[]; const fN=labF.length;
  /* [1-nov-2026 · Carlos] «De mi nómina ha salido» en la evolución de Gráficas: lo aportado neto (compras − ventas) menos los dividendos cobrados */
  const nomF=(opts.nomina||id==='evoGraf')?(((typeof window.nSerieNomina==='function')&&window.nSerieNomina(d))||costeF.map((a,i)=>num(a)-(num(valdivF[i])-num(valorF[i])))):null;   /* mismo cálculo que Rentabilidad (con comisiones) */
  const tms=labF.map(l=>Date.parse(l+'T00:00:00')); const lastMs=tms[fN-1]||0; const st=wantRanges?_evoSt(id):{range:'max',zoom:null};
  let i0=0,i1=fN-1;
  if(wantRanges){ if(st.zoom){ i0=0; while(i0<fN&&tms[i0]<st.zoom.t0)i0++; i1=fN-1; while(i1>0&&tms[i1]>st.zoom.t1)i1--; if(i1<i0+1)i0=Math.max(0,i1-1); }
    else { const _dd=_EVO_DAYS[st.range]; if(_dd){ const cut=lastMs-_dd*86400000; i0=0; while(i0<fN&&tms[i0]<cut)i0++; if(i0>fN-2)i0=Math.max(0,fN-2); } } }
  const labels=labF.slice(i0,i1+1), coste=costeF.slice(i0,i1+1), valor=valorF.slice(i0,i1+1), valdiv=valdivF.slice(i0,i1+1), ibex=ibexF.slice(i0,i1+1), nomina=nomF?nomF.slice(i0,i1+1):null, n=labels.length;
  const W=820,H=300,padL=60,padR=14,padT=12,padB=38; const plotW=W-padL-padR, plotH=H-padT-padB;
  let all=coste.concat(valor,valdiv); if(wantIbex)all=all.concat(ibex); if(nomina)all=all.concat(nomina); all=all.map(num); const mn=Math.min(0,...all), mx=Math.max(1,...all), rng=(mx-mn)||1;
  const X=i=> n>1 ? padL+i*plotW/(n-1) : padL+plotW/2; const Y=v=> padT+plotH-((num(v)-mn)/rng)*plotH;
  const poly=(arr,col,w,dash)=>`<polyline points="${arr.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
  const yax=(typeof gYAxis==='function')?gYAxis(mn,mx,padL,padT,plotH,W,false):'';
  const step=Math.ceil(n/9)||1; let xl=''; labels.forEach((lb,i)=>{ if(i%step===0){ const p=lb.split('-'); xl+=`<text x="${X(i).toFixed(1)}" y="${H-18}" font-size="10" text-anchor="middle" fill="#64748b">${p[1]}/${(p[0]||'').slice(2)}</text>`; } });
  const xs=labels.map((_,i)=>X(i)); _evoReg[id]={labels,coste,valor,valdiv,ibex,nomina,hayIbex:wantIbex,xs,W,padT,plotH,mn,rng,ranges:wantRanges,reRender:opts.reRender,L:padL,pw:plotW,t0ms:tms[i0],t1ms:tms[i1]};
  const guide=`<line class="evoGuide" x1="0" x2="0" y1="${padT}" y2="${padT+plotH}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" style="display:none"/>`;
  const dots=`<circle class="evoDot evoDotC" r="3.5" fill="#64748b" style="display:none"/>${wantIbex?'<circle class="evoDot evoDotX" r="3.5" fill="#f59e0b" style="display:none"/>':''}<circle class="evoDot evoDotV" r="3.5" fill="#2563eb" style="display:none"/><circle class="evoDot evoDotD" r="3.5" fill="#16a34a" style="display:none"/>`;
  const ibexLine=wantIbex?poly(ibex,'#f59e0b',1.6,'6 4'):'';
  const brush=wantRanges?`<rect class="evoBrush" x="0" y="${padT}" width="0" height="${plotH}" fill="rgba(37,99,235,.14)" stroke="#2563eb" stroke-dasharray="3 2" style="display:none"/>`:'';
  const svg=`<svg class="evoSvg" data-evo="${id}" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;cursor:crosshair" preserveAspectRatio="xMidYMid meet">${yax}${guide}${poly(coste,'#94a3b8',1.6)}${ibexLine}${nomina?poly(nomina,'#7C3AED',2,'6 4'):''}${poly(valor,'#2563eb',2)}${poly(valdiv,'#16a34a',2)}${brush}${dots}${xl}</svg>`;
  const lc=num(coste[n-1]),lv=num(valor[n-1]),ld=num(valdiv[n-1]); const rev=lc>0?((ld-lc)/lc*100):0;
  const leg=`<div style="display:flex;flex-wrap:wrap;gap:14px;font-size:11.5px;margin-top:2px"><span><span style="display:inline-block;width:10px;height:10px;background:#94a3b8;border-radius:2px;margin-right:4px"></span>Precio de coste</span>${wantIbex?'<span><span style="display:inline-block;width:10px;height:10px;background:#f59e0b;border-radius:2px;margin-right:4px"></span>IBEX-35 c/div con tu dinero neto (frente a «Valor»)</span>':''}<span><span style="display:inline-block;width:10px;height:10px;background:#2563eb;border-radius:2px;margin-right:4px"></span>Valor (cotización)</span><span><span style="display:inline-block;width:10px;height:10px;background:#16a34a;border-radius:2px;margin-right:4px"></span>Valor + dividendos</span>${nomina?'<span><span style="display:inline-block;width:14px;height:0;border-top:2px dashed #7C3AED;margin-right:4px;vertical-align:3px"></span>De mi nómina ha salido (aportado − dividendos cobrados)</span>':''}</div>`;
  const tip=`<div class="evoTip" data-evo="${id}" style="display:none;position:absolute;pointer-events:none;background:#0f172a;color:#fff;font-size:11.5px;line-height:1.35;padding:7px 9px;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.25);z-index:20;white-space:nowrap;transform:translateX(-50%)"></div>`;
  const head=(opts.head===false)?'':`<h3 style="cursor:pointer;margin-bottom:6px" data-goto="${opts.goto||'graficas'}">${opts.title||'Evolución de la cartera'} <span class="muted" style="font-size:12px">›</span></h3>`;
  const foot=(opts.foot===false)?'':`<div class="muted" style="font-size:11.5px;margin-top:4px">Hoy · coste ${fmt(lc)} · valor ${fmt(lv)} · con dividendos ${fmt(ld)}${nomina?' · de mi nómina '+fmt(num(nomina[n-1])):''} · revalorización con dividendo <b style="color:${rev>=0?'#16a34a':'#dc2626'}">${rev>=0?'+':''}${rev.toFixed(1)}%</b></div>`;
  let rangeBar='';
  if(wantRanges){
    /* La variación del periodo se mide con la Valoración de cartera SIN dividendos (valorF). */
    const _rv=key=>{ const _d=_EVO_DAYS[key]; let s=0; if(_d){ const cut=lastMs-_d*86400000; while(s<fN&&tms[s]<cut)s++; if(s>fN-1)s=fN-1; } const a=num(valorF[s]),b=num(valorF[fN-1]); return a>0?((b/a)-1)*100:null; };
    const _btns=[['1s','1S'],['1m','1M'],['3m','3M'],['6m','6M'],['1y','1A'],['5y','5A'],['max','Máx']].map(rr=>{ const sel=!st.zoom&&st.range===rr[0]; const vp=_rv(rr[0]); const vc=vp==null?'#94a3b8':(vp>=0?'#16a34a':'#dc2626'); const vt=vp==null?'—':((vp>=0?'+':'')+vp.toFixed(1)+'%');
      return `<button type="button" data-evorange="${rr[0]}|${id}" style="display:flex;flex-direction:column;align-items:center;line-height:1.05;padding:2px 8px;min-width:42px;border:1px solid ${sel?'var(--brand)':'var(--line)'};border-radius:7px;background:${sel?'#eff6ff':'#fff'};cursor:pointer;transform:${sel?'scale(1.08)':'none'}"><span style="font-weight:700;font-size:11px;color:${sel?'var(--brand)':'inherit'}">${rr[1]}</span><span style="font-size:9.5px;font-weight:700;color:${vc}">${vt}</span></button>`;
    }).join('');
    let _zvp=null; if(st.zoom){ const _z0=num(valorF[i0]),_z1=num(valorF[i1]); _zvp=_z0>0?((_z1/_z0)-1)*100:null; }
    const _zvt=_zvp==null?'—':((_zvp>=0?'+':'')+_zvp.toFixed(1)+'%'); const _zvc=_zvp==null?'#94a3b8':(_zvp>=0?'#16a34a':'#dc2626');
    const _zc=st.zoom?`<span style="display:inline-flex;align-items:center;gap:4px;background:#eef2ff;color:#3730a3;border-radius:6px;padding:2px 8px;font-size:11px;margin-left:6px">🔍 <input type="date" data-evozfrom="${id}" value="${labF[i0]}" min="${labF[0]}" max="${labF[fN-1]}" title="Inicio del periodo (editable)" style="font-size:10px;padding:1px 3px;border:1px solid #c7d2fe;border-radius:4px;color:#3730a3;background:#fff"> <span>→</span> <input type="date" data-evozto="${id}" value="${labF[i1]}" min="${labF[0]}" max="${labF[fN-1]}" title="Fin del periodo (editable)" style="font-size:10px;padding:1px 3px;border:1px solid #c7d2fe;border-radius:4px;color:#3730a3;background:#fff"> · <b style="color:${_zvc}">${_zvt}</b> <span style="font-size:9.5px">(sin div.)</span> <b data-evozreset="${id}" style="cursor:pointer;margin-left:2px;font-size:12px" title="Reiniciar zoom">✕</b></span>`:'';
    rangeBar=`<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin:2px 0 6px">${_btns}${_zc}<span class="muted" style="font-size:10.5px;margin-left:4px">· arrastra en la gráfica para hacer zoom, doble clic reinicia</span></div>`;
  }
  const mt=opts.mt!==undefined?opts.mt:16;
  return `<div style="margin-top:${mt}px">${head}${rangeBar}<div class="evoWrap" style="position:relative">${svg}${tip}</div>${leg}${foot}</div>`; }
// alias de compatibilidad
function evoPanelHTML(reRender){ return evoChartHTML({id:'evoPanel',reRender:reRender,goto:'graficas',ranges:true}); }

function aportValorHTML(reRender){ const _ops2=_allOps().filter(o=>o.fecha).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||''));
  const _needP=[...new Set([..._ops2.map(o=>(o.ticker||'').toUpperCase()).filter(Boolean),'IBEX','IBEXTR'])]; const _faltaP=_needP.filter(t=>_precioCache[t]===undefined);
  if(!_ops2.length)return '<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px">Aportado vs valor</div><div class="muted" style="font-size:12px">Sin operaciones.</div></div>';
  if(_faltaP.length){ if(typeof cargarPreciosCartera==='function')cargarPreciosCartera().then(()=>{ if(typeof reRender==='function')reRender(); }); return '<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px">Aportado acumulado vs valor de cartera</div><div class="muted" style="font-size:12px">Cargando cotizaciones…</div></div>'; }
  const priceAt=(t,ms)=>priceAtFB(t,ms);
  const sharesAt=(t,ms)=>{ let sh=0; _ops2.forEach(o=>{ if((o.ticker||'').toUpperCase()===t){ const om=Date.parse((o.fecha||'')+'T00:00:00'); if(om<ms||(om===ms&&o.tipo!=='venta'))sh+=(o.tipo==='venta'?-1:1)*num(o.acciones); } }); return sh; };
  const divEv=[]; const _dvO=DB.dividendos||{}; Object.keys(_dvO).forEach(t=>{ const T=(t||'').toUpperCase(); (_dvO[t]||[]).forEach(d=>{ if(typeof divEnCicloCerrado==='function'&&divEnCicloCerrado(T,d.fecha))return;   /* [B9] se descarta solo lo del ciclo ARCHIVADO, no el ticker entero */ if(d.fecha&&divEsCobrado(d)){ const dm=Date.parse(d.fecha+'T00:00:00'); if(!isNaN(dm))divEv.push({ms:dm,eur:sharesAt(T,dm)*num(d.importe)}); } }); });
  (DB.cerradas||[]).forEach(c=>{ const T=(c.ticker||'').toUpperCase(); (c.divs||[]).forEach(d=>{ if(d.fecha){ const dm=Date.parse(d.fecha+'T00:00:00'); if(!isNaN(dm))divEv.push({ms:dm,eur:sharesAt(T,dm)*num(d.importe)}); } }); });
  const _opSet=new Set(_ops2.map(o=>(o.ticker||"").toUpperCase())); const _dIng=DB.divIngresos||{}; Object.keys(_dIng).forEach(t=>{ if(_opSet.has((t||"").toUpperCase()))return; Object.keys(_dIng[t]||{}).forEach(y=>{ divEv.push({ms:Date.UTC(+y,11,31),eur:num(_dIng[t][y])}); }); }); /* [31-oct-2026] la venta de derechos cuenta como renta cobrada */ (DB.ventaDerechos||[]).forEach(v=>{ if(v.fecha&&v.fecha<=_divHoyISO()){ const dm=Date.parse(v.fecha+'T00:00:00'); if(!isNaN(dm)&&num(v.importe))divEv.push({ms:dm,eur:num(v.importe)}); } });
  divEv.sort((a,b)=>a.ms-b.ms);
  const t0=new Date(Date.parse(_ops2[0].fecha+'T00:00:00')); let yy=t0.getFullYear(),mn2=t0.getMonth(); const now=new Date(); const labels=[],aport=[],valor=[],valdiv=[]; let divAc=0,di=0; const _bsym=_ibexBenchSym(); const _ibexJ=_precioCache[_bsym]; const hayIbex=!!(_ibexJ&&_ibexJ.data&&_ibexJ.data.length); const ibexVal=[];
  // FIX #1 (timing): unidades IBEX compradas al precio del índice del DÍA de cada operación (no a fin de mes). Fallback al primer precio conocido si la op es anterior al histórico.
  const _ibx0=(hayIbex&&_ibexJ.data.length)?num(_ibexJ.data[0][1]):0;   /* [1-ene-2027] al IBEX solo el dinero neto de tu bolsillo (compras − ventas − dividendos), como en carteraEvolData */
  let ibexUnits=0,_ibexPx=0,_prevOwnM=0,_accM=1;
  while(yy<now.getFullYear()||(yy===now.getFullYear()&&mn2<=now.getMonth())){ const cut=Date.UTC(yy,mn2+1,0); const sh={}; let ap=0;
    _ops2.forEach(o=>{ const om=Date.parse((o.fecha||'')+'T00:00:00'); if(om<=cut){ const t=(o.ticker||'').toUpperCase(); const sg=o.tipo==='venta'?-1:1; sh[t]=(sh[t]||0)+sg*num(o.acciones); ap+=sg*num(o.acciones)*num(o.precio); } });
    while(di<divEv.length&&divEv[di].ms<=cut){ divAc+=divEv[di].eur; di++; }
    const isLast=(yy===now.getFullYear()&&mn2===now.getMonth()); const _pxAt=(t)=>{ const T=(t||'').toUpperCase(); if(isLast){ const v=(DB.valores||{})[T]||{}; const lp=num(v.precioActual), lf=(v.precioFecha||''); const pj=_precioCache[T]; let rp=0,rf=''; if(pj&&pj.data&&pj.data.length){ rp=num(pj.data[pj.data.length-1][1]); rf=pj.data[pj.data.length-1][0]; } if(lp>0&&rp>0) return (lf>=rf)?lp:rp; if(rp>0) return rp; if(lp>0) return lp; } return priceAt(t,cut); }; let val=0; Object.keys(sh).forEach(t=>{ if(sh[t]>0.0001)val+=sh[t]*_pxAt(t); });
    labels.push(String(yy).slice(2)+'/'+String(mn2+1).padStart(2,'0')); aport.push(ap); valor.push(val); valdiv.push(val+divAc); if(hayIbex){ const own=ap-divAc, fl=own-_prevOwnM; _prevOwnM=own; const yld=_ibexAccYield(); if(yld>0&&labels.length>1)_accM*=(1+yld/12); const ipx=(priceRepoAt(_bsym,cut)||_ibx0)*_accM; if(ipx>0){ ibexUnits+=fl/ipx; _ibexPx=ibexUnits*ipx; } ibexVal.push(_ibexPx); } mn2++; if(mn2>11){mn2=0;yy++;} }
  const _ser=[{name:'Aportado',color:'#94a3b8',vals:aport}]; if(hayIbex)_ser.push({name:'IBEX-35 c/div con tu dinero neto (compárala con «Valor cartera»)',color:'#f59e0b',vals:ibexVal,dash:'6 4'}); _ser.push({name:'Valor cartera',color:'#2563eb',vals:valor}); _ser.push({name:'Valor + dividendos',color:'#16a34a',vals:valdiv}); return gLines('Aportado vs valor vs valor+dividendos (cotización real)'+(hayIbex?' vs IBEX-35 c/div':''),labels,_ser); }
function renderGraficas(){ const el=$('#grafBody'); if(!el)return; const kp=$('#grafKpis');
  const ys=grafYears(); if(grafYear!=='all' && !ys.includes(grafYear))grafYear=ys[0]||new Date().getFullYear();
  const selEl=$('#grafYear'); if(selEl)selEl.innerHTML='<option value="all"'+(grafYear==='all'?' selected':'')+'>Todos</option>'+ys.map(y=>`<option value="${y}"${y===grafYear?' selected':''}>${y}</option>`).join('');
  const Y=grafYear, MES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  window._grafBlk=window._grafBlk||{hogar:false,cartera:false,div:false};
  var _hogarInner='', _carteraInner='', _divInner='', _kAhorro=0,_kTasa=0,_kGasto=0,_kValor=0,_kPl=0,_kDiv=0,_kRpd=0;
  { const isAll=Y==='all'; const yTag=isAll?'Todos':Y; const movs=isAll?(DB.movimientos||[]).filter(m=>m.fecha):(DB.movimientos||[]).filter(m=>m.fecha&&+m.fecha.slice(0,4)===Y); const gasMes=new Array(12).fill(0),ingMes=new Array(12).fill(0);
    movs.forEach(m=>{ const mo=+m.fecha.slice(5,7)-1; if(mo<0||mo>11)return; if(m.tipo==='gasto')gasMes[mo]+=num(m.importe); else if(m.tipo==='ingreso')ingMes[mo]+=num(m.importe); });
    let presMes=0; (DB.presupuesto||[]).filter(p=>pAnio(p)===Y).forEach(p=>{ const c=catById(p.categoriaId); if(c&&c.tipo==='gasto')presMes+=mensual(p); });
    let c1;
    if(isAll){ const _yrs=[...new Set((DB.movimientos||[]).filter(m=>m.fecha).map(m=>+m.fecha.slice(0,4)))].filter(Boolean).sort(); const _gy=_yrs.map(y=>movs.filter(m=>m.tipo==='gasto'&&+m.fecha.slice(0,4)===y).reduce((s,m)=>s+num(m.importe),0)); const _py=_yrs.map(y=>{ let pm=0; (DB.presupuesto||[]).filter(p=>pAnio(p)===y).forEach(p=>{ const c=catById(p.categoriaId); if(c&&c.tipo==='gasto')pm+=mensual(p); }); return pm*12; }); c1=gBars('Gasto real vs presupuesto por año · Todos',_yrs.map(String),[{name:'Gasto real',color:'#dc2626',vals:_gy},{name:'Presupuesto',color:'#94a3b8',vals:_py}]); }
    else c1=gBars('Gasto real vs presupuesto por mes · '+Y,MES,[{name:'Gasto real',color:'#dc2626',vals:gasMes},{name:'Presupuesto',color:'#94a3b8',vals:new Array(12).fill(presMes)}]);
    const porG={}; movs.filter(m=>m.tipo==='gasto').forEach(m=>{ const c=catById(m.categoriaId); const g=(c&&c.grupo)||'Otros'; porG[g]=(porG[g]||0)+num(m.importe); });
    const c2=gDonut('Reparto del gasto por grupo · '+yTag,Object.keys(porG).map(g=>({label:g,val:porG[g]})));
    const ah=MES.map((_,i)=>ingMes[i]?((ingMes[i]-gasMes[i])/ingMes[i]*100):0);
    let c3;
    if(isAll){ const _yrs=[...new Set((DB.movimientos||[]).filter(m=>m.fecha).map(m=>+m.fecha.slice(0,4)))].filter(Boolean).sort(); const _ay=_yrs.map(y=>{ let g=0,ing=0; movs.filter(m=>+m.fecha.slice(0,4)===y).forEach(m=>{ if(m.tipo==='gasto')g+=num(m.importe); else if(m.tipo==='ingreso')ing+=num(m.importe); }); return ing?((ing-g)/ing*100):0; }); c3=gLine('Tasa de ahorro por año % · Todos',_yrs.map(String),_ay,{pct:true,color:'#16a34a'}); }
    else { const _nm=(Y===new Date().getFullYear())?new Date().getMonth()+1:12; c3=gLine('Tasa de ahorro mensual % · '+Y,MES.slice(0,_nm),ah.slice(0,_nm),{pct:true,color:'#16a34a'}); }   /* 30-oct: sin los meses que aún no han llegado */
    const _gcat={}; movs.filter(m=>m.tipo==='gasto').forEach(m=>{ const c=catById(m.categoriaId); const _n=(c&&c.nombre)||'Otros'; _gcat[_n]=(_gcat[_n]||0)+num(m.importe); }); const cTop=gHBars('Top categorías de gasto · '+yTag,Object.keys(_gcat).map(k=>({label:k,val:_gcat[k]})).sort((a,b)=>b.val-a.val),{top:10}); const _gt={Carlos:0,Susana:0}; let _sin=0; movs.filter(m=>m.tipo==='gasto').forEach(m=>{ const _tt=m.titular||''; const _v=num(m.importe); if(_tt==='Carlos')_gt.Carlos+=_v; else if(_tt==='Susana')_gt.Susana+=_v; else if(_tt==='Dos'){ _gt.Carlos+=_v/2; _gt.Susana+=_v/2; } else _sin+=_v; }); const _itit=[{label:'Carlos',val:_gt.Carlos},{label:'Susana',val:_gt.Susana}]; if(_sin>0)_itit.push({label:'Sin asignar',val:_sin}); const cTit=gDonut('Reparto del gasto por titular · '+yTag+' (Dos al 50%)',_itit); const _gcom={}; movs.filter(m=>m.tipo==='gasto').forEach(m=>{ const _co=(m.comercio||'').trim()||'(sin comercio)'; _gcom[_co]=(_gcom[_co]||0)+num(m.importe); }); const cCom=gHBars('Top comercios de gasto · '+yTag,Object.keys(_gcom).map(k=>({label:k,val:_gcom[k]})).sort((a,b)=>b.val-a.val),{top:10});
    _kGasto=gasMes.reduce((a,b)=>a+b,0); const _ingTot=ingMes.reduce((a,b)=>a+b,0); _kAhorro=_ingTot-_kGasto; _kTasa=_ingTot?_kAhorro/_ingTot*100:0;
    _hogarInner=`<div class="graf-grid">${c1}${c2}${c3}${cTop}${cTit}${cCom}</div>`; }
  { const snaps=(typeof patSnaps==='function'?patSnaps():[]); const labels=snaps.map(s=>(s.fecha||'').slice(0,7));
    const ef=snaps.map(s=>(s.lineas||[]).reduce((a,l)=>a+num(l.ef),0)), inv=snaps.map(s=>(s.lineas||[]).reduce((a,l)=>a+num(l.inv),0));
    const c4=labels.length?gStack('Patrimonio: efectivo vs invertido',labels,ef,inv,['Efectivo','Invertido']):'<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px">Patrimonio</div><div class="muted" style="font-size:12px">Sin snapshots de Patrimonio.</div></div>';
    window._grafWf=window._grafWf||'all';
    let cCascada='';
    { const _dw=(typeof carteraEvolData==='function')?carteraEvolData(renderGraficas):null;
      if(_dw&&_dw.ok){
        const _wy=[...new Set(_dw.labels.map(l=>+l.split('-')[0]))].sort((a,b)=>b-a);
        if(window._grafWf!=='all' && !_wy.includes(+window._grafWf)) window._grafWf='all';
        let _A,_tit;
        if(window._grafWf==='all'){ _A=_atribFrom(_evoState(_dw,null),_evoState(_dw,_dw.labels.length-1)); _tit='Todo el periodo'; }
        else { const _Y=+window._grafWf; _A=(typeof atribucionRango==='function')?atribucionRango(_Y*100+1,_Y*100+12):null; _tit='Año '+_Y; }
        const _selHTML='<div class="toolbar" style="margin:2px 0 8px;gap:8px;align-items:center"><span class="muted">Periodo:</span> <select id="grafWfSel" class="anaInp" style="width:150px"><option value="all"'+(window._grafWf==='all'?' selected':'')+'>Todo el periodo</option>'+_wy.map(y=>'<option value="'+y+'"'+(+window._grafWf===y?' selected':'')+'>'+y+'</option>').join('')+'</select></div>';
        if(_A){ const _efc=_A.aportacion-_A.dividendos, _vi=num(_A.valIni), _vf=num(_A.valFin);
          const _wf=_atribWaterfall([{label:'Inicio',base:_vi},{label:'Dividendo',delta:_A.dividendos,col:'#16a34a'},{label:'Efectivo nuevo',delta:_efc,col:'#2563eb'},{label:'Mercado',delta:_A.revaloriz,col:'#0d9488'},{label:'Valor final',base:_vf}]).replace('max-width:700px;display:block','max-width:960px;display:block;margin-left:auto;margin-right:auto');
          cCascada='<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px">De dónde viene tu patrimonio · '+_tit+'</div><div class="muted" style="font-size:11.5px;margin-bottom:2px">'+fmt(_vi)+' → '+fmt(_vf)+' · efectivo nuevo + dividendos + revalorización del mercado</div>'+_selHTML+_wf+'</div>';
        } else { cCascada='<div class="card" style="margin:0">'+_selHTML+'<div class="muted" style="font-size:12px">Sin datos para ese periodo.</div></div>'; }
      } else { cCascada='<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">De dónde viene tu patrimonio</div><div class="muted" style="font-size:12px">Cargando cotizaciones del repo… (necesita conexión)</div></div>'; }
    }
    const pos=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001);
    const _empAgg={}; pos.forEach(p=>{ const _t=(p.ticker||'').toUpperCase(); _empAgg[_t]=(_empAgg[_t]||0)+p.acciones*num(p.precioActual); }); const c5=gDonut('Composición de la cartera por empresa',Object.keys(_empAgg).map(_t=>({label:_t,val:_empAgg[_t]}))); const _secAgg={}; pos.forEach(p=>{ const _sec=(typeof SECTOR!=='undefined'&&SECTOR[(p.ticker||'').toUpperCase()])||'Sin sector'; _secAgg[_sec]=(_secAgg[_sec]||0)+p.acciones*num(p.precioActual); }); const c5b=gDonut('Composición por sector',Object.keys(_secAgg).map(x=>({label:x,val:_secAgg[x]})));
    const nowY=new Date().getFullYear();
    const mes=(typeof cajaDivMes==='function'?cajaDivMes():new Array(12).fill(0));
    const c7=gBars('Dividendo estimado por mes (ciclo actual)',MES,[{name:'Dividendo',color:'#2563eb',vals:mes}]);
    const _ag={}; pos.forEach(p=>{ const _t=(p.ticker||'').toUpperCase(); const a=_ag[_t]=_ag[_t]||{cost:0,val:0}; a.cost+=p.acciones*num(p.precioCompra); a.val+=p.acciones*num(p.precioActual); }); const cRent=gHBars('Rentabilidad por empresa (plusvalía %)',Object.keys(_ag).map(_t=>({label:_t,val:_ag[_t].cost?((_ag[_t].val/_ag[_t].cost)-1)*100:0})).sort((a,b)=>b.val-a.val),{pct:true,signColor:true,top:12});
    const _nyB=new Date().getFullYear(); const _snowEnd=Math.max(2034,_nyB); let _accSnow=0; const _bnY=[],_snowReal=[],_snowProj=[]; for(let y=2011;y<=_snowEnd;y++){ _bnY.push(String(y)); if(y<=_nyB){ _accSnow+=(typeof calBrutoCarteraAnio==='function'?num(calBrutoCarteraAnio(y)):(typeof simYearTotal==='function'?num(simYearTotal(y)):0)); _snowReal.push(_accSnow); _snowProj.push(0); } else { _accSnow+=(typeof simYearTotal==='function'?num(simYearTotal(y)):0); _snowReal.push(0); _snowProj.push(_accSnow); } } const _bolaW=Math.max(340,_bnY.length*40+50); const cBola=gBars('Bola de nieve del dividendo · real cobrado + proyección Simulador a '+_snowEnd,_bnY,[{name:'Real cobrado',color:'#16a34a',vals:_snowReal},{name:'Proyección (Simulador)',color:'#f59e0b',vals:_snowProj}],{h:Math.round(_bolaW/1.5)});
    const _ot=Object.keys(_objCache); const _oit=_ot.map(t=>({t:t,real:_objCache[t].real,obj:_objCache[t].obj})).filter(x=>x.obj>0||x.real>0).sort((a,b)=>b.obj-a.obj).slice(0,12); const cObj=_oit.length?gBars('Cartera: real vs objetivo (€)',_oit.map(x=>x.t),[{name:'Real',color:'#2563eb',vals:_oit.map(x=>x.real)},{name:'Objetivo',color:'#94a3b8',vals:_oit.map(x=>x.obj)}]):'<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">Cartera: real vs objetivo</div><div class="muted" style="font-size:12px">Abre la Diversificación una vez para calcular el objetivo.</div></div>';
    const _nyY=new Date().getFullYear(); const _yy=[],_yv=[]; const _dpa=DB.divPorAccion||{}; /* [A5] serie histórica desde la fuente única; _dpa queda solo de respaldo */
    const _dpaY=(t,y)=>{ const v=(typeof dpaAnual==='function')?dpaAnual(t,y,{soloReal:true}):null; return (v!=null)?v:num((_dpa[t]||{})[y]||0); }; const _allT=[...new Set((DB.operaciones||[]).map(o=>(o.ticker||'').toUpperCase()).filter(Boolean))]; for(let y=2011;y<=_nyY;y++){ let coste=0; (DB.operaciones||[]).forEach(o=>{ const oy=+((o.fecha||'').slice(0,4)); if(oy&&oy<=y)coste+=(o.tipo==='venta'?-1:1)*num(o.acciones)*num(o.precio); }); let divA=0; _allT.forEach(t=>{ const sh=(typeof realSharesAt==='function')?realSharesAt(t,y):0; divA+=sh*num(_dpaY(t,y)); }); if(coste>0){ _yy.push(String(y)); _yv.push(divA/coste*100); } } const cYoC=_yy.length?gLine('Yield on cost por año (%)',_yy,_yv,{pct:true,color:'#16a34a'}):'<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">YoC por año</div><div class="muted" style="font-size:12px">Sin datos.</div></div>'; const _rpY=[],_rpV=[]; for(let y=2011;y<=_nyY;y++){ let val=0,divA=0; _allT.forEach(t=>{ const sh=(typeof realSharesAt==='function')?realSharesAt(t,y):0; if(sh>0.0001){ divA+=sh*num(_dpaY(t,y)); val+=sh*priceAtFB(t,Date.UTC(y,11,31)); } }); if(val>0){ _rpY.push(String(y)); _rpV.push(divA/val*100); } } const cRPD=_rpY.length?gLine('RPD por año (%) · dividendo \u00f7 cotización',_rpY,_rpV,{pct:true,color:'#0ea5e9'}):'<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">RPD por año</div><div class="muted" style="font-size:12px">Sin datos de cotización aún.</div></div>';
    const cAport=(typeof evoChartHTML==='function')?evoChartHTML({id:'evoGraf',reRender:renderGraficas,ibex:true,ranges:true}):aportValorHTML(renderGraficas);
    /* Reparto del dividendo bruto por empresa (año en curso): acciones actuales × DPA proyectado/registrado. */
    const _dpsNow=(t)=>num((typeof dpaAnual==='function')?dpaAnual(t,nowY):null);
    const _divEmp={}; pos.forEach(p=>{ const _t=(p.ticker||'').toUpperCase(); const _v=num(p.acciones)*_dpsNow(_t); if(_v>0) _divEmp[_t]=(_divEmp[_t]||0)+_v; });
    const cDivEmp=Object.keys(_divEmp).length?gDonut('Reparto del dividendo bruto por empresa · '+nowY,Object.keys(_divEmp).map(_t=>({label:_t,val:_divEmp[_t]})),{size:200}):'<div class="card" style="margin:0"><div style="font-weight:700;font-size:13px;margin-bottom:4px">Reparto del dividendo por empresa</div><div class="muted" style="font-size:12px">Sin dividendo estimado para '+nowY+' en las empresas en cartera.</div></div>';
    let cDivAnual='';
    { const _da=new Date().getFullYear(); const _daEnd=Math.max(2034,_da); const _daY=[],_daReal=[],_daProj=[];
      for(let y=2011;y<=_daEnd;y++){ _daY.push(String(y));
        if(y<=_da){ _daReal.push(typeof calBrutoCarteraAnio==='function'?num(calBrutoCarteraAnio(y)):(typeof simYearTotal==='function'?num(simYearTotal(y)):0)); _daProj.push(0); }
        else { _daReal.push(0); _daProj.push(typeof simYearTotal==='function'?num(simYearTotal(y)):0); } }
      const _daW=Math.max(340,_daY.length*40+50);
      cDivAnual=gBars('Dividendo bruto por año · real cobrado + previsión Simulador a '+_daEnd,_daY,[{name:'Real cobrado',color:'#16a34a',vals:_daReal},{name:'Previsión (Simulador)',color:'#f59e0b',vals:_daProj}],{h:Math.round(_daW/1.5)}); }
    let _vv=0,_cc=0; pos.forEach(p=>{ _vv+=p.acciones*num(p.precioActual); _cc+=p.acciones*num(p.precioCompra); }); _kValor=_vv; _kPl=_cc?((_vv-_cc)/_cc*100):0; _kDiv=(typeof simYearTotal==='function'?simYearTotal(nowY):0); _kRpd=_vv?_kDiv/_vv*100:0;
    _carteraInner=`<div class="graf-big">${cAport}</div><div class="graf-big">${cCascada}</div><div class="graf-big">${c4}</div><div class="graf-grid">${c5}${c5b}${cRent}${cObj}</div>`;
    _divInner=`<div class="graf-grid">${c7}${cBola}${cDivAnual}${cYoC}${cRPD}${cDivEmp}</div>`; }
  if(kp){ const _yl=(Y==='all'?'histórico':Y); kp.innerHTML=''
    +`<div class="k hero"><div class="l">Ahorro del año</div><div class="v">${fmt(_kAhorro)}</div><div class="p">tasa ${_kTasa.toFixed(0)}% · ${_yl}</div></div>`
    +`<div class="k"><div class="l">Gasto del año</div><div class="v">${fmt(_kGasto)}</div><div class="p">${_yl}</div></div>`
    +`<div class="k"><div class="l">Valor cartera</div><div class="v">${fmt(_kValor)}</div><div class="p">${(_kPl>=0?'+':'')+_kPl.toFixed(1)}% s/coste</div></div>`
    +`<div class="k"><div class="l">Dividendo bruto/año</div><div class="v">${fmt(_kDiv)}</div><div class="p">RPD ${_kRpd.toFixed(1)}%</div></div>`; }
  const BB=(key,icon,title,sum,inner)=>{ const op=window._grafBlk[key]?' open':''; return `<div class="pos-blk${op}" data-grafblk="${key}"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">${icon} ${title}</span><span class="bsum">${sum}</span></div><div class="pos-blk-b"><div class="blk-pad">${inner}</div></div></div>`; };
  el.innerHTML=BB('hogar','🏠','Hogar','gasto · ahorro',_hogarInner)
    +BB('cartera','💼','Cartera y patrimonio','valor · rentabilidad',_carteraInner)
    +BB('div','💰','Dividendos e ingresos pasivos','renta · bola de nieve',_divInner);
  if(!el._grafBlkBound){ el._grafBlkBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-evorange],[data-evozreset],[data-ficha],[data-goto],button,select,input,a'))return; var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); var k=b.getAttribute('data-grafblk'); if(k){window._grafBlk[k]=b.classList.contains('open');} } }); }
}
document.addEventListener('change',e=>{ if(e.target&&e.target.id==='grafYear'){ grafYear=(e.target.value==='all')?'all':+e.target.value; renderGraficas(); } });
document.addEventListener('change',e=>{ if(e.target&&e.target.id==='grafWfSel'){ window._grafWf=e.target.value; if(typeof renderGraficas==='function')renderGraficas(); } });
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('button[data-view="graficas"]'); if(b&&typeof renderGraficas==='function')setTimeout(renderGraficas,0); });
function proxRenov(p){ if(!p||!p.renovacion)return null; const base=new Date(p.renovacion+'T00:00:00'); if(isNaN(base.getTime()))return null; const today=new Date(); today.setHours(0,0,0,0); const f=(p.frecuencia||'').toLowerCase(); const stepM=f==='mensual'?1:(f==='bianual'?24:(f==='anual'?12:0)); let d=new Date(base); if(stepM>0){ let g=0; while(d<today&&g<2000){ d.setMonth(d.getMonth()+stepM); g++; } } return d; }
function renovList(maxDias){ const out=[]; const seen={}; const today=new Date(); today.setHours(0,0,0,0); (DB.presupuesto||[]).forEach(p=>{ if(!p.renovacion)return; const k=p.categoriaId+'|'+p.renovacion; if(seen[k])return; seen[k]=1; const d=proxRenov(p); if(!d)return; const dias=Math.round((d-today)/86400000); if(maxDias!=null&&dias>maxDias)return; const c=(typeof catById==='function')?catById(p.categoriaId):null; out.push({nombre:(c&&c.nombre)||'—',grupo:(c&&c.grupo)||'',importe:num(p.importe),frec:p.frecuencia||'',metodo:p.metodoPago||'',fecha:d,dias}); }); out.sort((a,b)=>a.fecha-b.fecha); return out; }
/* [C8 · 27-jul-2026] INACTIVA: su contenedor #presRenov no existe en el HTML, así que salía en
   la primera línea. Ya no se llama desde renderAllFull. Se conserva porque el aviso de
   renovaciones del Panel sí usa renovList(); si el bloque vuelve al HTML, esto vuelve a valer. */
function renderRenov(){ const el=$('#presRenov'); if(!el)return; const list=renovList(null); if(!list.length){ el.innerHTML=''; return; }
  const rows=list.map(r=>{ const cls=(r.dias<=7)?'r':(r.dias<=30?'a':''); const dtxt=r.dias<0?('vencida '+(-r.dias)+'d'):(r.dias===0?'hoy':('en '+r.dias+' d')); const f=r.fecha; const fs=String(f.getDate()).padStart(2,'0')+'/'+String(f.getMonth()+1).padStart(2,'0')+'/'+f.getFullYear();
    return `<tr><td>${r.nombre}</td><td class="muted">${r.grupo}</td><td class="num">${fmt(r.importe)}</td><td>${r.frec}</td><td>${r.metodo||'<span class="muted">—</span>'}</td><td>${fs}</td><td><span class="pill ${cls}">${dtxt}</span></td></tr>`; }).join('');
  el.innerHTML=`<h3 style="margin:0 0 6px;font-size:14px">Próximas renovaciones y pagos</h3><div class="sub" style="margin-bottom:6px">De las partidas del Presupuesto con fecha de renovación. Rojo = vencida o ≤7 días · ámbar = ≤30 días.</div><div style="overflow:auto"><table><thead><tr><th>Concepto</th><th>Grupo</th><th class="num">Importe</th><th>Frecuencia</th><th>Método</th><th>Próxima</th><th>Aviso</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ===== Proyección con incertidumbre (Monte Carlo) =====
   Simula el valor de la cartera con rendimiento medio = crecCartera y volatilidad histórica
   (del panel de Riesgo). Bandas p10/p50/p90 sobre patrimonio y probabilidad de alcanzar una meta. */
function _mcNormal(){ let u=0,v=0; while(u===0)u=Math.random(); while(v===0)v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function _mcBandSVG(years,p10,p50,p90,det,target){
  const W=700,H=260,padL=54,padR=14,padT=12,padB=26; const n=years.length; if(n<2)return '';
  const allV=p90.concat(det,[target]); let vmax=Math.max.apply(null,allV); let vmin=Math.min.apply(null,p10.concat([0])); if(vmin>0)vmin=0; if(vmax<=vmin)vmax=vmin+1;
  const x=i=> padL+(W-padL-padR)*(i/(n-1));
  const y=v=> padT+(H-padT-padB)*(1-(v-vmin)/(vmax-vmin));
  const line=arr=> arr.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ');
  const bandPts=p90.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')+' '+p10.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).reverse().join(' ');
  const fmtK=v=> Math.abs(v)>=1000?(Math.round(v/1000)+'k'):String(Math.round(v));
  let yl=''; const ticks=4; for(let k=0;k<=ticks;k++){ const v=vmin+(vmax-vmin)*k/ticks; const yy=y(v); yl+=`<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${W-padR}" y2="${yy.toFixed(1)}" stroke="#eef2f7"/><text x="${padL-6}" y="${(yy+3).toFixed(1)}" text-anchor="end" font-size="10" fill="#94a3b8">${fmtK(v)}</text>`; }
  let xl=''; [0,Math.floor((n-1)/2),n-1].forEach(i=>{ xl+=`<text x="${x(i).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="10" fill="#94a3b8">${years[i]}</text>`; });
  const tY=y(target); const tgt=(target>=vmin&&target<=vmax)?`<line x1="${padL}" y1="${tY.toFixed(1)}" x2="${W-padR}" y2="${tY.toFixed(1)}" stroke="#16a34a" stroke-width="1.2" stroke-dasharray="4 3"/><text x="${(W-padR).toFixed(1)}" y="${(tY-4).toFixed(1)}" text-anchor="end" font-size="10" fill="#16a34a">objetivo ${fmtK(target)}</text>`:'';
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">${yl}<polygon points="${bandPts}" fill="#93c5fd" fill-opacity="0.35" stroke="none"/><path d="${line(p90)}" fill="none" stroke="#93c5fd" stroke-width="1"/><path d="${line(p10)}" fill="none" stroke="#93c5fd" stroke-width="1"/><path d="${line(p50)}" fill="none" stroke="#1d4ed8" stroke-width="1.9"/><path d="${line(det)}" fill="none" stroke="#64748b" stroke-width="1.1" stroke-dasharray="5 3"/>${tgt}${xl}</svg>`;
}
function renderProyMonteCarlo(){
  const el=document.getElementById('proyMC'); if(!el)return;
  const _pv=document.getElementById('view-proyeccion'); const _pvHost=_pv&&(_pv.closest('.view')||_pv); if(_pvHost && !_pvHost.classList.contains('active'))return; /* solo si la pestaña está visible (riesgoData es pesado) */
  if(typeof computeProy!=='function'||!DB.config||!DB.config.proyeccion){ el.innerHTML='<div class="muted" style="font-size:12px">Configura la Proyección primero.</div>'; return; }
  const c=DB.config.proyeccion; const base=computeProy(c); if(!base||!base.length){ el.innerHTML=''; return; }
  const card=(l,v,cls)=>`<div class="card"><div class="lbl">${l}</div><div class="val ${cls||''}">${v}</div></div>`;
  const mu=num(c.crecCartera)||0.04; let sigma=null,sigmaSrc='';
  try{ if(typeof riesgoData==='function'){ const R=riesgoData(renderProyMonteCarlo); if(R&&R.ok&&R.volPort>0){ sigma=R.volPort; sigmaSrc='histórica de tu cartera'; } else if(R&&R.loading){ sigma=num(c.mcVol)||0.18; sigmaSrc='estimada '+(sigma*100).toFixed(0)+'% (afinando con tu histórico al cargar cotizaciones…)'; } } }catch(e){}
  if(sigma==null){ sigma=num(c.mcVol)||0.18; sigmaSrc='estimada '+(sigma*100).toFixed(0)+'%'; }
  const years=base.map(r=>r.anio); const S=base.map(r=>num(r.aInversion)); const Ef=base.map(r=>num(r.efectivo));
  const C0=num(c.carteraInicial); const N=years.length; const M=1000;
  const paths=[]; for(let m=0;m<M;m++){ let C=C0; const arr=[C]; for(let i=1;i<N;i++){ const r=mu+sigma*_mcNormal(); C=C*(1+r)+num(S[i-1]); if(C<0)C=0; arr.push(C); } paths.push(arr); }
  const pctl=(sorted,p)=>{ const idx=Math.min(sorted.length-1,Math.max(0,Math.round(p*(sorted.length-1)))); return sorted[idx]; };
  const p10=[],p50=[],p90=[],det=[]; for(let i=0;i<N;i++){ const col=paths.map(pp=>pp[i]+Ef[i]).sort((a,b)=>a-b); p10.push(pctl(col,0.10)); p50.push(pctl(col,0.50)); p90.push(pctl(col,0.90)); det.push(num(base[i].patrimonio)); }
  const defObj=Math.round((det[N-1]||p50[N-1])/10000)*10000; let target=num(c.mcObjetivo); if(!(target>0))target=defObj;
  const finalCol=paths.map(pp=>pp[N-1]+Ef[N-1]); const probFinal=finalCol.filter(v=>v>=target).length/M;
  let anioMed=null; for(let i=0;i<N;i++){ if(p50[i]>=target){ anioMed=years[i]; break; } }
  const _intro=`<div class="mc-intro">En vez de suponer que tu cartera crece <b>exactamente</b> el mismo % cada año (algo que nunca pasa en la realidad), esta simulación genera <b>${M} futuros posibles</b>. En cada uno, la rentabilidad de cada año se <b>sortea al azar</b> alrededor de tu rendimiento medio (${(mu*100).toFixed(1)}%/año), con la <b>volatilidad</b> ${sigmaSrc}. Así no ves un solo número, sino <b>el abanico de resultados probables</b> y <b>cómo de seguro</b> es tu plan.</div>`;
  const mck=(l,v,exp,cls)=>`<div class="mck"><div class="l">${l}</div><div class="v ${cls||''}">${v}</div><div class="exp">${exp}</div></div>`;
  const kb=`<div class="mckpis">`
    +mck('Mediana (p50) '+years[N-1],fmt(p50[N-1]),'El escenario «del medio»: la mitad de los '+M+' futuros acaba por encima y la mitad por debajo. Es tu resultado más representativo (mejor que la media, que la disparan los extremos).')
    +mck('Rango p10–p90 '+years[N-1],fmt(p10[N-1])+' – '+fmt(p90[N-1]),'El 80% central de los escenarios cae aquí. Solo 1 de cada 10 futuros termina peor que el p10, y solo 1 de cada 10 mejor que el p90. Cuanto más ancho, más incertidumbre.')
    +mck('Prob. ≥ objetivo',(probFinal*100).toFixed(0)+'%','Porcentaje de los '+M+' escenarios que llegan a tu patrimonio objetivo al final del horizonte. Por encima del 70% el plan es robusto; por debajo del 40%, arriesgado.',probFinal>=0.7?'pos':(probFinal<0.4?'neg':''))
    +mck('Volatilidad usada',(sigma*100).toFixed(0)+'%','Cuánto oscila tu cartera de un año a otro (desviación típica anual). Se toma de la volatilidad '+sigmaSrc+'. A más volatilidad, más ancho el abanico de resultados.')
    +`</div>`;
  const ctrl=`<div class="mc-ctrl"><label>🎯 Patrimonio objetivo € <input type="number" step="10000" id="mcObjetivo" value="${Math.round(target)}"></label><span class="muted" style="font-size:12px">${anioMed?('La mediana alcanza el objetivo en <b>'+anioMed+'</b>'):'La mediana no alcanza el objetivo en el horizonte'}</span></div>`;
  const legend=`<div class="mc-legend"><span><i style="border-color:#2563eb"></i>Mediana (p50)</span><span><i style="border-color:#93c5fd;border-top-width:9px"></i>Banda p10–p90 (80% central)</span><span><i style="border-color:#94a3b8;border-top-style:dashed"></i>Escenario base</span><span><i style="border-color:#16a34a;border-top-style:dashed"></i>Objetivo</span></div>`;
  el.innerHTML=_intro+kb+ctrl+_mcBandSVG(years,p10,p50,p90,det,target)+legend+`<div class="mc-note">${M} simulaciones. Rendimiento medio anual ${(mu*100).toFixed(1)}% (tu «revalorización de cartera» de la Hipótesis Inicial) y volatilidad ${sigmaSrc}. La banda azul es el 80% central de escenarios (p10–p90), la línea azul la mediana (p50) y la gris discontinua tu escenario base. Incluye tus aportaciones anuales y el efectivo previsto. Es una simulación estadística, <b>no una garantía</b>.</div>`;
  { const _o=document.getElementById('mcObjetivo'); if(_o)_o.addEventListener('change',()=>{ DB.config.proyeccion.mcObjetivo=Math.max(0,num(_o.value)); if(typeof scheduleSave==='function')scheduleSave(); renderProyMonteCarlo(); }); }
}

/* ══════════════════════════════════════════════════════════════════════════
   MODAL Y MOTOR DE DIBUJO COMPARTIDOS  ·  14-ago-2026
   ══════════════════════════════════════════════════════════════════════════
   Los dos graficos pedidos -la evolucion de la cartera y el 1S/1M por empresa-
   necesitan lo mismo: una ventana emergente con X, una linea, ejes, y un tooltip
   que siga al raton. Se hacen SEGUIDOS y sobre una sola pieza a proposito: dos
   motores de dibujo separados acaban dibujando distinto el mismo dato, y ese es
   el fallo que mas caro sale de encontrar (nos paso esta semana con el sello de
   la hora, con la RPD y con el dividendo de las dos carteras).

   El CSS se inyecta desde aqui, con su id, para no tener que tocar index.html.
   Misma tecnica que usa la vista Mi Cartera con `mc-css`.                     */
function _khCSS(){
  if(document.getElementById('kh-graf-css'))return;
  const st=document.createElement('style'); st.id='kh-graf-css';
  st.textContent=`
#kh-modal{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px}
#kh-modal .kh-fondo{position:absolute;inset:0;background:rgba(15,23,42,.55)}
#kh-modal .kh-caja{position:relative;background:#fff;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.28);max-width:860px;width:100%;max-height:92vh;overflow:auto}
#kh-modal .kh-h{display:flex;align-items:flex-start;gap:12px;padding:14px 16px 8px;border-bottom:1px solid #e2e8f0}
#kh-modal .kh-t{font-weight:800;font-size:15px;color:#0f172a;flex:1}
#kh-modal .kh-t small{display:block;font-weight:600;font-size:11.5px;color:#64748b;margin-top:2px}
#kh-modal .kh-x{border:1px solid #e2e8f0;background:#f8fafc;border-radius:8px;width:30px;height:30px;font-size:16px;line-height:1;cursor:pointer;color:#475569;flex:none}
#kh-modal .kh-x:hover{background:#fee2e2;border-color:#fecaca;color:#b91c1c}
#kh-modal .kh-b{padding:12px 16px 16px}
.kh-graf .kh-zoom{font-size:11px;color:#334155;margin-top:8px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:5px 9px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.kh-graf .kh-zoom-off{background:#f8fafc;border-color:#e2e8f0;color:#64748b}
.kh-graf .kh-unzoom{border:1px solid #93c5fd;background:#fff;color:#1d4ed8;border-radius:6px;font-size:11px;padding:2px 8px;cursor:pointer;font-weight:600}
.kh-graf .kh-unzoom:hover{background:#dbeafe}
.kh-graf svg{cursor:crosshair}
.kh-rangos{display:flex;gap:6px;align-items:center;margin-bottom:10px;flex-wrap:wrap}
.kh-rb{border:1px solid #cbd5e1;background:#fff;color:#475569;border-radius:8px;font-size:12px;font-weight:600;padding:4px 12px;cursor:pointer}
.kh-rb:hover{background:#f1f5f9}
.kh-rb.on{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
.kh-ficha{margin-left:auto;font-size:12px;font-weight:600;color:#1d4ed8;text-decoration:none}
.kh-ficha:hover{text-decoration:underline}
.kh-anyo-wrap{display:flex;align-items:center;gap:6px}
.kh-anyo-wrap span{font-size:11.5px;color:#64748b;font-weight:600}
.kh-anyo{border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:8px;font-size:12px;font-weight:700;padding:4px 8px;cursor:pointer}
.kh-anyo:hover{background:#f1f5f9}
.kh-anyo.activo{border-color:#1d4ed8;color:#1d4ed8;background:#eff6ff}
.kh-graf{position:relative}
.kh-graf svg{display:block;width:100%;height:auto;touch-action:none}
.kh-tip{position:absolute;pointer-events:none;background:rgba(15,23,42,.94);color:#fff;font-size:11.5px;line-height:1.5;padding:7px 10px;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.25);white-space:nowrap;opacity:0;transition:opacity .08s,left .12s;z-index:5;max-width:70%}
.kh-tip b{color:#fff}
.kh-tip .kh-tip-c{color:#93c5fd}
.kh-graf .kh-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:#475569;margin-top:8px}
.kh-graf .kh-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.kh-veredicto{margin-top:10px;padding:10px 12px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0;font-size:12.5px;color:#166534;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.kh-veredicto.pierde{background:#fef2f2;border-color:#fecaca;color:#991b1b}
.kh-veredicto b{font-weight:800}
.kh-veredicto .kh-pastilla{margin-left:auto;font-weight:800;font-size:11.5px;padding:3px 9px;border-radius:999px;background:#16a34a;color:#fff}
.kh-veredicto.pierde .kh-pastilla{background:#dc2626}
@media(max-width:600px){#kh-modal{padding:8px}#kh-modal .kh-b{padding:8px 10px 12px}
/* Siete botones de rango tienen que caber en UNA fila de 360px: 7x~40px = 280px. Y el
   enlace a la ficha baja a su propia linea -con margin-left:auto se comia el hueco del
   septimo boton y volvia a partir la barra en tres filas-. */
.kh-rangos{gap:4px}
.kh-rb{padding:4px 8px;font-size:11.5px;border-radius:7px}
.kh-anyo-wrap{order:8;flex-basis:100%;margin-top:4px}
.kh-ficha{margin-left:0;order:9;flex-basis:100%;margin-top:4px}}


`;
  document.head.appendChild(st);
}

/* Abre la ventana y devuelve el elemento donde pintar. Cierra con la X, pulsando
   fuera y con Escape: tres salidas, porque una sola se falla. */
function khModal(titulo, sub){
  _khCSS();
  khModalCerrar();
  const m=document.createElement('div'); m.id='kh-modal';
  m.innerHTML='<div class="kh-fondo" data-khcerrar="1"></div>'
    +'<div class="kh-caja" role="dialog" aria-modal="true"><div class="kh-h">'
    +'<div class="kh-t">'+(titulo||'')+(sub?('<small>'+sub+'</small>'):'')+'</div>'
    +'<button class="kh-x" data-khcerrar="1" title="Cerrar (Esc)" aria-label="Cerrar">✕</button>'
    +'</div><div class="kh-b"></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click',function(e){ if(e.target.closest('[data-khcerrar]'))khModalCerrar(); });
  if(!window._khEsc){ window._khEsc=function(e){ if(e.key==='Escape')khModalCerrar(); };
    document.addEventListener('keydown',window._khEsc); }
  return m.querySelector('.kh-b');
}
function khModalCerrar(){ const m=document.getElementById('kh-modal'); if(m)m.remove(); }

/* Dibuja una linea con eje, tooltip al pasar el raton y marcadores opcionales.
   cfg = { xs:[etiqueta,...], ys:[numero,...], marcas:{indice:'texto'},
           color, fmtY, tip:(i)=>'html', leyenda:[{c,t}], alto }
   Los indices mandan: el eje X es regular -un punto por sesion- igual que el
   resto de graficos de la app. Asi una racha de festivos no abre un hueco.      */
/* [14-ago-2026] EL IMAN DE LOS MARCADORES, Y POR QUE HACE FALTA.
   La evolucion de la cartera tiene una sesion por dia desde 2011: casi 3.700 puntos en
   el ancho de la ventana, o sea 0,2 pixeles por dia. Enganchar el tooltip al dia mas
   cercano al cursor -que es lo normal- dejaba los dias de compra INALCANZABLES: habia
   que acertar en una fraccion de pixel. El dato estaba, pero no habia forma de verlo.
   Asi que si el cursor pasa cerca de un marcador, manda el marcador. Se saca a funcion
   aparte para poder probarlo sin raton ni navegador. */
function _khIndiceEn(vx, n, pl, ancho, marcasIdx, tol){
  let i = Math.round((vx - pl) / (ancho || 1) * (n - 1));
  if(!(i >= 0)) i = 0;
  if(i > n - 1) i = n - 1;
  if(marcasIdx && marcasIdx.length){
    let mejor = -1, dist = Infinity;
    for(let k = 0; k < marcasIdx.length; k++){
      const mi = marcasIdx[k];
      if(!(mi >= 0 && mi <= n - 1)) continue;
      const mx = pl + ancho * (n > 1 ? mi / (n - 1) : 0);
      const d = Math.abs(vx - mx);
      if(d < dist){ dist = d; mejor = mi; }
    }
    if(mejor >= 0 && dist <= (tol == null ? 9 : tol)) return mejor;
  }
  return i;
}
function khGrafLinea(cont, cfg){
  if(!cont)return;
  const xs=cfg.xs||[], ys=(cfg.ys||[]).map(v=>num(v)), n=Math.min(xs.length,ys.length);
  if(n<2){ cont.innerHTML='<div class="empty">No hay suficientes datos para dibujar.</div>'; return; }
  const W=760,H=cfg.alto||320,pl=66,pr=14,pt=14,pb=28, anchoPx=W-pl-pr;
  const eur=cfg.fmtY||(v=>(typeof fmt==='function')?fmt(v):String(Math.round(v)));
  const marcas=cfg.marcas||{};
  const todasMarcas=Object.keys(marcas).map(k=>+k).filter(i=>i>=0&&i<n).sort((a,b)=>a-b);

  /* [14-ago-2026] ZOOM POR ARRASTRE. Mismo gesto que el grafico de cotizacion de la Ficha
     -arrastrar para acercar, doble clic para volver- porque dos gestos distintos para lo
     mismo dentro de la misma app se olvidan los dos. Hace falta de verdad: con 15 anios de
     sesiones, el ultimo ano ocupa un 7% del ancho y ahi es donde estan casi todas las
     compras. `z0`/`z1` son indices sobre la serie COMPLETA; lo que se dibuja es el tramo,
     pero el tooltip sigue hablando en indices globales para no tener que traducir en cada
     sitio que consuma el dato. */
  let z0=0, z1=n-1;
  cont.innerHTML='<div class="kh-graf"></div>';
  const wrap=cont.querySelector('.kh-graf');

  /* [17-ago-2026] EL EJE VERTICAL NO SIEMPRE DEBE ARRANCAR EN CERO.
     El eje iba SIEMPRE de 0 al máximo. Para el valor de la cartera está bien
     —el cero significa algo y recortar la escala exageraría los vaivenes— pero
     es inservible para una cotización a una semana: una acción de 10 € que se
     mueve entre 10,00 y 10,20 ocupaba un 2% del alto del gráfico y salía una
     raya plana. El movimiento estaba; no se veía.
     Con `baseCero:false` el eje se ajusta al tramo VISIBLE —se recalcula también
     al hacer zoom— y se redondea a un paso «bonito» para que las etiquetas no
     salgan con cuatro decimales. Margen del 8% arriba y abajo para que la línea
     no roce los bordes, con un suelo de margen para el caso raro de una serie
     totalmente plana, que si no daría rango 0 y división por cero. */
  /* Escoge el paso de la rejilla. La lista de pasos admisibles es más larga que el
     1-2-5-10 de manual a propósito: con 1-2-5, un recorrido de 4,49 € obliga a saltar
     al paso 2 y el eje se va de 8 a 16, con lo que la línea vuelve a ocupar la mitad
     de lo que podría. Con 1,5 disponible el eje queda 9-15 y se aprovecha un 64%.
     Se prueba de menor a mayor y gana el PRIMERO que cubre el tramo en 4 franjas,
     que son las que dibuja la rejilla. */
  const _KH_PASOS=[1,1.5,2,2.5,3,4,5,6,8];
  function _khEje(lo,hi,fmt){
    const span=(hi-lo)||Math.abs(hi)*0.02||1;
    let e=Math.pow(10,Math.floor(Math.log10(span/4)));
    for(let k=0;k<5;k++,e*=10){
      for(let j=0;j<_KH_PASOS.length;j++){
        const p=_KH_PASOS[j]*e;
        const a=Math.floor(lo/p)*p, b=Math.ceil(hi/p)*p;
        if(!(b>a) || Math.round((b-a)/p)>4) continue;
        /* Segundo filtro, y no es un capricho: en «1 semana» el recorrido puede ser de
           dos céntimos, y con un paso más fino que el céntimo la rejilla salía rotulada
           «10,03 · 10,03 · 10,02 · 10,01 · 10,01» —dos parejas de etiquetas idénticas a
           distinta altura—, que parece un fallo de la app. Como el formateador lo pone
           quien llama, aquí no se puede saber cuántos decimales enseña: se rotula y se
           mira. Si dos etiquetas salen iguales, el paso se descarta y se prueba el
           siguiente, más grueso. */
        if(fmt){
          const et={};
          let repe=false;
          /* Se rotula con la MISMA amplitud con la que se va a dibujar: hay formateadores que
             deciden los decimales según lo apretado que esté el eje (ver `_khEjeK`), así que
             comprobarlos sin ella daría un veredicto sobre unas etiquetas que no son las que
             se verán. */
          for(let g=0;g<=4;g++){ const s=String(fmt(a+(b-a)*g/4, b-a)); if(et[s]){repe=true;break;} et[s]=1; }
          if(repe) continue;
        }
        return {mn:a,mx:b};
      }
    }
    return {mn:lo,mx:hi>lo?hi:lo+1};
  }
  function pinta(){
    const m=z1-z0+1;
    let mn=0, mx=0;
    /* [27-ago-2026] `baseCero:'auto'` — CERO MIENTRAS SE VE TODO, AJUSTADO AL ACERCAR.
       El valor de la cartera es el caso raro en que el cero SI significa algo, asi que la
       vista completa sigue arrancando en 0. Pero al arrastrar para acercar un mes, ese mismo
       eje 0→380k dejaba el tramo ocupando cuatro pixeles: una raya plana que niega el gesto
       que acabas de hacer -has acercado precisamente para ver el detalle-. Con 'auto' el eje
       se recalcula al tramo VISIBLE en cuanto hay zoom y vuelve al cero al soltarlo (doble
       clic o «volver a todo»), asi que la escala comparable no se pierde: se recupera con el
       mismo gesto que la quitó. */
    const _autoEje=(cfg.baseCero===false)||(cfg.baseCero==='auto'&&(z0>0||z1<n-1));
    if(_autoEje){
      mn=Infinity; mx=-Infinity;
      for(let i=z0;i<=z1;i++){ const v=num(ys[i]); if(v<mn)mn=v; if(v>mx)mx=v; }
      if(!isFinite(mn)||!isFinite(mx)){ mn=0; mx=1; }
      const rango=mx-mn;
      const margen=rango>0?rango*0.08:(Math.abs(mx)*0.01||1);
      const eje=_khEje(mn-margen, mx+margen, cfg.fmtEje);
      mn=eje.mn; mx=eje.mx;
    } else {
      for(let i=z0;i<=z1;i++) if(ys[i]>mx)mx=ys[i];
      mx=mx*1.06||1;
    }
    const _amp=(mx-mn)||1;
    const X=i=>pl+anchoPx*(m>1?(i-z0)/(m-1):0), Y=v=>pt+(H-pt-pb)*(1-(num(v)-mn)/_amp);
    let grid='';
    for(let g=0;g<=4;g++){ const gv=mn+_amp*g/4, y=Y(gv);
      grid+='<line x1="'+pl+'" y1="'+y.toFixed(1)+'" x2="'+(W-pr)+'" y2="'+y.toFixed(1)+'" stroke="#eef2f7"/>'
          +'<text x="'+(pl-7)+'" y="'+(y+3).toFixed(1)+'" text-anchor="end" font-size="9" fill="#94a3b8">'+(cfg.fmtEje?cfg.fmtEje(gv,_amp):Math.round(gv/1000)+'k')+'</text>'; }
    let d=''; for(let i=z0;i<=z1;i++) d+=(i===z0?'M':'L')+X(i).toFixed(1)+','+Y(ys[i]).toFixed(1);
    /* [18-ago-2026] SEPARADORES DE SESION, para el detalle de 5 minutos.
       Con varias sesiones pegadas -que es como se leen las cotizaciones: sin los huecos
       de la noche, que ocupan dos tercios del reloj y no cuentan nada- hace falta decir
       donde acaba un dia y empieza el siguiente. Si no, el salto de precio nocturno
       parece un movimiento de la sesion. Se dibuja una linea fina en cada apertura y la
       fecha va ahi, en vez de repartir etiquetas cada N puntos: la referencia util es
       «esto es el martes», no «esto es el punto 240». */
    let xl='', cortes='';
    const _ses=(cfg.sesiones||[]).filter(x=>x.i>z0&&x.i<=z1);
    if((cfg.sesiones||[]).length>1){
      const _vis=(cfg.sesiones||[]).filter(x=>x.i>=z0&&x.i<=z1);
      _vis.forEach(function(x){
        xl+='<text x="'+X(x.i).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="9" fill="#94a3b8">'+x.txt+'</text>'; });
      _ses.forEach(function(x){
        cortes+='<line x1="'+X(x.i).toFixed(1)+'" y1="'+pt+'" x2="'+X(x.i).toFixed(1)+'" y2="'+(H-pb)+'" stroke="#dbe3ec" stroke-dasharray="2 3"/>'; });
    } else {
      const paso=Math.max(1,Math.ceil(m/6));
      /* A `fmtX` se le pasa cuántos puntos se están viendo: es lo único que le falta para poder
         decidir si rotula el año o el día. Sin eso, al acercar un mes el eje repetía «2026»
         seis veces. Los que no lo usan siguen recibiendo el valor en el primer argumento. */
      for(let i=z0;i<=z1;i+=paso) xl+='<text x="'+X(i).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="9" fill="#94a3b8">'+(cfg.fmtX?cfg.fmtX(xs[i],m,n):xs[i])+'</text>';
    }
    const visibles=todasMarcas.filter(i=>i>=z0&&i<=z1);
    let mk=''; visibles.forEach(function(i){
      mk+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(ys[i]).toFixed(1)+'" r="4" fill="#fff" stroke="'+(cfg.colorMarca||'#b45309')+'" stroke-width="2"/>'; });
    /* [17-ago-2026] MÁXIMO Y MÍNIMO DEL TRAMO, con su valor escrito.
       Se calculan sobre lo que se está VIENDO, no sobre la serie entera: si se
       hace zoom, los dos puntos se recolocan al tramo nuevo, que es lo que uno
       espera al acercar. En negro y no en verde/rojo a propósito: en una
       cotización, «más alto» no significa «mejor» —depende de si se compra o se
       vende— y colorearlos insinuaría una lectura que el gráfico no hace.
       Se distinguen de las marcas de compra por la forma: aquí punto relleno,
       allí anillo hueco. */
    /* [27-ago-2026] `extremos:'zoom'` — máximo y mínimo SOLO cuando hay tramo acercado.
       En la vista completa de la cartera el máximo es el último punto (la cartera solo sube) y
       su etiqueta se montaba encima de la raya del máximo intradía, que dice ese mismo número.
       Al acercar un mes, en cambio, es la información que uno busca. */
    let ext='';
    const _verExt=(cfg.extremos===true)||(cfg.extremos==='zoom'&&(z0>0||z1<n-1));
    if(_verExt){
      let iH=z0, iL=z0;
      for(let i=z0;i<=z1;i++){ if(ys[i]>ys[iH])iH=i; if(ys[i]<ys[iL])iL=i; }
      const _pinta=function(i,cual){
        const x=X(i), y=Y(ys[i]);
        /* La etiqueta se aparta del borde: pegada al techo o al suelo del dibujo
           se saldría del viewBox y no se leería. */
        const ty=Math.max(pt+9,Math.min(H-pb-3, y+(cual==='max'?-9:17)));
        let anc='middle', tx=x;
        if(x<pl+44){ anc='start'; tx=pl+1; }
        else if(x>W-pr-44){ anc='end'; tx=W-pr-1; }
        const v=cfg.fmtY?cfg.fmtY(ys[i]):String(ys[i]);
        return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.6" fill="#0f172a" stroke="#fff" stroke-width="1.4"/>'
             + '<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" text-anchor="'+anc+'" font-size="10" font-weight="700" fill="#0f172a">'
             + (cual==='max'?'máx ':'mín ')+v+'</text>';
      };
      ext=_pinta(iH,'max')+(iL!==iH?_pinta(iL,'min'):'');
    }
    /* [18-ago-2026] LINEA DE REFERENCIA HORIZONTAL. Se pide con `linea:{v,txt}` y sirve
       para lo que Carlos queria ver de un vistazo: cuanto falta para el maximo. Se dibuja
       aunque quede fuera del eje -entonces se pega al borde y la etiqueta lo dice-, porque
       «esta por encima de lo que se ve» tambien es informacion. */
    let ref='';
    if(cfg.linea && isFinite(num(cfg.linea.v))){
      const lv=num(cfg.linea.v);
      const fuera=(lv>mx)?1:((lv<mn)?-1:0);
      const ly=Y(fuera>0?mx:(fuera<0?mn:lv));
      const lc=cfg.linea.color||'#b45309';
      /* [27-ago-2026] La etiqueta pasa de la derecha a la IZQUIERDA. En la cartera el máximo
         está SIEMPRE al final —sube— así que el rótulo «máximo intradía …» y la etiqueta «máx …»
         del tramo aterrizaban en el mismo centímetro de esquina y se tachaban entre ellas. A la
         izquierda no hay nada con lo que chocar: la serie arranca abajo. */
      ref='<line x1="'+pl+'" y1="'+ly.toFixed(1)+'" x2="'+(W-pr)+'" y2="'+ly.toFixed(1)+'" '
        + 'stroke="'+lc+'" stroke-width="1.4" stroke-dasharray="6 4"'+(fuera?' opacity=".6"':'')+'/>'
        + '<text x="'+(pl+3)+'" y="'+(ly+(fuera>0?11:-4)).toFixed(1)+'" text-anchor="start" '
        + 'font-size="9.5" font-weight="700" fill="'+lc+'">'
        + (cfg.linea.txt||'')+(fuera>0?' ↑ fuera del tramo':(fuera<0?' ↓ fuera del tramo':''))+'</text>';
    }
    const col=cfg.color||'#16a34a';
    const _ejeNota=(cfg.baseCero==='auto'&&_autoEje)?' · eje ajustado al tramo':'';
    /* [27-ago-2026] La variación PUNTA A PUNTA del tramo acercado. Va aquí y no en la leyenda
       porque la leyenda la compone quien llama, ANTES de que exista el zoom: solo esta barra
       se repinta con cada gesto. Es el número que uno busca al acercar un mes —«¿esto sube o
       baja, y cuánto?»— y sin él hay que leerlo del eje a ojo. */
    let _vt='';
    if(z0>0||z1<n-1){
      const _a=num(ys[z0]), _b=num(ys[z1]);
      if(_a>0&&isFinite(_b)){ const _p=(_b-_a)/_a*100;
        _vt=' · <b style="color:'+(_p>=0?'#15803d':'#b91c1c')+'">'+(_p>=0?'+':'')+_p.toFixed(2).replace('.',',')+'%</b> en el tramo'; }
    }
    const zoomInfo=(z0>0||z1<n-1)
      ? '<div class="kh-zoom">🔍 '+(cfg.fmtX?cfg.fmtX(xs[z0],m,n):xs[z0])+' → '+(cfg.fmtX?cfg.fmtX(xs[z1],m,n):xs[z1])
        +_vt+' · '+m+' de '+n+' sesiones'+_ejeNota+' <button class="kh-unzoom" type="button">volver a todo</button></div>'
      : '<div class="kh-zoom kh-zoom-off">Arrastra sobre el gráfico para acercar una zona · doble clic para volver</div>';
    wrap.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet">'
      +grid
      +cortes
      +ref
      +'<rect class="kh-brush" x="0" y="'+pt+'" width="0" height="'+(H-pt-pb)+'" fill="#3b82f6" opacity=".14" style="display:none"/>'
      +'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2.2" stroke-linejoin="round"/>'
      +mk
      +ext
      +'<line class="kh-cur" x1="0" y1="'+pt+'" x2="0" y2="'+(H-pb)+'" stroke="#94a3b8" stroke-dasharray="3 3" style="opacity:0"/>'
      +'<circle class="kh-pt" r="4" fill="'+col+'" stroke="#fff" stroke-width="2" style="opacity:0"/>'
      +xl+'</svg><div class="kh-tip"></div>'
      +zoomInfo
      +((cfg.leyenda&&cfg.leyenda.length)?('<div class="kh-leg">'+cfg.leyenda.map(l=>'<span><i style="background:'+l.c+'"></i>'+l.t+'</span>').join('')+'</div>'):'');
    enlaza(X,Y,visibles,m);
  }

  function enlaza(X,Y,visibles,m){
    const svg=wrap.querySelector('svg'), cur=svg.querySelector('.kh-cur'),
          pt2=svg.querySelector('.kh-pt'), tip=wrap.querySelector('.kh-tip'),
          brush=svg.querySelector('.kh-brush');
    let arrastre=null;
    const vxDe=ev=>{ const r=svg.getBoundingClientRect(); if(!r.width)return null;
      const cx=(ev.touches&&ev.touches[0]?ev.touches[0].clientX:ev.clientX)-r.left;
      return {vx:cx*W/r.width, r:r}; };
    function mover(ev){
      const q=vxDe(ev); if(!q)return;
      /* el iman trabaja en coordenadas locales del tramo visible */
      const iLocal=_khIndiceEn(q.vx,m,pl,anchoPx,visibles.map(i=>i-z0),cfg.imanPx==null?9:cfg.imanPx);
      const i=z0+iLocal;
      const x=X(i), y=Y(ys[i]);
      cur.setAttribute('x1',x); cur.setAttribute('x2',x); cur.style.opacity=1;
      pt2.setAttribute('cx',x); pt2.setAttribute('cy',y); pt2.style.opacity=1;
      tip.innerHTML=(cfg.tip?cfg.tip(i):(xs[i]+'<br><b>'+eur(ys[i])+'</b>'));
      tip.style.opacity=1;
      /* [14-ago-2026] EL CARTEL SE APARTA, NO PERSIGUE AL CURSOR.
         Antes iba pegado encima del punto y tapaba justo lo que ibas a mirar: la linea,
         el punto y los marcadores de compra vecinos. Ahora se ancla ARRIBA y en la
         esquina CONTRARIA a donde esta el raton, asi que nunca cubre el tramo que estas
         examinando. Se mueve solo cuando cruzas la mitad del grafico -no en cada pixel-,
         que ademas se lee mucho mas tranquilo. */
      const px=x*q.r.width/W, tw=tip.offsetWidth||150;
      const margen=Math.max(8, pl*q.r.width/W + 6);   /* respeta las cifras del eje */
      const izquierda=(px < q.r.width/2);
      tip.style.left=(izquierda ? Math.max(2,q.r.width-tw-8) : margen)+'px';
      tip.style.top='6px';
      if(arrastre&&brush){ const a=Math.min(arrastre.vx,q.vx), b=Math.max(arrastre.vx,q.vx);
        brush.setAttribute('x',Math.max(pl,a)); brush.setAttribute('width',Math.max(0,Math.min(W-pr,b)-Math.max(pl,a)));
        brush.style.display=''; }
    }
    function fuera(){ cur.style.opacity=0; pt2.style.opacity=0; tip.style.opacity=0; }
    svg.addEventListener('mousemove',mover);
    svg.addEventListener('mouseleave',fuera);
    svg.addEventListener('touchstart',mover,{passive:true});
    svg.addEventListener('touchmove',mover,{passive:true});
    svg.addEventListener('touchend',fuera);
    svg.addEventListener('mousedown',function(ev){ const q=vxDe(ev); if(!q)return; arrastre=q; ev.preventDefault(); });
    svg.addEventListener('mouseup',function(ev){
      if(!arrastre)return; const q=vxDe(ev); const a=arrastre; arrastre=null;
      if(brush)brush.style.display='none';
      if(!q)return;
      /* menos de 8 px es un clic, no un arrastre: no se hace zoom sin querer */
      if(Math.abs(q.vx-a.vx)<8)return;
      const iA=z0+_khIndiceEn(Math.min(a.vx,q.vx),m,pl,anchoPx,[],0);
      const iB=z0+_khIndiceEn(Math.max(a.vx,q.vx),m,pl,anchoPx,[],0);
      if(iB-iA<1)return;                 /* un tramo de un solo punto no se puede dibujar */
      z0=iA; z1=iB; pinta();
    });
    svg.addEventListener('dblclick',function(){ if(z0===0&&z1===n-1)return; z0=0; z1=n-1; pinta(); });
    const btn=wrap.querySelector('.kh-unzoom');
    if(btn)btn.addEventListener('click',function(){ z0=0; z1=n-1; pinta(); });
  }

  pinta();
}

/* ── Ventana de evolución de la cartera (14-ago-2026) ──────────────────────
   Se abre desde el cuadro verde «Valor de la cartera» de Mi Cartera.

   El motor de datos YA EXISTÍA: `carteraEvolData()` valora cada fecha con las
   acciones de ESE día, arrastra el último cierre conocido cuando falta una sesión
   y usa el precio vivo en el último punto. Lo único nuevo es la ventana, los
   marcadores de compra y el tooltip.

   Decisión de diseño que conviene no revertir: los importes de compra NO van en un
   segundo eje. Una compra de 20.000 € junto a una cartera de 380.000 se ve plana o
   descuadra la escala. Van como punto sobre la línea y el importe en el tooltip. */
/* [27-ago-2026] Rótulo del eje vertical en miles. Existe porque al acercar un tramo corto el
   `Math.round(v/1000)+'k'` que traía khGrafLinea por defecto rotulaba «379k · 379k · 380k · 380k»
   —dos parejas idénticas a distinta altura, que parece un fallo—. Con un decimal eso no pasa, y
   el «,0» se recorta porque en el histórico completo los pasos son redondos. Además, al pasarlo
   como `fmtEje`, `_khEje` puede comprobar por sí mismo si dos etiquetas salen iguales y engordar
   el paso de la rejilla: ésa es la salvaguarda de verdad. */
function _khEjeK(v, amp){
  /* Con el histórico entero a la vista el eje va de 0 a ~400k: ahí «403k» es exacto de sobra y
     un decimal solo añade ruido. Al acercar un mes el recorrido son 40.000 € y sin decimal
     saldrían dos parejas de etiquetas idénticas. El corte va por la AMPLITUD del eje, no por el
     valor: es la amplitud la que decide cuántas cifras distinguen una raya de la siguiente. */
  const d=(amp!=null&&amp<20000)?1:0;
  return (num(v)/1000).toFixed(d).replace(/\.0$/,'').replace('.',',')+'k';
}
function _khIdxDeFecha(labels, f){
  /* primer índice cuya sesión es >= la fecha pedida; -1 si la fecha es posterior
     a todo (una compra de hoy antes de que haya sesión cerrada, p.ej.) */
  for(let i=0;i<labels.length;i++) if(labels[i]>=f) return i;
  return labels.length?labels.length-1:-1;
}
/* [16-sep-2026] La gemela «hacia atrás»: último índice cuya sesión es <= la fecha pedida.
   Con `_khIdxDeFecha` (primer índice >= fecha) son las dos puntas que hacen falta para
   acotar un AÑO EXACTO en cualquier serie ya ordenada por fecha — el selector de año de
   Mi Cartera y de Khb22 vs IBEX las usa juntas: `_khIdxDeFecha(l,'2022-01-01')` y
   `_khIdxHasta(l,'2022-12-31')`. */
function _khIdxHasta(labels, f){
  let r=-1; for(let i=0;i<labels.length;i++){ if(labels[i]<=f) r=i; else break; }
  return r;
}
/* [16-sep-2026] Los dos desplegables «desde / hasta» del selector de años. Salen idénticos
   en «Desde el principio» y en «Khb22 vs IBEX», así que se pintan en un solo sitio: si
   mañana cambia el aspecto, cambia en los dos a la vez y no en uno solo. `anios` llega ya
   ordenado del más nuevo al más viejo y las dos listas ofrecen LOS MISMOS años —los que
   tienen datos en la serie—, para que no se pueda pedir un tramo vacío. */
function _khSelAnios(anios, desde, hasta, activo){
  const op=function(v,sel){ return '<option value="'+v+'"'+(v===sel?' selected':'')+'>'+v+'</option>'; };
  const cls='kh-anyo'+(activo?' activo':'');
  return '<div class="kh-anyo-wrap"><span>Años:</span>'
    +'<select class="'+cls+'" data-khanio="d"><option value="">— desde —</option>'
    +anios.map(function(a){ return op(a,desde); }).join('')+'</select>'
    +'<span style="font-size:11.5px;color:#64748b;font-weight:700">–</span>'
    +'<select class="'+cls+'" data-khanio="h"><option value="">— hasta —</option>'
    +anios.map(function(a){ return op(a,hasta); }).join('')+'</select></div>';
}
/* Acomoda el par al tocar UNA de las dos puntas, en vez de dejar un rango imposible y
   quejarse: si eliges un «desde» posterior al «hasta» que había, el «hasta» se mueve
   contigo. Vaciar cualquiera de los dos es «ver todo». Devuelve [desde, hasta] ordenados. */
function _khRangoAnios(cual, val, desde, hasta){
  if(cual==='h'){ hasta=val; if(!hasta) return ['','']; if(!desde||desde>hasta) desde=hasta; }
  else          { desde=val; if(!desde) return ['','']; if(!hasta||hasta<desde) hasta=desde; }
  return [desde,hasta];
}
function _khComprasPorDia(){
  const ops=(typeof _allOps==='function'?_allOps():[]).filter(o=>o&&o.fecha&&o.tipo!=='venta');
  const m={};
  ops.forEach(function(o){
    const f=(o.fecha||'').slice(0,10); if(!f)return;
    const acc=num(o.acciones), pr=num(o.precio);
    (m[f]=m[f]||[]).push({t:(o.ticker||'').toUpperCase(), acc:acc, pr:pr, eur:acc*pr});
  });
  return m;
}
/* [18-ago-2026] Dos vistas de lo mismo, con el mismo boton que el grafico por empresa:
   TODO (cierres diarios desde la primera operacion) y las ULTIMAS SESIONES con el detalle
   de 5 minutos. La segunda existe desde que `mcSerieIntraCartera()` sabe valorar la cartera
   instante a instante; hoy son 6 sesiones y seran 10 cuando el archivo se llene. */
let _khVistaCartera='todo';
/* [16-sep-2026] Selector de año de «Desde el principio». MISMO DÍA, segunda vuelta: pasa de
   ser UN año a ser un RANGO «desde / hasta», dos desplegables en vez de uno. La razón de
   elegir un rango y no una lista donde marcar años sueltos: un rango de años es contiguo
   por definición, así que la condición de «años seguidos» se cumple sola y no hay nada que
   validar ni ningún aviso de error que enseñar. Con desde===hasta se comporta exactamente
   como antes, así que el año suelto no se pierde. */
let _khAnioTodo='', _khAnioTodoH='';
let _khCompPeriodo='3m', _khCompPeso='pond', _khCompAnio='', _khCompAnioH='';

/* Gráfico de DOS líneas en % (Khb22 vs IBEX), rebasadas a 0% en el inicio del tramo visible.
   Hermano de khGrafLinea, no una modificación suya: khGrafLinea lo usan media docena de sitios
   (Ficha, Tesis, Kanban, este mismo modal) y aquí la naturaleza del dato es otra — dos series
   en % en vez de una en €, y el eje se recalcula CADA VEZ que cambias de tramo, no solo al
   hacer zoom. Mismo gesto de arrastrar/soltar y doble clic que ya conoces, para no aprender
   nada nuevo. */
function khGrafDual(cont, cfg){
  if(!cont) return;
  const labels=cfg.labels||[], full1=cfg.ys1||[], full2=cfg.ys2||[], nAll=labels.length;
  if(nAll<2){ cont.innerHTML='<div class="empty">No hay suficientes datos para dibujar.</div>'; return; }
  const W=760,H=300,pl=48,pr=14,pt=16,pb=26, aw=W-pl-pr, ah=H-pt-pb;
  let z0=cfg.z0!=null?cfg.z0:0, z1=cfg.z1!=null?cfg.z1:nAll-1;
  cont.innerHTML='<div class="kh-graf"></div>';
  const wrap=cont.querySelector('.kh-graf');

  function pinta(){
    const m=z1-z0+1;
    const b1=full1[z0]||1, b2=full2[z0]||1;
    const r1=[],r2=[];
    for(let i=z0;i<=z1;i++){ r1.push((full1[i]/b1-1)*100); r2.push((full2[i]/b2-1)*100); }
    let mn=Math.min(0,...r1,...r2), mx=Math.max(0,...r1,...r2);
    const margen=(mx-mn)*0.12||1; mn-=margen; mx+=margen;
    const X=i=>pl+aw*(m>1?i/(m-1):0), Y=v=>pt+ah*(1-(v-mn)/(mx-mn));
    let grid='';
    for(let g=0;g<=4;g++){ const gv=mn+(mx-mn)*g/4, y=Y(gv);
      grid+='<line x1="'+pl+'" y1="'+y.toFixed(1)+'" x2="'+(W-pr)+'" y2="'+y.toFixed(1)+'" stroke="#eef2f7"/>'
        +'<text x="'+(pl-6)+'" y="'+(y+3).toFixed(1)+'" text-anchor="end" font-size="9" fill="#94a3b8">'+gv.toFixed(1)+'%</text>'; }
    if(mn<0&&mx>0){ const y0=Y(0);
      grid+='<line x1="'+pl+'" y1="'+y0.toFixed(1)+'" x2="'+(W-pr)+'" y2="'+y0.toFixed(1)+'" stroke="#cbd5e1" stroke-dasharray="4 3"/>'; }
    const path=arr=>arr.map((v,i)=>(i===0?'M':'L')+X(i).toFixed(1)+','+Y(v).toFixed(1)).join('');
    let xl=''; const paso=Math.max(1,Math.ceil(m/7));
    for(let i=0;i<m;i+=paso){ const s=String(labels[z0+i]);
      xl+='<text x="'+X(i).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="9" fill="#94a3b8">'
        +(m>400?s.slice(0,4):(s.slice(8,10)+'/'+s.slice(5,7)))+'</text>'; }
    let marcas=''; const mk=cfg.marcas||{};
    for(let i=z0;i<=z1;i++){ if(mk[i]) marcas+='<circle cx="'+X(i-z0).toFixed(1)+'" cy="'+Y(r1[i-z0]).toFixed(1)+'" r="4" fill="#fff" stroke="#b45309" stroke-width="2"/>'; }
    const zoomInfo=(z0>0||z1<nAll-1)
      ? '<div class="kh-zoom">🔍 '+m+' de '+nAll+' sesiones <button class="kh-unzoom" type="button">volver a todo</button></div>'
      : '<div class="kh-zoom kh-zoom-off">Arrastra sobre el gráfico para acercar una zona · doble clic para volver</div>';
    wrap.innerHTML='<svg viewBox="0 0 '+W+' '+H+'">'+grid
      +'<rect class="kh-brush" x="0" y="'+pt+'" width="0" height="'+(H-pt-pb)+'" fill="#3b82f6" opacity=".14" style="display:none"/>'
      +'<path d="'+path(r2)+'" fill="none" stroke="'+(cfg.color2||'#2563eb')+'" stroke-width="2.2"/>'
      +'<path d="'+path(r1)+'" fill="none" stroke="'+(cfg.color1||'#16a34a')+'" stroke-width="2.4"/>'
      +marcas+xl+'</svg>'
      +zoomInfo
      +'<div class="kh-leg"><span><i style="background:'+(cfg.color1||'#16a34a')+'"></i>'+(cfg.nombre1||'Serie 1')+'</span>'
      +'<span><i style="background:'+(cfg.color2||'#2563eb')+'"></i>'+(cfg.nombre2||'Serie 2')+'</span>'
      +(cfg.marcas?'<span><i style="background:#fff;border:2px solid #b45309"></i>Día con compra</span>':'')+'</div>';
    enlaza(X,m);
    if(typeof cfg.onZoom==='function') cfg.onZoom(z0,z1);
  }

  function enlaza(X,m){
    const svg=wrap.querySelector('svg'), brush=svg.querySelector('.kh-brush');
    let arrastre=null;
    const vxDe=ev=>{ const r=svg.getBoundingClientRect(); if(!r.width)return null;
      const cx=(ev.touches&&ev.touches[0]?ev.touches[0].clientX:ev.clientX)-r.left;
      return {vx:cx*W/r.width}; };
    svg.addEventListener('mousedown',function(ev){ const q=vxDe(ev); if(!q)return; arrastre=q; ev.preventDefault(); });
    svg.addEventListener('mousemove',function(ev){
      if(!arrastre)return; const q=vxDe(ev); const brush2=svg.querySelector('.kh-brush'); if(!q||!brush2)return;
      const a=Math.min(arrastre.vx,q.vx), b=Math.max(arrastre.vx,q.vx);
      brush2.setAttribute('x',Math.max(pl,a)); brush2.setAttribute('width',Math.max(0,Math.min(W-pr,b)-Math.max(pl,a)));
      brush2.style.display='';
    });
    svg.addEventListener('mouseup',function(ev){
      if(!arrastre)return; const q=vxDe(ev); const a=arrastre; arrastre=null;
      const brush2=svg.querySelector('.kh-brush'); if(brush2)brush2.style.display='none';
      if(!q)return;
      if(Math.abs(q.vx-a.vx)<8)return;
      const iA=_khIndiceEn(Math.min(a.vx,q.vx),m,pl,aw,[],0);
      const iB=_khIndiceEn(Math.max(a.vx,q.vx),m,pl,aw,[],0);
      if(iB-iA<1)return;
      z1=z0+iB; z0=z0+iA; pinta();
    });
    svg.addEventListener('dblclick',function(){ if(z0===0&&z1===nAll-1)return; z0=0; z1=nAll-1; pinta(); });
    const btn=wrap.querySelector('.kh-unzoom');
    if(btn)btn.addEventListener('click',function(){ z0=0; z1=nAll-1; pinta(); });
  }

  pinta();
}

function mcAbrirGrafCartera(){
  const cont=khModal('Evolución de la cartera',
                     'Valor de la cartera · los puntos son días de compra');
  if(!cont)return;
  cont.innerHTML='<div class="kh-rangos"></div><div class="kh-hueco"></div>';
  const barra=cont.querySelector('.kh-rangos'), hueco=cont.querySelector('.kh-hueco');
  const VISTAS=[['todo','Desde el principio'],['intra','Últimas sesiones (5 min)'],['comparar','Khb22 vs IBEX']];
  const SUBS={
    todo:'Valor de la cartera · los puntos son días de compra',
    intra:'Cartera cada 5 minutos · detalle de las últimas sesiones',
    comparar:'Tu índice Khb22 frente al IBEX 35 · los puntos son días de compra'
  };

  /* El maximo intradia registrado: la linea contra la que se mide «cuanto falta». Sale de
     `DB.maxIntra`, que 28-micartera.js va acumulando sesion a sesion. */
  function maxIntra(){
    try{
      const reg=(DB&&DB.maxIntra)||{}; const fs=Object.keys(reg);
      if(!fs.length) return null;
      let mf=fs[0]; fs.forEach(function(f){ if(reg[f].v>reg[mf].v) mf=f; });
      return {v:reg[mf].v, f:mf, h:reg[mf].h};
    }catch(e){ return null; }
  }

  function pinta(){
    barra.innerHTML=VISTAS.map(v=>'<button type="button" class="kh-rb'+(v[0]===_khVistaCartera?' on':'')
      +'" data-khr="'+v[0]+'">'+v[1]+'</button>').join('');
    const _sub=cont.closest('#kh-modal')?cont.closest('#kh-modal').querySelector('.kh-t small'):null;
    if(_sub) _sub.textContent=SUBS[_khVistaCartera]||SUBS.todo;
    if(_khVistaCartera==='intra'){ pintaIntra(); return; }
    if(_khVistaCartera==='comparar'){ pintaComparar(); return; }
    pintaTodo();
  }

  function pintaIntra(){
    const s=(typeof mcSerieIntraCartera==='function')?mcSerieIntraCartera():null;
    if(!s){
      hueco.innerHTML='<div class="muted" style="font-size:12px">Cargando el detalle de 5 minutos…<br>'
        +'Si no aparece, es que las empresas de la cartera todavía no tienen serie archivada '
        +'(<b>datos/series/</b> del repo, rama <b>datos</b>).</div>';
      if(typeof khCargarSerie5==='function'){
        setTimeout(function(){ if(document.body.contains(hueco)&&_khVistaCartera==='intra') pinta(); }, 1200);
      }
      return;
    }
    const eur=v=>(typeof fmt==='function')?fmt(v):String(Math.round(v));
    const dd=iso=>{ const p=String(iso).slice(0,10).split('-'); return p.length===3?(p[2]+'/'+p[1]):iso; };
    const hhmm=x=>String(x).slice(11,16);
    const MI=maxIntra();
    const ini=s.ys[0], fin=s.ys[s.ys.length-1];
    const varPct=(ini>0)?((fin-ini)/ini*100):null;
    const leg=[{c:'#16a34a',t:'Cartera cada 5 minutos'+(varPct==null?'':(' · '+(varPct>=0?'+':'')+varPct.toFixed(2)+'% en el tramo'))}];
    if(MI){
      const dist=(MI.v>0)?((MI.v-fin)/MI.v*100):0;
      leg.push({c:'#b45309', t:'Máximo intradía '+eur(MI.v)+' ('+dd(MI.f)+' '+MI.h+') · '
        +(dist<=0.005?'estás en máximos':('estás un '+dist.toFixed(2).replace('.',',')+'% por debajo'))});
    }
    if(s.parcial) leg.push({c:'#94a3b8', t:'Sin detalle de 5 minutos: '+s.sinSerie.join(', ')
      +' (valorados a su cierre del día)'});
    khGrafLinea(hueco,{
      baseCero:false, extremos:true, sesiones:s.sesiones,
      xs:s.xs, ys:s.ys, color:'#16a34a', alto:330,
      fmtX:hhmm, fmtEje:eur, fmtY:eur,
      /* La fecha va EN la etiqueta a propósito. El máximo sale de `DB.maxIntra`, que guarda
         todas las sesiones registradas, mientras que el dibujo solo enseña las que quedan en
         el archivo. En cuanto la ventana ruede, la raya seguirá marcando un máximo de un día
         que ya no aparece en el eje: sin la fecha, el punto negro «máx» del tramo visible y
         la raya se leerían como el mismo dato, y son dos cosas distintas. */
      linea: MI?{v:MI.v, txt:'máximo intradía '+eur(MI.v)+' · '+dd(MI.f)}:null,
      tip:i=>'<b>'+eur(s.ys[i])+'</b><br>'+dd(s.xs[i])+' · '+hhmm(s.xs[i]),
      leyenda:leg
    });
  }

  function pintaTodo(){
  const d=(typeof carteraEvolData==='function')?carteraEvolData(pinta):null;
  if(!d||d.empty){ hueco.innerHTML='<div class="empty">Todavía no hay operaciones registradas.</div>'; return; }
  if(d.loading){ hueco.innerHTML='<div class="muted" style="font-size:12px">Cargando cotizaciones del repo… (necesita conexión)</div>'; return; }

  const labelsFull=d.labels||[], ysFull=d.valor||[];
  /* [16-sep-2026] SELECTOR DE AÑO. Esta vista no tenía ni un botón: solo el arrastre, y con
     15 años de histórico un año entero cabe en un puñado de píxeles. Los años salen de la
     propia serie -del más antiguo con operaciones al actual-, y elegir uno RECORTA los
     mismos `labels`/`valor` de siempre antes de pasarlos a `khGrafLinea`: no hace falta
     tocar ese motor -lo usan Ficha, Tesis y Kanban- para nada de esto. */
  const anios=[...new Set(labelsFull.map(function(l){ return l.slice(0,4); }))].sort(function(a,b){ return b-a; });
  const enAnio=!!_khAnioTodo && anios.indexOf(_khAnioTodo)>=0
             && !!_khAnioTodoH && anios.indexOf(_khAnioTodoH)>=0;
  const rotAnios=enAnio?(_khAnioTodo===_khAnioTodoH?_khAnioTodo:(_khAnioTodo+'–'+_khAnioTodoH)):'';
  hueco.innerHTML=(anios.length?('<div style="margin-bottom:8px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
    +_khSelAnios(anios,_khAnioTodo,_khAnioTodoH,enAnio)
    +(enAnio?'<button type="button" class="kh-rb" data-khanioreset>Ver todo</button>':'')+'</div>') : '')
    +'<div class="kh-hueco-graf"></div>';
  const elG=hueco.querySelector('.kh-hueco-graf');

  let i0=0, i1=labelsFull.length-1;
  /* El tramo se acota con la punta de CADA desplegable: 1 de enero del primero, 31 de
     diciembre del último. Con un solo año las dos puntas son el mismo y sale lo de antes. */
  if(enAnio){ i0=_khIdxDeFecha(labelsFull,_khAnioTodo+'-01-01'); i1=_khIdxHasta(labelsFull,_khAnioTodoH+'-12-31'); if(i1<i0)i1=i0; }
  const labels=labelsFull.slice(i0,i1+1), ys=ysFull.slice(i0,i1+1);
  /* [16-sep-2026] LO APORTADO Y LOS DIVIDENDOS, en el tooltip de cada día. `carteraEvolData`
     ya venía calculando las dos series para el gráfico del Panel y aquí no las miraba nadie:
     no hay cálculo nuevo ni descarga nueva, solo se recortan igual que `valor`.
     Son ACUMULADAS DESDE EL PRINCIPIO, así que al elegir un tramo de años siguen diciendo
     «hasta esta fecha» y no «dentro del tramo» — que es lo que se pidió.
     Qué es exactamente `aport`: dinero NETO salido del bolsillo. Las compras suman y las
     ventas restan a su precio de venta, así que una posición cerrada EN PÉRDIDA deja dentro
     la parte que no volvió (Telefónica: entraron 6.973 €, volvieron 1.782 €, quedan 5.191 €).
     Es lo correcto para «cuánto de mi nómina está puesto ahí»: ese dinero salió y no volvió.
     El límite honesto de la cifra: si alguna compra se pagó con dividendos cobrados, aquí
     cuenta como dinero propio, porque la operación no guarda de dónde salió el efectivo.
     DECIDIDO EL 16-sep-2026, NO REVERTIR SIN PREGUNTAR: `aport` son acciones × precio y NADA
     MÁS — las COMISIONES SE QUEDAN FUERA a propósito. El panel de «Posiciones cerradas» sí
     las descuenta, así que las dos pantallas no cuadran al céntimo y eso ES lo acordado: son
     366,64 € en las 35 operaciones del histórico, un 0,19 % de lo aportado, y meterlas obliga
     a mover también la línea «Aportado» del gráfico del Panel, que come de este mismo
     cálculo. Se prefirió no tocar lo que ya funcionaba. */
  const aportFull=d.aport||[], valdivFull=d.valdiv||[];
  const aport=aportFull.slice(i0,i1+1), valdiv=valdivFull.slice(i0,i1+1);
  const pc1=function(x){ return (x>=0?'+':'')+x.toFixed(1).replace('.',',')+'%'; };
  const compras=_khComprasPorDia();
  const marcas={};
  const porIdx={};
  Object.keys(compras).forEach(function(f){
    /* [16-sep-2026] Con el histórico completo esto nunca fallaba: toda compra cae DENTRO
       de `labels`, porque esa serie nace de las propias operaciones. Al recortar por año,
       una compra de OTRO año queda fuera de rango, y `_khIdxDeFecha` no devuelve -1 para
       eso -su «no encontrado» es «se acabó la serie, te doy el último índice»-. Sin este
       guardián, una compra de 2024 se enganchaba al último día visible de 2023. */
    if(!labels.length || f<labels[0] || f>labels[labels.length-1]) return;
    const i=_khIdxDeFecha(labels,f); if(i<0)return;
    marcas[i]=1;
    (porIdx[i]=porIdx[i]||[]).push.apply(porIdx[i],compras[f]);
  });
  const dd=iso=>{ const p=String(iso).slice(0,10).split('-'); return p.length===3?(p[2]+'/'+p[1]+'/'+p[0]):iso; };
  const eur=v=>(typeof fmt==='function')?fmt(v):String(Math.round(v));

  /* El mismo dato del tooltip para el ÚLTIMO día visible, pero sin tener que buscarlo con el
     ratón: la pregunta de fondo -«cuánto dinero mío hay puesto ahí y cuánto ha rendido»- se
     contesta de un vistazo. Va la última de la leyenda para no empujar a las de arriba. */
  function _resLeg(){
    const j=ys.length-1; if(j<0) return [];
    const ap=num(aport[j]); if(!(ap>0)) return [];
    const plus=ys[j]-ap, div=(valdiv[j]!=null)?(valdiv[j]-ys[j]):0, tot=plus+div;
    return [{c:'#94a3b8', t:'A '+dd(labels[j])+' · dinero tuyo puesto '+eur(ap)
      +' · ganado por precio '+(plus>=0?'+':'')+eur(plus)+' ('+pc1(plus/ap*100)+')'
      +(div>0?(' · dividendos cobrados '+eur(div)+' · ganado en total '+pc1(tot/ap*100)):'')}];
  }
  const _MI=maxIntra();
  khGrafLinea(elG,{
    xs:labels, ys:ys, marcas:marcas, color:'#16a34a', colorMarca:'#b45309', alto:330,
    /* Ver khGrafLinea: cero mientras se ve todo el histórico, ajustado al tramo al hacer zoom.
       Con un AÑO concreto ya recortado a mano, se pide el mismo eje «ajustado, con máx/mín»
       que da un arrastre manual -es exactamente lo que este selector viene a sustituir-. */
    baseCero: enAnio?false:'auto', extremos: enAnio?true:'zoom', fmtY:eur, fmtEje:_khEjeK,
    linea:_MI?{v:_MI.v, txt:'máximo intradía '+eur(_MI.v)+' · '+dd(_MI.f)}:null,
    /* Año mientras se ve el histórico entero; día/mes/año en cuanto el tramo baja de ~2 años
       de sesiones, que es cuando «2026 · 2026 · 2026» deja de decir nada. */
    fmtX:function(iso,m){ const s=String(iso);
      return (m!=null&&m<=520)?(s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(2,4)):s.slice(0,4); },
    tip:function(i){
      let h='<b>'+eur(ys[i])+'</b><br>'+dd(labels[i]);
      /* [16-sep-2026] Los rótulos, en la segunda vuelta. «Revalorización» y «Con dividendos»
         se leían como si una de las dos filas RESTARA el dividendo de lo pagado, y no es eso:
         EL DIVIDENDO NUNCA TOCA «Dinero tuyo puesto». Las tres filas de abajo son un sumando,
         otro sumando y su suma. Y los dos porcentajes se miden sobre la MISMA base -el dinero
         propio- porque el dividendo es fruto de la inversión, no ahorro. */
      const ap=num(aport[i]);
      if(ap>0){
        const plus=ys[i]-ap, div=(valdiv[i]!=null)?(valdiv[i]-ys[i]):0, tot=plus+div;
        h+='<br><span class="kh-tip-c">Dinero tuyo puesto '+eur(ap)+'</span>'
          +'<br>· Ganado por precio '+(plus>=0?'+':'')+eur(plus)+' ('+pc1(plus/ap*100)+')';
        if(div>0) h+='<br>· Dividendos cobrados '+eur(div)
          +'<br>· <b>Ganado en total '+(tot>=0?'+':'')+eur(tot)+' ('+pc1(tot/ap*100)+')</b>';
      }
      const c=porIdx[i];
      if(c&&c.length){
        h+='<br><span class="kh-tip-c">'+(c.length===1?'Compra':(c.length+' compras'))+'</span>';
        c.slice(0,6).forEach(function(x){
          h+='<br>· '+x.t+' — '+x.acc+' × '+eur(x.pr)+' = <b>'+eur(x.eur)+'</b>';
        });
        if(c.length>6) h+='<br>· … y '+(c.length-6)+' más';
      }
      return h;
    },
    leyenda:[{c:'#16a34a',t:'Valor de la cartera'+(enAnio?(' · '+(_khAnioTodo===_khAnioTodoH?'año ':'años ')+rotAnios):'')},
             {c:'#b45309',t:'Día con compra — pasa cerca del punto y se imanta'}]
             .concat(_MI?[{c:'#b45309',t:'La raya de puntos es el máximo intradía registrado: '+eur(_MI.v)}]:[])
             .concat(_resLeg())
  });
  Array.prototype.forEach.call(hueco.querySelectorAll('[data-khanio]'),function(sel){
    sel.addEventListener('change',function(e){
      const r=_khRangoAnios(e.target.getAttribute('data-khanio'), e.target.value, _khAnioTodo, _khAnioTodoH);
      _khAnioTodo=r[0]; _khAnioTodoH=r[1]; pintaTodo();
    });
  });
  const btnR=hueco.querySelector('[data-khanioreset]');
  if(btnR) btnR.addEventListener('click',function(){ _khAnioTodo=''; _khAnioTodoH=''; pintaTodo(); });
  }

  /* [15-sep-2026] Khb22 vs IBEX: no es el valor en euros, es cuánto han subido de precio
     TUS acciones frente al IBEX a secas, con el reparto real que tenías en cada momento.
     Botones de periodo + el selector de reparto, y el cartel de abajo dice quién ganó. */
  const PERIODOS_COMP=[['1s','1 Sem',5],['1m','1 Mes',21],['3m','3 Meses',63],['1a','1 Año',252],['todo','Todo',0]];
  function pintaComparar(){
    const d=(typeof khb22Serie==='function')?khb22Serie(pinta):null;
    if(!d||d.empty){ hueco.innerHTML='<div class="empty">Todavía no hay operaciones registradas.</div>'; return; }
    if(d.loading){ hueco.innerHTML='<div class="muted" style="font-size:12px">Cargando cotizaciones del repo… (necesita conexión)</div>'; return; }
    if(d.sinIbex){ hueco.innerHTML='<div class="muted" style="font-size:12px">Sin cierre del IBEX en el repo (precios/IBEX.json) — no se puede comparar.</div>'; return; }

    const n=d.labels.length;
    hueco.innerHTML='<div class="kh-rangos" id="khCompPer"></div>'
      +'<div class="kh-rangos" id="khCompPeso" style="margin-top:-2px"></div>'
      +'<div id="khCompGraf"></div>'
      +'<div class="kh-veredicto" id="khCompVer"></div>'
      +'<div class="muted" style="font-size:11px;margin-top:8px;font-style:italic">Reparto ponderado reconstruido con tu historial real de compras/ventas de cada momento — no el reparto de hoy aplicado hacia atrás.</div>';
    const elP=hueco.querySelector('#khCompPer'), elW=hueco.querySelector('#khCompPeso'),
          elG=hueco.querySelector('#khCompGraf'), elV=hueco.querySelector('#khCompVer');

    /* [16-sep-2026] El año exacto se suma como una forma más de elegir tramo, junto a los
       botones de periodo — no lo sustituye, porque «3 meses» o «1 semana» no tienen un año
       que valga. Los años salen de la propia serie de `khb22Serie`, así que nunca ofrece uno
       sin datos. */
    const aniosComp=[...new Set(d.labels.map(function(l){ return l.slice(0,4); }))].sort(function(a,b){ return b-a; });
    const enAnioComp=!!_khCompAnio && aniosComp.indexOf(_khCompAnio)>=0
                  && !!_khCompAnioH && aniosComp.indexOf(_khCompAnioH)>=0;
    elP.innerHTML=PERIODOS_COMP.map(p=>'<button type="button" class="kh-rb'+((p[0]===_khCompPeriodo&&!enAnioComp)?' on':'')
      +'" data-khcp="'+p[0]+'">'+p[1]+'</button>').join('')
      +(aniosComp.length?_khSelAnios(aniosComp,_khCompAnio,_khCompAnioH,enAnioComp):'');
    elW.innerHTML=
      '<button type="button" class="kh-rb'+(_khCompPeso==='pond'?' on':'')+'" data-khcw="pond">Ponderado por posición</button>'
      +'<button type="button" class="kh-rb'+(_khCompPeso==='glob'?' on':'')+'" data-khcw="glob">Global (igual peso)</button>';

    const serieKhb=d[_khCompPeso];
    let z0, z1=n-1;
    if(enAnioComp){ z0=_khIdxDeFecha(d.labels,_khCompAnio+'-01-01'); z1=_khIdxHasta(d.labels,_khCompAnioH+'-12-31'); if(z1<z0)z1=z0; }
    else { const preset=PERIODOS_COMP.find(p=>p[0]===_khCompPeriodo); z0=(preset&&preset[2]>0)?Math.max(0,n-1-preset[2]):0; }
    const dd=iso=>{ const p=String(iso).slice(0,10).split('-'); return p.length===3?(p[2]+'/'+p[1]+'/'+p[0]):iso; };

    function pintaVer(a,b){
      const fKhb=(serieKhb[b]/serieKhb[a]-1)*100, fIbex=(d.ibex[b]/d.ibex[a]-1)*100, dif=fKhb-fIbex, gana=dif>=0;
      elV.className='kh-veredicto'+(gana?'':' pierde');
      elV.innerHTML='🔍 '+dd(d.labels[a])+' → '+dd(d.labels[b])
        +' · Khb22 <b>'+(fKhb>=0?'+':'')+fKhb.toFixed(1).replace('.',',')+'%</b>'
        +' · IBEX <b>'+(fIbex>=0?'+':'')+fIbex.toFixed(1).replace('.',',')+'%</b>'
        +'<span class="kh-pastilla">'+(gana?'Khb22 gana':'El IBEX gana')+' por '+Math.abs(dif).toFixed(1).replace('.',',')+' puntos</span>';
    }

    khGrafDual(elG,{
      labels:d.labels, ys1:serieKhb, ys2:d.ibex, marcas:d.marcas, z0:z0, z1:z1,
      color1:'#16a34a', color2:'#2563eb', nombre1:'Khb22 (tus acciones)', nombre2:'IBEX 35',
      onZoom:pintaVer
    });

    elP.addEventListener('click',function(e){ const b=e.target.closest('[data-khcp]'); if(!b)return;
      _khCompPeriodo=b.getAttribute('data-khcp'); _khCompAnio=''; _khCompAnioH=''; pintaComparar(); });
    elP.addEventListener('change',function(e){ const s=e.target.closest('[data-khanio]'); if(!s)return;
      const r=_khRangoAnios(s.getAttribute('data-khanio'), s.value, _khCompAnio, _khCompAnioH);
      _khCompAnio=r[0]; _khCompAnioH=r[1]; pintaComparar(); });
    elW.addEventListener('click',function(e){ const b=e.target.closest('[data-khcw]'); if(!b)return;
      _khCompPeso=b.getAttribute('data-khcw'); pintaComparar(); });
  }

  barra.addEventListener('click',function(e){
    const b=e.target.closest('[data-khr]');
    if(b){ _khVistaCartera=b.getAttribute('data-khr'); pinta(); }
  });
  pinta();
}

/* ── Gráfico 1S/1M por empresa (14-ago-2026) ───────────────────────────────
   Se abre al pulsar la tarjeta de una empresa en Mi Cartera. Y por eso el TICKER
   pasa a ser el enlace a la Ficha: si la tarjeta entera abriera la Ficha, como
   hasta hoy, no quedaría sitio para el gráfico. Dos destinos, dos zonas de clic.

   Capa 1 (esta): cierres diarios de `precios/TICKER.json`, que la app ya se baja
   para la cartera — no hay ninguna descarga nueva. El último punto es el precio
   vivo de hoy cuando lo hay.
   Capa 2 (pendiente): las barras de 5 minutos, cuando el archivado lleve días
   corriendo. Se enchufa aquí sin tocar nada de lo de arriba.                    */
/* [14-ago-2026] «2 semanas» esta puesto a medida del archivo: se guardan 10 SESIONES,
   que son exactamente dos semanas de bolsa. Asi el rango cubre todo el detalle de 5
   minutos que va a existir y ni un dia mas -pedir mas seria pedir un detalle que no
   esta-. Se piden 16 dias de calendario porque en 14 caben dos fines de semana y se
   quedarian nueve sesiones. */
/* [17-ago-2026] «1 año» son 366 días de calendario, no 252 sesiones: el corte se hace
   por FECHA sobre el archivo de cierres, así que hay que pedir calendario. Sirve para
   leer de un vistazo el máximo y el mínimo de 52 semanas, que es la referencia con la
   que se mira si un precio está caro o barato dentro de su propio año. El archivo de
   `precios/` guarda desde 2011, o sea que el dato está: solo faltaba pedirlo. */
/* [20-ago-2026] SIETE RANGOS, Y LA ETIQUETA VA POR DUPLICADO.
   Cada entrada es [clave, etiqueta corta, dias de calendario, etiqueta larga]. La corta es
   la del boton -en el movil siete botones con «2 semanas» escrito entero se parten en tres
   filas- y la larga es la que se lee en la leyenda, donde si hay sitio y «5A» a secas no
   dice nada. Se usan las MISMAS abreviaturas que el grafico de la Ficha (1S/1M/3M/1A/5A/Max)
   para no tener dos graficos de la misma app hablando idiomas distintos.
   «Max» lleva 0 dias A PROPOSITO: es la senal de «no recortes», no un numero grande. Ver
   `_khSerieValor`, donde un Infinity daria una fecha invalida y vaciaria la serie entera. */
const _KH_RANGOS=[['1s','1S',8,'1 semana'],['2s','2S',16,'2 semanas'],['1m','1M',31,'1 mes'],['3m','3M',92,'3 meses'],['1a','1A',366,'1 año'],['5a','5A',1827,'5 años'],['max','Máx',0,'todo el histórico']];
/* [18-ago-2026] EL DETALLE DE 5 MINUTOS. `actualizar_intradia.py` viene archivando desde
   el 14-ago un fichero por empresa con las ultimas 10 sesiones a barras de 5 minutos
   -unas 102 por sesion, de 09:00 a 17:25-. Se recogia y no lo leia nadie.
   Vive en la rama `datos` del repo, NO en la raiz de la web, asi que la ruta relativa que
   usa `precios/` no sirve: hay que ir a raw, con la misma cadena y la misma regla que el
   intradia de 01-core.js -el `?t=` solo en las fuentes REMOTAS, porque es contra la cache
   de la CDN y en la local no gana nada-.
   Solo existe para las 25 empresas con analisis completo; para el resto la respuesta es un
   404 legitimo y los rangos cortos siguen pintando cierres diarios. */
const _khSerie5Cache={};
const _KH_S5_FUENTES=[
  'https://raw.githubusercontent.com/chernanzfinanzas-gif/economia-domestica/datos/series/',
  'series/'
];
/* Sesiones de 5 minutos que cubre cada rango corto. Diez es lo que guarda el archivo. */
const _KH_S5_SESIONES={'1s':5,'2s':10};

function khCargarSerie5(t){
  t=(t||'').toUpperCase();
  if(!t) return Promise.resolve(null);
  if(_khSerie5Cache[t]!==undefined) return Promise.resolve(_khSerie5Cache[t]);
  /* [18-ago-2026] UN FALLO DE RED NO SE CACHEA COMO SI FUERA UN «NO EXISTE».
     La primera version guardaba `null` en cuanto algo fallaba, y ese null se quedaba para
     toda la sesion. El 18-ago le paso a SANTANDER —la posicion mas grande— por un tropiezo
     de red: su serie estaba perfectamente en el repo, pero la app la dio por inexistente,
     valoro SAN a su cierre plano toda la sesion y el maximo intradia de la cartera bajo de
     380.923 a 380.454. Se distingue por eso: un 404 es un «no existe» de verdad -esa
     empresa no esta entre las 25- y se cachea; cualquier otra cosa es un tropiezo y se
     reintenta a la siguiente. */
  /* [18-ago-2026 · segunda pasada] Y ADEMAS SE REINTENTA UNA VEZ.
     Arreglado lo del cache, el 18-ago fallo SANTANDER en una carga y VISCOFAN en la
     siguiente, las dos con su serie perfectamente publicada. Que caiga uno DISTINTO cada
     vez no es mala suerte: son nueve descargas lanzadas a la vez contra el mismo servidor y
     alguna se queda por el camino. Un reintento con medio segundo de espera resuelve el
     tropiezo sin serializar las nueve, que seria pagar lentitud siempre por un fallo que es
     ocasional. El 404 no se reintenta: esa empresa no esta y no va a aparecer. */
  let i=0, hubo404=false, huboFallo=false, reintentos=1;
  function intenta(){
    if(i>=_KH_S5_FUENTES.length){
      if(huboFallo && reintentos>0){
        reintentos--; i=0; huboFallo=false;
        return new Promise(res=>setTimeout(res,500)).then(intenta);
      }
      if(hubo404 && !huboFallo) _khSerie5Cache[t]=null;   /* no existe: no se vuelve a pedir */
      return Promise.resolve(null);
    }
    const u=_KH_S5_FUENTES[i++]+t+'.json';
    const remota=u.indexOf('//')>=0;
    return fetch(remota?(u+'?t='+Date.now()):u,{cache:'no-store'})
      .then(r=>{ if(r&&r.ok) return r.json();
                 if(r&&r.status===404) hubo404=true; else huboFallo=true;
                 return null; })
      .then(j=>{ if(j&&j.dias){ _khSerie5Cache[t]=j; return j; } return intenta(); })
      .catch(()=>{ huboFallo=true; return intenta(); });
  }
  return intenta();
}

function _khDDMM(iso){ const p=String(iso).slice(0,10).split('-'); return p.length===3?(p[2]+'/'+p[1]):iso; }

/* Funcion PURA: se le da el fichero ya leido y devuelve lo que hay que pintar. Separada
   de la descarga a proposito, para poder probarla sin red. */
function khTramo5(serie, sesiones){
  if(!serie || !serie.dias) return null;
  const fechas=Object.keys(serie.dias).sort().slice(-Math.max(1, sesiones||1));
  const xs=[], ys=[], ses=[];
  fechas.forEach(function(f){
    const barras=serie.dias[f]||[], ini=xs.length;
    for(let k=0;k<barras.length;k++){
      const b=barras[k]; if(!b||b.length<2) continue;
      const v=num(b[1]); if(!(v>0)) continue;
      xs.push(f+' '+b[0]); ys.push(v);
    }
    /* La sesion solo cuenta si ha aportado algo: un dia festivo viene con la lista vacia
       y no debe dejar ni separador ni etiqueta. */
    if(xs.length>ini) ses.push({i:ini, txt:_khDDMM(f)});
  });
  return xs.length>1 ? {xs:xs, ys:ys, sesiones:ses, nSesiones:ses.length} : null;
}

let _khRangoValor='1m';
let _khAnioValor='';   /* [16-sep-2026] selector de año — vacío = manda el rango de arriba */

/* [20-ago-2026] DIEZMADO DE LOS TRAMOS LARGOS.
   «Max» son ~4.000 cierres y el dibujo mide 760 px de ancho: mas de ~1.500 puntos no pintan
   un solo pixel nuevo, pero si obligan al navegador a rehacer un polyline de 4.000 vertices
   en cada gesto de zoom, que es donde se nota en el movil.
   Se conservan SIEMPRE el primero, el ultimo y los indices del maximo y del minimo. Sin esa
   salvaguarda el diezmado se comeria justo los picos -lo unico que se mira a cinco anios- y
   la leyenda de «Max/Min del tramo» daria una cifra que no esta en el dibujo. */
const _KH_MAXPTS=1500;
function _khDiezmar(xs, ys){
  const n=Math.min(xs.length, ys.length);
  if(n<=_KH_MAXPTS) return {xs:xs, ys:ys};
  let iH=0, iL=0;
  for(let i=1;i<n;i++){ if(ys[i]>ys[iH])iH=i; if(ys[i]<ys[iL])iL=i; }
  const paso=Math.ceil(n/_KH_MAXPTS), keep=new Uint8Array(n);
  for(let i=0;i<n;i+=paso) keep[i]=1;
  keep[0]=1; keep[n-1]=1; keep[iH]=1; keep[iL]=1;
  const rx=[], ry=[];
  for(let i=0;i<n;i++) if(keep[i]){ rx.push(xs[i]); ry.push(ys[i]); }
  return {xs:rx, ys:ry};
}

function _khSerieValor(t, dias){
  t=(t||'').toUpperCase();
  const pj=(typeof _precioCache!=='undefined'&&_precioCache)?_precioCache[t]:null;
  const filas=(pj&&pj.data)?pj.data:[];
  if(!filas.length) return null;
  /* dias=0 -> «Max»: no se recorta nada. OJO: aqui NO vale un Infinity ni un numero
     enorme «por si acaso» -Date.now()-Infinity da Invalid Date, el corte sale
     'NaN-NaN-NaN' y como los digitos ordenan por debajo de la 'N' se descartarian
     TODAS las filas: grafico vacio sin un solo error en consola-. */
  let cISO='';
  if(dias>0){
    const corte=new Date(Date.now()-dias*86400000);
    cISO=corte.getFullYear()+'-'+String(corte.getMonth()+1).padStart(2,'0')+'-'+String(corte.getDate()).padStart(2,'0');
  }
  let xs=[],ys=[];
  for(let i=0;i<filas.length;i++){
    const f=filas[i]; if(!f||f.length<2)continue;
    if(cISO&&String(f[0])<cISO)continue;
    const v=num(f[1]); if(!(v>0))continue;
    xs.push(String(f[0])); ys.push(v);
  }
  /* El precio vivo de hoy: solo si es MAS reciente que el ultimo cierre guardado.
     Si `precios/` ya trae la sesion de hoy -porque se subio el cierre del Excel-,
     se sustituye el valor, no se anade un punto duplicado con la misma fecha. */
  const v0=((typeof DB!=='undefined'&&DB.valores)?DB.valores[t]:null)||{};
  const lp=num(v0.precioActual), lf=(v0.precioFecha||'');
  if(lp>0&&lf){
    if(!xs.length||lf>xs[xs.length-1]){ xs.push(lf); ys.push(lp); }
    else if(lf===xs[xs.length-1]){ ys[ys.length-1]=lp; }
  }
  if(!xs.length) return null;
  const d=_khDiezmar(xs,ys);
  return {xs:d.xs, ys:d.ys, nBrutos:xs.length, diezmado:d.xs.length<xs.length};
}

/* [16-sep-2026] SELECTOR DE AÑO. Arrastrar para acercar a un año exacto es impreciso —con
   varios años de histórico, un año entero puede ocupar un puñado de píxeles del gráfico—.
   Estas dos funciones son las gemelas de `_khSerieValor` y de la lista de rangos, pero
   acotadas por CALENDARIO (1 de enero a 31 de diciembre) en vez de «los últimos N días
   desde hoy». Un año de cierres diarios son ~250 filas, muy por debajo de `_KH_MAXPTS`:
   no hace falta diezmar, así que un año sale siempre a resolución diaria completa. */
function _khAniosDe(t){
  t=(t||'').toUpperCase();
  const pj=(typeof _precioCache!=='undefined'&&_precioCache)?_precioCache[t]:null;
  const filas=(pj&&pj.data)?pj.data:[];
  const s=new Set();
  filas.forEach(function(f){ if(f&&f[0]) s.add(String(f[0]).slice(0,4)); });
  return [...s].sort(function(a,b){ return b-a; });
}
function _khSerieValorAnio(t, anio){
  t=(t||'').toUpperCase();
  const pj=(typeof _precioCache!=='undefined'&&_precioCache)?_precioCache[t]:null;
  const filas=(pj&&pj.data)?pj.data:[];
  if(!filas.length) return null;
  const c0=anio+'-01-01', c1=anio+'-12-31';
  let xs=[],ys=[];
  for(let i=0;i<filas.length;i++){
    const f=filas[i]; if(!f||f.length<2)continue;
    const fecha=String(f[0]); if(fecha<c0||fecha>c1)continue;
    const v=num(f[1]); if(!(v>0))continue;
    xs.push(fecha); ys.push(v);
  }
  /* El precio vivo solo entra si «hoy» cae DENTRO del año pedido: mirar un año pasado con
     el precio de hoy pegado al final sería mentir sobre cuándo pasó. */
  const v0=((typeof DB!=='undefined'&&DB.valores)?DB.valores[t]:null)||{};
  const lp=num(v0.precioActual), lf=(v0.precioFecha||'');
  if(lp>0&&lf&&lf>=c0&&lf<=c1){
    if(!xs.length||lf>xs[xs.length-1]){ xs.push(lf); ys.push(lp); }
    else if(lf===xs[xs.length-1]){ ys[ys.length-1]=lp; }
  }
  if(!xs.length) return null;
  const d=_khDiezmar(xs,ys);
  return {xs:d.xs, ys:d.ys, nBrutos:xs.length, diezmado:d.xs.length<xs.length};
}

function mcAbrirGrafValor(t){
  t=(t||'').toUpperCase(); if(!t)return;
  const v0=((typeof DB!=='undefined'&&DB.valores)?DB.valores[t]:null)||{};
  /* [20-ago-2026] El nombre salia SIEMPRE de DB.valores, que solo tiene lo que esta o
     estuvo en cartera. Desde Tesis o el Kanban se abre el grafico de empresas que aun no
     has comprado y el titulo quedaba en el ticker pelado: se cae a Analisis. */
  let nom=v0.nombre||'';
  if(!nom){ try{ const _a=(DB.analisis||[]).find(x=>(x.ticker||'').toUpperCase()===t); if(_a&&_a.nombre)nom=_a.nombre; }catch(e){} }
  if(!nom)nom=t;
  const sello=(typeof _mcSelloDe==='function')?_mcSelloDe(t):null;
  const cont=khModal(nom+' <span style="color:#64748b;font-weight:700">· '+t+'</span>',
                     'Cotización de cierre'+(sello?(' · último precio: '+String(sello.txt).replace(/<[^>]+>/g,'')):''));
  if(!cont)return;
  cont.innerHTML='<div class="kh-rangos"></div><div class="kh-hueco"></div>';
  const barra=cont.querySelector('.kh-rangos'), hueco=cont.querySelector('.kh-hueco');

  function pinta(){
    const anios=_khAniosDe(t);
    const enAnio=!!_khAnioValor && anios.indexOf(_khAnioValor)>=0;
    barra.innerHTML=_KH_RANGOS.map(r=>'<button type="button" class="kh-rb'+((r[0]===_khRangoValor&&!enAnio)?' on':'')+'" data-khr="'+r[0]+'" title="'+r[3]+'">'+r[1]+'</button>').join('')
      +(anios.length?('<div class="kh-anyo-wrap"><span>Año:</span><select class="kh-anyo'+(enAnio?' activo':'')+'" data-khanio>'
        +'<option value="">— año —</option>'+anios.map(a=>'<option value="'+a+'"'+(a===_khAnioValor?' selected':'')+'>'+a+'</option>').join('')
        +'</select></div>') : '')
      +'<a class="kh-ficha" href="#" data-khficha="'+t+'">Ver la ficha de '+t+' ↗</a>';
    const cfg=_KH_RANGOS.find(r=>r[0]===_khRangoValor)||_KH_RANGOS[2];   /* el de reserva es «1M», no el segundo de la lista */

    /* [20-ago-2026] LOS CIERRES SE PIDEN AQUI SI NO ESTAN.
       `_khSerieValor` lee de `_precioCache` y devuelve null si ese ticker no se ha pedido
       nunca. En Mi Cartera venian precargados (`cargarPreciosCartera`), pero desde Tesis o
       el Kanban no los pide nadie y el grafico salia con «Sin cotizaciones en este tramo»:
       el dato estaba en el repo, no en memoria, y el mensaje culpaba al tramo. Con esto el
       boton se puede soltar en cualquier vista sin precargar nada antes. */
    /* [17-oct-2026] Tambien si la cache guarda un FALLO anterior (null / sin datos): ver
       _precioDebePedir en 03-inversiones.js. Era el «AMS sin cotizacion de 1M en adelante». */
    if(typeof _precioCache!=='undefined' && (typeof _precioDebePedir==='function' ? _precioDebePedir(t) : _precioCache[t]===undefined)){
      hueco.innerHTML='<div class="muted" style="font-size:12px">Cargando los cierres de '+t+'…</div>';
      fetch('precios/'+t+'.json',{cache:'no-store'})
        .then(function(r){ return r.ok?r.json():null; })
        .catch(function(){ return null; })
        .then(function(j){ _precioCache[t]=j; if(document.body.contains(hueco)) pinta(); });
      return;
    }

    /* [18-ago-2026] Los dos rangos cortos se leen con el DETALLE DE 5 MINUTOS cuando lo
       hay. Antes «1 semana» eran cinco puntos -cinco cierres- y no se podia ver nada
       dentro de la semana; ahora son unas 500 barras. «1 mes» y «1 año» siguen con
       cierres diarios: ahi el intradia ni cabe ni aporta.
       Solo las 25 con analisis completo tienen serie; para el resto se cae a cierres y
       se DICE, en vez de enseñar cinco puntos sin explicar por que.
       [16-sep-2026] Con un AÑO concreto seleccionado el detalle de 5 minutos no pinta nada
       -ese archivo solo guarda las ultimas sesiones-, asi que se desactiva sin mas. */
    const quiere5=!enAnio && _KH_S5_SESIONES[_khRangoValor]>0;
    if(quiere5 && _khSerie5Cache[t]===undefined){
      hueco.innerHTML='<div class="muted" style="font-size:12px">Cargando el detalle de 5 minutos de '+t+'…</div>';
      khCargarSerie5(t).then(function(){ if(document.body.contains(hueco)) pinta(); });
      return;
    }
    const s5=quiere5 ? khTramo5(_khSerie5Cache[t], _KH_S5_SESIONES[_khRangoValor]) : null;
    const s = s5 || (enAnio ? _khSerieValorAnio(t,_khAnioValor) : _khSerieValor(t,cfg[2]));
    if(!s||s.xs.length<2){
      hueco.innerHTML='<div class="muted" style="font-size:12px">Sin cotizaciones de '+t+' en este tramo. '
        +'Prueba con <b>Máx</b>, o comprueba que la empresa está en <b>precios/</b> del repo.</div>';
      return;
    }
    const prec=x=>(Math.round(num(x)*10000)/10000).toFixed(2)+' €';
    const dd=iso=>{ const p=String(iso).slice(0,10).split('-'); return p.length===3?(p[2]+'/'+p[1]):iso; };
    const hhmm=x=>String(x).slice(11,16);
    const ini=s.ys[0], fin=s.ys[s.ys.length-1];
    const varPct=(ini>0)?((fin-ini)/ini*100):null;
    /* Máximo y mínimo del tramo completo, con su fecha, para la leyenda. Los puntos
       del dibujo los recalcula `khGrafLinea` sobre lo que se ve, así que al hacer
       zoom pueden discrepar: por eso la leyenda dice de qué periodo habla. */
    let iH=0, iL=0;
    for(let i=0;i<s.ys.length;i++){ if(s.ys[i]>s.ys[iH])iH=i; if(s.ys[i]<s.ys[iL])iL=i; }
    const rec=enAnio ? ('año '+_khAnioValor)
                 : (s5 ? (s5.nSesiones+(s5.nSesiones===1?' sesión':' sesiones'))
                       : ((_khRangoValor==='1a')?'52 semanas':cfg[3]));
    const anioTxt=enAnio ? _khAnioValor : cfg[3];
    const cuando=x=>s5 ? (dd(x)+' '+hhmm(x)) : (dd(x)+'/'+String(x).slice(2,4));
    const _leyenda=[
      {c:'#2563eb',t:(s5?'Cotización cada 5 minutos':'Cierre diario')
                  +(varPct==null?'':(' · '+anioTxt+': '+(varPct>=0?'+':'')+varPct.toFixed(1)+'%'))},
      {c:'#0f172a',t:'Máx '+prec(s.ys[iH])+' ('+cuando(s.xs[iH])+') · Mín '+prec(s.ys[iL])+' ('+cuando(s.xs[iL])+') · '+rec}
    ];
    if(quiere5 && !s5) _leyenda.push({c:'#94a3b8', t:'Sin detalle de 5 minutos para '+t+': se dibujan cierres diarios'});
    /* [20-ago-2026] A CINCO ANIOS EL DIVIDENDO YA NO ES UN DETALLE.
       Los cierres de `precios/` son BRUTOS (auto_adjust=False): el dia ex-dividendo el
       precio cae por el importe repartido y ahi se queda. A un mes es ruido; a cinco anios
       o al maximo, una ENG o una MAP salen planas o cayendo cuando su retorno total fue
       claramente positivo, y eso ya no es un matiz: es leer el grafico al reves. El modal
       no tiene la linea «c/div» -esa vive en el grafico de la Ficha-, asi que como minimo
       se dice, en vez de dejar que la lectura equivocada pase por buena. */
    if(!enAnio && (_khRangoValor==='5a'||_khRangoValor==='max')){
      _leyenda.push({c:'#db2777', t:'Cierres brutos, SIN dividendo: a este plazo una empresa de renta parece plana aunque su retorno total no lo sea. La línea «c/div» está en el gráfico de la Ficha.'});
    }
    if(s.diezmado) _leyenda.push({c:'#cbd5e1', t:'Dibujo aligerado: '+s.xs.length+' puntos de '+s.nBrutos+' sesiones (se conservan el máximo, el mínimo y los extremos del tramo)'});
    khGrafLinea(hueco,{
      /* Una cotización NO se lee contra el cero: se lee contra sí misma. Ver la
         nota de `khGrafLinea`. El gráfico del valor de la cartera sí conserva el
         cero, y por eso esto es una opción y no el comportamiento por defecto. */
      baseCero:false, extremos:true,
      sesiones: s5 ? s5.sesiones : null,
      xs:s.xs, ys:s.ys, color:'#2563eb', alto:300,
      fmtX: s5 ? hhmm : dd, fmtEje:prec, fmtY:prec,
      tip:i=>'<b>'+prec(s.ys[i])+'</b><br>'+(s5?(dd(s.xs[i])+' · '+hhmm(s.xs[i])):(dd(s.xs[i])+'/'+String(s.xs[i]).slice(0,4))),
      leyenda:_leyenda
    });
  }
  /* Se pide ya, aunque el rango por defecto sea «1 mes»: si luego pulsa «1 semana» el
     fichero suele estar, y no se ve el «Cargando…». */
  khCargarSerie5(t);
  barra.addEventListener('click',function(e){
    const b=e.target.closest('[data-khr]');
    if(b){ _khRangoValor=b.getAttribute('data-khr'); _khAnioValor=''; pinta(); return; }
    const f=e.target.closest('[data-khficha]');
    if(f){ e.preventDefault(); khModalCerrar();
      if(typeof abrirFicha==='function') abrirFicha(f.getAttribute('data-khficha')); }
  });
  barra.addEventListener('change',function(e){
    const s=e.target.closest('[data-khanio]');
    if(!s)return;
    _khAnioValor=s.value; pinta();
  });
  pinta();
}

/* [20-ago-2026] UN SOLO ENGANCHE PARA TODA LA APP.
   `mcAbrirGrafValor` se llama asi por donde nacio, pero no pertenece a Mi Cartera: abre un
   modal, y un modal no es de ninguna vista. En vez de repetir un manejador en cada sitio
   que quiera el boton -Tesis, Kanban, y manana Radar o Universo-, se escucha UNA vez en
   `document` y cualquier vista se apunta poniendo `data-khgraf="TICKER"` en el elemento.
   Anadir el grafico a una pestana nueva pasa a ser un atributo, no codigo.
   El stopPropagation es por el Kanban: alli el boton vive dentro de una tarjeta que tiene
   sus propios clics (desplegar, mover de columna) y no queremos disparar los dos. */
if(typeof document!=='undefined' && !window._khGrafBound){
  window._khGrafBound=true;
  document.addEventListener('click',function(e){
    const b=(e.target&&e.target.closest)?e.target.closest('[data-khgraf]'):null;
    if(!b)return;
    const t=(b.getAttribute('data-khgraf')||'').toUpperCase();
    if(!t)return;
    e.preventDefault(); e.stopPropagation();
    if(typeof mcAbrirGrafValor==='function') mcAbrirGrafValor(t);
  });
}
