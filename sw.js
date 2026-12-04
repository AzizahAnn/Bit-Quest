"use strict";
const CACHE_NAME = "bit-quest-adventure-v22";
const FILES = [
  "./", "./panduan.html", "./journey7.js", "./perjalanan.html", "./quest6.js", "./lkpd.html", "./ekspedisi.html", "./adaptive.js", "./audio.js", "./audio/transkrip.json", "./rewards.js", "./lesson1.js", "./lesson2.js", "./lesson3.js", "./bonus.html", "./hadiah.html", "./skor.html", "./profil.html", "./index.html", "./pilihan.html", "./cek-awal.html", "./materi.html",
  "./peta.html", "./simulasi.html", "./misi.html", "./sumatif.html", "./rekap.html",
  "./style.css", "./app.js", "./offline.js", "./manifest.webmanifest",
  ...Array.from({length:3},(_,m)=>Array.from({length:[12,16,12][m]},(_,i)=>"./audio/"+(m+1)+"-"+String(i+1).padStart(2,"0")+".mp3")).flat(),
  "./icon.svg", "./icon-192.png", "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(FILES)));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("bit-quest-adventure-") && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request, { ignoreSearch: true });
    if (!cached) return fetch(event.request);
    const range = event.request.headers.get("Range");
    if (!range || !new URL(event.request.url).pathname.endsWith(".mp3")) return cached;
    const bytes = await cached.arrayBuffer(), size = bytes.byteLength;
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    let start = match && match[1] ? Number(match[1]) : 0;
    let end = match && match[2] ? Number(match[2]) : size-1;
    if (match && !match[1] && match[2]) { start=Math.max(0,size-end); end=size-1; }
    end=Math.min(end,size-1);
    if (!match || (!match[1] && !match[2]) || start>=size || start>end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
    return new Response(bytes.slice(start,end+1),{status:206,headers:{"Content-Type":"audio/mpeg","Accept-Ranges":"bytes","Content-Range":`bytes ${start}-${end}/${size}`,"Content-Length":String(end-start+1)}});
  })());
});
