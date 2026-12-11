/* APP NUEVA · Movimientos · IMPORTAR EXTRACTOS DEL BANCO (31-oct-2026, Carlos: «vamos a hacer primero movimientos, que me da mucho trabajo anotarlos»)
   Lee los Excel que descargas de ING (cuenta y tarjeta de crédito) y de Santander (cuenta). El de Renta 4 no entra aquí (decisión de Carlos:
   sirve solo para la caja del bróker).
   Con cada línea del banco:
     1. YA APUNTADA → si casa con un movimiento tuyo (mismo importe, ±6 días; o dos cargos del mismo día que suman uno tuyo, o dos tuyos
        que suman un cargo) se marca «cuadra con el extracto» (conc) y se aprende cómo lo clasificaste.
     2. TRASPASO → recibos de Renta 4, cargo mensual de la tarjeta, retiradas de cajero, compras anuladas: no son gasto, no se apuntan.
     3. NUEVA → se propone con categoría, titular y concepto aprendidos de cómo apuntaste antes ese comercio; tú corriges y «Apuntar».
        «No apuntar» la aparta para siempre (p. ej. el tren que luego te devolvieron por Bizum).
   Lo ya decidido se recuerda (DB.bancoVistos) y no se vuelve a proponer al subir otra vez el mismo extracto.
   También guarda el último saldo de cada cuenta (DB.bancoSaldos), para la futura tarjeta «Efectivo en cuentas». */
(function(){
  if(window._nimp) return; window._nimp=true;
  var LIB='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  var CTA={ING:'ING cuenta',INGN:'ING Naranja',INGV:'ING valores',TARJ:'ING tarjeta',SAN:'Santander',R4:'Renta 4'};
  var BANCOS=['ING','INGN','INGV','SAN'];   /* cuentas con saldo en su extracto */
  function cargarLib(){ return new Promise(function(ok,ko){ if(window.XLSX) return ok(); var s=document.createElement('script'); s.src=LIB; s.onload=function(){ ok(); }; s.onerror=function(){ ko(new Error('no se pudo cargar el lector de Excel')); }; document.head.appendChild(s); }); }
  function E(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function hoy(){ var d=new Date(); d=new Date(d.getTime()-d.getTimezoneOffset()*6e4); return d.toISOString().slice(0,10); }
  function addD(f,n){ var d=new Date(f+'T12:00:00'); d.setDate(d.getDate()+n); return d._isoL(); }
  function dias(a,b){ return Math.round(Math.abs(new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/864e5); }
  function nn(x){ if(typeof x==='number') return x; var s=String(x||'').replace(/[^\d,.\-]/g,''); if(/,\d{1,2}$/.test(s)) s=s.replace(/\./g,'').replace(',','.'); var v=parseFloat(s); return isNaN(v)?null:v; }
  function serial(v){ if(typeof v==='number'){ var d=new Date(Date.UTC(1899,11,30)+Math.round(v)*864e5); return d._isoL(); }
    var m=/^(\d{2})\/(\d{2})\/(\d{4})/.exec(String(v||'').trim()); return m?m[3]+'-'+m[2]+'-'+m[1]:null; }
  function r2(x){ return Math.round(x*100)/100; }
  function sinAc(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
  function hash(s){ var h=5381; for(var i=0;i<s.length;i++){ h=((h<<5)+h+s.charCodeAt(i))|0; } return (h>>>0).toString(36); }

  /* ---------- lectura ---------- */
  function filas(wb,n){ var ws=wb.Sheets[n]; return ws?XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''}):[]; }
  function leer(buf,nombre){
    var wb=XLSX.read(buf,{type:'array'}), N=wb.SheetNames, out={fichero:nombre,lineas:[],tipo:null};
    /* 3-nov-2026 (Carlos: «que rellene foncuenta, movimientos y caja bróker»): Excel «extractosFndIntegrados…» de R4, hoja «Operaciones».
       Trae cada suscripción y reembolso del Foncuenta con sus participaciones, valor liquidativo y retención, y la valoración de hoy. */
    if(N.indexOf('Operaciones')>=0){ var RF=filas(wb,'Operaciones');
      if(RF.some(function(r){ return /EXTRACTOS DE FONDOS INTEGRADOS/i.test(String(r[0]||'')); })){ out.tipo='R4F'; out.fmovs=[]; var enF=false;
        RF.forEach(function(r){ var c0=String(r[0]||'').trim();
          if(/FONCUENTA/i.test(c0)){ enF=true; return; } if(/^RENTA 4 |^VALORACI/i.test(sinAc(c0).toUpperCase())){ enF=false; return; } if(!enF) return;
          var f=serial(r[0]); if(!f) return; var con=sinAc(String(r[1]||'')).toUpperCase();
          var t=/^VALORACI/.test(con)?'valoracion':/^SUSCRIPCI/.test(con)?'suscripcion':/^REEMBOLSO/.test(con)?'reembolso':/^SALDO ANT/.test(con)?'saldo':null; if(!t) return;
          out.fmovs.push({fecha:f,tipo:t,part:nn(r[2])||0,vl:nn(r[3])||0,bruto:nn(r[4])||0,reten:nn(r[6])||0,efectivo:nn(r[8])||0}); });
        return out; } }
    if(N.indexOf('Rdos.')>=0||N.indexOf('Saldo en Divisa')>=0){ out.tipo='R4'; out.r4=[];
      try{ if(typeof window.nR4XlsDesdeImport==='function') window.nR4XlsDesdeImport(buf,nombre); }catch(e){ console.warn('[importar] R4 para Fondo/Caja',e); }   /* solo para cotejar los recibos que pagan los bancos a R4 */
      out.r4cash=[]; filas(wb,'Saldo en Divisa').forEach(function(r){ var f=serial(r[0]), c=String(r[1]||'').toUpperCase(), im=nn(r[2]), sl=nn(r[3]); if(f&&im!=null&&/^(INGRESO RECIBO|TRANSF\. RECIBIDA)/.test(c)) out.r4.push({fecha:f,imp:im}); if(f&&sl!=null) out.r4cash.push({fecha:f,saldo:sl}); if(f&&im!=null) (out.r4l=out.r4l||[]).push({f:f,c:c,imp:im}); });
      out.lineas=r4Hechos(out.r4l||[]);
      filas(wb,'Fondos Inv.').forEach(function(r){ if(/FONCUENTA/i.test(String(r[0]||''))) out.r4fondo=nn(r[2]); });
      filas(wb,'Rdos.').forEach(function(r){ var m=/hasta (\d{2}\/\d{2}\/\d{4})/.exec(String(r[0]||'')); if(m) out.r4hasta=serial(m[1]); });
      return out; }
    for(var si=0;si<N.length;si++){ var R=filas(wb,N[si]);
      for(var i=0;i<Math.min(R.length,15);i++){ var h=R[i].map(function(c){ return String(c).trim().toUpperCase(); });
        if(h[0]==='F. VALOR'&&h.indexOf('SALDO (€)')>=0){
          var num4=''; for(var k0=0;k0<i;k0++){ var nc=String(R[k0][3]||'').replace(/\D/g,''); if(nc.length>=8){ num4=nc.slice(-4); break; } }
          for(var j=i+1;j<R.length;j++){ var r=R[j], f=serial(r[0]), im=nn(r[5]); if(!f||im==null) continue; out.lineas.push({src:'ING',f:f,txt:String(r[3]).trim(),imp:im,saldo:nn(r[6]),bcat:String(r[2]||r[1]||'').trim()}); }
          var BC=DB.bancoCuentas=DB.bancoCuentas||{}, src=BC[num4];
          if(!src){ var T=out.lineas.map(function(l){ return sinAc(l.txt); });
            src=T.some(function(t){ return /dividendo|comision de custodia|abono por evento/.test(t); })?'INGV':(T.length&&T.every(function(t){ return /intereses a tu favor|traspaso/.test(t); })?'INGN':'ING');
            if(num4) BC[num4]=src; }
          out.tipo=src; out.lineas.forEach(function(l){ l.src=src; });
          return out; }
        if(h[0]==='FECHA VALOR'&&h.indexOf('IMPORTE (€)')>=0){ out.tipo='TARJ'; var ci=h.indexOf('IMPORTE (€)'), ce=h.indexOf('ESTADO');
          for(var j2=i+1;j2<R.length;j2++){ var q=R[j2], f2=serial(q[0]), im2=nn(q[ci]); if(!f2||im2==null) continue; out.lineas.push({src:'TARJ',f:f2,txt:String(q[3]).trim(),imp:im2,saldo:null,bcat:String(q[2]||q[1]||'').trim(),est:ce>=0?String(q[ce]):''}); }
          return out; }
        if(h[0]==='FECHA OPERACIÓN'&&h[2]==='CONCEPTO'){ out.tipo='SAN';
          for(var k=0;k<i;k++){ if(String(R[k][2]).trim()==='Titular'&&R[k+1]) out.saldoCab=nn(R[k+1][3]); }
          for(var j3=i+1;j3<R.length;j3++){ var w=R[j3], f3=serial(w[0]), im3=nn(w[3]); if(!f3||im3==null) continue; out.lineas.push({src:'SAN',f:f3,txt:String(w[2]).trim(),imp:im3,saldo:nn(w[4]),bcat:''}); }
          return out; }
      } }
    throw new Error(nombre+': no reconozco este Excel (sirven los de movimientos de ING —cuenta o tarjeta—, el de Santander y los de Renta 4: patrimonio y extracto de fondos)');
  }
  /* 1-nov-2026 (Carlos): de R4 entran como movimientos los DIVIDENDOS (netos de comisión e IVA), la CUSTODIA (con su IVA) y la VENTA DE DERECHOS
     (neta de retención). Lo demás del extracto (recibos, Foncuenta, compras de acciones) no es gasto ni ingreso del hogar. */
  function r4Hechos(R){ var H=[], last=null, m;
    function tc(s){ return String(s||'').toLowerCase().replace(/\b\w/g,function(x){ return x.toUpperCase(); }); }
    R.forEach(function(l){ var c=l.c;
      if((m=/^DIVIDENDO DE (\d+) (.+)$/.exec(c))){ var nm=m[2].replace(/\s+\d\d\.\d\d$/,'').trim(), esD=/\.D$/.test(nm), base=nm.replace(/\.D$/,'');
        var V=(DB.valores||{})[base.toUpperCase()]; var bonita=(V&&V.nombre?V.nombre:tc(base)).replace(/,?\s*S\.?\s?A\.?$/i,'').trim();
        var prev=null; for(var i=H.length-1;i>=0&&H[i].f===l.f;i--){ if(H[i].k==='div'&&H[i].nm.slice(0,3)===base.slice(0,3)){ prev=H[i]; break; } }
        if(prev){ prev.imp+=l.imp; prev.bruto+=l.imp; if(!esD){ prev.nm=base; prev.txt='Dividendo de '+bonita; } last=prev; return; }   /* Iberdrola: IBE.D (scrip) + Iberdrola el mismo día = un dividendo */
        H.push(last={k:'div',f:l.f,nm:base,imp:l.imp,bruto:l.imp,ret:0,com:0,txt:'Dividendo de '+bonita,alts:['Dividendo de '+tc(base),'Dividendo de '+base]}); return; }
      if(/^(COMISION DVDO|IVA DIVIDENDO)/.test(c)){ var mm=/^COMISION DVDO \d+ (\S+)/.exec(c), d=null;
        for(var j=H.length-1;j>=0&&H[j].f===l.f;j--){ if(H[j].k==='div'&&(!mm||H[j].nm.slice(0,3)===mm[1].slice(0,3))){ d=H[j]; break; } }
        if(!d&&last&&last.k==='div'&&last.f===l.f) d=last; if(d){ d.imp+=l.imp; d.com+=-l.imp; return; } }
      /* 26-nov-2026 (Mapfre): R4 puede apuntar la retención del dividendo en una línea aparte, «RETENC. DESTINO DIV 10000 MAPFRE».
         Antes no se reconocía y el dividendo entraba sin restarla. Va con su dividendo (mismo día y nombre), como la comisión y el IVA. */
      if(/^RETENC(ION|\.)?\s*(DESTINO\s+)?(DIV|DVDO)/.test(c)){ var mr=/(?:DIV|DVDO)\S*\s+(?:\d+\s+)?(\S+)/.exec(c), dr=null;
        for(var j3=H.length-1;j3>=0&&H[j3].f===l.f;j3--){ if(H[j3].k==='div'&&(!mr||H[j3].nm.slice(0,3)===mr[1].slice(0,3))){ dr=H[j3]; break; } }
        if(!dr&&last&&last.k==='div'&&last.f===l.f) dr=last; if(dr){ dr.imp+=l.imp; dr.ret+=-l.imp; last=dr; return; } }
      if((m=/^VENTA DE (\d+) (\S+\.D)\b/.exec(c))){ var tkD=m[2].replace(/\.D$/,''), VD=(DB.valores||{})[tkD.toUpperCase()], nD=(VD&&VD.nombre?VD.nombre:tkD).replace(/,?\s*S\.?\s?A\.?$/i,'').trim();
        H.push(last={k:'der',f:l.f,imp:l.imp,txt:'Venta de '+m[1]+' derechos '+nD,tk:tkD.toUpperCase(),n:+m[1],bruto:l.imp,ret:0,alts:['Venta de '+m[1]+' derechos '+tkD,'Venta de '+m[1]+' derechos '+tkD.toUpperCase()]}); return; }
      if(/^RETENCION VENT DCHOS/.test(c)&&last&&last.k==='der'&&last.f===l.f){ last.imp+=l.imp; last.ret+=-l.imp; return; }
      if(/CUSTODIA/.test(c)){ if(last&&last.k==='cus'&&last.f===l.f){ last.imp+=l.imp; return; } H.push(last={k:'cus',f:l.f,imp:l.imp,txt:'Custodia Renta 4'}); return; }
      if(!/^(COMISION DVDO|IVA DIVIDENDO|RETENC)/.test(c)) last=null; });
    return H.map(function(h){ return {src:'R4',f:h.f,txt:h.txt,alts:h.alts||[],kt:h.k+' '+(h.tk||h.nm||'')+' '+(h.n||''),imp:r2(h.imp),saldo:null,bcat:h.k==='cus'?'R4 custodia':'R4 dividendo',r4k:h.k,
      r4der:h.k==='der'?{tk:h.tk,n:h.n,bruto:r2(h.bruto),ret:r2(h.ret)}:null,
      r4nota:h.k!=='div'?'':(h.ret>0.004?('Bruto '+fe2(h.bruto)+' € · retención '+fe2(h.ret)+' € · comisión e IVA '+fe2(h.com)+' €'):(h.com>0.004?('Comisión e IVA restados: '+fe2(h.com)+' €'):''))}; }); }
  function fe2(x){ return (Math.round(x*100)/100).toFixed(2).replace('.',','); }
  /* 26-nov-2026: un dividendo de R4 que quedó pendiente con un importe que ya no es el bueno (p. ej. sin la retención)
     se sustituye por el bueno, sacado del extracto de R4 que la app ya tiene guardado. Nunca quedan los dos. */
  function repararPendR4(){ try{ var X=window.nR4Xls&&window.nR4Xls(); if(!X||!(X.cash||[]).length) return 0;
      var B=r4Hechos(X.cash.map(function(l){ return {f:l.fecha,c:String(l.concepto||'').toUpperCase(),imp:l.imp}; })).filter(function(l){ return l.bcat==='R4 dividendo'; }), n=0;
      pend().forEach(function(x){ var l=x&&x.l; if(!l||l.src!=='R4'||l.bcat!=='R4 dividendo') return;
        var b=B.filter(function(y){ return y.f===l.f&&y.txt===l.txt; })[0]; if(!b||Math.abs(b.imp-l.imp)<0.005) return;
        l.imp=b.imp; (x.parts||[]).forEach(function(p){ if((x.parts||[]).length===1) p.imp=r2(Math.abs(b.imp)); });
        if(b.r4nota) x.nota=b.r4nota; x.corregido='26-nov: retención del dividendo restada'; n++; });
      return n; }catch(e){ return 0; } }
  window.nImpRepararPendR4=repararPendR4;
  /* la venta de derechos que trae R4 queda registrada en la rentabilidad de su empresa (si no lo estaba ya, ±5 días) */
  function asegurarDerechos(L){ var n=0; L.forEach(function(l){ var d=l.r4der; if(!d||!d.tk) return; DB.ventaDerechos=DB.ventaDerechos||[];
      if(DB.ventaDerechos.some(function(v){ return (v.ticker||'').toUpperCase()===d.tk&&dias(v.fecha,l.f)<=5; })) return;
      DB.ventaDerechos.push({id:'vd'+l.key,fecha:l.f,ticker:d.tk,derechos:d.n||null,importe:d.bruto,retencion:d.ret,neto:l.imp,broker:'Renta 4',origen:'extracto R4'}); n++; });
    return n; }
  /* clave de línea: única aunque haya dos cargos idénticos el mismo día (ordinal) */
  function claves(L){ var c={}, V=(typeof DB!=='undefined'&&DB&&DB.bancoVistos)||{}, BK={}; try{ (DB.movimientos||[]).forEach(function(m){ if(m.bk) BK[m.bk]=1; }); }catch(e){}
    L.forEach(function(l){ var b=l.src+'|'+l.f+'|'+l.imp.toFixed(2)+'|'+sinAc(l.txt).replace(/\s+/g,' ')+'|'+(l.saldo==null?'':l.saldo.toFixed(2)); c[b]=(c[b]||0)+1; l.key=hash(b+'#'+c[b]);
      /* 2-nov-2026: las líneas de R4 que ya entraron por «derechos guardados» llevan otra clave (R4|fecha|texto|importe); si existe, es la misma línea */
      /* las líneas de R4 llevan en el texto el NOMBRE de la empresa, que puede cambiar (VID → Vidrala): se busca la clave con la que
         ya se vio la línea (con cualquiera de sus nombres, y la de «derechos guardados»); si no hay ninguna, la clave sale del ticker */
      if(l.src==='R4'){ var cand=[], tx=[l.txt].concat(l.alts||[]);
        tx.forEach(function(t){ cand.push(hash(l.src+'|'+l.f+'|'+l.imp.toFixed(2)+'|'+sinAc(t).replace(/\s+/g,' ')+'|#'+c[b])); cand.push(hash('R4|'+l.f+'|'+t+'|'+l.imp)); });
        var ya=cand.filter(function(k){ return V[k]||BK[k]; })[0]; l.key=ya||(l.kt?hash('R4|'+l.f+'|'+l.imp.toFixed(2)+'|'+l.kt+'#'+c[b]):l.key); } }); }

  /* ---------- comercio: la parte del texto que identifica al comercio ---------- */
  var PRE=/^(pago en|transaccion contactless en|compra internet en|compra en|compra|recibo|bizum a favor de|bizum de|transferencia de|transferencia a favor de|transferencia inmediata a favor de|transferencia inmediata de|paypal \*|devolucion tarjeta|anul compra internet en|anulacion compra en|traspaso)\s+/;
  var VACIAS={www:1,madrid:1,es:1,sl:1,sa:1,s:1,l:1,sau:1,com:1,en:1,de:1,la:1,el:1,lu:1,us:1,ie:1};
  function clave(t){ var s=sinAc(t); s=s.replace(PRE,''); s=s.split(/,| concepto | n[ºo] recibo| tarj| tarjeta /)[0];
    s=s.replace(/[^a-z ]/g,' '); var w=s.split(/\s+/).filter(function(x){ return x.length>1&&!VACIAS[x]; }); return w.slice(0,2).join(' '); }
  function bonito(t){ var s=String(t||'').replace(PRE.source?new RegExp(PRE.source,'i'):PRE,''); s=s.split(/,| Concepto:? | Nº Recibo| Tarj| Tarjeta /i)[0].replace(/\s+\d{5,}.*$/,'').replace(/\*\S*/g,' ').replace(/\s+/g,' ').trim();
    s=s.replace(/(\s+(madrid|es|lu|us|ie|nl|de|fr|gb|luxembourg|dublin|san francisc\S*))+$/i,'').trim();
    return s.toLowerCase().split(' ').map(function(w){ return w?w.charAt(0).toUpperCase()+w.slice(1):w; }).join(' '); }

  /* ---------- datos privados (12-nov-2026): viven en Drive (DB.config.privado), no en el programa, porque el repo es público.
     tarjetasT2 = finales de las tarjetas del segundo titular · transfT2 = cómo aparece su nombre en las transferencias
     · titularR4 = fila con el nombre del titular en el extracto de Renta 4 (la usa n-18). ---------- */
  function priv(){ try{ return (DB&&DB.config&&DB.config.privado)||{}; }catch(e){ return {}; } }
  window.nPrivado=priv; window._nImpProponer=function(l){ return proponer(l); };
  /* ---------- traspasos ---------- */
  /* tarjetas de Susana (los extractos traen el número): sus retiradas de cajero se apuntan mitad Compras Varios, mitad Ocio (Carlos, 1-nov) */
  function deSusana(txt){ var T=(priv().tarjetasT2||(DB.config&&DB.config.tarjetasSusana)||[]); var m=/pan:?\s*(\d{8,19})/i.exec(txt)||/tarj(?:eta|\.)?\s*:?\s*\*?(\d{4,19})/i.exec(txt); if(!m) return false; var n=m[1];
    return T.some(function(x){ return n.slice(-x.length)===x; }); }
  function traspaso(l){ if(l.src==='R4') return null; var t=sinAc(l.txt);
    if(/renta 4/.test(t)) return 'Aportación a Renta 4';
    if(/cargo mensual tarjeta/.test(t)) return 'Cargo mensual de la tarjeta (sus compras vienen una a una en el extracto de la tarjeta)';
    if(/retirada de efectivo|cajero/.test(t)){ if(deSusana(l.txt)) return null; return 'Retirada de efectivo con tu tarjeta (pasa a Efectivo casa; apuntas tú lo que gastas)'; }
    if(/^(transferencia|traspaso)/.test(t)&&/hernanz blazquez carlos|carlos hernanz blazquez/.test(t)) return 'Traspaso entre tus cuentas';   /* 30-nov-2026: ING pone «Transferencia emitida a CARLOS HERNANZ BLAZQUEZ» (nombre delante) */
    if(/traspaso entre cuentas/.test(sinAc(l.bcat))||/^traspaso (emitido|recibido)/.test(t)) return 'Traspaso entre tus cuentas';
    return null; }

  /* ---------- lo aprendido ---------- */
  function aprend(){ DB.bancoAprend=DB.bancoAprend||{}; return DB.bancoAprend; }
  /* por comercio se cuentan las veces de cada clasificación y de cada concepto: se propone lo que más repites, no lo último */
  function aprender(l,m){ var k=clave(l.txt); if(!k) return; var A=aprend(), a=A[k]; if(!a||!a.n) a=A[k]={n:{},k:{}};
    var cl=[m.categoriaId||'',m.titular||'Dos',m.reemb?1:0,m.tipo].join('|'); a.n[cl]=(a.n[cl]||0)+1; if(m.concepto) a.k[m.concepto]=(a.k[m.concepto]||0)+1;
    if(m.comercio) a.co=m.comercio; if(m.detalle) a.d=m.detalle; podarA(a.k,12); podarA(a.n,8); }
  function podarA(o,max){ var K=Object.keys(o); if(K.length<=max) return; K.sort(function(x,y){ return o[x]-o[y]; }).slice(0,K.length-max).forEach(function(x){ delete o[x]; }); }
  function mayor(o){ var b=null,v=-1; Object.keys(o||{}).forEach(function(x){ if(o[x]>v){ v=o[x]; b=x; } }); return b; }
  function leerAprend(k,tipo){ var a=aprend()[k]; if(!a||!a.n) return null; var cl=mayor(a.n); if(!cl) return null; var q=cl.split('|');
    if(q[3]!==tipo&&q[2]!=='1') return null; return {c:q[0],t:q[1],r:q[2]==='1',ti:q[3],k:mayor(a.k)||'',co:a.co||'',d:a.d||''}; }
  function catNombre(id){ var c=(DB.categorias||[]).filter(function(x){ return x.id===id; })[0]; return c?c.nombre:''; }
  function catPorNombre(n){ var c=(DB.categorias||[]).filter(function(x){ return sinAc(x.nombre)===sinAc(n); })[0]; return c?c.id:''; }
  var MAPA_ING={'supermercados y alimentacion':'Alimentación','cafeterias y restaurantes':'Ocio','compras (otros)':'Compras Varios','ropa y complementos':'Compras Varios','decoracion y mobiliario':'Hogar','deporte y gimnasio':'Gimnasio','gasolina':'Gasolina','transporte publico':'Transporte','billetes de viaje':'Vacaciones','nomina o pension':'Otros Ingresos'};
  var _dets=null, GENER={bizum:1,paypal:1,transferencia:1,recibo:1,compra:1,tienda:1,varios:1,regalo:1,pago:1};
  function detalles(){ if(_dets) return _dets; var vis={}; _dets=[];
    (DB.movimientos||[]).slice().sort(function(a,b){ return a.fecha<b.fecha?1:-1; }).forEach(function(m){ var d=sinAc(m.detalle||'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim(); if(d.length<4||vis[d]||m.reemb||GENER[d]) return; vis[d]=1;
      _dets.push([d,m,new RegExp('(^|[^a-z0-9])'+d.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z0-9]|$)')]); });
    return _dets; }
  function proponer(l){
    var ing=l.imp>0, t=sinAc(l.txt), k=clave(l.txt), p={tipo:ing?'ingreso':'gasto',c:'',t:'Dos',k:'',co:'',d:bonito(l.txt),r:false,marcar:true,nota:'',origen:''};
    var A=leerAprend(k,p.tipo);
    if(A){ p.c=A.c; p.t=A.t; p.k=A.k; p.co=A.co; p.d=A.d||p.d; p.r=A.r; p.origen='como sueles apuntarlo'; }
    else { var tl=t.replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' '); var hit=detalles().filter(function(x){ return x[1].tipo===p.tipo&&x[2].test(tl); })[0];
      if(hit){ var m=hit[1]; p.c=m.categoriaId; p.t=m.titular||'Dos'; p.k=m.concepto; p.co=m.comercio; p.d=m.detalle; p.origen='por «'+m.detalle+'»'; }
      else if(l.bcat&&MAPA_ING[sinAc(l.bcat)]){ p.c=catPorNombre(MAPA_ING[sinAc(l.bcat)]); p.origen='por la categoría de ING'; } }
    if(/^bizum de /.test(t)){ p.marcar=false; p.nota='Bizum que te mandan: si es lo que te devuelven de un gasto compartido, normalmente no se apunta'; }
    if((priv().transfT2||[]).some(function(x){ return x&&t.indexOf('transferencia de '+x)===0; })){ p.r=true; p.t='Susana'; p.k=p.k||'Devolución Susana'; p.nota='Transferencia de Susana → reembolsable'; }
    if(!A&&/abono por evento dividendo/.test(t)){ var em=/\(([^)]+)\)/.exec(l.txt); p.c=catPorNombre('Dividendos'); p.k='Dividendo '+(em?em[1].charAt(0)+em[1].slice(1).toLowerCase():''); p.co='Dividendos'; p.d=em?em[1]:''; p.origen='del extracto de ING valores'; }
    if(!A&&/intereses a tu favor|abono de intereses/.test(t+' '+sinAc(l.bcat))){ p.c=catPorNombre('Intereses Banco'); p.k='Intereses '+CTA[l.src]; p.co='Banco'; p.d=CTA[l.src]; }
    if(/^traspaso:/.test(t)){ p.r=true; p.t='Dos'; p.k='Transferencia Reembolso'; p.c=''; p.nota='Transferencia de reembolsables'; }
    if(/^devolucion tarjeta/.test(t)){ p.nota='Devolución de un cargo con tarjeta'; }
    if(l.src==='R4'&&!A){ if(l.r4k==='cus'){ p.c=catPorNombre('Comisiones / Custodia'); p.k='Comisión Custodia R4'; p.co='Custodia'; p.d='Renta 4'; }
      else { p.c=catPorNombre('Dividendos'); p.k=l.txt.replace(/^Dividendo de /,'Dividendo '); p.co='Dividendos'; p.d=l.txt.replace(/^Dividendo de |^Venta de \d+ derechos /,''); }
      p.t='Dos'; p.origen='del extracto de R4'; }
    var cm=/concepto:?\s*(.+)$/i.exec(l.txt);
    if(!p.k&&/^bizum/.test(t)) p.k='Bizum '+(ing?'de ':'a ')+p.d+(cm?' · '+cm[1].trim():'');
    if(/retirada de efectivo|cajero/.test(t)&&deSusana(l.txt)){ var h=r2(Math.abs(l.imp)/2), c22=catPorNombre('Compras Varios'), c21=catPorNombre('Ocio');
      p.parts=[{f:l.f,k:'Efectivo Susana',co:'Efectivo',d:'Cajero',c:c22,t:'Susana',r:false,imp:h},{f:l.f,k:'Efectivo Susana',co:'Efectivo',d:'Cajero',c:c21,t:'Susana',r:false,imp:r2(Math.abs(l.imp)-h)}];
      p.nota='Cajero con la tarjeta de Susana: mitad Compras Varios, mitad Ocio'; p.origen=''; p.k='Efectivo Susana'; }
    if(!p.k) p.k=(ing?'':'Compra ')+p.d;
    if(!p.c&&!p.r) p.nota=(p.nota?p.nota+' · ':'')+'elige la categoría';
    return p;
  }

  /* ---------- casar con lo ya apuntado ---------- */
  function palabras(t){ return sinAc(t).replace(PRE,'').split(/[^a-z0-9]+/).filter(function(w){ return w.length>=4&&!VACIAS[w]&&!/^\d+$/.test(w); }); }
  function casar(L,desde,hasta){
    var M=(DB.movimientos||[]).filter(function(m){ return m.fecha>=addD(desde,-7)&&m.fecha<=addD(hasta,7); }), usado={}, res={};
    M.forEach(function(m){ if(m.bk) usado[m.id]=1; });   /* ya atado a una línea del banco: no se vuelve a usar */
    function signo(m){ return (m.tipo==='ingreso')?1:-1; }
    /* ¿el apunte habla del mismo comercio que la línea del banco? */
    function parecido(l,m){ var W=palabras(l.txt), T=sinAc((m.detalle||'')+' '+(m.concepto||'')+' '+(m.comercio||'')).replace(/[^a-z0-9]+/g,' ');
      for(var i=0;i<W.length;i++){ if((' '+T+' ').indexOf(' '+W[i])>=0||T.indexOf(W[i].slice(0,6))>=0) return true; }
      var A=aprend()[clave(l.txt)]; return !!(A&&A.d&&m.detalle&&sinAc(A.d)===sinAc(m.detalle)); }
    function libre(l){ return !res[l.key]&&!l._tr; }
    /* un apunte tuyo de ese importe: mismo comercio hasta 6 días; si no se parece, como mucho 3 */
    function busca(l,imp,soloParecido){ var best=null,bd=99; var tol=l.src==='R4'?0.10:0.005;   /* dividendos de R4: tú apuntas a veces con unos céntimos de diferencia */
      M.forEach(function(m){ if(usado[m.id]) return; if(Math.abs(num(m.importe)-imp)>tol) return; if(signo(m)*l.imp<0) return;
        var d=dias(m.fecha,l.f), par=parecido(l,m); if(soloParecido&&!par) return; var lim=par?6:3, sc=d+(par?0:0.5); if(d<=lim&&sc<bd){ best=m; bd=sc; } }); return best; }
    function casa(Ls,mov,suma){ mov.forEach(function(m){ usado[m.id]=1; }); var r={tipo:'casado',mov:mov,suma:!!suma}; Ls.forEach(function(l){ res[l.key]=r; }); }
    /* 1 · uno a uno, del mismo comercio */
    L.forEach(function(l){ if(!libre(l)) return; var m=busca(l,Math.abs(l.imp),true); if(m) casa([l],[m]); });
    /* 2 · varias líneas del mismo día, cuenta y comercio que suman un apunte tuyo (Telefónica fijo + móvil = «Movistar»; 4 devoluciones = un apunte) */
    var G={}; L.forEach(function(l){ if(!libre(l)) return; var k=l.src+'|'+l.f+'|'+(clave(l.txt).split(' ')[0]||'')+'|'+(l.imp<0); (G[k]=G[k]||[]).push(l); });
    Object.keys(G).forEach(function(k){ var g=G[k]; if(g.length<2||g.length>6) return; var t=r2(g.reduce(function(a,l){ return a+Math.abs(l.imp); },0)); var m=busca(g[0],t); if(m) casa(g,[m],true); });
    /* 3 · uno a uno, aunque el texto no se parezca (fechas muy cercanas) */
    L.forEach(function(l){ if(!libre(l)) return; var m=busca(l,Math.abs(l.imp),false); if(m) casa([l],[m]); });
    /* 4 · dos líneas cualesquiera (también de cuentas distintas, como el IKEA pagado con ING y Santander) que suman un apunte tuyo */
    var S=L.filter(libre);
    for(var i=0;i<S.length;i++) for(var j=i+1;j<S.length;j++){ var a=S[i], b=S[j]; if(!libre(a)||!libre(b)||dias(a.f,b.f)>1||(a.imp<0)!==(b.imp<0)) continue;
      var m2=busca(a,r2(Math.abs(a.imp)+Math.abs(b.imp))); if(m2) casa([a,b],[m2],true); }
    /* 5 · una línea que repartiste en dos apuntes tuyos (parte normal + reembolsable; o la farmacia: 28,27 + 9,97) */
    L.filter(libre).forEach(function(l){ var C=M.filter(function(m){ return !usado[m.id]&&signo(m)*l.imp>0&&dias(m.fecha,l.f)<=3; }), ok=null;
      for(var i2=0;i2<C.length&&!ok;i2++) for(var j2=i2+1;j2<C.length&&!ok;j2++){ if(dias(C[i2].fecha,C[j2].fecha)>1) continue; if(Math.abs(num(C[i2].importe)+num(C[j2].importe)-Math.abs(l.imp))<0.006) ok=[C[i2],C[j2]]; }
      if(ok) casa([l],ok,true); });
    var sinExt=M.filter(function(m){ return !usado[m.id]&&m.fecha>=desde&&m.fecha<=hasta; });
    return {res:res,sinExt:sinExt};
  }
  /* ---------- estado de la importación en curso ---------- */
  var ST=null;   /* {lineas, desde, hasta, ficheros, r4} */
  function vistos(){ DB.bancoVistos=DB.bancoVistos||{}; return DB.bancoVistos; }
  /* ingresos en R4 (de los extractos de R4 subidos ahora o antes en Caja bróker) para cotejar los recibos de los bancos */
  function ingresosR4(){ var L=(ST.r4ing||[]).slice(); try{ var X=window.nR4Xls&&window.nR4Xls(); (X&&X.cash||[]).forEach(function(l){ if(/^(INGRESO RECIBO|TRANSF\. RECIBIDA)/i.test(l.concepto)) L.push({fecha:l.fecha,imp:l.imp}); }); }catch(e){}
    var vis={}; return L.filter(function(x){ var k=x.fecha+'|'+x.imp; if(vis[k]) return false; vis[k]=1; return true; }); }
  function analizar(){
    var V=vistos(), d0=ST.desde, L=ST.lineas.filter(function(l){ return l.f>=d0; });
    var hasta=L.reduce(function(a,l){ return l.f>a?l.f:a; },d0);
    try{ ST.derechosNuevos=asegurarDerechos(ST.lineas); }catch(e){}
    L.forEach(function(l){ l._tr=traspaso(l); var v=V[l.key]||''; l._visto=(v&&v.charAt(0)!=='p')?v:null; });
    /* compra y su anulación (mismo importe con signo contrario, ≤3 días, mismo comercio) */
    L.forEach(function(a){ if(a._tr||a._visto||a.imp>=0) return; var b=L.filter(function(x){ return !x._tr&&!x._visto&&x.imp>0&&Math.abs(x.imp+a.imp)<0.005&&dias(x.f,a.f)<=3&&clave(x.txt)===clave(a.txt); })[0];
      if(b){ a._tr=b._tr='Compra anulada (se compensa con su anulación)'; } });
    /* recibos a Renta 4: se cotejan con su ingreso en el extracto de R4 */
    var R4=ingresosR4(), usR4={}; ST.r4sin=0;
    L.forEach(function(l){ if(l._tr!=='Aportación a Renta 4') return; var j=-1;
      R4.forEach(function(x,i){ if(j<0&&!usR4[i]&&Math.abs(Math.abs(l.imp)-x.imp)<0.005&&dias(x.fecha,l.f)<=7) j=i; });
      if(j>=0){ usR4[j]=1; l._tr='Aportación a Renta 4 · ✓ cotejada: entró en R4 el '+fd(R4[j].fecha); l._r4=true; }
      else { l._tr='Aportación a Renta 4 · sin cotejar todavía (no está en el extracto de R4 que tengo)'; l._r4=false; ST.r4sin++; } });
    limpiarPendR4(); repararPendR4();
    var P=pend(), enPend={}; P.forEach(function(x){ enPend[x.key]=x; });
    var nuevas=L.filter(function(l){ return !l._tr&&!l._visto; }), enL={}; nuevas.forEach(function(l){ enL[l.key]=1; });
    P.forEach(function(x){ if(!enL[x.key]) nuevas.push(x.l); });   /* los pendientes de otras veces vuelven a cotejarse (por si los apuntaste a mano) */
    var C=casar(nuevas,addD(d0,-60),hasta);
    ST.casadas=nuevas.filter(function(l){ return C.res[l.key]; }).map(function(l){ return {l:l,c:C.res[l.key]}; });
    ST.casadas.slice().sort(function(a,b){ return a.l.f<b.l.f?-1:1; }).forEach(function(x){ if(x.c.mov.length===1&&!x.c.suma) aprender(x.l,x.c.mov[0]); });   /* lo más reciente manda */
    /* lo que casó y estaba pendiente sale de pendientes; lo nuevo sin casar entra en tu lista como pendiente de revisar */
    DB.movPend=P.filter(function(x){ return !C.res[x.key]; });
    ST.nuevas=0;
    nuevas.forEach(function(l){ if(C.res[l.key]||enPend[l.key]) return;
      /* 26-nov: si ya hay pendiente el mismo dividendo de R4 (mismo día, nombre e importe, p. ej. corregido por repararPendR4), no se duplica */
      if(l.src==='R4'&&DB.movPend.some(function(x){ return x.l&&x.l.src==='R4'&&x.l.f===l.f&&x.l.txt===l.txt&&Math.abs(x.l.imp-l.imp)<0.005; })){ V[l.key]='p'+l.f.replace(/-/g,'').slice(2); return; }
      var pr=proponer(l);
      /* 29-nov-2026 (Zwift 8,55 € apuntado dos veces): un cargo de tarjeta puede salir en dos extractos con otra fecha o texto
         (pendiente y luego liquidado). El apunte que ya tienes está atado a la primera línea y no se vuelve a casar, así que la
         segunda salía como nueva. No se descarta sola (dos cargos iguales pueden ser de verdad): queda sin marcar y con aviso. */
      try{ var rp=(DB.movimientos||[]).filter(function(m){ return m.bk&&m.bk!==l.key&&(m.cta||'')===l.src&&Math.abs(num(m.importe)-Math.abs(l.imp))<0.005&&((m.tipo==='ingreso')===(l.imp>0))&&dias(m.fecha,l.f)<=6; })[0];
        if(rp){ pr.marcar=false; pr.nota='⚠ Posible cargo repetido: ya tienes «'+(rp.concepto||rp.detalle||'')+'» de '+r2(num(rp.importe)).toFixed(2).replace('.',',')+' € del '+rp.fecha.slice(8,10)+'/'+rp.fecha.slice(5,7)+'. Si es el mismo, descártalo.'+(pr.nota?' · '+pr.nota:''); } }catch(e){}
      DB.movPend.push({id:'np'+l.key,key:l.key,l:{src:l.src,f:l.f,txt:l.txt,imp:l.imp,saldo:l.saldo,bcat:l.bcat||'',key:l.key},tipo:pr.tipo,nota:pr.nota||l.r4nota||'',origen:pr.origen,dudoso:!pr.marcar,
        parts:pr.parts||[{f:l.f,k:pr.k,co:pr.co||'',d:pr.d||'',c:pr.c,t:pr.t,r:pr.r,imp:r2(Math.abs(l.imp))}]});
      V[l.key]='p'+l.f.replace(/-/g,'').slice(2); ST.nuevas++; });
    ST.traspasos=L.filter(function(l){ return l._tr&&!l._visto; });
    ST.yaVistas=L.filter(function(l){ return l._visto; }).length;
    ST.sinExt=C.sinExt.filter(function(m){ return m.fecha>=d0; }); ST.hasta=hasta;
    /* lo casado se aplica ya: cuadra con el extracto y se aprende la clasificación */
    var hy=hoy(), nC=0;
    ST.casadas.forEach(function(x){ x.c.mov.forEach(function(m){ if(!m.conc){ m.conc=true; m.concF=hy; delete m.concW; nC++; } if(!m.cta) m.cta=x.l.src; m.bk=x.l.key; });
      V[x.l.key]='c'+x.l.f.replace(/-/g,'').slice(2); });
    ST.traspasos.forEach(function(l){ if(l._r4!==false) V[l.key]='t'+l.f.replace(/-/g,'').slice(2); });
    ST.nuevasMarcadas=nC;
    /* saldos de cada cuenta (el más reciente) */
    DB.bancoSaldos=DB.bancoSaldos||{};
    BANCOS.forEach(function(s){ var U=ST.lineas.filter(function(l){ return l.src===s&&l.saldo!=null; }); if(!U.length) return;
      var last=U[0]; U.forEach(function(l){ if(l.f>last.f) last=l; });   /* los bancos listan del más nuevo al más viejo: con la misma fecha manda el primero */
      var prev=DB.bancoSaldos[s]; if(!prev||prev.fecha<=last.f) DB.bancoSaldos[s]={fecha:last.f,saldo:last.saldo,leido:hy}; });
    /* saldo al final de cada día (para rellenar Patrimonio en cualquier fecha): el banco lista del más nuevo al más viejo, así que manda la primera línea de cada día */
    DB.bancoSaldoDia=DB.bancoSaldoDia||{};
    BANCOS.forEach(function(s){ var H=DB.bancoSaldoDia[s]=DB.bancoSaldoDia[s]||{}, vis={};
      ST.lineas.forEach(function(l){ if(l.src!==s||l.saldo==null||vis[l.f]) return; vis[l.f]=1; H[l.f]=l.saldo; }); });
    podar(); _dets=null;
    if(typeof scheduleSave==='function') scheduleSave();
    if(typeof renderMovs==='function'){ try{ renderMovs(); }catch(e){} }
  }
  function podar(){ var V=vistos(), lim=addD(hoy(),-400).replace(/-/g,'').slice(2); Object.keys(V).forEach(function(k){ if(String(V[k]).slice(1)<lim) delete V[k]; }); }

  function pend(){ DB.movPend=DB.movPend||[]; return DB.movPend; }
  /* 2-nov-2026: una línea de R4 pendiente que ya está apuntada (mismo día e importe, apunte de R4 ya atado al extracto) sobra */
  function limpiarPendR4(){ try{ var P=pend(), V=vistos(), n0=P.length;
    DB.movPend=P.filter(function(x){ var l=x&&x.l; if(!l||l.src!=='R4') return true;
      var dup=(DB.movimientos||[]).some(function(m){ return m.cta==='R4'&&m.bk&&m.bk!==x.key&&m.fecha===l.f&&Math.abs(num(m.importe)-Math.abs(l.imp))<0.005; });
      if(dup){ V[x.key]='a'+String(l.f).replace(/-/g,'').slice(2); return false; } return true; });
    return n0-DB.movPend.length; }catch(e){ return 0; } }
  function pPorId(id){ return pend().filter(function(x){ return x.id===id; })[0]; }

  /* ---------- pintar ---------- */
  function fd(f){ return f?f.slice(8,10)+'/'+f.slice(5,7)+'/'+f.slice(2,4):''; }
  function eu(x){ return (typeof fmt==='function')?fmt(x):x.toFixed(2)+' €'; }
  function optsCat(tipo,sel){ var G={}; (DB.categorias||[]).filter(function(c){ return c.tipo===tipo; }).forEach(function(c){ (G[c.grupo]=G[c.grupo]||[]).push(c); });
    return '<option value="">— elige categoría —</option>'+Object.keys(G).map(function(g){ return '<optgroup label="'+E(g)+'">'+G[g].map(function(c){ return '<option value="'+c.id+'"'+(c.id===sel?' selected':'')+'>'+E(c.nombre)+'</option>'; }).join('')+'</optgroup>'; }).join(''); }
  function optsTit(sel){ return ['Carlos','Susana','Dos'].map(function(t){ return '<option'+(t===sel?' selected':'')+'>'+t+'</option>'; }).join(''); }
  function listas(){ var V=document.getElementById('view-movimientos'); if(!V||document.getElementById('nImpDlCo')) return; var co={}, de={};
    (DB.movimientos||[]).forEach(function(m){ if(m.comercio) co[m.comercio]=1; if(m.detalle) de[m.detalle]=1; });
    V.insertAdjacentHTML('beforeend','<datalist id="nImpDlCo">'+Object.keys(co).sort().map(function(x){ return '<option value="'+E(x)+'">'; }).join('')+'</datalist>'+
      '<datalist id="nImpDlDe">'+Object.keys(de).sort().map(function(x){ return '<option value="'+E(x)+'">'; }).join('')+'</datalist>'); }
  function suma(x){ return r2(x.parts.reduce(function(a,q){ return a+num(q.imp); },0)); }
  function completo(x){ return Math.abs(suma(x)-Math.abs(x.l.imp))<0.006 && x.parts.every(function(q){ return num(q.imp)>0&&(q.r||q.c); }); }
  function difTxt(x){ var d=r2(Math.abs(x.l.imp)-suma(x)); return Math.abs(d)<0.006?'<span class="ok">✓ las partes suman el cargo</span>':'<span class="ko">'+(d>0?'Faltan ':'Sobran ')+eu(Math.abs(d))+'</span>'; }
  function A(x,j){ return ' data-np="'+x.id+'" data-nj="'+j+'"'; }
  /* fila de escritorio: dos filas por parte, con las mismas columnas que tu lista (✓ · importe · fecha · concepto · categoría · comercio · titular) */
  function trsPend(x){ var l=x.l, ing=x.tipo==='ingreso', h='', n=x.parts.length;
    x.parts.forEach(function(q,j){ var dis=q.r?' disabled':'', eff=(ing?1:-1)*num(q.imp);
      h+='<tr class="mv-row npend'+(q.r?' reemb':'')+(j?' npart':'')+'" data-npid="'+x.id+'">'+
        '<td class="ctr mv-ckcell">'+(j?'':'<span class="mv-ckw"><input type="checkbox" class="npCk" data-npck="'+x.id+'" title="Marca cuando lo hayas revisado: pasa a tu lista como comprobado"><span class="cd">revisar</span></span>')+'</td>'+
        '<td class="ctr">'+(n>1?'<input class="np-in np-imp" type="number" step="0.01" min="0"'+A(x,j)+' data-nf="imp" value="'+num(q.imp).toFixed(2)+'">':
          '<span class="mv-imp2 '+(ing?'ing':'gas')+'"><span class="n">'+(eff>=0?'+':'−')+eu(Math.abs(eff))+'</span><span class="l">del banco</span></span>')+'</td>'+
        '<td class="lft"><input class="np-in np-f" type="date"'+A(x,j)+' data-nf="f" value="'+q.f+'"></td>'+
        '<td class="lft"><input class="np-in"'+A(x,j)+' data-nf="k" value="'+E(q.k)+'" placeholder="Concepto"></td>'+
        '<td class="ctr"><select class="np-in"'+A(x,j)+' data-nf="c"'+dis+'>'+optsCat(x.tipo,q.r?'':q.c)+'</select></td>'+
        '<td class="lft"><input class="np-in"'+A(x,j)+' data-nf="co" value="'+E(q.r?'':q.co)+'" placeholder="Comercio" list="nImpDlCo"'+dis+'></td>'+
        '<td class="ctr"><select class="np-in"'+A(x,j)+' data-nf="t">'+optsTit(q.t)+'</select></td>'+
        '<td class="ctr">'+(j?'<button class="np-x"'+A(x,j)+' data-npx="1" title="Quitar esta parte">✕</button>':'<button class="np-no" data-npno="'+x.id+'" title="No apuntar nunca este movimiento del banco">no apuntar</button>')+'</td></tr>'+
        '<tr class="npend2'+(q.r?' reemb':'')+'" data-npid="'+x.id+'"><td></td><td colspan="7"><div class="np-l2">'+
          (j?'<span class="np-pt">parte '+(j+1)+'</span>':'<span class="np-bk">🏦 '+E(CTA[l.src])+(n>1?' · <b>cargo '+eu(l.imp)+'</b>':'')+' · '+E(l.txt)+'</span>')+
          '<input class="np-in np-d"'+A(x,j)+' data-nf="d" value="'+E(q.r?'':q.d)+'" placeholder="Detalle" list="nImpDlDe"'+dis+'>'+
          '<button class="np-rb'+(q.r?' on':'')+'"'+A(x,j)+' data-nprb="1" title="Lo adelantas y te lo devuelven: no cuenta como gasto">↩ Reembolsable</button>'+
          (j===n-1?'<button class="np-sp" data-npsp="'+x.id+'" title="Repartir el cargo en dos apuntes (p. ej. casa + Amalia)">✂ Partir</button>':'')+
          (j===n-1&&n>1?'<span class="np-dif">'+difTxt(x)+'</span>':'')+
          (!j&&(x.nota||x.origen)?'<span class="np-nota">'+E([x.nota,x.origen?'propuesto '+x.origen:''].filter(Boolean).join(' · '))+'</span>':'')+
        '</div></td></tr>'; });
    return h; }
  /* tarjeta de móvil */
  function cardPend(x){ var l=x.l, ing=x.tipo==='ingreso', n=x.parts.length;
    return '<div class="mvc npend" data-npid="'+x.id+'"><div class="np-ch"><span class="mv-ckw"><input type="checkbox" class="npCk" data-npck="'+x.id+'"><span class="cd">revisar</span></span>'+
      '<div class="np-chm"><b>'+fd(l.f)+'</b> · '+E(CTA[l.src])+'<div class="np-bk">'+E(l.txt)+'</div>'+(x.nota?'<div class="np-nota">'+E(x.nota)+'</div>':'')+'</div>'+
      '<span class="imp '+(ing?'pos':'neg')+'">'+(ing?'+':'−')+eu(Math.abs(l.imp))+'</span></div>'+
      x.parts.map(function(q,j){ var dis=q.r?' disabled':'';
        return '<div class="np-cp'+(q.r?' reemb':'')+'">'+(n>1?'<div class="np-pt">parte '+(j+1)+' <button class="np-x"'+A(x,j)+' data-npx="1">✕</button></div>':'')+
          '<input class="np-in np-k"'+A(x,j)+' data-nf="k" value="'+E(q.k)+'" placeholder="Concepto">'+
          '<select class="np-in"'+A(x,j)+' data-nf="c"'+dis+'>'+optsCat(x.tipo,q.r?'':q.c)+'</select><select class="np-in"'+A(x,j)+' data-nf="t">'+optsTit(q.t)+'</select>'+
          '<input class="np-in"'+A(x,j)+' data-nf="co" value="'+E(q.r?'':q.co)+'" placeholder="Comercio" list="nImpDlCo"'+dis+'><input class="np-in"'+A(x,j)+' data-nf="d" value="'+E(q.r?'':q.d)+'" placeholder="Detalle" list="nImpDlDe"'+dis+'>'+
          '<input class="np-in" type="date"'+A(x,j)+' data-nf="f" value="'+q.f+'">'+(n>1?'<input class="np-in" type="number" step="0.01"'+A(x,j)+' data-nf="imp" value="'+num(q.imp).toFixed(2)+'">':'<span></span>')+
          '<button class="np-rb'+(q.r?' on':'')+'"'+A(x,j)+' data-nprb="1">↩ Reembolsable</button></div>'; }).join('')+
      '<div class="np-cf"><button class="np-sp" data-npsp="'+x.id+'">✂ Partir</button>'+(n>1?'<span class="np-dif">'+difTxt(x)+'</span>':'')+'<button class="np-no" data-npno="'+x.id+'">no apuntar</button></div></div>'; }

  /* mete los pendientes en tu lista, cada uno en su fecha */
  function filtrados(){ var d=(document.getElementById('fltDesde')||{}).value||'', h=(document.getElementById('fltHasta')||{}).value||'', tx=((document.getElementById('fltText')||{}).value||'').toLowerCase().trim();
    return pend().filter(function(x){ var f=x.parts[0].f||x.l.f; if(d&&f<d) return false; if(h&&f>h) return false; if(tx&&(x.parts[0].k+' '+x.l.txt).toLowerCase().indexOf(tx)<0) return false; return true; }); }
  function inyectar(){
    var T=document.getElementById('movTable'); if(!T) return; listas();
    [].slice.call(T.querySelectorAll('[data-npid]')).forEach(function(e){ e.remove(); });   /* nunca dos veces */
    var L=filtrados(), ord=((document.getElementById('fltOrden')||{}).value)||'fecha_desc', asc=ord==='fecha_asc', porF=(ord==='fecha_desc'||asc);
    L.sort(function(a,b){ var fa=a.parts[0].f||a.l.f, fb=b.parts[0].f||b.l.f; return asc?(fa<fb?-1:fa>fb?1:0):(fa<fb?1:fa>fb?-1:0); });
    var barra=document.getElementById('nPendBar');
    var nTot=pend().length, nOk=pend().filter(completo).length;
    var hb=nTot?'<div id="nPendBar" class="np-bar">🏦 <b>'+nTot+' movimiento'+(nTot===1?'':'s')+' del banco por revisar</b>'+(L.length<nTot?' ('+L.length+' con estos filtros)':'')+
      ' · salen en la lista en su fecha, en amarillo. Marca la casilla cuando estén bien y pasan a comprobados.'+
      (nOk?' <button class="btn sm" data-npall="1">✓ Dar por buenos los '+nOk+' que ya están completos</button>':'')+'</div>':'';
    if(barra) barra.outerHTML=hb||'<i id="nPendBar"></i>'; else T.insertAdjacentHTML('beforebegin',hb||'<i id="nPendBar"></i>');
    if(!L.length) return;
    var tb=T.querySelector('table.mv-tbl2 tbody'), cards=T.querySelector('.mvcards');
    if(!tb){ T.innerHTML='<div class="mvtable"><table class="mv-tbl2"><thead><tr><th class="ctr">✓ Banco</th><th class="ctr">Importe</th><th class="lft">Fecha</th><th class="lft">Concepto</th><th class="ctr">Categoría</th><th class="lft">Comercio</th><th class="ctr">Titular</th><th></th></tr></thead><tbody></tbody></table></div><div class="mvcards"></div>';
      tb=T.querySelector('tbody'); cards=T.querySelector('.mvcards'); }
    var F={}; (DB.movimientos||[]).forEach(function(m){ F[m.id]=m.fecha; });
    function antes(cont,sel,mesSel,f){   /* primer elemento que debe ir DESPUÉS del pendiente */
      var R=[].slice.call(cont.querySelectorAll(sel));
      for(var i=0;i<R.length;i++){ var g=F[R[i].getAttribute('data-mvid')]; if(!g) continue; if(asc?(g>f):(g<f)){ var p=R[i].previousElementSibling;
        if(p&&p.matches(mesSel)&&g.slice(0,7)!==f.slice(0,7)) return p; return R[i]; } }
      return null; }
    L.forEach(function(x){ var f=x.parts[0].f||x.l.f;
      var tmp=document.createElement('tbody'); tmp.innerHTML=trsPend(x); var rows=[].slice.call(tmp.children);
      var ref=porF?antes(tb,'tr.mv-row[data-mvid]','tr.mv-mes',f):tb.firstElementChild;
      rows.forEach(function(r){ tb.insertBefore(r,ref); });
      if(cards){ var d=document.createElement('div'); d.innerHTML=cardPend(x); var c=d.firstElementChild; cards.insertBefore(c,porF?antes(cards,'.mvc[data-mvid]','.mvc-mes',f):cards.firstElementChild); }
    });
    var cnt=document.getElementById('movCount'); if(cnt&&cnt.textContent.indexOf('del banco')<0) cnt.textContent+=' · '+nTot+' del banco por revisar';
  }

  /* ---------- confirmar (la casilla de siempre) ---------- */
  function confirmar(x,silencio){
    if(!completo(x)){ if(!silencio){ var falta=[]; if(Math.abs(suma(x)-Math.abs(x.l.imp))>=0.006) falta.push('las partes suman '+eu(suma(x))+' y el cargo es '+eu(Math.abs(x.l.imp)));
        x.parts.forEach(function(q){ if(!q.r&&!q.c) falta.push('«'+q.k+'»: elige la categoría (o márcalo reembolsable)'); if(!(num(q.imp)>0)) falta.push('«'+q.k+'»: importe a cero'); });
        alert('Antes de darlo por bueno:\n· '+falta.join('\n· ')); } return false; }
    var hy=hoy(), l=x.l;
    x.parts.forEach(function(q){ var det=q.d||bonito(l.txt), base=q.co||((typeof baseComercio==='function')?baseComercio(det):'')||det;
      var m={id:uid(),fecha:q.f||l.f,concepto:q.k||det,comercio:q.r?'':base,detalle:q.r?'':det,categoriaId:q.r?'':q.c,titular:q.t,tipo:x.tipo,importe:r2(num(q.imp)),reemb:!!q.r,conc:true,concF:hy,cta:l.src,bk:l.key};
      DB.movimientos.push(m); if(x.parts.length===1) aprender(l,m); });
    vistos()[x.key]='a'+l.f.replace(/-/g,'').slice(2);
    DB.movPend=pend().filter(function(y){ return y!==x; }); _dets=null; return true; }
  function rehacer(){ if(typeof renderAll==='function') renderAll(); else if(typeof renderMovs==='function') renderMovs(); if(typeof scheduleSave==='function') scheduleSave(); }

  /* ---------- importación: resumen en su bloque ---------- */
  function pintar(){
    var el=document.getElementById('nImpRes'); if(!el) return; if(!ST){ el.innerHTML=''; return; }
    var h='<div class="nimp-sum"><b>'+ST.lineas.filter(function(l){ return l.f>=ST.desde; }).length+'</b> líneas del banco desde el <b>'+fd(ST.desde)+'</b> ('+ST.ficheros.join(' · ')+')'+
      '<div class="nimp-chips"><span class="ok">✓ '+ST.casadas.length+' ya estaban apuntadas'+(ST.nuevasMarcadas?' · '+ST.nuevasMarcadas+(ST.nuevasMarcadas===1?' marcada':' marcadas')+' ahora «comprobado»':'')+'</span>'+
      '<span class="nw">✚ '+ST.nuevas+' nuevas → a tu lista, en amarillo, para revisar</span><span class="tr">⇄ '+ST.traspasos.length+' traspasos</span>'+(ST.yaVistas?'<span class="vs">'+ST.yaVistas+' ya revisadas otras veces</span>':'')+'</div>'+
      '<div class="nimp-desde">Mirar desde el <input type="date" id="nImpDesde" value="'+ST.desde+'"> <button class="btn sm ghost" data-nimp="redo">volver a mirar</button></div></div>';
    if(ST.r4sin) h+='<div class="nimp-av">'+ST.r4sin+' recibo(s) a Renta 4 sin cotejar: elige también el extracto de patrimonio de R4 junto a los del banco y quedarán comprobados. Mientras, no cuentan como gasto.</div>';
    function plegable(id,tit,cuerpo){ return '<details class="nimp-det"'+(window['_nimpO'+id]?' open':'')+' data-nimpdet="'+id+'"><summary>'+tit+'</summary><div class="nimp-dl">'+cuerpo+'</div></details>'; }
    if(ST.casadas.length) h+=plegable('c','✓ Ya apuntadas por ti ('+ST.casadas.length+') · quedan marcadas «comprobado»',ST.casadas.map(function(x){ var l=x.l;
      return '<div><b>'+fd(l.f)+'</b> '+E(CTA[l.src])+' · '+E(l.txt.slice(0,48))+' <b>'+eu(l.imp)+'</b> → '+x.c.mov.map(function(m){ return E(m.concepto)+' ('+fd(m.fecha)+', '+eu(num(m.importe))+')'+(m.reemb?' <span class="nimp-rchip">↩ reembolsable</span>':''); }).join(' + ')+(x.c.suma?' <span class="muted">· suma</span>':'')+'</div>'; }).join(''));
    if(ST.traspasos.length) h+=plegable('t','⇄ Traspasos y anulaciones ('+ST.traspasos.length+') · no son gasto, no se apuntan',ST.traspasos.map(function(l){ return '<div><b>'+fd(l.f)+'</b> '+E(CTA[l.src])+' · '+E(l.txt.slice(0,48))+' <b>'+eu(l.imp)+'</b> → '+E(l._tr)+'</div>'; }).join(''));
    if(ST.sinExt.length) h+=plegable('s','ⓘ Apuntes tuyos sin reflejo en estos extractos ('+ST.sinExt.length+') · efectivo, cuentas de Susana o importes distintos',ST.sinExt.sort(function(a,b){ return a.fecha<b.fecha?-1:1; }).map(function(m){ return '<div><b>'+fd(m.fecha)+'</b> '+E(m.concepto)+' · '+E(m.titular)+' <b>'+eu((m.tipo==='ingreso'?1:-1)*num(m.importe))+'</b>'+(m.reemb?' <span class="nimp-rchip">↩ reembolsable</span>':'')+(m.conc?' <span class="muted">(ya marcado comprobado)</span>':'')+'</div>'; }).join(''));
    el.innerHTML=h;
  }

  /* ---------- subir ---------- */
  window.nImportarExtractos=function(){
    var inp=document.createElement('input'); inp.type='file'; inp.accept='.xls,.xlsx'; inp.multiple=true; inp.style.display='none'; document.body.appendChild(inp);
    inp.onchange=function(){ var fs=[].slice.call(inp.files||[]); inp.remove(); if(!fs.length) return; var s=document.getElementById('nImpMsg'); if(s) s.textContent='Leyendo '+fs.length+' fichero(s)…';
      cargarLib().then(function(){ return Promise.all(fs.map(function(f){ return f.arrayBuffer().then(function(b){ return leer(b,f.name); }); })); }).then(function(XS){ window.nImpProcesar(XS); }).catch(function(e){ if(s) s.textContent='✗ '+e.message; console.warn('[importar]',e); }); };
    inp.click();
  };
  window.nImpLeer=function(buf,nombre){ return leer(buf,nombre); };
  /* ---------- Foncuenta: une el extracto nuevo con lo guardado y, si cuadra, rehace Fondo R4 (y con él la Caja bróker) ---------- */
  function fondoUnir(X){
    var K=function(m){ return m.fecha+'|'+m.tipo+'|'+(+m.part).toFixed(6); }, ops={}, val=null, saldo=null;
    var G=(DB.easyExtracto&&DB.easyExtracto.movs)||[];
    G.concat(X.fmovs).forEach(function(m){ if(m.tipo==='saldo'){ if(X.fmovs.indexOf(m)>=0&&(!saldo||m.fecha<saldo.fecha)) saldo=m; return; }
      /* 5-nov-2026 (Carlos: «he subido este extracto pero la info de Foncuenta no se refleja»): dos extractos del MISMO día traen
         dos valoraciones con la misma fecha y distintas participaciones (el de por la mañana aún sin la suscripción del 04/11).
         Se quedaba la guardada (la vieja) y no cuadraba. Con la misma fecha manda la del extracto nuevo. */
      if(m.tipo==='valoracion'){ if(!val||m.fecha>val.fecha||(m.fecha===val.fecha&&X.fmovs.indexOf(m)>=0)) val=m; return; } ops[K(m)]=m; });
    var L=Object.keys(ops).map(function(k){ return ops[k]; }).sort(function(a,b){ return a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0; });
    if(!val) return {ok:false,msg:'el extracto del fondo no trae la valoración'};
    var pt=0; L.forEach(function(m){ if(m.fecha<=val.fecha) pt+=(m.tipo==='suscripcion'?1:-1)*m.part; });
    if(Math.abs(pt-val.part)>0.00001){
      var falta=saldo&&!G.length?'Es el primero que recibo y empieza a mitad (con «saldo anterior» el '+saldo.fecha.split('-').reverse().join('/')+'): bájalo una vez con todo el histórico.'
        :'Falta un trozo entre el extracto guardado y este: bájalo con fechas que empalmen con el anterior.';
      return {ok:false,msg:'las participaciones no cuadran ('+pt.toFixed(6)+' calculadas, '+val.part.toFixed(6)+' según R4). '+falta}; }
    var movs=L.concat([val]), nuevo=movs.length-G.length;
    var vieja=G.filter(function(m){ return m.tipo==='valoracion'; })[0];
    if(vieja&&vieja.fecha===val.fecha&&nuevo<=0&&DB.easy&&DB.easy.length) return {ok:true,sin:true,val:val};
    if(typeof pushSnapshot==='function') pushSnapshot('antes de actualizar el Fondo R4 con el extracto de fondos');
    DB.easyExtracto={guardado:new Date().toISOString().slice(0,19),fuente:'Renta 4 · Extracto de fondos (Excel)',movs:movs};
    var rec=false; if(typeof r4RecConstruir==='function'){ var nv=r4RecConstruir(movs), d=(typeof r4RecDiff==='function')?r4RecDiff(nv):{};
      if(!d.recorta){ DB.easy=nv; rec=true; } }
    try{ var BS=DB.bancoSaldos=DB.bancoSaldos||{}, pv=BS.R4; if(pv&&pv.fecha<=val.fecha&&pv.cash!=null){ BS.R4={fecha:val.fecha,saldo:r2(val.efectivo+pv.cash),fondo:r2(val.efectivo),cash:pv.cash,leido:hoy(),fondoDe:'extracto de fondos'}; } }catch(e){}
    return {ok:true,val:val,n:L.length,rec:rec};
  }
  window.nImpFondo=fondoUnir;
  window.nImpProcesar=function(XS){ var s=document.getElementById('nImpMsg');
    var FX=XS.filter(function(x){ return x.tipo==='R4F'; }), fmsg='';
    if(FX.length){ FX.sort(function(a,b){ var fa=(a.fmovs[0]||{}).fecha||'', fb=(b.fmovs[0]||{}).fecha||''; return fa<fb?-1:1; });
      FX.forEach(function(x){ try{ var r=fondoUnir(x);
        fmsg+=r.ok?(r.sin?'Foncuenta: ya estaba al día ('+r.val.fecha.split('-').reverse().join('/')+'). ':'✓ Foncuenta al '+r.val.fecha.split('-').reverse().join('/')+': '+r.val.part.toFixed(6).replace('.',',')+' participaciones, '+r2(r.val.efectivo).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' € · '+r.n+' operaciones'+(r.rec?'; movimientos del fondo y caja bróker rehechos. ':'. '))
          :'✗ Foncuenta sin actualizar: '+r.msg+' '; }catch(e){ fmsg+='✗ Foncuenta: '+e.message+' '; console.warn('[importar] fondo',e); } });
      if(typeof scheduleSave==='function') scheduleSave();
      try{ if(typeof renderFondoR4==='function') renderFondoR4(); if(typeof renderCaja==='function') renderCaja(); }catch(e){}
      XS=XS.filter(function(x){ return x.tipo!=='R4F'; });
      window._nImpFmsg=fmsg;
      if(!XS.length){ if(s) s.textContent=fmsg; return; } }
    var L=[], fic=[], r4=false, r4ing=[], porSrc={};
    XS.forEach(function(x){ if(x.tipo==='R4'&&(x.lineas||[]).length){ claves(x.lineas); x.lineas.forEach(function(l){ if(!porSrc[l.key]){ porSrc[l.key]=1; L.push(l); } }); }
      if(x.tipo==='R4'){ r4=true; r4ing=r4ing.concat(x.r4||[]);
      try{ if(x.r4hasta&&x.r4fondo!=null){ var cs=0; (x.r4cash||[]).forEach(function(c){ cs=c.saldo; }); DB.bancoSaldos=DB.bancoSaldos||{}; var pv=DB.bancoSaldos.R4;   /* Foncuenta + efectivo de R4, para Patrimonio */
        var fh=x.r4hasta>hoy()?hoy():x.r4hasta;
        if(!pv||pv.fecha<=fh) DB.bancoSaldos.R4={fecha:fh,saldo:r2(x.r4fondo+cs),fondo:x.r4fondo,cash:cs,leido:hoy()}; } }catch(e){} fic.push('Renta 4 (para cotejar)'); return; }
      claves(x.lineas); var nv=x.lineas.filter(function(l){ if(porSrc[l.key]) return false; porSrc[l.key]=1; return true; }); L=L.concat(nv); fic.push(CTA[x.tipo]+' ('+x.lineas.length+')'); });
    if(!L.length){ if(s) s.textContent=fmsg?fmsg:r4?'Con el extracto de R4 solo se cotejan los recibos: elígelo junto a los del banco.':'No había movimientos en esos ficheros.'; return; }
    var u0=(DB.bancoUltImport||''), desde=u0?addD(u0,-10):addD(hoy(),-92);
    ST={lineas:L,ficheros:fic,r4:r4,r4ing:r4ing,desde:desde};
    analizar(); if(!DB.bancoUltImport||ST.hasta>DB.bancoUltImport) DB.bancoUltImport=ST.hasta; pintar(); ult();
    if(s) s.textContent=fmsg;
  };
  window._nImpST=function(){ return ST; };
  /* 1-nov-2026: la venta de derechos también sale del extracto de R4 que la app ya tiene guardado (sin volver a importar) */
  window.nImpDerechosGuardados=function(){ try{ var X=(typeof nR4Xls==='function')?nR4Xls():null; if(!X||!(X.cash||[]).length||typeof DB==='undefined'||!DB) return 0;
      var L=r4Hechos(X.cash.map(function(l){ return {f:l.fecha,c:String(l.concepto||'').toUpperCase(),imp:l.imp}; })).filter(function(l){ return l.r4der; });
      claves(L); var n=asegurarDerechos(L);
      if(n&&typeof scheduleSave==='function') scheduleSave(); return n; }catch(e){ console.warn('[derechos guardados]',e); return 0; } };

  /* ---------- recogida automática desde Google Drive (1-nov-2026) ----------
     Descargas se sincroniza con Drive (Google Drive para escritorio) o guardas el extracto en Drive desde el móvil: la app busca en
     TODO tu Drive los ficheros con nombre de extracto (movements-…, transactions_…, extractosPatrimonio…) modificados en los últimos
     120 días y que no haya leído ya (DB.bancoFicheros: id → fecha de modificación). Necesita el permiso de LEER Drive. */
  var PAT=/^(movements-|transactions_|extractosPatrimonio|extractosFndIntegrados)/i, _busc=false, _ultB=0, _permOk=null;
  function hayDrive(){ return !window._demoOn && typeof gfetch==='function' && typeof accessToken!=='undefined' && !!accessToken; }
  function permiso(){ if(_permOk!=null) return Promise.resolve(_permOk);
    return fetch('https://oauth2.googleapis.com/tokeninfo?access_token='+encodeURIComponent(accessToken)).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ _permOk=!!(j&&/drive\.readonly|auth\/drive(\s|$)/.test(j.scope||'')); return _permOk; }).catch(function(){ return true; }); }
  window.nImpDrive=function(manual){
    if(!hayDrive()||_busc) return Promise.resolve(0); if(!manual&&Date.now()-_ultB<10*60e3) return Promise.resolve(0);
    _busc=true; _ultB=Date.now(); var s=document.getElementById('nImpMsg'); if(manual&&s) s.textContent='Buscando extractos en tu Drive…';
    var F=DB.bancoFicheros=DB.bancoFicheros||{}, desde=new Date(Date.now()-120*864e5).toISOString().slice(0,19);
    var q="trashed=false and modifiedTime > '"+desde+"' and (name contains 'movements-' or name contains 'transactions_' or name contains 'extractosPatrimonio' or name contains 'extractosFndIntegrados')";
    return permiso().then(function(ok){ if(!ok) throw new Error('permiso');
      return gfetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name,modifiedTime)&orderBy=modifiedTime%20desc&pageSize=50'); })
     .then(function(r){ if(r.status===401||r.status===403) throw new Error('permiso'); return r.ok?r.json():{files:[]}; })
     .then(function(j){ var N=(j.files||[]).filter(function(f){ return PAT.test(f.name)&&F[f.id]!==f.modifiedTime; });
        if(!N.length){ if(manual&&s) s.textContent='No hay extractos nuevos en tu Drive.'; return 0; }
        if(s) s.textContent='Leyendo '+N.length+' extracto(s) de tu Drive…';
        return cargarLib().then(function(){ return Promise.all(N.map(function(f){ return gfetch('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media').then(function(r){ return r.ok?r.arrayBuffer():null; })
            .then(function(b){ if(!b) return null; try{ var x=leer(b,f.name); x._f=f; return x; }catch(e){ F[f.id]=f.modifiedTime; return null; } }); })); })
          .then(function(XS){ XS=XS.filter(Boolean); if(!XS.length){ if(s) s.textContent=''; return 0; }
            window.nImpProcesar(XS); XS.forEach(function(x){ F[x._f.id]=x._f.modifiedTime; });
            DB.bancoDriveUlt={cuando:new Date().toISOString(),ficheros:XS.map(function(x){ return x._f.name; })}; ult();
            var m=document.getElementById('nImpMsg'); if(m) m.textContent='✓ Recogidos de tu Drive: '+XS.map(function(x){ return x._f.name; }).join(' · ');
            if(typeof scheduleSave==='function') scheduleSave(); return XS.length; }); })
     .catch(function(e){ var m=document.getElementById('nImpMsg'); if(m) m.innerHTML=(e.message==='permiso')?'Para recoger los extractos solos, la app necesita permiso para <b>leer</b> tu Drive. <button class="btn sm" data-nimp="permiso">Dar permiso</button>':'No pude mirar tu Drive ('+E(e.message)+').'; return 0; })
     .then(function(n){ _busc=false;
       /* 10-dic-2026 (Carlos: «no está leyendo el extracto de Santander»): Drive tarda unos segundos en dejar ver un fichero recién
          subido; el de Santander llegó 9 s antes de la búsqueda y no salió. Si esta búsqueda ha leído algo, otra a los 2 minutos, por si
          estás subiendo más extractos. */
       if(n>0){ setTimeout(function(){ _ultB=0; window.nImpDrive(false); },120000); }
       return n; });
  };

  /* ---------- montaje en Movimientos ---------- */
  function montar(){
    var V=document.getElementById('view-movimientos'); if(!V||document.getElementById('blkMovImp')) return;
    var add=document.getElementById('blkMovAdd'); if(!add) return;
    var b=document.createElement('div'); b.className='blk mv-blk open'; b.id='blkMovImp';
    b.innerHTML='<div class="blk-h" data-movblk="blkMovImp"><span class="blk-arw">▶</span><span class="blk-ic">🏦</span><div><div class="blk-t">Importar extractos del banco</div>'+
      '<div class="blk-sub">ING (cuenta y tarjeta), Santander y, para cotejar sus recibos, Renta 4: lo ya apuntado queda comprobado, lo nuevo entra en tu lista para revisar</div></div></div>'+
      '<div class="blk-b"><div class="nimp-top"><button class="btn" data-nimp="subir">⤓ Elegir los Excel del banco</button> <button class="btn ghost" data-nimp="drive">🔄 Buscar en mi Drive</button> <span id="nImpMsg" class="muted"></span>'+
      '<span class="nimp-ult muted" id="nImpUlt"></span></div><div id="nImpRes"></div></div>';
    add.parentNode.insertBefore(b,add);
    ult();
  }
  function ult(){ var u=document.getElementById('nImpUlt'); if(!u||typeof DB==='undefined'||!DB) return; var S=DB.bancoSaldos||{};
    var DU=DB.bancoDriveUlt, dq=DU?new Date(DU.cuando):null;
    u.innerHTML=(DU?'<span title="'+E((DU.ficheros||[]).join('\n'))+'">🔄 Última recogida de Drive: <b>'+dq.toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit'})+' a las '+dq.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})+'</b> · '+(DU.ficheros||[]).length+' fichero'+((DU.ficheros||[]).length===1?'':'s')+'</span><br>':'')+
      (DB.bancoUltImport?'Última importación: hasta el '+fd(DB.bancoUltImport):'Aún no has importado ninguno')+
      BANCOS.concat(['R4']).filter(function(k){ return S[k]; }).map(function(k){ return ' · '+(CTA[k]||k)+' '+eu(S[k].saldo)+' ('+fd(S[k].fecha)+')'; }).join('')+(''); }

  /* ---------- eventos ---------- */
  var tSave=null; function guardarLuego(){ clearTimeout(tSave); tSave=setTimeout(function(){ if(typeof scheduleSave==='function') scheduleSave(); },1500); }
  document.addEventListener('click',function(e){
    var t=e.target, c=function(sel){ return t.closest&&t.closest(sel); };
    var a=c('[data-nimp]'); if(a){ var w=a.getAttribute('data-nimp');
      if(w==='subir') window.nImportarExtractos();
      else if(w==='drive') window.nImpDrive(true);
      else if(w==='permiso'){ if(typeof getToken==='function') getToken(true).then(function(){ _permOk=null; window.nImpDrive(true); }).catch(function(){}); }
      else if(w==='redo'){ var d=document.getElementById('nImpDesde'); if(d&&d.value&&ST){ ST.desde=d.value; analizar(); pintar(); } }
      ult(); return; }
    var all=c('[data-npall]'); if(all){ var n=0; pend().slice().forEach(function(x){ if(completo(x)&&confirmar(x,true)) n++; }); rehacer(); return; }
    var no=c('[data-npno]'); if(no){ var x=pPorId(no.getAttribute('data-npno')); if(!x) return; vistos()[x.key]='i'+x.l.f.replace(/-/g,'').slice(2); DB.movPend=pend().filter(function(y){ return y!==x; }); rehacer(); return; }
    var sp=c('[data-npsp]'); if(sp){ var x2=pPorId(sp.getAttribute('data-npsp')); if(!x2) return; var q0=x2.parts[0]; x2.parts.push({f:q0.f,k:q0.k,co:'',d:'',c:'',t:q0.t,r:true,imp:0}); guardarLuego(); renderMovs(); return; }
    var rb=c('[data-nprb]'); if(rb){ var x3=pPorId(rb.getAttribute('data-np')), q=x3&&x3.parts[+rb.getAttribute('data-nj')]; if(!q) return; q.r=!q.r; guardarLuego(); renderMovs(); return; }
    var bx=c('[data-npx]'); if(bx){ var x4=pPorId(bx.getAttribute('data-np')); if(!x4) return; var qq=x4.parts.splice(+bx.getAttribute('data-nj'),1)[0]; x4.parts[0].imp=r2(num(x4.parts[0].imp)+num(qq.imp)); guardarLuego(); renderMovs(); return; }
    var dt=c('[data-nimpdet] > summary'); if(dt){ var id=dt.parentElement.getAttribute('data-nimpdet'); setTimeout(function(){ window['_nimpO'+id]=dt.parentElement.open; },0); }
  },true);
  function campo(e){ var t=e.target; if(!t.getAttribute) return;
    if(t.classList&&t.classList.contains('npCk')){ if(e.type!=='change') return; var x0=pPorId(t.getAttribute('data-npck')); if(!x0) return;
      if(t.checked){ if(confirmar(x0)) rehacer(); else t.checked=false; } return; }
    var f=t.getAttribute('data-nf'), id=t.getAttribute('data-np'); if(!f||!id) return; var x=pPorId(id), j=+t.getAttribute('data-nj'), q=x&&x.parts[j]; if(!q) return;
    if(f==='imp'){ q.imp=r2(num(t.value)); var P=x.parts; if(P.length>1){ var L=(j===P.length-1)?0:P.length-1, otras=P.reduce(function(a,z,k){ return k===L?a:a+num(z.imp); },0);
        P[L].imp=r2(Math.max(0,Math.abs(x.l.imp)-otras)); document.querySelectorAll('[data-np="'+id+'"][data-nj="'+L+'"][data-nf="imp"]').forEach(function(i){ i.value=P[L].imp.toFixed(2); });
        document.querySelectorAll('[data-npid="'+id+'"] .np-dif').forEach(function(d){ d.innerHTML=difTxt(x); }); } }
    else q[f]=t.value;
    /* lo mismo en la tabla y en la tarjeta del móvil */
    document.querySelectorAll('[data-np="'+id+'"][data-nj="'+j+'"][data-nf="'+f+'"]').forEach(function(i){ if(i!==t&&f!=='imp') i.value=t.value; });
    guardarLuego();
  }
  document.addEventListener('input',campo); document.addEventListener('change',campo);
  if(typeof renderMovs==='function'){ var o=renderMovs; renderMovs=function(){ var r=o.apply(this,arguments); try{ if((limpiarPendR4()+repararPendR4())&&typeof scheduleSave==='function') scheduleSave(); montar(); ult(); inyectar(); var V=document.getElementById('view-movimientos'); if(V&&V.classList.contains('active')) setTimeout(function(){ window.nImpDrive(false); },800); }catch(e){ console.warn('[pendientes]',e); } return r; }; }
  setTimeout(function(){ try{ montar(); if(document.getElementById('movTable')) inyectar(); }catch(e){} },1500);

  var st=document.createElement('style'); st.textContent=
    '#blkMovImp .nimp-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px}.nimp-ult{font-size:12px;flex-basis:100%}'+
    '.nimp-sum{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:10px 12px;font-size:13px;margin:6px 0 10px}'+
    '.nimp-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.nimp-chips span{border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700}'+
    '.nimp-chips .ok{background:#DCFCE7;color:#166534}.nimp-chips .nw{background:#FEF3C7;color:#92400E}.nimp-chips .tr{background:#F1F5F9;color:#475569}.nimp-chips .vs{background:#F8FAFC;color:#64748B}'+
    '.nimp-desde{margin-top:8px;font-size:12px;color:#475569}.nimp-desde input{font-size:12px;padding:2px 4px}'+
    '.nimp-av{background:#FEF3C7;color:#92400E;border-radius:8px;padding:6px 10px;font-size:12.5px;margin-bottom:8px}'+
    '.nimp-det{margin-top:8px;border:1px solid #E5E9EF;border-radius:10px;padding:6px 10px;background:#fff}.nimp-det summary{cursor:pointer;font-weight:700;font-size:13px}'+
    '.nimp-dl{font-size:12.5px;line-height:1.7;margin-top:6px;max-height:320px;overflow:auto}.nimp-rchip{background:#EDE9FE;color:#6D28D9;border-radius:999px;padding:0 7px;font-size:11px;font-weight:700}'+
    '.np-bar{background:#FFFBEB;border:1px solid #FCD34D;color:#78350F;border-radius:10px;padding:8px 12px;font-size:13px;margin:6px 0 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
    'tr.npend td,tr.npend2 td{background:#FFFBEB}tr.npend td:first-child{box-shadow:inset 3px 0 #F59E0B}tr.npend2 td:first-child{box-shadow:inset 3px 0 #F59E0B}'+
    'tr.npend.reemb td,tr.npend2.reemb td{background:#F5F3FF}tr.npend.reemb td:first-child,tr.npend2.reemb td:first-child{box-shadow:inset 3px 0 #7C3AED}'+
    'tr.npend td{border-bottom:none!important;padding-top:6px!important;padding-bottom:2px!important}tr.npend2 td{padding-top:0!important;padding-bottom:8px!important;border-bottom:1px solid #FDE68A}'+
    '.np-in{font-size:12.5px;padding:4px 6px;border:1px solid #E2E8F0;border-radius:7px;background:#fff;width:100%;box-sizing:border-box;min-width:0}.np-in[disabled]{background:#EEF0F4;color:#94A3B8}'+
    '.np-f{max-width:132px}.np-imp{max-width:96px;text-align:right}.npCk{width:18px;height:18px;accent-color:#16A34A}'+
    '.np-l2{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12px}.np-bk{color:#475569;flex:1 1 280px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.np-d{max-width:220px}'+
    '.np-nota{color:#B45309;font-size:11.5px;flex-basis:100%}.np-pt{color:#6D28D9;font-weight:700;font-size:12px}'+
    '.np-rb{border:1.5px solid #C4B5FD;background:#fff;color:#6D28D9;border-radius:999px;font-size:12px;font-weight:700;padding:3px 10px;cursor:pointer;white-space:nowrap}.np-rb.on{background:#7C3AED;border-color:#7C3AED;color:#fff}'+
    '.np-sp,.np-no{border:1px solid #E2E8F0;background:#fff;border-radius:8px;font-size:11.5px;color:#475569;padding:3px 8px;cursor:pointer;white-space:nowrap}.np-no:hover{background:#FEF2F2;color:#B91C1C}.np-sp:hover{background:#EFF6FF}'+
    '.np-x{border:none;background:none;color:#94A3B8;cursor:pointer;font-size:14px}.np-dif .ok{color:#15803D;font-weight:700}.np-dif .ko{color:#B91C1C;font-weight:700}'+
    '.mvc.npend{background:#FFFBEB;border:1px solid #FCD34D;border-left:4px solid #F59E0B;border-radius:12px;padding:10px;margin:6px 0}'+
    '.np-ch{display:flex;gap:8px;align-items:flex-start}.np-chm{flex:1;min-width:0;font-size:12.5px}.np-ch .imp{font-weight:800;white-space:nowrap}.np-ch .imp.neg{color:#B91C1C}.np-ch .imp.pos{color:#15803D}'+
    '.np-cp{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.np-cp .np-k{grid-column:1/-1}.np-cp .np-pt{grid-column:1/-1;display:flex;justify-content:space-between}.np-cp.reemb{background:#F5F3FF;border-radius:8px;padding:6px}'+
    '.np-cf{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:8px;flex-wrap:wrap}';
  document.head.appendChild(st);
})();
