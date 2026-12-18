// A ficha e os links de leitura sempre consultam o servidor.
const CACHE = 'convergencia-assets-v2'
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(['/offline.html','/icon-192.png','/icon-512.png'])))
})
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('convergencia-assets-')&&k!==CACHE).map(k=>caches.delete(k)))))
})
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url)
  if(url.origin!==location.origin || req.method!=='GET' || url.pathname.startsWith('/api/')) return
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).catch(()=>caches.match('/offline.html')))
  }else if(url.pathname==='/icon-192.png' || url.pathname==='/icon-512.png'){
    // Guardados na instalação para a tela offline: o cache responde primeiro e a rede só cobre uma falta.
    event.respondWith(caches.match(req).then(hit=>hit||fetch(req)))
  }else if(url.pathname.startsWith('/design/') || url.pathname.startsWith('/_next/static/')){
    event.respondWith(fetch(req).then(response=>{
      if(response.ok) {
        const copy = response.clone()
        caches.open(CACHE).then(cache=>cache.put(req,copy)).catch(()=>{})
      }
      return response
    }).catch(()=>caches.match(req)))
  }
})
