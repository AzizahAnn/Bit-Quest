"use strict";
// Part 6: guided worksheets and independent cross-module assessment.
const worksheets = {
  '1': [
    ['Lampu 1101 menyala. Tuliskan bobot yang aktif (pisahkan dengan +).','8+4+1','Bit 1 pada posisi 8, 4, dan 1.'],
    ['Jumlahkan bobot tersebut dalam desimal.','13','8 + 4 + 1 = 13.'],
    ['Susun 14 dalam biner empat digit.','1110','14 = 8 + 4 + 2.'],
    ['Temanmu berkata 0011 bernilai 12 karena membaca bobot dari kiri. Berapa nilai yang benar?','3','Bobot dihitung dari kanan: 1 dan 2.']],
  '2': [
    ['Kode kargo 35 desimal dibagi 8. Berapa sisanya?','3','35 = 4 × 8 + 3.'],
    ['Tuliskan 35 desimal dalam oktal.','43','Baca sisa pembagian dari bawah ke atas.'],
    ['Tuliskan 35 desimal dalam heksadesimal.','23','35 = 2 × 16 + 3.'],
    ['Detektif kode: 2F heksadesimal bukan 2 × 16 + 5. Berapa nilai desimalnya?','47','F = 15; 32 + 15 = 47.']],
  '3': [
    ['Kode 10111 akan diubah ke oktal. Lengkapi menjadi enam bit.','010111','Tambahkan nol di kiri, bukan di kanan.'],
    ['Pisahkan kode tadi menjadi dua kelompok tiga bit (gunakan spasi).','010 111','Kelompokkan dari kanan.'],
    ['Tuliskan hasil oktalnya.','27','010 = 2 dan 111 = 7.'],
    ['Tuliskan 10111 dalam heksadesimal.','17','0001 0111 = 17 basis 16.']]
};
// Each item records the module, prompt, choices and correct choice; explanations appear only after submission.
const expeditionBank = [
 ['1','Panel 10110 menunjukkan energi berapa?', ['22','26','11'],0,'16 + 4 + 2 = 22.'],
 ['1','Kode lima bit untuk energi 19 adalah…',['10001','10011','11001'],1,'19 = 16 + 2 + 1.'],
 ['1','Mengapa 0011 bukan 12?',['Nol tidak boleh di depan','Semua bit bernilai sama','Bobot 1 dan 2 berada di kanan'],2,'Nilai posisi dihitung dari kanan.'],
 ['1','Jika bit bobot 4 pada 1011 dinyalakan, hasil desimalnya…',['15','7','12'],0,'11 + 4 = 15.'],
 ['2','58 desimal dalam oktal adalah…',['62','72','82'],1,'58 = 7 × 8 + 2.'],
 ['2','58 desimal dalam heksadesimal adalah…',['3A','4A','38'],0,'58 = 3 × 16 + 10.'],
 ['2','Kode 2B heksadesimal bernilai…',['33','42','43'],2,'2 × 16 + 11 = 43.'],
 ['2','Mengapa 19 bukan kode oktal yang valid?',['Basis 8 hanya memakai digit 0–7','Angka 1 tidak boleh dipakai','Oktal harus tiga digit'],0,'Digit 9 melampaui basis 8.'],
 ['3','Kode 1101011 dikelompokkan untuk oktal menjadi…',['110 101 100','001 101 011','110 101 001'],1,'Kelompok dari kanan, tambahkan nol di kiri.'],
 ['3','Hasil oktal 1101011 adalah…',['153','165','653'],0,'001 = 1, 101 = 5, 011 = 3.'],
 ['3','Hasil heksadesimal 1101011 adalah…',['6B','D6','65'],0,'0110 = 6, 1011 = B.'],
 ['3','Mengapa satu digit heksadesimal setara empat bit?',['4 + 4 = 16','2³ = 16','2⁴ = 16'],2,'Empat bit memiliki 16 kemungkinan, dari 0 hingga 15.']
];
function worksheetMatch(value,key){return String(value).trim().toUpperCase().replace(/\s*\+\s*/g,'+').replace(/\s+/g,' ')===key;}
function expeditionGrade(answers){const byModule={'1':0,'2':0,'3':0};const correct=expeditionBank.map((q,i)=>{const ok=answers[i]===q[3];if(ok)byModule[q[0]]++;return ok;});const score=correct.filter(Boolean).length;return {correct,byModule,score,nilai:score/12*100};}
function expeditionKey(){return 'bit-quest-ekspedisi-v1:siswa:'+student.id;}
function getExpedition(){return getRaw(expeditionKey(),null);}
function saveExpedition(value){try{localStorage.setItem(expeditionKey(),JSON.stringify(value));return true;}catch{toast('Hasil belum tersimpan. Periksa penyimpanan browser.');return false;}}
function questLinks(){return '<section class="card section-title"><h2>Bengkel dan Menara Langit</h2><p>Catat langkahmu dalam LKPD, lalu uji kemampuan tiga pulau.</p><div class="actions"><a class="btn" href="lkpd.html?modul='+moduleId+'">Buka LKPD Modul '+moduleId+'</a><a class="btn secondary" href="ekspedisi.html">Misi akhir tiga pulau</a></div></section>';}
function renderWorksheet(){
 const bank=worksheets[moduleId],old=read('bit-quest-lkpd-v1',{}),answers=Array.isArray(old.answers)?old.answers.slice(0,4):['','','',''];
 const checked=Array.isArray(old.checked)?old.checked.slice(0,4):[false,false,false,false];
 app.innerHTML=heading('Bengkel Bit · LKPD '+moduleId,'Selidiki kode, temukan polanya','Kerjakan langkah berurutan. Cek jawaban untuk melihat pembahasan. LKPD ini latihan, bukan nilai sumatif.')+'<div class="quest-sheet">'+bank.map((q,i)=>'<section class="card"><h2>Langkah '+(i+1)+'</h2><form data-step="'+i+'"><label for="ws-'+i+'">'+escapeText(q[0])+'</label><input id="ws-'+i+'" type="text" maxlength="80" required autocomplete="off"><div class="actions"><button>Cek langkah</button></div></form><p class="notice" id="ws-feedback-'+i+'" role="status"></p></section>').join('')+'<section class="card"><h2>Kesimpulan penyelidikan</h2><form id="ws-reflect"><label for="ws-conclusion">Jelaskan aturan yang kamu temukan dan satu kesalahan yang perlu dihindari.</label><textarea id="ws-conclusion" maxlength="1000" required></textarea><button>Simpan LKPD</button></form><p id="ws-status" role="status"></p><div class="actions"><a class="btn secondary" href="materi.html">Ulangi materi</a><a class="btn" href="ekspedisi.html">Ke misi akhir</a></div></section></div>';
 const conclusion=document.querySelector('#ws-conclusion');conclusion.value=old.conclusion||'';
 function persist(){return save('bit-quest-lkpd-v1',{answers,checked,conclusion:conclusion.value.trim()});}
 function feedback(i){const ok=worksheetMatch(answers[i]||'',bank[i][1]);document.querySelector('#ws-feedback-'+i).textContent=checked[i]?(ok?'Tepat! ':'Belum tepat. ')+bank[i][2]:'';}
 bank.forEach((q,i)=>{const input=document.querySelector('#ws-'+i);input.value=answers[i]||'';feedback(i);input.addEventListener('input',()=>{answers[i]=input.value;checked[i]=false;feedback(i);persist();});});
 document.querySelectorAll('[data-step]').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();const i=Number(form.dataset.step);checked[i]=true;feedback(i);persist();}));
 conclusion.addEventListener('input',persist);
 document.querySelector('#ws-reflect').addEventListener('submit',e=>{e.preventDefault();if(!bank.every((q,i)=>checked[i]&&worksheetMatch(answers[i]||'',q[1]))){document.querySelector('#ws-status').textContent='Periksa dan benarkan semua langkah terlebih dahulu.';return;}if(persist())document.querySelector('#ws-status').textContent='LKPD tersimpan. Kesimpulan dapat diperiksa guru.';});
}
function renderExpedition(){
 const old=getExpedition();
 app.innerHTML=heading('Menara Langit · Misi akhir','Satukan kode dari tiga pulau','Jawab 12 soal secara mandiri tanpa petunjuk. Target latihan 9 benar (75). Pembahasan terbuka setelah dikirim.')+(old?'<p class="notice">Percobaan terakhir: '+Number(old.score)+'/12 benar.</p>':'')+'<form id="exp-form" class="quest-sheet">'+expeditionBank.map((q,i)=>'<section class="card exp-question" role="group" aria-labelledby="exp-title-'+i+'"><h2 class="exp-question-title" id="exp-title-'+i+'">Soal '+(i+1)+' · Pulau '+q[0]+'</h2><p>'+escapeText(q[1])+'</p>'+q[2].map((option,j)=>'<label class="quest-option"><input type="radio" name="exp'+i+'" value="'+j+'" required> '+escapeText(option)+'</label>').join('')+'</section>').join('')+'<button>Kirim misi akhir</button></form><section id="exp-result" class="card" hidden tabindex="-1"></section>';
 document.querySelector('#exp-form').addEventListener('submit',e=>{e.preventDefault();const data=new FormData(e.currentTarget),answers=expeditionBank.map((q,i)=>Number(data.get('exp'+i))),result=expeditionGrade(answers);const stored=saveExpedition({...result,answers,date:new Date().toISOString()});e.currentTarget.hidden=true;const box=document.querySelector('#exp-result');box.hidden=false;box.innerHTML='<h2>Misi selesai</h2><p class="score">'+result.nilai.toLocaleString('id-ID',{maximumFractionDigits:1})+'/100</p><p>'+result.score+'/12 benar · '+(result.score>=9?'Tuntas':'Perlu latihan kembali')+'</p><p>'+ (stored?'Hasil tersimpan untuk profil ini.':'Hasil belum tersimpan.')+'</p>'+Object.entries(result.byModule).map(([m,n])=>'<p>Pulau '+m+': '+n+'/4 benar · <a href="materi.html?modul='+m+'">Ulangi materi</a></p>').join('')+'<h3>Pembahasan</h3>'+expeditionBank.map((q,i)=>'<p><strong>'+ (i+1)+'. '+(result.correct[i]?'Tepat':'Perlu diperbaiki')+'</strong> — '+escapeText(q[2][q[3]])+'. '+escapeText(q[4])+'</p>').join('')+'<div class="actions"><a class="btn" href="ekspedisi.html">Coba lagi</a><a class="btn secondary" href="perjalanan.html">Rekap terpadu dan ending</a></div>';box.focus();if(result.score>=9)celebrate();});
}
