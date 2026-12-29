/* Lưu game vào máy để chơi khi không có mạng. Đổi số phiên bản khi sửa fonts hoặc icons. */
const PRE='ghep-hinh-', CACHE=PRE+'v1';
const FILES=['./','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png',
  'fonts/baloo-2-latin-700-normal.woff2',
  'fonts/baloo-2-vietnamese-700-normal.woff2',
  'fonts/be-vietnam-pro-latin-400-normal.woff2',
  'fonts/be-vietnam-pro-latin-600-normal.woff2',
  'fonts/be-vietnam-pro-vietnamese-400-normal.woff2',
  'fonts/be-vietnam-pro-vietnamese-600-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!=CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!='GET'||new URL(q.url).origin!=location.origin)return;
  if(q.mode=='navigate'){ // trang chính: có mạng thì lấy bản mới, quá 3 giây hoặc mất mạng thì dùng bản đã lưu
    const net=fetch(q).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put('./',k)))}return r});
    e.respondWith(Promise.race([net.catch(()=>null),new Promise(ok=>setTimeout(ok,3000,null))]).then(async r=>r&&r.ok?r:(await caches.match('./'))||net));return}
  e.respondWith(caches.match(q).then(r=>r||fetch(q)));
});
