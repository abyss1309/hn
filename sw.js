var C='hn-v2';
var A=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
var ICONS=['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
function kv(k){return new Promise(function(res){try{var r=indexedDB.open('photoflip',1);r.onupgradeneeded=function(){r.result.createObjectStore('kv')};r.onsuccess=function(){var d=r.result;try{var q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=function(){res(q.result)};q.onerror=function(){res()}}catch(e){res()}};r.onerror=function(){res()}}catch(e){res()}})}
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(A)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function custom(path){
  var f=path.split('/').pop();
  if(f==='manifest.webmanifest'){
    return kv('name').then(function(n){
      var name=(typeof n==='string'&&n)?n:'HN';
      var m={name:name,short_name:name,start_url:'./',scope:'./',display:'standalone',orientation:'portrait',background_color:'#009178',theme_color:'#009178',
        icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]};
      return new Response(JSON.stringify(m),{headers:{'Content-Type':'application/manifest+json'}});
    });
  }
  if(ICONS.indexOf(f)>=0){
    return kv('icon').then(function(d){
      if(typeof d!=='string'||d.indexOf('data:')!==0)return null;
      return fetch(d).then(function(r){return r.blob()}).then(function(b){return new Response(b,{headers:{'Content-Type':'image/png'}})});
    }).catch(function(){return null});
  }
  return Promise.resolve(null);
}
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(custom(u.pathname).then(function(resp){
    if(resp)return resp;
    if(r.mode==='navigate'){
      return fetch(r).then(function(res){var cp=res.clone();caches.open(C).then(function(c){c.put('index.html',cp)});return res}).catch(function(){return caches.match('index.html')});
    }
    return caches.match(r,{ignoreSearch:true}).then(function(m){return m||fetch(r).then(function(res){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)});return res})});
  }));
});
