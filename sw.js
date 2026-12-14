/* Mode hors ligne : les pages sont gardées en mémoire après la première ouverture.
   Avec internet, la version la plus récente est toujours récupérée en priorité. */
var V='eps-v19';
var FICHIERS=['./','index.html','tournoi.html','raquettes.html','biathlon.html','demifond.html','natation.html','appel.html','eva6eps.html','orientation.html'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){
    return Promise.all(FICHIERS.map(function(f){return c.add(f).catch(function(){});}));
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);if(u.origin!==location.origin)return;
  var cache=function(){return caches.match(r,{ignoreSearch:true}).then(function(x){return x||caches.match('index.html');});};
  var reseau=fetch(r).then(function(rep){
    if(rep&&rep.ok){var cp=rep.clone();caches.open(V).then(function(c){c.put(r,cp);});}
    return rep;
  });
  /* réseau d'abord ; si pas de réponse en 4 s ou hors ligne, on prend la copie gardée */
  e.respondWith(Promise.race([reseau,new Promise(function(res){setTimeout(function(){cache().then(function(x){if(x)res(x);});},4000);})]).catch(cache));
});
