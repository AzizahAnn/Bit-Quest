"use strict";

const app = document.querySelector("#app");
const moduleId = ["1", "2", "3"].includes(new URLSearchParams(location.search).get("modul"))
  ? new URLSearchParams(location.search).get("modul") : "1";
const moduleInfo = {
  "1": { title: "Biner–Desimal", bits: 4, targets: [[3, 5, 9], [6, 10, 11], [7, 11, 13]], labels: ["Lampu Bit", "Kargo Energi", "Perbaikan Kode"] },
  "2": { title: "Oktal & Heksadesimal", bits: 8, targets: [[9, 21, 35], [18, 45, 58], [33, 65, 129]], labels: ["Portal Oktal", "Kargo Heksadesimal", "Perbaikan Terminal"] },
  "3": { title: "Pengelompokan Bit", bits: 8, targets: [[11, 29, 43], [26, 58, 106], [47, 95, 175]], labels: ["Jembatan 3 Bit", "Kargo 4 Bit", "Detektif Pola"] }
};
const config = moduleInfo[moduleId];
const weights = Array.from({ length: config.bits }, (_, i) => 2 ** (config.bits - i - 1));
const studentListKey = "bit-quest-daftar-siswa";
const activeStudentKey = "bit-quest-siswa-aktif";
function getRaw(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
let students = getRaw(studentListKey, []);
if (!Array.isArray(students)) students = [];
let student = students.find(item => item.id === getRaw(activeStudentKey, "")) ??
  { id: "utama", name: "", color: "violet", accessory: "none" };
function storageKey(key) {
  if (student.id === "utama" && moduleId === "1") return key;
  return key + ":siswa:" + student.id + ":modul:" + moduleId;
}
function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}
const page = document.body.dataset.page;
let storageAvailable = true;

function read(key, fallback = null) {
  try { return JSON.parse(localStorage.getItem(storageKey(key))) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(storageKey(key), JSON.stringify(value)); return true; }
  catch { storageAvailable = false; toast("Hasil belum tersimpan. Browser membatasi penyimpanan."); return false; }
}
function validResult(value, max) {
  return value && Number.isInteger(value.benar) && value.benar >= 0 && value.benar <= max;
}
const profile = read("bit-quest-petualangan", {});
let mode = ["visual", "audio", "coba"].includes(profile.mode) ? profile.mode : "visual";
let level = ["dasar", "standar", "lanjutan"].includes(profile.level) ? profile.level : "dasar";
if (diagnosticResult()) level = diagnosticResult().level;
const levelNames = { dasar: "Bantuan langkah demi langkah", standar: "Latihan dua arah", lanjutan: "Tantangan prediksi" };

function toast(message) {
  const node = document.querySelector("#toast");
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { node.hidden = true; }, 5000);
}
function mascot() {
  return '<svg class="mascot" viewBox="0 0 140 150" role="img" aria-label="Bit, robot kotak berantena emas"><ellipse cx="70" cy="139" rx="43" ry="8" fill="#d8c5ef"/><path d="M70 18V30" stroke="#6545bc" stroke-width="5"/><circle cx="70" cy="13" r="7" fill="#ffcb68"/><rect x="25" y="35" width="90" height="93" rx="17" fill="#cfb5ff" stroke="#6545bc" stroke-width="3"/><rect x="33" y="43" width="74" height="75" rx="12" fill="#fffdf9"/><rect class="arm" x="14" y="66" width="13" height="33" rx="6" fill="var(--bit-arm-color, #a58ada)" stroke="none" style="stroke:none"/><path class="arm" d="M115 86L130 70" stroke="#a58ada" stroke-width="11" stroke-linecap="round"/><ellipse class="eye" cx="51" cy="78" rx="6" ry="9" fill="#332751"/><ellipse class="eye" cx="89" cy="78" rx="6" ry="9" fill="#332751"/><circle cx="43" cy="94" r="7" fill="#f5bfc9"/><circle cx="97" cy="94" r="7" fill="#f5bfc9"/><path class="mouth-normal" d="M52 95Q70 113 88 95" fill="none" stroke="#332751" stroke-width="5" stroke-linecap="round"/><path class="mouth-think" d="M61 103H80" stroke="#332751" stroke-width="5" stroke-linecap="round"/><path class="mouth-happy" d="M50 94Q70 125 90 94Z" fill="#332751"/><g class="bit-glasses"><rect x="38" y="66" width="26" height="23" rx="7" fill="none" stroke="#0c2634" stroke-width="4"/><rect x="76" y="66" width="26" height="23" rx="7" fill="none" stroke="#0c2634" stroke-width="4"/><path d="M64 74H76" stroke="#0c2634" stroke-width="4"/></g><g class="bit-crown"><path d="m38 42-3-25 22 11 13-19 13 19 22-11-3 25Z" fill="#ffd86b" stroke="#a56a10" stroke-width="2"/></g><path d="M43 128L40 135M97 128L100 135" stroke="#6545bc" stroke-width="7" stroke-linecap="round"/></svg>';
}
function guide(message) {
  return '<aside class="guide" data-mood="normal">' + mascot() + '<div class="bubble" id="bit-message" role="status">' + (student.name ? 'Hai, ' + escapeText(student.name) + '! ' : '') + message + '</div><span class="pill">' + levelNames[level] + '</span></aside>';
}
function say(message, mood = "normal") {
  const text = document.querySelector("#bit-message");
  if (text) text.textContent = (student.name ? student.name + ", " : "") + message;
  const node = document.querySelector(".guide");
  if (node) node.dataset.mood = mood;
}
function celebrate() {
  playBitEffect("reward");
  const area = document.createElement("div");
  area.className = "confetti";
  area.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 24; i++) {
    const confetti = document.createElement("i");
    confetti.style.left = (i * 4.3) + "%";
    confetti.style.background = ["#8dcfa8", "#aa87e8", "#ffcd65", "#f8aab8"][i % 4];
    confetti.style.animationDelay = (i % 5) * 0.07 + "s";
    area.append(confetti);
  }
  document.body.append(area);
  setTimeout(() => area.remove(), 2300);
}
function heading(kicker, title, description) {
  return '<p class="eyebrow">' + kicker + '</p><h1>' + title + '</h1><p class="lead">' + description + '</p>';
}
function setProfile() { save("bit-quest-petualangan", { mode, level }); }
function choices() {
  return [
    ["visual", "◉", "Lihat contohnya", "Amati bit dan bobot yang menyala satu per satu."],
    ["audio", "♪", "Baca & dengarkan", "Ikuti cerita Bit sambil melihat panel. Teks selalu tersedia."],
    ["coba", "↔", "Langsung coba", "Temukan pola dengan menekan sakelar sendiri."]
  ];
}

function renderChoices() {
  app.innerHTML = heading("Pilihan belajar", "Mau mulai dengan cara apa?", "Kamu bebas mengganti pilihan ini kapan saja. Bit akan menyesuaikan penjelasannya.") +
    '<div class="grid">' + choices().map(([key, icon, title, detail]) =>
      '<button class="choice ' + (mode === key ? "selected" : "") + '" data-mode="' + key + '" aria-pressed="' + (mode === key) + '"><span class="choice-icon" aria-hidden="true">' + icon + '</span><strong>' + title + '</strong><span>' + detail + '</span></button>').join("") +
    '</div><div class="actions"><a class="btn" href="cek-awal.html">Lanjut ke cek awal →</a><a class="textlink" href="materi.html">Buka materi</a></div>';
  document.querySelectorAll("[data-mode]").forEach(button => button.addEventListener("click", () => {
    mode = button.dataset.mode; setProfile(); renderChoices();
    document.querySelector('[data-mode="' + mode + '"]').focus();
  }));
}

function renderPretest() {
  const questions=diagnosticBank[moduleId];
  const previous=diagnosticResult();
  app.innerHTML='<div class="form-width">'+heading("Cek awal · Modul "+moduleId, "Bit ingin mengenalmu", "Jawab lima soal sesuai pulau ini. Hasilnya hanya untuk rekomendasi, bukan nilai akhir.")+
    (previous?'<p class="notice">Cek awal terakhir: '+previous.score+'/5 · Jalur '+adaptiveNames[previous.level]+'</p>':'')+
    '<form id="pretest" class="card">'+questions.map(([question,options],i)=>'<fieldset><legend>'+(i+1)+'. '+question+'</legend>'+options.map((value,j)=>'<label><input type="radio" required name="q'+i+'" value="'+j+'">'+value+'</label>').join('')+'</fieldset>').join('')+'<button type="submit">Temukan jalurku →</button></form></div>';
  document.querySelector('#pretest').addEventListener('submit',event=>{
    event.preventDefault();const form=new FormData(event.currentTarget);
    const result=diagnose(moduleId,questions.map((_,i)=>Number(form.get('q'+i))));
    level=result.level; const stored=save('bit-quest-diagnostik-v1',result);setProfile();
    app.innerHTML='<div class="form-width">'+heading('Jalur '+adaptiveNames[level], 'Ayo belajar bersama Bit!', 'Rekomendasi dari hasil cek awal modul ini.')+guide(result.score+' dari 5 jawaban tepat. '+levelNames[level]+'.')+
      '<section class="card"><h2>Bekal belajarmu</h2>'+ (result.missed.length?'<ul>'+result.missed.map(i=>'<li>'+questions[i][4]+' · bagian '+(questions[i][3]+1)+'</li>').join('')+'</ul>':'<p>Semua jawaban tepat. Coba tantangan prediksi di buku.</p>')+'<p>Semua materi dan penilaian tetap dapat diakses.</p>'+(!stored?'<p role="alert">Hasil tidak tersimpan; rekomendasi mungkin hilang setelah berpindah halaman.</p>':'')+'</section><div class="actions"><a class="btn" href="materi.html?modul='+moduleId+'">Mulai belajar →</a><a class="textlink" href="cek-awal.html?modul='+moduleId+'">Ulangi cek awal</a></div></div>';
    app.querySelector('h1').setAttribute('tabindex','-1');app.querySelector('h1').focus();
  });
}

function bitsMarkup() {
  return '<div class="bit-grid">' + weights.map(weight => '<div class="bit-wrap"><button class="bit" type="button" data-weight="' + weight + '" aria-pressed="false" aria-label="Sakelar bobot ' + weight + '">0</button><span class="weight">Bobot ' + weight + '</span></div>').join("") + '</div>';
}
function currentBits() {
  return [...document.querySelectorAll("[data-weight]")].map(button => button.getAttribute("aria-pressed") === "true" ? 1 : 0);
}
function paintBits(values) {
  document.querySelectorAll("[data-weight]").forEach((button, i) => {
    button.setAttribute("aria-pressed", String(Boolean(values[i])));
    button.textContent = values[i];
  });
}
function numberOf(values) { return values.reduce((sum, bit, i) => sum + bit * weights[i], 0); }
function equation(values) {
  const active = weights.filter((weight, i) => values[i]);
  const value = numberOf(values);
  return active.length > 1 ? active.join(" + ") + " = " + value : String(value);
}
function wireBits(onChange) {
  document.querySelectorAll("[data-weight]").forEach(button => button.addEventListener("click", () => {
    button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
    button.textContent = button.getAttribute("aria-pressed") === "true" ? "1" : "0";
    onChange(currentBits());
  }));
}
function modeBar() {
  return '<div class="modebar" aria-label="Ganti cara belajar">' + choices().map(([key, , title]) =>
    '<button class="' + (key === mode ? "" : "secondary") + '" type="button" data-change-mode="' + key + '" aria-pressed="' + (key === mode) + '">' + title + '</button>').join("") + '</div>';
}
function renderMaterial() {
  const intro = mode === "visual" ? "Perhatikan empat bobot ini. Tekan Contoh berikutnya untuk melihat cara menjumlahkannya." :
    mode === "audio" ? "Baca penjelasan di panel. Kalau suara tersedia di perangkatmu, tekan Dengarkan." :
    "Coba buat angka 5. Kamu boleh mengubah sakelar sesukamu.";
  app.innerHTML = heading("Belajar bersama Bit", "Empat sakelar, banyak kemungkinan", "Digit 1 mengambil bobot. Digit 0 melewatinya.") + modeBar() +
    '<div class="studio">' + guide(intro) + '<section class="stage"><h2>Bobot dari kiri: 8, 4, 2, 1</h2>' + bitsMarkup() +
    '<div id="equation" class="equation">0</div><p id="explanation" class="notice">Setiap sakelar punya bobot. Coba perhatikan angka di bawahnya.</p>' +
    '<div class="actions"><button id="example" type="button">' + (mode === "coba" ? "Tunjukkan contoh" : "Contoh berikutnya") + '</button>' +
    '<button id="listen" class="secondary" type="button"' + (mode === "audio" ? "" : " hidden") + '>♪ Dengarkan</button></div>' +
    '<p id="audio-note" class="muted"' + (mode === "audio" ? "" : " hidden") + '>Suara mengikuti fasilitas perangkat. Jika tidak terdengar, ikuti teks penjelasan.</p>' +
    '<div class="actions"><a class="btn" href="peta.html">Siap bermain →</a></div></section></div>';
  document.querySelectorAll("[data-change-mode]").forEach(button => button.addEventListener("click", () => {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    mode = button.dataset.changeMode; setProfile(); renderMaterial();
  }));
  let step = 0;
  const examples = level === "lanjutan" ? [[1, 1, 0, 1], [1, 0, 1, 1]] : [[0, 0, 0, 1], [0, 1, 0, 0], [0, 1, 0, 1]];
  function explain(values) {
    document.querySelector("#equation").textContent = equation(values);
    document.querySelector("#explanation").textContent = "Kode " + values.join("") + " bernilai " + numberOf(values) + ". " +
      (level === "lanjutan" ? "Perhatikan bobot mana yang berubah dari percobaan sebelumnya." : "Jumlahkan hanya bobot pada sakelar yang menyala.");
  }
  wireBits(values => {
    explain(values);
    if (mode === "coba") {
      say(numberOf(values) === 5 ? "Kamu menemukannya! 5 = 4 + 1, jadi kodenya 0101." : "Nilaimu sekarang " + numberOf(values) + ". Coba capai 5.", numberOf(values) === 5 ? "happy" : "think");
    } else say("Kamu mengubah panel menjadi " + values.join("") + ". Coba baca jumlah bobotnya.");
  });
  document.querySelector("#example").addEventListener("click", () => {
    const values = examples[step % examples.length]; step++;
    paintBits(values); explain(values);
    say("Lihat sakelar yang menyala. " + equation(values) + ".", "happy");
  });
  document.querySelector("#listen").addEventListener("click", () => {
    if (!("speechSynthesis" in window)) { toast("Narasi perangkat tidak tersedia. Penjelasan tetap bisa dibaca."); return; }
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance("Pada bilangan biner empat digit, bobot dari kiri adalah delapan, empat, dua, dan satu. Angka satu mengambil bobotnya. Angka nol melewatinya. Untuk membuat lima, nyalakan bobot empat dan satu.");
    voice.lang = "id-ID"; voice.rate = 0.85;
    voice.onerror = () => toast("Suara tidak tersedia saat ini. Gunakan teks penjelasan.");
    speechSynthesis.speak(voice);
  });
}

const originalFormativeQuestions = [
  { text: "Berapa nilai desimal dari 0110?", answer: "6", hints: ["Cari bobot pada digit 1.", "Jumlahkan bobot 4 dan 2."], explain: "0110 = 4 + 2 = 6." },
  { text: "Tulis angka 9 dalam biner 4 digit.", answer: "1001", hints: ["Mulai dengan bobot 8.", "9 = 8 + 1. Isi kedua posisi itu dengan 1."], explain: "9 = 8 + 1, jadi kodenya 1001." },
  { text: "Berapa nilai desimal dari 1010?", answer: "10", hints: ["Baca bobot 8, 4, 2, dan 1.", "Bobot aktif adalah 8 dan 2."], explain: "1010 = 8 + 2 = 10." },
  { text: "Tulis angka 7 dalam biner 4 digit.", answer: "0111", hints: ["Bobot 8 tidak dibutuhkan.", "7 = 4 + 2 + 1."], explain: "7 = 4 + 2 + 1, jadi kodenya 0111." },
  { text: "Berapa nilai desimal dari 1111?", answer: "15", hints: ["Semua bobot aktif.", "Jumlahkan 8 + 4 + 2 + 1."], explain: "1111 = 15." }
];
function answerMatches(answer, key) {
  const normalized = answer.trim().toUpperCase().replace(/\s+/g, "");
  return normalized === key.toUpperCase();
}
function renderFormative() {
  let q = 0, correct = 0, independent = 0, wrong = 0, finished = false;
  app.innerHTML = heading("Penilaian formatif", "Misi pengumpul bintang", "Lima soal dengan petunjuk. Jawaban benar setelah bantuan tetap tercatat.") +
    '<div class="studio">' + guide("Coba jawab sendiri dulu. Saat keliru, kita cari langkahnya bersama.") +
    '<section class="stage"><p id="quiz-progress" class="pill"></p><div class="meter"><span id="quiz-fill"></span></div><form id="quiz-form"><label for="answer" id="question"></label><input id="answer" type="text" inputmode="' + (moduleId === "1" ? "numeric" : "text") + '" pattern="[0-9A-Fa-f ]+" required autocomplete="off"><div class="actions"><button type="submit">Cek jawaban</button></div></form><p id="quiz-feedback" class="notice" role="status"></p><button id="next-question" hidden>Soal berikutnya →</button><div id="quiz-end" class="actions" hidden><a class="btn" href="sumatif.html">Penilaian akhir →</a><a class="textlink" href="misi.html">Ulangi misi</a><a class="textlink" href="rekap.html">Lihat rekap</a></div></section></div>';
  function show() {
    wrong = 0; finished = false;
    document.querySelector("#quiz-progress").textContent = "Soal " + (q + 1) + " dari 5";
    document.querySelector("#quiz-fill").style.width = q / 5 * 100 + "%";
    document.querySelector("#question").textContent = formativeQuestions[q].text;
    document.querySelector("#answer").value = "";
    document.querySelector("#quiz-feedback").textContent = "";
    document.querySelector("#quiz-form").hidden = false;
    document.querySelector("#next-question").hidden = true;
  }
  function finishQuestion(message) {
    finished = true;
    document.querySelector("#quiz-feedback").textContent = message;
    document.querySelector("#quiz-form").hidden = true;
    const next = document.querySelector("#next-question");
    next.hidden = false;
    next.textContent = q === 4 ? "Lihat hasil →" : "Soal berikutnya →";
    next.focus();
  }
  document.querySelector("#quiz-form").addEventListener("submit", event => {
    event.preventDefault(); if (finished) return;
    const question = formativeQuestions[q];
    if (answerMatches(document.querySelector("#answer").value.trim(), question.answer)) {
      playBitEffect("correct");
      correct++; if (wrong === 0) independent++;
      say("Tepat! " + question.explain, "happy");
      finishQuestion("Benar! " + question.explain);
    } else {
      playBitEffect("wrong");
      wrong++;
      const message = adaptiveHint(question,wrong);
      say(message, "think");
      if (wrong >= 3) finishQuestion("Mari pelajari langkahnya. " + message);
      else { document.querySelector("#quiz-feedback").textContent = "Petunjuk: " + message; document.querySelector("#answer").select(); }
    }
  });
  document.querySelector("#next-question").addEventListener("click", () => {
    q++;
    if (q < 5) { show(); document.querySelector("#answer").focus(); return; }
    const stars = independent === 5 ? 3 : correct === 5 ? 2 : correct >= 4 ? 1 : 0;
    const result = { bintang: stars, benar: correct, mandiri: independent };
    const old = read("bit-quest-modul-1");
    const rank = value => value.bintang * 100 + value.benar * 10 + value.mandiri;
    if (!validResult(old, 5) || rank(result) > rank(old)) save("bit-quest-modul-1", result);
    document.querySelector("#quiz-progress").textContent = correct + "/5 benar · " + independent + " tanpa petunjuk";
    document.querySelector("#quiz-fill").style.width = "100%";
    document.querySelector("#quiz-feedback").innerHTML = '<div class="stars" aria-label="' + stars + ' dari 3 bintang">' + "★".repeat(stars) + "☆".repeat(3 - stars) + '</div>' + (stars ? "Misi lulus!" : "Ayo berlatih lagi. Targetnya 4 jawaban benar.");
    document.querySelector("#next-question").hidden = true;
    document.querySelector("#quiz-end").hidden = false;
    if (!storageAvailable) document.querySelector("#quiz-end a").hidden = true;
    say(stars ? "Kamu sudah menyelesaikan misi. Lihat bintangmu!" : "Kamu sudah berusaha. Kita bisa mengulang contoh dan mencoba lagi.", stars ? "happy" : "think");
    if (stars) celebrate();
  });
  show();
}

const originalFinalQuestions = [
  ["Berapa nilai desimal dari 0011?", "3"], ["Berapa nilai desimal dari 0100?", "4"],
  ["Berapa nilai desimal dari 1011?", "11"], ["Berapa nilai desimal dari 1110?", "14"],
  ["Tulis angka 2 dalam biner 4 digit.", "0010"], ["Tulis angka 8 dalam biner 4 digit.", "1000"],
  ["Tulis angka 12 dalam biner 4 digit.", "1100"], ["Tulis angka 13 dalam biner 4 digit.", "1101"]
];
function renderFinal() {
  if (!validResult(read("bit-quest-modul-1"), 5)) {
    app.innerHTML = heading("Penilaian sumatif", "Selesaikan misi formatif dulu", "Setelah lima soal formatif selesai, penilaian mandiri akan terbuka.") + '<a class="btn" href="misi.html">Buka misi formatif →</a>'; return;
  }
  app.innerHTML = '<div class="form-width">' + heading("Penilaian sumatif", "Tantangan mandirimu", "Jawab delapan soal tanpa petunjuk. Periksa jawaban sebelum mengirim. Enam benar setara nilai 75.") +
    '<form id="final-form" class="card">' + finalQuestions.map(([text, key], i) => '<fieldset><label for="final-' + i + '">' + (i + 1) + ". " + text + '</label><input id="final-' + i + '" name="q' + i + '" type="text" inputmode="' + (moduleId === "1" ? "numeric" : "text") + '" required pattern="' + (moduleId === "1" ? (key.length === 4 ? "[01]{4}" : "[0-9]{1,2}") : "[0-9A-Fa-f ]+") + '" title="' + (moduleId === "1" && key.length === 4 ? "Masukkan tepat 4 digit biner." : "Masukkan jawaban sesuai instruksi soal.") + '" autocomplete="off"></fieldset>').join("") + '<button type="submit">Kirim semua jawaban →</button></form><div id="final-result" class="card" hidden></div></div>';
  document.querySelector("#final-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const correct = finalQuestions.filter(([, key], i) => answerMatches(form.get("q" + i).trim(), key)).length;
    const result = { benar: correct, nilai: correct / 8 * 100 };
    save("bit-quest-sumatif-modul-1", result);
    event.currentTarget.hidden = true;
    const box = document.querySelector("#final-result");
    box.hidden = false;
    box.innerHTML = '<h2>Penilaian selesai</h2><p class="score">' + result.nilai.toLocaleString("id-ID") + '<small>/100</small></p><p>' + correct + '/8 benar · ' + (result.nilai >= 75 ? "Tuntas" : "Belum tuntas. Coba ulangi latihan sebelum mencoba lagi.") + '</p><a class="btn" href="rekap.html">Lihat rekap →</a>';
    box.scrollIntoView({ block: "start" });
    if (result.nilai >= 75) celebrate();
  });
}

function renderRecap() {
  const formal = read("bit-quest-modul-1");
  const final = read("bit-quest-sumatif-modul-1");
  const progress = read("bit-quest-game-1", {});
  const total = [0, 1, 2].reduce((sum, i) => sum + (Number(progress[i]?.stars) || 0), 0);
  app.innerHTML = reportCard(formal, final, total) + heading("Rekap Modul " + moduleId, "Lihat perjalananmu!", "Bintang formatif terbaik dan nilai sumatif terakhir tersimpan pada perangkat ini.") +
    '<div class="stat-grid"><section class="card"><span class="pill">Formatif terbaik</span><h2 class="section-title">Bintang usahamu</h2>' +
    (validResult(formal, 5) && Number.isInteger(formal.bintang) && formal.bintang >= 0 && formal.bintang <= 3 ?
    '<p class="stars" aria-label="' + formal.bintang + ' dari 3 bintang">' + "★".repeat(formal.bintang) + "☆".repeat(3 - formal.bintang) + '</p><p>' + formal.benar + '/5 benar · ' + formal.mandiri + ' tanpa petunjuk</p>' : '<p>Belum ada misi yang diselesaikan.</p>') +
    '<a class="textlink" href="misi.html">Ulangi latihan formatif →</a></section><section class="card"><span class="pill">Sumatif terakhir</span><h2 class="section-title">Nilai akhir</h2>' +
    (validResult(final, 8) ? '<p class="score">' + (final.benar / 8 * 100).toLocaleString("id-ID") + '<small>/100</small></p><p>' + final.benar + '/8 benar · ' + (final.benar >= 6 ? "Tuntas" : "Belum tuntas") + '</p>' : '<p>Belum ada penilaian akhir.</p>') +
    '<a class="textlink" href="sumatif.html">Buka penilaian akhir →</a></section></div>' +
    '<section class="card section-title"><h2>Permainan materi</h2><p>' + total + '/9 bintang permainan terkumpul.</p><p class="muted">Bintang permainan menunjukkan hasil tantangan yang kamu latih.</p><a class="textlink" href="peta.html">Kembali ke peta misi →</a></section>' +
    '<section class="card section-title"><h2>Pesan untuk dirimu dan guru</h2><form id="reflection-form"><label for="reflection">Bagian mana yang masih membingungkan?</label><textarea id="reflection" maxlength="1000"></textarea><div class="actions"><button>Simpan refleksi</button><button class="secondary" type="button" id="download">Unduh rekap</button></div><p class="notice" id="reflection-status" role="status"></p></form></section>';
  document.querySelector("#report-view").addEventListener("click", event => {
    const active = document.body.classList.toggle("report-mode");
    event.currentTarget.textContent = active ? "Kembali ke rekap lengkap" : "Tampilkan kartu untuk screenshot";
    document.querySelector(".report").scrollIntoView({ block: "start" });
  });
  document.querySelector("#reflection").value = read("bit-quest-refleksi-1", "");
  document.querySelector("#reflection-form").addEventListener("submit", event => {
    event.preventDefault();
    if (save("bit-quest-refleksi-1", document.querySelector("#reflection").value.trim())) document.querySelector("#reflection-status").textContent = "Refleksimu tersimpan.";
  });
  document.querySelector("#download").addEventListener("click", () => {
    const text = ["BIT-QUEST — REKAP MODUL " + moduleId, "Nama: " + (student.name || "Belum diisi"),
      "Bintang permainan: " + total + "/9",
      validResult(formal, 5) ? "Formatif: " + formal.bintang + "/3 bintang; " + formal.benar + "/5 benar; " + formal.mandiri + " tanpa petunjuk" : "Formatif: belum tersedia",
      validResult(final, 8) ? "Sumatif: " + final.benar / 8 * 100 + "/100" : "Sumatif: belum tersedia",
      "Refleksi: " + document.querySelector("#reflection").value].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "Rekap_Bit_Quest_Modul" + moduleId + ".txt"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

function moduleQuestions(final) {
  const tuples = moduleId === "2" ? [
    ["Nilai desimal dari 17 oktal adalah…", "15", "1 × 8 + 7 = 15."],
    ["Tulis 10 desimal dalam oktal.", "12", "10 = 1 × 8 + 2, jadi 12 oktal."],
    ["Nilai desimal dari 1A heksadesimal adalah…", "26", "1 × 16 + 10 = 26."],
    ["Tulis 31 desimal dalam heksadesimal.", "1F", "31 = 16 + 15. Digit 15 adalah F."],
    ["Tulis digit heksadesimal untuk 14 desimal.", "E", "A sampai F mewakili 10 sampai 15. Nilai 14 adalah E."],
    ["Nilai desimal dari 20 oktal adalah…", "16", "2 × 8 = 16."],
    ["Tulis 32 desimal dalam heksadesimal.", "20", "2 × 16 = 32."],
    ["Nilai desimal dari 2F heksadesimal adalah…", "47", "2 × 16 + 15 = 47."]
  ] : [
    ["Satu digit oktal setara dengan berapa bit?", "3", "Tiga bit memiliki delapan kombinasi, dari 000 sampai 111."],
    ["Satu digit heksadesimal setara dengan berapa bit?", "4", "Empat bit memiliki enam belas kombinasi."],
    ["Kelompok biner 101 bernilai berapa dalam oktal?", "5", "101 = 4 + 1 = 5."],
    ["Kelompok biner 1110 menjadi digit heksadesimal apa?", "E", "1110 = 14, dan 14 diwakili E."],
    ["Tulis hasil 101 011 dalam oktal.", "53", "101 menjadi 5 dan 011 menjadi 3."],
    ["Tulis hasil 0011 1010 dalam heksadesimal.", "3A", "0011 menjadi 3 dan 1010 menjadi A."],
    ["Tulis hasil 111 001 dalam oktal.", "71", "111 menjadi 7 dan 001 menjadi 1."],
    ["Tulis hasil 1010 1111 dalam heksadesimal.", "AF", "1010 menjadi A dan 1111 menjadi F."]
  ];
  if (final) return tuples.map(([text, answer]) => [text, answer]);
  return tuples.slice(0,5).map(([text,answer,explain]) => ({
    text, answer, explain,
    hints: [moduleId === "2" ? "Perhatikan basis 8 atau 16. Hitung nilai posisi dari kanan." : "Pisahkan kelompok dari kanan. Gunakan 3 bit untuk oktal atau 4 bit untuk heksadesimal.", explain]
  }));
}

const formativeQuestions = moduleId === "1" ? originalFormativeQuestions : moduleQuestions(false);
const finalQuestions = moduleId === "1" ? originalFinalQuestions : moduleQuestions(true);
function islandArt(index) {
  const crest = ['01', '08', '16'][index];
  return '<svg class="island-art" viewBox="0 0 380 270" aria-hidden="true"><defs><linearGradient id="rock-'+index+'" x2=".5" y2="1"><stop stop-color="#a9bac5"/><stop offset="1" stop-color="#56788e"/></linearGradient><linearGradient id="portal-'+index+'"><stop stop-color="#16bad4"/><stop offset=".5" stop-color="#b0f9ff"/><stop offset="1" stop-color="#219fbe"/></linearGradient></defs><ellipse cx="190" cy="236" rx="128" ry="16" fill="#abd0dd" opacity=".32"/><path d="M61 139 112 196 159 207 194 248 219 202 272 180 314 135Z" fill="url(#rock-'+index+')"/><path d="m112 163 47 44 35 41-12-82m37 36 22-51" fill="none" stroke="#c5d7df" stroke-width="2" opacity=".6"/><ellipse cx="189" cy="132" rx="139" ry="48" fill="#b9d0d6"/><ellipse cx="189" cy="121" rx="139" ry="46" fill="#e5e9dd"/><ellipse cx="189" cy="114" rx="126" ry="35" fill="#f7f3e5"/><path d="M82 127Q187 153 287 121" fill="none" stroke="#83c2c9" stroke-width="3"/><path d="M91 97 103 63 115 97Z" fill="#5b8990"/><rect x="100" y="88" width="5" height="28" fill="#496c77"/><path d="M264 104 278 57 293 104Z" fill="#789d95"/><rect x="276" y="93" width="5" height="25" fill="#496c77"/><ellipse cx="192" cy="121" rx="44" ry="10" fill="#b0c8d2"/><path d="M154 119V72Q154 28 192 28Q230 28 230 72V119" fill="#d9e6e9" stroke="#6e95a7" stroke-width="5"/><ellipse cx="192" cy="76" rx="53" ry="62" fill="none" stroke="#24bdd9" stroke-width="2" stroke-dasharray="8 6" opacity=".7"/><path class="portal-glow" d="M165 117V73Q165 41 192 41Q219 41 219 73V117" fill="#1c4f73" fill-opacity=".9" stroke="url(#portal-'+index+')" stroke-width="7"/><path d="M177 85H207M192 71V100" stroke="#fffef6" stroke-width="3" opacity=".8"/><text x="192" y="22" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="15" fill="#28526c">'+crest+'</text><path d="M133 134H250" stroke="#e7b75e" stroke-width="4" stroke-linecap="round"/><path d="M27 190Q62 170 95 190T160 190M233 208Q270 187 305 208T369 208" fill="none" stroke="#effbff" stroke-width="10" stroke-linecap="round" opacity=".85"/></svg>';
}
function wireWorldTravel() {
  const world=document.querySelector(".island-map");
  if (!world) return;
  document.querySelectorAll(".island-node a.btn").forEach(link=>link.addEventListener("click",event=>{
    event.preventDefault();
    if (world.classList.contains("travelling")) return;
    world.classList.add("travelling");
    const player=world.querySelector(".world-player");
    const rect=link.closest(".island-node").getBoundingClientRect();
    const base=world.getBoundingClientRect();
    if(player){
      player.style.left=(rect.left-base.left+rect.width/2-26)+"px";
      player.style.top=(rect.top-base.top+60)+"px";
    }
    setTimeout(()=>{ location.href=link.href; },650);
  }));
}
function skyMapExtras() {
  return '<div class="sky-cloud cloud-one" aria-hidden="true"></div><div class="sky-cloud cloud-two" aria-hidden="true"></div><div class="world-player" aria-hidden="true">'+mascot()+'</div><span class="map-caption">NAVIGATION · BIT ISLANDS</span>';
}
function renderNewHome() {
  app.innerHTML = '<section class="hero"><div>' + heading("Bit-Quest · Ekspedisi Kepulauan Langit", 'Jelajahi langit.<br><em>Pecahkan kodenya.</em>', (student.name ? "Hai, " + escapeText(student.name) + "! " : "") + "Bit sedang bermain angka. Ayo buka portal pulau biner, kumpulkan energi, dan bangun jalur menuju pulau berikutnya!") +
    '<div class="actions"><a class="btn" href="profil.html">' + (student.name ? "Atur Bit & ganti siswa" : "Kenalan & buat Bit-mu") + '</a><a class="textlink" href="#modul">Buka peta langit ↓</a></div></div>' +
    '<div class="hero-art landing-play"><div class="sun-disc"></div><div class="holo-orbit orbit-one"></div><div class="holo-orbit orbit-two"></div><span class="number-ball ball-a" aria-hidden="true">0</span><span class="number-ball ball-b" aria-hidden="true">1</span><span class="number-ball ball-c" aria-hidden="true">1</span>' + mascot() +
    '<p class="landing-speech" id="landing-speech">“Tangkap kodenya, yuk!”</p><button type="button" id="play-with-bit" class="secondary small">Main angka bersama Bit</button></div></section>' +
    '<section id="modul"><div class="world-heading"><div><p class="eyebrow">Peta dunia</p><h2>Kepulauan di atas awan</h2></div><span class="pill">3 pulau · 27 ronde</span></div><p class="muted">Pilih portal untuk memulai ekspedisimu.</p><div class="island-map module-islands">' + skyMapExtras() +
    Object.entries(moduleInfo).map(([id,item],i) => '<article class="island-node">' + islandArt(i) + '<div class="island-info"><span class="pill">Pulau ' + id + '</span><h3>' + item.title + '</h3><p>' + ["Nyalakan lampu dan susun energi biner.", "Buka kode rahasia basis 8 dan 16.", "Bangun jembatan kelompok 3 dan 4 bit."][i] +
    '</p><a class="btn" href="pilihan.html?modul=' + id + '">Masuk portal →</a></div></article>').join("") + '</div></section>';
  wireWorldTravel();
  let turn=0;
  document.querySelector("#play-with-bit").addEventListener("click",()=>{
    const code=["0001","0011","0101","1001"][turn++%4];
    document.querySelector("#landing-speech").textContent=(student.name?student.name+", ":"")+"tangkap! "+code+" = "+parseInt(code,2)+".";
    const art=document.querySelector(".landing-play");
    art.classList.remove("tossing");
    void art.offsetWidth;
    art.classList.add("tossing");
  });
}
function renderProfile() {
  app.innerHTML = heading("Profil siswa & studio Bit", "Bit yang cocok denganmu", "Isi nama agar Bit bisa menyapamu. Setiap profil punya rekapnya sendiri di perangkat ini.") +
    '<div class="studio"><aside class="guide">' + mascot() + '<p id="preview-name">Halo, ' + escapeText(student.name || "teman baru") + '!</p></aside><section class="stage">' +
    '<form id="profile-form"><label for="student-name">Nama siswa / nama panggilan</label><input id="student-name" type="text" required maxlength="40" autocomplete="given-name">' +
    '<fieldset><legend>Warna Bit</legend>' + [["violet","Ungu"],["cyan","Cyan"],["lime","Hijau"]].map(([id,title]) => '<label><input type="radio" name="color" value="' + id + '"' + (student.color === id ? " checked" : "") + '>' + title + '</label>').join("") + '</fieldset>' +
    '<fieldset><legend>Aksesori</legend>' + [["none","Antena"],["glasses","Kacamata"],["crown","Mahkota"]].map(([id,title]) => '<label><input type="radio" name="accessory" value="' + id + '"' + (student.accessory === id ? " checked" : "") + '>' + title + '</label>').join("") + '</fieldset>' +
    '<div class="actions"><button type="submit">Simpan profil →</button><button class="secondary" type="button" id="new-student">Buat profil siswa lain</button></div><p id="profile-status" class="notice" role="status"></p></form>' +
    '<h2 class="section-title">Ganti siswa</h2><div id="student-list" class="actions">' +
    students.map(item => '<button class="secondary small" data-student="' + escapeText(item.id) + '">' + escapeText(item.name) + '</button>').join("") +
    '</div><div class="actions"><a class="textlink" href="index.html">Kembali ke portal →</a></div></section></div>';
  const name = document.querySelector("#student-name");
  name.value = student.name;
  name.addEventListener("input", () => {
    document.querySelector("#preview-name").textContent = "Halo, " + (name.value.trim() || "teman baru") + "!";
  });
  document.querySelectorAll('input[name="color"],input[name="accessory"]').forEach(input => input.addEventListener("change", () => {
    document.documentElement.dataset[input.name === "color" ? "bitColor" : "accessory"] = input.value;
  }));
  document.querySelector("#new-student").addEventListener("click", () => {
    student = {id: "s-" + Date.now().toString(36), name:"", color:"violet", accessory:"none"};
    document.documentElement.dataset.bitColor = "violet";
    document.documentElement.dataset.accessory = "none";
    renderProfile(); document.querySelector("#student-name").focus();
  });
  document.querySelector("#profile-form").addEventListener("submit", event => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const updated = {...student, name: name.value.trim(), color:values.get("color") || "violet", accessory: values.get("accessory") || "none"};
    if (!updated.name) { name.focus(); return; }
    const next = students.filter(item => item.id !== updated.id).concat(updated);
    try {
      localStorage.setItem(studentListKey, JSON.stringify(next));
      localStorage.setItem(activeStudentKey, JSON.stringify(updated.id));
      location.href = "index.html";
    } catch { document.querySelector("#profile-status").textContent = "Browser tidak dapat menyimpan profil. Aktifkan penyimpanan lalu coba lagi."; }
  });
  document.querySelectorAll("[data-student]").forEach(button => button.addEventListener("click", () => {
    try { localStorage.setItem(activeStudentKey, JSON.stringify(button.dataset.student)); location.href="index.html"; }
    catch { toast("Browser tidak dapat mengganti profil."); }
  }));
}

function renderNewMap() {
  const progress = read("bit-quest-game-1", {});
  const formal = read("bit-quest-modul-1");
  app.innerHTML = heading("Pulau " + moduleId + " · " + config.title, "Ikuti jalur petualangan Bit", "Aktifkan pos energi, lintasi jembatan hologram, lalu buka gerbang puncak. Setiap lokasi berisi tiga ronde.") +
    '<div class="island-map level-islands">' + skyMapExtras() + config.labels.map((name,i) => {
      const open = i === 0 || Boolean(progress[i-1]);
      return '<article class="island-node ' + (open?"":"is-locked") + '">' + islandArt(i) + '<div class="island-info"><span class="pill">' +
      ["Pos Energi · Mudah","Jembatan Hologram · Menengah","Gerbang Puncak · Menantang"][i] + '</span><h2>' + name + '</h2><p>' +
      ["Mulai dari target kecil dan kenali bobotnya.", "Pilih kartu energi untuk mencapai target.", "Perbaiki kode dengan satu perubahan."][i] +
      '</p><p class="' + (progress[i] ? "complete" : "muted") + '">' + (progress[i] ? "✓ Selesai · " + progress[i].stars + "/3 bintang" : "3 ronde permainan") + '</p>' +
      (open ? '<a class="btn" href="simulasi.html?game=' + ["lampu","energi","perbaikan"][i] + '&modul=' + moduleId + '">Mulai level →</a>' : '<p class="lock-note">Selesaikan tempat sebelumnya</p>') + '</div></article>';
    }).join("") + '</div><div class="stat-grid"><section class="card"><span class="pill">Stasiun latihan</span><h2 class="section-title">Misi formatif</h2><p>Lima soal, petunjuk, dan bintang usahamu.</p><a class="btn" href="misi.html">Mulai formatif</a></section><section class="card"><span class="pill">Menara penilaian</span><h2 class="section-title">Tantangan mandiri</h2><p>Delapan soal. Target ketuntasan 75.</p>' +
    (validResult(formal,5) ? '<a class="btn" href="sumatif.html">Mulai sumatif</a>' : '<p class="muted">Selesaikan formatif terlebih dahulu.</p>') + '</section></div>';
  wireWorldTravel();
}
function renderModuleMaterial() {
  if (moduleId === "1") { renderChapterOne(); return; }
  if (moduleId === "2") { renderChapterTwo(); return; }
  if (moduleId === "3") { renderChapterThree(); return; }
  const groups = moduleId === "3";
  const narrative = groups ? "Kelompokkan dari kanan: tiga bit untuk satu digit oktal, empat bit untuk satu digit heksadesimal. Tambahkan nol di kiri jika perlu." :
    "Oktal memakai digit 0 sampai 7. Heksadesimal memakai 0 sampai 9 dan A sampai F. Nilai A sampai F adalah 10 sampai 15.";
  app.innerHTML = heading("Modul " + moduleId + " · " + config.title, groups ? "Rakit bit menjadi kelompok" : "Buka portal basis baru", narrative) + modeBar() +
    '<div class="studio">' + guide(mode === "coba" ? "Ubah sakelar, lalu perhatikan hubungan kodenya." : "Tekan Contoh berikutnya, lalu amati bobot dan kelompok bit.") +
    '<section class="stage"><h2>Panel eksplorasi 8 bit</h2>' + bitsMarkup() + '<div id="equation" class="equation">0</div><p id="conversion" class="code"></p><p id="group-code" class="notice"></p>' +
    '<div class="actions"><button id="module-example">Contoh berikutnya</button>' + (mode === "audio" ? '<button id="module-listen" class="secondary">Dengarkan</button>' : "") +
    '</div><p class="muted">Klik sakelar untuk mencoba nilai lainnya.</p><div class="actions"><a class="btn" href="peta.html">Buka peta level →</a></div></section></div>';
  let step=0;
  function explain(values) {
    const n=numberOf(values);
    document.querySelector("#equation").textContent=equation(values);
    document.querySelector("#conversion").textContent=n.toString(8) + " oktal · " + n.toString(16).toUpperCase() + " heksadesimal";
    document.querySelector("#group-code").textContent=groupText(n);
  }
  wireBits(values => { explain(values); say("Nilai " + numberOf(values) + ". Coba bandingkan kode oktal dan heksadesimalnya."); });
  document.querySelector("#module-example").addEventListener("click", () => {
    const n=[26,43,58][step++%3];const values=n.toString(2).padStart(8,"0").split("").map(Number);
    paintBits(values);explain(values);say(groups ? "Lihat kelompoknya dari kanan. Setiap kelompok berubah menjadi satu digit." : "Setiap kode punya nilai yang sama, meskipun basisnya berbeda.","happy");
  });
  document.querySelectorAll("[data-change-mode]").forEach(button=>button.addEventListener("click",()=>{mode=button.dataset.changeMode;setProfile();renderModuleMaterial();}));
  document.querySelector("#module-listen")?.addEventListener("click",()=>{
    if (!("speechSynthesis" in window)) {toast("Gunakan penjelasan teks. Suara perangkat belum tersedia.");return;}
    speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(narrative);utterance.lang="id-ID";utterance.rate=.85;
    utterance.onerror=()=>toast("Suara belum tersedia. Ikuti penjelasan teks.");speechSynthesis.speak(utterance);
  });
  explain(Array(8).fill(0));
}

function groupText(number) {
  const bits=number.toString(2);
  const group=size=>bits.padStart(Math.ceil(bits.length/size)*size,"0").match(new RegExp(".{"+size+"}","g")).join(" ");
  return "3 bit: " + group(3) + " → " + number.toString(8) + " oktal | 4 bit: " + group(4) + " → " + number.toString(16).toUpperCase() + " heksadesimal";
}

function renderLevelGame() {
  const type=new URLSearchParams(location.search).get("game") || "lampu";
  const index=type==="energi"?1:type==="perbaikan"?2:0;
  const progress=read("bit-quest-game-1",{});
  if(index>0&&!progress[index-1]){
    app.innerHTML=heading("Level terkunci","Mulai dari level sebelumnya","Selesaikan tiga ronde pada level sebelumnya.")+'<a class="btn" href="peta.html">Kembali ke peta</a>';return;
  }
  let round=0,wrong=0,hints=0,roundHints=0,done=false;
  let selected=Array(config.bits).fill(0);
  const targets=config.targets[index];
  const displayTarget=n=>moduleId==="1"?n+" desimal":index===0?n.toString(8)+" oktal":n.toString(16).toUpperCase()+" heksadesimal";
  app.innerHTML=heading("Modul "+moduleId+" · "+["Mudah","Menengah","Menantang"][index],config.labels[index],"Tuntaskan tiga ronde untuk mengisi energi portal.")+
    '<div class="studio">'+guide("Perhatikan target. Susun bobot yang tepat untuk menyalakan portal.")+
    '<section class="stage"><div class="mission-window" id="mission-window"><span>BIT LAB / ENERGY GATE</span><span class="gate-readout">SYSTEM READY · 01</span><div class="mission-gateway"></div><div class="mission-bridge"></div></div><div class="target"><span id="round-label"></span><strong id="level-target"></strong></div>'+
    (index===1?'<div class="cards-bank">'+weights.map(w=>'<button class="energy-card" data-card="'+w+'" aria-label="Kartu bobot '+w+'" aria-pressed="false">'+w+'</button>').join("")+'</div>':bitsMarkup())+
    '<div id="level-equation" class="equation"></div><p id="level-code" class="code"></p><p id="level-groups" class="notice"></p>'+
    '<div class="meter"><span id="level-progress"></span></div><div class="actions"><button id="level-check">Periksa kode</button><button class="secondary" id="level-hint">Bantuan Bit</button></div><p id="level-message" class="notice" role="status"></p><button id="level-next" hidden>Ronde berikutnya →</button>'+
    '<div id="level-finish" class="actions" hidden><a class="btn" href="peta.html">Kembali ke peta level →</a><a class="textlink" href="misi.html">Latihan formatif</a></div></section></div>';
  function update(){
    const n=numberOf(selected);
    document.querySelector("#level-equation").textContent=equation(selected);
    document.querySelector("#level-code").textContent=selected.join("");
    document.querySelector("#level-groups").textContent=moduleId==="3"?groupText(n):"Nilai panel: "+n+" desimal";
  }
  function begin(){
    done=false;roundHints=0;document.querySelector("#mission-window").classList.remove("activated");const target=targets[round];
    selected=(index===2?target-1:0).toString(2).padStart(config.bits,"0").split("").map(Number);
    if(index!==1)paintBits(selected);
    document.querySelectorAll("[data-weight],[data-card],#level-check,#level-hint").forEach(b=>{b.disabled=false;if(b.dataset.card)b.setAttribute("aria-pressed","false");});
    document.querySelector("#round-label").textContent="Ronde "+(round+1)+" / 3";
    document.querySelector("#level-target").textContent=displayTarget(target);
    document.querySelector("#level-progress").style.width=round/3*100+"%";
    document.querySelector("#level-message").textContent=level==="dasar"?"Mulai dari bobot terbesar yang tidak melebihi target.":level==="lanjutan"?"Prediksi kode sebelum menyentuh panel.":"";
    document.querySelector("#level-next").hidden=true;
    say(index===2?"Panel dimulai dari "+(target-1)+". Ubah tepat satu sakelar.":"Capai target "+displayTarget(target)+".");
    update();
  }
  if(index===1)document.querySelectorAll("[data-card]").forEach((button,i)=>button.addEventListener("click",()=>{
    if(done)return;selected[i]=1-selected[i];button.setAttribute("aria-pressed",String(Boolean(selected[i])));update();
  }));
  else wireBits(values=>{if(done)return;selected=values;update();});
  document.querySelector("#level-hint").addEventListener("click",()=>{
    if(done)return;hints++;roundHints++;
    const target=targets[round];
    const active=weights.filter(w=>(target&w)!==0);
    if(level==="lanjutan"&&roundHints===1){say("Bandingkan target dengan nilai panel terlebih dahulu.","think");document.querySelector("#level-message").textContent="Periksa selisih dan bobot yang tersedia.";return;}
    say(index===2?"Nilai awal kurang satu. Cari sakelar bobot 1.":"Target membutuhkan bobot "+active.join(", ")+".","think");
    document.querySelector("#level-message").textContent=index===2?"Coba ubah bit paling kanan.":"Jumlahkan "+active.join(" + ")+".";
  });
  document.querySelector("#level-check").addEventListener("click",()=>{
    if(done)return;
    const target=targets[round],value=numberOf(selected);
    const initial=(target-1).toString(2).padStart(config.bits,"0").split("").map(Number);
    const changed=selected.filter((b,i)=>b!==initial[i]).length;
    if(value!==target||(index===2&&changed!==1)){
      playBitEffect("wrong");wrong++;say("Belum tepat. Nilai panelmu "+value+". Coba bandingkan dengan target.","think");
      document.querySelector("#level-message").textContent=moduleId==="1"?"Selisih energi: "+Math.abs(target-value)+".":"Target setara "+target+" desimal. Nilaimu "+value+".";
      return;
    }
    done=true;document.querySelector("#mission-window").classList.add("activated");document.querySelectorAll("[data-weight],[data-card],#level-check,#level-hint").forEach(b=>b.disabled=true);
    say("Portal ronde "+(round+1)+" menyala! "+displayTarget(target)+" setara "+target+" desimal.","happy");
    document.querySelector("#level-message").textContent="✓ Kode tepat!";
    document.querySelector("#level-progress").style.width=(round+1)/3*100+"%";
    celebrate();
    if(round<2){document.querySelector("#level-next").hidden=false;return;}
    const stars=wrong===0&&hints===0?3:wrong<3&&hints<3?2:1;
    if(!progress[index]||progress[index].stars<stars)progress[index]={stars,wrong,hints};
    save("bit-quest-game-1",progress);
    document.querySelector("#level-message").textContent="Level selesai! "+stars+"/3 bintang. Level berikutnya sudah terbuka.";
    document.querySelector("#level-finish").hidden=false;
  });
  document.querySelector("#level-next").addEventListener("click",()=>{round++;begin();});
  begin();
}

function reportCard(formal, final, total) {
  const time=new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"});
  return '<section class="card report" aria-labelledby="report-title"><div class="report-header">'+mascot()+'<div><p class="eyebrow">Bit-Quest · Hasil belajar</p><h2 id="report-title">Hebat, '+escapeText(student.name||"teman Bit")+'!</h2><p>Modul '+moduleId+' · '+config.title+'</p><p>'+time+'</p></div></div>'+
    '<div class="report-stats"><p><strong>Permainan</strong><span>'+total+'/9 bintang</span></p><p><strong>Formatif</strong><span>'+
    (validResult(formal,5)?formal.bintang+'/3 bintang · '+formal.benar+'/5 benar':"Belum selesai")+'</span></p><p><strong>Sumatif</strong><span>'+
    (validResult(final,8)?(final.benar/8*100).toLocaleString("id-ID")+'/100 · '+(final.benar>=6?"Tuntas":"Belum tuntas"):"Belum selesai")+'</span></p></div>'+
    '<p><strong>Poin petualangan: '+adventureStats(student.id).score+'</strong> · Koin tersedia: '+coinBalance()+'</p><p>Bit berkata: “Terima kasih sudah mencoba dan belajar bersamaku!”</p><p class="muted">Rekap lokal siswa · Hasil percobaan dan latihan pada perangkat ini.</p><div class="actions"><button id="report-view" class="secondary">Tampilkan kartu untuk screenshot</button><a class="textlink" href="profil.html">Atur nama & Bit</a></div></section>';
}

const routes = { perjalanan: renderJourney, lkpd: renderWorksheet, ekspedisi: renderExpedition, bonus: renderBonus, hadiah: renderRewards, skor: renderScoreboard, index: renderNewHome, profil: renderProfile, pilihan: renderChoices, "cek-awal": renderPretest, materi: renderModuleMaterial, peta: renderNewMap, simulasi: renderLevelGame, misi: renderFormative, sumatif: renderFinal, rekap: renderRecap };
document.documentElement.dataset.bitColor = student.color;

const bitColorStyle = document.createElement("style");
bitColorStyle.textContent = `
  [data-bit-color="violet"] {
    --bit-arm-color: #a58ada;
  }

  [data-bit-color="cyan"] {
    --bit-arm-color: #44b8cb;
  }

  [data-bit-color="lime"] {
    --bit-arm-color: #94b752;
  }
`;
document.head.appendChild(bitColorStyle);
document.documentElement.dataset.accessory = student.accessory;
(routes[page] || renderNewHome)();
if (["index","peta","rekap"].includes(page)) app.insertAdjacentHTML("beforeend",questLinks());
if (["index","peta","rekap"].includes(page)) app.insertAdjacentHTML("beforeend",journeyLink());
applyRewards();
rewardHud();
document.addEventListener("click", event => {
  const link = event.target.closest("a[href]");
  if (!link || !link.getAttribute("href").includes(".html")) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.pathname.endsWith("index.html") || url.pathname.endsWith("profil.html")) return;
  if (!url.searchParams.has("modul")) url.searchParams.set("modul", moduleId);
  link.href = url.href;
});
if (page !== "index" && page !== "profil" && page !== "ekspedisi" && page !== "perjalanan") {
  const tag = document.createElement("p");
  tag.className = "student-tag";
  tag.textContent = (student.name ?  "Siswa " + student.name : "Profil utama") + " · Modul " + moduleId + " · " + config.title;
  app.prepend(tag);
}
// Bantuan tersedia tanpa memenuhi navigasi utama.
const guideNav = document.querySelector('nav[aria-label="Navigasi utama"]');
if (guideNav) guideNav.querySelectorAll('a[href="panduan.html"]').forEach(a => a.remove());
document.querySelectorAll("nav a").forEach(link => {
  if (link.getAttribute("href") === page + ".html") link.setAttribute("aria-current", "page");
});
window.addEventListener("pagehide", () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); });

// Bantuan melayang dan pengenalan opsional; tidak mengubah data progres.
(function setupFloatingHelp() {
  const root = document.createElement("aside");
  root.className = "bit-help";
  root.setAttribute("aria-label", "Bantuan Bit-Quest");
  root.innerHTML = `<div class="bit-help-panel" id="bit-help-panel" hidden>
    <div class="bit-help-heading"><strong>Butuh bantuan?</strong><button type="button" class="bit-help-close" aria-label="Tutup bantuan">×</button></div>
    <p>Bit siap menemanimu!</p>
    <a href="panduan.html#siswa">Panduan siswa</a>
    <a href="panduan.html#guru">Panduan guru</a>
    <a href="panduan.html#luring">Belajar tanpa internet</a>
    <a href="panduan.html#kendala">Solusi kendala</a>
  </div><div class="bit-help-intro" hidden><strong>Baru di Bit-Quest?</strong><p>Kenali cara belajar bersama Bit.</p><a href="panduan.html">Baca panduan</a><button type="button" class="bit-help-skip">Nanti saja</button></div>
  <button type="button" class="bit-help-toggle" aria-label="Butuh bantuan?" aria-expanded="false" aria-controls="bit-help-panel" title="Butuh bantuan?">?</button>`;
  document.body.appendChild(root);
  document.body.classList.add("has-bit-help");
  const toggle = root.querySelector(".bit-help-toggle"), panel = root.querySelector(".bit-help-panel"), intro = root.querySelector(".bit-help-intro");
  const seenKey = "bit-quest-panduan-intro-v1";
  const dismissIntro = () => { intro.hidden = true; try { localStorage.setItem(seenKey,"1"); } catch {} };
  const setOpen = (open, focus = false) => { panel.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); if (open) { dismissIntro(); if (focus) panel.querySelector("a").focus(); } };
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  root.querySelector(".bit-help-close").addEventListener("click", () => { setOpen(false); toggle.focus(); });
  root.querySelector(".bit-help-skip").addEventListener("click", () => { dismissIntro(); toggle.focus(); });
  intro.querySelector("a").addEventListener("click", dismissIntro);
  document.addEventListener("keydown", event => { if(event.key === "Escape" && !panel.hidden) { setOpen(false); toggle.focus(); } });
  document.addEventListener("click", event => { if (!root.contains(event.target) && !panel.hidden) setOpen(false); });
  if (page === "index") { try { intro.hidden = localStorage.getItem(seenKey) === "1"; } catch { intro.hidden = true; } }
})();
