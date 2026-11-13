function tampilkanRekap() {
  const rekap = bacaRekap();
  if (!rekap) return;

  document.querySelector("#bintang").textContent =
    "★".repeat(rekap.bintang) + "☆".repeat(3 - rekap.bintang);
  document.querySelector("#rekap-terbaik").textContent =
    `Hasil terbaik: ${rekap.bintang}/3 bintang · ${rekap.benar}/5 benar · ${rekap.mandiri} benar tanpa petunjuk.`;
  document.querySelector("#ulang-rekap").hidden = false;
  document.querySelector("#mulai-belajar").hidden = true;
}

window.addEventListener("pageshow", tampilkanRekap);

window.addEventListener("pageshow", () => {
  const hasil = bacaSumatif();
  const bolehMulai = Boolean(bacaRekap());
  document.querySelector("#buka-sumatif").hidden = !bolehMulai;
  document.querySelector("#info-sumatif").hidden = bolehMulai;
  if (hasil) {
    document.querySelector("#rekap-sumatif").textContent =
      "Percobaan terakhir: " + ringkasanSumatif(hasil);
  }
});
