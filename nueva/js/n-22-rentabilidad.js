/* APP NUEVA · Mi cartera → Rentabilidad (boceto 28-oct, decidido con Carlos):
   1. 4 cifras: TIR · Alfa vs IBEX · Ventaja vs IBEX · Retorno 12 meses
   2. Situación de mi inversión, diseño nuevo
   3. Por empresa: Tabla | Barras en un solo bloque (Plusvalía € y % en columnas separadas)
   4. Invertido, valor e IBEX: gráfica combinada con botones de rango y la línea morada
      «de mi nómina ha salido» = compras − dividendos − resultado de lo vendido (regla de Carlos, 11-sep)
   5. De dónde viene el crecimiento: Cascada | Por posición | Por año
   6. Cómo se calcula la rentabilidad, plegado, al final
   Los cálculos son los de siempre; aquí se ordena y se pinta. */
(function(){
  if(typeof renderRentabEmpresas!=='function') return;
  var pc=function(x){ return x==null?'—':((x>=0?'+':'')+(x*100).toFixed(1).replace('.',',')+' %'); };
  var sg=function(x){ return (x>=0?'+':'−')+fmt(Math.abs(x)); };

  /* ---------- 2. Situación de mi inversión ---------- */
  _situacionBanner=function(S){
    if(!S) return '';
    var cN=S.cerr.neto, hayV=S.cerr.n||(S.cerr.parciales&&S.cerr.parciales.n);
    var w=S.valor>0?Math.max(8,Math.min(92,S.aportado/S.valor*100)):50;
    var av=(S.cerr.dobles&&S.cerr.dobles.length)?'<div class="n-sit-av">⚠ '+S.cerr.dobles.join(', ')+' figura archivado como cerrado y a la vez en cartera: revisa, sus dividendos pueden estar contándose dos veces.</div>':'';
    return '<div class="n-sit"><div class="n-sit-h"><span>SITUACIÓN DE MI INVERSIÓN</span><em>a '+new Date().toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'numeric'})+'</em></div>'+
      '<div class="n-sit-g"><div><b class="'+(S.resultado>=0?'n-pos':'n-neg')+'">'+sg(S.resultado)+'</b><small>resultado total</small></div>'+
        '<div><b class="'+(S.pct==null?'':(S.pct>=0?'n-pos':'n-neg'))+'">'+pc(S.pct)+'</b><small>sobre mi dinero</small></div>'+
        '<div><b class="'+(S.tir==null?'':(S.tir>=0?'n-pos':'n-neg'))+'">'+pc(S.tir)+'</b><small>anual'+(S.anio0?' · desde '+S.anio0:'')+'</small></div></div>'+
      (S.resultado>=0?'<div class="n-sit-bar"><div class="b1" style="width:'+w.toFixed(1)+'%"><span>De mi nómina<b>'+fmt(S.aportado)+'</b></span></div><div class="b2"><span>Resultado<b>'+sg(S.resultado)+'</b></span></div></div>':'')+
      '<div class="n-sit-c"><div><span>De mi nómina ha salido</span><b>'+fmt(S.aportado)+'</b><em>compras '+fmt(S.coste)+' − dividendos'+(S.derechos?' y derechos':'')+' cobrados '+fmt(S.divCob)+(hayV?((cN>=0?' − ganancia de lo vendido ':' + pérdida de lo vendido ')+fmt(Math.abs(cN))):'')+'</em></div>'+
        '<div><span>Hoy tengo</span><b>'+fmt(S.valor)+'</b><em>valor de mercado de la cartera · '+S.n+' posiciones</em></div>'+
        '<div class="tot"><span>Resultado</span><b class="'+(S.resultado>=0?'n-pos':'n-neg')+'">'+sg(S.resultado)+'</b><em>lo que tengo menos lo que ha salido de mi nómina</em></div></div>'+
      '<div class="n-sit-d"><span class="t">De dónde sale</span><span>dividendos cobrados y reinvertidos <b>'+fmt(S.divCob-num(S.derechos||0))+'</b></span>'+(S.derechos?'<span>venta de derechos <b>'+fmt(S.derechos)+'</b></span>':'')+
        (hayV?'<span>'+(cN>=0?'ganancia':'pérdida')+' de lo ya vendido <b class="'+(cN>=0?'n-pos':'n-neg')+'">'+sg(cN)+'</b></span>':'')+
        '<span>plusvalía latente de lo que tengo <b class="'+(S.pl>=0?'n-pos':'n-neg')+'">'+sg(S.pl)+'</b></span></div>'+av+
      '<div class="n-sit-p">El porcentaje se mide sobre <b>tu dinero</b> (compras menos lo que se reinvirtió solo), así que <b>no es comparable con un índice</b>: para eso está la cifra anual. Las ventas parciales se cuentan por FIFO.</div></div>';
  };

  /* ---------- 4. Gráfica combinada ---------- */
  var RANGOS=[['1S',7],['1M',30],['3M',91],['6M',182],['1A',365],['5A',1826],['Máx',0]];
  function serieExtra(d){
    var ops=(typeof _allOps==='function'?_allOps():(DB.operaciones||[])).filter(function(o){return o.fecha;}).slice().sort(invByFecha);
    var sold=nFifo(ops).sold.slice().sort(function(a,b){return (a.fVenta||'').localeCompare(b.fVenta||'');});
    var L=d.labels, n=L.length, buys=[], sells=[], cs=[], bi=0, si=0, B=0, V=0, C=0, k;
    var bOps=ops.filter(function(o){return o.tipo!=='venta';}), sOps=ops.filter(function(o){return o.tipo==='venta';});
    for(k=0;k<n;k++){ var dd=L[k];
      while(bi<bOps.length&&(bOps[bi].fecha||'').slice(0,10)<=dd){ B+=num(bOps[bi].acciones)*num(bOps[bi].precio)+khComision(bOps[bi]); bi++; }
      while(si<sOps.length&&(sOps[si].fecha||'').slice(0,10)<=dd){ V+=num(sOps[si].acciones)*num(sOps[si].precio)-khComision(sOps[si]); si++; }
      buys.push(B); sells.push(V); }
    var ci=0; C=0; for(k=0;k<n;k++){ while(ci<sold.length&&(sold[ci].fVenta||'').slice(0,10)<=L[k]){ C+=sold[ci].acc*sold[ci].pc; ci++; } cs.push(C); }
    var coste=[], nomina=[]; for(k=0;k<n;k++){ var div=num(d.valdiv[k])-num(d.valor[k]); coste.push(buys[k]-cs[k]); nomina.push(buys[k]-sells[k]-div);   /* = coste de lo que tengo − resultado de lo vendido − dividendos */ }
    return {coste:coste, nomina:nomina, buys:buys};
  }
  /* 1-nov-2026: la misma línea «de mi nómina» la usa la evolución de Gráficas (evoChartHTML, id evoGraf) */
  window.nSerieNomina=function(d){ try{ return serieExtra(d).nomina; }catch(e){ return null; } };
  /* [1-ene-2027] misma rentabilidad encadenada que carteraRentabilidad (sobre el valor; los dividendos del día cuentan como salida) */
  function twrRango(d,i0,i1){ return (typeof twrCarteraRango==='function')?twrCarteraRango(d,i0,i1):null; }
  function twrIbex(d,i0,i1){ return (typeof twrIbexRango==='function')?twrIbexRango(d,i0,i1):null; }
  function idxDesde(L,dias){ if(!dias) return 0; var cut=Date.parse(L[L.length-1]+'T00:00:00')-dias*864e5, i0=0; for(var i=0;i<L.length;i++){ if(Date.parse(L[i]+'T00:00:00')<=cut) i0=i; else break; } return i0; }
  window._nRentaRango=window._nRentaRango||'Máx';
  function chartHTML(d,X){
    var L=d.labels, n=L.length; if(n<2) return '<div class="muted">Pocos datos todavía.</div>';
    var dias=(RANGOS.filter(function(r){return r[0]===window._nRentaRango;})[0]||['Máx',0])[1], i0=idxDesde(L,dias);
    var btns=RANGOS.map(function(r){ var a=idxDesde(L,r[1]), t=twrRango(d,a,n-1), ti=d.hayIbex?twrIbex(d,a,n-1):null; return '<button data-nrango="'+r[0]+'" class="'+(r[0]===window._nRentaRango?'on':'')+'" title="Tu cartera '+pc(t)+(ti!=null?' · IBEX con dividendos '+pc(ti):'')+' (rentabilidad encadenada del periodo)">'+r[0]+' <em class="'+(t==null?'':(t>=0?'n-pos':'n-neg'))+'">'+pc(t)+'</em>'+(ti!=null?'<small style="display:block;font-size:10px;color:#B45309;font-weight:600">IBEX '+pc(ti)+'</small>':'')+'</button>'; }).join('');
    /* muestreo: como mucho ~700 puntos */
    var idx=[], step=Math.max(1,Math.ceil((n-i0)/700)); for(var i=i0;i<n;i+=step) idx.push(i); if(idx[idx.length-1]!==n-1) idx.push(n-1);
    /* [1-ene-2027 · Carlos: «azul lo de la línea A, verde lo de la B y el IBEX en naranja»] Dos parejas que dan la MISMA ganancia:
       A (azul)  = todo lo invertido, también lo pagado con dividendos  →  valor + dividendos cobrados
       B (verde) = lo salido de tu bolsillo                             →  valor
       El IBEX (naranja) lleva el dinero de la B: se compara con «Valor». Mezclar un color con otro es lo que daría cifras falsas. */
    var invA=X.nomina.map(function(v,k){ return num(v)+num(d.valdiv[k])-num(d.valor[k]); });
    var S=[{k:'invA',g:'A',a:invA,c:'#60A5FA',w:1.8,st:true,dash:'6 4',lb:'Invertido en total (también lo pagado con dividendos)'},
           {k:'valdiv',g:'A',a:d.valdiv,c:'#1D4ED8',w:2.4,lb:'Valor + dividendos cobrados'},
           {k:'nomina',g:'B',a:X.nomina,c:'#4ADE80',w:1.8,st:true,dash:'6 4',lb:'De tu bolsillo (compras − dividendos − ventas)'},
           {k:'valor',g:'B',a:d.valor,c:'#15803D',w:2.4,lb:'Valor de la cartera'}];
    if(d.hayIbex) S.push({k:'ibex',g:'I',a:d.ibexVal,c:'#D97706',w:2.2,lb:'IBEX-35 con dividendos, con el dinero de tu bolsillo'});
    var mx=0,mn=1e18; S.forEach(function(s){ idx.forEach(function(i){ var v=num(s.a[i]); if(v>mx)mx=v; if(v<mn)mn=v; }); }); mn=Math.min(mn,0);
    var paso=Math.pow(10,Math.floor(Math.log10(Math.max(mx,1)/4))); [1,2,2.5,5,10].some(function(m){ if(mx/(paso*m)<=6){ paso*=m; return true; } }); var top=Math.ceil(mx/paso)*paso||1;
    var W=1000,H=320,pl=64,pr=12,pt=12,pb=28;
    var xf=function(j){ return pl+(W-pl-pr)*(idx.length<2?0.5:j/(idx.length-1)); }, yf=function(v){ return pt+(H-pt-pb)*(1-(v-mn)/(top-mn)); };
    var g=''; for(var v=0; v<=top+0.5; v+=paso){ g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yf(v).toFixed(1)+'" y2="'+yf(v).toFixed(1)+'" stroke="#EEF1F5"/><text x="'+(pl-8)+'" y="'+(yf(v)+4).toFixed(1)+'" text-anchor="end" font-size="12" fill="#5B6B7C">'+(v>=1000?(v/1000).toLocaleString('es-ES')+' k':v)+' €</text>'; }
    var yrs='', seen={}, lastX=-99; idx.forEach(function(i,j){ var y=L[i].slice(0,4), ym=L[i].slice(0,7); var lab=(dias&&dias<=400)?ym:y; if(!seen[lab]){ seen[lab]=1; var x=xf(j); if(x-lastX>48){ yrs+='<text x="'+x.toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="12" fill="#334155">'+(lab.length>4?(['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][+lab.slice(5)-1]+'-'+lab.slice(2,4)):lab)+'</text>'; lastX=x; } } });
    var lines=S.map(function(s){ var p=''; idx.forEach(function(i,j){ var x=xf(j).toFixed(1), y=yf(num(s.a[i])).toFixed(1); if(!j) p+='M'+x+' '+y; else if(s.st){ p+=' H'+x+' V'+y; } else p+=' L'+x+' '+y; });
      return '<path d="'+p+'" fill="none" stroke="'+s.c+'" stroke-width="'+s.w+'"'+(s.dash?' stroke-dasharray="'+s.dash+'"':'')+' stroke-linejoin="round"/>'; }).join('');
    var _li=function(s){ return '<span><i style="background:'+s.c+(s.dash?';background:repeating-linear-gradient(90deg,'+s.c+' 0 6px,transparent 6px 10px)':'')+'"></i>'+s.lb+'</span>'; };
    var _gan=function(a,b){ return num(a[n-1])-num(b[n-1]); };
    var _grp=function(g,tit,txt,col,bg){ var ss=S.filter(function(s){ return s.g===g; }); if(!ss.length) return ''; return '<div class="n-legg" style="border-color:'+col+';background:'+bg+'"><div class="n-legt" style="color:'+col+'">'+tit+'</div><div class="n-legl">'+ss.map(_li).join('')+'</div><div class="n-legx">'+txt+'</div></div>'; };
    var leg=_grp('A','A · Con dividendos','Se comparan entre ellas: ganancia <b>'+fmt(_gan(d.valdiv,invA))+'</b>. Los dividendos cuentan en los dos lados: como compra y como cobro.','#1D4ED8','#EFF6FF')+
      _grp('B','B · Tu bolsillo','Se comparan entre ellas: ganancia <b>'+fmt(_gan(d.valor,X.nomina))+'</b>, la misma que en A.','#15803D','#F0FDF4')+
      (d.hayIbex?_grp('I','IBEX-35','Recibe solo el dinero de tu bolsillo y reinvierte sus propios dividendos. <b>Compárala con la verde fuerte</b>: '+(num(d.valor[n-1])>=num(d.ibexVal[n-1])?'le sacas ':'te saca ')+'<b>'+fmt(Math.abs(num(d.valor[n-1])-num(d.ibexVal[n-1])))+'</b>.','#B45309','#FFFBEB'):'');
    window._nRentaChart={d:d,X:X,idx:idx,S:S,W:W,pl:pl,pr:pr};
    var last=n-1;
    var hoy='Hoy · <span style="color:#1D4ED8">invertido en total '+fmt(invA[last])+' → valor + dividendos '+fmt(d.valdiv[last])+'</span> · <span style="color:#15803D">de tu bolsillo '+fmt(X.nomina[last])+' → valor '+fmt(d.valor[last])+'</span>'+(d.hayIbex?' · <span style="color:#B45309">IBEX '+fmt(d.ibexVal[last])+'</span>':'')+' · precio de coste de lo que tienes '+fmt(X.coste[last]);
    return '<div class="n-rng">'+btns+'</div><div class="n-leg n-leg3">'+leg+'</div>'+
      '<style>.n-leg.n-leg3{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px}.n-legg{border:1px solid;border-left-width:4px;border-radius:10px;padding:7px 10px}.n-legt{font-weight:800;font-size:12.5px;margin-bottom:3px}.n-legl{display:flex;flex-direction:column;gap:2px}.n-legx{font-size:11.5px;color:#475569;margin-top:4px;line-height:1.4}</style>'+
      '<div class="n-chart" id="nRentaChart"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" width="100%" height="'+H+'">'+g+lines+yrs+'<line id="nRcur" x1="0" x2="0" y1="'+pt+'" y2="'+(H-pb)+'" stroke="#94A3B8" stroke-dasharray="3 3" visibility="hidden"/></svg><div class="n-tip" id="nRtip"></div></div>'+
      '<div class="n-hoy">'+hoy+'</div>';
  }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-nrango]'); if(!b) return; window._nRentaRango=b.getAttribute('data-nrango'); var w=document.getElementById('nRentaWrap'); var C=window._nRentaChart; if(w&&C) w.innerHTML=chartHTML(C.d,C.X); });
  document.addEventListener('mousemove',function(e){ var box=e.target.closest&&e.target.closest('#nRentaChart'); var C=window._nRentaChart; if(!box||!C) return;
    var r=box.getBoundingClientRect(), fx=(e.clientX-r.left)/r.width*C.W; var j=Math.round((fx-C.pl)/(C.W-C.pl-C.pr)*(C.idx.length-1)); j=Math.max(0,Math.min(C.idx.length-1,j)); var i=C.idx[j];
    var cur=document.getElementById('nRcur'), tip=document.getElementById('nRtip'); if(!cur||!tip) return; var x=C.pl+(C.W-C.pl-C.pr)*(C.idx.length<2?0.5:j/(C.idx.length-1));
    cur.setAttribute('x1',x); cur.setAttribute('x2',x); cur.setAttribute('visibility','visible');
    tip.innerHTML='<b>'+ddmmyyyy(C.d.labels[i])+'</b>'+C.S.map(function(s){ return '<span><i style="background:'+s.c+'"></i>'+s.lb.split(' (')[0]+' <b>'+fmt(num(s.a[i]))+'</b></span>'; }).join('');
    tip.style.display='block'; var px=(e.clientX-r.left); tip.style.left=(px>r.width/2?px-tip.offsetWidth-12:px+12)+'px'; });
  document.addEventListener('mouseleave',function(){},true);
  document.addEventListener('mouseout',function(e){ if(e.target.closest&&e.target.closest('#nRentaChart')&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('#nRentaChart'))){ var t=document.getElementById('nRtip'), c=document.getElementById('nRcur'); if(t)t.style.display='none'; if(c)c.setAttribute('visibility','hidden'); } });
  _rentaVsIbexSVG=function(){ return ''; };   /* la sustituye la gráfica combinada */

  /* [1-ene-2027 · encargo, puntos 5 y 6] Frente al IBEX-35 con dividendos: por plazos y empresa a empresa, en euros. */
  function _nrPlazos(d){ var L=d.labels||[], n=L.length; if(n<2||!d.hayIbex) return [];
    var fin=L[n-1], out=[], an=function(r,y){ return (r==null||!(y>0))?null:Math.pow(1+r,1/y)-1; };
    [[1,'1 año'],[3,'3 años'],[5,'5 años'],[10,'10 años'],[0,'Desde el inicio']].forEach(function(p){
      var i0=0, y;
      if(p[0]){ var dd=new Date(fin+'T00:00:00'); dd.setFullYear(dd.getFullYear()-p[0]); var lim=dd._isoL(); if(L[0]>lim){ out.push({et:p[1],na:true}); return; }
        for(var i=n-1;i>=0;i--){ if(L[i]<=lim){ i0=i; break; } } y=p[0]; }
      else y=(Date.parse(fin+'T00:00:00')-Date.parse(L[0]+'T00:00:00'))/(365.25*864e5);
      var rc=twrCarteraRango(d,i0,n-1), rb=twrIbexRango(d,i0,n-1), ac=an(rc,y), ab=an(rb,y);
      out.push({et:p[1],desde:L[i0],rc:rc,rb:rb,ac:ac,ab:ab,dif:(ac!=null&&ab!=null)?ac-ab:null}); });
    return out; }
  function _nrVsIbexHTML(d){
    if(!d||!d.ok||!d.hayIbex) return '<div class="muted">Sin el histórico del IBEX-35 con dividendos no se puede comparar.</div>';
    var P=_nrPlazos(d), p1=function(x){ return x==null?'—':((x>=0?'+':'−')+Math.abs(x*100).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})+' %'); },
      pp=function(x){ return x==null?'—':((x>=0?'+':'−')+Math.abs(x*100).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})+' pp'); },
      cl=function(x){ return x==null?'#64748B':(x>=0?'#15803D':'#B91C1C'); }, e0=function(x){ return (x>=0?'+':'−')+Math.round(Math.abs(x)).toLocaleString('es-ES')+' €'; },
      eu=function(x){ return Math.round(x).toLocaleString('es-ES')+' €'; };
    var t1='<div style="overflow-x:auto"><table class="n-tab"><thead><tr><th>Plazo</th><th class="r">Tu cartera (al año)</th><th class="r">IBEX c/div (al año)</th><th class="r">Diferencia</th><th class="r nrh">Tu cartera (total)</th><th class="r nrh">IBEX c/div (total)</th></tr></thead><tbody>'+
      P.map(function(x){ if(x.na) return '<tr><td><b>'+x.et+'</b></td><td class="r muted" colspan="5">aún no hay tanto histórico</td></tr>';
        return '<tr><td><b>'+x.et+'</b> <span class="muted nrh" style="font-size:11px">desde '+x.desde.split('-').reverse().join('/')+'</span></td><td class="r" style="font-weight:800;color:'+cl(x.ac)+'">'+p1(x.ac)+'</td><td class="r" style="color:'+cl(x.ab)+'">'+p1(x.ab)+'</td><td class="r" style="font-weight:800;color:'+cl(x.dif)+'">'+pp(x.dif)+'</td><td class="r muted nrh">'+p1(x.rc)+'</td><td class="r muted nrh">'+p1(x.rb)+'</td></tr>'; }).join('')+'</tbody></table></div>';
    var E=(d.porEmpresa||[]).filter(function(x){ return Math.abs(x.ventaja)>=50||x.valor>0.5; }), resto=(d.porEmpresa||[]).filter(function(x){ return !(Math.abs(x.ventaja)>=50||x.valor>0.5); }),
      nom=function(t){ var v=(DB.valores||{})[t]||{}; return v.nombre||t; }, tot={valor:0,bols:0,ibex:0,v:0};
    (d.porEmpresa||[]).forEach(function(x){ tot.valor+=x.valor; tot.bols+=x.bolsillo; tot.ibex+=x.ibexEq; tot.v+=x.ventaja; });
    var rst=resto.reduce(function(s,x){ return s+x.ventaja; },0);
    var t2='<div style="overflow-x:auto;margin-top:12px"><table class="n-tab"><thead><tr><th>Empresa</th><th class="r nrh">Tu dinero neto</th><th class="r">Vale hoy</th><th class="r nrh">El mismo dinero en el IBEX c/div</th><th class="r">Ventaja</th></tr></thead><tbody>'+
      E.map(function(x){ return '<tr><td><b>'+x.t+'</b> <span class="muted nrh" style="font-size:11.5px">'+nom(x.t)+'</span>'+(x.viva?'':' <span style="font-size:11px;color:#64748B;background:#F1F5F9;border-radius:6px;padding:1px 6px">vendida</span>')+'</td><td class="r nrh">'+eu(x.bolsillo)+'</td><td class="r">'+eu(x.valor)+'</td><td class="r nrh">'+eu(x.ibexEq)+'</td><td class="r" style="font-weight:800;color:'+cl(x.ventaja)+'">'+e0(x.ventaja)+'</td></tr>'; }).join('')+
      (resto.length?'<tr><td class="muted">Otros apuntes sueltos ('+resto.length+')</td><td class="nrh"></td><td></td><td class="nrh"></td><td class="r muted">'+e0(rst)+'</td></tr>':'')+
      '<tr style="border-top:2px solid #CBD5E1"><td><b>Total</b></td><td class="r nrh"><b>'+eu(tot.bols)+'</b></td><td class="r"><b>'+eu(tot.valor)+'</b></td><td class="r nrh"><b>'+eu(tot.ibex)+'</b></td><td class="r" style="font-weight:800;color:'+cl(tot.v)+'">'+e0(tot.v)+'</td></tr></tbody></table></div>';
    return '<div class="n-frase" style="margin-top:0">Cada plazo termina hoy. «Al año» es la media anual; la diferencia está en puntos. La tabla de cada año natural, también frente al IBEX c/div, está más abajo en «¿Cuánto he ganado de verdad?».</div>'+t1+
      '<div class="n-frase">Empresa a empresa: el dinero que salió de tu bolsillo para ella (compras − ventas − dividendos cobrados) se lleva al IBEX-35 con dividendos los mismos días. La ventaja es lo que vale hoy la empresa (0 si la vendiste) menos lo que valdría ese dinero en el índice. Las vendidas cuentan con lo que sacaste al venderlas. La suma es la ventaja total de arriba.</div>'+t2; }
  /* [1-ene-2027 · encargo, punto 7] ¿CRECE EL DIVIDENDO SIN COMPRAR MÁS? Solo las empresas que tuviste TODO el año anterior y TODO
     el año (sin un día a cero). Dividendo bruto cobrado por acción en cada año natural (fecha de cobro, splits incluidos) × las
     acciones que tenías al empezar el año: así una compra nueva no cuenta como crecimiento. Los extraordinarios van aparte.
     Frente al IPC de diciembre a diciembre del INE. Control del encargo: 2026 +10,3 %, 2025 +6,5 %. */
  var _nrIPC=null, _nrIPCped=false;
  (function(){ var st=document.createElement('style'); st.textContent='@media(max-width:700px){#view-rentabilidad .nrh{display:none}#view-rentabilidad [data-nrblk="vsibex"] .n-tab th,#view-rentabilidad [data-nrblk="vsibex"] .n-tab td,#view-rentabilidad [data-nrblk="crecdiv"] .n-tab th,#view-rentabilidad [data-nrblk="crecdiv"] .n-tab td,#view-rentabilidad [data-nrblk="esper"] .n-tab th,#view-rentabilidad [data-nrblk="esper"] .n-tab td{padding:6px 5px;font-size:12px;white-space:normal}}'; if(document.head) document.head.appendChild(st); })();
  function _nrIpcAnual(Y){ if(!_nrIPC) return null; var M=_nrIPC.mensual||{}, TS=_nrIPC.tasas||{};
    var idx=function(y,m){ if(M[y]&&M[y][m-1]!=null) return +M[y][m-1]; var k=y+'-'+(m<10?'0':'')+m; if(TS[k]==null) return null; var a=idx(y-1,m); return a==null?null:a*(1+(+TS[k])/100); };
    var a=idx(Y-1,12), b=idx(Y,12); if(a&&b) return {v:b/a-1,prov:false};
    for(var m=11;m>=1;m--){ var k=Y+'-'+(m<10?'0':'')+m; if(TS[k]!=null) return {v:(+TS[k])/100,prov:true,mes:m}; } return null; }
  function _nrCrecDiv(){
    var ops=_allOps().filter(function(o){ return o.fecha; }).sort(function(a,b){ return (a.fecha||'').localeCompare(b.fecha||''); }); if(!ops.length) return [];
    var T={}; ops.forEach(function(o){ T[(o.ticker||'').toUpperCase()]=1; });
    var sh=function(t,f){ var s=0; ops.forEach(function(o){ if((o.ticker||'').toUpperCase()===t&&o.fecha.slice(0,10)<=f) s+=(o.tipo==='venta'?-1:1)*num(o.acciones); }); return s; };
    var minSh=function(t,a,b){ var m=sh(t,a); ops.forEach(function(o){ var f=o.fecha.slice(0,10); if((o.ticker||'').toUpperCase()===t&&f>a&&f<=b){ var v=sh(t,f); if(v<m) m=v; } }); return m; };
    var divs=function(t){ var L=((DB.dividendos||{})[t]||[]).slice(); (DB.cerradas||[]).forEach(function(c){ if((c.ticker||'').toUpperCase()===t) L=L.concat(c.divs||[]); });
      return L.filter(function(d){ return d&&d.fecha&&(typeof divEsCobrado!=='function'||divEsCobrado(d)); }); };
    var porAcc=function(t,Y,extra){ return divs(t).filter(function(d){ return d.fecha.slice(0,4)===String(Y)&&((d.tipo==='extraordinario')===!!extra); })
      .reduce(function(s,d){ return s+num(d.importe)*((typeof khEvFactor==='function')?khEvFactor(t,d.fecha):1); },0); };
    var y0=+ops[0].fecha.slice(0,4)+2, yN=new Date().getFullYear()-1, out=[];
    for(var Y=y0;Y<=yN;Y++){ var a=0,b=0,ex=0,emp=[];
      Object.keys(T).forEach(function(t){ if(!(minSh(t,(Y-1)+'-01-01',Y+'-12-31')>0.0001)) return; var q=sh(t,(Y-1)+'-12-31'), A=porAcc(t,Y-1), B=porAcc(t,Y), X=porAcc(t,Y,true);
        if(!(A>0)&&!(B>0)) return; a+=q*A; b+=q*B; ex+=q*X; emp.push({t:t,g:A>0?B/A-1:null}); });
      if(!(a>0)) continue; var ipc=_nrIpcAnual(Y);
      out.push({y:Y,g:b/a-1,ant:a,act:b,extra:ex,emp:emp,ipc:ipc,real:ipc?(1+b/a-1)/(1+ipc.v)-1:null}); }
    return out; }
  function _nrCrecDivHTML(){
    if(!_nrIPC&&!_nrIPCped){ _nrIPCped=true; fetch('ipc.json',{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; }).then(function(j){ _nrIPC=j||{}; try{ renderRentabEmpresas(); }catch(e){} }); }
    var R=_nrCrecDiv(); if(!R.length) return {h:'<div class="muted">Hace falta tener al menos una empresa dos años naturales completos.</div>',s:'—'};
    var p1=function(x){ return x==null?'—':((x>=0?'+':'−')+Math.abs(x*100).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})+' %'); },
      cl=function(x){ return x==null?'#64748B':(x>=0?'#15803D':'#B91C1C'); }, eu=function(x){ return Math.round(x).toLocaleString('es-ES')+' €'; };
    var rows=R.slice().reverse().slice(0,10).map(function(x){ var e=x.emp.slice().sort(function(a,b){ return (b.g==null?-9:b.g)-(a.g==null?-9:a.g); }).map(function(z){ return z.t+' '+(z.g==null?'nuevo':p1(z.g)); }).join(' · ');
      return '<tr><td><b>'+x.y+'</b></td><td class="r" style="font-weight:800;color:'+cl(x.g)+'">'+p1(x.g)+'</td><td class="r">'+(x.ipc?p1(x.ipc.v)+(x.ipc.prov?' <span style="font-size:11px;color:#B45309">provisional</span>':''):'—')+'</td><td class="r" style="font-weight:800;color:'+cl(x.real)+'">'+p1(x.real)+'</td><td class="r nrh">'+eu(x.ant)+' → '+eu(x.act)+'</td><td class="r nrh">'+(x.extra>0.5?eu(x.extra):'—')+'</td><td class="nrh" style="font-size:11.5px;color:#64748B">'+e+'</td></tr>'; }).join('');
    var u=R[R.length-1];
    return {s:u.y+': '+p1(u.g)+' frente a un IPC de '+(u.ipc?p1(u.ipc.v):'—'),
      h:'<div class="n-frase" style="margin-top:0">Solo cuentan las empresas que tuviste <b>los dos años completos</b>, con las acciones que tenías al empezar el año: así una compra nueva no parece crecimiento del dividendo. Es el dividendo bruto cobrado en cada año natural. Los <b>extraordinarios</b> (pagos de una sola vez) no entran en el porcentaje: van en su columna.</div>'+
        '<div style="overflow-x:auto"><table class="n-tab"><thead><tr><th>Año</th><th class="r">Crecimiento</th><th class="r">IPC (dic a dic)</th><th class="r">Crecimiento real</th><th class="r nrh">Año anterior → año</th><th class="r nrh">Extra aparte</th><th class="nrh">Empresa a empresa</th></tr></thead><tbody>'+rows+'</tbody></table></div>'}; }
  /* [1-ene-2027 · encargo, punto 9] RENTABILIDAD ESPERADA A 10 AÑOS, por posición. ES UNA ESTIMACIÓN, no un dato:
       rentabilidad por dividendo ordinario (el del último año completo ÷ la cotización de hoy; sin extraordinarios)
     + crecimiento del dividendo = el % que usa la app para proyectar dividendos (Evolución del Dividendo / Plan, lo fija Carlos)
     + ajuste anual hacia el PO = (PO ÷ cotización)^(1/10) − 1, como si la cotización llegara al PO en diez años.
     Junto al bono español a 10 años (macro.json). Sin PO no se calcula el ajuste y la fila se marca. */
  var _nrBono=null, _nrBonoPed=false;
  function _nrEsperada(){
    if(!_nrBonoPed){ _nrBonoPed=true; fetch('macro.json',{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; }).then(function(m){ var b=m&&m.ind&&m.ind.bono_10a_es; _nrBono=(b&&b.v!=null&&isFinite(+b.v))?{v:+b.v/100,f:String(b.f||'')}:{v:null}; try{ renderRentabEmpresas(); }catch(e){} }); }
    var P={}; (typeof invPositions==='function'?invPositions():[]).forEach(function(p){ var t=(p.ticker||'').toUpperCase(); if(!t) return; var q=P[t]=P[t]||{t:t,acc:0,px:num(p.precioActual)}; q.acc+=num(p.acciones); if(!(q.px>0)) q.px=num(p.precioActual); });
    var ny=new Date().getFullYear(), g=(typeof _evoCrecAno==='function')?num(_evoCrecAno(ny))/100:0.04, out=[];
    Object.keys(P).forEach(function(t){ var q=P[t]; if(!(q.acc>0)||!(q.px>0)) return;
      /* último año COMPLETO con dividendo ordinario (el año en curso puede traer solo el primer pago) */
      var dpa=null, dy=null; for(var y=ny-1;y>=ny-3;y--){ var r=(typeof evoDpaRecurrente==='function')?evoDpaRecurrente(t,y):null; if(r!=null&&num(r)>0){ dpa=num(r); dy=y; break; } }
      var a=(DB.analisis||[]).find(function(x){ return (x.ticker||'').toUpperCase()===t; })||{}, po=num(a.precioObjetivo||a.poBase);
      var rpd=dpa?dpa/q.px:0, aj=po>0?Math.pow(po/q.px,1/10)-1:null;
      out.push({t:t,px:q.px,val:q.acc*q.px,dpa:dpa,dy:dy,rpd:rpd,g:dpa?g:0,po:po>0?po:null,aj:aj,tot:rpd+(dpa?g:0)+(aj||0)}); });
    out.sort(function(a,b){ return b.val-a.val; });
    var V=out.reduce(function(s,x){ return s+x.val; },0), tot=V?out.reduce(function(s,x){ return s+x.tot*x.val; },0)/V:null;
    return {L:out,tot:tot,g:g,bono:_nrBono&&_nrBono.v!=null?_nrBono.v:null,bonoF:_nrBono&&_nrBono.f}; }
  function _nrEsperadaHTML(){
    var E=_nrEsperada(); if(!E.L.length) return {s:'—',h:'<div class="muted">Sin posiciones abiertas.</div>'};
    var p1=function(x){ return x==null?'—':((x>=0?'+':'−')+Math.abs(x*100).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})+' %'); },
      cl=function(x){ return x==null?'#64748B':(x>=0?'#15803D':'#B91C1C'); }, n2=function(x){ return x==null?'—':x.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2}); };
    var rows=E.L.map(function(x){ var vb=E.bono==null?null:x.tot-E.bono;
      return '<tr><td><b>'+x.t+'</b></td><td class="r nrh">'+n2(x.px)+'</td><td class="r">'+(x.dpa?p1(x.rpd):'—')+(x.dpa?' <span class="muted nrh" style="font-size:11px">'+x.dy+'</span>':'')+'</td><td class="r nrh">'+(x.dpa?p1(x.g):'—')+'</td><td class="r" style="color:'+cl(x.aj)+'">'+(x.aj==null?'<span class="muted">sin PO</span>':p1(x.aj)+' <span class="muted nrh" style="font-size:11px">PO '+n2(x.po)+'</span>')+'</td><td class="r" style="font-weight:800;color:'+cl(x.tot)+'">'+p1(x.tot)+'</td><td class="r" style="color:'+cl(vb)+'">'+(vb==null?'—':(vb>=0?'+':'−')+Math.abs(vb*100).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})+' pp')+'</td></tr>'; }).join('');
    var vbT=(E.bono==null||E.tot==null)?null:E.tot-E.bono;
    rows+='<tr style="border-top:2px solid #CBD5E1"><td><b>Cartera</b> <span class="muted nrh" style="font-size:11px">media por valor</span></td><td class="nrh"></td><td></td><td class="nrh"></td><td></td><td class="r" style="font-weight:800;color:'+cl(E.tot)+'">'+p1(E.tot)+'</td><td class="r" style="font-weight:800;color:'+cl(vbT)+'">'+(vbT==null?'—':(vbT>=0?'+':'−')+Math.abs(vbT*100).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})+' pp')+'</td></tr>';
    return {s:'estimación · cartera '+p1(E.tot)+' al año frente a un bono a 10 años de '+(E.bono==null?'—':p1(E.bono).replace('+','')),
      h:'<div class="n-frase" style="margin-top:0;background:#FFF7ED;border-color:#FED7AA"><b>Estimación, no un dato.</b> Es lo que rendiría cada posición en diez años si se cumplen tres supuestos: que cobra el dividendo ordinario del último año completo, que ese dividendo crece al '+p1(E.g).replace('+','')+' al año (el mismo % que usa la app para proyectar dividendos) y que la cotización llega al precio objetivo del método en diez años. Se suman los tres. El bono es el español a 10 años'+(E.bonoF?' del '+E.bonoF.split('-').reverse().join('/'):'')+'.</div>'+
        '<div style="overflow-x:auto"><table class="n-tab"><thead><tr><th>Empresa</th><th class="r nrh">Cotización</th><th class="r">Rent. dividendo</th><th class="r nrh">+ crecimiento</th><th class="r">+ ajuste hacia el PO</th><th class="r">= Esperada al año</th><th class="r">Frente al bono</th></tr></thead><tbody>'+rows+'</tbody></table></div>'}; }
  /* ---------- montaje de la pestaña ---------- */
  function blk(key,ic,t,sum,inner,open){ return '<div class="pos-blk'+(open?' open':'')+'" data-nrblk="'+key+'"><div class="pos-blk-h"><span class="arw">▶</span><span class="bt">'+ic+' '+t+'</span><span class="bsum">'+sum+'</span></div><div class="pos-blk-b"><div class="renta-pad">'+inner+'</div></div></div>'; }
  window._nRentaOpen=window._nRentaOpen||{empresa:true,graf:true,crec:true,meto:false};
  window._nRentaVista=window._nRentaVista||'tabla';
  var o=renderRentabEmpresas;
  renderRentabEmpresas=function(){
    /* el bloque de atribución vive dentro de rentaBody: se pone a salvo antes de que se repinte */
    var _at=document.getElementById('blkAtrib'), _rb=document.getElementById('rentaBody'), _v=document.getElementById('view-rentabilidad');
    if(_at&&_rb&&_rb.contains(_at)&&_v) _v.appendChild(_at);
    var _ot=document.getElementById('rentaOrden'); _ot=_ot&&_ot.closest('.toolbar'); if(_ot&&_rb&&_rb.contains(_ot)&&_rb.parentNode) _rb.parentNode.insertBefore(_ot,_rb);
    o.apply(this,arguments);
    try{
      var el=document.getElementById('rentaBody'); if(!el||!el.querySelector('[data-rentablk]')) return;
      var R=rentabilidadEmpresas(renderRentabEmpresas), CR=carteraRentabilidad(renderRentabEmpresas), d=carteraEvolData(renderRentabEmpresas);
      /* 1. cifras */
      var A=(typeof crecimientoAtribucion==='function')?crecimientoAtribucion(12):null, r12=(A&&A.valIni>0.01)?A.retorno/A.valIni:null;
      var kp=document.getElementById('rentaKpis');
      if(kp){ kp.className='n-ctrl'; kp.style.marginBottom='';
        kp.innerHTML=nKpi({c:'#1F4A9A',bg:'#EAF1FD',ic:'📊',t:'TIR cartera (anual)',v:CR?pc(CR.xirr):'—',vCls:CR&&CR.xirr!=null?(CR.xirr>=0?'n-pos':'n-neg'):'',s:'rentabilidad anual ponderada por dinero'})+
          nKpi({c:'#7C3AED',bg:'#EDE9FE',ic:'α',t:'Alfa vs IBEX (anual)',v:CR&&CR.alfa!=null?pc(CR.alfa):'—',vCls:CR&&CR.alfa!=null?(CR.alfa>=0?'n-pos':'n-neg'):'',s:'exceso anual sobre el IBEX con dividendos'})+
          nKpi({c:'#D97706',bg:'#FEF3C7',ic:'⚖️',t:'Ventaja vs IBEX',v:CR&&CR.valDif!=null?sg(CR.valDif):'—',vCls:CR&&CR.valDif!=null?(CR.valDif>=0?'n-pos':'n-neg'):'',s:'valor de tu cartera frente al IBEX con dividendos con el mismo dinero de tu bolsillo'})+
          nKpi({c:'#0D9488',bg:'#CCFBF1',ic:'🔁',t:'Retorno 12 meses',v:pc(r12),vCls:r12==null?'':(r12>=0?'n-pos':'n-neg'),s:'mercado + dividendos, sin contar el dinero nuevo'+(A?' · '+sg(A.retorno):'')}); }
      /* piezas del render de siempre */
      var sit=el.querySelector('.n-sit,.si-ban'), get=function(k){ var b=el.querySelector('[data-rentablk="'+k+'"] .renta-pad'); return b?b.innerHTML:''; };
      var tabla=get('tabla'), barras=get('barras'), ibex=get('ibex'), meto=get('meto');
      /* 3. por empresa */
      var seg='<div class="n-seg n-vseg"><button data-nvista="tabla" class="'+(window._nRentaVista==='tabla'?'on':'')+'">Tabla</button><button data-nvista="barras" class="'+(window._nRentaVista==='barras'?'on':'')+'">Barras</button></div>';
      var emp=seg+'<div data-nv="tabla"'+(window._nRentaVista==='tabla'?'':' style="display:none"')+'>'+tabla+'</div><div data-nv="barras"'+(window._nRentaVista==='barras'?'':' style="display:none"')+'>'+barras+'</div>';
      /* 4. gráfica + tarjetas + frase de dividendos */
      var T=_rentaTotales(R.rows), gan=T.pl+T.divCob;
      var frase=gan>0?'<div class="n-frase">De los <b>'+fmt(gan)+'</b> que llevas ganados sobre lo aportado, <b>'+fmt(T.divCob)+'</b> son dividendos cobrados, el <b>'+Math.round(T.divCob/gan*100)+' %</b>. El resto lo ha puesto la cotización.</div>':'';
      var graf='<div id="nRentaWrap">'+((d&&d.ok)?chartHTML(d,serieExtra(d)):'<div class="muted">Cargando cotizaciones…</div>')+'</div>'+ibex+frase;
      var nm=R.rows.length;
      el.innerHTML=(sit?sit.outerHTML:'')+
        blk('empresa','🏢','Por empresa','tu rentabilidad real, con tus fechas y tus dividendos · '+nm+' posiciones · TIR '+(CR?pc(CR.xirr):'—'),emp,window._nRentaOpen.empresa)+
        blk('graf','📈','Invertido, valor e IBEX','azul: con dividendos · verde: tu bolsillo · naranja: el IBEX con el dinero de tu bolsillo',graf,window._nRentaOpen.graf)+
        blk('vsibex','🏁','Frente al IBEX-35 con dividendos','por plazos y empresa a empresa, en euros · ventaja '+(CR&&CR.valDif!=null?sg(CR.valDif):'—'),_nrVsIbexHTML(d),window._nRentaOpen.vsibex)+
        (function(){ var C=_nrCrecDivHTML(); return blk('crecdiv','🌱','¿Crece el dividendo sin comprar más?',C.s,C.h,window._nRentaOpen.crecdiv); })()+
        (function(){ var C=_nrEsperadaHTML(); return blk('esper','🔭','Rentabilidad esperada a 10 años',C.s,C.h,window._nRentaOpen.esper); })()+
        '<div id="nCrecSlot"></div>'+
        blk('meto','ℹ️','Cómo se calcula la rentabilidad','rentabilidad total · TIR · TR',meto,window._nRentaOpen.meto);
      montarCrec(); partirPlusvalia(el);
      var ord=document.getElementById('rentaOrden'), tb=ord&&ord.closest('.toolbar'), sl=el.querySelector('[data-nrblk="empresa"] .n-vseg');
      if(tb&&sl){ tb.classList.add('n-ord'); sl.after(tb); }
    }catch(e){ console.error('n-renta',e); }
  };
  document.addEventListener('click',function(e){
    var v=e.target.closest&&e.target.closest('[data-nvista]'); if(v){ window._nRentaVista=v.getAttribute('data-nvista'); var p=v.closest('.renta-pad'); p.querySelectorAll('[data-nvista]').forEach(function(b){b.classList.toggle('on',b===v);}); p.querySelectorAll('[data-nv]').forEach(function(x){ x.style.display=(x.getAttribute('data-nv')===window._nRentaVista)?'':'none'; }); return; }
    var h=e.target.closest&&e.target.closest('#rentaBody [data-nrblk]>.pos-blk-h'); if(h){ e.stopPropagation(); var b=h.parentElement; b.classList.toggle('open'); window._nRentaOpen[b.getAttribute('data-nrblk')]=b.classList.contains('open'); }
  },true);

  /* Plusvalía en € y en % en columnas separadas (Carlos, 28-oct) */
  function partirPlusvalia(root){
    root.querySelectorAll('[data-nv="tabla"] table.mt-tbl').forEach(function(t){
      var ths=[].slice.call(t.querySelectorAll('thead th')), ix=-1; ths.forEach(function(th,i){ if(/^\s*Plusval[ií]a\s*$/.test(th.textContent)) ix=i; }); if(ix<0) return;
      var nt=document.createElement('th'); nt.textContent='%'; nt.className='n-pcth'; ths[ix].after(nt);
      t.querySelectorAll('tbody tr').forEach(function(tr){ var c=tr.children; if(c.length===1&&c[0].hasAttribute('colspan')){ c[0].colSpan=(+c[0].colSpan||1)+1; return; }
        var td=c[ix]; if(!td) return; var nd=document.createElement('td'); nd.className='n-pctd'; var pill=td.querySelector('.mt-pill'); if(pill) nd.appendChild(pill);
        else { var m=td.innerHTML.match(/\s*\(?([+\-−]?\d[\d.,]*\s*%)\)?\s*$/); if(m){ td.innerHTML=td.innerHTML.slice(0,m.index); nd.textContent=m[1]; } }
        td.after(nd); });
    });
  }

  /* ---------- 5. De dónde viene el crecimiento ---------- */
  function montarCrec(){
    var slot=document.getElementById('nCrecSlot'), at=document.getElementById('blkAtrib'); if(!slot||!at) return;
    var b=document.createElement('div'); b.className='pos-blk'+(window._nRentaOpen.crec?' open':''); b.setAttribute('data-nrblk','crec');
    b.innerHTML='<div class="pos-blk-h"><span class="arw">▶</span><span class="bt">🔍 De dónde viene el crecimiento</span><span class="bsum">dinero nuevo que aportaste, dividendos cobrados y lo que hizo el mercado</span></div><div class="pos-blk-b"><div class="renta-pad"></div></div>';
    slot.replaceWith(b); b.querySelector('.renta-pad').appendChild(at); at.style.marginTop='0';
    var vh=at.querySelector('.vhero'); if(vh) vh.style.display='none';
  }
  window._nCrecVista=window._nCrecVista||'cascada';
  function atribActual(d){
    var nowY=new Date().getFullYear(), A=null, tit='';
    if(atribSel.modo==='ytd'){ A=atribucionRango(nowY*100+1,nowY*100+12); tit='Valor al empezar '+nowY; }
    else if(atribSel.modo==='anio'&&atribSel.anio){ A=atribucionRango(atribSel.anio*100+1,atribSel.anio*100+12); tit='Valor al empezar '+atribSel.anio; }
    else if(atribSel.modo==='todo'){ A=_atribFrom(_evoState(d,null),_evoState(d,d.labels.length-1)); tit='Valor al empezar'; }
    else if(atribSel.modo==='rango'&&atribSel.desde&&atribSel.hasta){ A=atribucionRango(+atribSel.desde.slice(0,4)*100+(+atribSel.desde.slice(5,7)),+atribSel.hasta.slice(0,4)*100+(+atribSel.hasta.slice(5,7))); tit='Valor el '+ddmmyyyy(atribSel.desde); }
    else { A=crecimientoAtribucion(12); tit='Valor hace 12 meses'; }
    return {A:A,tit:tit};
  }
  function barra(lb,ini,ancho,max,col,txt,cls){ var l=max?ini/max*100:0, w=max?Math.max(0.6,ancho/max*100):0;
    return '<div class="n-cas"><span class="lb">'+lb+'</span><div class="tr"><i style="left:'+l.toFixed(2)+'%;width:'+w.toFixed(2)+'%;background:'+col+'"></i></div><b class="'+(cls||'')+'" style="color:'+col+'">'+txt+'</b></div>'; }
  function cascada(A,tit){
    var ef=A.aportacion-A.dividendos, vi=num(A.valIni), vf=num(A.valFin), pasos=[['Aportaciones (dinero nuevo)',ef,'#2563EB'],['Dividendos reinvertidos',A.dividendos,'#16A34A'],['Mercado (revalorización)',A.revaloriz,null]];
    var run=vi, mx=Math.max(vi,vf), mn=0; pasos.forEach(function(p){ run+=p[1]; mx=Math.max(mx,run); });
    var h=barra(tit,0,vi,mx,'#64748B',fmt(vi)); run=vi;
    pasos.forEach(function(p){ var a=run, b=run+p[1], col=p[2]||(p[1]>=0?'#16A34A':'#DC2626'); h+=barra(p[0],Math.min(a,b),Math.abs(p[1]),mx,col,sg(p[1])); run=b; });
    h+=barra('Valor hoy',0,vf,mx,'#1F4A9A',fmt(vf));
    return h+'<div class="n-cas-n">Tu cartera pasó de <b>'+fmt(vi)+'</b> a <b>'+fmt(vf)+'</b>: <b style="color:#2563EB">'+sg(ef)+'</b> de dinero nuevo de tu bolsillo; el resto lo generó la cartera sola: dividendos <b style="color:#16A34A">'+sg(A.dividendos)+'</b> + mercado <b>'+sg(A.revaloriz)+'</b> = retorno <b>'+sg(A.retorno)+'</b>.</div>';
  }
  function porPosicion(){
    var RE=rentabilidadEmpresas(renderAtribucion); if(!RE||RE.empty||RE.loading) return '<div class="muted">Sin posiciones o cargando cotizaciones…</div>';
    var tc=RE.rows.reduce(function(s,r){return s+r.coste;},0)||1, V=RE.rows.map(function(r){ var e=r.pl+r.divCob; return {t:r.t,e:e,pp:e/tc*100}; }).sort(function(a,b){return b.pp-a.pp;});
    var tot=V.reduce(function(s,x){return s+x.pp;},0), mx=Math.max.apply(null,V.map(function(x){return Math.abs(x.pp);}))||1;
    return '<div class="n-cas-t">Contribución de cada posición al retorno total (<b>'+(tot>=0?'+':'')+tot.toFixed(1).replace('.',',')+' %</b> con dividendos), en puntos y en € de balance</div>'+
      V.map(function(x){ var c=x.pp>=0?'#16A34A':'#DC2626'; return '<div class="n-pp"><b data-ficha="'+x.t+'">'+x.t+'</b><div class="tr"><i style="width:'+(Math.abs(x.pp)/mx*100).toFixed(1)+'%;background:'+c+'"></i></div><span style="color:'+c+'">'+(x.pp>=0?'+':'')+x.pp.toFixed(1).replace('.',',')+' pp</span><em>'+sg(x.e)+'</em></div>'; }).join('')+
      '<div class="n-cas-n">Revela si tu resultado depende de uno o dos nombres y ayuda a decidir si tomar beneficios o reequilibrar.</div>';
  }
  function porAnio(d){
    var ys=[]; d.labels.forEach(function(l){ var y=+l.slice(0,4); if(ys.indexOf(y)<0) ys.push(y); });
    var rows='', T={e:0,dv:0,m:0}; ys.forEach(function(y){ var A=atribucionRango(y*100+1,y*100+12); if(!A) return; var ef=A.aportacion-A.dividendos; T.e+=ef; T.dv+=A.dividendos; T.m+=A.revaloriz;
      var c=function(v){ return '<td class="r" style="color:'+(v>=0?'#15803D':'#B91C1C')+'">'+sg(v)+'</td>'; };
      rows+='<tr><td><b>'+y+'</b></td><td class="r">'+sg(ef)+'</td>'+c(A.dividendos)+c(A.revaloriz)+c(A.retorno)+'<td class="r"><b>'+sg(A.crecValor)+'</b></td></tr>'; });
    return '<div class="n-cas-t">Efectivo nuevo + Dividendo reinvertido + Mercado = crecimiento del valor de cada año. La suma reconstruye el valor actual.</div>'+
      '<div style="overflow-x:auto"><table class="n-tab"><thead><tr><th>Año</th><th class="r">Efectivo nuevo</th><th class="r">Dividendo</th><th class="r">Mercado</th><th class="r">Retorno</th><th class="r">Crec. valor</th></tr></thead><tbody>'+rows+'</tbody>'+
      '<tfoot><tr><td>Total</td><td class="r">'+sg(T.e)+'</td><td class="r">'+sg(T.dv)+'</td><td class="r">'+sg(T.m)+'</td><td class="r">'+sg(T.dv+T.m)+'</td><td class="r">'+sg(T.e+T.dv+T.m)+'</td></tr></tfoot></table></div>';
  }
  if(typeof renderAtribucion==='function'){ var oA=renderAtribucion; renderAtribucion=function(){ oA.apply(this,arguments);
    try{ var el=document.getElementById('atribBody'); if(!el) return; var kp=document.getElementById('atribKpis'); if(kp) kp.style.display='none';
      var at=document.getElementById('blkAtrib'); if(at){ at.classList.add('n-atrib'); }
      var d=carteraEvolData(renderAtribucion); if(!d||!d.ok) return;
      var X=atribActual(d); if(!X.A) return;
      var L={cascada:'Cascada',contrib:'Por posición',anual:'Por año'};
      var seg='<div class="n-seg n-vseg">'+Object.keys(L).map(function(k){ return '<button data-ncrec="'+k+'" class="'+(window._nCrecVista===k?'on':'')+'">'+L[k]+'</button>'; }).join('')+'</div>';
      var V={cascada:cascada(X.A,X.tit),contrib:porPosicion(),anual:porAnio(d)};
      el.innerHTML=seg+Object.keys(L).map(function(k){ return '<div data-ncv="'+k+'"'+(k===window._nCrecVista?'':' style="display:none"')+'>'+V[k]+'</div>'; }).join('');
    }catch(e){ console.error('n-crec',e); } };
    document.addEventListener('click',function(e){ var v=e.target.closest&&e.target.closest('[data-ncrec]'); if(!v) return; window._nCrecVista=v.getAttribute('data-ncrec'); var el=document.getElementById('atribBody'); el.querySelectorAll('[data-ncrec]').forEach(function(b){b.classList.toggle('on',b===v);}); el.querySelectorAll('[data-ncv]').forEach(function(x){ x.style.display=x.getAttribute('data-ncv')===window._nCrecVista?'':'none'; }); });
  }
})();
