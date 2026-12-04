"use strict";
// Diagnostic recommendations are scoped by existing student/module storage.
const diagnosticBank = {
 "1": [
 ["Digit yang digunakan pada biner?",["0 dan 1","0 sampai 7","0 sampai 9"],0,2,"Digit biner"],
 ["Bobot bit paling kanan?",["8","1","4"],1,3,"Nilai posisi"],
 ["Nilai desimal 0110₂?",["4","8","6"],2,4,"Biner ke desimal"],
 ["Biner empat digit untuk 11?",["1101","1011","0111"],1,5,"Desimal ke biner"],
 ["Sisa pembagian berulang dibaca dari mana?",["Dari bawah","Dari atas","Bebas"],0,7,"Pembagian berulang"]],
 "2": [
 ["Digit terbesar oktal?",["8","7","9"],1,2,"Digit oktal"],
 ["Nilai 25₈ dalam desimal?",["21","25","17"],0,4,"Oktal ke desimal"],
 ["21 desimal dalam oktal?",["21","27","25"],2,5,"Desimal ke oktal"],
 ["Nilai digit A pada heksadesimal?",["11","10","16"],1,8,"Digit heksadesimal"],
 ["42 desimal dalam heksadesimal?",["2A","42","A2"],0,11,"Konversi heksadesimal"]],
 "3": [
 ["Satu digit oktal setara berapa bit?",["4","2","3"],2,2,"Hubungan basis"],
 ["Pengelompokan biner dimulai dari mana?",["Kanan","Kiri","Tengah"],0,3,"Arah kelompok"],
 ["101101₂ dalam oktal?",["45","55","65"],1,4,"Kelompok 3 bit"],
 ["101101₂ dalam heksadesimal?",["2D","5A","2C"],0,5,"Kelompok 4 bit"],
 ["D₁₆ sebagai empat bit?",["1011","1100","1101"],2,8,"Heksadesimal ke biner"]]
};
const adaptiveNames={dasar:"Dasar",standar:"Standar",lanjutan:"Lanjutan"};
function diagnose(id, answers){
 const bank=diagnosticBank[id];
 const missed=bank.map((q,i)=>answers[i]===q[2]?-1:i).filter(i=>i>=0);
 const score=5-missed.length;
 return {score,missed,level:score<=2?'dasar':score<=4?'standar':'lanjutan',version:1};
}
function diagnosticResult(){const r=read('bit-quest-diagnostik-v1');return r&&r.version===1&&Number.isInteger(r.score)&&r.score>=0&&r.score<=5&&Array.isArray(r.missed)&&r.missed.every(i=>Number.isInteger(i)&&i>=0&&i<5)&&adaptiveNames[r.level]?r:null;}
const adaptiveExamples={
 '1': ['Mulai dari kanan: bobot 1, 2, 4, 8. Contoh 0011₂ = 2 + 1 = 3.','Coba 1001₂: jumlahkan bobot aktif, lalu balikkan hasilnya menjadi biner.','Prediksi perubahan nilai jika bit berbobot 4 pada 1011₂ dinyalakan.','Nilai baru 15; bertambah 4.'],
 '2': ['Contoh 17₈ = 1 × 8 + 7 = 15. Digit F₁₆ bernilai 15.','Coba ubah 31 desimal ke oktal dan heksadesimal.','Mengapa 77₈ dan 3F₁₆ mempunyai nilai sama?','Keduanya bernilai 63: 7 × 8 + 7 = 3 × 16 + 15.'],
 '3': ['1011₂ dikelompokkan 001 011 untuk oktal, hasilnya 13₈.','Ubah 110101₂ dengan kelompok 3 dan 4 bit.','Mengapa nol tambahan di kiri tidak mengubah nilai kelompok?','Nol tambahan hanya mengisi posisi kosong, kontribusinya nol.']
};
function adaptivePanel(chapter,go){
 const stage=document.querySelector('.chapter-page'); if(!stage)return;
 const r=diagnosticResult(), bank=diagnosticBank[moduleId], ex=adaptiveExamples[moduleId];
 const panel=document.createElement('aside');panel.className='adaptive-panel';
 if(!r){panel.innerHTML='<strong>Temukan jalur belajarmu</strong><p>Cek awal lima soal untuk rekomendasi materi. Kamu tetap bisa membaca semua bagian.</p><a class="textlink" href="cek-awal.html?modul='+moduleId+'">Coba cek awal →</a>';}
 else {
 const rec=[...new Set(r.missed.map(i=>bank[i][3]))];
 const note=r.level==='dasar'?'<p>'+ex[0]+'</p>':r.level==='standar'?'<details><summary>Latihan tambahan Bit</summary><p>'+ex[1]+'</p></details>':'<details><summary>Tantangan prediksi Bit</summary><p>'+ex[2]+'</p><details><summary>Periksa penjelasan</summary><p>'+ex[3]+'</p></details></details>';
 panel.innerHTML='<strong>Jalur '+adaptiveNames[r.level]+' · '+r.score+'/5 cek awal</strong><p>'+ (rec.includes(chapter)?'Bagian ini direkomendasikan dari jawaban cek awalmu.':'Semua bagian tetap terbuka. Belajar sesuai kecepatanmu.')+'</p>'+note+(rec.length?'<details '+(r.level==='dasar'?'open':'')+'><summary>Bagian yang perlu dikuatkan</summary><div class="actions">'+rec.map(i=>'<button type="button" class="secondary" data-adaptive-chapter="'+i+'">Bagian '+(i+1)+'</button>').join('')+'</div><p>'+r.missed.map(i=>bank[i][4]).join(' · ')+'</p></details>':'')+'<a class="textlink" href="cek-awal.html?modul='+moduleId+'">Ulangi cek awal</a>';
 }
 stage.insertBefore(panel,stage.querySelector('h2').nextSibling);
 panel.querySelectorAll('[data-adaptive-chapter]').forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.adaptiveChapter))));
}
function adaptiveHint(question,attempt){
 if(attempt>=3)return question.explain;
 if(level==='dasar')return attempt===1?question.hints[0]+' '+question.hints[1]:question.hints[1];
 if(level==='lanjutan'&&attempt===1)return 'Periksa basis, arah konversi, dan nilai posisi sebelum mencoba kembali.';
 return question.hints[attempt-1];
}
