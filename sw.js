// 한자랑 놀자 오프라인 저장 장치 (v26.12.03.23.01)
// 처음 열 때 파일을 기기에 저장해 두고, 다음부터는 저장해 둔 것으로 바로 엶.
// 인터넷이 되면 뒤에서 새 파일을 받아 두었다가 다음에 열 때 씀. 버전이 바뀌면 이 파일 내용도 바뀌어 새로 설치됨.
const V = 'hanja-v26.12.03.23.01';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hanja-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(res => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.then(r => r || (req.mode === 'navigate' ? c.match('./index.html') : r));
  })));
});
