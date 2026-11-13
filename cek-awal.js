const formAwal = document.querySelector("#cek-awal");
const hasilAwal = document.querySelector("#hasil-awal");

formAwal.addEventListener("submit", event => {
  event.preventDefault();
  const jawaban = new FormData(formAwal);
  const kunciJawaban = { q1: "1", q2: "6", q3: "1011" };
  const skor = Object.entries(kunciJawaban)
    .filter(([soal, kunci]) => jawaban.get(soal) === kunci).length;
  const jalur = skor < 2 ? "dasar" : skor === 2 ? "standar" : "lanjutan";

  try {
    localStorage.setItem("bit-quest-jalur-1", jalur);
  } catch {
    // Jalur tetap diteruskan melalui tautan.
  }

  tampilkanJalur(jalur);
  formAwal.hidden = true;
  hasilAwal.hidden = false;
  document.querySelector("#judul-hasil").focus();
});

document.querySelector("#ulang-awal").addEventListener("click", () => {
  formAwal.reset();
  hasilAwal.hidden = true;
  formAwal.hidden = false;
  formAwal.querySelector("input").focus();
});
