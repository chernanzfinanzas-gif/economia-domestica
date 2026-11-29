/* CALCULADORA (app propia del móvil, 29-nov-2026).
   PRIMERO LA RED: si hay cobertura se baja siempre lo último (así llegan solas las mejoras de la calculadora
   de la app). Si no hay red, se sirve la copia guardada en el aparato y la calculadora abre igual.
   Solo ficheros de este mismo sitio y solo lecturas (GET). */
var ALMACEN = 'kh-calculadora-v1';
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
function propia(u){ try{ return new URL(u).origin === self.location.origin; }catch(e){ return false; } }
function clave(u){ var x = new URL(u); x.search = ''; x.hash = ''; return x.href; }
function redPrimero(req){
  return caches.open(ALMACEN).then(function(cache){
    return fetch(req, {cache:'no-store'}).then(function(resp){
      if(resp && resp.status === 200) cache.put(clave(req.url), resp.clone()).catch(function(){});
      return resp;
    }).catch(function(err){
      return cache.match(clave(req.url)).then(function(hit){
        if(hit) return hit;
        if(req.mode === 'navigate') return cache.match(self.registration.scope).then(function(h){ if(h) return h; throw err; });
        throw err;
      });
    });
  });
}
self.addEventListener('fetch', function(e){
  var r = e.request;
  if(r.method !== 'GET' || !propia(r.url) || r.headers.get('range')) return;
  e.respondWith(redPrimero(r));
});
/* la página manda su lista de ficheros: se guardan los que aún no estén */
self.addEventListener('message', function(e){
  var l = e.data && e.data.guardar; if(!Array.isArray(l)) return;
  e.waitUntil(caches.open(ALMACEN).then(function(cache){
    return Promise.all(l.map(function(u){
      return cache.match(clave(u)).then(function(h){ if(h) return;
        return fetch(u, {cache:'no-store'}).then(function(r){ if(r && r.status === 200) return cache.put(clave(u), r); }).catch(function(){}); });
    }));
  }));
});
