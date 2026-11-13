const daftarSoal = [
  {
    teks: "Berapa nilai desimal dari 0110?",
    jawaban: "6",
    petunjuk: ["Cari bobot yang sakelarnya bernilai 1.", "Bobot yang aktif adalah 4 dan 2."],
    pembahasan: "0110 bernilai 4 + 2 = 6."
  },
  {
    teks: "Tulis angka 9 dalam biner dengan 4 digit.",
    jawaban: "1001",
    petunjuk: ["Mulai dari bobot 8.", "Setelah mengambil 8, kamu masih membutuhkan 1."],
    pembahasan: "9 = 8 + 1, jadi kode binernya 1001."
  },
  {
    teks: "Berapa nilai desimal dari 1010?",
    jawaban: "10",
    petunjuk: ["Baca bobot dari kiri: 8, 4, 2, 1.", "Jumlahkan bobot 8 dan 2."],
    pembahasan: "1010 bernilai 8 + 2 = 10."
  },
  {
    teks: "Tulis angka 7 dalam biner dengan 4 digit.",
    jawaban: "0111",
    petunjuk: ["Angka 7 lebih kecil dari bobot 8.", "Gunakan bobot 4, 2, dan 1."],
    pembahasan: "7 = 4 + 2 + 1, jadi kode binernya 0111."
  },
  {
    teks: "Berapa nilai desimal dari 1111?",
    jawaban: "15",
    petunjuk: ["Keempat sakelar menyala.", "Jumlahkan 8 + 4 + 2 + 1."],
    pembahasan: "1111 bernilai 15."
  }
];

const formKuis = document.querySelector("#form-kuis");
const barMisi = document.querySelector("#bar-misi");
const progres = document.querySelector("#progres");
const soal = document.querySelector("#soal");
const inputJawaban = document.querySelector("#jawaban");
const umpanBalik = document.querySelector("#umpan-balik");
const lanjutSoal = document.querySelector("#lanjut-soal");
const lanjutSumatif = document.querySelector("#lanjut-sumatif");
const lihatRekap = document.querySelector("#lihat-rekap");
const ulangMisi = document.querySelector("#ulang-misi");

let indeksSoal = 0;
let jumlahBenar = 0;
let benarTanpaPetunjuk = 0;
let percobaanSalah = 0;
let soalSelesai = false;

function tampilkanSoal() {
  percobaanSalah = 0;
  soalSelesai = false;
  barMisi.value = indeksSoal;
  progres.textContent = `Soal ${indeksSoal + 1} dari ${daftarSoal.length}`;
  soal.textContent = daftarSoal[indeksSoal].teks;
  inputJawaban.value = "";
  umpanBalik.textContent = "";
  formKuis.hidden = false;
  lanjutSoal.hidden = true;
  ulangMisi.hidden = true;
  lihatRekap.hidden = true;
  lanjutSumatif.hidden = true;
  inputJawaban.focus();
}

function mulaiMisi() {
  indeksSoal = 0;
  jumlahBenar = 0;
  benarTanpaPetunjuk = 0;
  tampilkanSoal();
}

function selesaikanSoal(pesanSoal) {
  soalSelesai = true;
  barMisi.value = indeksSoal + 1;
  formKuis.hidden = true;
  umpanBalik.textContent = pesanSoal;
  lanjutSoal.textContent = indeksSoal === daftarSoal.length - 1
    ? "Lihat hasil"
    : "Soal berikutnya";
  lanjutSoal.hidden = false;
  lanjutSoal.focus();
}

function tampilkanHasil() {
  let bintang = 0;
  if (jumlahBenar >= 4) bintang = 1;
  if (jumlahBenar === 5) bintang = 2;
  if (benarTanpaPetunjuk === 5) bintang = 3;
  const tersimpan = simpanRekap({ bintang, benar: jumlahBenar, mandiri: benarTanpaPetunjuk });

  const status = bintang > 0 ? "Misi lulus!" : "Coba ulangi misi.";
  progres.textContent = `${status} ${bintang} dari 3 bintang.`;
  umpanBalik.textContent =
    `${jumlahBenar}/5 benar. ${benarTanpaPetunjuk} benar tanpa petunjuk.`;

  formKuis.hidden = true;
  lanjutSoal.hidden = true;
  ulangMisi.hidden = false;
  lihatRekap.hidden = false;
  if (!tersimpan) umpanBalik.textContent += " Browser tidak dapat menyimpan rekap.";
  lanjutSumatif.hidden = !tersimpan;
  (tersimpan ? lanjutSumatif : lihatRekap).focus();
}

ulangMisi.addEventListener("click", mulaiMisi);

formKuis.addEventListener("submit", event => {
  event.preventDefault();
  if (soalSelesai) return;

  const soalAktif = daftarSoal[indeksSoal];

  if (inputJawaban.value.trim() === soalAktif.jawaban) {
    jumlahBenar++;
    if (percobaanSalah === 0) benarTanpaPetunjuk++;
    selesaikanSoal(`Benar! ${soalAktif.pembahasan}`);
    return;
  }

  percobaanSalah++;
  if (percobaanSalah === 3) {
    selesaikanSoal(soalAktif.pembahasan);
  } else {
    umpanBalik.textContent = `Petunjuk: ${soalAktif.petunjuk[percobaanSalah - 1]}`;
    inputJawaban.select();
  }
});

lanjutSoal.addEventListener("click", () => {
  indeksSoal++;
  if (indeksSoal === daftarSoal.length) {
    tampilkanHasil();
  } else {
    tampilkanSoal();
  }
});

mulaiMisi();
