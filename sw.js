const root=self.registration.scope
const key='sore-subject-v7-'+root
const path=s=>new URL(s,root).href
const page=path('index.html')
const assets=['manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','favicon.png'].map(path)
self.addEventListener('install',event=>event.waitUntil(
 caches.open(key).then(cache=>cache.addAll([page,...assets])).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const r=event.request
 if(r.method!=='GET')return
 const url=new URL(r.url)
 url.search='';url.hash=''
 if(r.mode==='navigate'&&(url.href===page||url.href===root)){
  event.respondWith((async()=>{
   const cache=await caches.open(key)
   try{
    const response=await fetch(r)
    if(response.ok&&response.headers.get('content-type')?.includes('text/html'))await cache.put(page,response.clone()).catch(()=>{})
    if(response.status<500)return response
    return await cache.match(page)||response
   }catch{return await cache.match(page)||Response.error()}
  })())
 }else if(assets.includes(r.url))event.respondWith(caches.open(key).then(async c=>await c.match(r)||fetch(r)))
})
