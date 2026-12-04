const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');const load=n=>fs.readFileSync(path.join(root,n),'utf8');
const ctx=vm.createContext({console});vm.runInContext(load('adaptive.js'),ctx);
vm.runInContext(`for(const id of ['1','2','3']){const bank=diagnosticBank[id];for(let mask=0;mask<32;mask++){const answers=bank.map((q,i)=>mask&(1<<i)?q[2]:(q[2]+1)%3);const r=diagnose(id,answers);const score=answers.filter((a,i)=>a===bank[i][2]).length;if(r.score!==score||r.missed.length!==5-score||r.level!==(score<=2?'dasar':score<=4?'standar':'lanjutan'))throw Error('classification');}if(bank.some(q=>q[3]<0||q[3]>=(id==='2'?16:12)))throw Error('chapter');} `,ctx);
for(const level of ['dasar','standar','lanjutan']){ctx.level=level;const out=vm.runInContext(`Array.from({length:3},(_,i)=>adaptiveHint({hints:['a','b'],explain:'c'},i+1))`,ctx);assert.equal(out[2],'c');assert.equal(out[0],level==='dasar'?'a b':level==='standar'?'a':'Periksa basis, arah konversi, dan nilai posisi sebelum mencoba kembali.');}
// Evaluate real application initialization without running the DOM route.
const appPrefix=load('app.js').split('const routes =')[0];const store=new Map();for(const student of ['utama','s-test'])for(const m of ['1','2','3']){
 store.set('bit-quest-daftar-siswa',JSON.stringify([{id:'s-test',name:'Uji'}]));store.set('bit-quest-siswa-aktif',JSON.stringify(student));
 const c=vm.createContext({URLSearchParams,location:{search:'?modul='+m},document:{querySelector:()=>({}),body:{dataset:{page:'materi'}}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
 vm.runInContext(load('adaptive.js')+'\n'+appPrefix+`\nconst result=diagnose(moduleId,diagnosticBank[moduleId].map(q=>q[2]));save('bit-quest-diagnostik-v1',result);if(diagnosticResult().score!==5)throw Error('storage');`,c);
}
assert.equal([...store.keys()].filter(k=>k.startsWith('bit-quest-diagnostik-v1')).length,6);
const cache=vm.createContext({self:{addEventListener(){}}});vm.runInContext(load('sw.js'),cache);const files=vm.runInContext('FILES',cache);for(const f of files)assert.ok(fs.existsSync(path.join(root,f)),f);assert.equal(files.filter(x=>x.endsWith('.mp3')).length,40);assert.ok(files.includes('./adaptive.js'));
console.log('PASS: 96 diagnostic combinations, 3 hint paths, 6 independent storage keys, '+files.length+' cache entries.');
