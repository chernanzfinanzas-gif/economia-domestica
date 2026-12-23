/* APP NUEVA · Finanzas → Presupuesto (boceto 28-oct v3, cerrado por Carlos 15:39):
   la organización de hoy, con 4 ventanas de control arriba:
   Partidas que se pasan (mes en curso) · Último mes cerrado · Mes en curso (con la raya del ritmo) · Ahorro del año frente al objetivo. */
/* [23-dic-2026 · Carlos: «presupuesto el dividendo como una cantidad al mes que sale de dividir la previsión total entre 12…
   en Mi Cartera Dividendos hay una tabla que incluye lo que se prevé de cada empresa (sumando la devolución de Hacienda
   prevista) y se podría usar para saber la disponibilidad mensual de forma más acertada»; y «del mismo modo he prorrateado las
   pagas extras, pero cobro la de junio las dos juntas, una (la mía) en noviembre y otra (la de Susana) en diciembre»]
   REPARTO POR MESES de dos ingresos del presupuesto (el resto sigue siendo 1/12 de lo anual):
   · Dividendos  → el mes a mes de la previsión de Mi Cartera › Dividendos (calDivMesAnio: neto + devolución de Hacienda en
     abril). El total del año es el de esa previsión; la cantidad escrita en la partida deja de usarse. Si la previsión aún
     no ha cargado (dividendos.json), se usa la cantidad escrita, como antes.
   · Pagas Extra → junio = las dos pagas; noviembre = la de Carlos; diciembre = la de Susana. Cada paga vale lo que la nómina
     mensual de su titular en el presupuesto del año, ajustado para que el total sea lo que dice la partida. */
var _presRepC={t:0,v:{}};
function _presNomCat(n){ n=(n||'').toLowerCase(); return (DB.categorias||[]).filter(function(c){ return (c.nombre||'').toLowerCase()===n; })[0]; }
function presRepartoMeses(p){
  if(!p||typeof catById!=='function') return null; var c=catById(p.categoriaId); if(!c||c.tipo!=='ingreso') return null;
  var n=(c.nombre||'').toLowerCase(), y=(typeof pAnio==='function')?pAnio(p):p.anio, now=Date.now();
  if(now-_presRepC.t>4000){ _presRepC={t:now,v:{}}; }
  var k=n+'|'+y; if(k in _presRepC.v) return _presRepC.v[k];
  var r=null;
  try{
    if(n==='dividendos'){
      /* [23-dic-2026 · Carlos 20:40: «deberíamos dejar una foto del presupuesto previsto hoy, aunque luego cambie con el tiempo y
         los anuncios de las empresas»] El presupuesto de un año FUTURO se fija con una foto de la previsión (p.fotoDiv = {fecha, m[12]})
         la primera vez que se calcula; desde entonces manda la foto, aunque la previsión cambie. «Rehacer la foto» la renueva.
         Un año ya en curso o pasado sin foto sigue con la previsión viva (como antes). */
      var vivo=null;
      if(typeof calDivMesAnio==='function' && typeof _evoData!=='undefined' && _evoData && (_evoData.empresas||[]).length){
        var a=calDivMesAnio(y); if(a && a.netoConIrpf && a.netoConIrpf.reduce(function(s,v){return s+v;},0)>0) vivo=a.netoConIrpf.slice(); }
      if(p.fotoDiv && p.fotoDiv.m && p.fotoDiv.m.length===12) r={m:p.fotoDiv.m.slice(), fuente:'foto', fecha:p.fotoDiv.fecha, vivo:vivo};
      else if(vivo){
        if(y>new Date().getFullYear()){ var h=new Date(); p.fotoDiv={fecha:h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0')+'-'+String(h.getDate()).padStart(2,'0'), m:vivo.map(function(v){return Math.round(v*100)/100;})};
          if(typeof scheduleSave==='function') setTimeout(scheduleSave,0);
          r={m:p.fotoDiv.m.slice(), fuente:'foto', fecha:p.fotoDiv.fecha, vivo:vivo}; }
        else r={m:vivo, fuente:'div'};
      }
    } else if(n==='pagas extra'){
      var tot=_presMensualBase(p)*12;
      if(tot>0){ var pc=_presNomCat('Nómina Carlos'), ps=_presNomCat('Nómina Susana');
        var nc=pc&&presFor(pc.id,y)?_presMensualBase(presFor(pc.id,y)):0, ns=ps&&presFor(ps.id,y)?_presMensualBase(presFor(ps.id,y)):0;
        var m=new Array(12).fill(0);
        if(nc+ns>0){ var f=tot/(2*(nc+ns)); m[5]=(nc+ns)*f; m[10]=nc*f; m[11]=ns*f; } else { m[5]=tot/2; m[10]=tot/4; m[11]=tot/4; }
        r={m:m, fuente:'pagas'}; }
    }
  }catch(e){ r=null; }
  _presRepC.v[k]=r; return r;
}
var _presMensualBase=mensual;
mensual=function(p){ var r=presRepartoMeses(p); return r ? r.m.reduce(function(s,v){return s+v;},0)/12 : _presMensualBase(p); };
/* presupuesto de una partida en un mes concreto (m0 = 0..11) */
function presMesDe(p,y,m0){ if(!p) return 0; var r=presRepartoMeses(p); return r ? (r.m[m0]||0) : mensual(p); }
(function(){
  if(typeof renderPres!=='function') return;
  var MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  function ym(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); }
  function cats(){ var m={}; (DB.categorias||[]).forEach(function(c){ m[c.id]=c; }); return m; }
  /* presupuesto mensual por categoría de un año */
  function presMes(y,m0){ var C=cats(), g={}, ing=0, gas=0; (DB.presupuesto||[]).forEach(function(p){ if(pAnio(p)!==y) return; var c=C[p.categoriaId]; if(!c) return; var v=(m0==null)?mensual(p):presMesDe(p,y,m0);
      if(c.tipo==='gasto'){ g[c.id]=(g[c.id]||0)+v; gas+=v; } else if(c.tipo==='ingreso') ing+=v; }); return {porCat:g, ing:ing, gas:gas}; }
  /* real de un mes (yyyy-mm) por categoría */
  function realMes(k){ var g={}, ing=0, gas=0, cd=_presNomCat('Dividendos'), divBanco=0; (DB.movimientos||[]).forEach(function(m){ if((m.fecha||'').slice(0,7)!==k) return; var e=_movBudget(m); ing+=e.ing; gas+=e.gas; if(cd&&m.categoriaId===cd.id) divBanco+=e.ing; if(e.gas) g[m.categoriaId]=(g[m.categoriaId]||0)+e.gas; });
    /* [23-dic-2026] dividendos cobrados de las dos carteras + Hacienda (calDivCobradoMes) en lugar de los apuntes del banco */
    if(cd && typeof calDivCobradoMes==='function'){ try{ var dm=calDivCobradoMes(+k.slice(0,4))[(+k.slice(5,7))-1]||0; ing+=dm-divBanco; }catch(e){} }
    return {porCat:g, ing:ing, gas:gas}; }
  function pc(x){ return Math.round(x*100)+' %'; }
  function kpis(){
    var hoy=new Date(), y=hoy.getFullYear(), kAct=ym(hoy), ant=new Date(y,hoy.getMonth()-1,1), kAnt=ym(ant);
    var P=presMes(y,hoy.getMonth()), Pant=presMes(ant.getFullYear(),ant.getMonth()), Pa=presMes(y), C=cats();   /* [23-dic] P y Pant = ese mes; Pa = media del año */
    var Ra=realMes(kAct), Rp=realMes(kAnt);
    /* 1 · partidas que se pasan */
    var over=[]; Object.keys(P.porCat).forEach(function(id){ var b=P.porCat[id], r=Ra.porCat[id]||0; if(b>0&&r>b+0.005) over.push({n:(C[id]||{}).nombre||'—',e:r-b}); });
    over.sort(function(a,b){return b.e-a.e;}); var nPart=Object.keys(P.porCat).filter(function(id){return P.porCat[id]>0;}).length, exc=over.reduce(function(s,o){return s+o.e;},0);
    var k1=nKpi({c:over.length?'#DC2626':'#16A34A',bg:over.length?'#FEE2E2':'#DCFCE7',ic:'🚨',t:'Partidas que se pasan',pill:MES[hoy.getMonth()],
      v:over.length+' <span style="font-size:15px;color:#5B6B7C;font-weight:600">de '+nPart+' partidas</span>',s:over.length?('exceso total <b class="n-neg">+'+fmt(exc)+'</b> sobre lo presupuestado'):'ninguna por encima de lo presupuestado',
      p:over.slice(0,3).map(function(o){return o.n+' +'+fmt(o.e);}).join(' · ')+(over.length?' · pulsa para el desglose':'')});
    /* 2 · último mes cerrado */
    var dif=Pant.gas-Rp.gas, aho=Rp.ing-Rp.gas, ahoP=Pant.ing-Pant.gas;
    var k2=nKpi({c:'#1F4A9A',bg:'#EAF1FD',ic:'📅',t:MES[ant.getMonth()].charAt(0).toUpperCase()+MES[ant.getMonth()].slice(1)+' · cerrado',pill:(dif>=0?'✓ '+fmt(dif)+' bajo':fmt(-dif)+' sobre'),pillCls:dif>=0?'up':'dn',
      v:fmt(Rp.gas),s:'gastado de <b>'+fmt(Pant.gas)+'</b> presupuestados ('+(Pant.gas?pc(Rp.gas/Pant.gas):'—')+')',p:'ingresos '+fmt(Rp.ing)+' de '+fmt(Pant.ing)+' · ahorro '+fmt(aho)+' (previsto '+fmt(ahoP)+')'});
    /* 3 · mes en curso, con el ritmo */
    var dia=hoy.getDate(), dm=new Date(y,hoy.getMonth()+1,0).getDate(), ritmo=dia/dm, uso=P.gas?Ra.gas/P.gas:0;
    var barra='<span style="display:block;position:relative;height:8px;border-radius:99px;background:#EEF1F5;margin-top:6px"><i style="position:absolute;left:0;top:0;bottom:0;width:'+Math.min(100,uso*100).toFixed(1)+'%;border-radius:99px;background:'+(uso>ritmo?'#DC2626':'#16A34A')+'"></i><i style="position:absolute;top:-3px;bottom:-3px;width:2px;background:#142231;left:'+(ritmo*100).toFixed(1)+'%"></i></span>';
    var k3=nKpi({c:'#0D9488',bg:'#CCFBF1',ic:'⏱️',t:MES[hoy.getMonth()].charAt(0).toUpperCase()+MES[hoy.getMonth()].slice(1)+' · en curso',pill:'día '+dia+' de '+dm,
      v:fmt(Ra.gas),s:'gastado de <b>'+fmt(P.gas)+'</b> ('+pc(uso)+') · quedan '+fmt(P.gas-Ra.gas)+barra,p:'raya = lo que tocaría a día de hoy ('+pc(ritmo)+'): '+(uso>ritmo?'vas por encima del ritmo':'vas por debajo del ritmo')});
    /* 4 · ahorro del año */
    var ingY=0,gasY=0; for(var m=0;m<=hoy.getMonth();m++){ var r=realMes(y+'-'+String(m+1).padStart(2,'0')); ingY+=r.ing; gasY+=r.gas; }
    var ahoY=ingY-gasY, prevY=(Pa.ing-Pa.gas)*12, tasa=ingY?ahoY/ingY:null, tasaObj=Pa.ing?(Pa.ing-Pa.gas)/Pa.ing:null, sobre=tasa!=null&&tasaObj!=null&&tasa>=tasaObj;
    var k4=nKpi({c:'#16A34A',bg:'#DCFCE7',ic:'🐖',t:'Ahorro del año',pill:sobre?'▲ sobre objetivo':'▼ bajo objetivo',pillCls:sobre?'up':'dn',
      v:fmt(ahoY),s:'de <b>'+fmt(prevY)+'</b> previstos en el año ('+(prevY>0?pc(ahoY/prevY):'—')+')',p:'tasa de ahorro '+(tasa!=null?(tasa*100).toFixed(1).replace('.',',')+' %':'—')+' · objetivo '+(tasaObj!=null?(tasaObj*100).toFixed(1).replace('.',',')+' %':'—')});
    return '<div class="n-ctrl" id="nPresK"><div data-npk="over">'+k1+'</div><div>'+k2+'</div><div>'+k3+'</div><div>'+k4+'</div></div>';
  }
  function poner(){ try{
    var v=document.getElementById('view-presupuesto'), st=document.getElementById('presSubtabs'); if(!v||!st) return;
    var old=document.getElementById('nPresK'); if(old) old.remove();
    st.insertAdjacentHTML('beforebegin',kpis());
  }catch(e){ console.error('n-presupuesto',e); } }
  if(typeof _presFicha==='function'){ var _of=_presFicha; _presFicha=function(c,y){ var h=_of.apply(this,arguments); try{
      var r=presRepartoMeses(presFor(c.id,y)); if(!r) return h;
      var M=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'], top=r.m.map(function(v,i){return {v:v,i:i};}).filter(function(x){return x.v>=1;});
      var S=function(a){ return a.reduce(function(s,v){return s+v;},0); }, txt;
      if(r.fuente==='foto'){ var fF=(''+r.fecha).split('-'); txt='Foto de la previsión del '+(+fF[2])+'-'+M[(+fF[1])-1]+'-'+fF[0]+': '+fmt(S(r.m))+'/año, mes a mes (la cantidad escrita no se usa)';
        if(r.vivo){ var d=S(r.vivo)-S(r.m); txt+=' · previsión de hoy '+fmt(S(r.vivo))+(Math.abs(d)>=1?' ('+(d>0?'+':'−')+fmt(Math.abs(d))+')':' (igual)'); }
        txt+=' <button class="btn ghost sm" data-presfotodiv="'+c.id+'|'+y+'" title="Sustituye la foto por la previsión de hoy">Rehacer la foto</button>'; }
      else if(r.fuente==='div') txt='Previsión de Mi Cartera, mes a mes: '+fmt(S(r.m))+'/año (la cantidad escrita no se usa)';
      else txt='Se cobra en '+top.map(function(x){return M[x.i]+' '+fmt(x.v);}).join(' · ');
      return h.replace('/mes</span>','/mes</span><div class="par-anual" title="Reparto por meses">'+txt+'</div>');
    }catch(e){ return h; } }; }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-presfotodiv]'); if(!b) return; e.stopPropagation(); e.preventDefault();
    var a=b.getAttribute('data-presfotodiv').split('|'), p=presFor(a[0],+a[1]); if(!p) return;
    if(!confirm('¿Sustituir la foto del presupuesto de dividendos '+a[1]+' por la previsión de hoy?')) return;
    delete p.fotoDiv; _presRepC={t:0,v:{}}; var r=presRepartoMeses(p);
    if(r && r.fuente==='div'){ var h=new Date(); p.fotoDiv={fecha:h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0')+'-'+String(h.getDate()).padStart(2,'0'), m:r.m.map(function(v){return Math.round(v*100)/100;})}; _presRepC={t:0,v:{}}; } if(typeof scheduleSave==='function') scheduleSave(); renderPres(); },true);
  var o=renderPres; renderPres=function(){ o.apply(this,arguments); poner(); };
  if(typeof renderPresDesglose==='function'){ var od=renderPresDesglose; renderPresDesglose=function(){ od.apply(this,arguments); if(!document.getElementById('nPresK')) poner(); }; }
  document.addEventListener('click',function(e){ var k=e.target.closest&&e.target.closest('#nPresK [data-npk="over"]'); if(!k) return; var b=document.querySelector('#presSubtabs [data-ptab="desglose"]'); if(b) b.click(); });
})();
