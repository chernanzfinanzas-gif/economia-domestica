/* APP NUEVA · INTERESES DEL FONDO R4 COMO INGRESO (03-dic-2026).
   POR QUE. El Foncuenta no paga intereses: van dentro del valor de la participacion y se cobran
   cuando R4 vende participaciones (para comprar acciones o pagar la custodia). El extracto de R4
   ya da, por FIFO, la ganancia de cada reembolso (r4ExtCalc → ventas), pero solo se enseñaba en
   la tarjeta del fondo: nunca llegaba a los ingresos, ni al ahorro, ni al ingreso pasivo.
   Al 12-oct-2026 faltaban 8 de los 9 reembolsos del año (Carlos apuntó uno a mano: 21,11 €).

   QUE HACE. Por cada reembolso del extracto guardado crea UN movimiento de ingreso con la
   ganancia NETA (bruta − retención 19 %), en la fecha de la venta, partida «Intereses fondo R4».
   Neto porque así apunta Carlos sus ingresos; la retención la compensa la devolución de Hacienda.
   · Los movimientos van marcados auto:'r4int' y se REHACEN desde el extracto en cada carga y al
     guardar un extracto nuevo. Editarlos a mano no sirve: se recalculan.
   · Si ya hay un ingreso apuntado a mano por el mismo importe (±0,02 €) entre 0 y 10 días después
     de la venta, NO se crea otro: ese apunte manual se pasa a la partida «Intereses fondo R4».
   · Partida PROPIA y no «Intereses Banco»: Fiscalidad ya suma el Foncuenta por su lado y además
     suma «Intereses Banco»; ahí estaba contado dos veces.
   · Se recalcula al cargar la app y antes de cada guardado (cubre las tres vías por las que entra
     un extracto). Sin extracto guardado no hace nada (y no borra lo ya creado).                            */
(function(){
  var CAT_NOM='Intereses fondo R4', CAT_ID='cR4int', MARCA='r4int';
  function r2(x){ return Math.round(x*100)/100; }
  function dias(a,b){ var f=function(s){ var p=s.split('-'); return Date.UTC(+p[0],+p[1]-1,+p[2])/86400000; }; return f(b)-f(a); }
  function dd(s){ var p=s.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; }
  function categoria(){
    DB.categorias=DB.categorias||[];
    var c=DB.categorias.filter(function(x){ return x.nombre===CAT_NOM; })[0];
    if(!c){ c={id:CAT_ID, grupo:'Ingresos', nombre:CAT_NOM, tipo:'ingreso'}; DB.categorias.push(c); }
    return c.id;
  }
  function sincroniza(){
    if(!DB || !DB.easyExtracto || !DB.easyExtracto.movs || !DB.easyExtracto.movs.length) return false;
    if(typeof r4ExtCalc!=='function') return false;
    var calc=r4ExtCalc(DB.easyExtracto.movs); if(!calc || !calc.ventas) return false;
    DB.movimientos=DB.movimientos||[];
    var antes=JSON.stringify(DB.movimientos.filter(function(m){ return m.auto===MARCA; }))+'|'+
              DB.movimientos.filter(function(m){ return m.r4intManual; }).map(function(m){ return m.id+m.categoriaId; }).join();
    var nCat=(DB.categorias||[]).length;
    var catId=categoria();
    var resto=DB.movimientos.filter(function(m){ return m.auto!==MARCA; });
    var usados={}, nuevos=[];
    calc.ventas.forEach(function(v,i){
      var neto=r2(v.neta); if(!(neto>=0.01)) return;
      /* ¿apuntado ya a mano? */
      var man=resto.filter(function(m){ return !usados[m.id] && m.tipo==='ingreso' && m.fecha && !m.reemb &&
                 Math.abs((+m.importe||0)-neto)<=0.02 && dias(v.fecha,m.fecha)>=0 && dias(v.fecha,m.fecha)<=10; })[0];
      if(man){ usados[man.id]=1; man.r4intManual=v.fecha; if(man.categoriaId!==catId) man.categoriaId=catId; return; }
      nuevos.push({ id:'r4int-'+v.fecha+'-'+i, fecha:v.fecha, concepto:'Interés Foncuenta R4 (neto)', comercio:'Renta 4',
        detalle:'Reembolso del '+dd(v.fecha)+' · ganancia '+r2(v.bruta).toFixed(2).replace('.',',')+' € − retención '+r2(v.reten).toFixed(2).replace('.',',')+' €',
        categoriaId:catId, titular:'Dos', tipo:'ingreso', importe:neto, reemb:false, conc:true, concF:v.fecha,
        auto:MARCA, nota:'Automático: sale del extracto de Renta 4 y se recalcula solo. No lo edites.' });
    });
    DB.movimientos=resto.concat(nuevos);
    var despues=JSON.stringify(nuevos)+'|'+DB.movimientos.filter(function(m){ return m.r4intManual; }).map(function(m){ return m.id+m.categoriaId; }).join();
    var cambio = despues!==antes || (DB.categorias||[]).length!==nCat;
    if(cambio) console.log('[r4 intereses] '+nuevos.length+' ingresos automáticos · '+Object.keys(usados).length+' ya apuntados a mano');
    return cambio;
  }
  window.r4InteresesSincroniza=sincroniza;
  if(typeof afterLoad==='function'){
    var oAL=afterLoad;
    afterLoad=function(){
      var c=false; try{ c=sincroniza(); }catch(e){ console.warn('[r4 intereses]',e); }
      var r=oAL.apply(this,arguments);
      if(c && typeof scheduleSave==='function') scheduleSave();
      return r;
    };
  }
  /* Antes de CADA guardado: el extracto entra por tres sitios (pegarlo en «Ver qué sale», la
     reconstrucción del Fondo R4 y el importador de Excel) y los tres acaban guardando. Así los
     intereses salen en el momento, venga por donde venga. Sin cambios en el extracto no hace nada. */
  if(typeof saveNow==='function'){
    var oSv=saveNow;
    saveNow=function(){ try{ sincroniza(); }catch(e){ console.warn('[r4 intereses]',e); } return oSv.apply(this,arguments); };
  }
  if(typeof r4ExtAplicar==='function'){
    var oAp=r4ExtAplicar;
    r4ExtAplicar=function(){
      var r=oAp.apply(this,arguments);
      try{ if(sincroniza()){ if(typeof scheduleSave==='function') scheduleSave(); if(typeof renderAll==='function') renderAll(); } }catch(e){ console.warn('[r4 intereses]',e); }
      return r;
    };
  }
})();
