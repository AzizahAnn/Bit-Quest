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
