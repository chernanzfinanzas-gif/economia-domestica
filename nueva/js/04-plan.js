let _sort={};
function sortToggle(t,k){ const c=_sort[t]||{}; if(c.k===k)c.dir=(c.dir===1?-1:1); else { c.k=k; c.dir=-1; } _sort[t]=c; }
function sortArrow(t,k){ const c=_sort[t]||{}; return c.k===k?(c.dir===1?' ▲':' ▼'):''; }
function sortApply(t,arr,g){ const c=_sort[t]; if(!c||!c.k||!g[c.k])return arr; const f=g[c.k]; return arr.slice().sort((a,b)=>{ let va=f(a),vb=f(b); if(typeof va==='string'||typeof vb==='string')return c.dir*String(va==null?'':va).localeCompare(String(vb==null?'':vb)); va=(va==null||isNaN(va))?-Infinity:va; vb=(vb==null||isNaN(vb))?-Infinity:vb; return c.dir*(va-vb); }); }
document.addEventListener('click',e=>{ const h=e.target.closest&&e.target.closest('[data-sortk]'); if(!h)return; sortToggle(h.dataset.sorttbl,h.dataset.sortk); const fn={ranking:(typeof renderRanking==='function'?renderRanking:null),cartera:(typeof renderInv==='function'?renderInv:null),analisis:(typeof renderAnalisis==='function'?renderAnalisis:null),pos:(typeof renderPOS==='function'?renderPOS:null)}[h.dataset.sorttbl]; if(fn)fn(); });
const _RANK_ORD=[['divAno','Dividendo / año'],['cobr','Dividendos cobrados'],['bal','Balance'],['totPct','Revalorización total'],['pesoValor','Peso en cartera'],['valor','Valor de mercado']];
function renderRanking(){
  const el=$('#rankTabla'); if(!el)return;
  const agg={}; (typeof invPositions==='function'?invPositions():[]).forEach(p=>{ if(p.acciones<=0.0001)return; const t=(p.ticker||'').toUpperCase(); const a=agg[t]=agg[t]||{ticker:t,nombre:p.nombre,sh:0,cost:0}; a.sh+=p.acciones; a.cost+=p.acciones*p.precioCompra; });
  let rows=Object.values(agg).map(a=>{ const v=(DB.valores||{})[a.ticker]||{}; const divAcc=num(v.divAccion), cot=num(v.precioActual); const pm=a.sh?a.cost/a.sh:0; const divAno=a.sh*divAcc, valor=a.sh*cot, cobr=divCobrados(a.ticker), bal=valor-a.cost+cobr;
    return {ticker:a.ticker,nombre:v.nombre||a.nombre,sh:a.sh,cost:a.cost,divAcc,cot,pm,divAno,valor,cobr,bal,yoc:pm?divAcc/pm:0,reval:a.cost?valor/a.cost-1:0,divPct:a.cost?cobr/a.cost:0,totPct:a.cost?bal/a.cost:0}; });
  if(!rows.length){ el.innerHTML='<div class="empty">Sin posiciones en cartera.</div>'; $('#rankKpis').innerHTML=''; return; }
  const T={divAno:0,cost:0,cobr:0,valor:0,bal:0}; rows.forEach(r=>{T.divAno+=r.divAno;T.cost+=r.cost;T.cobr+=r.cobr;T.valor+=r.valor;T.bal+=r.bal;});
  rows.forEach(r=>{ r.pesoDiv=T.divAno?r.divAno/T.divAno:0; r.pesoCoste=T.cost?r.cost/T.cost:0; r.pesoValor=T.valor?r.valor/T.valor:0; r.pesoBal=T.bal?r.bal/T.bal:0; });
  const _g={ticker:r=>r.ticker,sh:r=>r.sh,pm:r=>r.pm,yoc:r=>r.yoc,divAcc:r=>r.divAcc,divAno:r=>r.divAno,pesoDiv:r=>r.pesoDiv,cost:r=>r.cost,cobr:r=>r.cobr,cot:r=>r.cot,valor:r=>r.valor,bal:r=>r.bal,reval:r=>r.reval,divPct:r=>r.divPct,totPct:r=>r.totPct,pesoCoste:r=>r.pesoCoste,pesoValor:r=>r.pesoValor,pesoBal:r=>r.pesoBal};
  const ordK=(_sort['ranking']&&_sort['ranking'].k)?_sort['ranking'].k:'divAno';
  rows=(_sort['ranking']&&_sort['ranking'].k)?sortApply('ranking',rows,_g):rows.sort((a,b)=>b.divAno-a.divAno);
  const pct=x=>(x*100).toFixed(1)+'%';
  // selector de orden (sobre todo para móvil)
  const selOpts=_RANK_ORD.map(o=>`<option value="${o[0]}"${o[0]===ordK?' selected':''}>${o[1]}</option>`).join('');
  const inSel=_RANK_ORD.some(o=>o[0]===ordK);
  const rk=$('#rankOrden'); if(rk){ rk.innerHTML=selOpts+(inSel?'':`<option value="${ordK}" selected>columna: ${ordK}</option>`); }
  const _sh=(k,l,c)=>`<th class="${c||''}" data-sorttbl="ranking" data-sortk="${k}" style="cursor:pointer" title="Ordenar">${l}${sortArrow('ranking',k)}</th>`; const head='<tr>'+_sh('ticker','Empresa','l')+_sh('divAno','Div/año')+_sh('pesoDiv','Peso div')+_sh('yoc','YoC')+_sh('valor','Valor')+_sh('bal','Balance')+_sh('totPct','Total%')+'</tr>';
  const body=rows.map(r=>`<tr class="mt-row"><td class="emp"><span class="mt-arw">▶</span><b class="rank-tk" data-ficha="${r.ticker}" style="cursor:pointer;color:var(--brand)">${r.ticker}</b> <span style="font-weight:600;color:#334155;font-size:11px">${r.nombre||''}</span></td><td class="mt-pos"><b>${fmt(r.divAno)}</b></td><td><span class="mt-pill b">${pct(r.pesoDiv)}</span></td><td>${pct(r.yoc)}</td><td>${fmt(r.valor)}</td><td><span class="${r.bal>=0?'mt-pos':'mt-neg'}" style="font-weight:700">${r.bal>=0?'+':''}${fmt(r.bal)}</span></td><td><span class="mt-pill ${r.totPct>=0?'g':'r'}">${pct(r.totPct)}</span></td></tr><tr class="mt-det"><td colspan="7"><div class="mt-nums">${_mtNum('Títulos',r.sh)}${_mtNum('P. medio',fmt(r.pm))}${_mtNum('Div/acción',fmt(r.divAcc))}${_mtNum('Coste',fmt(r.cost))}${_mtNum('Dividendos cobrados',fmt(r.cobr),'mt-pos')}${_mtNum('Cotización',fmt(r.cot))}${_mtNum('Revalorización',pct(r.reval),r.reval>=0?'mt-pos':'mt-neg')}${_mtNum('Div acum. %',pct(r.divPct),'mt-pos')}${_mtNum('%Coste',pct(r.pesoCoste))}${_mtNum('%Valor',pct(r.pesoValor))}${_mtNum('%Balance',pct(r.pesoBal))}</div></td></tr>`).join('');
  const foot=`<tr class="mt-sub"><td class="l">TOTAL</td><td class="mt-pos"><b>${fmt(T.divAno)}</b></td><td>100%</td><td>${pct(T.cost?T.divAno/T.cost:0)}</td><td>${fmt(T.valor)}</td><td class="${T.bal>=0?'mt-pos':'mt-neg'}">${T.bal>=0?'+':''}${fmt(T.bal)}</td><td><span class="mt-pill ${T.bal>=0?'g':'r'}">${pct(T.cost?T.bal/T.cost:0)}</span></td></tr>`;
  // móvil: tarjeta por empresa (respeta el orden elegido)
  const ordLbl=(_RANK_ORD.find(o=>o[0]===ordK)||[,''])[1];
  const mcards=rows.map(r=>`<div class="lcard"><div class="lc-h"><div class="tk" data-ficha="${r.ticker}" style="cursor:pointer">${r.ticker} <span class="nm">${r.nombre||''}</span></div><div class="ty">${pct(r.pesoDiv)}<span>peso div</span></div></div><div class="lc-row"><span class="pl pos">${fmt(r.divAno)}</span> <span class="muted">div/año</span> · YoC <b>${pct(r.yoc)}</b> · <b class="${r.totPct>=0?'pos':'neg'}">${pct(r.totPct)}</b> <span class="muted">total</span></div><div class="lg"><div class="m"><span>Títulos</span><b>${r.sh}</b></div><div class="m"><span>P.medio</span><b>${fmt(r.pm)}</b></div><div class="m"><span>Div/acc</span><b>${fmt(r.divAcc)}</b></div><div class="m"><span>Valor</span><b>${fmt(r.valor)}</b></div><div class="m"><span>Balance</span><b class="${r.bal>=0?'pos':'neg'}">${r.bal>=0?'+':''}${fmt(r.bal)}</b></div><div class="m"><span>Reval.</span><b class="${r.reval>=0?'pos':'neg'}">${pct(r.reval)}</b></div><div class="m"><span>Cobrado</span><b class="pos">${fmt(r.cobr)}</b></div><div class="m"><span>Div%</span><b class="pos">${pct(r.divPct)}</b></div></div></div>`).join('');
  const tblBlk=`<div class="pos-desk"><div class="mt-wrap"><table class="mt-tbl"><thead>${head}</thead><tbody>${body}${foot}</tbody></table></div></div><div class="pos-mob">${mcards}</div>`;
  // tarta peso dividendo
  const _pal=['#2563eb','#16a34a','#dc2626','#d97706','#7c3aed','#0891b2','#db2777','#65a30d','#ca8a04','#0d9488','#9333ea','#e11d48','#475569','#84cc16','#f59e0b'];
  const _pi=[...rows].sort((a,b)=>b.pesoDiv-a.pesoDiv).filter(r=>r.pesoDiv>0).map((r,i)=>({label:r.ticker,val:r.pesoDiv,color:_pal[i%_pal.length]}));
  const pieBlk=_pi.length?`<div class="rank-pie">${pieSVG(_pi)}<div class="rank-pieleg">${_pi.map(it=>`<div><span class="dot" style="background:${it.color}"></span>${it.label} <b>${(it.val*100).toFixed(1)}%</b></div>`).join('')}</div></div>`:'<div class="muted">Sin datos de dividendo.</div>';
  // gráfico evolución (el real de la pestaña)
  const evoBlk=(typeof evoChartHTML==='function')?evoChartHTML({id:'evoRank',reRender:renderRanking,ibex:true,ranges:true,head:false,goto:'ranking'}):((typeof aportValorHTML==='function')?aportValorHTML(renderRanking):'');
  window._rankBlk=window._rankBlk||{tabla:false,tarta:false,evo:false};
  const B=(key,icon,title,sum,inner)=>{ const op=window._rankBlk[key]?' open':''; return `<div class="pos-blk${op}" data-rankblk="${key}"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">${icon} ${title}</span><span class="bsum">${sum}</span></div><div class="pos-blk-b"><div class="rank-pad">${inner}</div></div></div>`; };
  el.innerHTML=B('tabla','🏆','Ranking por dividendo',rows.length+' empresas · div/año '+fmt(T.divAno),tblBlk)
    +B('tarta','🥧','Distribución del dividendo','peso de cada empresa',pieBlk)
    +B('evo','📈','Aportado acumulado vs valor de cartera','evolución del capital',evoBlk);
  if(!el._rankBlkBound){ el._rankBlkBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-ficha],[data-sorttbl],[data-evorange],[data-evozreset],[data-goto],input,select,a,button'))return; var rr=e.target.closest('tr.mt-row'); if(rr){ rr.classList.toggle('open'); return; } var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); var k=b.getAttribute('data-rankblk'); if(k){window._rankBlk=window._rankBlk||{};window._rankBlk[k]=b.classList.contains('open');} } }); }
  $('#rankKpis').innerHTML='<div class="pos-kpis">'
    +`<div class="k hero"><div class="l">Dividendo bruto/año</div><div class="v">${fmt(T.divAno)}</div><div class="p">${rows.length} empresas · cartera completa</div></div>`
    +`<div class="k"><div class="l">YoC cartera</div><div class="v">${pct(T.cost?T.divAno/T.cost:0)}</div><div class="p">sobre coste invertido</div></div>`
    +`<div class="k"><div class="l">RPD actual</div><div class="v">${pct(T.valor?T.divAno/T.valor:0)}</div><div class="p">sobre valor de mercado</div></div>`
    +`<div class="k"><div class="l">Dividendos cobrados</div><div class="v">${fmt(T.cobr)}</div><div class="p">total histórico acumulado</div></div>`
    +'</div>';
}
function rankSetOrden(k){ if(!k)return; _sort['ranking']={k:k,dir:-1}; renderRanking(); }
function buildFrozen(wrapId,lHead,lBody,rHead,rBody){
  const wrap=$('#'+wrapId); if(!wrap)return;
  wrap.innerHTML=`<div style="display:flex;align-items:flex-start"><table class="frzL">${lHead?('<thead>'+lHead+'</thead>'):''}<tbody>${lBody.join('')}</tbody></table><div style="overflow:auto;flex:1"><table class="frzR">${rHead?('<thead>'+rHead+'</thead>'):''}<tbody>${rBody.join('')}</tbody></table></div></div>`;
  const L=wrap.querySelector('.frzL'), R=wrap.querySelector('.frzR');
  const doSync=()=>{ if(!wrap.offsetParent)return; const lr=L.rows, rr=R.rows, n=Math.min(lr.length,rr.length); for(let i=0;i<n;i++){lr[i].style.height='';rr[i].style.height='';} for(let i=0;i<n;i++){ const h=Math.max(lr[i].getBoundingClientRect().height, rr[i].getBoundingClientRect().height); lr[i].style.height=h+'px'; rr[i].style.height=h+'px'; } };
  requestAnimationFrame(doSync); setTimeout(doSync,80);
}
function maxDataYear(){ let m=0; Object.values(DB.planCompras||{}).forEach(o=>Object.keys(o).forEach(y=>{if(+y>m)m=+y;})); Object.values(DB.divPorAccion||{}).forEach(o=>Object.keys(o).forEach(y=>{if(+y>m)m=+y;})); return m; }
/* [A5 · 25-jul-2026] Retiradas renderPrevision() y addPrevEmpresa(): eran el editor de la tabla
   legacy DB.divPorAccion y llevaban tiempo muertas — su contenedor #prevTabla ya solo existía
   como CSS, así que la función salía en su primera línea. La matriz viva de DPA es «Evolución del
   Dividendo» (18-evodiv), y el DPA de un año se pide con dpaAnual(). */
function realSharesAt(t,year){ const ye=year+'-12-31'; let sh=0;
  (DB.operaciones||[]).forEach(o=>{ if((o.ticker||'').toUpperCase()===t&&(o.fecha||'')<=ye) sh+=(o.tipo==='venta'?-1:1)*num(o.acciones); });
  (DB.cerradas||[]).forEach(c=>{ if((c.ticker||'').toUpperCase()===t&&c.ops) c.ops.forEach(o=>{ if((o.fecha||'')<=ye) sh+=(o.tipo==='venta'?-1:1)*num(o.acciones); }); });
  return sh; }
function opRealEnAnio(t,year){ const y=String(year);
  if((DB.operaciones||[]).some(o=>(o.ticker||'').toUpperCase()===t&&(o.fecha||'').slice(0,4)===y))return true;
  return (DB.cerradas||[]).some(c=>(c.ticker||'').toUpperCase()===t&&(c.ops||[]).some(o=>(o.fecha||'').slice(0,4)===y));
}
function execBuyEur(t,year){ const y=String(year); let e=0; (DB.operaciones||[]).forEach(o=>{ if((o.ticker||'').toUpperCase()===t&&o.tipo!=='venta'&&(o.fecha||'').slice(0,4)===y) e+=num(o.acciones)*num(o.precio); }); return e; }
/* Compras de EJECUCIÓN DEL PLAN (registradas con el botón Compra del Kanban, marcadas o.plan).
   Solo estas restan del presupuesto del año; las heredadas/importadas no (Carlos). */
function planBuyEur(t,year){ const y=String(year); let e=0; (DB.operaciones||[]).forEach(o=>{ if(o.plan&&o.tipo!=='venta'&&(o.ticker||'').toUpperCase()===t&&(o.fecha||'').slice(0,4)===y) e+=num(o.acciones)*num(o.precio); }); return e; }
function planExecEur(year){ const y=String(year); let e=0; (DB.operaciones||[]).forEach(o=>{ if(o.plan&&o.tipo!=='venta'&&(o.fecha||'').slice(0,4)===y) e+=num(o.acciones)*num(o.precio); }); return e; }
/* Consumo del plan de un ticker por lo YA COMPRADO, del año más próximo al más lejano.
   Lo comprado del ticker dentro del periodo del plan se descuenta de sus compras previstas
   empezando por la más cercana (aunque se haya comprado en otro año). Devuelve el € que QUEDA
   por año. Así "queda", el presupuesto por asignar y la proyección no duplican lo ya invertido. */
function _planRem(t){ t=(t||'').toUpperCase(); const pc=(DB.planCompras||{})[t]||{};
  const pe=DB.planLotePeriodo||{}; const desde=num(pe.desde)||2026, hasta=Math.max(num(pe.hasta)||2034, desde);
  const nowRefY=new Date().getFullYear();
  /* Años del plan con importe > 0 (los que tienen "queda"/tramo por comprar). */
  const py=Object.keys(pc).map(Number).filter(y=>num(pc[y])>0).sort((a,b)=>a-b);
  const rem={}, comp={}; py.forEach(y=>{ rem[y]=num(pc[y]); comp[y]=0; });
  let bought=0; const adel=[];
  for(let y=desde;y<=hasta;y++){ const b=(typeof execBuyEur==='function')?execBuyEur(t,y):0; if(b<=0) continue; bought+=b;
    if(String(y) in pc){
      /* Compra en un año CON tramo de plan (aunque el tramo sea 0, como los años ya
         reconciliados a mano): consume SOLO el tramo de ESE año; el exceso es sobra de ese
         año y NO se traslada a otros años del plan. Así no toca compras/tramos ya cerrados. */
      if(rem[y]!=null){ const c=Math.min(rem[y], b); rem[y]-=c; comp[y]+=c; }
    } else if(y>nowRefY){
      /* Compra en un año FUTURO sin tramo = adelanto real de una compra prevista:
         consume el tramo FUTURO más próximo (año >= año de compra). Las compras del año
         en curso o de años pasados SIN tramo NO se tratan como adelanto: son acumulación
         normal (ya reflejada en "invertido") y no deben consumir tramos futuros del plan
         (p.ej. NTGY: 18.051 comprados en 2026 no deben marcar el tramo de 2032). Equivale
         a la reconciliación manual "año en curso = 0" que ya se hizo en LOG/VIS. */
      adel.push({y:y, eur:b});
    }
  }
  let sobra=0;
  adel.sort((a,b)=>a.y-b.y).forEach(a=>{ let pool=a.eur;
    py.forEach(y=>{ if(pool<=0||y<a.y) return; const c=Math.min(rem[y], pool); rem[y]-=c; comp[y]+=c; pool-=c; });
    sobra+=pool;
  });
  return {rem:rem, comp:comp, bought:bought, sobra:sobra};
}
function planPendShares(t,year){ t=(t||'').toUpperCase(); const v=(DB.valores||{})[t]; const pr=v&&num(v.precioActual)>0?num(v.precioActual):0; if(!pr)return 0;
  /* Fase 2: acciones planificadas = € del calendario de reparto (prorrata + pines) hasta 'year',
     a precio actual, acumuladas por años. Antes leía DB.planCompras (_planRem); ahora la fuente
     única es _planReparto(), así el simulador y Diversificación proyectan lo mismo. */
  const R=(typeof _planReparto==='function')?_planReparto():null; if(!R)return 0;
  const sc=R.sched[t]||{}; let sh=0; Object.keys(sc).forEach(y=>{ if(+y<=year) sh+=Math.floor(num(sc[y])/pr); }); return sh; }
function simIsReal(t){ return (DB.operaciones||[]).some(o=>(o.ticker||'').toUpperCase()===t)||(DB.cerradas||[]).some(c=>(c.ticker||'').toUpperCase()===t); }
function simEffShares(t,year,nowY){ const ss=(DB.simShares||{})[t]; const ov=(ss&&ss[year]!=null); const opAnio=(typeof opRealEnAnio==='function')&&opRealEnAnio(t,year); const pend=(typeof planPendShares==='function')?planPendShares(t,year):0;
  if(year<=nowY){
    if(opAnio) return realSharesAt(t,year)+pend;
    if(ov) return num(ss[year]);
    return (simIsReal(t)?realSharesAt(t,year):0)+pend;
  }
  if(ov) return num(ss[year]);
  return (simIsReal(t)?realSharesAt(t,nowY):0) + pend; }
function renderSimulador(){
  const el=$('#simTabla'); if(!el)return;
  const _prevSL=(el.querySelector('.sim-desk')||el).scrollLeft||0;
  const nowY=new Date().getFullYear(); const conf=DB.aniosConfirmados||{}; const y0=2011,y1=Math.max(num((DB.planLotePeriodo||{}).hasta)||2034,nowY+1,maxDataYear()); const years=[]; for(let y=y0;y<=y1;y++)years.push(y);
  const set=new Set();
  (typeof invPositions==='function'?invPositions():[]).forEach(p=>{ if(p.acciones>0.0001)set.add((p.ticker||'').toUpperCase()); });
  (DB.cerradas||[]).forEach(c=>set.add((c.ticker||'').toUpperCase())); try{ invClosedComputed().forEach(c=>set.add(c.ticker)); }catch(e){}
  Object.keys(DB.simShares||{}).forEach(t=>set.add(t.toUpperCase()));
  Object.keys(DB.planCompras||{}).forEach(t=>set.add(t.toUpperCase()));
  /* Empresas que el REPARTO automático planea comprar (Nuevas del plan aún no en cartera): sus acciones
     planificadas deben proyectarse en el simulador. Antes entraban por DB.planCompras (plan manual). */
  try{ if(typeof _planReparto==='function'){ const _R=_planReparto(); Object.keys(_R.sched||{}).forEach(function(tk){ const yy=_R.sched[tk]||{}; let s=0; Object.keys(yy).forEach(function(y){ s+=num(yy[y]); }); if(s>0.5) set.add(tk.toUpperCase()); }); } }catch(e){}
  let tickers=[...set].filter(Boolean);
  if(!tickers.length){ el.innerHTML='<div class="empty">Sin empresas. Ten posiciones en cartera o pulsa «+ Empresa».</div>'; $('#simKpis').innerHTML=''; return; }
  const held=heldTickerSet();
  const closed=closedTickerSet();
  const grp=t=>held.has(t)?0:(closed.has(t)?2:1); /* cerradas al final de la tabla (Carlos) */
  tickers.sort((a,b)=>grp(a)-grp(b)||a.localeCompare(b));
  const tot={}; years.forEach(y=>tot[y]=0);
  const simDpa=(t,y)=>{ return (typeof evoDpaProyectado==='function')?evoDpaProyectado(t,y):null; };
  /* ===== Realidad de dividendos (pasado y año en curso) = lo REALMENTE cobrado por empresa y año.
     Suma abiertas (DB.dividendos, saltando cerrados) + cerradas.divs + divIngresos, con las acciones
     a la fecha de cada pago según TODAS las operaciones (_allOps, abiertas+cerradas). Dedup: para un
     ticker cerrado manda cerradas.divs. El FUTURO (y>nowY) sigue siendo proyección: acciones×DPA. ===== */
  const _rOps=(typeof _allOps==='function')?_allOps():(DB.operaciones||[]);
  const _rClosed={}; (DB.cerradas||[]).forEach(c=>{ _rClosed[(c.ticker||'').toUpperCase()]=1; });
  const _rOpSet={}; _rOps.forEach(o=>{ _rOpSet[(o.ticker||'').toUpperCase()]=1; });
  /* [27-sep-2026] una venta del MISMO día del pago no resta: el corte del dividendo es anterior */ const _rShAt=(t,ms,div)=>{ let sh=0; _rOps.forEach(o=>{ if((o.ticker||'').toUpperCase()===t){ const om=Date.parse((o.fecha||'')+'T00:00:00'); if(om<ms||(om===ms&&!(div&&o.tipo==='venta'))) sh+=(o.tipo==='venta'?-1:1)*num(o.acciones); } }); return sh; };
  const _realImp={}; const _rAdd=(T,y,e)=>{ if(!e)return; (_realImp[T]=_realImp[T]||{}); _realImp[T][y]=(_realImp[T][y]||0)+e; };
  { const _dvO=DB.dividendos||{}; Object.keys(_dvO).forEach(t=>{ const T=(t||'').toUpperCase(); (_dvO[t]||[]).forEach(d=>{ const f=(d.fecha||'').slice(0,10); if(typeof divEnCicloCerrado==='function'&&divEnCicloCerrado(T,f))return;   /* [B9] solo el ciclo archivado */ if(typeof divEsCobrado==='function'&&!divEsCobrado(d))return;   /* [27-sep] solo lo cobrado */ const ms=Date.parse(f+'T00:00:00'); if(isNaN(ms))return; _rAdd(T,+f.slice(0,4),_rShAt(T,ms,1)*num(d.importe)); }); });
    (DB.cerradas||[]).forEach(c=>{ const T=(c.ticker||'').toUpperCase(); (c.divs||[]).forEach(d=>{ const f=(d.fecha||'').slice(0,10); const ms=Date.parse(f+'T00:00:00'); if(isNaN(ms))return; _rAdd(T,+f.slice(0,4),_rShAt(T,ms,1)*num(d.importe)); }); });
    const _dIng=DB.divIngresos||{}; Object.keys(_dIng).forEach(t=>{ const T=(t||'').toUpperCase(); if(_rOpSet[T]||_rClosed[T])return; Object.keys(_dIng[t]||{}).forEach(y=>{ _rAdd(T,+y,num(_dIng[t][y])); }); }); }
  /* [27-sep-2026] año en curso = cobrado (ficha <= hoy) + lo PENDIENTE de Evolución (mismo cálculo que el Calendario) */
  const _pendC={}; const simPend=(t,y)=>{ if(y!==nowY||typeof _calPendNoReg!=='function')return 0; const T=(t||'').toUpperCase(); if(_pendC[T]==null){ let s=0; try{ _calPendNoReg(T,y).forEach(e=>{ s+=num(e.sh)*num(e.imp); }); }catch(e){} _pendC[T]=s; } return _pendC[T]; };
  const simRealImp=(t,y)=>(((_realImp[(t||'').toUpperCase()]||{})[y])||0)+simPend(t,y);
  const simRealSh=(t,y)=>_rShAt((t||'').toUpperCase(), Date.parse(y+'-12-31T00:00:00'));
  tickers.forEach(t=>years.forEach(y=>{ tot[y]+=(y<=nowY)?simRealImp(t,y):(simEffShares(t,y,nowY)*num(simDpa(t,y)||0)); }));
  const eurK=v=>{ v=Math.round(v); const a=Math.abs(v); return a>=1000?((Math.round(v/100)/10).toLocaleString('es-ES')+'k'):(''+v); };
  const nmS=t=>((DB.valores||{})[t]||{}).nombre||(((DB.analisis||[]).find(a=>(a.ticker||'').toUpperCase()===t)||{}).nombre)||t;
  /* ===== ESCRITORIO v2 — estilo Proyección: real (blanco) / previsión (amarillo); cabecera + TOTAL € + Δ% congelados ===== */
  const head='<tr><th class="emp">Empresa</th>'+years.map(y=>{ const fut=y>nowY; const tag=fut?(conf[y]?'confirmado ✓':'previsión'):(y===nowY?'año actual':'real'); return `<th class="yc ${fut?'prev':''}" data-simyear="${y}" ${fut?`data-yhead="${y}" style="cursor:pointer" title="Clic: confirmar/desconfirmar año"`:''}>${y}<span class="tag">${tag}</span></th>`; }).join('')+'</tr>';
  const body=tickers.map(t=>{ const real=simIsReal(t);
    const cells=years.map(y=>{ const fut=y>nowY; let accHTML,divHTML,impCell,dlHTML;
      if(fut){ const divRaw=simDpa(t,y); const sh=simEffShares(t,y,nowY); const imp=sh*num(divRaw||0);
        accHTML=`<span class="ro">${sh||'·'}</span>`;
        const divStar=divRaw===0?'<span style="color:#dc2626;font-weight:700">*</span>':'';
        divHTML=(divRaw==null?'·':num(divRaw).toFixed(3))+divStar;
        impCell=(divRaw===0&&sh>0)?'0 <span style="color:#dc2626;font-weight:700">*</span>':(imp>0?fmt(imp):'·');
        const cc=(DB.divConfirmado[t]&&DB.divConfirmado[t][y])||conf[y]; const dlConf=(cc&&!conf[y]);
        dlHTML=`<div class="c-dl ${dlConf?'conf':''}" data-divconf="${t}|${y}" title="Clic: marcar dividendo real confirmado">div '${String(y).slice(2)}${dlConf?' ✓':''}</div>`;
      } else { const rImp=simRealImp(t,y); const rSh=simRealSh(t,y); const rDiv=(rSh>0)?rImp/rSh:null;
        accHTML=`<span class="ro">${rSh||'·'}</span>`;
        divHTML=(rDiv==null?'·':rDiv.toFixed(3));
        impCell=rImp>0?fmt(rImp):'·';
        dlHTML=`<div class="c-dl" style="color:#94a3b8">div '${String(y).slice(2)}</div>`;
      }
      return `<td class="cell ${fut?'prev':''}"><div class="c-tk">${t}</div><div class="c-acc">${accHTML}</div>${dlHTML}<div class="c-dv">${divHTML}</div><div class="c-im">${impCell}</div></td>`;
    }).join('');
    return `<tr><td class="emp"><b class="dv-tk" data-ficha="${t}" style="cursor:pointer">${t}</b></td>${cells}</tr>`;
  }).join('');
  const totRow='<tr class="simtot"><td class="emp">TOTAL €</td>'+years.map(y=>`<td class="${y>nowY?'prev':''}">${tot[y]?fmt(tot[y]):'·'}</td>`).join('')+'</tr>';
  const grRow='<tr class="simgr grrow"><td class="emp">Δ % anual</td>'+years.map((y,i)=>{ if(i===0)return '<td>·</td>'; const pr=tot[years[i-1]]; const g=pr?((tot[y]/pr)-1):null; return `<td class="${y>nowY?'prev ':''}${g!=null?(g>=0?'pos':'neg'):''}">${g==null?'·':(g>=0?'+':'')+(g*100).toFixed(0)+'%'}</td>`; }).join('')+'</tr>';
  const deskHTML=`<div class="sim-desk"><table><thead>${head}</thead><tbody>${totRow}${grRow}${body}</tbody></table></div>`;
  /* Móvil: dividendo por año (chips) + selector de empresa */
  const pyChip=(y,i)=>{ const pr=i>0?tot[years[i-1]]:0; const g=pr?((tot[y]/pr)-1):null; const cls=g==null?'z':(g>=0?'g':'r'); const fut=y>nowY; const cc=conf[y]; return `<div class="pychip ${cls}"${fut?` data-yhead="${y}" style="cursor:pointer" title="Clic: confirmar/desconfirmar año"`:''}><div class="yy">${y}${fut?(cc?' ✓':' ·'):''}</div><div class="pv2">${eurK(tot[y]||0)} €</div><div class="pl2">dividendo${fut?' prev.':''}</div><div class="pv">${g==null?'·':(g>=0?'+':'')+(g*100).toFixed(0)+'%'}</div><div class="pl">Δ anual</div></div>`; };
  const pyStripHTML='<div class="pystrip-t">Dividendo total por año</div><div class="dv-pystrip">'+years.map(pyChip).join('')+'</div>';
  if(!window._simCoSel || tickers.indexOf(window._simCoSel)<0) window._simCoSel=tickers[0]||'';
  const selIdx=Math.max(0,tickers.indexOf(window._simCoSel));
  const grpLbl=t=>held.has(t)?'Cartera':(closed.has(t)?'Cerrada':'Plan');
  const coOptions=tickers.map((t,i)=>`<option value="${i}"${i===selIdx?' selected':''}>${t} · ${grpLbl(t)}</option>`).join('');
  const mrow=(t,y)=>{ const fut=y>nowY; let sh,divTxt,imp;
    if(fut){ const divRaw=simDpa(t,y); sh=simEffShares(t,y,nowY); imp=sh*num(divRaw||0); divTxt=(divRaw==null?'·':num(divRaw).toFixed(3)); if(!(sh>0)&&!(imp>0)) return ''; }
    else { const rImp=simRealImp(t,y); const rSh=simRealSh(t,y); sh=rSh; imp=rImp; divTxt=(rSh>0?(rImp/rSh).toFixed(3):'·'); if(!(rSh>0)&&!(imp>0)) return ''; }
    return `<div class="simrow"><span class="yy">${y}${fut?' <em>prev</em>':''}</span><div class="acc"><b>${sh||'·'}</b><span class="lbl">acc.</span></div><div class="dv">${divTxt}<span class="lbl">€/acc</span></div><div class="im">${imp>0?fmt(imp):'·'}<span class="lbl">importe</span></div></div>`; };
  const mdetail=(t,i)=>{ const rows=years.map(y=>mrow(t,y)).filter(Boolean).join('');
    return `<div class="codet" data-coi="${i}"${i!==selIdx?' style="display:none"':''}>`
      +`<div class="codet-h"><div class="mid"><div class="t1"><b class="dv-tk" data-ficha="${t}" style="cursor:pointer">${t}</b> <span class="pill">${grpLbl(t)}</span></div><div class="t2">${(nmS(t)||'').slice(0,28)}</div></div><div class="fh"><b>${fmt(tot2(t))}</b><div class="fl">dividendo ${y1}</div></div></div>`
      +`<div class="simlist">${rows||'<div class="muted" style="font-size:12px;padding:6px">Sin datos.</div>'}</div>`
      +`</div>`; };
  function tot2(t){ return simEffShares(t,y1,nowY)*num(simDpa(t,y1)||0); }
  const mobHTML='<div class="sim-mob">'+pyStripHTML+'<div class="cosel-t">Ver empresa</div><select class="cosel" id="simCoSel">'+coOptions+'</select><div class="codetails">'+tickers.map(mdetail).join('')+'</div></div>';
  el.innerHTML=deskHTML+mobHTML;
  $('#simKpis').innerHTML='<div class="sim-kpis">'
    +`<div class="k"><div class="l">Dividendo ${nowY}</div><div class="v">${fmt(tot[nowY]||0)}</div><div class="p">bruto este año</div></div>`
    +`<div class="k hero"><div class="l">Previsión ${y1}</div><div class="v">${fmt(tot[y1]||0)}</div><div class="p">dividendo bruto proyectado</div></div>`
    +`<div class="k"><div class="l">Crecimiento ${nowY}→${y1}</div><div class="v">${tot[nowY]?(((tot[y1]/tot[nowY])-1)*100).toFixed(0)+'%':'—'}</div><div class="p">total del periodo</div></div>`
    +'</div>';
  /* Alto de la tabla = hueco libre bajo la barra fija (cabecera+KPIs+slider), para que su
     scroll interno congele cabecera/TOTAL/Δ% y la zona de arriba quede siempre visible. */
  (function(){ var sc=el.querySelector('.sim-desk'); if(!sc)return;
    var fit=function(){ var s=document.querySelector('#view-simulador .sim-desk'); if(!s)return; var tb=document.querySelector('#view-simulador .sim-topbar'); var navH=100; var tbH=tb?tb.offsetHeight:0; s.style.maxHeight=Math.max(240, window.innerHeight - navH - tbH - 16)+'px'; };
    setTimeout(fit,60);
    if(!window._simFitBound){ window._simFitBound=true; window.addEventListener('resize',fit); }
  })();
  /* Banda deslizante ↔ scroll horizontal (arranque centrado en nowY-2) */
  (function(){ var sc=el.querySelector('.sim-desk'); var rng=document.getElementById('simScroll'); if(!sc)return;
    var maxSL=function(){ return Math.max(0, sc.scrollWidth - sc.clientWidth); };
    var sync=function(){ if(!rng)return; var m=maxSL(); rng.style.display=(m>4)?'':'none'; rng.value=(m>0)?Math.round(sc.scrollLeft/m*1000):0; };
    if(rng && !rng._simWired){ rng._simWired=true;
      rng.addEventListener('input',function(){ var s=document.querySelector('#simTabla .sim-desk'); if(s)s.scrollLeft=Math.max(0,s.scrollWidth-s.clientWidth)*(num(rng.value)/1000); });
    }
    sc.addEventListener('scroll',sync);
    setTimeout(function(){
      if(window._simSeek){ var th=sc.querySelector('th[data-simyear="'+(nowY-2)+'"]'); var f=sc.querySelector('th'); var off=f?f.offsetWidth:0; sc.scrollLeft=th?Math.max(0,th.offsetLeft-off):0; window._simSeek=false; }
      else { sc.scrollLeft=_prevSL; }
      sync();
    },180);
  })();
  if(!el._simCoBound){ el._simCoBound=true; el.addEventListener('change',function(e){ var s=e.target.closest('#simCoSel'); if(!s)return; var i=s.value; var arr=window.__simOrder||[]; window._simCoSel=arr[+i]||window._simCoSel; el.querySelectorAll('.sim-mob .codet').forEach(function(d){ d.style.display=(d.getAttribute('data-coi')===String(i))?'':'none'; }); }); }
  window.__simOrder=tickers;
}

/* [26-ago-2026] Retirada `addSimEmpresa()`: dos prompt() sin validar (ticker + nombre) que escribían
   en DB.simShares, DB.valores y DB.divPorAccion. Era CÓDIGO MUERTO — ningún botón la llamaba en toda la
   historia del repo — y además ya no hace falta: renderSimulador arma su lista con cartera + cerradas +
   simShares + planCompras + el reparto, así que una empresa entra al entrar en el Plan. */
function simYearTotal(year){ const nowY=new Date().getFullYear(); const set=new Set(); (typeof invPositions==='function'?invPositions():[]).forEach(p=>{if(p.acciones>0.0001)set.add((p.ticker||'').toUpperCase());}); (DB.cerradas||[]).forEach(c=>set.add((c.ticker||'').toUpperCase())); Object.keys(DB.simShares||{}).forEach(t=>set.add(t.toUpperCase())); Object.keys(DB.planCompras||{}).forEach(t=>set.add(t.toUpperCase())); try{ if(typeof _planReparto==='function'){ const _R=_planReparto(); Object.keys(_R.sched||{}).forEach(function(tk){ const yy=_R.sched[tk]||{}; let s=0; Object.keys(yy).forEach(function(y){ s+=num(yy[y]); }); if(s>0.5) set.add(tk.toUpperCase()); }); } }catch(e){} let tot=0; set.forEach(t=>{ let d=(typeof evoDpaProyectado==='function')?evoDpaProyectado(t,year):null; tot+=simEffShares(t,year,nowY)*num(d); }); return tot; }
// === Fiscalidad FIFO: latente por lote, realizado del año, impuesto del ahorro y regla de los 2 meses ===
function _impuestoAhorro(base){ base=num(base); if(base<=0)return 0; const tr=[[6000,0.19],[50000,0.21],[200000,0.23],[300000,0.27],[Infinity,0.28]]; let tax=0,prev=0; for(let i=0;i<tr.length;i++){ const cap=tr[i][0],rate=tr[i][1]; if(base>prev){ const amt=Math.min(base,cap)-prev; tax+=amt*rate; prev=cap; } else break; } return tax; }
/* [25-ago-2026] _precioActualDe vive ahora en 01-core.js (fuente única, ver precioActualInfo).
   Aquí quedaba la única copia completa de la cadena de 3 niveles; Cartera no la usaba y por eso
   pintaba −100 % donde el Kanban pintaba el precio bien. */
function fiscalidadData(){ const nowY=new Date().getFullYear();
  const ops=(typeof _allOps==='function'?_allOps():[]).filter(o=>o.fecha&&num(o.acciones)>0).slice().sort((a,b)=>{ const c=(a.fecha||'').localeCompare(b.fecha||''); if(c)return c; return (a.tipo==='venta'?1:0)-(b.tipo==='venta'?1:0); });
  const byT={}; ops.forEach(o=>{ const t=(o.ticker||'').toUpperCase(); (byT[t]=byT[t]||[]).push(o); });
  const openLots=[], realized=[];
  /* [09-sep-2026] LOS GASTOS ENTRAN EN LA BASE, QUE ES COMO TRIBUTAN.
     El valor de adquisición son los gastos inherentes a la COMPRA sumados al importe, y el de
     transmisión, el de la VENTA restados. Antes esta función usaba `precio` a secas en los dos
     lados y el pie de la pantalla lo confesaba con un «no incluye comisiones»: la ganancia salía
     SIEMPRE mayor que la real, o sea el error caro de los dos.
     Se trabaja con precios EFECTIVOS por acción —la comisión repartida entre las acciones de esa
     operación— para que un lote consumido a medias por una venta parcial prorratee solo. `precio`
     pasa a ser el efectivo, que es el que esta pantalla tiene que enseñar; el de mercado queda en
     `precioBruto` por si hace falta. Una operación sin comisión registrada se comporta exactamente
     como antes: `khComision` devuelve 0. */
  Object.keys(byT).forEach(t=>{ const q=[]; byT[t].forEach(o=>{ const acc=num(o.acciones),pr=num(o.precio);
    if(o.tipo==='venta'){
      const comV=khComision(o), pvEf=(acc>0)?(pr-comV/acc):pr;   /* la comisión de venta baja lo que recibes */
      let rem=acc;
      while(rem>1e-6&&q.length){ const lot=q[0]; const take=Math.min(rem,lot.acciones);
        realized.push({t,fechaV:o.fecha,fechaC:lot.fecha,acc:take,precioC:lot.precio,precioV:pvEf,
                       precioCBruto:lot.precioBruto,precioVBruto:pr,gan:(pvEf-lot.precio)*take});
        lot.acciones-=take; rem-=take; if(lot.acciones<=1e-6)q.shift(); }
    } else {
      const peC=(acc>0)?((acc*pr+khComision(o))/acc):pr;          /* la de compra sube lo que te costó */
      q.push({fecha:o.fecha,acciones:acc,precio:peC,precioBruto:pr});
    } });
    q.forEach(lot=>{ if(lot.acciones>1e-6)openLots.push({t,fecha:lot.fecha,acciones:lot.acciones,precio:lot.precio,precioBruto:lot.precioBruto}); }); });
  openLots.forEach(l=>{ const pa=_precioActualDe(l.t); l.precioActual=pa; l.latente=(pa>0)?(pa-l.precio)*l.acciones:null; l.pct=(pa>0&&l.precio>0)?(pa/l.precio-1):null; });
  const latGain=openLots.reduce((s,l)=>s+((l.latente!=null&&l.latente>0)?l.latente:0),0);
  const latLoss=openLots.reduce((s,l)=>s+((l.latente!=null&&l.latente<0)?l.latente:0),0);
  const realY=realized.filter(r=>(r.fechaV||'').slice(0,4)===String(nowY));
  const realGainY=realY.reduce((s,r)=>s+r.gan,0);
  const buys=ops.filter(o=>o.tipo!=='venta');
  const DOS_M=61*86400000;
  realY.forEach(r=>{ if(r.gan<0){ const vs=Date.parse(r.fechaV+'T00:00:00'); r.recompra=buys.some(b=>(b.ticker||'').toUpperCase()===r.t && b.fecha!==r.fechaV && Math.abs(Date.parse((b.fecha||'')+'T00:00:00')-vs)<=DOS_M); } });
  const hoyMs=Date.now();
  openLots.forEach(l=>{ if(l.latente!=null&&l.latente<0){ l.recompraReciente=buys.some(b=>(b.ticker||'').toUpperCase()===l.t && (hoyMs-Date.parse((b.fecha||'')+'T00:00:00'))<=DOS_M && (hoyMs-Date.parse((b.fecha||'')+'T00:00:00'))>=0); } });
  const harvestable=-latLoss;
  const gPos=Math.max(0,realGainY); const offset=Math.min(gPos,harvestable);
  const taxSaved=_impuestoAhorro(gPos)-_impuestoAhorro(gPos-offset);
  const impuestoY=_impuestoAhorro(gPos);
  // Liquidación total: impuesto y efectivo neto si vendes toda la cartera hoy
  const valorCartera=openLots.reduce((s,l)=>s+l.acciones*num(l.precioActual),0);
  const netLatent=latGain+latLoss;
  let impuestoLiq=_impuestoAhorro(Math.max(0,realGainY+netLatent))-_impuestoAhorro(Math.max(0,realGainY)); if(impuestoLiq<0)impuestoLiq=0;
  const netoLiq=valorCartera-impuestoLiq;
  return {nowY,openLots,realized,realY,latGain,latLoss,realGainY,harvestable,offset,taxSaved,impuestoY,valorCartera,netLatent,impuestoLiq,netoLiq};
}
function renderFiscalidad(){ const el=$('#fiscalBody'); if(!el)return; const kp=$('#fiscalKpis'); const F=fiscalidadData();
  if(!F.openLots.length&&!F.realized.length){ el.innerHTML='<div class="empty">Sin operaciones registradas. La fiscalidad se calcula a partir de tus compras y ventas (Inversiones).</div>'; if(kp)kp.innerHTML=''; return; }
  const sg=x=>(x>=0?'+':'')+fmt(x);
  const f2=x=>(x==null?'—':(+x).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €');
  if(kp)kp.innerHTML='<div class="pos-kpis">'
    +`<div class="k hero"><div class="l">Impuesto estimado ${F.nowY}</div><div class="v">${fmt(F.impuestoY)}</div><div class="p">${F.impuestoY>0?'sobre lo realizado este año':'sin ganancias netas que tributar'}</div></div>`
    +`<div class="k"><div class="l">Realizado ${F.nowY}</div><div class="v ${F.realGainY>=0?'pos':'neg'}">${sg(F.realGainY)}</div><div class="p">ganancia/pérdida de tus ventas</div></div>`
    +`<div class="k"><div class="l">Plusvalía latente</div><div class="v pos">${fmt(F.latGain)}</div><div class="p">no tributa hasta vender</div></div>`
    +`<div class="k"><div class="l">Minusvalía latente</div><div class="v ${F.latLoss<0?'neg':''}">${fmt(F.latLoss)}</div><div class="p">disponible para aflorar</div></div>`
    +'</div>';
  let harvestBox='';
  if(F.realGainY>0.5&&F.harvestable>0.5){ harvestBox=`<div class="fisc-info green"><div class="fi-t">💡 Afloramiento de pérdidas</div><div class="fi-b">Tienes ${fmt(F.realGainY)} de ganancias realizadas este año y ${fmt(F.harvestable)} en minusvalías latentes. Aflorando <b>${fmt(F.offset)}</b> compensarías esas ganancias y ahorrarías <b style="color:#166534">~${fmt(F.taxSaved)}</b> de impuestos. Ojo a la <b>regla de los 2 meses</b>: si vendes con pérdida, no recompres la MISMA acción en los 2 meses anteriores o posteriores o la pérdida no será deducible este año.</div></div>`; }
  else if(F.harvestable>0.5){ harvestBox=`<div class="fisc-info amber"><div class="fi-b">Tienes <b>${fmt(F.harvestable)}</b> en minusvalías latentes, pero no hay ganancias realizadas este año que compensar. Las pérdidas afloradas compensan ganancias del mismo año, hasta el 25% de otros rendimientos del ahorro, y el resto se arrastra 4 años. Recuerda la <b>regla de los 2 meses</b> al recomprar.</div></div>`; }
  /* --- Candidatos a afloramiento --- */
  const cand=F.openLots.filter(l=>l.latente!=null&&l.latente<0).sort((a,b)=>a.latente-b.latente);
  const candRows=cand.map(l=>`<tr><td class="emp"><b class="fisc-tk" data-ficha="${l.t}" style="color:var(--brand)">${l.t}</b></td><td class="l">${l.fecha||'—'}</td><td>${(+l.acciones).toFixed(0)}</td><td>${f2(l.precio)}</td><td>${f2(l.precioActual)}</td><td class="mt-neg">${fmt(l.latente)}</td><td class="mt-neg">${l.pct!=null?(l.pct*100).toFixed(1)+'%':'—'}</td><td class="l" style="font-size:11px">${l.recompraReciente?'<span class="warn">⚠ compra &lt;2m: no deducible ahora</span>':'<span class="muted">ok si no recompras 2m</span>'}</td></tr>`).join('');
  const candDesk=`<div class="mt-wrap"><table class="mt-tbl"><thead><tr><th class="l">Empresa</th><th class="l">Compra</th><th>Acc</th><th>P.compra</th><th>P.actual</th><th>Minusvalía</th><th>%</th><th class="l">Regla 2 meses</th></tr></thead><tbody>${candRows}</tbody></table></div>`;
  const candMob=cand.map(l=>`<div class="lcard"><div class="lc-h"><div class="tk" data-ficha="${l.t}">${l.t} <span class="nm">compra ${l.fecha||'—'}</span></div><div class="ty r">${fmt(l.latente)}<span>minusvalía</span></div></div><div class="lg"><div class="m"><span>Acciones</span><b>${(+l.acciones).toFixed(0)}</b></div><div class="m"><span>P.compra→actual</span><b>${f2(l.precio)}→${f2(l.precioActual)}</b></div><div class="m"><span>%</span><b class="neg">${l.pct!=null?(l.pct*100).toFixed(1)+'%':'—'}</b></div><div class="m"><span>Regla 2 meses</span><b style="font-size:10px">${l.recompraReciente?'<span class="warn">⚠ no deducible</span>':'ok si no recompras'}</b></div></div></div>`).join('');
  const candBlk=cand.length?`<div class="pos-desk">${candDesk}</div><div class="pos-mob">${candMob}</div>`:'<div class="sub2">No tienes lotes con pérdida latente ahora mismo.</div>';
  /* --- Realizado últimos 5 ejercicios (ventana IRPF de arrastre) --- */
  const win=[]; for(let _y=F.nowY;_y>F.nowY-5;_y--)win.push(String(_y));
  const r5={}; (F.realized||[]).forEach(r=>{ const y=(r.fechaV||'').slice(0,4); if(!y)return; (r5[y]=r5[y]||{net:0,n:0,rows:[]}); r5[y].net+=r.gan; r5[y].n++; r5[y].rows.push(r); });
  const yNet=y=>(r5[y]?r5[y].net:0);
  const compensable=win.reduce((s,y)=>s+Math.min(0,yNet(y)),0);
  const yearStrip='<div class="fisc-ystrip">'+win.map(y=>{const n=yNet(y);const has=r5[y];return `<div class="ycard${has?'':' empty'}"><div class="yy">${y}</div><div class="yn ${n<0?'neg':(n>0?'pos':'')}">${has?sg(n):'—'}</div><div class="ys">${has?(r5[y].n+' venta'+(r5[y].n>1?'s':'')):'sin ventas'}</div></div>`;}).join('')+'</div>';
  let realBody='';
  win.filter(y=>r5[y]).forEach(y=>{ const rr=r5[y].rows.slice().sort((a,b)=>(b.fechaV||'').localeCompare(a.fechaV||'')); rr.forEach((r,i)=>{ realBody+=`<tr><td class="l">${i===0?('<b>'+y+'</b>'):''}</td><td class="l"><b class="fisc-tk" data-ficha="${r.t}" style="color:var(--brand)">${r.t}</b></td><td class="l">${r.fechaV||'—'}</td><td>${(+r.acc).toFixed(0)}</td><td>${f2(r.precioC)} → ${f2(r.precioV)}</td><td class="${r.gan>=0?'mt-pos':'mt-neg'}">${sg(r.gan)}</td></tr>`; }); realBody+=`<tr class="mt-sub"><td class="l" colspan="5">Neto ${y}</td><td class="${yNet(y)>=0?'mt-pos':'mt-neg'}">${sg(yNet(y))}</td></tr>`; });
  const realDesk=`<div class="mt-wrap"><table class="mt-tbl"><thead><tr><th class="l">Año</th><th class="l">Empresa</th><th class="l">Venta</th><th>Acc</th><th>Compra→Venta</th><th>Ganancia</th></tr></thead><tbody>${realBody}</tbody></table></div>`;
  let realMob='';
  win.filter(y=>r5[y]).forEach(y=>{ realMob+=`<div class="fisc-ymob"><span>${y}</span><b class="${yNet(y)>=0?'pos':'neg'}">${sg(yNet(y))}</b></div>`; r5[y].rows.slice().sort((a,b)=>(b.fechaV||'').localeCompare(a.fechaV||'')).forEach(r=>{ realMob+=`<div class="lcard"><div class="lc-h"><div class="tk" data-ficha="${r.t}">${r.t} <span class="nm">venta ${r.fechaV||'—'}</span></div><div class="ty ${r.gan>=0?'g':'r'}">${sg(r.gan)}<span>ganancia</span></div></div><div class="lg"><div class="m"><span>Acciones</span><b>${(+r.acc).toFixed(0)}</b></div><div class="m"><span>Compra→Venta</span><b>${f2(r.precioC)}→${f2(r.precioV)}</b></div></div></div>`; }); });
  const carryNote=`<div class="fisc-info amber" style="margin:12px 0 0"><div class="fi-b">📌 <b>Pérdidas pendientes de compensar (orientativo):</b> ~${fmt(-compensable)} de los últimos 5 ejercicios. En el IRPF las pérdidas patrimoniales compensan ganancias del mismo año (y hasta el 25% de otros rendimientos del ahorro); lo no usado se arrastra <b>4 años</b>. Las ventas anteriores a ${F.nowY-4} ya están <b>fuera de plazo</b>.</div></div>`;
  const realBlk=win.some(y=>r5[y])?`${yearStrip}<div class="pos-desk">${realDesk}</div><div class="pos-mob">${realMob}</div>${carryNote}`:`<div class="sub2">Sin ventas registradas en los últimos 5 años.</div>`;
  /* --- Simulador de venta FIFO --- */
  const _openBy={}; F.openLots.forEach(l=>{ _openBy[l.t]=(_openBy[l.t]||0)+l.acciones; });
  const _stks=Object.keys(_openBy).sort();
  const simInner=`<div class="sub2">Elige empresa y nº de acciones (o «Todas»): verás los lotes FIFO que se venden, la plusvalía/minusvalía realizada, el impuesto o el ahorro fiscal, y la regla de los 2 meses. En España el lote lo fija Hacienda (FIFO), no se elige.</div><div class="toolbar" style="gap:8px"><select id="fsimTk" class="anaInp"><option value="">— empresa —</option>${_stks.map(t=>`<option value="${t}">${t} (${Math.round(_openBy[t]*100)/100} acc.)</option>`).join('')}</select><input type="number" id="fsimQ" class="anaInp" placeholder="nº acciones" style="width:120px"><button class="btn sm" id="fsimAll" title="Rellenar con todas las acciones de la empresa elegida">Todas</button></div><div id="fsimOut" style="margin-top:8px"><div class="muted" style="font-size:12px">Elige una empresa de tu cartera.</div></div>`;
  /* --- ensamblar --- */
  window._fiscBlk=window._fiscBlk||{sim:false,cand:false,real:false};
  const FB=(key,icon,title,sum,inner)=>{ const op=window._fiscBlk[key]?' open':''; return `<div class="pos-blk${op}" data-fiscblk="${key}"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">${icon} ${title}</span><span class="bsum">${sum}</span></div><div class="pos-blk-b"><div class="fisc-pad">${inner}</div></div></div>`; };
  const liqBox=`<div class="fisc-liq"><div class="fl-ic">💧</div><div class="fl-body"><div class="fl-t">Si liquidas toda la cartera hoy</div><div class="fl-flow"><div class="fl-step"><span>Recibes (valor de mercado)</span><b>${fmt(F.valorCartera)}</b></div><div class="fl-op">−</div><div class="fl-step"><span>Impuesto de liquidación</span><b class="neg">${fmt(F.impuestoLiq)}</b></div><div class="fl-op">=</div><div class="fl-step big"><span>Efectivo neto disponible</span><b class="pos">${fmt(F.netoLiq)}</b></div></div><div class="fl-note">Aflorarías <b>${sg(F.netLatent)}</b> de plusvalía latente neta. Es el dinero que tendrías <b>disponible rápido</b> si vendieras todo ahora, ya descontado Hacienda (orientativo, FIFO, tramos del ahorro).</div></div></div>`;
  el.innerHTML=`<div class="sub" style="margin-bottom:12px">Cálculo <b>orientativo</b> (no es asesoramiento fiscal) con criterio <b>FIFO</b> (el que aplica Hacienda a acciones). Latente = con la cotización actual; realizado = ganancias/pérdidas de tus ventas. Tramos del ahorro: 19% / 21% / 23% / 27% / 28%.</div>${liqBox}${harvestBox}`
    +FB('sim','🧮','Simulador de venta (FIFO)','plusvalía, impuesto y regla de 2 meses',simInner)
    +FB('cand','📉','Candidatos a afloramiento',cand.length+' lotes con minusvalía latente',candBlk)
    +FB('real','🧾','Realizado (últimos 5 años · IRPF)','arrastre de pérdidas · FIFO',realBlk);
  if(!el._fiscBlkBound){ el._fiscBlkBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-ficha],input,select,button,label,option'))return; var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); var k=b.getAttribute('data-fiscblk'); if(k){window._fiscBlk=window._fiscBlk||{};window._fiscBlk[k]=b.classList.contains('open');} } }); }
  { const _st=document.getElementById('fsimTk'), _sq=document.getElementById('fsimQ'), _sa=document.getElementById('fsimAll');
    if(_st)_st.addEventListener('change',fiscalSimVenta);
    if(_sq)_sq.addEventListener('input',fiscalSimVenta);
    if(_sa)_sa.addEventListener('click',()=>{ const t=(_st&&_st.value||'').toUpperCase(); if(!t)return; let tot=0; F.openLots.forEach(l=>{ if(l.t===t)tot+=l.acciones; }); if(_sq){ _sq.value=Math.round(tot*10000)/10000; fiscalSimVenta(); } });
  }
}
/* Simulador de venta FIFO: plusvalía/minusvalía realizada, impuesto/ahorro y regla de los 2 meses. */
function fiscalSimVenta(){
  const out=document.getElementById('fsimOut'); if(!out)return;
  const t=((document.getElementById('fsimTk')||{}).value||'').toUpperCase();
  const q=num((document.getElementById('fsimQ')||{}).value);
  if(!t){ out.innerHTML='<div class="muted" style="font-size:12px">Elige una empresa de tu cartera.</div>'; return; }
  const F=fiscalidadData();
  const lots=F.openLots.filter(l=>l.t===t);
  const totalOpen=lots.reduce((s,l)=>s+l.acciones,0);
  const pa=(lots[0]&&lots[0].precioActual)||(typeof _precioActualDe==='function'?_precioActualDe(t):0)||0;
  if(!(q>0)){ out.innerHTML=`<div class="muted" style="font-size:12px">Tienes <b>${Math.round(totalOpen*10000)/10000}</b> acciones abiertas de ${t} (precio ${fmt(pa)}). Indica cuántas vender o pulsa «Todas».</div>`; return; }
  if(q>totalOpen+1e-6){ out.innerHTML=`<div class="neg" style="font-size:12px;font-weight:600">Solo tienes ${Math.round(totalOpen*10000)/10000} acciones abiertas de ${t}.</div>`; return; }
  let rem=q, gl=0; const used=[];
  for(let i=0;i<lots.length&&rem>1e-6;i++){ const take=Math.min(rem,lots[i].acciones); gl+=(pa-lots[i].precio)*take; used.push({fecha:lots[i].fecha,take,precio:lots[i].precio,sub:(pa-lots[i].precio)*take}); rem-=take; }
  const ingreso=q*pa; const base0=Math.max(0,F.realGainY); let impuesto=0, ahorro=0;
  if(gl>0){ impuesto=_impuestoAhorro(base0+gl)-_impuestoAhorro(base0); }
  else if(gl<0){ ahorro=_impuestoAhorro(base0)-_impuestoAhorro(Math.max(0,F.realGainY+gl)); }
  let reciente=false; if(gl<0){ const dosM=61*86400000, hoy=Date.now(); (DB.operaciones||[]).forEach(o=>{ if((o.ticker||'').toUpperCase()===t&&o.tipo!=='venta'&&o.fecha){ const d=Date.parse(o.fecha+'T00:00:00'); if(!isNaN(d)&&(hoy-d)>=0&&(hoy-d)<=dosM)reciente=true; } }); }
  const lotHTML=used.map(u=>`<tr><td>${u.fecha||'—'}</td><td class="num">${Math.round(u.take*10000)/10000}</td><td class="num">${fmt(u.precio)}</td><td class="num ${u.sub>=0?'pos':'neg'}">${u.sub>=0?'+':''}${fmt(u.sub)}</td></tr>`).join('');
  const glCol=gl>=0?'pos':'neg';
  const resumen=`<div class="cards" style="margin:8px 0"><div class="card"><div class="lbl">Ingreso venta</div><div class="val">${fmt(ingreso)}</div><div class="sub">${q} × ${fmt(pa)}</div></div><div class="card"><div class="lbl">${gl>=0?'Plusvalía':'Minusvalía'} realizada</div><div class="val ${glCol}">${gl>=0?'+':''}${fmt(gl)}</div></div>${gl>0?`<div class="card"><div class="lbl">Impuesto estimado</div><div class="val">${fmt(impuesto)}</div><div class="sub">marginal · ya realizado ${fmt(F.realGainY)}</div></div>`:''}${gl<0?`<div class="card"><div class="lbl">Ahorro fiscal potencial</div><div class="val pos">${fmt(ahorro)}</div><div class="sub">compensa ganancias del año</div></div>`:''}</div>`;
  const aviso2m=reciente?`<div class="card" style="background:#fee2e2;border:1px solid #fecaca;margin-bottom:8px"><div class="sub" style="color:#991b1b"><b>Regla de los 2 meses:</b> has comprado ${t} en los últimos 2 meses. Si vendes con pérdida, Hacienda NO permite deducirla este año (tampoco si recompras en los 2 meses siguientes).</div></div>`:'';
  out.innerHTML=aviso2m+resumen+`<div class="sub" style="margin-bottom:4px">Lotes que se venden (FIFO, del más antiguo al más nuevo):</div><div style="overflow:auto"><table style="width:100%"><thead><tr><th>Compra</th><th class="num">Acc.</th><th class="num">P.compra</th><th class="num">Resultado</th></tr></thead><tbody>${lotHTML}</tbody></table></div>`;
}
/* ===== Motor de rebalanceo por bandas =====
   Peso actual (valor de mercado) vs objetivo (Diversificación → _objCache). Banda ±pp configurable.
   Reparte una aportación SOLO comprando, proporcional al hueco de las infraponderadas fuera de banda. */
function renderRebalanceo(){
  const el=document.getElementById('rebalBody'); if(!el)return; const kp=document.getElementById('rebalKpis');
  if((!_objCache||!Object.keys(_objCache).length)&&typeof renderPlanLote==='function'){ try{ renderPlanLote(); }catch(e){} }
  const oc=_objCache||{}; const tickers=Object.keys(oc);
  if(!tickers.length){ el.innerHTML='<div class="empty">Primero define objetivos en <b>Diversificación</b> (asigna Tipo y objetivos a tus empresas).</div>'; if(kp)kp.innerHTML=''; return; }
  const nm=t=>((DB.valores||{})[t]||{}).nombre||t;
  const mv={}; (typeof invPositions==='function'?invPositions():[]).forEach(p=>{ if(p.acciones>0.0001){ const t=(p.ticker||'').toUpperCase(); mv[t]=(mv[t]||0)+p.acciones*num(p.precioActual); } });
  let totMV=0; tickers.forEach(t=>{ totMV+=(mv[t]||0); });
  const sumObj=tickers.reduce((s,t)=>s+num(oc[t].obj),0);
  DB.config=DB.config||{};
  let band=num(DB.config.rebalBandPP); if(!(band>0))band=5;
  const aport=Math.max(0,num(DB.config.rebalAportacion)); const newTotal=totMV+aport;
  let rows=tickers.map(t=>{ const targetW=sumObj>0?num(oc[t].obj)/sumObj:0; const curV=mv[t]||0; const curW=totMV>0?curV/totMV:0; const driftPP=(curW-targetW)*100; const desired=targetW*newTotal; const gap=Math.max(0,desired-curV); let estado; if(driftPP<-band)estado='bajo'; else if(driftPP>band)estado='alto'; else estado='ok'; return {t,nombre:nm(t),targetW,curV,curW,driftPP,gap,estado,aportar:0}; });
  let elig=rows.filter(r=>r.estado==='bajo'&&r.gap>0); if(!elig.length)elig=rows.filter(r=>r.driftPP<0&&r.gap>0);
  const sumGap=elig.reduce((s,r)=>s+r.gap,0); let repartida=0;
  if(aport>0&&sumGap>0){ const eligSet=new Set(elig.map(r=>r.t)); rows.forEach(r=>{ if(eligSet.has(r.t)){ r.aportar=Math.round(aport*r.gap/sumGap); repartida+=r.aportar; } }); }
  rows.sort((a,b)=>{ const oa=a.estado==='ok'?1:0, ob=b.estado==='ok'?1:0; return oa-ob || Math.abs(b.driftPP)-Math.abs(a.driftPP); });
  const nFuera=rows.filter(r=>r.estado!=='ok').length;
  const estBadge=r=>r.estado==='bajo'?'<span class="eb infra">▼ infra</span>':(r.estado==='alto'?'<span class="eb sobre">▲ sobre</span>':'<span class="eb ok">en banda</span>');
  const explainHTML=`<div class="rb-explain"><div class="t">¿Qué es rebalancear y para qué sirve?</div>Con el tiempo, unas empresas suben más que otras y tu cartera se <b>desvía</b> del reparto que tú querías. Por ejemplo, si una se dispara acaba pesando mucho más de lo planeado y quedas <b>sobreexpuesto</b> a ella. <b>Rebalancear</b> es volver a acercar la cartera a tu objetivo. Aquí <b>NO se vende</b> (para no tributar plusvalías): solo se decide <b>dónde meter tu próxima aportación</b>, comprando en las que se han quedado <b>por debajo</b> de su objetivo. Así reequilibras poco a poco, solo con dinero nuevo.</div>`;
  const ctrlHTML=`<div class="rb-ctrl"><div class="f"><label>Banda de tolerancia ±</label><div style="display:flex;align-items:center;gap:6px"><input type="number" step="1" id="rebalBand" value="${band}"> <b>pp</b></div><div class="h">Tu margen: no reequilibras hasta que una empresa se desvía más de esto de su objetivo. Evita mover la cartera por pequeñeces.</div></div><div class="f"><label>Aportación €</label><input type="number" step="100" id="rebalAport" value="${aport||''}" placeholder="0"><div class="h">El dinero nuevo que vas a invertir ahora. La app lo reparte comprando en las infraponderadas fuera de banda.</div></div></div>`;
  const _ebMt=r=>r.estado==='bajo'?'<span class="mt-pill a">▼ infra</span>':(r.estado==='alto'?'<span class="mt-pill r">▲ sobre</span>':'<span class="mt-pill g">en banda</span>');
  const drows=rows.map(r=>`<tr><td class="emp"><b class="tk" data-ficha="${r.t}" style="cursor:pointer;color:var(--brand)">${r.t}</b> <span style="font-weight:600;color:#334155;font-size:11px">${(r.nombre||'').slice(0,18)}</span></td><td>${fmt(r.curV)}</td><td>${(r.curW*100).toFixed(1)}%</td><td>${(r.targetW*100).toFixed(1)}%</td><td class="${r.driftPP<0?'mt-pos':(r.driftPP>0?'mt-neg':'')}">${r.driftPP>=0?'+':''}${r.driftPP.toFixed(1)} pp</td><td class="c">${_ebMt(r)}</td><td>${r.aportar>0?'<b class="mt-pos">'+fmt(r.aportar)+'</b>':'<span class="mt-sub2">·</span>'}</td></tr>`).join('');
  const deskHTML='<div class="rb-desk"><div class="mt-wrap"><table class="mt-tbl"><thead><tr><th class="l">Empresa</th><th>Valor</th><th>% actual</th><th>% objetivo</th><th>Desvío</th><th class="c">Banda</th><th>Aportar €</th></tr></thead><tbody>'+drows+'</tbody></table></div></div>';
  const mcard=r=>{ const cls=r.estado==='bajo'?'lo':(r.estado==='alto'?'hi':'ok'); const mx=Math.max(r.curW*100,r.targetW*100,1); const barCur=Math.min(100,(r.curW*100)/mx*100), barObj=Math.min(100,(r.targetW*100)/mx*100);
    return `<div class="rcard ${cls}"><div class="rc-h"><div class="tk" data-ficha="${r.t}" style="cursor:pointer">${r.t} <span class="nm">${(r.nombre||'').slice(0,18)}</span></div><div>${estBadge(r)}</div></div><div class="rc-bars"><div class="bl">actual <b>${(r.curW*100).toFixed(1)}%</b></div><div class="bar"><i style="width:${barCur}%;background:#2563eb"></i></div><div class="bl">objetivo <b>${(r.targetW*100).toFixed(1)}%</b></div><div class="bar"><i style="width:${barObj}%;background:#94a3b8"></i></div></div><div class="rc-f"><div class="m"><span>Valor</span><b>${fmt(r.curV)}</b></div><div class="m"><span>Desvío</span><b class="${r.driftPP<0?'pos':(r.driftPP>0?'neg':'')}">${r.driftPP>=0?'+':''}${r.driftPP.toFixed(1)} pp</b></div>${r.aportar>0?`<div class="m hi"><span>Aportar</span><b>${fmt(r.aportar)}</b></div>`:''}</div></div>`; };
  const mobHTML='<div class="rb-mob">'+rows.map(mcard).join('')+'</div>';
  const legendHTML=`<div class="rb-legend"><div class="lt">¿Qué significa cada valor?</div><dl><dt>Valor</dt><dd>Cuánto vale hoy tu posición en esa empresa (acciones × cotización).</dd><dt>% actual</dt><dd>El peso que tiene esa empresa en tu cartera <b>ahora mismo</b> (su valor ÷ valor total).</dd><dt>% objetivo</dt><dd>El peso que <b>tú decidiste</b> en <b>Diversificación</b> (objetivos € normalizados a 100%).</dd><dt>Desvío</dt><dd>Diferencia entre el % actual y el objetivo, en <b>puntos porcentuales (pp)</b>. <b class="neg">+</b> pesa de más (sobreponderada); <b class="pos">−</b> pesa de menos (infraponderada).</dd><dt>Banda</dt><dd>Si el desvío supera ±${band} pp sale <b>fuera de banda</b>: <span class="eb sobre">▲ sobre</span> o <span class="eb infra">▼ infra</span>. Si no, <span class="eb ok">en banda</span> = no tocar.</dd><dt>Aportar €</dt><dd>Cuánto de tu aportación conviene meter ahí para acercarla al objetivo. Solo <b>compra</b>, proporcional al hueco de las infraponderadas fuera de banda.</dd></dl></div>`;
  // === P7 · Ajuste con venta consciente de fiscalidad ===
  var _p7='';
  try{ var FISC=(typeof fiscalidadData==='function')?fiscalidadData():null;
    if(FISC&&FISC.openLots){
      var _lots={}; FISC.openLots.forEach(function(l){ (_lots[l.t]=_lots[l.t]||[]).push(l); });
      var overR=rows.filter(function(r){return r.driftPP>0.01;}).map(function(r){
        var exceso=Math.max(0,r.curV-r.targetW*totMV); var pa=(_lots[r.t]&&_lots[r.t][0]&&_lots[r.t][0].precioActual)||0;
        var sh=pa>0?exceso/pa:0, real=0, sold=0; (_lots[r.t]||[]).forEach(function(l){ if(sh<=1e-6)return; var take=Math.min(sh,l.acciones); real+=(l.precioActual-l.precio)*take; sold+=take; sh-=take; });
        return {t:r.t,driftPP:r.driftPP,exceso:exceso,soldAcc:Math.round(sold),real:real,effRatio:exceso>0?real/exceso:0}; }).filter(function(x){return x.exceso>0.5;});
      if(overR.length){
        overR.sort(function(a,b){return a.effRatio-b.effRatio;});
        var totRec=overR.reduce(function(s,x){return s+x.exceso;},0), totReal=overR.reduce(function(s,x){return s+x.real;},0);
        var perdPrevia=Math.max(0,-FISC.realGainY), offsetTot=perdPrevia+FISC.harvestable;
        var baseImp=Math.max(0,totReal-offsetTot), impuesto=(typeof _impuestoAhorro==='function')?_impuestoAhorro(baseImp):0, tasaEf=totReal>0?impuesto/totReal*100:0;
        var eCol=function(x){return x<0.15?'#16a34a':(x<0.4?'#d97706':'#dc2626');};
        var eLbl=function(x){return x.real<0?'compensa (pérdida)':(x.effRatio<0.15?'peaje bajo':(x.effRatio<0.4?'peaje medio':'peaje alto'));};
        var trs=overR.map(function(x,i){ return '<tr><td class="c">'+(i+1)+'</td><td class="l"><b class="tk" data-ficha="'+x.t+'" style="color:var(--brand)">'+x.t+'</b></td><td class="mt-neg">+'+x.driftPP.toFixed(1)+' pp</td><td>'+fmt(x.exceso)+'</td><td>'+x.soldAcc+'</td><td class="'+(x.real>=0?'mt-neg':'mt-pos')+'"><b>'+(x.real>=0?'+':'')+fmt(x.real)+'</b></td><td><span class="p7eff" style="color:'+eCol(x.effRatio)+'">'+(x.effRatio*100).toFixed(0)+'%</span></td><td><span class="p7efb" style="background:'+eCol(x.effRatio)+'">'+eLbl(x)+'</span></td></tr>'; }).join('');
        var mcards=overR.map(function(x,i){ return '<div class="p7card"><div class="p7ch"><div class="p7rk">'+(i+1)+'</div><div class="p7ctk" data-ficha="'+x.t+'">'+x.t+'</div><span class="p7efb" style="background:'+eCol(x.effRatio)+'">'+eLbl(x)+'</span></div><div class="p7cg"><div class="m"><span>Sobre objetivo</span><b class="neg">+'+x.driftPP.toFixed(1)+' pp</b></div><div class="m"><span>Recortar</span><b>'+fmt(x.exceso)+'</b></div><div class="m"><span>Vender (FIFO)</span><b>'+x.soldAcc+' acc</b></div><div class="m"><span>Plusvalía</span><b class="'+(x.real>=0?'neg':'pos')+'">'+(x.real>=0?'+':'')+fmt(x.real)+'</b></div></div></div>'; }).join('');
        window._rebP7Open=window._rebP7Open||false;
        _p7='<div class="p7blk'+(window._rebP7Open?' open':'')+'"><div class="p7blk-h"><span class="arw">▶</span><span class="bt">✂️ Ajuste con venta (consciente de fiscalidad)</span><span class="bsum">'+overR.length+' sobreponderadas · peaje fiscal</span></div><div class="p7blk-b"><div class="p7pad">'
          +'<div class="p7intro"><b class="h">¿Qué es esto?</b>El rebalanceo de arriba reequilibra <b>solo comprando</b> con dinero nuevo (sin tributar). Si en cambio <b>recortas vendiendo</b> una posición disparada, esa venta <b>aflora plusvalías que tributan</b>. Aquí ves, de tus sobreponderadas, cuánto recortarías para volver al objetivo y el <b>peaje fiscal</b> de cada una (criterio <b>FIFO</b>), de menos a más impuesto.</div>'
          +'<div class="p7kpis"><div class="k hero"><div class="l">Impuesto si recortas todo</div><div class="v">'+fmt(impuesto)+'</div><div class="p">tasa efectiva '+tasaEf.toFixed(0)+'%</div></div>'
          +'<div class="k"><div class="l">Total a recortar</div><div class="v">'+fmt(totRec)+'</div><div class="p">para volver a objetivo</div></div>'
          +'<div class="k"><div class="l">Plusvalía aflorada</div><div class="v neg">+'+fmt(totReal)+'</div><div class="p">ganancia realizada FIFO</div></div>'
          +'<div class="k"><div class="l">Puedes compensar</div><div class="v pos">'+fmt(offsetTot)+'</div><div class="p">pérdida del año + minusvalías</div></div></div>'
          +'<div class="p7desk"><div class="mt-wrap"><table class="mt-tbl"><thead><tr><th class="c">#</th><th class="l">Empresa</th><th>Sobre obj.</th><th>Recortar</th><th>Vender</th><th>Plusvalía</th><th>Peaje/€</th><th class="c">Nivel</th></tr></thead><tbody>'+trs+'</tbody></table></div></div>'
          +'<div class="p7mob">'+mcards+'</div>'
          +'<div class="p7tip"><b>💡 Lo importante.</b> Recortar tus ganadores grandes dispara la factura (llevan años de plusvalía). <b>Rebalancea primero con dinero nuevo</b> (arriba); si vas a vender, <b>empieza por las de menor peaje</b>. Hasta <b>'+fmt(offsetTot)+'</b> de plusvalía saldría <b>sin tributar</b> (compensas pérdida del año + minusvalías latentes). Y recuerda la <b>regla de los 2 meses</b>: si vendes con pérdida y recompras el mismo valor en menos de 2 meses, esa pérdida no computa.</div>'
          +'<div class="p7foot">Orientativo, no es asesoramiento fiscal. FIFO = Hacienda vende primero las acciones más antiguas (no eliges lote). Impuesto por tramos del ahorro (19–28%) sobre la base tras compensar.</div>'
          +'</div></div></div>';
      }
    }
  }catch(e){}
  el.innerHTML=explainHTML+ctrlHTML+deskHTML+mobHTML+legendHTML+_p7;
  if(!el._p7Bound){ el._p7Bound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-ficha]'))return; var h=e.target.closest('.p7blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); window._rebP7Open=b.classList.contains('open'); } }); }
  if(kp)kp.innerHTML='<div class="rb-kpis">'
    +`<div class="k"><div class="l">Valor cartera</div><div class="v">${fmt(totMV)}</div><div class="p">a precio de mercado hoy</div></div>`
    +`<div class="k"><div class="l">Fuera de banda</div><div class="v ${nFuera?'neg':''}">${nFuera} / ${rows.length}</div><div class="p">se desvían más de ±${band} pp</div></div>`
    +`<div class="k"><div class="l">Aportación</div><div class="v">${fmt(aport)}</div><div class="p">dinero nuevo a invertir</div></div>`
    +`<div class="k hero"><div class="l">Repartida</div><div class="v">${fmt(repartida)}</div><div class="p">comprando en las infraponderadas</div></div>`
    +'</div>';
  { const _b=document.getElementById('rebalBand'), _a=document.getElementById('rebalAport');
    if(_b)_b.addEventListener('change',()=>{ DB.config.rebalBandPP=Math.max(0,num(_b.value)); if(typeof scheduleSave==='function')scheduleSave(); renderRebalanceo(); });
    if(_a)_a.addEventListener('change',()=>{ DB.config.rebalAportacion=Math.max(0,num(_a.value)); if(typeof scheduleSave==='function')scheduleSave(); renderRebalanceo(); });
  }
}
// === Capital pignorado: simulador de préstamo con garantía de cartera (crédito lombardo /
//     préstamo pignorado). Vista nativa con el estilo del resto de Plan (.blk, .patgrid,
//     .proy-kpis, mt-tbl) — misma lógica que el simulador de referencia, sin sliders (inputs
//     numéricos, como Proyección) y gráficos en canvas (como drawProyChart). ===
function pigDefaults(){
  return { modo:'gasto', cartera:400000, aportacion:37500, rendimiento:5, horizonte:40, edadActual:60,
    ltvObjetivo:20, tipoCarry:4.0, yieldReinversion:5.5,
    edadInicioPrestamo:80, retiradaAnual:30000, tipoGasto:4.0, pagarBolsillo:false };
}
function pigCfg(){
  DB.config.pignorado = Object.assign(pigDefaults(), DB.config.pignorado||{});
  return DB.config.pignorado;
}
function pigSimular(c){
  var rows=[]; var cartera=c.cartera; var deuda0=c.cartera*(c.ltvObjetivo/100);
  var deuda=(c.modo==='carry')?deuda0:0;
  for(var y=1;y<=c.horizonte;y++){
    var interesAnual, ingresoExtra;
    cartera = cartera*(1+c.rendimiento/100) + c.aportacion;
    if(c.modo==='carry'){
      interesAnual = deuda0*(c.tipoCarry/100);
      var dividendoAnual = deuda0*(c.yieldReinversion/100);
      ingresoExtra = dividendoAnual - interesAnual;
    } else {
      var deudaPrev=deuda;
      interesAnual = deudaPrev*(c.tipoGasto/100);
      var edadEseAno = c.edadActual+y;
      var draw=(edadEseAno>=c.edadInicioPrestamo)?c.retiradaAnual:0;
      deuda = c.pagarBolsillo ? (deudaPrev+draw) : (deudaPrev*(1+c.tipoGasto/100)+draw);
      ingresoExtra = draw;
    }
    var deudaRow = (c.modo==='carry') ? deuda0 : deuda;
    var ltv = cartera>0 ? (deudaRow/cartera) : 0;
    rows.push({year:y, edad:c.edadActual+y, cartera:cartera, deuda:deudaRow, interes:interesAnual, ingresoExtra:ingresoExtra, ltv:ltv});
  }
  return rows;
}
function pigParamsCartera(c){
  return [
    ['cartera','Cartera actual (€)',c.cartera,500],
    ['aportacion','Aportación nueva al año (€)',c.aportacion,500],
    ['rendimiento','Revalorización anual esperada (%)',c.rendimiento,0.5],
    ['horizonte','Horizonte a simular (años)',c.horizonte,1],
    ['edadActual','Tu edad actual (aprox.)',c.edadActual,1]
  ];
}
function pigParamsPrestamo(c){
  if(c.modo==='carry'){
    return [
      ['ltvObjetivo','LTV al pedirlo, deuda/cartera hoy (%)',c.ltvObjetivo,1],
      ['tipoCarry','Tipo de interés del préstamo (%)',c.tipoCarry,0.1],
      ['yieldReinversion','Dividendo de lo que compres con el préstamo (%)',c.yieldReinversion,0.1]
    ];
  }
  return [
    ['edadInicioPrestamo','Empiezas a pedirlo a partir de esta edad',c.edadInicioPrestamo,1],
    ['retiradaAnual','Cuánto pides cada año, desde esa edad (€)',c.retiradaAnual,1000],
    ['tipoGasto','Tipo de interés del préstamo (%)',c.tipoGasto,0.1]
  ];
}
function pigCampos(list){
  return list.map(function(f){ return '<label>'+f[1]+'<input type="number" step="'+f[3]+'" data-pig="'+f[0]+'" value="'+f[2]+'"></label>'; }).join('');
}
function renderPignoradoParams(){
  var c=pigCfg();
  var elC=document.getElementById('pigParamsCartera'); if(elC) elC.innerHTML=pigCampos(pigParamsCartera(c));
  var tabs=document.getElementById('pigModoTabs');
  if(tabs){ tabs.querySelectorAll('button').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-pigmodo')===c.modo); }); }
  var elP=document.getElementById('pigParamsPrestamo'); if(elP) elP.innerHTML=pigCampos(pigParamsPrestamo(c));
  var wrap=document.getElementById('pigBolsilloWrap');
  if(wrap){
    wrap.style.display = c.modo==='gasto' ? 'flex' : 'none';
    var chk=document.getElementById('pigBolsillo'); if(chk) chk.checked = !!c.pagarBolsillo;
  }
}
function pigStatTile(label,value,note,hero){
  return '<div class="k'+(hero?' hero':'')+'"><div class="l">'+label+'</div><div class="v">'+value+'</div><div class="p">'+note+'</div></div>';
}
function renderPignoradoKpis(c,rows){
  var pct=function(x){ return x.toFixed(1)+'%'; };
  var last=rows[rows.length-1], first=rows[0];
  var html='';
  if(c.modo==='carry'){
    html += pigStatTile('Ingreso extra al año', fmt(first.ingresoExtra), 'Dividendo ('+c.yieldReinversion.toFixed(1)+'%) menos interés ('+c.tipoCarry.toFixed(1)+'%) sobre '+fmt(c.cartera*c.ltvObjetivo/100), true);
    html += pigStatTile('Deuda pedida (fija)', fmt(c.cartera*c.ltvObjetivo/100), 'No crece: el interés se paga con el propio dividendo');
    html += pigStatTile('LTV al cabo de '+c.horizonte+' años', pct(last.ltv*100), (last.ltv*100)<c.ltvObjetivo?'Baja porque la cartera crece más que la deuda':'Sube: revisa tus supuestos');
  } else {
    var totalPedido=0, anosPidiendo=0;
    rows.forEach(function(r){ totalPedido+=r.ingresoExtra; if(r.ingresoExtra>0) anosPidiendo++; });
    var dentro = c.edadInicioPrestamo <= c.edadActual+c.horizonte;
    if(dentro){
      html += pigStatTile('Edad a la que empiezas a pedir', c.edadInicioPrestamo+' años', 'Hasta entonces: pura acumulación, deuda en 0', true);
      html += pigStatTile('Total pedido en '+anosPidiendo+' años', fmt(totalPedido), fmt(c.retiradaAnual)+' cada año desde esa edad');
      html += pigStatTile('LTV a los '+(c.edadActual+c.horizonte)+' años', pct(last.ltv*100), last.ltv>0.5?'Por encima del 50% — zona de riesgo':(last.ltv>0.3?'Por encima del 30% — vigilar':'Dentro de un rango tranquilo'));
    } else {
      html += pigStatTile('Edad a la que empiezas a pedir', c.edadInicioPrestamo+' años', 'Fuera del horizonte simulado — sube "Horizonte a simular" para verlo', true);
      html += pigStatTile('Cartera a los '+(c.edadActual+c.horizonte)+' años', fmt(last.cartera), 'Sin deuda todavía en este horizonte');
      html += pigStatTile('LTV', '0.0%', 'Aún no has empezado a pedir');
    }
  }
  var el=document.getElementById('pigKpis'); if(el) el.innerHTML=html;
}
function pigNiceMax(n){
  if(n<=0) return 10;
  var mag=Math.pow(10, Math.floor(Math.log10(n)));
  var steps=[1,2,2.5,5,10];
  for(var i=0;i<steps.length;i++){ var cand=steps[i]*mag; if(cand>=n) return cand; }
  return 10*mag;
}
function pigFmtCompact(v){
  if(Math.abs(v)>=1000000) return (v/1000000).toFixed(2)+'M';
  if(Math.abs(v)>=1000) return Math.round(v/1000)+'k';
  return Math.round(v).toString();
}
function pigDrawChart1(rows){
  var cv=document.getElementById('pigChart1'); if(!cv) return;
  var ctx=cv.getContext('2d'); var W=cv.width=cv.clientWidth||700, H=cv.height=240;
  ctx.clearRect(0,0,W,H);
  var pad={l:46,r:8,t:10,b:20};
  var n=rows.length;
  var maxV=pigNiceMax(Math.max.apply(null, rows.map(function(r){return Math.max(r.cartera,r.deuda);})));
  function X(i){ return pad.l+(W-pad.l-pad.r)*(n<=1?0.5:i/(n-1)); }
  function Y(v){ return pad.t+(H-pad.t-pad.b)*(1-(v/maxV)); }
  ctx.strokeStyle='#e5e7eb'; ctx.fillStyle='#94a3b8'; ctx.font='10px sans-serif'; ctx.textAlign='right';
  for(var g=0; g<=4; g++){ var v=maxV*g/4, y=Y(v); ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(W-pad.r,y); ctx.stroke(); ctx.fillText(pigFmtCompact(v), pad.l-6, y+3); }
  function area(getFn, fill, stroke){
    ctx.beginPath(); ctx.moveTo(X(0), Y(getFn(rows[0])));
    for(var i=1;i<n;i++) ctx.lineTo(X(i), Y(getFn(rows[i])));
    ctx.lineTo(X(n-1), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.closePath();
    ctx.fillStyle=fill; ctx.fill();
    ctx.beginPath(); ctx.moveTo(X(0), Y(getFn(rows[0])));
    for(var j=1;j<n;j++) ctx.lineTo(X(j), Y(getFn(rows[j])));
    ctx.strokeStyle=stroke; ctx.lineWidth=2; ctx.stroke();
  }
  area(function(r){return r.cartera;}, 'rgba(22,163,74,.10)', '#16a34a');
  area(function(r){return r.deuda;}, 'rgba(124,58,237,.12)', '#7c3aed');
  ctx.fillStyle='#6b7280'; ctx.font='10px sans-serif'; ctx.textAlign='center';
  var ticks=Math.min(n,6);
  for(var t=0;t<ticks;t++){ var idx=Math.round(t*(n-1)/(ticks-1||1)); ctx.fillText(rows[idx].edad+' a', X(idx), H-4); }
}
function pigDrawChart2(rows){
  var cv=document.getElementById('pigChart2'); if(!cv) return;
  var ctx=cv.getContext('2d'); var W=cv.width=cv.clientWidth||700, H=cv.height=150;
  ctx.clearRect(0,0,W,H);
  var pad={l:36,r:8,t:10,b:20};
  var n=rows.length;
  var maxV=Math.max(60, pigNiceMax(Math.max.apply(null, rows.map(function(r){return r.ltv*100;}))));
  function X(i){ return pad.l+(W-pad.l-pad.r)*(n<=1?0.5:i/(n-1)); }
  function Y(v){ return pad.t+(H-pad.t-pad.b)*(1-(v/maxV)); }
  ctx.strokeStyle='#e5e7eb'; ctx.fillStyle='#94a3b8'; ctx.font='10px sans-serif'; ctx.textAlign='right';
  for(var g=0; g<=4; g++){ var v=maxV*g/4, y=Y(v); ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(W-pad.r,y); ctx.stroke(); ctx.fillText(v.toFixed(0)+'%', pad.l-6, y+3); }
  ctx.beginPath(); ctx.moveTo(X(0), Y(rows[0].ltv*100));
  for(var i=1;i<n;i++) ctx.lineTo(X(i), Y(rows[i].ltv*100));
  ctx.lineTo(X(n-1), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.closePath();
  ctx.fillStyle='rgba(245,158,11,.14)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(X(0), Y(rows[0].ltv*100));
  for(var j=1;j<n;j++) ctx.lineTo(X(j), Y(rows[j].ltv*100));
  ctx.strokeStyle='#f59e0b'; ctx.lineWidth=2; ctx.stroke();
  function refLine(val,color,label){ var ry=Y(val); ctx.setLineDash([4,4]); ctx.strokeStyle=color; ctx.beginPath(); ctx.moveTo(pad.l,ry); ctx.lineTo(W-pad.r,ry); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle=color; ctx.textAlign='right'; ctx.font='9.5px sans-serif'; ctx.fillText(label, W-pad.r, ry-3); }
  refLine(30,'#b8862b','30% aviso'); refLine(50,'#b0393a','50% riesgo');
  ctx.fillStyle='#6b7280'; ctx.font='10px sans-serif'; ctx.textAlign='center';
  var ticks=Math.min(n,6);
  for(var t=0;t<ticks;t++){ var idx=Math.round(t*(n-1)/(ticks-1||1)); ctx.fillText(rows[idx].edad+' a', X(idx), H-4); }
}
function renderPignoradoTabla(c,rows){
  var body='';
  rows.forEach(function(r){
    var ltvPct=r.ltv*100;
    var pillCls = ltvPct>50?'r':(ltvPct>30?'a':'g');
    body += '<tr><td class="l">'+r.year+' · '+r.edad+'a</td><td>'+fmt(r.cartera)+'</td><td>'+fmt(r.deuda)+'</td><td>'+fmt(r.interes)+'</td><td>'+fmt(r.ingresoExtra)+'</td><td class="c"><span class="mt-pill '+pillCls+'">'+ltvPct.toFixed(1)+'%</span></td></tr>';
  });
  var el=document.getElementById('pigTablaBody'); if(el) el.innerHTML=body;
}
function renderPignorado(){
  var view=document.getElementById('view-pignorado'); if(!view) return;
  var c=pigCfg();
  renderPignoradoParams();
  var rows=pigSimular(c);
  renderPignoradoKpis(c,rows);
  pigDrawChart1(rows);
  pigDrawChart2(rows);
  renderPignoradoTabla(c,rows);

  if(!view._pigBound){
    view._pigBound=true;
    view.addEventListener('click', function(e){
      var mb=e.target.closest('[data-pigmodo]');
      if(mb){ var c2=pigCfg(); c2.modo=mb.getAttribute('data-pigmodo'); if(typeof scheduleSave==='function')scheduleSave(); renderPignorado(); return; }
      if(e.target.closest('input,select,button,a'))return;
      var h=e.target.closest('.blk-h'); if(h){ h.parentElement.classList.toggle('open'); }
    });
    view.addEventListener('change', function(e){
      var t=e.target; if(!t)return;
      if(t.id==='pigBolsillo'){ var c3=pigCfg(); c3.pagarBolsillo=t.checked; if(typeof scheduleSave==='function')scheduleSave(); renderPignorado(); return; }
      if(t.dataset && t.dataset.pig){ var c4=pigCfg(); c4[t.dataset.pig]=num(t.value); if(typeof scheduleSave==='function')scheduleSave(); renderPignorado(); return; }
    });
    window.addEventListener('resize', function(){ var v=document.getElementById('view-pignorado'); if(v && v.classList.contains('active')){ var c5=pigCfg(); var rows5=pigSimular(c5); pigDrawChart1(rows5); pigDrawChart2(rows5); } });
  }
}
// === Base de gasto/ingreso recurrente = presupuesto mensual del año en curso (evita distorsión de gastos puntuales) ===
function gastoMensualPresu(){ const nowY=new Date().getFullYear(); let g=0,has=false; (DB.presupuesto||[]).forEach(p=>{ const y=(typeof pAnio==='function')?pAnio(p):p.anio; if(y!==nowY)return; const c=(typeof catById==='function')?catById(p.categoriaId):null; if(c&&c.tipo==='gasto'){ g+=(typeof mensual==='function')?mensual(p):num(p.importe); has=true; } }); return has?g:null; }
function ingMensualPresu(){ const nowY=new Date().getFullYear(); let ing=0,has=false; (DB.presupuesto||[]).forEach(p=>{ const y=(typeof pAnio==='function')?pAnio(p):p.anio; if(y!==nowY)return; const c=(typeof catById==='function')?catById(p.categoriaId):null; if(c&&c.tipo==='ingreso'){ ing+=(typeof mensual==='function')?mensual(p):num(p.importe); has=true; } }); return has?ing:null; }
function gastoEsencialPresu(){ const nowY=new Date().getFullYear(); let g=0,anyEs=false; (DB.presupuesto||[]).forEach(p=>{ const y=(typeof pAnio==='function')?pAnio(p):p.anio; if(y!==nowY)return; const c=(typeof catById==='function')?catById(p.categoriaId):null; if(c&&c.tipo==='gasto'&&c.esencial){ g+=(typeof mensual==='function')?mensual(p):num(p.importe); anyEs=true; } }); return anyEs?g:null; }
// === Proyección de cierre de presupuesto (burn-rate lineal según el ritmo de gasto) ===
function proyeccionCierre(){ const nowY=new Date().getFullYear(); const startY=Date.UTC(nowY,0,1), endY=Date.UTC(nowY+1,0,1); const frac=Math.min(1,Math.max(0.02,(Date.now()-startY)/(endY-startY)));
  /* [C15 · 27-jul-2026] Sumaba por m.tipo sin mirar el tipo de la categoría: las devoluciones
     inflaban a la vez el gasto acumulado y los ingresos, y como la proyección es el gasto del año
     dividido por la fracción transcurrida, el error se multiplicaba al extrapolar. Con la base real
     el gasto de 2026 baja 222 € y la proyección a cierre, unos 390 €. Mismo criterio que el resto
     del hogar: manda el tipo de la CATEGORÍA (_movBudget). */
  let realYTD=0,ingYTD=0; (DB.movimientos||[]).forEach(m=>{ if(!m.fecha||m.fecha.slice(0,4)!==String(nowY))return; const b=_movBudget(m); realYTD+=b.gas||0; ingYTD+=b.ing||0; });
  const presAnual=(typeof gastoMensualPresu==='function')?((gastoMensualPresu()||0)*12):0;
  if(realYTD<=0||presAnual<=0)return null;
  const proy=realYTD/frac; const desv=proy-presAnual; const prorrat=presAnual*frac;
  return {realYTD,ingYTD,frac,proy,presAnual,desv,prorrat}; }
// === Estado de resultados de dividendos: cobrado real del año vs previsto + crecimiento (DGR) ===
function dividendosEstado(){ if(typeof simYearTotal!=='function')return null; const nowY=new Date().getFullYear();
  const prevAnual=num(simYearTotal(nowY)), prevYear=num(simYearTotal(nowY-1));
  const ops=(typeof _allOps==='function')?_allOps():(DB.operaciones||[]);
  /* [27-sep-2026] una venta del MISMO día del pago no resta: el corte del dividendo es anterior */ const sharesAt=(t,ms)=>{ let sh=0; ops.forEach(o=>{ if((o.ticker||'').toUpperCase()===t&&o.fecha){ const om=Date.parse(o.fecha+'T00:00:00'); if(om<ms||(om===ms&&o.tipo!=='venta'))sh+=(o.tipo==='venta'?-1:1)*num(o.acciones); } }); return sh; };
  let cobradoYTD=0; const dvO=DB.dividendos||{}; Object.keys(dvO).forEach(t=>{ const T=(t||'').toUpperCase(); (dvO[t]||[]).forEach(d=>{ if(d.fecha&&d.fecha.slice(0,4)===String(nowY)&&divEsCobrado(d)){ const dm=Date.parse(d.fecha+'T00:00:00'); if(!isNaN(dm))cobradoYTD+=sharesAt(T,dm)*num(d.importe); } }); });
  const dgr=(prevYear>0)?(prevAnual/prevYear-1):null; const pctCobrado=prevAnual>0?cobradoYTD/prevAnual:null;
  return {nowY,cobradoYTD,prevAnual,prevYear,dgr,pctCobrado}; }
// === Score de salud financiera: media de 4 pilares (ahorro, fondo emergencia, diversificación, alfa) ===
/* ===== P8 · Tablero "Cómo voy" (síntesis ahorro + patrimonio + inversión + salud) ===== */
function saludFinanciera(){ const clamp=x=>Math.max(0,Math.min(100,x));
  const gp=(typeof gastoMensualPresu==='function')?gastoMensualPresu():null; const ip=(typeof ingMensualPresu==='function')?ingMensualPresu():null;
  const hoy=Date.now(), y1=hoy-365.25*86400000; let ingR=0,gasR=0; (DB.movimientos||[]).forEach(m=>{ if(m.fecha){ const ms=Date.parse(m.fecha+'T00:00:00'); if(ms>=y1&&ms<=hoy){ if((m.tipo||'')==='ingreso')ingR+=num(m.importe); else if((m.tipo||'')==='gasto')gasR+=num(m.importe); } } });
  const ingM=(ip!=null&&ip>0)?ip:(ingR/12), gasM=(gp!=null&&gp>0)?gp:(gasR/12);
  const tasa=ingM>0?(ingM-gasM)/ingM:null; const sAhorro=tasa==null?null:clamp(tasa/0.20*100);
  const FE=(typeof fondoEmergencia==='function')?fondoEmergencia():null; const meses=FE?FE.meses:null; const sFondo=meses==null?null:clamp(meses/6*100);
  const pos=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001); let sDiv=null,topW=null,effN=null;
  if(pos.length){ const tot=pos.reduce((s,p)=>s+p.acciones*num(p.precioActual),0); if(tot>0){ const ws=pos.map(p=>p.acciones*num(p.precioActual)/tot); topW=Math.max(...ws); const hhi=ws.reduce((s,w)=>s+w*w,0); effN=hhi>0?1/hhi:0; const sEff=clamp((effN-2)/8*100); const sTop=clamp((0.40-topW)/0.30*100); sDiv=sEff*0.6+sTop*0.4; } }
  // Rentab. vs índice: igualar al IBEX ya es un buen resultado (baseline 72). Batir +6% → 100; quedarse -6% → ~44. Menos castigo por empatar/quedarse justo por debajo.
  const CR=(typeof carteraRentabilidad==='function')?carteraRentabilidad():null; const alfa=CR?CR.alfa:null; const sRent=alfa==null?null:clamp(72+alfa/0.06*28);
  const pilares=[{k:'Ahorro',s:sAhorro,d:tasa!=null?(tasa*100).toFixed(0)+'% tasa':'sin datos'},{k:'Fondo emergencia',s:sFondo,d:meses!=null?meses.toFixed(1)+' meses':'sin datos'},{k:'Diversificación',s:sDiv,d:(effN!=null)?(effN.toFixed(1)+' efect. · top '+(topW*100).toFixed(0)+'%'):'sin datos'},{k:'Rentab. vs índice',s:sRent,d:alfa!=null?((alfa>=0?'+':'')+(alfa*100).toFixed(1)+'% alfa'):'sin datos'}];
  const valid=pilares.filter(p=>p.s!=null); const score=valid.length?valid.reduce((s,p)=>s+p.s,0)/valid.length:null;
  return {pilares,score}; }
// === Fondo de emergencia: meses de gastos cubiertos con el efectivo del Patrimonio (incluye R4) ===
function fondoEmergencia(){ const snaps=(typeof patSnaps==='function')?patSnaps():[]; const last=snaps[snaps.length-1]; let efectivo=0; if(last)(last.lineas||[]).forEach(l=>efectivo+=num(l.ef));
  const gp=(typeof gastoMensualPresu==='function')?gastoMensualPresu():null; let gastoMes, base;
  if(gp!=null&&gp>0){ gastoMes=gp; base='presupuesto'; }
  else { const hoy=Date.now(), y1=hoy-365.25*86400000; let g12=0; (DB.movimientos||[]).forEach(m=>{ if((m.tipo||'')==='gasto'&&m.fecha){ const ms=Date.parse(m.fecha+'T00:00:00'); if(!isNaN(ms)&&ms>=y1&&ms<=hoy)g12+=num(m.importe); } }); if(g12<=0){ const porY={}; (DB.movimientos||[]).forEach(m=>{ if((m.tipo||'')==='gasto'&&m.fecha){ const y=+m.fecha.slice(0,4); if(y)porY[y]=(porY[y]||0)+num(m.importe); } }); const ys=Object.keys(porY).map(Number).sort((a,b)=>b-a); if(ys.length)g12=porY[ys[0]]; } gastoMes=g12/12; base='real'; }
  const meses=gastoMes>0?efectivo/gastoMes:null;
  let estado='—'; if(meses!=null){ if(meses<3)estado='rojo'; else if(meses<6)estado='ambar'; else estado='verde'; }
  const gEs=(typeof gastoEsencialPresu==='function')?gastoEsencialPresu():null; const gastoEsencial=gEs; const mesesEsencial=(gEs!=null&&gEs>0)?efectivo/gEs:null;
  return {efectivo,gastoMes,meses,estado,base,gastoEsencial,mesesEsencial}; }
// === Saldo de caja disponible HOY (bróker): saldo inicial + movimientos con fecha ≤ hoy ===
function _saldoCajaHoy(){ const cfg=DB.cajaConfig||{}; if(cfg.saldoIni==null||cfg.saldoIni==='')return null; const hoy=new Date()._isoL(); let q=num(cfg.saldoIni); (typeof cajaMovs==='function'?cajaMovs():[]).forEach(mv=>{ if((mv.fecha||'')<=hoy)q+=num(mv.entra)-num(mv.sale); }); return q; }
// === Motor "próxima mejor compra": Score × infraponderación vs objetivo × banda de entrada, repartiendo la caja disponible ===
/* [29-sep-2026 · decisión de Carlos] Las empresas con un bloqueo (MANTENER, señal abierta, trimestre
   en rojo…) SIGUEN siendo candidatas y pueden recibir dinero, pero el motivo se ve bajo el nombre.
   Antes solo se veía la columna Decisión; el trimestre en rojo de AMS no aparecía en ningún sitio. */
function _proxBloqHTML(x){ try{ if(typeof khBloqueosCompra!=='function') return '';
  const a=(DB.analisis||[]).find(y=>(y.ticker||'').toUpperCase()===x.t); const b=khBloqueosCompra(x.t,a)||[];
  if(!b.length) return '';
  return '<div style="font-size:11px;font-weight:600;color:#b45309;margin-top:2px;white-space:normal">⚠ '+b.map(z=>z.txt).join(' · ')+'</div>';
}catch(e){ return ''; } }
function proximaCompra(){ if(typeof cmpScore!=='function')return null;
  const held={}; try{ (invPositions()||[]).forEach(p=>{ if(p.acciones>0.0001)held[(p.ticker||'').toUpperCase()]=p; }); }catch(e){}
  if((!_objCache||!Object.keys(_objCache).length)&&typeof renderPlanLote==='function'){ try{ renderPlanLote(); }catch(e){} }
  const oc=_objCache||{};
  const marginBand=(cot,entMax,entMin)=>{ if(!(cot>0)||!(entMax>0))return {estado:'sin banda',dist:null,margen:50}; const d=(cot-entMax)/entMax;
    if(cot<=entMax){ const prof=entMin>0?(entMax-cot)/((entMax-entMin)||entMax):0; return {estado:'🟢 en banda',dist:d,margen:70+Math.max(0,Math.min(1,prof))*30}; }
    return {estado:(d>0.25?'🔴 ':'🟡 ')+'+'+(d*100).toFixed(0)+'%',dist:d,margen:Math.max(0,70-d/0.25*70)}; };
  const items=(DB.analisis||[]).map(a=>{ const t=(a.ticker||'').toUpperCase(); const cot=(typeof precioDe==='function')?num(precioDe(a)):num(a.cotizacion),entMax=num(a.entMax),entMin=num(a.entMin),stop=num(a.stopTesis); const score=cmpScore(a); const dec=(a.decision||'').toUpperCase();
    const o=oc[t]||{}; const obj=num(o.obj),real=num(o.real); const gap=Math.max(0,obj-real); const gapPct=obj>0?gap/obj:0; const infraP=Math.max(0,Math.min(100,gapPct/0.5*100));
    const mb=marginBand(cot,entMax,entMin); const enBanda=(cot>0&&entMax>0&&cot<=entMax); const stopTocado=(stop>0&&cot>0&&cot<=stop);
    const prio=0.5*(score!=null?score:50)+0.3*infraP+0.2*mb.margen;
    return {t,cot,entMax,entMin,stop,score,dec,obj,real,gap,gapPct,infraP,estado:mb.estado,dist:mb.dist,margen:mb.margen,enBanda,stopTocado,prio,held:!!held[t]}; }).filter(x=>x.cot>0);
  const cand=items.filter(x=>x.enBanda&&!x.stopTocado&&x.dec!=='VENDER').sort((a,b)=>b.prio-a.prio);
  const cajaHoy=_saldoCajaHoy(); const capByCash=(cajaHoy!=null&&isFinite(cajaHoy)); let rem=capByCash?Math.max(0,cajaHoy):Infinity;  /* [29-sep · arreglo 3] caja a 0 o negativa = no hay dinero, no «sin límite» */ let recTotal=0;
  cand.forEach(x=>{ let rec=Math.min(x.gap,rem); if(!isFinite(rec))rec=x.gap; if(rec<0)rec=0; x.rec=Math.round(rec); x.acc=x.cot>0?Math.floor(x.rec/x.cot):0; if(capByCash){rem-=rec; if(rem<0)rem=0;} recTotal+=x.rec; });
  const near=items.filter(x=>!x.enBanda&&x.dist!=null&&x.dist>0&&!x.stopTocado&&x.dec!=='VENDER').sort((a,b)=>a.dist-b.dist);
  return {cajaHoy,capByCash,items,cand,near,recTotal}; }
// === Backtest del método: agrega las fotos de tesis (DB.tesisHist) y mide aciertos ===
function backtestData(){ const TH=DB.tesisHist||{}; const dec={COMPRAR:{n:0,ok:0,sum:0,nr:0,esc:0},MANTENER:{n:0,ok:0,sum:0,nr:0,esc:0},ESPERAR:{n:0,ok:0,sum:0,nr:0,esc:0},VENDER:{n:0,ok:0,sum:0,nr:0,esc:0}};
  const rows=[]; let total=0, okTotal=0, evalTotal=0, _qch=false;
  Object.keys(TH).forEach(t=>{ const T=(t||'').toUpperCase(); const a=(DB.analisis||[]).find(x=>(x.ticker||'').toUpperCase()===T)||{}; let ahora=(typeof precioDe==='function')?num(precioDe(a)):num(a.cotizacion); if(!(ahora>0))ahora=num(((DB.valores||{})[T]||{}).precioActual);
    (TH[t]||[]).forEach(sn=>{ if(sn&&sn.qScore==null){ var _tj=(typeof _tesisCache!=='undefined'&&_tesisCache)?_tesisCache[T]:null; if(_tj&&_tj.score!=null&&_tj.score!==''){ sn.qScore=num(_tj.score); _qch=true; } } const then=num(sn.cotizacion); const d=(sn.decision||'').toUpperCase(); const rent=(then>0&&ahora>0)?(ahora/then-1):null; total++;
      let ok=null, esc=false;
      if(rent!=null){ if(d==='COMPRAR'||d==='MANTENER')ok=rent>=0; else if(d==='VENDER')ok=rent<0; else if(d==='ESPERAR'){ esc=rent>0.05; ok=!esc; } }
      if(dec[d]){ dec[d].n++; if(rent!=null){ dec[d].nr++; dec[d].sum+=rent; if(ok)dec[d].ok++; if(esc)dec[d].esc++; } }
      if(rent!=null){ evalTotal++; if(ok)okTotal++; }
      rows.push({t:T,fecha:sn.fecha,decision:d,rating:sn.rating,score:sn.score,qScore:(sn.qScore!=null?num(sn.qScore):null),then,ahora,rent,ok,esc}); }); });
  if(_qch&&typeof scheduleSave==='function')scheduleSave();
  return {dec,rows,total,okTotal,evalTotal}; }
async function regenerarFotosDossiers(){
  const st=$('#btStatus'); const say=m=>{ if(st)st.textContent=m; };
  try{
    if(typeof cargarDossiers==='function') await cargarDossiers();
    const lista=(typeof _tesisSet!=='undefined'&&_tesisSet)?[..._tesisSet]:[];
    if(!lista.length){ say('No se encontraron dossiers (.json) en el repo.'); return; }
    say('Cargando '+lista.length+' dossiers y precios…');
    await Promise.all(lista.map(t=>(typeof cargarTesis==='function')?Promise.resolve(cargarTesis(t)).catch(()=>{}):null));
    await Promise.all(lista.map(t=>{ if(typeof _precioCache!=='undefined'&&_precioCache[t]===undefined){ return fetch('precios/'+t+'.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{_precioCache[t]=j;}).catch(()=>{_precioCache[t]=null;}); } return null; }));
    DB.tesisHist=DB.tesisHist||{}; let nAdd=0,nUpd=0,nSkip=0,nSinP=0;
    lista.forEach(t=>{ t=(t||'').toUpperCase(); const j=(typeof _tesisCache!=='undefined')?_tesisCache[t]:null; if(!j||!j.fecha){ nSkip++; return; }
      const ms=Date.parse(j.fecha+'T00:00:00'); const px=(typeof priceRepoAt==='function')?num(priceRepoAt(t,ms)):0;
      const mn=num(j.poBear),mx=num(j.poBull); const md=(mn&&mx)?(mn+mx)/2:(mx||mn||0);
      const qS=(j.score!=null&&j.score!=='')?num(j.score):null;
      const oS=(typeof cmpScore==='function')?cmpScore({cotizacion:px,poMin:mn,poMax:mx,entMax:num(j.entMax),rating:(j.rating||'').toUpperCase()}):null;
      const arr=DB.tesisHist[t]=DB.tesisHist[t]||[]; const ix=arr.findIndex(x=>x.fecha===j.fecha);
      if(ix>=0){ const ex=arr[ix]; if(qS!=null)ex.qScore=qS; if((ex.score==null)&&oS!=null)ex.score=oS; if(!(num(ex.cotizacion)>0)&&px>0)ex.cotizacion=px; ex.origen=ex.origen||'dossier'; nUpd++; }
      else if(px>0){ arr.push({fecha:j.fecha,decision:(j.decision||'').toUpperCase(),rating:(j.rating||'').toUpperCase(),score:oS,qScore:qS,poBear:mn,poBase:md,poBull:mx,cotizacion:px,origen:'dossier'}); nAdd++; }
      else { nSinP++; }
      arr.sort((x,y)=>(x.fecha||'').localeCompare(y.fecha||'')); });
    if(typeof saveNow==='function')saveNow();
    renderBacktest();
    say('Listo: '+nAdd+' fotos nuevas · '+nUpd+' completadas con Calidad'+(nSinP?(' · '+nSinP+' sin precio histórico'):'')+(nSkip?(' · '+nSkip+' sin fecha'):'')+'.');
  }catch(e){ say('Error: '+((e&&e.message)||e)); }
}
function renderBacktest(){ const el=$('#btTabla'); if(!el)return; const kp=$('#btKpis'); const B=backtestData();
  const pct=(a,b)=>b>0?(a/b*100).toFixed(0)+'%':'—'; const rp=x=>x==null?'—':((x>=0?'+':'')+(x*100).toFixed(1)+'%');
  if(!B.total){ el.innerHTML='<div class="empty">Aún no hay fotos de tesis. Guárdalas desde la Ficha de cada empresa («+ Guardar foto») o al importar/actualizar un dossier.</div>'; if(kp)kp.innerHTML=''; return; }
  const cAvg=B.dec.COMPRAR.nr?B.dec.COMPRAR.sum/B.dec.COMPRAR.nr:null;
  const acCls=(B.evalTotal&&B.okTotal/B.evalTotal>=0.5)?'pos':'neg';
  if(kp)kp.innerHTML='<div class="pos-kpis">'
    +`<div class="k hero"><div class="l">Acierto global</div><div class="v">${pct(B.okTotal,B.evalTotal)}</div><div class="p">${B.okTotal} de ${B.evalTotal} fotos evaluables</div></div>`
    +`<div class="k"><div class="l">Fotos evaluables</div><div class="v">${B.evalTotal} / ${B.total}</div><div class="p">tesis guardadas</div></div>`
    +`<div class="k"><div class="l">Rentab. media COMPRAR</div><div class="v ${cAvg==null?'':(cAvg>=0?'pos':'neg')}">${rp(cAvg)}</div><div class="p">desde la foto hasta hoy</div></div>`
    +`<div class="k"><div class="l">Escapadas (ESPERAR)</div><div class="v ${B.dec.ESPERAR.esc>0?'neg':''}">${B.dec.ESPERAR.esc||0}</div><div class="p">un ESPERAR que subió &gt;5%</div></div>`
    +'</div>';
  const dc={COMPRAR:'#16a34a',MANTENER:'#2563eb',ESPERAR:'#d97706',VENDER:'#dc2626'};
  const decRows=['COMPRAR','MANTENER','ESPERAR','VENDER'].map(d=>{ const o=B.dec[d]; if(!o||!o.n)return ''; const avg=o.nr?o.sum/o.nr:null; return `<tr><td class="l"><b style="color:${dc[d]}">${d}</b></td><td>${o.n}</td><td>${o.ok||0}</td><td>${pct(o.ok||0,o.nr||0)}</td><td class="${avg!=null?(avg>=0?'pos':'neg'):''}">${rp(avg)}</td><td>${d==='ESPERAR'?(o.esc||0):'·'}</td></tr>`; }).join('');
  const decInner=`<div class="ptable"><table><thead><tr><th class="l">Decisión</th><th>Fotos</th><th>Aciertos</th><th>% acierto</th><th>Rentab. media</th><th>Escapadas</th></tr></thead><tbody>${decRows}</tbody></table></div>`;
  const _acc=()=>({n:0,s:0,list:[]}); const avgA=o=>o.n?rp(o.s/o.n):'—';
  const _add=(o,r)=>{ o.n++; o.s+=r.rent; o.list.push({t:r.t,rent:r.rent,fecha:r.fecha}); };
  const oHi=_acc(),oLo=_acc(),qHi=_acc(),qLo=_acc(); const MX={hh:_acc(),hl:_acc(),lh:_acc(),ll:_acc()};
  B.rows.forEach(r=>{ if(r.rent==null)return;
    if(r.score!=null)_add(r.score>=70?oHi:oLo,r);
    if(r.qScore!=null)_add(r.qScore>=70?qHi:qLo,r);
    if(r.score!=null&&r.qScore!=null){ const c=(r.qScore>=70?'h':'l')+(r.score>=70?'h':'l'); _add(MX[c],r); } });
  const _chips=o=>{ if(!o.list.length)return ''; const arr=o.list.slice().sort((a,b)=>b.rent-a.rent); return '<div class="bt-tks">'+arr.map(x=>{ const rr=(x.rent>=0?'+':'')+(x.rent*100).toFixed(0)+'%'; return '<span class="bt-tk '+(x.rent>=0?'p':'n')+'" data-ficha="'+x.t+'" title="'+x.t+' · foto '+(x.fecha||'')+' · '+rr+'">'+x.t+'</span>'; }).join('')+'</div>'; };
  const cM=(o,best)=>`<td class="${o.n?(o.s/o.n>=0?'pos':'neg'):''}" style="text-align:center;vertical-align:top;${best?'background:#ecfdf5':''}">${o.n?avgA(o):'—'}<div style="font-size:9px;color:#94a3b8;font-weight:400">${o.n} foto${o.n===1?'':'s'}</div>${_chips(o)}</td>`;
  const scoreInner=`<div class="sub2"><b>Discriminación de tus dos scores</b> (rentabilidad media desde la foto hasta hoy):</div>`
    +`<div class="disc"><div>· <b>Calidad</b> (Bloque 5) — ≥70: <b>${avgA(qHi)}</b> (${qHi.n}) · &lt;70: <b>${avgA(qLo)}</b> (${qLo.n})</div><div>· <b>Oportunidad</b> (Score del comparador) — ≥70: <b>${avgA(oHi)}</b> (${oHi.n}) · &lt;70: <b>${avgA(oLo)}</b> (${oLo.n})</div></div>`
    +`<div class="sub2" style="margin-top:10px"><b>Matriz Calidad × Oportunidad</b> — rentabilidad media por cuadrante <span class="muted" style="font-weight:400">· cada cuadrante lista sus empresas (toca un ticker para abrir su ficha)</span>:</div>`
    +`<div class="ptable"><table><thead><tr><th class="l"></th><th style="text-align:center">Oportunidad ≥70</th><th style="text-align:center">Oportunidad &lt;70</th></tr></thead><tbody><tr><td class="l"><b>Calidad ≥70</b></td>${cM(MX.hh,true)}${cM(MX.hl)}</tr><tr><td class="l"><b>Calidad &lt;70</b></td>${cM(MX.lh)}${cM(MX.ll)}</tr></tbody></table></div>`
    +`<div class="foot">El cuadrante ideal (verde) es <b>Calidad ≥70 + Oportunidad ≥70</b>: buenas empresas compradas cuando además estaban baratas. Si ese rinde más que los demás, tu método completo funciona.</div>`;
  const _mk=r=>{ let m='—',c='#64748b'; const d=r.decision; if(r.rent!=null){ if(d==='COMPRAR'||d==='MANTENER'){m=r.rent>=0?'✓':'✗';c=r.rent>=0?'#16a34a':'#dc2626';} else if(d==='VENDER'){m=r.rent<0?'✓':'✗';c=r.rent<0?'#16a34a':'#dc2626';} else if(d==='ESPERAR'){ if(r.esc){m='se escapó';c='#d97706';} else {m=r.rent<0?'✓':'≈';c=r.rent<0?'#16a34a':'#64748b';} } } return {m,c}; };
  const _sorted=B.rows.slice().sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''));
  const detDesk=_sorted.map(r=>{ const o=_mk(r); return `<tr><td class="l">${r.fecha||'—'}</td><td class="l"><b class="tk" data-ficha="${r.t}">${r.t}</b></td><td class="l"><b style="color:${dc[r.decision]||'#475569'}">${r.decision||'—'}</b></td><td>${r.rating||'—'}${r.qScore!=null?' · Cal '+Math.round(r.qScore):''}${r.score!=null?' · Op '+Math.round(r.score):''}</td><td>${r.then?fmt(r.then):'—'}</td><td>${r.ahora?fmt(r.ahora):'—'}</td><td class="${r.rent!=null?(r.rent>=0?'pos':'neg'):''}">${rp(r.rent)}</td><td style="color:${o.c};font-weight:700;text-align:center">${o.m}</td></tr>`; }).join('');
  const detMob=_sorted.map(r=>{ const o=_mk(r); return `<div class="btcard"><div class="bt-h"><div class="tk" data-ficha="${r.t}">${r.t} <span class="nm">${r.fecha||''}</span></div><div class="bt-ok" style="color:${o.c}">${o.m}</div></div><div class="bt-row"><b style="color:${dc[r.decision]||'#475569'}">${r.decision||'—'}</b> · ${r.rating||'—'}${r.qScore!=null?' · Cal '+Math.round(r.qScore):''}${r.score!=null?' · Op '+Math.round(r.score):''}</div><div class="bt-row2"><span>${r.then?fmt(r.then):'—'} → ${r.ahora?fmt(r.ahora):'—'}</span><b class="${r.rent!=null?(r.rent>=0?'pos':'neg'):''}">${rp(r.rent)}</b></div></div>`; }).join('');
  const detInner=`<div class="sub2">Rentabilidad desde la fecha de cada foto hasta la cotización actual. ✓ acierto · ✗ fallo · «se escapó» = un ESPERAR que subió &gt;5% · ≈ ESPERAR plano.</div><div class="pos-desk"><div class="ptable"><table><thead><tr><th class="l">Fecha</th><th class="l">Empresa</th><th class="l">Decisión</th><th>Rating·Cal·Op</th><th>Cotiz. foto</th><th>Ahora</th><th>Rentab.</th><th style="text-align:center">OK</th></tr></thead><tbody>${detDesk}</tbody></table></div></div><div class="pos-mob">${detMob}</div>`;
  const ayudaInner=`<div class="meth">`
    +`<p><b>La idea.</b> Tu método valora cada empresa por dos ejes: <b>Calidad</b> (¿es buena empresa?) y <b>Oportunidad</b> (¿está barata / es buen momento?). Este backtest mira qué ha hecho el precio <b>desde cada foto hasta hoy</b>. Si tu nota acierta, las notas altas deberían haber rentado más.</p>`
    +`<p><b>Las dos líneas de discriminación.</b> Comparan notas altas (≥70) vs bajas (&lt;70). Si el grupo <b>≥70 renta más</b> que el &lt;70, esa nota separa bien lo bueno de lo regular. Si rentan parecido o al revés, esa nota <b>no discrimina</b> en esta ventana (puede faltar tiempo o muestra).</p>`
    +`<p><b>La matriz 2×2 (lo importante).</b> Cruza Calidad × Oportunidad. Lo ideal es un <b>degradado</b>: el cuadrante verde (<b>Calidad alta + Oportunidad alta</b> = buena empresa comprada barata) debería ser el que <b>más renta</b>; el opuesto, el que menos. Si varían mucho las <b>filas</b> (Calidad) pero no las columnas, manda la Calidad; si al revés, manda la Oportunidad.</p>`
    +`<p><b>La tabla de decisiones.</b> Comprueba tus <b>llamadas</b>: de tus COMPRAR, ¿cuántos subieron? De tus ESPERAR, ¿cuántos evitaste que se dispararan?</p>`
    +`<p class="warn-box"><b>Cómo NO engañarte.</b> Con pocas fotos y poco tiempo esto es una <b>tendencia, no una prueba</b>: un mes de precio es casi ruido y la calidad se nota a años, no en semanas. Es un <b>filtro / alerta temprana</b>: no cambies el método por pocas fotos. Su valor crece con el tiempo.</p>`
    +`<p><b>En una frase:</b> la matriz te dice si, cuando das nota alta (buena <i>y</i> barata), el mercado te da la razón.</p>`
    +`</div>`;
  window._btBlk=window._btBlk||{dec:false,disc:false,det:false,ayuda:false};
  const BB=(key,icon,title,sum,inner)=>{ const op=window._btBlk[key]?' open':''; return `<div class="pos-blk${op}" data-btblk="${key}"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">${icon} ${title}</span><span class="bsum">${sum}</span></div><div class="pos-blk-b"><div class="blk-pad">${inner}</div></div></div>`; };
  el.innerHTML=BB('dec','🎯','Aciertos por decisión','COMPRAR · MANTENER · ESPERAR · VENDER',decInner)
    +BB('disc','🧮','Discriminación de scores','¿tus notas separan lo bueno?',scoreInner)
    +BB('det','📸','Detalle de fotos',B.rows.length+' tesis',detInner)
    +BB('ayuda','❓','Cómo leer esta pantalla','¿funciona mi método?',ayudaInner);
  if(!el._btBlkBound){ el._btBlkBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-ficha]'))return; var h=e.target.closest('.pos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); var k=b.getAttribute('data-btblk'); if(k){ window._btBlk=window._btBlk||{}; window._btBlk[k]=b.classList.contains('open'); } } }); }
}
// === Vista completa del motor "Próxima compra" ===
let proxYearSel=null;
// === P6 · Ranking por margen de seguridad: potencial a PO × calidad × RPD ===
function renderProxMos(){
  var el=document.getElementById('proxMos'); if(!el)return;
  var RP=KH_RATING; /* escala única: KH_RATING de 01-core.js [C2 · 27-jul-2026] */
  var _dsCol=function(b){ return {'Muy seguro':'#16a34a','Seguro':'#4d7c0f','Vigilar':'#d97706','Frágil':'#ea580c','Recorte probable':'#dc2626'}[b]||'#64748b'; };
  var _dsFac=function(ds){ if(!ds||ds.score==null)return 1; var m={'Muy seguro':1,'Seguro':0.9,'Vigilar':0.6,'Frágil':0.3,'Recorte probable':0.1}; var f=(m[ds.banda]!=null)?m[ds.banda]:(ds.score>=80?1:ds.score>=60?0.9:ds.score>=40?0.6:ds.score>=20?0.3:0.1); if(ds.topeDuro&&ds.topeDuro.activo)f=Math.min(f,0.3); return f; }; var _foVeto=function(fo){ return !!fo&&fo.aplica&&((fo.veto===true)||(fo.beneish&&(''+fo.beneish.senal).indexOf('manipulaci')>=0)||(fo.altman&&fo.altman.zona==='riesgo')); }; var _foFac=function(fo){ if(!fo||!fo.aplica||!fo.flags||!fo.flags.length)return 1; return _foVeto(fo)?0.5:0.8; };
  var _dsTd=function(r){ if(!r.ds||r.ds.score==null)return '<td style="text-align:center"><span class="muted">—</span></td>'; return '<td style="text-align:center"><span title="'+(((r.ds.banda||'')+' · factor ×'+r.sf)).replace(/"/g,'&quot;')+'" style="background:'+_dsCol(r.ds.banda)+';color:#fff;border-radius:6px;padding:1px 7px;font-size:10.5px;font-weight:700">'+r.ds.score+'</span></td>'; };
  var _decCol=function(d){ return {COMPRAR:'#16a34a',MANTENER:'#2563eb',ESPERAR:'#d97706',VENDER:'#dc2626'}[d]||'#64748b'; };
  var _razon=function(r){ var qm={AAA:'excepcional',AA:'muy alta',A:'alta',BBB:'media',BB:'media-baja',B:'baja',CCC:'baja',CC:'muy baja',C:'muy baja'}; var q=r.rating?('calidad '+r.rating+(qm[r.rating]?' ('+qm[r.rating]+')':'')):'calidad sin calificar'; var dm2={'Muy seguro':'muy seguro','Seguro':'seguro','Vigilar':'a vigilar','Frágil':'frágil','Recorte probable':'en riesgo de recorte'}; var dtxt=(r.ds&&r.ds.score!=null)?('dividendo '+(dm2[r.ds.banda]||r.ds.banda)+' (safety '+r.ds.score+'/100)'):'dividendo aún sin evaluar'; var precio='Cotiza a '+fmt(r.cot)+(r.po?(' frente a tu PO de '+fmt(r.po)):''); var pottxt=(r.pot==null)?'':(r.pot>=0?(' (+'+(r.pot*100).toFixed(0)+'% de recorrido)'):(' ('+Math.abs(r.pot*100).toFixed(0)+'% por encima de tu PO)')); var rpdtxt=(r.rpd?(' y renta un '+(''+r.rpd.toFixed(1)).replace('.',',')+'%'):''); var enZona=(r.entMax>0&&r.cot<=r.entMax); var zona=enZona?('ya está en tu zona de compra (≤ '+fmt(r.entMax)+')'):(r.entMax>0?('aún no ha entrado en tu banda de compra (≤ '+fmt(r.entMax)+')'):'sin banda de entrada definida'); var concl; if(r.pot!=null&&r.pot<0)concl='está cara respecto a tu valoración: no es momento de invertir'; else if(enZona)concl='está en precio: candidata de compra según tu método'; else concl='tiene recorrido, pero conviene esperar a que entre en tu banda'; var cav=''; if(r.ds&&r.ds.score!=null){ if(r.ds.topeDuro&&r.ds.topeDuro.activo)cav=' Ojo: su dividendo no está cubierto por la caja, no lo cuentes como renta estable.'; else if(r.ds.score<40)cav=' Su renta es frágil: no la compres por el dividendo.'; else if(r.ds.score<60)cav=' Renta poco fiable: no la compres solo por el dividendo y vigílala en el monitor trimestral.'; else cav=' Su dividendo es fiable como renta.'; } return 'Empresa de '+q+' con '+dtxt+'. '+precio+pottxt+rpdtxt+': '+zona+', así que '+concl+'.'+cav; };
  var _foRazon=function(r){ var fo=r.fo; if(!fo||!fo.aplica||!fo.flags||!fo.flags.length)return ''; var v=_foVeto(fo); return ' <span style="color:#991b1b"><b>\u26a0\ufe0f Forense'+(v?' (VETO)':'')+':</b> '+fo.flags.join('; ')+'. '+(v?'No procede COMPRAR en firme hasta investigarlo; ':'')+'penaliza el ranking \u00d7'+r.ff+'.</span>'; };
  var _rdRazon=function(r){ var rd=r.rd; if(!rd||!rd.aplica)return ''; var v=rd.veredicto; var g='('+rd.gImplicito+'% impl\u00edcito vs '+(rd.gIntrinseco!=null?rd.gIntrinseco+'% autofinanciable':'n/d')+')'; if(v==='HEROICO')return ' <span style="color:#991b1b">Adem\u00e1s, el precio ya descuenta un crecimiento <b>heroico</b> '+g+', lo que estrecha el margen de seguridad.</span>'; if(v==='EXIGENTE')return ' <span style="color:#9a3412">El precio descuenta un crecimiento <b>exigente</b> '+g+': alcanzable, pero con el margen ajustado.</span>'; if(v==='PLAUSIBLE')return ' <span style="color:#166534">El precio descuenta un crecimiento <b>plausible</b> '+g+', no exige ejecuci\u00f3n heroica.</span>'; return ''; };
  var _razonRow=function(r){ var d=r.dec?('<b style="color:'+_decCol(r.dec)+'">'+r.dec+'</b> · '):''; return '<tr class="mos-razon"><td></td><td colspan="8" style="text-align:left;white-space:normal;word-break:normal;font-size:11px;color:#475569;padding:2px 10px 10px 10px;line-height:1.5">💬 '+d+_razon(r)+_foRazon(r)+_rdRazon(r)+'</td></tr>'; };
  var held={}; try{ (invPositions()||[]).forEach(function(p){ if(p.acciones>0.0001)held[(p.ticker||'').toUpperCase()]=1; }); }catch(e){}
  var rows=(DB.analisis||[]).map(function(a){ var t=(a.ticker||'').toUpperCase(); var cot=(typeof precioDe==='function')?num(precioDe(a)):num(a.cotizacion); var mn=num(a.poMin),mx=num(a.poMax); var po=(typeof poBaseDe==='function')?num(poBaseDe(a)):((mn&&mx)?(mn+mx)/2:(num(a.precioObjetivo)||mx||mn||0));   /* [A6] */
    var v=(DB.valores||{})[t]||{}; var da=num(v.divAccion)||num(a.divAccion); var rpd=cot>0?da/cot*100:0; var rating=(a.rating||'').toUpperCase(); var cal=RP[rating]||0; var dec=(a.decision||'').toUpperCase(); var pot=(cot>0&&po>0)?(po/cot-1):null; var entMax=num(a.entMax); var ds=a.dividendSafety||((typeof _tesisCache!=='undefined'&&_tesisCache&&_tesisCache[t])?_tesisCache[t].dividendSafety:null)||null; var sf=_dsFac(ds); var fo=a.forense||((typeof _tesisCache!=='undefined'&&_tesisCache&&_tesisCache[t])?_tesisCache[t].forense:null)||null; var ff=_foFac(fo); var rd=a.reverseDcf||((typeof _tesisCache!=='undefined'&&_tesisCache&&_tesisCache[t])?_tesisCache[t].reverseDcf:null)||null;
    return {t:t,cot:cot,po:po,pot:pot,rating:rating,cal:cal,rpd:rpd,dec:dec,entMax:entMax,held:!!held[t],ds:ds,sf:sf,fo:fo,ff:ff,rd:rd,score:(pot!=null?Math.max(0,pot):0)*100*(cal/100)*rpd*sf*ff}; }).filter(function(x){ return x.cot>0&&x.po>0; });
  window._proxMosOpen=window._proxMosOpen||false;
  if(!rows.length){ el.innerHTML=''; return; }
  rows.sort(function(a,b){ return b.score-a.score; });
  var maxS=Math.max.apply(null,rows.map(function(r){return r.score;}))||1;
  var potS=function(x){ return x==null?'—':((x>=0?'+':'')+(x*100).toFixed(0)+'%'); };
  var rateCol=function(r){ return r>=90?'#16a34a':r>=80?'#2563eb':r>=50?'#d97706':'#dc2626'; };
  var f=function(v){ return fmt(v); };
  var trs=rows.map(function(r,i){ var w=(r.score/maxS*100).toFixed(1); var enZona=(r.entMax>0&&r.cot<=r.entMax); var over=(r.pot!=null&&r.pot<0);
    return '<tr class="'+(over?'mos-over':'')+'"><td class="rk">'+(i+1)+'</td><td class="l"><b class="mos-tk" data-ficha="'+r.t+'">'+r.t+'</b>'+(r.held?' <span class="mos-hc">en cartera</span>':'')+(enZona?' <span class="mos-zc">🟢 en zona</span>':'')+'</td><td>'+f(r.cot)+'</td><td>'+f(r.po)+'</td><td class="'+(r.pot>=0?'pos':'neg')+'"><b>'+potS(r.pot)+'</b></td><td style="text-align:center"><span class="mos-rb" style="background:'+rateCol(r.cal)+'">'+(r.rating||'—')+'</span></td><td>'+r.rpd.toFixed(1)+'%</td>'+_dsTd(r)+'<td class="mos-idx"><span class="mos-bar"><i style="width:'+w+'%"></i></span><b>'+Math.round(r.score)+'</b></td></tr>'+_razonRow(r);
  }).join('');
  var cards=rows.map(function(r,i){ var w=(r.score/maxS*100).toFixed(1); var enZona=(r.entMax>0&&r.cot<=r.entMax); var over=(r.pot!=null&&r.pot<0);
    return '<div class="mos-card'+(over?' mos-over':'')+'"><div class="mos-ch"><div class="mos-rk">'+(i+1)+'</div><div class="mos-ctk" data-ficha="'+r.t+'">'+r.t+(r.held?' <span class="mos-hc">cartera</span>':'')+(enZona?' <span class="mos-zc">🟢 en zona</span>':'')+'</div><div class="mos-cidx">'+Math.round(r.score)+'<span>índice</span></div></div><div class="mos-cbar"><i style="width:'+w+'%"></i></div><div class="mos-cg"><div class="m"><span>Potencial a PO</span><b class="'+(r.pot>=0?'pos':'neg')+'">'+potS(r.pot)+'</b></div><div class="m"><span>Calidad</span><b style="color:'+rateCol(r.cal)+'">'+(r.rating||'—')+'</b></div><div class="m"><span>RPD</span><b>'+r.rpd.toFixed(1)+'%</b></div>'+(r.ds&&r.ds.score!=null?'<div class="m"><span>Seguridad</span><b style="color:'+_dsCol(r.ds.banda)+'">'+r.ds.score+' · ×'+r.sf+'</b></div>':'')+((r.fo&&r.fo.aplica&&r.fo.flags&&r.fo.flags.length)?'<div class="m"><span>Forense</span><b style="color:#dc2626">'+(_foVeto(r.fo)?'\u26a0\ufe0f VETO ':'\u26a0\ufe0f ')+'×'+r.ff+'</b></div>':'')+'<div class="m"><span>Cotiz. → PO</span><b>'+f(r.cot)+' → '+f(r.po)+'</b></div></div>'+'<div style="text-align:left;font-size:11px;color:#475569;margin-top:8px;padding-top:8px;border-top:1px solid #eef2f7;line-height:1.5">💬 '+(r.dec?'<b style="color:'+_decCol(r.dec)+'">'+r.dec+'</b> · ':'')+_razon(r)+'</div></div>';
  }).join('');
  var inner='<div class="mos-formula"><b class="h">¿Qué ordena esto?</b>Junta en un número las <b>tres cosas que buscas al comprar</b>: comprar <b>barato</b> (lejos de tu precio objetivo), que sea <b>buena empresa</b> (calidad del dossier) y que <b>pague dividendo</b>.<br><span class="eq">Índice = potencial a PO × calidad × RPD × seguridad del dividendo</span><br><span class="muted">Cuanto más alto, más "chollo" según tu método. No es una orden de compra: la decisión final la tomas tú mirando la tesis.</span></div>'
    +'<div class="mos-desk"><table><thead><tr><th class="rk">#</th><th class="l">Empresa</th><th>Cotización</th><th>PO base</th><th>Potencial</th><th style="text-align:center">Calidad</th><th>RPD</th><th style="text-align:center" title="Dividend Safety Score — factor del índice">Seguridad</th><th>Índice</th></tr></thead><tbody>'+trs+'</tbody></table></div>'
    +'<div class="mos-mob">'+cards+'</div>'
    +'<div class="mos-foot"><b>Potencial a PO</b> = cuánto puede subir hasta tu precio objetivo (media de PO pesimista/optimista). <b>Calidad</b> = rating del método (AAA→C). <b>RPD</b> = dividendo/cotización. <b>Seguridad</b> = Dividend Safety Score; multiplica el índice por un factor (Muy seguro ×1 · Seguro ×0,9 · Vigilar ×0,6 · Frágil ×0,3 · Recorte/tope duro ×0,1–0,3) para hundir las trampas de dividendo (RPD alta pero renta poco fiable). Las empresas <b>por encima de su PO</b> salen en gris al final: caras según tu tesis. «🟢 en zona» = cotiza por debajo de tu banda de entrada. Solo salen las que tienen precio objetivo en Análisis.</div>';
  el.innerHTML='<div class="mos-blk'+(window._proxMosOpen?' open':'')+'"><div class="mos-blk-h"><span class="arw">▶</span><span class="bt">🎯 Ranking por margen de seguridad</span><span class="bsum">'+rows[0].t+' lidera · '+rows.length+' con PO</span></div><div class="mos-blk-b"><div class="mos-pad">'+inner+'</div></div></div>';
  if(!el._mosBound){ el._mosBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-ficha]'))return; var h=e.target.closest('.mos-blk-h'); if(h){ var b=h.parentElement; b.classList.toggle('open'); window._proxMosOpen=b.classList.contains('open'); } }); }
}
function renderProxCompra(){ const el=$('#proxTabla'); if(!el)return; if(typeof renderProxMos==='function')renderProxMos(); const nowY=new Date().getFullYear();
  if(proxYearSel==null)proxYearSel=nowY; const yIn=$('#proxYear'); if(yIn&&(yIn.value===''||yIn.value==null))yIn.value=proxYearSel;
  const M=(typeof proximaCompra==='function')?proximaCompra():null; const kp=$('#proxKpis');
  if(!M){ el.innerHTML='<div class="empty">Sin datos de análisis. Rellena cotización, banda de entrada y rating en Análisis.</div>'; if(kp)kp.innerHTML=''; return; }
  const _pi=(typeof _planYearInfo==='function')?_planYearInfo(proxYearSel):{budget:0,planned:0,remaining:0};
  const sCol=s=>s==null?'#64748b':(s>=70?'#16a34a':s>=50?'#d97706':'#dc2626');
  const dcol={COMPRAR:'#16a34a',MANTENER:'#2563eb',ESPERAR:'#d97706',VENDER:'#dc2626'};
  let n=0; const cand=M.cand.map(x=>{x.__n=++n;return x;}); const near=M.near.map(x=>{x.__n=++n;return x;});
  const best=cand[0];
  if(kp){ const hero=best?`<div class="k hero"><div class="l">🏆 Mejor compra ahora</div><div class="v">${best.t}</div><div class="p">${best.rec>0?fmt(best.rec):'—'}${best.acc?' · '+best.acc+' acc.':''} · Score ${best.score!=null?best.score.toFixed(0):'—'}</div></div>`:'';
    kp.innerHTML=hero+[['Caja disponible',M.cajaHoy!=null?fmt(M.cajaHoy):'sin configurar',''],['En zona de compra',String(M.cand.length),M.cand.length?'pos':''],['A repartir (según caja)',fmt(M.recTotal),''],['Presupuesto Plan '+proxYearSel,_pi.budget?fmt(_pi.budget):'—',''],['Libre en presupuesto',_pi.budget?fmt(_pi.remaining):'—',_pi.budget?(_pi.remaining<0?'neg':'pos'):'']].map(k=>`<div class="k"><div class="l">${k[0]}</div><div class="v ${k[2]||''}">${k[1]}</div></div>`).join(''); }
  if(!cand.length&&!near.length){ el.innerHTML='<div class="empty">Ninguna empresa en zona de compra ni cerca. Rellena cotización y banda de entrada en Análisis.</div>'; return; }
  const estCls=x=>x.enBanda?'g':((x.dist!=null&&x.dist>0.25)?'r':'a');
  window._proxNearOpen=window._proxNearOpen||false;
  /* ---- ESCRITORIO ---- */
  const rowT=(x,i,tipo)=>{ const btns=(tipo==='cand')?`<button class="btn ghost sm" data-proxplan="${x.t}" title="Añadir al Plan del año ${proxYearSel}">→ Plan</button> <button class="btn ghost sm" data-proxcaja="${x.t}" title="Registrar salida en la Caja bróker">→ Caja</button>`:'';
    const rec=(tipo==='cand')?(x.rec>0?fmt(x.rec):(x.gap>0&&!M.capByCash?fmt(x.gap):(x.gap>0?'<span class="muted" title="Sin caja para esta empresa">—</span>':'·'))):'·';
    return `<tr${(tipo==='cand'&&i===0)?' class="best"':''}><td class="num">${x.__n}</td><td><b class="tk" data-ficha="${x.t}" style="cursor:pointer">${x.t}</b>${x.held?' <span class="hc">en cartera</span>':''}${tipo==='cand'?_proxBloqHTML(x):''}</td><td class="num"><b style="color:${sCol(x.score)}">${x.score!=null?x.score.toFixed(0):'—'}</b></td><td>${x.dec?`<span class="dec" style="background:${dcol[x.dec]}">${x.dec}</span>`:'—'}</td><td><span class="pill ${estCls(x)}">${x.estado}</span></td><td class="num">${fmt(x.cot)}</td><td class="num">${x.obj?fmt(x.obj):'·'}</td><td class="num">${x.real?fmt(x.real):'·'}</td><td class="num">${x.gap>0?fmt(x.gap):'·'}</td><td class="num">${x.infraP.toFixed(0)}</td><td class="num" style="font-weight:800">${rec}</td><td class="num">${(tipo==='cand'&&x.acc)?x.acc:'·'}</td><td style="white-space:nowrap">${btns}</td></tr>`; };
  const head='<tr><th class="num">#</th><th>Empresa</th><th class="num">Score</th><th>Decisión</th><th>Estado</th><th class="num">Cotiz.</th><th class="num">Objetivo</th><th class="num">Invertido</th><th class="num">Hueco</th><th class="num">Infra</th><th class="num">Recom. €</th><th class="num">Acc.</th><th>Acción</th></tr>';
  const infoSub='<div class="sub" style="margin-bottom:8px">Prioridad = 0,5·Score + 0,3·infraponderación vs objetivo + 0,2·margen de entrada. La columna <b>Recom. €</b> reparte tu caja disponible tapando primero el hueco de la mejor candidata. «→ Plan» lo añade al Plan de compras del año elegido; «→ Caja» registra la salida en la Caja bróker.</div>';
  const deskCand=cand.length?`<div class="secttl">🟢 En zona de compra <span>(${cand.length})</span></div><div class="ptable"><table><thead>${head}</thead><tbody>${cand.map((x,i)=>rowT(x,i,'cand')).join('')}</tbody></table></div>`:'<div class="empty">Ninguna empresa en zona de compra ahora mismo.</div>';
  const deskNear=near.length?`<div class="blk${window._proxNearOpen?' open':''}" data-proxnear><div class="blk-h"><span class="arw">▶</span><span class="blk-t">🟡 Cerca de entrada</span><span class="blk-c">${near.length}</span></div><div class="blk-b"><div class="ptable"><table><thead>${head}</thead><tbody>${near.map((x,i)=>rowT(x,i,'near')).join('')}</tbody></table></div></div></div>`:'';
  const deskHTML=`<div class="desk">${infoSub}${deskCand}${deskNear}</div>`;
  /* ---- MÓVIL ---- */
  const mcard=(x,tipo,i)=>`<div class="pcard${tipo==='cand'&&i===0?' best':''}"><div class="pcard-h"><div class="rk">#${x.__n}</div><div class="tk" data-ficha="${x.t}" style="cursor:pointer">${x.t}${x.held?' <span class="hc">en cartera</span>':''}${tipo==='cand'?_proxBloqHTML(x):''}<div class="est"><span class="pill ${estCls(x)}">${x.estado}</span> ${x.dec?`<span class="dec" style="background:${dcol[x.dec]}">${x.dec}</span>`:''}</div></div><div class="sc" style="color:${sCol(x.score)}">${x.score!=null?x.score.toFixed(0):'—'}<span>score</span></div></div>
    <div class="pgrid">
      <div class="m"><span>Cotización</span><b>${fmt(x.cot)}</b></div>
      <div class="m"><span>Objetivo cartera</span><b>${x.obj?fmt(x.obj):'·'}</b></div>
      <div class="m"><span>Invertido</span><b>${x.real?fmt(x.real):'·'}</b></div>
      <div class="m"><span>Hueco</span><b>${x.gap>0?fmt(x.gap):'·'}</b></div>
      <div class="m"><span>Infraponderación</span><b>${x.infraP.toFixed(0)}</b></div>
      ${tipo==='cand'?`<div class="m hi"><span>Recomendado</span><b>${x.rec>0?fmt(x.rec):'·'}${x.acc?' · '+x.acc+' acc':''}</b></div>`:''}
    </div>
    ${tipo==='cand'?`<div class="pacts"><button class="btn ghost sm" data-proxplan="${x.t}">→ Plan</button> <button class="btn ghost sm" data-proxcaja="${x.t}">→ Caja</button></div>`:''}</div>`;
  const mobCand=cand.length?`<div class="secttl">🟢 En zona de compra <span>(${cand.length})</span></div>${cand.map((x,i)=>mcard(x,'cand',i)).join('')}`:'<div class="empty">Ninguna empresa en zona de compra ahora mismo.</div>';
  const mobNear=near.length?`<div class="blk${window._proxNearOpen?' open':''}" data-proxnear><div class="blk-h"><span class="arw">▶</span><span class="blk-t">🟡 Cerca de entrada</span><span class="blk-c">${near.length}</span></div><div class="blk-b">${near.map((x,i)=>mcard(x,'near',i)).join('')}</div></div>`:'';
  const mobHTML=`<div class="pcards">${infoSub}${mobCand}${mobNear}</div>`;
  el.innerHTML=deskHTML+mobHTML;
  if(!el._proxBound){ el._proxBound=true; el.addEventListener('click',function(e){ if(e.target.closest('[data-ficha],[data-proxplan],[data-proxcaja],a,button'))return; const h=e.target.closest('.blk-h'); if(h){ window._proxNearOpen=!window._proxNearOpen; el.querySelectorAll('.blk[data-proxnear]').forEach(function(b){ b.classList.toggle('open',window._proxNearOpen); }); } }); }
}
/* [29-sep-2026 · revisión, arreglo 3] Importe que mueven «→ Plan», «→ Caja» y «Pasar todo al Plan».
   Antes, si la caja se había agotado en la primera candidata (rec = 0), se usaba el HUECO ENTERO
   de las demás: «Pasar todo al Plan» llegó a escribir más de 100 veces la caja. Ahora, con la caja
   conocida, manda lo recomendado (0 si ya no queda dinero); solo sin caja configurada se usa el hueco. */
function _proxImporte(x,M){ if(!x)return 0; return Math.round(M&&M.capByCash?num(x.rec):(x.rec>0?x.rec:x.gap)); }
function proxAddPlan(t,all){ if(typeof proximaCompra!=='function')return 0; const M=proximaCompra(); if(!M)return 0; const yr=proxYearSel||new Date().getFullYear(); DB.planCompras=DB.planCompras||{};
  const list=all?M.cand:M.cand.filter(x=>x.t===(t||'').toUpperCase()); let added=0;
  list.forEach(x=>{ const amt=_proxImporte(x,M); if(amt>0){ DB.planCompras[x.t]=DB.planCompras[x.t]||{}; const cur=num((DB.planCompras[x.t]||{})[yr]||0); /* se FIJA, no se suma: pulsar dos veces no duplica */ if(amt>cur){ DB.planCompras[x.t][yr]=amt; added+=amt-cur; } } });
  if(added>0){ if(typeof saveNow==='function')saveNow(); if(typeof renderAll==='function')renderAll(); }
  return added; }
function proxAddCaja(t){ if(typeof proximaCompra!=='function')return 0; const M=proximaCompra(); if(!M)return 0; const x=M.cand.find(y=>y.t===(t||'').toUpperCase()); if(!x)return 0; const amt=_proxImporte(x,M); if(amt<=0)return 0;
  DB.cajaMov=DB.cajaMov||[]; const _hoy=new Date()._isoL(); if(DB.cajaMov.some(m=>m&&m.fecha===_hoy&&num(m.sale)===amt&&(''+(m.concepto||'')).indexOf(x.t)>=0))return -1;  /* ya apuntada hoy: no se duplica */
  DB.cajaMov.push({id:'c'+Math.random().toString(36).slice(2,9),fecha:new Date()._isoL(),concepto:'Compra '+(x.acc?x.acc+' ':'')+x.t,entra:0,sale:amt});
  if(typeof saveNow==='function')saveNow(); if(typeof renderAll==='function')renderAll(); return amt; }
// === Presupuesto del Plan por año + reasignación ===
/* [A10 · 26-jul-2026] Leía DB.planPresupuesto y DB.planCompras, las dos tablas del plan manual,
   que con el auto-reparto están vacías: el KPI «presupuesto libre» del Kanban daba una cifra que no
   correspondía a nada. Ahora usa las mismas fuentes que la vista Asignación — planPresupuesto() (A7)
   y el motor de reparto — así que «libre» es exactamente el «Sin asignar» que se ve allí. */
function _planYearInfo(yr){
  let budget=0, disp=0;
  try{ if(typeof planPresupuesto==='function'){ const P=planPresupuesto(); budget=num(P.bruto(yr)); disp=num(P.disp(yr)); } }catch(e){}
  if(!budget) budget=num((DB.planPresupuesto||{})[yr]||0);   /* respaldo: override manual antiguo */
  let planned=0;
  try{ if(typeof _planReparto==='function'){ const A=_planReparto(); planned=num((A&&A.byYear)?A.byYear[yr]:0); } }catch(e){}
  if(!planned){ const pc=DB.planCompras||{}; Object.keys(pc).forEach(t=>{ planned+=num((pc[t]||{})[yr]||0); }); }
  return {budget, planned, remaining:(disp||budget)-planned};
}
function proxAmount(t){ if(typeof proximaCompra!=='function')return 0; const M=proximaCompra(); if(!M)return 0; const x=M.cand.find(y=>y.t===(t||'').toUpperCase()); if(!x)return 0; return _proxImporte(x,M); }
function planDonorsYear(yr,exclude){ const pc=DB.planCompras||{}; const ex=(exclude||'').toUpperCase(); return Object.keys(pc).map(t=>({t:t.toUpperCase(),amt:num((pc[t]||{})[yr]||0)})).filter(x=>x.amt>0&&x.t!==ex).sort((a,b)=>b.amt-a.amt); }
function proxApplyPlan(t,amt,yr,donor,donorAmt){ t=(t||'').toUpperCase(); amt=Math.round(num(amt)); if(amt<=0)return 0; DB.planCompras=DB.planCompras||{};
  if(donor&&donorAmt>0){ donor=donor.toUpperCase(); DB.planCompras[donor]=DB.planCompras[donor]||{}; const cur=num((DB.planCompras[donor]||{})[yr]||0); const ded=Math.min(Math.round(donorAmt),cur); DB.planCompras[donor][yr]=cur-ded; if(DB.planCompras[donor][yr]<=0)delete DB.planCompras[donor][yr]; }
  DB.planCompras[t]=DB.planCompras[t]||{}; DB.planCompras[t][yr]=num((DB.planCompras[t]||{})[yr]||0)+amt;
  if(typeof saveNow==='function')saveNow(); if(typeof renderAll==='function')renderAll(); return amt; }
function _pnlSecciones(SEC){
  /* [C14 · 27-jul-2026] Faltaba 'mas' en esta tabla. renderPanelDash declara SEC.mas, cinco bloques
     escriben en él (Asignación de activos, Próximos eventos, Tareas pendientes, Dividendos por año
     y De dónde viene tu crecimiento) y aquí se descartaba en silencio: con la base real eso eran
     21.361 caracteres de HTML construidos y tirados en cada repintado, más que las cuatro secciones
     visibles juntas. Que era olvido y no decisión lo dice el resto del código: _panelSecOpen ya
     reservaba la clave mas, el plegado por data-psfold es genérico y el «plegar todo» de 06-main la
     recorre. Se pinta plegada como las demás. */
  var META=[['hogar','🏠','Hogar'],['cartera','📦','Patrimonio y cartera'],['dividendos','💰','Dividendos'],['accion','⚡','Acción'],['mas','➕','Más']];
  var st=window._panelSecOpen=window._panelSecOpen||{hogar:0,cartera:0,dividendos:0,accion:0,mas:0};
  var present=META.filter(function(m){return (SEC[m[0]]||'').trim();});
  if(!present.length) return '';
  var secs=present.map(function(m){ var open=st[m[0]];
    return '<div class="psec'+(open?' open':'')+'" data-pssec="'+m[0]+'"><div class="psec-h" data-psfold="'+m[0]+'"><span class="psec-arw">\u25B6</span><span class="psec-t">'+m[1]+' '+m[2]+'</span></div><div class="psec-b">'+SEC[m[0]]+'</div></div>';
  }).join('');
  return '<div class="psec-wrap">'+secs+'</div>';
}
function renderPanelDash(){
  const el=$('#panelDash'); if(!el)return; const nowY=new Date().getFullYear(); let avisosHTML='', saludHTML=''; var SEC={hogar:'',cartera:'',dividendos:'',accion:'',mas:''};
  /* El bloque "Próximos eventos" usa el motor derivado (calAgenda→evoAnioM). Si dividendos.json
     aún no está cargado, cárgalo una vez y re-renderiza para pintar las fechas reales. */
  if(typeof _evoCargar==='function' && typeof _evoData!=='undefined' && !_evoData){ try{ _evoCargar().then(function(){ if(typeof renderPanelDash==='function') renderPanelDash(); }); }catch(e){} }
  const GITHUB_RUN_URL='https://github.com/chernanzfinanzas-gif/economia-domestica/actions/workflows/cotizaciones.yml';
  // 🔔 BANDEJA DE AVISOS UNIFICADA
  const _heldP={}, _heldSet=new Set();
  try{ (invPositions()||[]).forEach(p=>{ if(p.acciones>0.0001){ const _t=(p.ticker||'').toUpperCase(); /* [26-sep-2026] una empresa puede estar en varias posiciones (propia y compartida): se SUMAN */ _heldP[_t]=_heldP[_t]?Object.assign({},_heldP[_t],{acciones:_heldP[_t].acciones+p.acciones}):p; _heldSet.add(_t); } }); }catch(e){}
  const avisos=[]; let _franjaSemanal='';
  /* [27-sep-2026 · informe semanal v3] El pase semanal se lanza desde aquí. Nada avisaba de que
     se hubiera dejado de hacer: el 27-sep, 20 de 25 empresas llevaban sin vigilar desde el 30-ago y
     no lo sabía nadie. Sale los LUNES si esa semana no hay pase, o cuando el último pasa de 7 días. */
  try{ if(typeof _hallazgosEmp!=='undefined' && _hallazgosEmp){
      const _d=new Date(), _hoy=_d.getFullYear()+'-'+String(_d.getMonth()+1).padStart(2,'0')+'-'+String(_d.getDate()).padStart(2,'0');
      const _fs=Object.keys(_hallazgosEmp).map(t=>(((_hallazgosEmp[t]||{}).cobertura)||{}).semanal).filter(Boolean).sort();
      const _ult=_fs.length?_fs[_fs.length-1]:null;
      const _dias=_ult?Math.round((Date.parse(_hoy+'T00:00:00')-Date.parse(_ult+'T00:00:00'))/864e5):999;
      const _lunes=_d.getDay()===1;
      /* [08-oct-2026] hallazgos.json trae TODO el universo (91), y la revisión de alertas escribe también
         las empresas que el pase semanal nunca vigila: sin fecha semanal contaban como «atrasadas» y el
         aviso salía al día siguiente del pase («59 empresas sin vigilar» con el pase del 7-oct hecho).
         Ahora solo cuentan las que están DENTRO del pase, es decir, las que ya tienen fecha semanal
         (DB.analisis no sirve para esto: trae el universo entero). Una empresa que entra nueva al pase
         cuenta desde su primera fecha. */
      const _viejas=_ult?Object.keys(_hallazgosEmp).filter(t=>{ const c=(((_hallazgosEmp[t]||{}).cobertura)||{}).semanal; if(!c) return false; return (Date.parse(_hoy)-Date.parse(c))/864e5>7; }).length:0;
      if(_dias>=7 || (_lunes && _ult<_hoy) || _viejas>=5){
        const _carp='C:/Users/carlo/OneDrive/CoWork Análisis Financiero/Análisis Financiero KH&Claude', _ord='genera el informe semanal de cartera';
        const _href='claude://cowork/new?folder='+encodeURIComponent(_carp)+'&q='+encodeURIComponent(_ord)+'&prompt='+encodeURIComponent(_ord);
        const _fmt=x=>{ const p=(x||'').split('-'); return p.length===3?(+p[2]+'/'+(+p[1])):'—'; };
        const _rojo=_dias>=10;
        _franjaSemanal='<div data-franjasemanal="1" style="margin:4px 0 8px;padding:10px 14px;border-radius:10px;font-size:13px;background:'+(_rojo?'#fee2e2':'#fef3c7')+';border:1px solid '+(_rojo?'#fecaca':'#fde68a')+';color:#1f2937">'
          +'🧾 <b>Toca el informe semanal</b> — el último pase es del '+_fmt(_ult)+(_ult?' (hace '+_dias+' días)':'')
              +(_viejas?(' · <b>'+_viejas+'</b> empresas llevan más de una semana sin vigilar'):'')+'. '
              +'<a href="'+_href+'" onclick="try{if(typeof _prepInfSemanal===\'function\')_prepInfSemanal(\''+_ord+'\',{carpeta:\'del método\',tarea:\'el informe semanal\'});}catch(e){}" '
              +'style="font-size:10px;font-weight:700;color:#fff;background:#0f3057;border-radius:8px;padding:2px 8px;text-decoration:none">Lanzar el pase →</a></div>';
      }
  } }catch(e){}
  /* [C6 · 27-jul-2026] Los -trim.json de las empresas analizadas, cargados y repintado al llegar:
     sin esto el aviso S2 de aquí abajo no tendría de dónde leer el semáforo. */
  try{ if(typeof khTrimAsegurar==='function')
    khTrimAsegurar((DB.analisis||[]).map(x=>x.ticker), ()=>{ if(typeof renderPanelDash==='function')renderPanelDash(); });
  }catch(e){}
  /* [B10 · 26-jul-2026] tesis sin línea base de calibración congelada. Es un aviso que solo sale
     una vez —en cuanto se congelan, desaparece— pero si no saliera, el error se descubriría el día
     de la primera diana, con el retorno ya calculado a cero y sin forma de reconstruirlo. */
  try{ const _sinT0=(DB.analisis||[]).filter(a=>{
         const t=(a.ticker||'').toUpperCase(); if(!t||!a.dossierFecha) return false;
         const c=((DB.calibracion||{})[t]||{}).t0;
         return !(c && num(c.cot0)>0) && !(typeof CALIB_T0_SEED!=='undefined' && CALIB_T0_SEED[t]);
       }).map(a=>(a.ticker||'').toUpperCase());
    if(_sinT0.length){
      avisos.push({pri:2, cls:'a', goto:'estado', tick:'', tipo:'datos',
        txt:'📐 <b>'+_sinT0.length+' tesis sin línea base de calibración</b> — '+_sinT0.slice(0,8).join(', ')
            +(_sinT0.length>8?(' y '+(_sinT0.length-8)+' más'):'')
            +'. Sin ella, al vencer su diana el retorno se mediría contra el precio de ese día y saldría ≈ 0 %. '
            +'<span data-congelart0="1" style="cursor:pointer;font-size:10px;font-weight:700;color:#0f766e;background:#ccfbf1;border-radius:8px;padding:1px 6px">congelar ahora →</span>'});
    }
  }catch(e){}
  /* [B11 · 26-jul-2026] La cola de análisis era el único sitio del sistema donde una tarea podía
     pudrirse sin que nadie dijera nada: ningún aviso del Panel la miraba. Ahora, cuando una
     entrada supera su plazo, sale aquí igual que cualquier otra cosa vencida. */
  try{ if(typeof colaVencidas==='function'){
      const _cv=colaVencidas().map(c=>(c.t||'').toUpperCase()).filter(Boolean);
      if(_cv.length){
        const _lim=(typeof colaDiasVence==='function')?colaDiasVence():45;
        avisos.push({pri:2, cls:'a', goto:'cobertura', tick:'', tipo:'tesis',
          txt:'🗂️ <b>'+_cv.length+' en la cola de análisis sin empezar</b> — '+_cv.slice(0,8).join(', ')
              +(_cv.length>8?(' y '+(_cv.length-8)+' más'):'')
              +'. Llevan más de '+_lim+' días esperando. Ábrelas o quítalas: una decisión aplazada indefinidamente no es una decisión.'});
      }
    } }catch(e){}
  /* [B1 · 26-jul-2026] supuestos rotos del Diario. Es el aviso con más valor del Panel: no sale de
     un umbral genérico, sino del criterio que TÚ escribiste al decidir. Solo se listan los que aún
     no has revisado con «Sigo igual». */
  try{ const _iv=(typeof diarioInvalidaciones==='function')?diarioInvalidaciones():null;
    if(_iv && _iv.pendientes.length){
      const _top=_iv.pendientes[0];
      const _tk=(_top.e.ticker||'').toUpperCase();
      const _mas=_iv.pendientes.length-1;
      avisos.push({pri:_top.sev===0?0:2, cls:_top.sev===0?'r':'a', goto:'diario', tick:_tk, sig:(_top.rot[0].sig||''),
        txt:'📝 <b>'+_tk+'</b> — se rompió el supuesto de tu decisión de '+_top.e.tipo.toLowerCase()+' del '+_top.e.fecha+': '
            +_top.rot[0].txt.replace(/<[^>]*>/g,'')
            +(_mas>0?(' <span class="muted">(y '+_mas+' empresa'+(_mas>1?'s':'')+' más con el supuesto roto)</span>'):'')
            +'. Revísalo en Mis Decisiones.'});
    }
  }catch(e){}
  /* [A9] dividendos sin actualizar: nada recordaba hacerlo, y el paso dependía de la memoria. */
  try{ const _dp=(typeof divPendientesActualizar==='function')?divPendientesActualizar():null;
    if(_dp && (_dp.faltaCur.length || _dp.faltaSig.length)){
      const _lst=a=>a.slice(0,6).join(', ')+(a.length>6?(' y '+(a.length-6)+' más'):'');
      const _p=[]; if(_dp.faltaCur.length)_p.push('<b>'+_dp.anio+'</b>: '+_lst(_dp.faltaCur));
      if(_dp.faltaSig.length)_p.push('<b>'+(_dp.anio+1)+'</b>: '+_lst(_dp.faltaSig));
      avisos.push({pri:_dp.faltaCur.length?2:3, cls:'a', goto:'divfut', tick:'', tipo:'dividendo',
        txt:'💰 <b>Dividendos sin actualizar</b> — '+_p.join(' · ')+'. Anótalos en Mi cartera › Dividendos.'});
    }
  }catch(e){}
  /* [B6 · 26-jul-2026] borrador de dividendos anotado y sin volcar: ahora sobrevive a la recarga,
     así que hay que recordarlo — si no, quedaría escrito en la pantalla pero sin efecto ninguno. */
  try{ const _bd=(typeof divBorradorPendiente==='function')?divBorradorPendiente():null;
    if(_bd && _bd.total){
      avisos.push({pri:3, cls:'a', goto:'divfut', tick:'', tipo:'dividendo',
        txt:'📝 <b>Dividendos anotados sin volcar</b> — '+_bd.total+' valor'+(_bd.total===1?'':'es')+' en borrador ('+_bd.anios.map(x=>x.anio+': '+x.n).join(' · ')+'). Hasta que pulses «Volcar a Evolución» no cuentan para nada.'});
    }
  }catch(e){}
  /* [A8] hipótesis de la Proyección desfasada: el presupuesto anual del Plan cuelga de ella. */
  try{ const _vj=(typeof proyHipotesisVieja==='function')?proyHipotesisVieja():null;
       if(_vj) avisos.push({pri:3,cls:'a',goto:'independencia',tick:'',txt:(_vj.tipo==='anio')
         ? ('📅 <b>Cambio de año</b> — '+_vj.txt+'. Cierra el año en Plan → Proyección con el botón «Cerrar '+(new Date().getFullYear()-1)+' y empezar '+new Date().getFullYear()+'» (antes te enseña lo que cambia).')   /* [31-dic-2026] */
         : ('🧾 <b>Proyección</b> — '+_vj.txt+'. El presupuesto del Plan se calcula con ella: revísala en Proyección → Hipótesis Inicial.')});
  }catch(e){}
  /* [A6] las tres señales de precio leen la cotización viva (precioDe) y el PO base único (poBaseDe). */
  const _cotA=a=>(typeof precioDe==='function')?num(precioDe(a)):num(a.cotizacion);
  (DB.analisis||[]).forEach(a=>{ const c=_cotA(a),st=num(a.stopTesis); if(c&&st&&c<=st){ const t=(a.ticker||'').toUpperCase(); const p=_heldP[t]; avisos.push({pri:0,cls:'r',goto:'analisis',sig:'S1',tick:t,txt:`🚨 <b>${t}</b> — stop de tesis tocado (${fmt(c)} ≤ ${fmt(st)})${p?` · tienes ${p.acciones} acc., <b>ORDEN DE SALIDA</b>`:' · en vigilancia'}`}); } });
  /* [29-jul-2026] «En zona de compra» es una condición de PRECIO, y hay motivos que la invalidan
     sin mover el precio: una OPA viva —el caso de Azkoyen, cuya cotización la gobierna la oferta de
     Ohmnia a 10 €—, una señal del protocolo sin resolver, o simplemente que el análisis diga
     ESPERAR. La Ficha de Tesis ya lo tenía en cuenta y degradaba el veredicto; el Panel seguía
     diciendo «en zona de compra» tan tranquilo. Ahora los dos preguntan a `khBloqueosCompra`, que
     es la lista única de esos motivos. El aviso no se oculta —el precio SÍ ha entrado en la banda,
     y eso es información— pero se dice en verde o en ámbar según se pueda comprar o no. */
  (DB.analisis||[]).forEach(a=>{ const c=_cotA(a),eH=num(a.entMax),st=num(a.stopTesis); const dec=(a.decision||'').toUpperCase(); if(c>0&&eH>0&&c<=eH&&!(st&&c<=st)){ const t=(a.ticker||'').toUpperCase();
    const _bl=(typeof khBloqueosCompra==='function')?(khBloqueosCompra(t,a)||[]):[];
    if(_bl.length){
      const _por=_bl.map(b=>b.txt).join(' · ');
      avisos.push({pri:2,cls:'a',goto:'analisis',txt:`🟡 <b>${t}</b> — en la banda de entrada (${fmt(c)} ≤ ${fmt(eH)}) pero <b>no comprar</b>: ${_por}${_heldP[t]?' · ya en cartera':''}`});
    } else {
      const decTag=dec?` · ${dec.toLowerCase()}`:'';
      avisos.push({pri:dec==='COMPRAR'?1:2,cls:'a',goto:'analisis',txt:`🟢 <b>${t}</b> — en zona de compra (${fmt(c)} ≤ entrada ${fmt(eH)})${decTag}${_heldP[t]?' · ya en cartera':''}`});
    } } });
  /* 🎯 PO alcanzado. SOLO el cruce del PO MÁXIMO (bull) es señal S3 y puede abrir apunte.
     El cruce del PO base queda como aviso suave e INFORMATIVO: lleva `noApunte`, así que se
     pinta sin el badge «S3 📋» y pulsarlo no abre el procedimiento — solo lleva a Análisis.
     [28-jul-2026] Medido sobre las 25: doce estaban por encima de su PO base, con mediana
     −0,8%. Es el estado normal de una cartera cuyas tesis funcionan en un mercado alcista;
     una señal con plazo que se abre en la mitad de las posiciones deja de significar nada.
     Conserva `sig` y `tick` A PROPÓSITO: son lo que usa `_silenciada` para callar el aviso
     cuando ya hay un apunte S3 vivo o resuelto hace menos de 60 días. Quitarle `sig` haría
     que reapareciera al día siguiente de revisarla, que es el fallo contrario. */
  (DB.analisis||[]).forEach(a=>{ const c=_cotA(a),pMin=num(a.poMin),pMax=num(a.poMax); const pMed=(typeof poBaseDe==='function')?num(poBaseDe(a)):((pMin&&pMax)?(pMin+pMax)/2:(pMax||pMin||0)); if(c<=0)return; const t=(a.ticker||'').toUpperCase(); const p=_heldP[t];
    /* [26-sep-2026 · decisión del operador] Sin posición y con veredicto ESPERAR, pasar el PO no pide
       ninguna acción: «recoger beneficios» no aplica y «no comprar» ya lo dice el veredicto. No avisa. */
    if(!p && /ESPERAR/i.test(''+(a.decision||'')))return;
    if(pMax>0&&c>=pMax){ avisos.push({pri:1,cls:'a',goto:'analisis',sig:'S3',nivel:'bull',tick:t,txt:`🎯 <b>${t}</b> — ha alcanzado tu precio objetivo máximo (${fmt(c)} ≥ PO ${fmt(pMax)})${p?` · tienes ${p.acciones} acc., ¿recoger beneficios?`:' · sobrevalorada, no comprar'}`}); }
    else if(pMed>0&&c>=pMed){ avisos.push({pri:3,cls:'a',goto:'analisis',sig:'S3',nivel:'base',tick:t,noApunte:1,txt:`🎯 <b>${t}</b> — en tu PO base (${fmt(c)} ≥ ${fmt(pMed)}), revisa la tesis${p?' · en cartera':''}`}); } });
  /* [C6 · 27-jul-2026] SEÑAL S2 — semáforo trimestral ROJO o tesis declarada tocada.
     Faltaba: S2 existía en el badge de la Ficha y en el motor de Mis Decisiones, pero NO en esta
     bandeja. Quien vaciaba el Panel el lunes y no abría la Ficha se perdía los trimestres rojos,
     que son justo el aviso más caro de perderse. El silenciador de más abajo la trata como señal
     no-de-precio: una vez registras el apunte, deja de sonar hasta que cambie la condición. */
  (DB.analisis||[]).forEach(a=>{ const t=(a.ticker||'').toUpperCase(); if(!t)return;
    let tr=null; try{ tr=(typeof khTrimUltimo==='function')?khTrimUltimo(t):null; }catch(e){}
    if(!tr)return;
    const cuando=tr.periodo||((typeof ddmmyyyy==='function'&&tr.fecha)?ddmmyyyy(tr.fecha):tr.fecha)||'el último trimestre';
    const dónde=_heldSet.has(t)?' · <b>en cartera</b>':'';
    if(tr.sem==='R')
      avisos.push({pri:0,cls:'r',goto:'monitor',sig:'S2',tick:t,
        txt:`🔴 <b>${t}</b> — semáforo trimestral <b>ROJO</b> en ${cuando}${dónde}: ¿deterioro puntual o estructural? (7 días)`});
    else if(tr.intacta===false)
      avisos.push({pri:0,cls:'r',goto:'monitor',sig:'S2',tick:t,
        txt:`🔴 <b>${t}</b> — la revisión de ${cuando} declara la <b>tesis tocada</b>${dónde}: revísala (7 días)`});
  });
  /* [C10 · 27-jul-2026] SEÑAL S6 — dos trimestres consecutivos en ámbar. No la disparaba nadie:
     el catálogo la describía y el formulario la ofrecía, pero no había quien la detectase. Se
     calcula leyendo la serie del -trim.json. Ámbar, no rojo: pide una mini-revisión de tendencia,
     no un procedimiento de salida. Y solo si NO hay ya un S2 abierto para esa empresa, que manda. */
  (DB.analisis||[]).forEach(a=>{ const t=(a.ticker||'').toUpperCase(); if(!t)return;
    let s6=null; try{ s6=(typeof khTrimS6==='function')?khTrimS6(t):null; }catch(e){}
    if(!s6)return;
    if(avisos.some(x=>x.tick===t&&x.sig==='S2'))return;
    avisos.push({pri:2,cls:'a',goto:'monitor',sig:'S6',tick:t,
      txt:`🟡 <b>${t}</b> — <b>${s6.n} trimestres seguidos en ámbar</b> (hasta ${s6.periodo})${_heldSet.has(t)?' · en cartera':''}: ¿tendencia adversa o ruido estacional?`});
  });
  /* [B5 · 26-jul-2026] El Panel avisaba con `dossierFecha + 12 meses` ignorando la próxima revisión,
     mientras el Kanban usa `proxRev || dossierFecha + 12m`. Al fijar una fecha de revisión desde el
     Kanban, este aviso seguía saltando indefinidamente. Ahora ambos usan el mismo criterio: si hay
     próxima revisión fijada, manda ella; si no, los 12 meses desde el dossier. */
  (DB.analisis||[]).forEach(a=>{ const t=(a.ticker||'').toUpperCase();
    const _pr=(a.proxRev||'').slice(0,10);   /* solo la fecha FIJADA por el usuario; el +12m derivado se trata abajo */
    const _hoy=new Date()._isoL();
    const mm=(typeof mesesDesde==='function')?mesesDesde(a.dossierFecha):null;
    if(_pr){ if(_pr<=_hoy) avisos.push({pri:2,cls:'a',goto:'monitor',sig:'S4',tick:t,txt:`📅 <b>${t}</b> — toca revisión (fijada para el ${(typeof ddmmyyyy==='function')?ddmmyyyy(_pr):_pr})${mm!=null?`, dossier de hace ${mm} meses`:''}`}); }
    else if(mm!=null&&mm>12) avisos.push({pri:2,cls:'a',goto:'monitor',sig:'S4',tick:t,txt:`📅 <b>${t}</b> — dossier de hace ${mm} meses, reanalizar`});
  });
  ((typeof renovList==='function')?renovList(30):[]).forEach(r=>{ const f=r.fecha; const fs=String(f.getDate()).padStart(2,'0')+'/'+String(f.getMonth()+1).padStart(2,'0'); avisos.push({pri:r.dias<=7?1:3,cls:r.dias<=7?'r':'a',goto:'presupuesto',txt:`🔁 ${fs} ${r.nombre} <span class="muted">${fmt(r.importe)}</span> — ${r.dias<0?'vencida':('en '+r.dias+' d')}`}); });
  /* 📅 Ex-dividendo y pago próximos de la CARTERA: avisa desde 5 días antes (por si hay scrip dividend,
     elección efectivo/acciones u otra medida). Toma las fechas de la agenda (dividendos.json). */
  try{ if(typeof calAgenda==='function'){
    const _agHoy=(typeof _calHoy==='function')?_calHoy():new Date()._isoL();
    const _hoyMs=Date.parse(_agHoy+'T00:00:00'); const _diaMs=86400000;
    (calAgenda(_agHoy,{soloCartera:true})||[]).forEach(e=>{
      if(e.tipo!=='exdiv'&&e.tipo!=='pago')return;
      if(!_heldSet.has((e.t||'').toUpperCase()))return;
      const dm=Date.parse((e.fecha||'').slice(0,10)+'T00:00:00'); if(isNaN(dm))return;
      const dias=Math.round((dm-_hoyMs)/_diaMs); if(dias<0||dias>5)return;
      const fs=(typeof ddmmyyyy==='function')?ddmmyyyy(e.fecha):e.fecha;
      const cuando=dias===0?'hoy':(dias===1?'mañana':('en '+dias+' d'));
      const est=e.proyectado?' · <span class="muted">fecha estimada</span>':'';
      const pri=dias<=2?1:2;
      if(e.tipo==='exdiv'){ const accTxt=(num(e.imp)>0)?(' · '+num(e.imp).toFixed(4)+' €/acc bruto'):''; avisos.push({pri:pri,cls:'a',goto:'calendario',tipo:'agenda',tick:(e.t||'').toUpperCase(),txt:`📅 <b>${e.t}</b> — ex‑dividendo ${fs} (${cuando}): último día con derecho${accTxt}. Revisa si hay <b>scrip</b> (elegir acciones o efectivo) u otra medida${est}`}); }
      else { const brutoTxt=(num(e.sh)>0&&num(e.imp)>0)?(' · '+fmt(num(e.sh)*num(e.imp))+' bruto'):''; avisos.push({pri:pri,cls:'a',goto:'calendario',tipo:'agenda',tick:(e.t||'').toUpperCase(),txt:`💰 <b>${e.t}</b> — pago de dividendo ${fs} (${cuando})${brutoTxt}${est}`}); }
    });
  } }catch(e){}
  /* Aviso "informe publicado sin revisar": AHORA lo genera cadAvisos() (más abajo) desde la
     cadencia de los -trim.json (DB.cadencia.tocaMonitor), no desde el calendario manual/qPassed.
     Así se elimina el falso "Qx publicado" de IBE/NTGY. */
  try{ const _totC=Object.values(_heldP).reduce((q,p)=>q+p.acciones*num(p.precioActual),0); if(_totC>0){ const _bs={}; Object.values(_heldP).forEach(p=>{ const _sc=(typeof SECTOR!=='undefined'&&SECTOR[(p.ticker||'').toUpperCase()])||'Sin sector'; _bs[_sc]=(_bs[_sc]||0)+p.acciones*num(p.precioActual); }); Object.keys(_bs).forEach(sc=>{ const pct=_bs[sc]/_totC; if(pct>=0.35) avisos.push({pri:pct>=0.5?1:3,cls:pct>=0.5?'r':'a',goto:'graficas',txt:`📦 Sector <b>${sc}</b> = ${(pct*100).toFixed(0)}% de la cartera — sobreconcentración`}); }); } }catch(e){}
  try{ const _ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); const _x=new Date(); do{ _x.setDate(_x.getDate()-1); }while(_x.getDay()===0||_x.getDay()===6); const _prev=_ymd(_x); const _uf=window._cotizUltFecha||''; if(_uf&&_uf<_prev){ avisos.push({pri:1,cls:'a',goto:'panel',txt:`💹 <b>Cotizaciones desactualizadas</b> (última: ${(typeof ddmmyyyy==='function'?ddmmyyyy(_uf):_uf)}). Ejecuta el acceso directo «Actualizar cotizaciones» del escritorio, o <a href="${GITHUB_RUN_URL}" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:#9a3412;text-decoration:underline;font-weight:700">lánzalo en GitHub</a>.`}); } }catch(e){}
  try{ if(typeof fondoEmergencia==='function'){ const FE=fondoEmergencia(); if(FE.meses!=null&&FE.gastoMes>0&&FE.meses<3) avisos.push({pri:1,cls:'r',goto:'patrimonio',txt:`🛟 <b>Fondo de emergencia bajo</b>: solo ${FE.meses.toFixed(1)} meses de gastos cubiertos (recomendado 3–6). Efectivo ${fmt(FE.efectivo)} · gasto/mes ${fmt(FE.gastoMes)}.`}); } }catch(e){}
  try{ const _tA=(DB.asignacion||[]).reduce((s,c)=>s+num(c.actual),0); if(_tA>0)(DB.asignacion||[]).forEach(c=>{ const obj=num(c.objetivo); if(obj>0){ const actPct=num(c.actual)/_tA*100; const d=actPct-obj; if(Math.abs(d)>5){ const objEur=_tA*obj/100; const aMover=objEur-num(c.actual); avisos.push({pri:3,cls:'a',goto:'asignacion',txt:`⚖️ <b>${c.nombre}</b> desviada ${d>=0?'+':''}${d.toFixed(0)} pp del objetivo — ${aMover>=0?'aportar':'reducir'} ${fmt(Math.abs(aMover))}`}); } } }); }catch(e){}
  try{ if(typeof protoAvisos==='function') protoAvisos().forEach(x=>avisos.push(x)); }catch(e){}
  try{ if(typeof calibAvisos==='function') calibAvisos().forEach(x=>avisos.push(x)); }catch(e){}
  try{ if(typeof cadAvisos==='function') cadAvisos().forEach(x=>avisos.push(x)); }catch(e){}
  try{ if(typeof dividendoAlertas==='function') dividendoAlertas().forEach(x=>avisos.push(x)); }catch(e){}
  /* [27-jul-2026] Hallazgos del puente (hallazgos.json): senales del protocolo con su reloj y su
     enlace para pedir la Nota, situaciones societarias y coyuntura roja. Se anaden aqui para verlos
     todos en la bandeja del Panel sin ir ficha por ficha. Se descartan los que ya haya empujado otra
     fuente para el mismo ticker y senal (p. ej. el S2 que saca el monitor trimestral), para no duplicar. */
  /* [F641 · 13-sep-2026] Si los avisos vienen del RESPALDO congelado y no del registro vivo, se
     dice arriba del todo. Sin esto, un fallo de descarga de `hallazgos.json` hacia que el Panel
     pintase la foto del 25-jul-2026 —sin ninguna señal del protocolo— exactamente igual que si
     estuviera al dia. Un respaldo mudo que sirve datos viejos es indistinguible de un sistema que
     funciona, y ese es el peor sitio donde puede estar un dato viejo: en la bandeja que se mira
     para decidir que hay que mirar. */
  try{ if(typeof alertasCorpModo==='function'){ const _m=alertasCorpModo();
    if(_m && _m.respaldo){ avisos.push({ pri:-1, cls:'r', goto:'panel', tipo:'datos', tick:'', sig:'',
      txt:'⚠️ <b>Los avisos NO vienen del registro vivo</b> — no se ha podido leer '
         +'<code>hallazgos.json</code> y se está usando el respaldo <code>alertas.json</code>'
         +(_m.fecha?(', congelado el <b>'+_m.fecha+'</b>'):'')
         +'<div style="font-size:11.5px;color:#475569;margin-top:2px">El respaldo NO trae señales '
         +'del protocolo (S1–S6): aunque haya alguna abierta, aquí no aparecerá. Lo que se ve es '
         +'una foto antigua, no el estado de hoy.</div>' }); } } }catch(e){}
  try{ if(typeof hallazgosAvisos==='function') hallazgosAvisos().forEach(x=>{
    /* Si otra fuente ya empujo un aviso del mismo ticker y la misma senal (p. ej. el S2 del monitor
       trimestral), NO se descarta el de hallazgos: se SUSTITUYE al anterior. El de hallazgos es el
       unico que trae el plazo de 7 dias y el enlace para pedir la Nota, asi que descartarlo dejaba
       el aviso sin la accion, que es justo lo que hace falta cuando hay una senal abierta. */
    const _ix=(x.sig&&x.tick)?avisos.findIndex(y=>y.tick===x.tick&&y.sig===x.sig):-1;
    if(_ix>=0) avisos[_ix]=x; else avisos.push(x); }); }catch(e){}
  /* carga fundamentales.json en segundo plano una vez, para enriquecer la alerta de dividendo (payout/BPA) */
  try{ if(typeof _radFundCache!=='undefined' && _radFundCache===null && typeof _radCargarFund==='function'){ _radCargarFund().then(function(){ if(typeof renderPanelDash==='function')renderPanelDash(); }); } }catch(e){}
  /* Silenciar avisos de señal cuya revisión ya está registrada en la ficha.
     - Apunte ABIERTO → silencia siempre (el registro ya avisa como abierto/vencido).
     - Señales de precio (S1/S3) resueltas → silencio de 60 días desde el último apunte; si la
       condición persiste pasado ese plazo, el aviso vuelve a sonar para forzar re-revisión.
     - Resto de señales resueltas → callan MIENTRAS no haya un hecho nuevo posterior al apunte.
     El apunte del registro (esApunte) nunca se silencia aquí.

     [C16 · 27-jul-2026] Antes ese último caso era «silencio permanente» de verdad: la función solo
     miraba si EXISTÍA un apunte de esa señal, nunca si la condición había vuelto a darse. Es decir,
     en cuanto registrabas y cerrabas UN apunte de S2 en una empresa, esa señal no volvía a sonar
     ahí jamás — ni ante un trimestre rojo nuevo y distinto. Justo lo contrario de lo que decía el
     comentario. Ahora cada señal declara cuál es su «hecho nuevo», con datos que ya están:
       S2 y S6 → la fecha de la última revisión trimestral publicada
       S4      → la fecha del dossier
       S5      → la fecha del próximo informe proyectado
     Si ese hecho es POSTERIOR al último apunte, la señal vuelve a sonar. Si no, calla. */
  try{ const _PRECIO=(typeof PROTO_SIG_PRECIO!=='undefined')?PROTO_SIG_PRECIO:{S1:1,S3:1}, _DIAS_SIL=(typeof PROTO_SILENCIO_DIAS!=='undefined')?PROTO_SILENCIO_DIAS:60, _hoyMs=Date.now();
    const _hechoNuevo=(t,sig)=>{ try{
        /* [24-oct-2026] Si la fecha de publicación es ESTIMADA (cierre + N días, khTrimFechasPub), cae en el
           futuro y ninguna revisión hecha antes podía callar el aviso (A3M/VIS/ENG 3T-2026: 30-sep → 31-oct).
           El hecho nuevo es el PERIODO: se compara con su fecha de cierre. */
        if(sig==='S2'||sig==='S6'){ const r=(typeof khTrimUltimo==='function')?khTrimUltimo(t):null; if(!r)return null;
          const f=(r.fechaEstimada&&r.fechaCierre)?r.fechaCierre:r.fecha; return f?(''+f).slice(0,10):null; }
        if(sig==='S4'){ const a=(DB.analisis||[]).find(x=>(x.ticker||'').toUpperCase()===t); return (a&&a.dossierFecha)?(''+a.dossierFecha).slice(0,10):null; }
        if(sig==='S5'){ const c=(DB.cadencia||{})[t]; const d=c&&((c.next&&c.next.date)||c.nextDate); return d?(''+d).slice(0,10):null; }
      }catch(e){} return null; };
    /* [29-jul-2026] El silencio de 60 días de S3 no distinguía QUÉ umbral se había cruzado, y eso
       tapaba el aviso que más importa. Caso real: Bankinter cruzó su PO bull (15,55 ≥ 15,50) el
       29-jul y el Panel no dijo nada, porque el 13-jul había un apunte S3 hecho cuando cruzó el PO
       BASE — un aviso suave, de otra magnitud. Cruzar el escenario optimista es un hecho distinto
       («el mercado ya descuenta el bull», §10.5) y no puede callarlo una revisión del base.
       Ahora el apunte guarda el `nivel` que lo motivó: un apunte de 'base' NO silencia un aviso de
       'bull'; uno de 'bull' sí silencia el de 'base', porque revisar arriba cubre lo de abajo.
       Los apuntes viejos no llevan `nivel`: se tratan como 'base', que es literalmente lo que
       eran — los diez del repaso del 29-jul cruzaban el base, ninguno el bull. */
    const _nivOK=(ap,nivel)=>{ if(!nivel) return true; const an=ap.nivel||'base';
      return (nivel==='bull') ? (an==='bull') : true; };
    /* [29-jul-2026] El silenciador solo miraba los apuntes de la APP (DB.protocolo), y el método
       dice literalmente que manda el §10.5 del Excel. Un apunte registrado a mano en el libro y
       nunca tecleado en la app era invisible aquí: el aviso seguía pidiendo una revisión ya hecha.
       Caso real: ACS tiene en su §10.5 la fila del 22-jul-2026 «S3 · 117,10 € · REAFIRMAR», y aun
       así el Panel reclamaba la S3 el 29-jul. Es el fallo simétrico del de Bankinter: allí se
       callaba de más, aquí se gritaba de más — los dos por leer una sola de las dos fuentes.
       El nivel de una fila del Excel no está escrito: se DEDUCE de su cotización contra el PO bull
       vigente. Si el apunte se hizo por encima del bull, revisó el bull. */
    const _f105=f=>{ const s=(''+(f||'')).trim().toLowerCase();
      const m=s.match(/^(\d{1,2})[-\/\s]([a-záéíóú]{3})[a-záéíóú.]*[-\/\s](\d{4})/);
      if(m){ const M={ene:'01',feb:'02',mar:'03',abr:'04',may:'05',jun:'06',jul:'07',ago:'08',sep:'09',oct:'10',nov:'11',dic:'12'};
        const mm=M[m[2]]; if(mm) return m[3]+'-'+mm+'-'+('0'+m[1]).slice(-2); }
      const i=s.match(/^(\d{4})-(\d{2})-(\d{2})/); return i?i[0]:''; };
    /* [4-ago-2026] DOS fallos en la lectura del §10.5, destapados por la S1 de Azkoyen del 3-ago.
       (1) DECIMAL ESPAÑOL. La cotización llega del puente como TEXTO ('15,56') y `num` es
           parseFloat, que se para en la coma: num('15,56') = 15. Con la cotización truncada,
           TODAS las filas se deducían de nivel 'base', así que la corrección del 29-jul —«un
           apunte de base no silencia un aviso de bull»— no estaba funcionando en ninguna
           empresa. Bankinter seguía avisando de su cruce del bull por ESTE error, no por aquel
           arreglo: sus dos filas (15,56 y 15,4) se leían como 15 y se caían del filtro.
       (2) LA DECISIÓN SE TIRABA. `kh_105.abrir()` escribe la fila con decisión `ABIERTA` —es la
           marca de «señal abierta, sin resolver»— y aquí contaba igual que un REAFIRMAR. O sea:
           el apunte que ABRE la señal era lo que la borraba del Panel. El método es explícito en
           que la Nota es lo ÚNICO que cierra una señal; mientras la decisión sea ABIERTA no hay
           revisión hecha y el aviso tiene que seguir sonando.
       Se descarta por lista NEGRA (ABIERTA o vacío), no por lista blanca de las cuatro
       decisiones canónicas: el §10.5 real tiene decisiones fuera del vocabulario —ACS lleva un
       «AJUSTA BANDA» del 29-jul— y una lista blanca las trataría como señales sin resolver,
       resucitando avisos ya contestados. */
    const _numES=v=>{ if(typeof v==='number') return isNaN(v)?0:v;
      const s=(''+(v==null?'':v)).trim().replace(/[^\d,.\-]/g,'');
      const norm=(s.indexOf(',')>=0) ? s.replace(/\./g,'').replace(',','.') : s;   /* 1.234,56 -> 1234.56 */
      const n=parseFloat(norm); return isNaN(n)?0:n; };
    const _resuelta105=r=>{ const d=(''+(r.decision||'')).toUpperCase().trim();
      return !!d && d!=='ABIERTA'; };
    const _ap105=(t,sig,nivel)=>{ if(typeof revisionesCorpDe!=='function')return [];
      let _bull=0; try{ const a=(DB.analisis||[]).find(x=>(x.ticker||'').toUpperCase()===t); _bull=a?num(a.poMax):0; }catch(e){}
      let filas=[]; try{ filas=revisionesCorpDe(t).filas||[]; }catch(e){ return []; }
      return filas.filter(r=>{ if(((''+(r.senal||'')).toUpperCase().trim())!==sig) return false;
          if(!_resuelta105(r)) return false;
          const c=_numES(r.cot); return _nivOK({nivel:((_bull>0&&c>=_bull)?'bull':'base')},nivel); })
        .map(r=>({fecha:_f105(r.fecha),estado:'',origen:'§10.5'})).filter(r=>r.fecha); };
    /* [10-ago-2026] UNA FILA `ABIERTA` EN EL §10.5 GANA A CUALQUIER SILENCIO ANTERIOR.
       El arreglo del 4-ago dejó de contar la fila `ABIERTA` como revisión hecha —correcto—, pero
       se quedó a medias: un apunte RESUELTO *anterior* seguía callando el aviso. Caso real: ACS
       abrió una S3 el 10-ago (109,10 € ≥ PO bull 98,60 €) y el Panel no dijo nada, porque su §10.5
       tenía la fila del 22-jul «S3 · 117,10 € · REAFIRMAR», dentro de los 60 días de silencio de las
       señales de precio. Y esa fila se había decidido contra un PO ANTERIOR: el 27-jul un apunte
       AJUSTA PO re-valoró con beta sectorial y el 29-jul se recolocó la banda. El Panel no puede
       saberlo, porque deduce el nivel comparando una cotización vieja contra el PO bull de HOY.
       El método es explícito: la Nota es lo ÚNICO que cierra una señal. Mientras haya una fila
       ABIERTA la señal no está resuelta y el aviso tiene que sonar, tenga la edad que tenga el
       apunte anterior. Se mira solo `ABIERTA` literal, no «decisión vacía»: una fila a medio
       escribir no debe resucitar avisos ya contestados.
       Nota: esto NO toca el `estado==='abierta'` de DB.protocolo unas líneas más abajo, que es
       otra cosa —un borrador del operador en la app— y sigue silenciando como hasta ahora.
       Si los dos discrepan manda el §10.5, como en todo el método. */
    const _abierta105=(t,sig)=>{ if(typeof revisionesCorpDe!=='function')return false;
      let filas=[]; try{ filas=revisionesCorpDe(t).filas||[]; }catch(e){ return false; }
      return filas.some(r=>((''+(r.senal||'')).toUpperCase().trim())===sig
                        && (''+(r.decision||'')).toUpperCase().trim()==='ABIERTA'); };
    /* [F636 · 13-sep-2026] UNA SEÑAL ABIERTA DESPUÉS DEL ÚLTIMO APUNTE NO SE SILENCIA NUNCA.
       Caso real, y es el que lo destapó: Faes Farma abrió una S6 el 12-sep al regenerarse su
       análisis —dos ámbares seguidos y las licencias, la señal única de su tesis, en −9,1 %— y
       el Panel no la mostraba. La apagaba el apunte del §10.5 del 21-jul, la S6 VIEJA, ya
       resuelta como REAFIRMAR dos meses antes.
       Por qué se colaba: para S2/S6 el «hecho nuevo» que despierta una señal silenciada es la
       fecha de la última revisión trimestral, y ésa vale 2026-06-30 —el CIERRE CONTABLE del
       semestre—, anterior al apunte de julio. Así que la comparación decía «no ha pasado nada
       nuevo» sobre una señal abierta hacía un día.
       El dato que faltaba mirar estaba delante: `abiertoEl` del propio hallazgo. Una señal que
       se ABRE después de la última revisión registrada es, por definición, un hecho nuevo — no
       hay heurística que valga contra una fecha de apertura. */
    const _abiertaTrasApunte=(t,sig,ult)=>{ if(typeof hallazgosCorpDe!=='function')return false;
      let hs=[]; try{ hs=hallazgosCorpDe(t)||[]; }catch(e){ return false; }
      return hs.some(h=>h && h.exigeAccion
                     && ((''+(h.codigo||'')).toUpperCase().trim()===sig)
                     && (''+(h.abiertoEl||h.fecha||'')).slice(0,10) > ult); };
    const _silenciada=(t,sig,nivel)=>{ if(_abierta105(t,sig))return false;
      const arr=((DB.protocolo||{})[t]||[]).filter(a=>a.sig===sig&&_nivOK(a,nivel)).concat(_ap105(t,sig,nivel)); if(!arr.length)return false;
      if(arr.some(a=>a.estado==='abierta'))return true;
      const ult=arr.map(a=>a.fecha).filter(Boolean).sort().slice(-1)[0]; if(!ult)return true;
      if(_abiertaTrasApunte(t,sig,ult))return false;      /* [F636] la apertura manda */
      if(_PRECIO[sig]) return (_hoyMs-new Date(ult+'T00:00:00').getTime())/86400000 <= _DIAS_SIL;
      const hito=_hechoNuevo(t,sig);
      return !(hito && hito > ult); };
    for(let i=avisos.length-1;i>=0;i--){ const x=avisos[i]; if(x.sig&&x.tick&&!x.esApunte&&_silenciada(x.tick,x.sig,x.nivel)) avisos.splice(i,1); } }catch(e){}
  if(avisos.length){ avisos.sort((a,b)=>a.pri-b.pri);
    /* Centro de alertas: tipo (por destino), clave estable para «visto», filtros y agrupación */
    const _GT={analisis:'precio',monitor:'tesis',dividendos:'dividendo',divfut:'dividendo',prevision:'dividendo',graficas:'cartera',asignacion:'cartera',presupuesto:'hogar',patrimonio:'hogar',caja:'hogar',panel:'datos',independencia:'datos',cobertura:'tesis',calendario:'agenda',diario:'tesis'};   /* [B1] un supuesto roto es asunto de tesis, no «otros» */
    const _TN={hallazgo:'🚨 Hallazgos',precio:'💹 Precio',tesis:'📋 Tesis',dividendo:'✂️ Dividendo',agenda:'📅 Agenda',cartera:'📦 Cartera',hogar:'🏠 Hogar',datos:'🔄 Datos',otros:'• Otros'};
    const _hash=s=>{ let h=0; s=(s||''); for(let i=0;i<s.length;i++){ h=(h*31+s.charCodeAt(i))|0; } return (h>>>0).toString(36); };
    /* [29-sep-2026 · arreglo 8] Clave ESTABLE para «visto»: antes era un hash del texto completo y,
       como 18 de 37 avisos llevan cifras (precio, %, meses), al moverse una cifra el aviso volvía a
       salir aunque lo hubieras marcado (73 de 86 marcas estaban huérfanas). Ahora: empresa | señal |
       gravedad | texto SIN cifras ni meses. Si empeora (ámbar→rojo) vuelve a salir, a propósito. */
    const _norm=s=>String(s||'').replace(/<[^>]*>/g,'').toLowerCase().replace(/\b(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*\b/g,'').replace(/[0-9]+([.,][0-9]+)*/g,'#').replace(/\s+/g,' ').trim();
    DB.avisosVistos=DB.avisosVistos||{}; const _vis=DB.avisosVistos; let _visCambio=false;
    avisos.forEach(x=>{ x.tipo=x.tipo||_GT[x.goto]||'otros';
      const kOld=(x.tick||'')+'|'+(x.sig||'')+'|'+_hash(x.txt);
      x.key='v2|'+(x.tick||'')+'|'+(x.sig||'')+'|'+(x.cls||'')+'|'+_hash(_norm(x.txt));
      if(_vis[kOld]){ if(!_vis[x.key])_vis[x.key]=_vis[kOld]; delete _vis[kOld]; _visCambio=true; } });   /* migra la marca vieja */
    /* limpieza: solo marcas sin aviso actual y de hace más de 90 días (no en la 1.ª pintada, con los datos a medias) */
    { const act=new Set(avisos.map(x=>x.key)), lim=Date.now()-90*864e5;
      if(window._khDatosListos!==false && avisos.length>5) Object.keys(_vis).forEach(k=>{ if(!act.has(k) && +_vis[k]<lim){ delete _vis[k]; _visCambio=true; } }); }
    if(_visCambio && typeof scheduleSave==='function') scheduleSave();
    const F=window._avFiltro=window._avFiltro||{tipo:'',showSeen:false};
    const _nVistos=avisos.filter(x=>_vis[x.key]).length; try{ window._nAv={lista:avisos.slice(),vis:_vis}; }catch(e){}
    let show=avisos.filter(x=> F.showSeen || !_vis[x.key]);
    if(F.tipo) show=show.filter(x=>x.tipo===F.tipo);
    const hayCrit=show.some(x=>x.cls==='r'&&!_vis[x.key]);
    const tiposPres=[...new Set(avisos.map(x=>x.tipo))];
    const _cont={}; avisos.forEach(x=>{ if(F.showSeen||!_vis[x.key]) _cont[x.tipo]=(_cont[x.tipo]||0)+1; });
    const chips='<div style="margin:2px 0 8px;display:flex;flex-wrap:wrap;gap:5px;align-items:center">'
      +`<span data-avtipo="" style="cursor:pointer;font-size:11px;font-weight:700;padding:2px 8px;border-radius:10px;background:${F.tipo?'#f1f5f9':'#1f2937'};color:${F.tipo?'#475569':'#fff'}">Todos</span>`
      +tiposPres.map(tp=>`<span data-avtipo="${tp}" style="cursor:pointer;font-size:11px;font-weight:700;padding:2px 8px;border-radius:10px;background:${F.tipo===tp?'#1f2937':'#f1f5f9'};color:${F.tipo===tp?'#fff':'#475569'}">${_TN[tp]||tp}${_cont[tp]?' '+_cont[tp]:''}</span>`).join('')
      +(_nVistos?`<span data-avshow="1" style="cursor:pointer;font-size:11px;padding:2px 8px;border-radius:10px;background:#f1f5f9;color:#475569">${F.showSeen?'ocultar vistos':('ver vistos ('+_nVistos+')')}</span>`:'')
      +'</div>';
    /* [26-sep-2026 · petición del operador] «Ver 17 avisos asusta»: IMPORTANTES = señales S1-S6 que abren
       apunte, avisos rojos y hallazgos; el resto (PO base, banda de entrada…) va plegado como informativo. */
    const _esImp=x=>(x.sig&&/^S[1-6]$/.test(x.sig)&&!x.noApunte)||x.cls==='r'||x.tipo==='hallazgo';
    const _grp=lista=>{ const grupos={}; lista.forEach(x=>{ (grupos[x.tipo]=grupos[x.tipo]||[]).push(x); }); return Object.keys(grupos).map(tp=>{
      const its=grupos[tp].map(x=>{ const vst=!!_vis[x.key]; return `<div style="font-size:12.5px;margin:3px 0;padding:6px 8px;background:#fff;border-left:3px solid ${x.cls==='r'?'#dc2626':'#d97706'};border-radius:4px;display:flex;align-items:flex-start;gap:8px;${vst?'opacity:.5':''}"><span data-goto="${x.goto}"${(x.sig&&!x.noApunte)?` data-sig="${x.sig}" data-ticker="${x.tick||''}" data-nivel="${x.nivel||''}" title="Pulsa para ver el procedimiento (señal ${x.sig})"`:''} style="cursor:pointer;flex:1">${x.txt}${(x.sig&&!x.noApunte)?` <span style="font-size:10px;font-weight:700;color:#94a3b8;background:#f1f5f9;border-radius:8px;padding:1px 6px">${x.sig} 📋</span>`:''}</span><span data-avseen="${x.key}" title="${vst?'Marcar como no visto':'Marcar como visto'}" style="cursor:pointer;color:${vst?'#16a34a':'#cbd5e1'};font-weight:700;font-size:13px">✓</span></div>`; }).join('');
      return `<div style="margin-bottom:6px"><div style="font-size:11px;font-weight:700;color:#94a3b8;margin:4px 0 2px">${_TN[tp]||tp}</div>${its}</div>`;
    }).join(''); };
    const _showImp=show.filter(_esImp), _showInf=show.filter(x=>!_esImp(x)), _infOpen=window._avInfoOpen===true;
    const _itav=_grp(_showImp)+(_showInf.length?`<div data-avinfo="1" style="cursor:pointer;font-size:11.5px;font-weight:700;color:#64748b;margin:8px 0 2px"><span class="pcol-arw${_infOpen?' open':''}">▶</span> Informativos (${_showInf.length}) · no piden decisión</div>`+(_infOpen?_grp(_showInf):''):'');
    if(!window._avInfoBound){ window._avInfoBound=true; document.addEventListener('click',function(ev){ const t=ev.target.closest&&ev.target.closest('[data-avinfo]'); if(!t)return; window._avInfoOpen=!(window._avInfoOpen===true); if(typeof renderPanelDash==='function')renderPanelDash(); }); }
    const _allKeys=show.map(x=>x.key).join('~');
    const _aviOpen=window._pAviOpen===true;
    /* [26-sep-2026 · petición del operador] «Lanzar revisiones extraordinarias»: junta las señales
       S1-S6 vivas del panel y copia al portapapeles la petición ya redactada, para pegarla en una
       tarea nueva de Cowork del proyecto KH&Claude (la web no puede abrir esa tarea por sí sola). */
    const _revVis={}; window._revPend=avisos.filter(x=>x.sig&&/^S[1-6]$/.test(x.sig)&&!x.noApunte&&!x.esApunte&&x.tick)
      .filter(x=>{ const k=x.tick+'|'+x.sig; if(_revVis[k])return false; _revVis[k]=1; return true; })
      .map(x=>({t:x.tick,sig:x.sig,txt:(''+x.txt).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()}));
    const _btnRev=window._revPend.length?`<div style="margin:0 0 8px"><button class="btn sm" data-lanzarrev="1" title="Copia la petición con las señales pendientes; pégala en una tarea nueva del proyecto Análisis Financiero KH&amp;Claude">🧾 Lanzar revisiones extraordinarias (${window._revPend.length})</button></div>`:'';
    if(!window._lanzarRevBound){ window._lanzarRevBound=true; document.addEventListener('click',function(ev){
      const b=ev.target.closest&&ev.target.closest('[data-lanzarrev]'); if(!b)return;
      const L=window._revPend||[]; const hoy=new Date()._isoL();
      const txt='Lanzar revisiones extraordinarias ('+hoy+').\n\nSeñales pendientes en la app:\n'
        +L.map(x=>'- '+x.t+' · '+x.sig+' · '+x.txt).join('\n')
        +'\n\nPara cada una: prepara la Nota de Revisión Extraordinaria con la skill nota-revision-extraordinaria (diagnóstico, anti-anclaje y decisión propuesta), publícala como página con botón de firma y espera mi firma. Con la firma: cierra la señal en el §10.5, en estado.json y en hallazgos.json, vuelve a sellar el QA y deja la Nota y hallazgos.json en el buzón _publicar.'
        +'\nMis posiciones actuales son de renta. No pongas número de acciones sin preguntarme: tengo empresas repartidas en dos carteras.';
      const ok=function(){ b.textContent='✓ Copiado — pégalo en una tarea nueva del proyecto KH&Claude'; };
      try{ navigator.clipboard.writeText(txt).then(ok,function(){ _cp(); }); }catch(e){ _cp(); }
      function _cp(){ try{ const ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); }catch(e2){ b.textContent='No se pudo copiar'; } }
    }); }
    avisosHTML=`<div class="${hayCrit?'stopalert':''}" style="margin-top:4px;padding:12px 14px;background:${hayCrit?'#fee2e2':'#fff7ed'};border:1px solid ${hayCrit?'#fecaca':'#fed7aa'};border-radius:10px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><div class="pcol-h" data-pavi="1" style="font-weight:800;color:${hayCrit?'#991b1b':'#9a3412'};font-size:15px;cursor:pointer"><span class="pcol-arw${_aviOpen?' open':''}">▶</span>🔔 Avisos <span title="importantes / total">(${show.filter(_esImp).length}/${show.length})</span></div>${show.length?`<span data-avseenall="${_allKeys}" style="cursor:pointer;font-size:11px;color:#64748b" title="Marcar todos como vistos">marcar todos ✓</span>`:''}</div>${_btnRev}${chips}${_aviOpen?(_itav||'<div class="muted" style="font-size:12px">Sin avisos en este filtro.</div>'):''}</div>`;
  }
  const card=c=>`<div class="card"><div class="lbl">${c[0]}</div><div class="val ${c[2]||''}">${c[1]}</div>${c[3]?`<div class="sub">${c[3]}</div>`:''}</div>`;
  const block=(title,view,cards)=>`<div style="margin-top:16px"><h3 style="cursor:pointer;margin-bottom:6px" data-goto="${view}">${title} <span class="muted" style="font-size:12px">›</span></h3><div class="cards">${cards.map(card).join('')}</div></div>`;
  // Salud financiera (score compuesto) — al principio del panel
  // NOTA: esta es la ÚNICA fuente del score (se calcula una vez por render de renderPanelDash).
  // El KPI del banner de arriba (#panelHeroKpi) se rellena AQUÍ MISMO con el mismo `H`, para que
  // nunca pueda divergir del número que se ve en esta sección — antes se calculaba también en
  // renderPanel() (02-hogar.js) de forma independiente, y como renderPanelDash() se re-ejecuta más
  // tarde tras cargar cotizaciones/fundamentales async, los dos números podían no coincidir.
  if(typeof saludFinanciera==='function'){ try{ const H=saludFinanciera();
    const _phk=document.getElementById('panelHeroKpi');
    if(_phk){ if(H.score!=null){ const sc0=Math.round(H.score); const col0=sc0>=70?'#86efac':(sc0>=50?'#fde68a':'#fca5a5'); _phk.innerHTML=`<div class="big" style="color:${col0}">${sc0}<span>/100</span></div><div class="cap">Salud financiera</div>`; } else { _phk.innerHTML='<div class="big">—</div><div class="cap">Salud financiera</div>'; }
      if(!_phk._bound){ _phk._bound=true; _phk.addEventListener('click',function(){ const sa=document.getElementById('panelSalud'); if(sa)sa.scrollIntoView({behavior:'smooth',block:'start'}); }); } }
    if(H.score!=null){ const sc=Math.round(H.score); const col=sc>=70?'#16a34a':(sc>=50?'#d97706':'#dc2626'); const emo=sc>=70?'🟢':(sc>=50?'🟡':'🔴'); const bars=H.pilares.map(p=>{ const s=p.s==null?null:Math.round(p.s); const bc=s==null?'#cbd5e1':(s>=70?'#16a34a':(s>=50?'#d97706':'#dc2626')); return `<div style="margin:3px 0"><div style="display:flex;justify-content:space-between;font-size:11.5px"><span>${p.k}</span><span class="muted">${p.d}${s!=null?' · '+s:''}</span></div><div style="height:6px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="height:100%;width:${s==null?0:s}%;background:${bc}"></div></div></div>`; }).join(''); saludHTML=`<div style="margin-top:16px"><h3 style="margin-bottom:6px">Salud financiera</h3><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="font-size:34px;font-weight:800;color:${col};min-width:80px;text-align:center">${emo}<br><span style="font-size:30px">${sc}</span><div class="muted" style="font-size:10px;font-weight:400">/ 100</div></div><div style="flex:1;min-width:240px">${bars}</div></div></div>`; } }catch(e){} }
  // Evolución de la cartera (coste / valor / valor+dividendos) con tooltip al pasar el ratón — al principio del panel
  if(typeof evoPanelHTML==='function'){ try{ SEC.cartera+=evoPanelHTML(renderPanelDash); }catch(e){} }
  // Rentabilidad real (TIR/XIRR + TWR + alfa vs IBEX)
  if(typeof carteraRentabilidad==='function'){ try{ const R=carteraRentabilidad(renderPanelDash); if(R){ const pc=x=>x==null?'—':((x>=0?'+':'')+(x*100).toFixed(1)+'%'); const cs=[['TIR (anual, s/dinero)',pc(R.xirr),R.xirr>=0?'pos':'neg','ponderada por dinero'],['Rentab. temporal (anual)',pc(R.twrAnual),R.twrAnual>=0?'pos':'neg','comparable al índice']]; if(R.hayIbex){ cs.push(['Alfa vs IBEX-35',pc(R.alfa),(R.alfa!=null&&R.alfa>=0)?'pos':'neg','TWR − IBEX c/div']); cs.push(['Ventaja vs IBEX',(R.valDif>=0?'+':'')+fmt(R.valDif),R.valDif>=0?'pos':'neg','vs IBEX con dividendos']); } SEC.cartera+=block('Rentabilidad','ranking',cs); } }catch(e){} }
  // Atribución del crecimiento (aportación / mercado / dividendos)
  if(typeof crecimientoAtribucion==='function'){ try{ const A=crecimientoAtribucion(12); if(A&&(Math.abs(A.crecValor)>0.5||Math.abs(A.dividendos)>0.5)){ const sg=x=>(x>=0?'+':'')+fmt(x); const ef=A.aportacion-A.dividendos; const cs=[['Efectivo (nuevo)',sg(ef),'','dinero de tu bolsillo'],['Dividendo (reinv.)',sg(A.dividendos),'pos','reinvertido'],['Mercado',sg(A.revaloriz),A.revaloriz>=0?'pos':'neg','revalorización'],['Retorno (mkt+div)',sg(A.retorno),A.retorno>=0?'pos':'neg','últimos '+A.meses+' meses']]; SEC.mas+=block('De dónde viene tu crecimiento','rentabilidad',cs); } }catch(e){} }
  // Patrimonio
  const snaps=(typeof patSnaps==='function')?patSnaps():[]; const last=snaps[snaps.length-1]; let ef=0,inv=0; if(last)(last.lineas||[]).forEach(l=>{ef+=num(l.ef);inv+=num(l.inv);});
  const patTot=ef+inv, pInv=patTot?inv/patTot:0;
  if(patTot) SEC.cartera+=block('Patrimonio','patrimonio',[['Total',fmt(patTot)],['Efectivo',fmt(ef),'',Math.round((1-pInv)*100)+'%'],['Invertido',fmt(inv),'',Math.round(pInv*100)+'%'],['Objetivo 50/50',(pInv*100).toFixed(0)+'% inv',pInv>=0.5?'pos':'neg','meta 50%']]);
  // Fondo de emergencia
  if(typeof fondoEmergencia==='function'){ try{ const FE=fondoEmergencia(); if(FE.efectivo>0||FE.gastoMes>0){ const mtxt=FE.meses==null?'—':FE.meses.toFixed(1)+' meses'; const cls=FE.estado==='verde'?'pos':(FE.estado==='rojo'?'neg':''); const emoji=FE.estado==='verde'?'🟢':(FE.estado==='ambar'?'🟡':(FE.estado==='rojo'?'🔴':'')); const obj=FE.gastoMes*6; const cs=[['Efectivo disponible',fmt(FE.efectivo),'','incluye R4'],['Gasto mensual',fmt(FE.gastoMes),'',FE.base==='presupuesto'?('presupuesto '+nowY):'media 12m (real)'],['Colchón',emoji+' '+mtxt,cls,FE.meses==null?'':(FE.meses>=6?'holgado':(FE.meses>=3?'aceptable':'insuficiente'))],['Objetivo 6 meses',fmt(obj),FE.efectivo>=obj?'pos':'',FE.efectivo>=obj?'cubierto ✓':('faltan '+fmt(Math.max(0,obj-FE.efectivo)))]]; SEC.hogar+=block('Fondo de emergencia','patrimonio',cs); } }catch(e){} }
  // Esencial vs discrecional (margen)
  if(typeof gastoEsencialPresu==='function'){ try{ const es=gastoEsencialPresu(); const tot=(typeof gastoMensualPresu==='function')?gastoMensualPresu():null; if(es!=null&&tot!=null&&tot>0){ const dis=Math.max(0,tot-es); const FE2=(typeof fondoEmergencia==='function')?fondoEmergencia():null; const mesesEs=(FE2&&FE2.mesesEsencial!=null)?FE2.mesesEsencial:null; const cs=[['Gasto esencial',fmt(es),'',(es/tot*100).toFixed(0)+'% · '+fmt(es*12)+'/año'],['Discrecional (margen)',fmt(dis),dis>0?'pos':'',(dis/tot*100).toFixed(0)+'% recortable/invertible'],['Colchón esencial',mesesEs!=null?(mesesEs.toFixed(1)+' meses'):'—','pos','solo lo imprescindible']]; SEC.hogar+=block('Esencial vs discrecional','presupuesto',cs); } }catch(e){} }
  // Proyección de cierre de presupuesto (burn-rate)
  if(typeof proyeccionCierre==='function'){ try{ const P=proyeccionCierre(); if(P){ const sg=x=>(x>=0?'+':'')+fmt(x); const over=P.desv>0.5; const cs=[['Proyección cierre '+nowY,fmt(P.proy),over?'neg':'pos','a este ritmo'],['Presupuesto anual',fmt(P.presAnual),'','gasto planificado'],['Desviación',sg(P.desv),over?'neg':'pos',(P.presAnual?((P.desv/P.presAnual*100).toFixed(0)+'%'):'')+(over?' te pasarías':' margen')],['Llevas gastado',fmt(P.realYTD),'',(P.frac*100).toFixed(0)+'% del año · prorrateado '+fmt(P.prorrat)]]; SEC.hogar+=`<div style="margin-top:16px"><h3 style="cursor:pointer;margin-bottom:6px" data-goto="presupuesto">Cierre de año (a este ritmo) <span class="muted" style="font-size:12px">›</span></h3><div class="cards">${cs.map(card).join('')}</div><div class="muted" style="font-size:11px;margin-top:4px">Proyección lineal según tu ritmo de gasto (${(P.frac*100).toFixed(0)}% del año transcurrido). Los gastos anuales grandes (vacaciones, seguros) pueden distorsionarla según cuándo se paguen.</div></div>`; } }catch(e){} }
  // Metas financieras
  if((DB.metas||[]).length){ try{ const its=(DB.metas||[]).slice(0,6).map(m=>{ const obj=num(m.objetivo),act=num(m.actual); const prog=obj>0?Math.min(1,act/obj):0; const col=prog>=1?'#16a34a':'#2563eb'; return `<div data-goto="presupuesto" style="cursor:pointer;font-size:12px;margin:4px 0"><div style="display:flex;justify-content:space-between"><span>${(m.nombre||'Meta')}${m.fecha?' <span class=\"muted\" style=\"font-size:10px\">'+m.fecha+'</span>':''}</span><span class="muted">${fmt(act)} / ${fmt(obj)} · ${(prog*100).toFixed(0)}%</span></div><div class="bar"><i style="width:${(prog*100).toFixed(0)}%;background:${col}"></i></div></div>`; }).join(''); SEC.hogar+=`<div style="margin-top:16px"><h3 style="cursor:pointer;margin-bottom:6px" data-goto="presupuesto">Metas <span class="muted" style="font-size:12px">›</span></h3>${its}</div>`; }catch(e){} }
  // Asignación por clase de activo
  if((DB.asignacion||[]).length){ try{ const totA=(DB.asignacion||[]).reduce((s,c)=>s+num(c.actual),0); if(totA>0){ const its=(DB.asignacion||[]).map(c=>{ const act=num(c.actual),obj=num(c.objetivo); const actPct=act/totA*100; const off=obj>0&&Math.abs(actPct-obj)>5; return `<div data-goto="patrimonio" style="cursor:pointer;font-size:12px;margin:3px 0"><div style="display:flex;justify-content:space-between"><span>${c.nombre||'Clase'}</span><span class="muted">${actPct.toFixed(0)}%${obj>0?' / obj '+obj.toFixed(0)+'%':''}${off?' <span style=\"color:#dc2626\">⚠</span>':''}</span></div><div class="bar"><i style="width:${Math.min(100,actPct).toFixed(0)}%;background:${off?'#dc2626':'#2563eb'}"></i></div></div>`; }).join(''); SEC.mas+=`<div style="margin-top:16px"><h3 style="cursor:pointer;margin-bottom:6px" data-goto="patrimonio">Asignación de activos <span class="muted" style="font-size:12px">›</span></h3>${its}</div>`; } }catch(e){} }
  // Cartera
  const pos=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001);
  if(pos.length){ const cV=pos.reduce((s,p)=>s+p.acciones*p.precioActual,0), cC=pos.reduce((s,p)=>s+p.acciones*p.precioCompra,0), cD=pos.reduce((s,p)=>s+p.acciones*p.divAccion,0), cPL=cV-cC;
    let cMax=cV,cMaxSub='ahora';try{if(typeof carteraEvolData==='function'){var _ed=carteraEvolData(renderPanelDash);if(_ed&&_ed.ok&&_ed.valor&&_ed.valor.length){var _mx=-Infinity,_mi=-1;_ed.valor.forEach(function(v,i){var nv=num(v);if(nv>_mx){_mx=nv;_mi=i;}});if(_mx>-Infinity){cMax=_mx;var _lb=(_ed.labels[_mi]||'').split('-');var _when=_lb.length===3?(_lb[2]+'/'+_lb[1]+'/'+_lb[0]):'';cMaxSub=(_mi===_ed.valor.length-1)?('máximo actual'+(_when?' · '+_when:'')):(_when+' · ahora '+(_mx>0?(cV/_mx*100).toFixed(0):'100')+'% del máx.');}}}}catch(e){}
    SEC.cartera+=block('Cartera','inversiones',[['Valor',fmt(cV),'','coste '+fmt(cC)],['Plusvalía',(cPL>=0?'+':'')+fmt(cPL),cPL>=0?'pos':'neg',(cC?(cPL/cC*100).toFixed(1):0)+'%'],['Máximo histórico',fmt(cMax),'',cMaxSub],['YoC',(cC?(cD/cC*100).toFixed(1):0)+'%','pos']]); }
  // Dividendos
  if(typeof simYearTotal==='function'){ const y1=nowY+1, y2=nowY+2; const dN=simYearTotal(nowY), d1=simYearTotal(y1), d2=simYearTotal(y2), cr=dN?((d1/dN)-1):0;
    SEC.dividendos+=block('Dividendos','dividendos',[['Estimado '+nowY,fmt(dN)],['Previsión '+y1,fmt(d1)],['Previsión '+y2,fmt(d2)],['Crecimiento '+nowY+'→'+y1,(cr>=0?'+':'')+(cr*100).toFixed(0)+'%',cr>=0?'pos':'neg']]); }
  // Estado de resultados de dividendos (cobrado real vs previsto + DGR)
  if(typeof dividendosEstado==='function'){ try{ const DE=dividendosEstado(); if(DE&&(DE.prevAnual>0||DE.cobradoYTD>0)){ const pc=x=>x==null?'—':((x>=0?'+':'')+(x*100).toFixed(0)+'%'); const cs=[['Cobrado real '+nowY,fmt(DE.cobradoYTD),'pos',DE.pctCobrado!=null?((DE.pctCobrado*100).toFixed(0)+'% del previsto'):'bruto'],['Previsto '+nowY,fmt(DE.prevAnual),'','bruto anual'],['Crecimiento (DGR)',pc(DE.dgr),(DE.dgr!=null&&DE.dgr>=0)?'pos':'neg','vs '+(nowY-1)],['Cobrado '+(nowY-1),fmt(DE.prevYear),'','bruto']]; SEC.dividendos+=block('Dividendos · cobrado vs previsto','dividendos',cs); } }catch(e){} }
  // Independencia: cobertura de gastos por dividendos (FIRE)
  if(typeof coberturaDivGastos==='function'){ try{ const F=coberturaDivGastos(); if(F&&F.cobertura!=null){ const pc=x=>x==null?'—':(x*100).toFixed(0)+'%'; const cs=[['Cobertura de gastos',pc(F.cobertura),F.cobertura>=1?'pos':(F.cobertura>=0.5?'':'neg'),'div bruto '+fmt(F.divNow)+' · gasto '+fmt(F.gastoReal)],['Año de independencia',F.anioIndep?String(F.anioIndep):'—',F.anioIndep?'pos':'',F.anioIndep?('faltan '+(F.anioIndep-nowY)+' años'):'no alcanzado en 60 a'],['Crecim. dividendo',(F.gDiv>=0?'+':'')+(F.gDiv*100).toFixed(1)+'%','','anual estimado'],['Inflación gasto','+'+(F.infla*100).toFixed(1)+'%','','asumida']]; SEC.dividendos+=block('Independencia (dividendos vs gastos)','dividendos',cs); } }catch(e){} }
  // Oportunidades
  const ana=(DB.analisis||[]).map(a=>{const cot=(typeof precioDe==='function')?num(precioDe(a)):num(a.cotizacion),ent=num(a.precioEntrada),obj=(typeof poBaseDe==='function')?num(poBaseDe(a)):num(a.precioObjetivo);   /* [A6] */return {t:a.ticker,pot:(cot&&obj)?(obj-cot)/cot:null,barata:!!(cot&&ent&&cot<=ent*1.05)};});
  const baratas=ana.filter(a=>a.barata).length, top=ana.filter(a=>a.pot!=null).sort((a,b)=>b.pot-a.pot).slice(0,3);
  if(ana.length) SEC.accion+=block('Oportunidades','analisis',[['Empresas baratas',String(baratas),baratas?'pos':''],['Top potencial',top.length?top.map(x=>x.t+' '+(x.pot>=0?'+':'')+(x.pot*100).toFixed(0)+'%').join(' · '):'—']]);
  // Próxima mejor compra (motor)
  if(typeof proximaCompra==='function'){ try{ const M=proximaCompra(); if(M&&(M.cand.length||M.near.length)){
    const cajaTxt=M.cajaHoy!=null?('caja disponible '+fmt(M.cajaHoy)):'caja sin configurar';
    let cuerpo='';
    if(M.cand.length){ const lst=M.cand.slice(0,5).map((x,i)=>{ const rec=x.rec>0?`<b>invierte ${fmt(x.rec)}</b>${x.acc?` · ${x.acc} acc`:''}`:(x.gap<=0?'<span class="muted">en objetivo</span>':(M.capByCash?'<span class="muted">sin caja</span>':`<b>${fmt(x.gap)}</b>`)); return `<div data-ficha="${x.t}" style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:5px 8px;border-left:3px solid ${i===0?'#16a34a':'#86efac'};background:#fff;border-radius:4px;margin:3px 0;cursor:pointer"><span>${i===0?'⭐ ':''}<b>${x.t}</b> · Score ${x.score!=null?x.score.toFixed(0):'—'} · ${x.estado}${x.held?' · en cartera':''}</span><span style="white-space:nowrap">${rec} <span class="muted">hueco ${fmt(x.gap)}</span></span></div>`; }).join('');
      cuerpo=`<div class="muted" style="font-size:11.5px;margin-bottom:6px">${cajaTxt} · combina Score, hueco hasta objetivo y banda de entrada${M.recTotal>0?` · a repartir ${fmt(M.recTotal)}`:''}</div>${lst}`; }
    else { const n=M.near.slice(0,3).map(x=>`<b>${x.t}</b> (${x.estado})`).join(' · '); cuerpo=`<div class="muted" style="font-size:12px">Ninguna empresa en zona de compra ahora. Más cerca: ${n||'—'}.</div>`; }
    SEC.accion+=`<div style="margin-top:16px"><h3 style="cursor:pointer;margin-bottom:6px" data-goto="proxcompra">Próxima mejor compra <span class="muted" style="font-size:12px">›</span></h3>${cuerpo}</div>`;
  } }catch(e){} }
  // Reembolsables (antes Amalia) — va en Hogar
  if(typeof amaliaSaldo==='function'){ const am=amaliaSaldo(); SEC.hogar+=block('Reembolsables','amalia',[['Pendiente de cobro',fmt(am),am>0.005?'neg':'pos']]); }
  // Tareas pendientes (antes de eventos)
  const _pend=(DB.todos||[]).filter(x=>!x.hecho).sort((a,b)=>(a.fecha||'9999').localeCompare(b.fecha||'9999'));
  if(_pend.length){ const _hoy=new Date()._isoL(); const _it=_pend.slice(0,8).map(x=>{ const v=x.fecha&&x.fecha<_hoy; return `<div style="font-size:12px;margin:1px 0"><span style="color:${v?'#dc2626':'#64748b'}">${x.fecha?ddmmyyyy(x.fecha):'—'}</span> ${x.desc||''}${x.ticker?' <b>'+x.ticker+'</b>':''}</div>`; }).join(''); SEC.mas+=`<div style="margin-top:16px"><h3 style="cursor:pointer;margin-bottom:6px" data-goto="monitor">Tareas pendientes <span class="muted" style="font-size:12px">›</span></h3>${_it}</div>`; }
  // Próximos eventos — MOTOR DERIVADO (fechas exactas de dividendos.json + -trim.json vía calAgenda),
  // ya no del calendario manual DB.eventos. Mantiene el layout de 4 columnas (cartera/otras × div/result).
  if(typeof calAgenda==='function'){
    let up=[]; try{ up=calAgenda(_calHoy(), {limite:400})||[]; }catch(e){ up=[]; }
    const _isD=e=>e.tipo==='exdiv'||e.tipo==='pago';
    const _cart=e=>e.grp==='cartera';
    const g1=up.filter(e=>_cart(e)&&_isD(e)).slice(0,12), g2=up.filter(e=>_cart(e)&&!_isD(e)).slice(0,12), g3=up.filter(e=>!_cart(e)&&_isD(e)).slice(0,12), g4=up.filter(e=>!_cart(e)&&!_isD(e)).slice(0,12);
    const _fd=e=>{ const yy=(e.fecha||'').slice(0,4); const base=(typeof _calFmtF==='function')?_calFmtF(e.fecha):(e.fecha||''); return base+(yy&&yy!==String(nowY)?(" '"+yy.slice(2)):''); };
    const _chip=e=>(typeof _calChip==='function')?_calChip(e.tipo,e.periodo):`<span class="evchip">${e.tipo}</span>`;
    const _bdg=e=>(typeof _calBadge==='function')?_calBadge(e):'';
    const _row=(e,fs,bold)=>`<div style="font-size:${fs}px;margin:1px 0;white-space:nowrap"><span class="muted" style="font-variant-numeric:tabular-nums">${_fd(e)}</span> ${_chip(e)} <span data-ficha="${e.t}" style="cursor:pointer;color:var(--brand)${bold?';font-weight:700':''}">${e.t}</span>${_bdg(e)}</div>`;
    const _col=(title,arr,fs,bold,bl)=>`<div style="${bl?'border-left:1px solid var(--line);padding-left:10px;':''}"><div class="muted" style="font-size:10px;font-weight:700;margin:0 0 3px;text-transform:uppercase;letter-spacing:.03em">${title}</div>${arr.length?arr.map(e=>_row(e,fs,bold)).join(''):'<div class="muted" style="font-size:10px">—</div>'}</div>`;
    if(g1.length||g2.length||g3.length||g4.length){
      const ag=`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${_col('Dividendos · cartera',g1,13,true,false)}${_col('Result. y otros · cartera',g2,12,true,false)}${_col('Dividendos · otras',g3,11,false,true)}${_col('Result. y otros · otras',g4,11,false,false)}</div>`;
      SEC.mas+=`<div style="margin-top:16px"><h3 style="cursor:pointer;margin-bottom:6px" data-goto="calendario">Próximos eventos <span class="muted" style="font-size:12px">›</span></h3>${ag}</div>`;
    }
  }
  // Mini-gráfico dividendos por año
  if(typeof simYearTotal==='function'){ const ys=[]; for(let y=2011;y<=nowY;y++)ys.push(y); const vals=ys.map(simYearTotal); const mx=Math.max(...vals,1); const bw=Math.max(8,Math.floor(360/ys.length)); let bars='', zonas='';
    /* [09-sep-2026] Aviso al pasar el raton: antes estas barras no decian nada y el año
       solo se leia en los dos extremos. La zona sensible es la columna entera. */
    if(typeof barTipBind==='function') barTipBind();
    ys.forEach((y,i)=>{ const h=Math.round(vals[i]/mx*70); bars+=`<rect x="${i*bw}" y="${78-h}" width="${bw-2}" height="${h}" fill="var(--brand)"></rect>`;
      if(typeof btZona==='function') zonas+=btZona(i*bw, 0, bw, 78, y+'\n'+fmt(vals[i])+(y===nowY?' · llevas cobrado este año':' cobrados')); });
    if(mx>1) SEC.mas+=`<div style="margin-top:16px"><h3 style="cursor:pointer;margin-bottom:6px" data-goto="dividendos">Dividendos por año <span class="muted" style="font-size:12px">›</span></h3><svg width="${ys.length*bw}" height="92" viewBox="0 0 ${ys.length*bw} 92">${bars}${zonas}<text x="0" y="90" font-size="8" fill="#64748b">${ys[0]}</text><text x="${ys.length*bw-22}" y="90" font-size="8" fill="#64748b">${nowY}</text></svg></div>`; }
  avisosHTML=_franjaSemanal+avisosHTML;  /* la franja del pase semanal va FUERA de la bandeja plegable: siempre a la vista */
  var _av=document.getElementById('panelAvisos'); if(_av)_av.innerHTML=avisosHTML;
  var _sa=document.getElementById('panelSalud'); if(_sa)_sa.innerHTML=saludHTML;
  el.innerHTML=_pnlSecciones(SEC);
}
function planSharesAt(t,year){ const pc=(DB.planCompras||{})[t]; if(!pc)return 0; const v=(DB.valores||{})[t]; const pr=v&&num(v.precioActual)>0?num(v.precioActual):0; if(!pr)return 0; let sh=0; Object.keys(pc).forEach(y=>{ if(+y<=year) sh+=Math.floor(num(pc[y])/pr); }); return sh; }
/* [A4 · 25-jul-2026] Retirados _planSyncBand y renderPlan (vista «Plan Multi-anual»).
   Era solo-lectura y se alimentaba de los pines de DB.planCompras con la fórmula antigua de
   presupuesto; la matriz empresa×año la pinta hoy Asignación desde el motor único _planReparto(). */
/* ===== ALTA DE EMPRESA EN EL PLAN — modal validado (25-ago-2026) =====
   Sustituye a los dos prompt() ciegos, que no validaban nada: un ticker mal escrito creaba una fila
   huérfana en Diversificación (sin cotización, sin dossier, sin ficha) y ensuciaba DB.valores.
   Ahora se elige de la lista de empresas ANALIZADAS que aún no están en el plan, se decide el tipo
   en el mismo paso y se ve el impacto en el reparto ANTES de aceptar.
   «Mantener» NO se ofrece en el alta: es la categoría de una empresa YA en cartera cuyo objetivo se
   congela en su coste actual (no tiene calidad para seguir creciendo). En una empresa nueva el
   objetivo sería 0 € y no recibiría un euro del plan. Por eso el desplegable de la fila también la
   deshabilita mientras el invertido de esa empresa sea 0. */

/* Parámetros del reparto para un conjunto de empresas — el mismo cálculo que _planReparto()/
   renderPlanLote, pero admitiendo una empresa HIPOTÉTICA (extraTk/extraTipo) para previsualizar. */
/* ===== OBJETIVOS DEL REPARTO — FUENTE ÚNICA, con CONGELADO AUTOMÁTICO (27-ago-2026) =====
   La fórmula del objetivo estaba escrita tres veces (aquí, en _planReparto y en renderPlanLote). Ahora
   vive solo aquí, y de paso resuelve el descuadre que salía al crecer el número de empresas:

   El motor reparte `max(0, objetivo − invertido)`. Los pendientes NEGATIVOS —las empresas que ya están
   por encima de su objetivo— se descartaban del reparto pero su exceso seguía contando como capital
   reasignable, así que el plan prometía gastar dos veces el mismo euro. Con 26 empresas eran 15.662 €:
   exactamente el capital atrapado en SAN, REP, IBE, MAP y NTGY. Ese dinero está invertido y no vuelve
   (Carlos no va a vender para comprar otra), así que no se puede repartir.

   Solución: una empresa que se pasa de su objetivo se CONGELA en su coste real — que es justo lo que
   significa «Mantener» — y su cuota se redistribuye entre las demás. Es un estado DERIVADO: no se
   escribe en DB.planTipo, así que la clasificación que hizo Carlos sigue diciendo lo que él decidió
   sobre la calidad de la empresa, y el día que la cartera crezca y deje de pasarse, se descongela sola.

   Es iterativo porque congelar baja el objetivo de las demás y eso puede pasar a otra por encima.
   Converge siempre: cada ronda solo AÑADE al conjunto congelado, que está acotado por el nº de empresas.
   Con los datos reales converge en 2 rondas incluso forzando 40 empresas y 6 joyas.

   Devuelve objEur (con el congelado aplicado), objTeorico (sin él, para poder enseñar el exceso),
   nucPct, el conjunto congelado y los recuentos ya descontando congeladas. */
function _planObjetivos(allTk, tipoOf, invByT, TF){
  const JOYA=0.08;
  const congel=new Set();
  let nucPct=0, nJoyaL=0, nNucL=0;
  const objDe=(t,pct,cong)=>{ if(cong.has(t))return invByT[t]||0;
    const tp=tipoOf(t); if(tp==='joya')return JOYA*TF; if(tp==='nucleo')return pct*TF; return invByT[t]||0; };
  for(let ronda=0; ronda<12; ronda++){
    nJoyaL=allTk.filter(t=>tipoOf(t)==='joya'&&!congel.has(t)).length;
    const nucL=allTk.filter(t=>tipoOf(t)==='nucleo'&&!congel.has(t));
    nNucL=nucL.length;
    /* Fijos = mantener, sin clasificar Y congeladas: todas valen su coste y no crecen. */
    const fij=allTk.filter(t=>congel.has(t)||(tipoOf(t)!=='joya'&&tipoOf(t)!=='nucleo'))
                   .reduce((a,t)=>a+(invByT[t]||0),0);
    nucPct=nNucL>0?((1-JOYA*nJoyaL-(TF?fij/TF:0))/nNucL):0;
    const nuevos=allTk.filter(t=>!congel.has(t)&&(tipoOf(t)==='joya'||tipoOf(t)==='nucleo')
                                 &&(objDe(t,nucPct,congel)-(invByT[t]||0)<-0.5));
    if(!nuevos.length)break;
    nuevos.forEach(t=>congel.add(t));
  }
  const objEur=t=>objDe(t,nucPct,congel);
  /* Lo que le tocaría si no estuviera congelada — sirve para enseñar cuánto se pasa. */
  const objTeorico=t=>{ const tp=tipoOf(t); if(tp==='joya')return JOYA*TF; if(tp==='nucleo')return nucPct*TF; return invByT[t]||0; };
  return {JOYA, nucPct, objEur, objTeorico, congel, nJoya:nJoyaL, nNuc:nNucL};
}

function _planParams(extraTk, extraTipo){
  const up=t=>(t||'').toUpperCase();
  const pos=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001);
  const invByT={}; pos.forEach(p=>{const t=up(p.ticker); invByT[t]=(invByT[t]||0)+p.acciones*p.precioCompra;});
  const held=Object.keys(invByT);
  const totalInv=held.reduce((s,t)=>s+invByT[t],0);
  const planLote=(DB.planLote||[]).map(up);
  Object.keys(DB.planCompras||{}).forEach(t=>{ t=up(t); if(!t||held.indexOf(t)>=0)return; const hasAmt=Object.values(DB.planCompras[t]||{}).some(v=>num(v)>0); if(hasAmt&&planLote.indexOf(t)<0)planLote.push(t); });
  const chosen=planLote.filter((t,i,arr)=>t&&arr.indexOf(t)===i&&held.indexOf(t)<0);
  const pt=Object.assign({},DB.planTipo||{});
  let allTk=held.concat(chosen);
  if(extraTk){ extraTk=up(extraTk); if(allTk.indexOf(extraTk)<0)allTk=allTk.concat([extraTk]); pt[extraTk]=extraTipo||''; }
  const _P=planPresupuesto();
  let disponible=0; for(let y=Math.max(_P.nowY,_P.ydesde); y<=_P.ycierre; y++) disponible+=Math.max(0,_P.disp(y));
  const TF=totalInv+disponible, JOYA=0.08;
  const tipoOf=t=>pt[t]||'';
  const O=_planObjetivos(allTk,tipoOf,invByT,TF);
  const nucPct=O.nucPct, objEur=O.objEur, congel=O.congel;
  const nJoya=allTk.filter(t=>tipoOf(t)==='joya').length;
  const nNuc=allTk.filter(t=>tipoOf(t)==='nucleo').length;
  const nMant=allTk.filter(t=>tipoOf(t)==='mantener').length;
  const nSin=allTk.length-nJoya-nNuc-nMant;
  /* Tras el congelado ya nada queda por encima de su objetivo: `sobre` es el capital atrapado en las
     congeladas, y `pend` cuadra con el disponible. */
  let pend=0, sobre=0; const sobreTk=[];
  allTk.forEach(t=>{ const g=objEur(t)-(invByT[t]||0); if(g>0.5)pend+=g;
    if(congel.has(t)){ const ex=(invByT[t]||0)-O.objTeorico(t); if(ex>0.5){ sobre+=ex; sobreTk.push(t); } } });
  return {allTk,invByT,held,totalInv,disponible,TF,JOYA,nJoya,nNuc,nMant,nSin,nucPct,objEur,objTeorico:O.objTeorico,congel,tipoOf,pend,sobre,sobreTk,ycierre:_P.ycierre};
}

/* ===== BAJA DE UNA EMPRESA DEL PLAN (25-ago-2026) =====
   La ✕ solo sacaba el ticker de DB.planLote y dejaba atrás su categoría (planTipo) y los importes
   fijados a mano por año (planCompras). Como renderPlanLote/_planReparto REINYECTAN en planLote
   cualquier ticker con importe > 0 —para que una empresa no desaparezca al vender—, la baja de una
   empresa con un año fijado a mano no hacía nada: se borraba y volvía en el mismo repintado.
   Ahora la baja limpia las tres cosas, avisa de lo que se pierde y va a la Papelera (deshacer).
   Una empresa EN CARTERA no se da de baja: su salida del reparto es pasarla a «Mantener», que
   congela su objetivo en el coste ya invertido y libera su cuota para el resto del núcleo. */
function dvBajaEmpresa(tk){
  tk=(tk||'').trim().toUpperCase(); if(!tk)return;
  if(heldTickerSet().has(tk)){
    alert(tk+' está en cartera, así que no sale del plan: el plan refleja lo que tienes.\n\n'
      +'Si ya no quieres que crezca, pásala a «Mantener» en el desplegable de su fila. Congela su '
      +'objetivo en lo ya invertido y reparte su cuota entre el resto del núcleo. Es reversible.');
    return;
  }
  const tipo=(DB.planTipo||{})[tk]||'';
  const compras=Object.assign({},(DB.planCompras||{})[tk]||{});
  const nPin=Object.keys(compras).filter(y=>num(compras[y])>0).length;
  /* El Simulador arma su lista con Object.keys(DB.simShares) (línea ~131), al margen del plan: si la
     proyección manual de acciones se queda atrás, el ticker sigue saliendo allí — y encima etiquetado
     «Plan», que ya no es verdad. Se va con la baja y vuelve con el deshacer. */
  const sim=Object.assign({},(DB.simShares||{})[tk]||{});
  const nSim=Object.keys(sim).filter(y=>num(sim[y])>0).length;
  const TL={joya:'Joya 👑',nucleo:'Núcleo',mantener:'Mantener','':'sin clasificar'};
  const det=[TL[tipo]||tipo]
    .concat(nPin?[nPin+' importe'+(nPin===1?'':'s')+' fijado'+(nPin===1?'':'s')+' a mano']:[])
    .concat(nSim?[nSim+' año'+(nSim===1?'':'s')+' de acciones proyectadas en el Simulador']:[]).join(' · ');
  if(!confirm('¿Sacar '+tk+' del plan de Diversificación?\n\nSe pierde: '+det+'.\n'
    +'No toca tu cartera, ni las operaciones, ni el análisis.\nPodrás deshacerlo desde el aviso o la Papelera.'))return;
  const quitar=function(){
    DB.planLote=(DB.planLote||[]).filter(x=>(x||'').toUpperCase()!==tk);
    if(DB.planTipo)delete DB.planTipo[tk];
    if(DB.planCompras)delete DB.planCompras[tk];   /* imprescindible: si queda, la fila se reinyecta sola */
    if(DB.simShares&&Object.keys(sim).length)delete DB.simShares[tk];   /* si no, reaparece en el Simulador como «Plan» */
    _planRepartoInval();
    if(typeof saveNow==='function')saveNow();
  };
  if(typeof undoableDelete==='function')
    undoableDelete('plan_empresa', tk+' — fuera del plan', {t:tk,tipo:tipo,compras:compras,sim:sim}, quitar, ['renderPlanLote','renderSimulador']);
  else { quitar(); renderPlanLote(); if(typeof renderSimulador==='function')renderSimulador(); }
}
function _dvAltaClose(){ const o=document.getElementById('dvAltaWrap'); if(o)o.remove(); window._dvAlta=null; }
function addLoteEmpresa(){ _dvAltaAbrir(); }

/* Candidatas = empresas del universo (DB.analisis) que aún NO están en el plan ni en cartera. */
function _dvAltaCands(){
  const P=_planParams(); const ya={}; P.allTk.forEach(t=>{ya[t]=1;});
  const seen={}, out=[];
  (DB.analisis||[]).forEach(a=>{
    const t=(a.ticker||'').toUpperCase(); if(!t||ya[t]||seen[t])return; seen[t]=1;
    const v=(DB.valores||{})[t]||{};
    const cot=num(v.precioActual)||num(a.cotizacion)||0;
    const eMin=num(a.entMin), eMax=num(a.entMax)||num(a.precioEntrada);
    const nomRaw=(v.nombre||a.nombre||t)+'';
    /* Nombre de pantalla: fuera las coletillas societarias, que empujan el nombre real fuera de la fila. */
    const nom=nomRaw.replace(/[,\s]+(SOCIEDAD\s+AN[OÓ]NIMA|S\.?\s?A\.?(\s?U\.?)?|S\.?A\.?U\.?)\s*$/i,'').trim()||nomRaw;
    const full=!!((a.decision||'')||(a.dossierFecha||''));
    out.push({t, nom, nomRaw, rating:(a.rating||''), dec:(a.decision||''), cot, eMin, eMax, full,
              enPrecio:(cot>0&&eMax>0)?(cot<=eMax):null, dos:(a.dossierFecha||'')});
  });
  /* Sin búsqueda, arriba las que tienen análisis cerrado (decisión o dossier): son las accionables. */
  out.sort((a,b)=>(a.full===b.full)?(a.nom||'').localeCompare(b.nom||''):(a.full?-1:1));
  return out;
}
/* Puntuación de la búsqueda: el ticker manda sobre el nombre y el prefijo sobre el «contiene».
   Sin esto, teclear «cie» sacaba media bolsa española: «soCIEdad anónima» contiene la cadena. */
function _dvAltaScore(c,q){
  if(!q)return 0;
  const t=c.t, n=(c.nom||'').toUpperCase();
  if(t===q)return 0;
  if(t.indexOf(q)===0)return 1;
  if(n.indexOf(q)===0)return 2;
  if(t.indexOf(q)>=0)return 3;
  const pal=n.split(/[^A-ZÁÉÍÓÚÑ0-9]+/).some(w=>w.indexOf(q)===0);
  if(pal)return 4;
  if(n.indexOf(q)>=0)return 5;
  return -1;
}
const _DVA_DECOL={'COMPRAR':['#065f46','#d1fae5'],'MANTENER':['#1e40af','#dbeafe'],'ESPERAR':['#92400e','#fef3c7'],'VENDER':['#991b1b','#fee2e2']};
function _dvaEsc(s){ return (s==null?'':''+s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

function _dvAltaAbrir(){
  window._dvAlta={q:'',tk:'',tipo:'nucleo',forzar:false};
  let o=document.getElementById('dvAltaWrap');
  if(o)o.remove();
  o=document.createElement('div'); o.id='dvAltaWrap';
  o.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:99999;display:flex;align-items:flex-start;justify-content:center;padding:24px 14px;overflow:auto';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:min(640px,100%);box-shadow:0 20px 60px rgba(0,0,0,.32);overflow:hidden">'
    +'<div style="padding:13px 16px;border-bottom:1px solid #eef2f7;display:flex;justify-content:space-between;align-items:center">'
      +'<b style="font-size:15px">➕ Añadir empresa al plan</b>'
      +'<span data-dvax="1" style="cursor:pointer;color:#94a3b8;font-size:19px;line-height:1">✕</span></div>'
    +'<div style="padding:12px 16px 4px"><input data-dvaq="1" placeholder="Busca por ticker o nombre… (p. ej. CIE)" '
      +'style="width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:9px;font-size:14px"></div>'
    +'<div id="dvaList" style="max-height:238px;overflow:auto;margin:6px 10px;border:1px solid #eef2f7;border-radius:10px"></div>'
    +'<div id="dvaTipo" style="padding:4px 16px 0"></div>'
    +'<div id="dvaPrev" style="padding:10px 16px 0"></div>'
    +'<div style="padding:14px 16px;display:flex;justify-content:flex-end;gap:8px;border-top:1px solid #eef2f7;margin-top:12px">'
      +'<button class="btn ghost sm" data-dvax="1">Cancelar</button>'
      +'<button class="btn sm" id="dvaOk" data-dvaok="1">Añadir al plan</button></div></div>';
  o.addEventListener('click',e=>{
    if(e.target===o||e.target.closest('[data-dvax]')){ _dvAltaClose(); return; }
    const r=e.target.closest('[data-dvatk]'); if(r){ window._dvAlta.tk=r.getAttribute('data-dvatk'); window._dvAlta.forzar=false; _dvAltaPaint(); return; }
    const b=e.target.closest('[data-dvatipo]'); if(b){ window._dvAlta.tipo=b.getAttribute('data-dvatipo'); _dvAltaPaint(); return; }
    const f=e.target.closest('[data-dvaforz]'); if(f){ e.preventDefault(); window._dvAlta.forzar=true; window._dvAlta.tk=(window._dvAlta.q||'').trim().toUpperCase(); _dvAltaPaint(); return; }
    if(e.target.closest('[data-dvaok]')) _dvAltaGuardar();
  });
  o.addEventListener('input',e=>{ if(e.target.closest('[data-dvaq]')){ window._dvAlta.q=e.target.value; window._dvAlta.forzar=false; window._dvAlta.tk=''; _dvAltaPaint(); } });
  o.addEventListener('keydown',e=>{
    if(e.key==='Escape'){ _dvAltaClose(); return; }
    if(e.key!=='Enter'||!window._dvAlta)return;
    e.preventDefault();
    if(window._dvAlta.tk){ _dvAltaGuardar(); return; }
    const first=o.querySelector('[data-dvatk]');            /* Enter sin selección = elegir la primera */
    if(first){ window._dvAlta.tk=first.getAttribute('data-dvatk'); _dvAltaPaint(); }
  });
  document.body.appendChild(o);
  _dvAltaPaint();
  setTimeout(()=>{ const i=o.querySelector('[data-dvaq]'); if(i)i.focus(); },30);
}

function _dvAltaPaint(){
  const S=window._dvAlta; if(!S)return;
  const q=(S.q||'').trim().toUpperCase();
  const cands=_dvAltaCands();
  let lista=cands;
  if(q){ lista=cands.map(c=>({c,s:_dvAltaScore(c,q)})).filter(x=>x.s>=0)
           .sort((a,b)=>(a.s-b.s)||(a.c.full===b.c.full?0:(a.c.full?-1:1))||(a.c.nom||'').localeCompare(b.c.nom||''))
           .map(x=>x.c); }
  /* Lista */
  const L=document.getElementById('dvaList');
  if(L){
    if(!lista.length){
      const P=_planParams(); const yaEsta=q&&P.allTk.indexOf(q)>=0;
      L.innerHTML='<div style="padding:16px;font-size:12.5px;color:#64748b;line-height:1.6">'
        +(yaEsta?('<b>'+_dvaEsc(q)+'</b> ya está en el plan.')
                :('Ninguna empresa de tu universo coincide con <b>'+_dvaEsc(S.q||'')+'</b>.'
                  +(q?'<br><a href="#" data-dvaforz="1" style="color:#b45309;font-weight:700">Añadir «'+_dvaEsc(q)+'» igualmente</a> — quedará sin cotización ni dossier hasta que la analices.':'')))
        +'</div>';
    } else {
      L.innerHTML=lista.map(c=>{
        const sel=S.tk===c.t;
        const dc=_DVA_DECOL[(c.dec||'').toUpperCase()]||['#475569','#f1f5f9'];
        const zona=c.enPrecio===null?'':(c.enPrecio
          ?'<span style="color:#065f46;background:#d1fae5;border-radius:6px;padding:1px 6px;font-weight:700">en precio</span>'
          :'<span style="color:#92400e;background:#fef3c7;border-radius:6px;padding:1px 6px;font-weight:700">fuera de banda</span>');
        return '<div data-dvatk="'+c.t+'" style="display:flex;align-items:center;gap:8px;padding:7px 10px;cursor:pointer;border-bottom:1px solid #f6f8fb;'
          +(sel?'background:#eef4ff':'')+'">'
          +'<b style="min-width:56px;font-size:12.5px;color:#1f3d6b">'+c.t+'</b>'
          +'<span style="flex:1;min-width:0;font-size:12px;color:#334155;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+_dvaEsc((c.nom||'').slice(0,34))+'</span>'
          +(c.rating?'<span style="font-size:11px;font-weight:800;color:#1f3d6b">'+_dvaEsc(c.rating)+'</span>':'')
          +(c.dec?'<span style="font-size:10.5px;color:'+dc[0]+';background:'+dc[1]+';border-radius:6px;padding:1px 6px;font-weight:700">'+_dvaEsc(c.dec)+'</span>':'')
          +'<span style="font-size:11px;color:#64748b;min-width:56px;text-align:right">'+(c.cot?c.cot.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €':'—')+'</span>'
          +'<span style="font-size:10.5px;min-width:88px;text-align:right">'+zona+'</span>'
          +(sel?'<span style="color:#1d4ed8;font-weight:800">✓</span>':'<span style="color:#cbd5e1">›</span>')
          +'</div>';
      }).join('');
    }
  }
  /* Tipo */
  const T=document.getElementById('dvaTipo');
  if(T){
    const bt=(v,lab,col)=>'<button data-dvatipo="'+v+'" style="flex:1;padding:8px;border-radius:9px;font-size:12.5px;font-weight:700;cursor:pointer;border:2px solid '+(S.tipo===v?col:'#e2e8f0')+';background:'+(S.tipo===v?col+'14':'#fff')+';color:'+(S.tipo===v?col:'#64748b')+'">'+lab+'</button>';
    T.innerHTML='<div style="font-size:11.5px;color:#64748b;font-weight:700;margin:8px 0 5px">CATEGORÍA</div>'
      +'<div style="display:flex;gap:8px">'+bt('joya','👑 Joya · 8 % fijo','#7c3aed')+bt('nucleo','⬢ Núcleo · a partes iguales','#1e40af')+'</div>'
      +'<div style="font-size:11px;color:#94a3b8;margin-top:5px;line-height:1.5">«Mantener» no se puede elegir aquí: congela el objetivo en el coste ya invertido, así que en una empresa nueva sería 0 € y no recibiría capital. Se activa sola en el desplegable de la fila cuando la empresa entre en cartera.</div>';
  }
  /* Vista previa del reparto */
  const V=document.getElementById('dvaPrev');
  const ok=document.getElementById('dvaOk');
  if(ok){ ok.disabled=!S.tk; ok.style.opacity=S.tk?'1':'.45'; ok.style.cursor=S.tk?'pointer':'not-allowed'; }
  if(V){
    if(!S.tk){ V.innerHTML='<div style="font-size:12px;color:#94a3b8;padding:8px 0">Elige una empresa para ver cómo queda el reparto.</div>'; return; }
    const A=_planParams(), B=_planParams(S.tk,S.tipo);
    const dNuc=(B.nucPct*B.TF)-(A.nucPct*A.TF);
    const nuevas=B.sobreTk.filter(t=>A.sobreTk.indexOf(t)<0);
    const exceso=B.pend-B.disponible;
    let h='<div style="background:#f8fafc;border:1px solid #eef2f7;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.75">'
      +'<div style="font-weight:800;color:#1f3d6b;margin-bottom:4px">Cómo queda el reparto</div>'
      +'<div>Empresas en el plan: '+A.allTk.length+' → <b>'+B.allTk.length+'</b> · joyas '+A.nJoya+'→'+B.nJoya+' · núcleo '+A.nNuc+'→'+B.nNuc+'</div>'
      +'<div>Objetivo de <b>'+S.tk+'</b>: <b>'+fmt(B.objEur(S.tk))+'</b>'+((B.invByT[S.tk]||0)>0.5?'':' (todo pendiente de comprar)')+'</div>';
    if(B.nNuc>0) h+='<div>Objetivo de cada Núcleo: '+fmt(A.nucPct*A.TF)+' → <b>'+fmt(B.nucPct*B.TF)+'</b>'
      +(Math.abs(dNuc)>0.5?' <span style="color:'+(dNuc<0?'#b91c1c':'#065f46')+';font-weight:700">('+(dNuc>0?'+':'−')+fmt(Math.abs(dNuc))+' c/u)</span>':'')+'</div>';
    if(B.nJoya>0) h+='<div>Cada Joya sigue en el 8 %: <b>'+fmt(B.JOYA*B.TF)+'</b></div>';
    h+='</div>';
    if(exceso>0.5) h+='<div style="margin-top:8px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:9px 12px;font-size:12px;color:#92400e;line-height:1.6">'
      +'⚠️ El pendiente total pasa a <b>'+fmt(B.pend)+'</b> y supera en <b>'+fmt(exceso)+'</b> el ahorro previsto hasta '+B.ycierre+' ('+fmt(B.disponible)+'). El motor repartirá el exceso igualmente y la fila «Sin asignar» saldrá en rojo.</div>';
    if(nuevas.length) h+='<div style="margin-top:8px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:9px 12px;font-size:12px;color:#3730a3;line-height:1.6">'
      +'🧊 Se congelan en su coste: <b>'+nuevas.join(', ')+'</b>. Ya tienen más invertido de lo que les tocaría con el objetivo nuevo, así que dejan de recibir capital y su cupo pasa al resto. Su categoría no cambia y se descongelan solas cuando la cartera crezca.</div>';
    V.innerHTML=h;
  }
}

function _dvAltaGuardar(){
  const S=window._dvAlta||{}; const tk=(S.tk||'').trim().toUpperCase(); if(!tk)return;
  if(!/^[A-Z0-9._-]{1,12}$/.test(tk)){ alert('Ticker no válido: '+tk); return; }
  const P=_planParams();
  if(P.allTk.indexOf(tk)>=0){ alert(tk+' ya está en el plan.'); return; }
  const a=(DB.analisis||[]).find(x=>(x.ticker||'').toUpperCase()===tk);
  if(!a&&!S.forzar){ alert('«'+tk+'» no está en tu universo de análisis.'); return; }
  DB.valores=DB.valores||{}; DB.valores[tk]=DB.valores[tk]||{};
  if(!DB.valores[tk].nombre)DB.valores[tk].nombre=(a&&a.nombre)||tk;
  DB.planCompras=DB.planCompras||{}; DB.planCompras[tk]=DB.planCompras[tk]||{};
  DB.planTipo=DB.planTipo||{}; DB.planTipo[tk]=(S.tipo==='joya')?'joya':'nucleo';
  const held=heldTickerSet();
  if(!held.has(tk)){ DB.planLote=DB.planLote||[]; if(!DB.planLote.map(x=>(x||'').toUpperCase()).includes(tk))DB.planLote.push(tk); }
  saveNow();
  _dvAltaClose();
  if(typeof renderPlanLote==='function')renderPlanLote();
  if(typeof renderSimulador==='function')renderSimulador();
  const st=$('#loteStatus'); if(st)st.textContent='Añadida '+tk;
  if(typeof showToast==='function')showToast(tk+' añadida al plan como '+(DB.planTipo[tk]==='joya'?'Joya 👑':'Núcleo'));
}

var _planAutoCache=null;
function _planRepartoInval(){ _planAutoCache=null; }
/* Vacía TODAS las asignaciones manuales (pines) de DB.planCompras → reparto 100% automático.
   No toca operaciones reales ni cartera. Las nuevas asignaciones surgen del pendiente vivo al comprar. */
function planVaciarManual(){
  var n=0; Object.keys(DB.planCompras||{}).forEach(function(t){ Object.keys(DB.planCompras[t]||{}).forEach(function(y){ if(num(DB.planCompras[t][y])>0)n++; }); });
  if(!n){ alert('No hay asignaciones manuales que vaciar. El reparto ya es 100% automático.'); return; }
  if(!confirm('¿Vaciar las '+n+' asignaciones manuales por año?\n\nEl reparto pasa a ser 100% automático (prorrata del pendiente). Cada compra que registres actualizará el pendiente y recalculará el reparto.\n\nNo toca tus operaciones reales ni la cartera. Podrás volver a fijar un año a mano cuando quieras.')) return;
  DB.planCompras={}; _planRepartoInval();
  if(typeof saveNow==='function')saveNow();
  renderPlanLote(); if(typeof renderSimulador==='function')renderSimulador();
}
/* ===== MOTOR DE REPARTO (fase 2) — fuente ÚNICA del calendario de compras =====
   Reparte el pendiente vivo (objetivo − invertido) por años a PRORRATA, con el ahorro previsto de
   cada año (dispShown) como tope. Los importes manuales de DB.planCompras[t][y] actúan como PINES
   (override): se reservan primero (consumen pendiente de la empresa y presupuesto del año) y la
   prorrata reparte solo el resto sobre los años NO pineados. Lo usan la previsualización de
   Diversificación Y el simulador (planPendShares), así ambos ven lo mismo. Memoizado; se invalida
   en saveNow(). Devuelve {sched:{t:{y:eur}}, byYear, sinCalendario, ycierre, ydesde, nowY, obj, inv}. */
/* [A7 · 25-jul-2026] PRESUPUESTO DEL PLAN POR AÑO — fuente ÚNICA.
   Antes esta misma fórmula estaba escrita tres veces (vista Plan Multi-anual —ya retirada—,
   Asignación y el motor de reparto), con variantes: una restaba TODAS las compras del año y otra
   solo las del plan, y con presupuesto manual una restaba lo ejecutado y la otra no. Resultado:
   el mismo año podía mostrar dos presupuestos distintos según la pestaña.
   Devuelve un objeto listo para usar; cada consumidor lo pide UNA vez y luego llama a bruto(y)/disp(y). */
function planPresupuesto(){
  const pe=DB.planLotePeriodo=DB.planLotePeriodo||{desde:2026,hasta:2034};   /* mismos valores por defecto que los consumidores */
  const ydesde=num(pe.desde), yhasta=num(pe.hasta);
  let ycierre=num(pe.cierre);
  if(!ycierre){ ycierre=yhasta; pe.cierre=ycierre; if(typeof scheduleSave==='function')scheduleSave(); }
  ycierre=Math.max(ydesde,Math.min(yhasta,ycierre));
  const nowY=new Date().getFullYear();
  /* Disponible por año según la Proyección (mismo criterio para todos los consumidores). */
  const dispYear={};
  try{ if(typeof proyDefaults==='function')proyDefaults();
       const ser=(typeof computeProy==='function')?computeProy(DB.config.proyeccion):[];
       ser.forEach(r=>{ if(r.anio>=ydesde&&r.anio<=ycierre){ dispYear[r.anio]=num(r.aInversion); } });
  }catch(e){}
  const dispFijo=DB.planDispFijo=DB.planDispFijo||{};
  /* BRUTO: el importe manual del año si lo hay; si no, el de la Proyección.
     DISPONIBLE: bruto − compras del plan (Kanban) ya ejecutadas ese año. Las compras heredadas
     no restan (decisión de Carlos). Después del año de cierre no se reparte capital. */
  const bruto=y=>(dispFijo[y]!=null&&dispFijo[y]!=='')?num(dispFijo[y]):(dispYear[y]||0);
  const disp=y=>(y>ycierre)?0:(bruto(y)-(y<=nowY?planExecEur(y):0));
  return {ydesde,yhasta,ycierre,nowY,dispYear,dispFijo,bruto,disp};
}
function _planReparto(){
  if(_planAutoCache) return _planAutoCache;
  DB.planLote=DB.planLote||[]; DB.planCompras=DB.planCompras||{};
  var up=function(t){return (t||'').toUpperCase();};
  var pe=DB.planLotePeriodo=DB.planLotePeriodo||{desde:2026,hasta:2034};
  var pos=(typeof invPositions==='function'?invPositions():[]).filter(function(p){return p.acciones>0.0001;});
  var invByT={}; pos.forEach(function(p){var t=up(p.ticker); invByT[t]=(invByT[t]||0)+p.acciones*p.precioCompra;});
  var held=Object.keys(invByT);
  var totalInv=Object.values(invByT).reduce(function(s,v){return s+v;},0);
  var planLote=(DB.planLote||[]).map(up);
  Object.keys(DB.planCompras||{}).forEach(function(t){ t=up(t); if(!t||held.indexOf(t)>=0)return; var hasAmt=Object.values(DB.planCompras[t]||{}).some(function(v){return num(v)>0;}); if(hasAmt && planLote.indexOf(t)<0)planLote.push(t); });
  var chosen=planLote.filter(function(t,i,arr){return t&&arr.indexOf(t)===i&&held.indexOf(t)<0;});
  var pt=DB.planTipo=DB.planTipo||{};
  var _P=planPresupuesto();                                   /* [A7] fuente única */
  var ydesde=_P.ydesde, yhasta=_P.yhasta, ycierre=_P.ycierre, nowY=_P.nowY;
  var presBruto=_P.bruto, dispShown=_P.disp;
  /* Capital a repartir = SÓLO lo aún disponible cada año (bruto − compras ya ejecutadas),
     así TF no vuelve a contar lo que ya está en totalInv → "sin asignar" no queda negativo. */
  var disponible=0; for(var _yd=Math.max(nowY,ydesde); _yd<=ycierre; _yd++){ disponible+=Math.max(0,dispShown(_yd)); }
  var allTk=held.concat(chosen); var TF=totalInv+disponible; var JOYA=0.08;
  var tipoOf=function(t){return pt[t]||'';};
  var _O=_planObjetivos(allTk,tipoOf,invByT,TF);        /* incluye el congelado de las sobreponderadas */
  var nucPct=_O.nucPct, objEur=_O.objEur, congel=_O.congel;
  var y0=Math.max(nowY,ydesde);
  var pin=function(t,y){ var v=((DB.planCompras||{})[t]||{})[y]; return (v!=null&&v!=='')?num(v):null; };
  var pinSum={}; allTk.forEach(function(t){ var s=0; var m=(DB.planCompras||{})[t]||{}; Object.keys(m).forEach(function(y){ var v=num(m[y]); if(+y>=y0&&+y<=ycierre&&v>0)s+=v; }); pinSum[t]=s; });
  var obj={}, pendA={}; allTk.forEach(function(t){ obj[t]=objEur(t); pendA[t]=Math.max(0, obj[t]-(invByT[t]||0)-(pinSum[t]||0)); });
  var sched={}; allTk.forEach(function(t){ sched[t]={}; }); var byYear={};
  for(var y=y0; y<=ycierre; y++){
    var pinnedThisYear=0;
    allTk.forEach(function(t){ var pv=pin(t,y); if(pv!=null&&pv>0){ sched[t][y]=(sched[t][y]||0)+pv; pinnedThisYear+=pv; } });
    var cap=Math.max(0, dispShown(y)-pinnedThisYear);
    var elig=allTk.filter(function(t){ return pendA[t]>0.5 && pin(t,y)==null; });
    var totPend=elig.reduce(function(s,t){return s+pendA[t];},0);
    var usado=pinnedThisYear;
    if(cap>0 && totPend>0.5){
      if(totPend<=cap){ elig.forEach(function(t){ sched[t][y]=(sched[t][y]||0)+pendA[t]; usado+=pendA[t]; pendA[t]=0; }); }
      else { elig.forEach(function(t){ var a=cap*(pendA[t]/totPend); sched[t][y]=(sched[t][y]||0)+a; usado+=a; pendA[t]=pendA[t]-a; }); }
    }
    byYear[y]=usado;
  }
  /* SOBRANTE: en vez de dejar "falta", se reparte TODO el pendiente restante aunque exceda el
     presupuesto (Carlos). Se distribuye proporcional al presupuesto de cada año → los años se pasan
     y su "sin asignar" queda negativo. sinCal se conserva solo como informativo (excedente total). */
  var years=[]; for(var yy=y0; yy<=ycierre; yy++)years.push(yy);
  var totCap=0; years.forEach(function(y){ totCap+=Math.max(0,dispShown(y)); });
  var exceso=0; allTk.forEach(function(t){ var rem=pendA[t]||0; if(rem>0.5){ exceso+=rem;
    if(totCap>0){ years.forEach(function(y){ var add=rem*(Math.max(0,dispShown(y))/totCap); sched[t][y]=(sched[t][y]||0)+add; byYear[y]=(byYear[y]||0)+add; }); }
    else { var ly=years.length?years[years.length-1]:ycierre; sched[t][ly]=(sched[t][ly]||0)+rem; byYear[ly]=(byYear[ly]||0)+rem; }
    pendA[t]=0; } });
  _planAutoCache={sched:sched, byYear:byYear, sinCalendario:0, exceso:exceso, ycierre:ycierre, ydesde:ydesde, nowY:nowY, obj:obj, inv:invByT, allTk:allTk, congel:congel, nucPct:nucPct};
  return _planAutoCache;
}
function renderPlanLote(){
  const el=$('#loteTabla'); if(!el)return;
  const _lotePrevSL=(document.getElementById('loteScrollBox')||{}).scrollLeft||0;
  DB.planLote=DB.planLote||[]; DB.planCompras=DB.planCompras||{}; const pe=DB.planLotePeriodo=DB.planLotePeriodo||{desde:2026,hasta:2034};
  const pos=(typeof invPositions==='function'?invPositions():[]).filter(p=>p.acciones>0.0001);
  const invByT={}; pos.forEach(p=>{const t=(p.ticker||'').toUpperCase(); invByT[t]=(invByT[t]||0)+p.acciones*p.precioCompra;});
  const held=Object.keys(invByT);
  const totalInv=Object.values(invByT).reduce((s,v)=>s+v,0);
  const nm=t=>((DB.valores||{})[t]||{}).nombre || (((DB.analisis||[]).find(a=>(a.ticker||'').toUpperCase()===t)||{}).nombre) || t;
  /* Empresas con plan asignado (importe>0) que ya no están en cartera: mantenerlas
     visibles en Diversificación como elegidas, para que no desaparezcan al vender. */
  DB.planLote=DB.planLote||[];
  Object.keys(DB.planCompras||{}).forEach(t=>{ t=(t||'').toUpperCase(); if(!t||held.includes(t))return; const hasAmt=Object.values(DB.planCompras[t]||{}).some(v=>num(v)>0); if(hasAmt && !DB.planLote.map(x=>(x||'').toUpperCase()).includes(t)) DB.planLote.push(t); });
  /* NO borrar de DB.planLote las que están en cartera: una empresa añadida al plan permanece en la
     lista hasta que la quites con el ✕. Así, si compras y luego borras la compra, no desaparece. */
  DB.planLote=DB.planLote.map(t=>(t||'').toUpperCase()).filter((t,i,arr)=>t&&arr.indexOf(t)===i);
  const chosen=DB.planLote.filter(t=>!held.includes(t)); const total=held.length+chosen.length; const pt=DB.planTipo=DB.planTipo||{};
  /* [25-ago-2026] «Mantener» congela el objetivo en el coste YA invertido: en una empresa que aún no
     está en cartera eso es un objetivo de 0 € y no recibiría un euro del plan. Se deshabilita mientras
     el invertido sea 0 (salvo que ya estuviera marcada así, para no perder el valor guardado). */
  const tipoSel=t=>{ const enCart=(invByT[t]||0)>0.5, esMant=pt[t]==='mantener';
    const optMant=`<option value="mantener"${esMant?' selected':''}${(enCart||esMant)?'':' disabled'}>Mantener${(enCart||esMant)?'':' — solo en cartera'}</option>`;
    return `<select class="anaInp" data-lotetipo="${t}" title="${(enCart||esMant)?'':'«Mantener» solo aplica a empresas ya en cartera: congela su objetivo en el coste invertido.'}"><option value="">— sin clasificar —</option><option value="joya"${pt[t]==='joya'?' selected':''}>Joya 👑</option><option value="nucleo"${pt[t]==='nucleo'?' selected':''}>Núcleo</option>${optMant}</select>`; };
  const anaAll=[...new Set((DB.analisis||[]).map(a=>(a.ticker||'').toUpperCase()).filter(Boolean))];
  const ana=anaAll.filter(t=>!held.includes(t)).sort((a,b)=>nm(a).localeCompare(nm(b)));
  const dl='<datalist id="loteDL">'+ana.filter(t=>!chosen.includes(t)).map(t=>`<option value="${nm(t)} (${t})">`).join('')+'</datalist>';
  const _P=planPresupuesto();                                  /* [A7] fuente única */
  const ydesde=_P.ydesde, yhasta=_P.yhasta; const yrs=[]; for(let y=ydesde;y<=yhasta;y++)yrs.push(y);
  const ycierre=_P.ycierre, nowY=_P.nowY;
  const presBruto=_P.bruto, dispShown=_P.disp;
  /* Capital a repartir = SÓLO lo aún disponible cada año, coherente con dispShown (evita el doble conteo de lo ya invertido). */
  let disponible=0; for(let _yd=Math.max(nowY,ydesde); _yd<=ycierre; _yd++){ disponible+=Math.max(0,dispShown(_yd)); }
  const allTk=[...held,...chosen]; const TF=totalInv+disponible; const JOYA=0.08;
  const tipoOf=t=>pt[t]||'';
  const nJoya=allTk.filter(t=>tipoOf(t)==='joya').length; const nNuc=allTk.filter(t=>tipoOf(t)==='nucleo').length;
  const nMant=allTk.filter(t=>tipoOf(t)==='mantener').length; const nSin=allTk.length-nJoya-nNuc-nMant;
  const _O=_planObjetivos(allTk,tipoOf,invByT,TF);      /* fuente única, con el congelado ya aplicado */
  const nucPct=_O.nucPct, objEur=_O.objEur, congel=_O.congel;
  const objPct=t=>TF?objEur(t)/TF:0;
  /* Exceso de una congelada = lo que tiene invertido por encima de lo que le tocaría. */
  const excesoDe=t=>congel.has(t)?Math.max(0,(invByT[t]||0)-_O.objTeorico(t)):0;
  _objCache={}; allTk.forEach(t=>{ _objCache[t]={real:invByT[t]||0,obj:objEur(t)}; });
  const asignar=t=>objEur(t)-(invByT[t]||0);
  const totAsignarPos=allTk.reduce((s,t)=>s+Math.max(0,asignar(t)),0);
  const aYear=(t,y)=>num(((DB.planCompras||{})[t]||{})[y]||0);
  const sumAsig=t=>yrs.reduce((s,y)=>s+aYear(t,y),0);
  /* Consumo del plan por lo ya comprado (por año más próximo) para cada ticker */
  const remByT={}; allTk.forEach(t=>{ remByT[t]=(typeof _planRem==='function')?_planRem(t):{rem:{},comp:{}}; });
  const remYear=(t,y)=> num((remByT[t]&&remByT[t].rem||{})[y]||0);
  const compYear=(t,y)=> num((remByT[t]&&remByT[t].comp||{})[y]||0);
  /* "Asignado" del año a efectos de presupuesto = lo que QUEDA por comprar (plan − comprado),
     así al ejecutar una compra el año libera cupo y el resto sale con "falta por asignar". */
  const asignYear={}; yrs.forEach(y=>{ asignYear[y]=allTk.reduce((s,t)=>s+remYear(t,y),0); });
  /* AUTO-REPARTO: ahora lo calcula el motor único _planReparto() (prorrata + pines manuales),
     que también alimenta el simulador. La previsualización de abajo lee _planAutoCache. */
  const A=_planReparto();
  /* FASE 3 · tabla derivada del motor: € del reparto por año (schedY), invertido REAL por año
     (execY, desde operaciones), total planificado del año (autoYear) y suma planificada por empresa. */
  const schedY=(t,y)=> num(((A.sched||{})[t]||{})[y]||0);
  const execY=(t,y)=> (typeof planBuyEur==='function')?num(planBuyEur(t,y)):0; /* casilla = compras del plan (Kanban) del año */
  const autoYear=y=> num((A.byYear||{})[y]||0);
  const schedSum=t=> yrs.reduce((s,y)=>s+schedY(t,y),0);
  /* ===================== RENDER (rediseño v2) ===================== */
  const eurK=v=>{ v=Math.round(v); const a=Math.abs(v); return a>=1000?((Math.round(v/100)/10).toLocaleString('es-ES')+'k'):(''+v); };
  const TIPOL={joya:'Joya 👑',nucleo:'Núcleo',mantener:'Mantener','':'sin clasificar'};
  const TIPOB={joya:['#7c3aed','#ede9fe'],nucleo:['#1e40af','#dbeafe'],mantener:['#475569','#e2e8f0'],'':['#94a3b8','#f1f5f9']};
  const kpisHTML='<div class="dv-kpis">'
    +`<div class="k"><div class="l">Invertido total</div><div class="v">${fmt(totalInv)}</div><div class="p">${held.length} en cartera</div></div>`
    +`<div class="k"><div class="l">Disponible a repartir</div><div class="v">${fmt(disponible)}</div><div class="p">${ydesde}–${ycierre}</div></div>`
    +`<div class="k"><div class="l">Capital final total</div><div class="v">${fmt(TF)}</div><div class="p">invertido + disponible</div></div>`
    +`<div class="k hero"><div class="l">Capital a asignar</div><div class="v">${fmt(totAsignarPos)}</div><div class="p">${nNuc?('núcleo '+(nucPct*100).toFixed(1)+'% c/u · '):''}${nJoya} joyas${congel.size?(' · <b style="color:#3730a3">'+congel.size+' congelada'+(congel.size===1?'':'s')+'</b>'):''}</div></div>`
    +'</div>';
  const congelHTML=congel.size?('<div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:9px;padding:8px 11px;font-size:11.5px;color:#3730a3;line-height:1.6;margin:10px 0 0">'
    +'🧊 <b>'+congel.size+' empresa'+(congel.size===1?'':'s')+' congelada'+(congel.size===1?'':'s')+' en su coste</b>: '
    +[...congel].map(t=>t+' (+'+eurK(excesoDe(t))+'€)').join(', ')
    +'. Ya tiene'+(congel.size===1?'':'n')+' más invertido de lo que le'+(congel.size===1?'':'s')+' tocaría, y ese dinero no se puede reasignar sin vender. '
    +'Su cupo se reparte entre las demás y su categoría no se toca: se descongela'+(congel.size===1?'':'n')+' sola'+(congel.size===1?'':'s')+' cuando la cartera crezca.</div>'):'';
  const toolbarHTML=`<div class="toolbar dv-tb" style="margin:12px 0 8px;font-size:13px;align-items:center;flex-wrap:wrap;gap:6px"><span style="font-weight:700;color:#1f3d6b">Ver:</span> <input type="number" step="1" data-loteyr="desde" value="${ydesde}" title="Primer año" style="width:60px;padding:3px 5px;font-size:13px;border:1px solid var(--line);border-radius:6px"> <span style="font-weight:600">a</span> <input type="number" step="1" data-loteyr="hasta" value="${yhasta}" title="Último año visible / proyección" style="width:60px;padding:3px 5px;font-size:13px;border:1px solid var(--line);border-radius:6px"> <span class="muted" style="font-size:11px">visualización</span> <span style="width:1px;height:16px;background:var(--line)"></span> <span style="font-weight:700;color:#b45309">Cierre plan:</span> <input type="number" step="1" data-loteyr="cierre" value="${ycierre}" title="Hasta aquí se reparte el capital disponible (${fmt(disponible)})." style="width:60px;padding:3px 5px;font-size:13px;border:1px solid #fdba74;border-radius:6px;background:#fffbeb"> <span class="muted" style="font-size:11px">reparte hasta aquí</span> <span class="muted" style="font-size:11.5px;margin-left:auto"><b>${total} empresa${total===1?'':'s'}</b> · ${nJoya} joya${nJoya===1?'':'s'} · ${nNuc} núcleo · ${nMant} mantener${nSin?` · <span style="color:#b45309;font-weight:700">${nSin} sin clasificar</span>`:''}</span> <button class="btn sm" onclick="addLoteEmpresa()" title="Añadir empresa">+ Empresa</button></div>`;
  const optInput=(attr,val)=>`<input list="loteDL" class="anaInp" ${attr} value="${val}" placeholder="Escribe o elige…" style="min-width:150px">`;
  const objCells=t=>{ const fa=asignar(t)-schedSum(t); const faC=Math.abs(fa)<0.5?'<span class="pos" style="font-weight:700">✓</span>':(fa>0?('<span style="color:#b45309;font-weight:700" title="No cabe en el plan hasta '+ycierre+'">'+fmt(fa)+'</span>'):('<span class="neg" style="font-weight:700">'+fmt(fa)+'</span>')); return `<td class="num">${(objPct(t)*100).toFixed(1)}%</td><td class="num">${fmt(objEur(t))}</td><td class="num ${asignar(t)>0.5?'pos':(asignar(t)<-0.5?'neg':'')}">${Math.abs(asignar(t))<0.5?'·':((asignar(t)>0?'+':'−')+fmt(Math.abs(asignar(t))))}</td><td class="num">${faC}</td>`; };
  /* Celda por año = COMPRAS REALES de ese año (execBuyEur, suma de operaciones). Si un año no tiene
     compra, casilla vacía editable para fijar un override manual (la prorrata vive en el panel de abajo). */
  const yrCells=t=>yrs.map(y=>{ const inv=execY(t,y), pin=aYear(t,y), isPin=pin>0.5;
    if(inv>0.5){ return `<td class="yc" title="Invertido real en ${y}: ${fmt(inv)} (suma de tus operaciones)"><div class="num" style="font-weight:800;color:#16a34a">${eurK(inv)}€</div><div class="dlbl" style="color:#16a34a">comprado</div></td>`; }
    return `<td class="yc"><input type="number" step="100" class="anaInp asig" data-asig="${t}|${y}" value="${isPin?Math.round(pin):''}" placeholder="" title="${isPin?('Override manual: '+fmt(pin)+' (borra para volver a la prorrata)'):'Vacío = lo reparte la prorrata (ver panel abajo). Escribe para fijar una compra prevista este año.'}"${isPin?' style="font-weight:700;color:#b45309;background:#fffbeb"':''}></td>`; }).join('');
  const yrHead=yrs.map(y=>{ const pb=presBruto(y); const sa=dispShown(y)-autoYear(y); return `<th class="yc" data-loteyear="${y}"><div class="yh">${y}</div><input type="number" data-lotedisp="${y}" value="${Math.round(pb)}" title="Presupuesto bruto de ${y} (editable). Disponible = bruto − compras del plan (Kanban); sin asignar = disponible − reparto (negativo si el reparto excede)." class="dispinp"><div class="dlbl">presupuesto</div><div class="pend ${sa>0.5?'g':(sa<-0.5?'r':'z')}">${sa>0.5?'+':''}${eurK(sa)} €</div><div class="plbl">sin asignar</div></th>`; }).join('');
  const heldSorted=held.slice().sort((a,b)=>invByT[b]-invByT[a]);
  /* ===== RENDER ESCRITORIO v3 — estilo Desglose: grupos plegables por tipo + fila Plan/Real ===== */
  const GORDER=[['joya','👑 Joyas'],['nucleo','⬢ Núcleo'],['mantener','● Mantener'],['','◦ Sin clasificar']];
  const inGroup=g=>allTk.filter(t=>tipoOf(t)===g).sort((a,b)=>(invByT[b]||0)-(invByT[a]||0));
  window._dvGColl=window._dvGColl||{};
  const nCols=6+yrs.length;
  const dHead='<tr><th>Empresa</th><th class="num">Invertido</th><th class="num">% act</th><th class="num">Objetivo</th><th class="num">A asignar</th>'+yrs.map(y=>`<th class="num yc">${y}</th>`).join('')+'<th class="num tot">Total plan</th></tr>';
  const planYCells=t=>yrs.map(y=>{ const pin=aYear(t,y), isPin=pin>0.5, auto=schedY(t,y); return `<td class="yc"><input type="number" step="100" class="anaInp dv2-in" data-asig="${t}|${y}" value="${isPin?Math.round(pin):''}" placeholder="${auto>0.5?eurK(auto):''}" title="${isPin?('Override manual '+fmt(pin)+' — borra para volver a la prorrata'):('Vacío = prorrata automática'+(auto>0.5?(' ('+eurK(auto)+'€)'):''))}"${isPin?' style="font-weight:700;color:#b45309;background:#fffbeb"':''}></td>`; }).join('');
  const realYCells=t=>yrs.map(y=>{ const inv=execY(t,y), auto=schedY(t,y); if(inv>0.5)return `<td class="num dv2-up" title="Comprado en ${y}: ${fmt(inv)}">${eurK(inv)}</td>`; if(auto>0.5)return '<td class="num dv2-b">pdte</td>'; return '<td class="num dv2-z">·</td>'; }).join('');
  let rows='';
  GORDER.forEach(gp=>{ const g=gp[0], label=gp[1]; const list=inGroup(g); if(!list.length)return;
    const gInv=list.reduce((s,t)=>s+(invByT[t]||0),0), gObj=list.reduce((s,t)=>s+objEur(t),0), gAsig=list.reduce((s,t)=>s+Math.max(0,asignar(t)),0);
    const col=!!window._dvGColl[g];
    rows+=`<tr class="dv2-band ${g==='joya'?'joya':''}${col?' collapsed':''}" data-dvg="${g}"><td colspan="${nCols}"><span class="dv2-arw">▶</span> ${label} <span class="bmeta">· invertido ${eurK(gInv)}€ · objetivo ${eurK(gObj)}€ · a asignar ${eurK(gAsig)}€</span></td></tr>`;
    list.forEach(t=>{ const isNew=!held.includes(t); const pctAct=totalInv?((invByT[t]||0)/totalInv*100):0; const asg=asignar(t); const totPlan=schedSum(t); const totComp=yrs.reduce((s,y)=>s+execY(t,y),0); const ds=col?' style="display:none"':'';
      /* «Nueva» decía otra cosa de la que significaba: salía en TODA empresa fuera de cartera,
         llevara un día o un año en el plan. Lo que marca es que aún no se ha comprado. */
      const newTag=isNew?(' <span class="dv2-pill">Sin comprar</span> <button class="dv2-del" data-lotedel="'+t+'" title="Sacar del plan">✕</button>'):'';
      /* Objetivo 0 € sin nada invertido = la fila no recibe capital. Pasa con «— sin clasificar —»,
         que sigue siendo elegible y hace lo mismo que «Mantener» en una empresa sin comprar. */
      /* Congelada: el objetivo pasa a ser su coste porque ya se pasa de lo que le tocaría. No es un
         castigo ni una reclasificación — su categoría no se toca y se descongela sola al crecer TF. */
      const _ex=excesoDe(t);
      const cong=_ex>0.5?` <span class="dv2-pill" style="background:#e0e7ff;color:#3730a3" title="Ya tiene ${fmt(invByT[t]||0)} invertidos y le tocarían ${fmt(_O.objTeorico(t))}: se pasa ${fmt(_ex)}. Su objetivo queda congelado en el coste y ese cupo se reparte entre las demás. Se descongela sola cuando la cartera crezca.">congelada · +${eurK(_ex)}€</span>`:'';
      const cero=(objEur(t)<0.5&&(invByT[t]||0)<0.5)?' <span class="dv2-pill" style="background:#fef3c7;color:#92400e" title="Con objetivo 0 € esta empresa no entra en el reparto: clasifícala como Joya o Núcleo, o sácala del plan.">objetivo 0 €</span>':'';
      const asgCell=`<td class="num ${asg>0.5?'pos':(asg<-0.5?'neg':'')}">${Math.abs(asg)<0.5?'✓':((asg>0?'+':'−')+eurK(Math.abs(asg))+'€')}</td>`;
      rows+=`<tr class="dv2-plan" data-dvg="${g}"${ds}><td class="dv2-name"><b class="dv-tk" data-ficha="${t}">${t}</b>${newTag}${cong}${cero}<div class="dv2-co">${(nm(t)||'').slice(0,24)}</div><div class="dv2-tp">${tipoSel(t)}</div></td><td class="num">${invByT[t]?fmt(invByT[t]):'·'}</td><td class="num">${pctAct?pctAct.toFixed(1)+'%':'·'}</td><td class="num">${fmt(objEur(t))}</td>${asgCell}${planYCells(t)}<td class="num col-tot">${totPlan>0.5?(eurK(totPlan)+'€'):'·'}</td></tr>`;
      rows+=`<tr class="dv2-real" data-dvg="${g}"${ds}><td class="dv2-name dv2-rlbl">Real · comprado</td><td class="num dv2-z">·</td><td class="num dv2-z">·</td><td class="num dv2-z">·</td><td class="num dv2-z">·</td>${realYCells(t)}<td class="num col-tot">${totComp>0.5?(eurK(totComp)+'€'):'·'}</td></tr>`;
    });
  });
  const blank4='<td class="dv2-z">·</td><td class="dv2-z">·</td><td class="dv2-z">·</td><td class="dv2-z">·</td>';
  let sumRows='<tr class="dv2-amar"><td colspan="'+nCols+'">📊 Resumen por año</td></tr>';
  sumRows+='<tr class="dv2-sum"><td>Presupuesto</td>'+blank4+yrs.map(y=>`<td class="yc"><input type="number" data-lotedisp="${y}" value="${Math.round(presBruto(y))}" class="dv2-in dv2-pres" title="Presupuesto bruto de ${y} (editable)"></td>`).join('')+'<td class="dv2-z">·</td></tr>';
  sumRows+='<tr class="dv2-sum"><td>Disponible</td>'+blank4+yrs.map(y=>`<td class="num">${eurK(dispShown(y))}</td>`).join('')+'<td class="dv2-z">·</td></tr>';
  sumRows+='<tr class="dv2-sum"><td>Reparto asignado</td>'+blank4+yrs.map(y=>`<td class="num">${eurK(autoYear(y))}</td>`).join('')+'<td class="dv2-z">·</td></tr>';
  sumRows+='<tr class="dv2-sum"><td>Sin asignar</td>'+blank4+yrs.map(y=>{ const sa=dispShown(y)-autoYear(y); return `<td class="num ${sa>0.5?'up':(sa<-0.5?'dn':'')}">${sa>0?'+':''}${eurK(sa)}</td>`; }).join('')+'<td class="dv2-z">·</td></tr>';
  const deskHTML='<div class="dv-desk"><input type="range" id="loteScroll" min="0" max="1000" value="0" title="Desliza para moverte por los años" class="dv-slider"><div class="dtable" id="loteScrollBox"><table class="dv2-tbl"><thead>'+dHead+'</thead><tbody>'+rows+sumRows+'</tbody></table></div></div>';
  /* Pendiente por año (chips) */
  const pyChip=y=>{ const pb=presBruto(y); const asg=autoYear(y); const sa=dispShown(y)-asg; const cls=sa>0.5?'g':(sa<-0.5?'r':'z'); return `<div class="pychip ${cls}"><div class="yy">${y}</div><div class="pv2">${eurK(pb)} €</div><div class="pl2">presupuesto</div><div class="pmid">reparto ${eurK(asg)} €</div><div class="pv">${sa>0.5?'+':''}${eurK(sa)} €</div><div class="pl">sin asignar</div></div>`; };
  const pyStripHTML='<div class="pystrip-t">Pendiente por asignar cada año</div><div class="dv-pystrip">'+yrs.map(pyChip).join('')+'</div>';
  /* Móvil: selector de empresa + detalle */
  const allOrder=[...heldSorted, ...chosen];
  if(!window._loteCoSel || allOrder.indexOf(window._loteCoSel)<0) window._loteCoSel=allOrder[0]||'';
  const selIdx=Math.max(0, allOrder.indexOf(window._loteCoSel));
  const faltaShort=t=>{ const f=asignar(t)-schedSum(t); return Math.abs(f)<0.5?'✓ repartido':(f>0?'falta '+eurK(f)+'€':'sobra '+eurK(-f)+'€'); };
  const coOptions=allOrder.map((t,i)=>`<option value="${i}"${i===selIdx?' selected':''}>${t} · ${(TIPOL[tipoOf(t)]||'').replace(' 👑','')} · ${held.includes(t)?'Cartera':'Sin comprar'} · ${faltaShort(t)}</option>`).join('');
  const tipoBadge=t=>{ const o=TIPOB[tipoOf(t)]||TIPOB['']; return `<span class="tbadge" style="color:${o[0]};background:${o[1]}">${TIPOL[tipoOf(t)]}</span>`; };
  const faltaTxt=t=>{ const f=asignar(t)-schedSum(t); return Math.abs(f)<0.5?'<span class="ok2">✓ repartido</span>':(f>0?'<span class="fw2">falta '+fmt(f)+'</span>':'<span class="fn2">sobra '+fmt(-f)+'</span>'); };
  const mdetail=(t,i)=>{ const estPill=held.includes(t)?'<span class="pill g">Cartera</span>':'<span class="pill b">Sin comprar</span>';  /* misma etiqueta que la fila de escritorio */
    return `<div class="codet" data-coi="${i}"${i!==selIdx?' style="display:none"':''}>`
      +`<div class="codet-h"><div class="mid"><div class="t1"><b class="dv-tk" data-ficha="${t}" style="cursor:pointer">${t}</b> ${tipoBadge(t)} ${estPill}</div><div class="t2">${(nm(t)||'').slice(0,28)}</div></div><div class="fh">${faltaTxt(t)}<div class="fl">pendiente</div></div></div>`
      +`<div class="drow"><span>Clasificación</span>${tipoSel(t)}</div>`
      +`<div class="mg"><div class="m"><span>Invertido</span><b>${invByT[t]?fmt(invByT[t]):'·'}</b></div><div class="m"><span>% actual</span><b>${(invByT[t]&&totalInv)?(invByT[t]/totalInv*100).toFixed(1)+'%':'·'}</b></div><div class="m"><span>Objetivo (${(objPct(t)*100).toFixed(1)}%)</span><b>${fmt(objEur(t))}</b></div><div class="m"><span>A asignar</span><b class="${asignar(t)>0.5?'pos':''}">${asignar(t)>0.5?'+'+fmt(asignar(t)):'·'}</b></div></div>`
      +`<div class="yrs-t">Reparto de compras por año</div>`
      +`<div class="yrgrid">${yrs.map(y=>{ const inv=execY(t,y), pin=aYear(t,y), isPin=pin>0.5; if(inv>0.5){ return `<label class="yg"><span>${y}</span><div class="num" style="font-weight:800;color:#16a34a">${eurK(inv)}€</div><div class="dlbl" style="color:#16a34a">comprado</div></label>`; } return `<label class="yg"><span>${y}</span><input type="number" step="100" class="anaInp asig" data-asig="${t}|${y}" value="${isPin?Math.round(pin):''}" placeholder=""${isPin?' style="font-weight:700;color:#b45309;background:#fffbeb"':''}></label>`; }).join('')}</div>`
      +`</div>`; };
  const mobHTML='<div class="dv-mob"><div class="cosel-t">Elige empresa</div><select class="cosel" id="loteCoSel">'+coOptions+'</select><div class="codetails">'+allOrder.map(mdetail).join('')+'</div></div>';
  /* ===== Previsualización del reparto automático (fase 1) ===== */
  const autoPreviewHTML=(function(){ const A=_planAutoCache; if(!A) return '';
    let nPins=0; Object.keys(DB.planCompras||{}).forEach(t=>{ Object.keys(DB.planCompras[t]||{}).forEach(y=>{ if(num(DB.planCompras[t][y])>0)nPins++; }); });
    const pinLine=nPins>0
      ? `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:7px 10px;font-size:12px;color:#92400e;margin:8px 0;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span>✋ <b>${nPins}</b> importe${nPins>1?'s':''} fijado${nPins>1?'s':''} a mano (override): esos años/empresas usan tu valor; el resto va a prorrata.</span><button class="btn sm" onclick="planVaciarManual()" title="Borra los importes manuales y deja el reparto 100% automático">🧹 Vaciar y automatizar</button></div>`
      : `<div style="font-size:11.5px;color:#16a34a;margin:6px 0">✓ Reparto 100% automático. Fija un importe en cualquier casilla de la tabla para forzar un año concreto (override).</div>`;
    const yy=Object.keys(A.byYear).map(Number).sort((a,b)=>a-b);
    const chips=yy.map(y=>{ const cap=dispShown(y); const used=A.byYear[y]||0; const pctU=cap>0?Math.round(used/cap*100):0;
      return `<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:7px 9px;min-width:92px;text-align:center"><div style="font-weight:800;color:#0369a1;font-size:13px">${y}</div><div style="font-weight:800;font-size:14px">${eurK(used)} €</div><div style="font-size:9px;color:#64748b">se invertiría</div><div style="font-size:10px;color:#64748b;margin-top:2px">${pctU}% de ${eurK(cap)}€</div></div>`; }).join('');
    const rowsC=allTk.filter(t=>asignar(t)>0.5).sort((a,b)=>asignar(b)-asignar(a)).map(t=>{ const s=A.sched[t]||{};
      const parts=yy.filter(y=>s[y]>0.5).map(y=>`<span style="background:#eef2f7;border-radius:6px;padding:1px 6px;font-size:11px;margin:0 4px 3px 0;display:inline-block;white-space:nowrap">${y}: <b>${eurK(s[y])}€</b></span>`).join('');
      return `<div style="display:flex;gap:10px;align-items:baseline;padding:5px 0;border-top:1px solid #f1f5f9;flex-wrap:wrap"><div style="min-width:130px"><b>${t}</b> <span style="color:#94a3b8;font-size:11px">${(nm(t)||'').slice(0,16)}</span></div><div style="min-width:120px;font-size:11.5px;color:#475569">pendiente <b>${fmt(asignar(t))}</b></div><div style="flex:1">${parts||'<span style="color:#94a3b8">—</span>'}</div></div>`; }).join('');
    const warn=(A.exceso>0.5)?`<div style="background:#fef3c7;border:1px solid #fde68a;color:#92400e;border-radius:8px;padding:8px 10px;font-size:12px;margin:8px 0">ℹ️ El pendiente supera el ahorro previsto hasta ${ycierre} en <b>${fmt(A.exceso)}</b>: se ha repartido igualmente (los años se pasan de presupuesto y su «sin asignar» queda en negativo). Amplía el año de cierre si quieres holgura.</div>`:'';
    const _arOpen=!!window._autoRepOpen;
    return `<div style="margin-top:18px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px;box-shadow:var(--shadow)"><div data-autorep-tgl style="cursor:pointer;font-weight:800;font-size:14px;color:#0369a1;margin-bottom:4px;display:flex;align-items:baseline;gap:6px"><span class="arChev" style="font-size:11px;color:#0369a1;transform:rotate(${_arOpen?90:0}deg);transition:transform .15s">▸</span><span>🤖 Reparto automático</span><span style="font-weight:400;font-size:11px;color:#64748b">— el pendiente (objetivo − invertido) a prorrata por año, con el ahorro previsto de cada año como tope. <b>Alimenta el simulador.</b> ${_arOpen?'Vivo: cada compra recalcula.':'<i>Clic para ver el detalle por empresa.</i>'}</span></div>${pinLine}${warn}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${chips}</div><div class="arDetail" style="display:${_arOpen?'block':'none'}">${rowsC||'<div style="color:#94a3b8">Sin pendiente por repartir.</div>'}</div></div>`;
  })();
  el.innerHTML=kpisHTML+congelHTML+toolbarHTML+dl+pyStripHTML+deskHTML+mobHTML+autoPreviewHTML;
  /* Banda deslizante ↔ scroll horizontal de la tabla */
  (function(){ var sc=document.getElementById('loteScrollBox'); var rng=document.getElementById('loteScroll'); if(!sc||!rng)return;
    var maxSL=function(){ return Math.max(0, sc.scrollWidth - sc.clientWidth); };
    var toSlider=function(){ var m=maxSL(); rng.value=(m>0)?Math.round(sc.scrollLeft/m*1000):0; };
    rng.addEventListener('input',function(){ var m=maxSL(); if(m>0) sc.scrollLeft=m*(num(rng.value)/1000); });
    sc.addEventListener('scroll',toSlider);
    sc.scrollLeft = window._loteSeek ? 0 : _lotePrevSL; window._loteSeek=false;
    setTimeout(toSlider,50);
  })();
  /* Selector de empresa (móvil): muestra el detalle elegido y recuerda la selección */
  if(!el._loteCoBound){ el._loteCoBound=true; el.addEventListener('change',function(e){ var s=e.target.closest('#loteCoSel'); if(!s)return; var i=s.value; var arr=window.__loteOrder||[]; window._loteCoSel=arr[+i]||window._loteCoSel; el.querySelectorAll('.codet').forEach(function(d){ d.style.display=(d.getAttribute('data-coi')===String(i))?'':'none'; }); }); }
  /* Reparto automático colapsable: cerrado se ve sólo hasta los cuadros €/año; el detalle por empresa se despliega al clic */
  if(!el._loteARBound){ el._loteARBound=true; el.addEventListener('click',function(e){ var h=e.target.closest('[data-autorep-tgl]'); if(!h)return; window._autoRepOpen=!window._autoRepOpen; var box=h.parentNode; var det=box.querySelector('.arDetail'); var chev=h.querySelector('.arChev'); if(det)det.style.display=window._autoRepOpen?'block':'none'; if(chev)chev.style.transform='rotate('+(window._autoRepOpen?90:0)+'deg)'; }); }
  /* Grupos de tipo plegables (bandas): clic en la banda oculta/muestra sus filas Plan/Real */
  if(!el._dvBandBound){ el._dvBandBound=true; el.addEventListener('click',function(e){ if(e.target.closest('.dv2-del')||e.target.closest('[data-ficha]'))return; var b=e.target.closest('.dv2-band'); if(!b)return; var g=b.getAttribute('data-dvg'); window._dvGColl=window._dvGColl||{}; window._dvGColl[g]=!window._dvGColl[g]; var coll=window._dvGColl[g]; b.classList.toggle('collapsed',coll); el.querySelectorAll('tr[data-dvg="'+g+'"]').forEach(function(r){ if(r!==b) r.style.display=coll?'none':''; }); }); }
  window.__loteOrder=allOrder;
}

/* Dividendo BRUTO por mes del ciclo en curso (para la gráfica), desde el MOTOR derivado:
   pagos exactos de dividendos.json (acciones a la fecha × bruto/acción). */
function cajaDivMes(){ const out=new Array(12).fill(0); const nowY=new Date().getFullYear(); const shares=calSharesByTicker();
  if(typeof _calEvDiv!=='function') return out;
  Object.keys(shares).forEach(t=>{ if(shares[t]<=0.0001)return;
    _calEvDiv(t,nowY).forEach(e=>{ if(e.tipo!=='pago')return; const m=parseInt((e.fecha||'').slice(5,7),10)-1; if(m>=0&&m<12) out[m]+=num(e.sh)*num(e.imp); });
  });
  return out; }
/* [11-dic-2026 · Carlos: «cambia para que llegue a 12 meses vista»] La previsión de la caja llega SIEMPRE, como mínimo,
   al 31-dic del año que viene (12-24 meses vista). Antes mandaba «Hasta año» tal cual, y la siembra lo deja en el año en
   curso: cada diciembre la previsión se quedaba sin recorrido. Un año posterior puesto a mano se respeta. */
function cajaHastaY(cfg){ const cuY=new Date().getFullYear(); return Math.max(num((cfg||{}).hastaY)||0, cuY+1); }
function cajaMovs(){ const cfg=DB.cajaConfig||{}; const out=[];
  const nowD=new Date(); const cuY=nowD.getFullYear();
  const desdeY=num(cfg.desdeY)||cuY, desdeM=num(cfg.desdeM)||(nowD.getMonth()+1), hastaY=cajaHastaY(cfg);
  const defSAN=(cfg.defSAN!=null&&cfg.defSAN!=='')?num(cfg.defSAN):400, defR4=(cfg.defR4!=null&&cfg.defR4!=='')?num(cfg.defR4):700;
  const dia=String(num(cfg.aportDia)||3).padStart(2,'0');
  for(let y=desdeY;y<=hastaY;y++){ const m0=(y===desdeY?desdeM:1); for(let m=m0;m<=12;m++){ const f=`${y}-${String(m).padStart(2,'0')}-${dia}`;
    if(defSAN){ const _ks='SAN|'+f; const _os=(DB.cajaAporReal||{})[_ks]; const _fs=(DB.cajaAporFecha||{})[_ks]||f; out.push({fecha:_fs,concepto:'Aportación SAN',entra:(_os!=null&&_os!=='')?num(_os):defSAN,sale:0,auto:1,apor:1,aporKey:_ks,real:(_os!=null&&_os!=='')}); }
    if(defR4){ const _kr='R4|'+f; const _or=(DB.cajaAporReal||{})[_kr]; const _fr=(DB.cajaAporFecha||{})[_kr]||f; out.push({fecha:_fr,concepto:'Aportación R4',entra:(_or!=null&&_or!=='')?num(_or):defR4,sale:0,auto:1,apor:1,aporKey:_kr,real:(_or!=null&&_or!=='')}); } } }
  /* DIVIDENDOS desde el MOTOR derivado: cada cobro con su FECHA DE PAGO REAL y su NETO EXACTO
     (acciones a la fecha × bruto/acción × 0,81; futuro = acciones del Plan). Overrides manuales
     por cobro se conservan: importe en DB.cajaDivReal[t|fecha], fecha en DB.cajaDivFecha[t|fecha]. */
  const shares=calSharesByTicker();
  const _rangoIni=`${desdeY}-${String(desdeM).padStart(2,'0')}-01`;
  Object.keys(shares).forEach(t=>{ if(shares[t]<=0.0001)return;
    for(let y=desdeY;y<=hastaY;y++){
      const pagos=(typeof _calEvDiv==='function')?_calEvDiv(t,y).filter(e=>e.tipo==='pago'):[];
      pagos.forEach(e=>{ const f=(e.fecha||'').slice(0,10); if(!f||f<_rangoIni)return;
        const neto=Math.round(num(e.sh)*num(e.imp)*0.81*100)/100; if(!(neto>0))return;
        const _k=t+'|'+f; const _ov=(DB.cajaDivReal||{})[_k]; const _df=(DB.cajaDivFecha||{})[_k]||f;
        out.push({fecha:_df,concepto:'Dividendo '+t,entra:(_ov!=null&&_ov!=='')?num(_ov):neto,sale:0,auto:1,div:1,divKey:_k,real:(_ov!=null&&_ov!=='')});
      });
    }
  });
  (DB.cajaMov||[]).forEach(mv=>out.push({fecha:mv.fecha||'',concepto:mv.concepto||'',entra:num(mv.entra||0),sale:num(mv.sale||0),auto:0,id:mv.id}));
  out.sort((a,b)=> (a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0) || (b.auto-a.auto));
  return out; }

/* ────────────────────────────────────────────────────────────────────────────
   [B7 · 26-jul-2026] PLAN vs CAJA — la conciliación que faltaba.
   Este bloque EXISTÍA («📊 Compras del Plan (referencia) · ¿cubre la caja tu plan?») pero leía
   `DB.planCompras`, la tabla MANUAL de compras fijadas. Desde que Diversificación reparte solo,
   esa tabla está casi vacía, así que el código caía en `if(!_yrs.length){ innerHTML=''; }` y el
   bloque **no se dibujaba**: el único sitio que ya intentaba comparar caja y plan llevaba tiempo
   en blanco sin avisar de que lo estaba.
   Ahora lee las tres cifras vivas y las pone en la misma fila, por año:
     · PRESUPUESTO del Plan   → planPresupuesto().bruto(y): lo que el hogar destina a invertir.
     · COMPRAS previstas      → _planReparto().byYear[y]: lo que Diversificación programa gastar.
     · ENTRA en el bróker     → aportaciones + dividendos + entradas manuales de ese año.
   Decisión de Carlos: la app NO autorrellena las aportaciones ni topa ninguna recomendación —
   él fija las transferencias y decide las extraordinarias. Esto solo se lo enseña.
   ──────────────────────────────────────────────────────────────────────────── */
function cajaVsPlan(movs, cfg){
  cfg=cfg||DB.cajaConfig||{};
  movs=movs||((typeof cajaMovs==='function')?cajaMovs():[]);
  var P=null, R=null;
  try{ P=(typeof planPresupuesto==='function')?planPresupuesto():null; }catch(e){}
  try{ R=(typeof _planReparto==='function')?_planReparto():null; }catch(e){}
  if(!P) return null;
  var nowD=new Date(), cuY=nowD.getFullYear();
  var cajaHasta=cajaHastaY(cfg);                       /* la caja solo proyecta hasta aquí */
  var y0=Math.max(P.nowY,P.ydesde), y1=P.ycierre;
  if(y1<y0) return null;
  /* entradas del bróker por año, desglosadas */
  var ent={};
  movs.forEach(function(mv){ var y=parseInt((mv.fecha||'').slice(0,4),10); if(!(y>=y0&&y<=y1))return;
    ent[y]=ent[y]||{apor:0,div:0,otras:0,total:0};
    var e=num(mv.entra); if(!(e>0))return;
    if(mv.apor) ent[y].apor+=e; else if(mv.div) ent[y].div+=e; else ent[y].otras+=e;
    ent[y].total+=e;
  });
  var saldoHasta=function(ye){ var q=num(cfg.saldoIni||0); movs.forEach(function(mv){ if((mv.fecha||'')<=ye) q+=num(mv.entra)-num(mv.sale); }); return q; };
  var byYear=(R&&R.byYear)||{};
  var rows=[], acum=0, sumPres=0, sumEnt=0, sumComp=0;
  for(var y=y0;y<=y1;y++){
    var pres=num(P.bruto(y));
    var comp=num(byYear[y]);
    var E=ent[y]||{apor:0,div:0,otras:0,total:0};
    var fuera=(y>cajaHasta);                                    /* la caja no llega a este año */
    var falta=pres-E.total;                                     /* lo que habría que aportar de más */
    var cob=(pres>0)?(E.total/pres):null;                       /* cobertura del presupuesto */
    acum+=comp;
    rows.push({anio:y, pres:pres, comp:comp, ent:E, fuera:fuera, falta:falta, cob:cob,
      cajaFin:fuera?null:saldoHasta(y+'-12-31'), tras:fuera?null:(saldoHasta(y+'-12-31')-acum),
      parcial:(y===cuY)});
    if(!fuera){ sumPres+=pres; sumEnt+=E.total; sumComp+=comp; }
  }
  return {rows:rows, y0:y0, y1:y1, cajaHasta:cajaHasta, cuY:cuY, sumPres:sumPres, sumEnt:sumEnt, sumComp:sumComp,
          sinReparto:!R};
}
function cajaVsPlanHTML(movs,cfg){
  var D=cajaVsPlan(movs,cfg); if(!D||!D.rows.length) return '';
  var _p=function(v){ return (typeof fmt==='function')?fmt(v):String(Math.round(v)); };
  /* semáforo de cobertura: verde ≥85 %, ámbar 60-85 %, rojo <60 %; azul si te pasas >115 % */
  var sem=function(r){ if(!(r.pres>0)) return {cls:'', ic:'', txt:'—'};
    var c=r.cob; if(c==null) return {cls:'',ic:'',txt:'—'};
    if(c>1.15) return {cls:'mt-pos', ic:'🔵', txt:Math.round(c*100)+'%'};
    if(c>=0.85) return {cls:'mt-pos', ic:'🟢', txt:Math.round(c*100)+'%'};
    if(c>=0.60) return {cls:'', ic:'🟡', txt:Math.round(c*100)+'%'};
    return {cls:'mt-neg', ic:'🔴', txt:Math.round(c*100)+'%'};
  };
  var det=function(E){ return 'Aportaciones '+_p(E.apor)+' · dividendos '+_p(E.div)+(E.otras?(' · otras entradas '+_p(E.otras)):''); };
  var rows=D.rows.map(function(r){
    var s=sem(r);
    var entTd=r.fuera?'<td class="muted">—</td>':('<td title="'+det(r.ent)+'">'+_p(r.ent.total)+'</td>');
    var falTd=r.fuera?'<td class="muted">—</td>':('<td class="'+(r.falta>0?'mt-neg':'mt-pos')+'" style="font-weight:700">'+(r.falta>0?('+'+_p(r.falta)):_p(-r.falta))+'</td>');
    return '<tr><td class="l">'+r.anio+(r.parcial?' <span class="cprev">en curso</span>':'')+'</td>'
      +'<td>'+_p(r.pres)+'</td><td>'+_p(r.comp)+'</td>'+entTd
      +'<td class="'+s.cls+'" style="font-weight:700">'+s.ic+' '+s.txt+'</td>'+falTd
      +(r.fuera?'<td class="muted">—</td>':('<td>'+_p(r.cajaFin)+'</td>'))+'</tr>';
  }).join('');
  var mcards=D.rows.map(function(r){ var s=sem(r);
    return '<div class="cmcard"><div class="cm-top"><span class="cm-sp"></span><div class="cm-main"><div class="cm-c">'+r.anio+(r.parcial?' · en curso':'')+'</div><div class="cm-f">presupuesto '+_p(r.pres)+' · compras '+_p(r.comp)+'</div></div><div class="cm-amt">'+(r.fuera?'—':_p(r.ent.total))+'<span>entra</span></div></div>'
      +'<div class="cm-bot"><span class="cm-s">'+s.ic+' cobertura <b>'+s.txt+'</b>'+(r.fuera?'':(' · '+(r.falta>0?('faltan <b class="neg">'+_p(r.falta)+'</b>'):('sobran <b class="pos">'+_p(-r.falta)+'</b>'))))+'</span></div></div>';
  }).join('');
  var cur=D.rows[0];
  var res='';
  if(cur && cur.pres>0){
    var s0=sem(cur);
    res='<div class="cvp-res '+(cur.falta>0?'warn':'ok')+'">'+s0.ic+' <b>'+cur.anio+'</b>: el Plan presupuesta <b>'+_p(cur.pres)+'</b> y al bróker entran <b>'+_p(cur.ent.total)+'</b> '
      +'<span class="muted">('+det(cur.ent).toLowerCase()+')</span>. '
      +(cur.falta>0 ? ('Faltan <b>'+_p(cur.falta)+'</b> por aportar este año para cubrir el presupuesto.')
                    : ('Al bróker entra <b>'+_p(-cur.falta)+'</b> más de lo presupuestado.'))+'</div>';
  }
  var aviso=(D.cajaHasta<D.y1)?('<div class="sub2" style="margin-top:8px">La caja solo proyecta hasta <b>'+D.cajaHasta+'</b> y el plan llega a <b>'+D.y1+'</b>: los años posteriores salen sin datos de caja. Amplía «Hasta año» en ⚙️ Configuración si los quieres ver.</div>'):'';
  var nota='<div class="sub2">Las tres cifras del mismo dinero, por año. <b>Presupuesto</b> = lo que el hogar destina a invertir según la Proyección. <b>Compras</b> = lo que Diversificación programa gastar. <b>Entra</b> = aportaciones + dividendos + entradas manuales que llegan a la cuenta del bróker. <b>Cobertura</b> = entra ÷ presupuesto: si va corta, la diferencia es lo que tendrías que aportar de forma extraordinaria. <span class="muted">Los dividendos entran al 81 % (retención); el resto vuelve luego en la declaración, al efectivo del hogar, no al bróker.</span></div>';
  return '<div class="pos-blk'+(window._cajaBlk&&window._cajaBlk.plan?' open':'')+'" data-cajablk="plan">'
    +'<div class="pos-blk-h"><span class="arw">▶</span><span class="bt">📊 Plan vs Caja</span><span class="bsum">¿entra en el bróker lo que el plan presupuesta?</span></div>'
    +'<div class="pos-blk-b"><div class="blk-pad">'+nota+res
    +'<div class="pos-desk"><div class="mt-wrap"><table class="mt-tbl"><thead><tr><th class="l">Año</th><th>Presupuesto Plan</th><th>Compras previstas</th><th>Entra en el bróker</th><th>Cobertura</th><th>Falta aportar</th><th>Caja fin de año</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>'
    +'<div class="pos-mob">'+mcards+'</div>'+aviso+'</div></div></div>';
}
function renderCaja(){
  const el=$('#cajaTabla'); if(!el)return; const cfg=DB.cajaConfig=DB.cajaConfig||{};
  /* Los dividendos de la caja salen del motor derivado (dividendos.json). Si aún no está
     cargado, lo cargamos y re-pintamos la caja cuando esté listo. */
  if(typeof _evoCargar==='function' && typeof _evoData!=='undefined' && !_evoData){ try{ _evoCargar().then(function(){ if(typeof renderCaja==='function') renderCaja(); }); }catch(e){} }
  const nowD=new Date(); const cuY=nowD.getFullYear();
  window._cajaBlk=window._cajaBlk||{cfg:false,plan:false};
  const cf=$('#cajaCfg'); if(cf){ const fld=(lb,ds,val,w,type)=>`<div class="cff"><span>${lb}</span><input type="${type||'number'}" style="width:${w||80}px;text-align:${type==='date'?'left':'right'}" data-cajacfg="${ds}" value="${val}"></div>`;
    const cfgFields=fld('Saldo inicial €','saldoIni',(cfg.saldoIni!=null?cfg.saldoIni:''),90)
      +fld('Fecha inicial','fechaIni',(cfg.fechaIni||''),140,'date')
      +fld('Desde año','desdeY',(num(cfg.desdeY)||cuY),70)
      +fld('Desde mes','desdeM',(num(cfg.desdeM)||(nowD.getMonth()+1)),60)
      +fld('Hasta año','hastaY',cajaHastaY(cfg),70)
      +fld('Aport. SAN/mes','defSAN',((cfg.defSAN!=null&&cfg.defSAN!=='')?cfg.defSAN:400),90)
      +fld('Aport. R4/mes','defR4',((cfg.defR4!=null&&cfg.defR4!=='')?cfg.defR4:700),90)
      +fld('Día aport.','aportDia',(num(cfg.aportDia)||3),55);
    cf.innerHTML=`<div class="pos-blk${window._cajaBlk.cfg?' open':''}" data-cajablk="cfg"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">⚙️ Configuración y aportaciones</span><span class="bsum">saldo inicial, periodo y aportaciones automáticas</span></div><div class="pos-blk-b"><div class="blk-pad"><div class="sub2">Las aportaciones SAN/R4 (por transferencia) y los dividendos previstos se generan solos en su fecha; corrige aquí los importes y el periodo.</div><div class="cfgrid">${cfgFields}</div></div></div></div>`; }
  const movs=cajaMovs(); let saldo=num(cfg.saldoIni||0); const fIni=cfg.fechaIni||''; let body='',mbody=''; let totIn=0,totOut=0,minS=Infinity,minF='';
  const hechoMap=DB.cajaHecho=DB.cajaHecho||{};
  const cbTd=k=>`<td style="text-align:center"><input type="checkbox" data-cajahecho="${k}" ${hechoMap[k]?'checked':''} title="Marca cuando el movimiento ya se ha ejecutado"></td>`;
  const trOpen=(k,defbg)=>`<tr data-defbg="${defbg||''}" style="background:${hechoMap[k]?'#f0fdf4':(defbg||'transparent')}">`;
  const e2=v=>(v?(+v).toFixed(2):'');
  if(cfg.saldoIni!=null&&cfg.saldoIni!==''){ body+=`<tr style="font-weight:600;background:#eef2f7"><td></td><td>${fIni||'—'}</td><td>Situación inicial</td><td class="num"></td><td class="num"></td><td class="num">${fmt(saldo)}</td><td></td></tr>`;
    mbody+=`<div class="cmcard ini"><div class="cm-top"><span class="cm-sp"></span><div class="cm-main"><div class="cm-c">Situación inicial</div><div class="cm-f">${fIni||'inicio'}</div></div><div class="cm-amt"></div></div><div class="cm-bot"><span class="cm-s">saldo <b>${fmt(saldo)}</b></span></div></div>`;
    minS=saldo; minF=fIni; }
  movs.forEach(mv=>{ saldo+=mv.entra-mv.sale; totIn+=mv.entra; totOut+=mv.sale; if(saldo<minS){minS=saldo;minF=mv.fecha;}
    const sCell=`<td class="num" style="font-weight:600;${saldo<0?'color:#dc2626':''}">${fmt(saldo)}</td>`;
    const sBot=`<div class="cm-bot"><span class="cm-s">saldo <b style="${saldo<0?'color:#dc2626':''}">${fmt(saldo)}</b></span>`;
    if(mv.div||mv.apor){ const attr=mv.div?'data-cajadiv':'data-cajaapor'; const datAttr=mv.div?'data-cajadivdate':'data-cajaapordate'; const key=mv.div?mv.divKey:mv.aporKey; const done=!!hechoMap[key]; const tag=(mv.div&&!mv.real)?' <span class="cprev">prev</span>':''; const ec=`<td class="num" style="background:#dcfce7"><input type="number" class="anaInp" style="width:66px;text-align:right;background:transparent;color:#166534;font-weight:700" ${attr}="${key}" value="${e2(mv.entra)}" title="Edita para poner el importe real">${mv.real?' <span style="color:#166534;font-weight:700">✓</span>':''}</td>`;
      body+=`${trOpen(key,'')}${cbTd(key)}<td><input type="date" class="anaInp" style="width:124px" ${datAttr}="${key}" value="${mv.fecha}"></td><td>${mv.concepto}${tag}</td>${ec}<td class="num"></td>${sCell}<td></td></tr>`;
      mbody+=`<div class="cmcard${done?' done':''}"><div class="cm-top"><input type="checkbox" data-cajahecho="${key}" ${done?'checked':''}><div class="cm-main"><div class="cm-c">${mv.concepto}${tag}</div><div class="cm-f"><input type="date" class="cm-din" ${datAttr}="${key}" value="${mv.fecha}"></div></div><div class="cm-amt pos"><input type="number" class="cm-ain pos" ${attr}="${key}" value="${e2(mv.entra)}"><span>€${mv.real?' ✓':''}</span></div></div>${sBot}</div></div>`; }
    else if(mv.auto){ const ec=mv.entra?`<td class="num" style="background:#dcfce7;color:#166534;font-weight:600">${fmt(mv.entra)}</td>`:'<td class="num"></td>'; const oc=mv.sale?`<td class="num" style="background:#fee2e2;color:#991b1b;font-weight:600">${fmt(mv.sale)}</td>`:'<td class="num"></td>';
      const _ak='A|'+mv.fecha+'|'+mv.concepto; const done=!!hechoMap[_ak]; body+=`${trOpen(_ak,'')}${cbTd(_ak)}<td>${mv.fecha}</td><td>${mv.concepto}</td>${ec}${oc}${sCell}<td></td></tr>`;
      const amt=mv.entra?`<span class="pos">+${e2(mv.entra)} €</span>`:(mv.sale?`<span class="neg">−${e2(mv.sale)} €</span>`:'');
      mbody+=`<div class="cmcard${done?' done':''}"><div class="cm-top"><input type="checkbox" data-cajahecho="${_ak}" ${done?'checked':''}><div class="cm-main"><div class="cm-c">${mv.concepto}</div><div class="cm-f">${mv.fecha}</div></div><div class="cm-amt">${amt}</div></div>${sBot}</div></div>`; }
    else { const eBg=mv.entra?'background:#dcfce7;':''; const sBg=mv.sale?'background:#fee2e2;':''; const done=!!hechoMap[mv.id]; const cesc=(mv.concepto||'').replace(/"/g,'&quot;');
      body+=`${trOpen(mv.id,'#fffef0')}${cbTd(mv.id)}<td><input type="date" class="anaInp" style="width:124px" data-cajamv="${mv.id}|fecha" value="${mv.fecha}"></td><td><input class="anaInp" style="width:160px" data-cajamv="${mv.id}|concepto" value="${cesc}"></td><td class="num" style="${eBg}"><input type="number" class="anaInp" style="width:70px;text-align:right;background:transparent;color:#166534;font-weight:600" data-cajamv="${mv.id}|entra" value="${e2(mv.entra)}"></td><td class="num" style="${sBg}"><input type="number" class="anaInp" style="width:70px;text-align:right;background:transparent;color:#991b1b;font-weight:600" data-cajamv="${mv.id}|sale" value="${e2(mv.sale)}"></td>${sCell}<td><button class="btn ghost sm" data-cajadel="${mv.id}" title="Eliminar">✕</button></td></tr>`;
      mbody+=`<div class="cmcard manual${done?' done':''}"><div class="cm-top"><input type="checkbox" data-cajahecho="${mv.id}" ${done?'checked':''}><div class="cm-main"><input class="cm-cin" data-cajamv="${mv.id}|concepto" value="${cesc}" placeholder="concepto"><div class="cm-f"><input type="date" class="cm-din" data-cajamv="${mv.id}|fecha" value="${mv.fecha}"></div></div><button class="btn ghost sm cm-del" data-cajadel="${mv.id}">✕</button></div><div class="cm-manrow"><label class="cm-ml pos">+ Entra <input type="number" class="cm-ain pos" data-cajamv="${mv.id}|entra" value="${e2(mv.entra)}"></label><label class="cm-ml neg">− Sale <input type="number" class="cm-ain neg" data-cajamv="${mv.id}|sale" value="${e2(mv.sale)}"></label></div>${sBot}</div></div>`; }
  });
  const head='<tr><th title="Ejecutado">✓</th><th>Fecha</th><th>Concepto</th><th class="num">Entra</th><th class="num">Sale</th><th class="num">Saldo</th><th></th></tr>';
  const empty=`<tr><td colspan="7" class="empty">Sin movimientos. Pon el saldo inicial y el periodo, o pulsa «+ Movimiento».</td></tr>`;
  el.innerHTML=`<div class="caja-toolbar"><button class="btn sm" id="cajaAddBtn">+ Movimiento</button><span class="muted" style="font-size:11.5px">Verde = entra · rojo = sale · «prev» = dividendo previsto (edítalo con el importe real) · ✓ = ejecutado</span></div>`
    +`<div class="pos-desk"><div class="ptable"><table><thead>${head}</thead><tbody>${body||empty}</tbody></table></div></div>`
    +`<div class="pos-mob">${mbody||'<div class="muted" style="font-size:12.5px;padding:8px">Sin movimientos.</div>'}</div>`;
  $('#cajaKpis').innerHTML='<div class="pos-kpis">'
    +`<div class="k hero"><div class="l">Saldo final</div><div class="v">${fmt(saldo)}</div><div class="p">proyectado al final del periodo</div></div>`
    +`<div class="k"><div class="l">Entradas</div><div class="v pos">${fmt(totIn)}</div><div class="p">dividendos + aportaciones</div></div>`
    +`<div class="k"><div class="l">Salidas</div><div class="v neg">${fmt(totOut)}</div><div class="p">compras + custodia</div></div>`
    +`<div class="k"><div class="l">Saldo mínimo</div><div class="v" style="${isFinite(minS)&&minS<0?'color:#dc2626':''}">${isFinite(minS)?fmt(minS):'—'}</div><div class="p">${(isFinite(minS)&&minF)?('punto más bajo · '+minF):'punto más bajo del periodo'}</div></div>`
    +'</div>';
  const _pre=$('#cajaPlanRef');
  if(_pre) _pre.innerHTML=cajaVsPlanHTML(movs,cfg);
  const b=$('#cajaAddBtn'); if(b)b.onclick=()=>{ const f=$('#cajaForm'); if(!f)return; const show=f.style.display==='none'; f.style.display=show?'grid':'none'; if(show){ const d=$('#cajaFecha'); if(d&&!d.value)d.value=new Date()._isoL(); cajaTipo=''; const sg=$('#cajaTipoSeg'); if(sg)[...sg.children].forEach(x=>x.classList.remove('on')); } };
}
/* [26-ago-2026] Retirada `addCajaMov()`: tres prompt() encadenados, sin llamador. La Caja bróker usa
   el formulario real #cajaForm / #cajaAddBtn. */
/* Informe "publicado sin revisar" del trimestre `key` (AAAA-Qn) según la CADENCIA de los
   -trim.json (DB.cadencia): true solo si ese trimestre es el PRÓXIMO informe esperado y su
   fecha ya venció. (Reemplazó al antiguo qPassed del calendario manual, ya eliminado.) */
function _qPub(t,key){ t=(t||'').toUpperCase();
  /* Cálculo FRESCO desde el -trim.json cargado (evita una DB.cadencia obsoleta cacheada: tras
     registrar un trimestre, el siguiente NO debe salir como "publicado sin revisar" hasta que de
     verdad venza su fecha). Si el -trim.json no está cargado, cae a la cadencia guardada. */
  if(typeof _cadenciaDe==='function' && typeof _cadTrim!=='undefined' && _cadTrim && _cadTrim[t]){
    const cc=_cadenciaDe(t); if(!cc||!cc.next) return false;
    const hoy=new Date(); hoy.setHours(0,0,0,0);
    let nk=''; try{ if(typeof _trimCanon==='function' && cc.ultimo){ const uc=_trimCanon(cc.ultimo.periodo); const mm=/^(\d{4})-Q([1-4])$/.exec(uc); if(mm){ let yy=+mm[1], qq=+mm[2]+1; if(qq>4){qq=1;yy++;} nk=yy+'-Q'+qq; } } }catch(e){}
    return nk===key && cc.next.date<=hoy;
  }
  const c=(DB.cadencia||{})[t]||{}; return c.nextKey===key && !!c.tocaMonitor; }
function mesesDesde(fechaStr){ if(!fechaStr)return null; const d=new Date(fechaStr+'T00:00:00'); if(isNaN(d.getTime()))return null; const now=new Date(); return (now.getFullYear()-d.getFullYear())*12+(now.getMonth()-d.getMonth()); }
function renderMonitor(){
  DB.todos=DB.todos||[]; DB.monitor=DB.monitor||{};
  const hoy=new Date()._isoL();
  /* [27-ago-2026] El campo «Empresa (opcional)» de una tarea era texto libre: se guardaba tal cual y
     luego se pintaba como data-ficha, así que un ticker mal escrito abría una ficha vacía. Se llena
     aquí la lista de sugerencias con el universo, en el mismo formato «Nombre (TICKER)» que ya usa
     Diversificación, para que _loteTk() pueda resolverla en el submit. */
  const _tdl=$('#todoTickerDL');
  if(_tdl){
    const _nm=t=>(((DB.valores||{})[t]||{}).nombre)||(((DB.analisis||[]).find(a=>(a.ticker||'').toUpperCase()===t)||{}).nombre)||t;
    const _uni=[...new Set((DB.analisis||[]).map(a=>(a.ticker||'').toUpperCase()).filter(Boolean))].sort((a,b)=>_nm(a).localeCompare(_nm(b)));
    _tdl.innerHTML=_uni.map(t=>`<option value="${_nm(t)} (${t})">`).join('');
  }
  /* Y el chip de empresa solo se pinta como enlace a la ficha si el ticker EXISTE; si no, sale como
     texto tachado con el motivo, para que las tareas ya guardadas con un ticker malo se vean. */
  const _tkOk=t=>{ t=(t||'').toUpperCase(); if(!t)return false;
    if((DB.analisis||[]).some(a=>(a.ticker||'').toUpperCase()===t))return true;
    const _v=(DB.valores||{})[t]; return !!(_v&&_v.nombre);   /* mismo criterio que el submit */ };
  const _tkChip=t=>{ if(!t)return ''; return _tkOk(t)
    ? `<button class="btn ghost sm" data-ficha="${t}">${t}</button>`
    : `<span title="«${t}» no está en tu universo: no hay ficha que abrir. Edita la tarea para corregirlo." style="font-size:11px;color:#b45309;background:#fef3c7;border-radius:20px;padding:1px 6px;font-weight:700">${t} ⚠</span>`; };
  const todos=DB.todos.slice().sort((a,b)=>(a.hecho?1:0)-(b.hecho?1:0)||((a.fecha||'9999').localeCompare(b.fecha||'9999')));
  const tareasPend=todos.filter(x=>!x.hecho).length;
  const te=$('#todoTabla');
  if(te){
    if(!todos.length){ te.innerHTML='<div class="empty">Sin tareas. Añade una arriba.</div>'; }
    else{
      const rows=todos.map(x=>{ const venc=x.fecha&&!x.hecho&&x.fecha<hoy; return `<tr class="${x.hecho?'mt-done':''}" style="${venc?'background:#fee2e2':''}"><td class="ctr"><input type="checkbox" data-todone="${x.id}" ${x.hecho?'checked':''}></td><td class="l" style="white-space:nowrap">${x.fecha?ddmmyyyy(x.fecha):'—'}</td><td class="l"><b>${(x.desc||'').replace(/</g,'&lt;')}</b></td><td class="l muted">${(x.razon||'').replace(/</g,'&lt;')}</td><td class="l">${_tkChip(x.ticker)}</td><td class="ctr"><button class="btn ghost sm" data-tododel="${x.id}" title="Eliminar">✕</button></td></tr>`; }).join('');
      const desk=`<div class="pos-desk"><div class="ptable"><table><thead><tr><th class="ctr">✓</th><th class="l">Fecha</th><th class="l">Descripción</th><th class="l">Razonamiento</th><th class="l">Empresa</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
      const mob=todos.map(x=>{ const venc=x.fecha&&!x.hecho&&x.fecha<hoy; return `<div class="mt-tcard ${x.hecho?'done':(venc?'venc':'')}"><div class="mt-th"><input type="checkbox" data-todone="${x.id}" ${x.hecho?'checked':''}><div class="mt-tmain"><div class="mt-td">${(x.desc||'').replace(/</g,'&lt;')}</div><div class="mt-tf">${x.fecha?ddmmyyyy(x.fecha):'sin fecha'}${x.ticker?(' · '+_tkChip(x.ticker)):''}</div></div><button class="btn ghost sm" data-tododel="${x.id}">✕</button></div>${x.razon?('<div class="mt-tr">'+(x.razon||'').replace(/</g,'&lt;')+'</div>'):''}</div>`; }).join('');
      te.innerHTML=desk+`<div class="pos-mob">${mob}</div>`;
    }
  }
  const el=$('#monTabla'); if(!el)return;
  const yr=new Date().getFullYear();
  const held=heldTickerSet();
  const plan=new Set((DB.planLote||[]).map(x=>(x||'').toUpperCase()));
  const closed=closedTickerSet();
  const _sigueCotiz=t=>{ const pf=((DB.valores||{})[t]||{}).precioFecha; if(!pf)return true; return (Date.now()-Date.parse(pf)) < 60*86400000; };
  /* Lista alineada con el Kanban: solo Análisis + Planteamiento + Seguimiento
     (excluye Selección=Universo/Vigilada y Cerradas). */
  let tickers;
  if(typeof _emAllTickers==='function' && typeof columnaDe==='function'){
    const _MONCOLS={ana:1,plan:1,seg:1};
    tickers=_emAllTickers().filter(t=>_MONCOLS[columnaDe(t)]);
  } else {
    tickers=[...new Set([...held,...plan])].filter(Boolean);
    closed.forEach(t=>{ if(t&&!held.has(t)&&!plan.has(t)&&_sigueCotiz(t)) tickers.push(t); });
    tickers=[...new Set(tickers)];
  }
  const kp=$('#monKpis');
  if(!tickers.length){ el.innerHTML='<div class="empty">Sin empresas en Análisis, Planteamiento o Seguimiento (revisa el Kanban).</div>'; if(kp)kp.innerHTML=''; return; }
  /* Asegura que los -trim.json estén cargados para que _qPub calcule la cadencia FRESCA
     (evita el falso "publicado sin revisar" del trimestre siguiente al recién registrado). */
  if(typeof _cadCargar==='function' && typeof _cadTrim!=='undefined' && _cadTrim){
    const _faltaCad=tickers.filter(t=>_cadTrim[t]===undefined);
    if(_faltaCad.length){ try{ _cadCargar(tickers).then(function(){ if(typeof renderMonitor==='function')renderMonitor(); }); }catch(e){} }
  }
  const _colOrder={seg:0,plan:1,ana:2};
  const _grp=t=> (typeof columnaDe==='function' ? (_colOrder[columnaDe(t)]!=null?_colOrder[columnaDe(t)]:3) : (held.has(t)?0:(plan.has(t)?1:2)));
  tickers.sort((a,b)=>_grp(a)-_grp(b)||a.localeCompare(b));
  const nm=t=>((DB.valores||{})[t]||{}).nombre||t;
  let pendInf=0, dosRe=0, qPend=0;
  const deskRows=[], mobCards=[];
  /* [01-oct-2026 · MCM S1-2026] La casilla trimestral sólo se marcaba al ABRIR LA FICHA
     (cargarTrimestral escribe DB.monitor[t].rev). Una revisión publicada en el -trim.json sin
     abrir la ficha salía como «!» pendiente aunque estuviera hecha. Aquí se mira también el
     -trim.json que el propio Monitor ya descarga (_cadTrim) y, si trae el periodo, se guarda en
     DB.monitor[t].rev igual que hace la ficha. El clic manual sigue mandando para lo demás. */
  const _trimTrae=(t,key)=>{ try{ const d=(typeof _cadTrim!=='undefined'&&_cadTrim)?_cadTrim[t]:null;
      if(!d||!d.revisiones||typeof _trimCanon!=='function')return false;
      return d.revisiones.some(r=>r&&_trimCanon(r.periodo)===key); }catch(e){ return false; } };
  let _monChg=false;
  tickers.forEach(t=>{ const m=DB.monitor[t]||{}; const inf=!!m.informe; if(!inf)pendInf++;
    const rolInp=`<input class="anaInp mt-rol" data-mon="${t}|rol" value="${(m.rol||'').replace(/"/g,'&quot;')}">`;
    const infCell=`<button class="btn ghost sm" data-moninf="${t}">${inf?'<span class="pos">✓ Sí</span>':'<span class="muted">Pendiente</span>'}</button>${(inf&&m.informeFecha)?`<div class="muted" style="font-size:9px">${m.informeFecha}</div>`:''}`;
    const _an=(DB.analisis||[]).find(a=>(a.ticker||'').toUpperCase()===t)||{}; const _df=_an.dossierFecha; let _m=(typeof mesesDesde==='function')?mesesDesde(_df):null; if(_m!=null&&_m<0)_m=0;
    const dosOver=(_m!=null&&_m>12); if(dosOver)dosRe++;
    let dosCell; if(!_df){ dosCell='<td class="ctr muted" style="font-size:10px">sin dossier</td>'; } else if(dosOver){ dosCell=`<td class="ctr" style="background:#fee2e2" title="Dossier de ${_df}"><span style="color:#dc2626;font-weight:700">⚠️ ${_m} m</span><div class="muted" style="font-size:9px">reanalizar</div></td>`; } else { dosCell=`<td class="ctr" title="Dossier de ${_df}"><span class="pos">${_m==null?'?':_m+' m'}</span><div class="muted" style="font-size:9px">${_df}</div></td>`; }
    let q, qm=[];
    if(inf){ q=['Q1','Q2','Q3','Q4'].map(qc=>{ const key=yr+'-'+qc; let done=(typeof _revHecha==='function')?_revHecha(m.rev,key):!!(m.rev&&m.rev[key]); if(!done&&_trimTrae(t,key)){ done=true; DB.monitor[t]=DB.monitor[t]||{}; DB.monitor[t].rev=DB.monitor[t].rev||{}; DB.monitor[t].rev[key]=true; _monChg=true; } const passed=_qPub(t,key); if(passed&&!done)qPend++; const bg=(passed&&!done)?'background:#fee2e2;':''; const mark=done?'<span class="pos">✓</span>':(passed?'<span style="color:#dc2626;font-weight:700">!</span>':'<span class="mt-dot">·</span>'); qm.push({qc,key,done,passed}); return `<td class="ctr" data-monrev="${t}|${key}" style="cursor:pointer;${bg}" title="${passed?'Informe publicado, pendiente de revisar':(done?'Revisado':'Aún no publicado')}">${mark}</td>`; }).join(''); }
    else { q='<td colspan="4" class="ctr muted" style="font-size:11px">Falta informe</td>'; }
    const _bg=(typeof statusRowBg==='function')?statusRowBg(t,held):'';
    deskRows.push(`<tr${_bg?` style="background:${_bg}"`:''}><td class="l" style="white-space:nowrap"><b class="mt-tk" data-ficha="${t}">${t}</b> <span class="nm">${nm(t)}</span>${(closed.has(t)&&!held.has(t)&&!plan.has(t))?' <span class="muted" style="font-size:9px">· cerrada</span>':''}</td><td class="l">${rolInp}</td><td class="ctr">${infCell}</td>${dosCell}${q}</tr>`);
    const badges=(inf?'<span class="mt-bg ok">informe ✓</span>':'<span class="mt-bg pend">sin informe</span>')+(dosOver?'<span class="mt-bg bad">dossier ⚠</span>':'');
    const qchips=inf?qm.map(o=>`<span class="mt-qch ${o.done?'ok':(o.passed?'bad':'')}" data-monrev="${t}|${o.key}">${o.qc} ${o.done?'✓':(o.passed?'!':'·')}</span>`).join(''):'<span class="mt-qch muted">falta informe</span>';
    mobCards.push(`<div class="mt-mcard"><div class="mt-mh"><div class="mt-tk" data-ficha="${t}" style="cursor:pointer">${t} <span class="nm">${(nm(t)||'').slice(0,20)}</span></div><div class="mt-badges">${badges}</div></div><div class="mt-mrow"><input class="anaInp mt-rol" data-mon="${t}|rol" value="${(m.rol||'').replace(/"/g,'&quot;')}" placeholder="Rol/Plan"><button class="btn ghost sm" data-moninf="${t}">${inf?'informe ✓':'marcar informe'}</button></div><div class="mt-mq">${qchips}</div></div>`);
  });
  if(_monChg&&typeof scheduleSave==='function')scheduleSave();
  const head=`<tr><th class="l" rowspan="2">Empresa</th><th class="l" rowspan="2">Rol/Plan</th><th class="ctr" rowspan="2">Informe</th><th class="ctr" rowspan="2">Dossier</th><th class="ctr" colspan="4">Revisión trimestral ${yr}</th></tr><tr><th class="ctr">Q1</th><th class="ctr">Q2</th><th class="ctr">Q3</th><th class="ctr">Q4</th></tr>`;
  el.innerHTML=`<div class="pos-desk"><div class="ptable"><table><thead>${head}</thead><tbody>${deskRows.join('')}</tbody></table></div></div><div class="pos-mob">${mobCards.join('')}</div>`;
  if(kp)kp.innerHTML='<div class="pos-kpis">'
    +`<div class="k hero"><div class="l">Tareas pendientes</div><div class="v">${tareasPend}</div><div class="p">acciones por ejecutar</div></div>`
    +`<div class="k"><div class="l">Revisiones pendientes</div><div class="v"${qPend>0?' style="color:#dc2626"':''}>${qPend}</div><div class="p">trimestres publicados sin revisar</div></div>`
    +`<div class="k"><div class="l">Empresas en seguimiento</div><div class="v">${tickers.length}</div><div class="p">Análisis · Planteamiento · Seguimiento</div></div>`
    +`<div class="k"><div class="l">Dossiers a reanalizar</div><div class="v"${dosRe>0?' style="color:#dc2626"':''}>${dosRe}</div><div class="p">antigüedad > 12 meses</div></div>`
    +'</div>';
}
