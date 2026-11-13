window.addEventListener("pageshow", () => {
  const selesai = Boolean(bacaRekap());
  const formatif = document.querySelector("#buka-formatif");
  formatif.href = selesai ? "misi.html" : "cek-awal.html";
  formatif.textContent = selesai ? "Ulangi latihan formatif" : "Mulai alur belajar";
  document.querySelector("#status-sumatif").hidden = selesai;
  document.querySelector("#mulai-sumatif").hidden = !selesai;
});
