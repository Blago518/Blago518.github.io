// 店舗アプリのページの部品（index.html・core.js・sync.js・shops.js・アイコン）を端末に置き、電波が無い店でも開けるようにする（2026-12-15）.
// いつもはネットが先（新しい版がすぐ届く）。4秒で届かない・つながらない時だけ、前に置いた物を使う。相場データ（暗号化した配信）は扱わない（アプリが IndexedDB に持つ）
"use strict";
const CACHE = "aurora-store-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;   // 相場の配信・API・ほかのサイトは触らない
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = url.origin + url.pathname;   // ?r=版 は同じ物として置く
    try {
      const net = await Promise.race([fetch(req), new Promise((_, ng) => setTimeout(() => ng(new Error("timeout")), 4000))]);
      if (net && net.ok) cache.put(key, net.clone()).catch(() => {});
      return net;
    } catch (err) {
      const hit = await cache.match(key);
      if (hit) return hit;
      throw err;
    }
  })());
});
