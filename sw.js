const CACHE = 'physicaldje-v1.0.0';
const ROOT = new URL('./', self.location.href);
const SHELL = ['./','./index.html','./manifeste.json','./icon.svg'].map(p => new URL(p, ROOT).href);
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('physicaldje-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== ROOT.origin || !u.pathname.startsWith(ROOT.pathname)) return;
  if(e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => {if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(SHELL[1],copy)).catch(()=>{});}return r;}).catch(()=>caches.match(SHELL[1])));
  } else if(SHELL.includes(u.href)) {
    e.respondWith(caches.match(e.request).then(r=>r || fetch(e.request)));
  }
});