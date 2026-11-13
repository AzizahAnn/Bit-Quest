const soalSumatif = [
  ["Berapa nilai desimal dari 0011?", "3"],
  ["Berapa nilai desimal dari 0100?", "4"],
  ["Berapa nilai desimal dari 1011?", "11"],
  ["Berapa nilai desimal dari 1110?", "14"],
  ["Tulis angka 2 dalam biner dengan 4 digit.", "0010"],
  ["Tulis angka 8 dalam biner dengan 4 digit.", "1000"],
  ["Tulis angka 12 dalam biner dengan 4 digit.", "1100"],
  ["Tulis angka 13 dalam biner dengan 4 digit.", "1101"]
];
const formSumatif = document.querySelector("#form-sumatif");
const tempatSoal = document.querySelector("#soal-sumatif");

if (bacaRekap()) {
  soalSumatif.forEach(([pertanyaan, jawaban], indeks) => {
    const kelompok = document.createElement("div");
    kelompok.className = "latihan-jalur";
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.id = input.name = "jawaban-" + indeks;
    label.htmlFor = input.id;
    label.textContent = `${indeks + 1}. ${pertanyaan}`;
    input.inputMode = "numeric";
    input.autocomplete = "off";
    input.required = true;
    input.pattern = jawaban.length === 4 ? "[01]{4}" : "[0-9]{1,2}";
    input.title = jawaban.length === 4 ? "Masukkan tepat 4 digit biner." : "Masukkan 1 atau 2 digit desimal.";
    kelompok.append(label, input);
    tempatSoal.append(kelompok);
  });

  formSumatif.hidden = false;
  formSumatif.addEventListener("submit", event => {
    event.preventDefault();
    const isian = new FormData(formSumatif);
    const benar = soalSumatif.filter(([, kunci], indeks) => {
      const jawaban = isian.get("jawaban-" + indeks);
      return kunci.length === 4 ? jawaban === kunci : Number(jawaban) === Number(kunci);
    }).length;
    const hasil = { benar, nilai: benar / soalSumatif.length * 100 };
    const tersimpan = simpanSumatif(hasil);
    formSumatif.hidden = true;
    document.querySelector("#hasil-sumatif").textContent =
      ringkasanSumatif(hasil) + (tersimpan ? "" : ". Browser tidak dapat menyimpan nilai.");
  });
} else {
  document.querySelector("#syarat-sumatif").hidden = false;
}
