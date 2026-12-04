"use strict";
const CACHE_NAME = "bit-quest-adventure-v9";
const FILES = [
  "./", "./rewards.js", "./lesson1.js", "./lesson2.js", "./lesson3.js", "./bonus.html", "./hadiah.html", "./skor.html", "./profil.html", "./index.html", "./pilihan.html", "./cek-awal.html", "./materi.html",
  "./peta.html", "./simulasi.html", "./misi.html", "./sumatif.html", "./rekap.html",
  "./style.css", "./app.js", "./offline.js", "./manifest.webmanifest",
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
    return cached || fetch(event.request);
  })());
});
