const kunciRekap = "bit-quest-modul-1";

function bacaRekap() {
  try {
    return JSON.parse(localStorage.getItem(kunciRekap));
  } catch {
    return null;
  }
}

function simpanRekap(baru) {
  const lama = bacaRekap();
  const nilai = rekap => rekap.bintang * 100 + rekap.benar * 10 + rekap.mandiri;
  if (lama && nilai(lama) >= nilai(baru)) return true;

  try {
    localStorage.setItem(kunciRekap, JSON.stringify(baru));
    return true;
  } catch {
    return false;
  }
}

const kunciSumatif = "bit-quest-sumatif-modul-1";

function bacaSumatif() {
  try {
    return JSON.parse(localStorage.getItem(kunciSumatif));
  } catch {
    return null;
  }
}

function simpanSumatif(hasil) {
  try {
    localStorage.setItem(kunciSumatif, JSON.stringify(hasil));
    return true;
  } catch {
    return false;
  }
}

function ringkasanSumatif(hasil) {
  const nilai = new Intl.NumberFormat("id-ID").format(hasil.nilai);
  const status = hasil.nilai >= 75 ? "Tuntas" : "Belum tuntas";
  return `${hasil.benar}/8 benar · Nilai ${nilai}/100 · ${status}`;
}
