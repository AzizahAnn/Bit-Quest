"use strict";
const offlineStatus = document.querySelector("#offline-status");

async function prepareOffline() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) {
    offlineStatus.textContent = "Gunakan Live Server atau tautan HTTPS untuk menyiapkan akses luring.";
    return;
  }
  try {
    await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    const cache = await caches.open("bit-quest-adventure-v10");
    const ready = await cache.match("./audio/3-12.mp3");
    offlineStatus.textContent = ready ? "✓ Siap digunakan luring di perangkat ini" : "Menyiapkan berkas luring…";
  } catch {
    offlineStatus.textContent = "Persiapan luring belum selesai. Coba muat ulang saat online.";
  }
}
prepareOffline();
