"use strict";

const rewardCatalog = [
  { id: "aura", name: "Aura hologram", cost: 40, detail: "Cahaya cyan mengelilingi Bit.", icon: "◉" },
  { id: "jet", name: "Jejak energi", cost: 80, detail: "Dua pancaran energi menemani Bit.", icon: "↟" },
  { id: "gold", name: "Bingkai emas", cost: 120, detail: "Bingkai hadiah untuk kartu hasilmu.", icon: "◇" }
];

function resultFor(key, id, module) {
  const scoped = id === "utama" && module === "1" ? key : key + ":siswa:" + id + ":modul:" + module;
  return getRaw(scoped, null);
}
function adventureStats(id) {
  let score = 0, earned = 0, gameStars = 0, completeLevels = 0, bonusBest = 0;
  for (const module of ["1", "2", "3"]) {
    const games = resultFor("bit-quest-game-1", id, module) || {};
    for (const index of [0, 1, 2]) {
      const stars = Number(games[index]?.stars);
      if (!Number.isInteger(stars) || stars < 1 || stars > 3) continue;
      gameStars += stars; completeLevels++;
      score += stars * 10;
      earned += stars * 5;
    }
    const formal = resultFor("bit-quest-modul-1", id, module);
    if (validResult(formal, 5)) {
      score += formal.benar * 20;
      earned += Math.max(0, Math.min(3, Number(formal.bintang) || 0)) * 10;
    }
    const bonus = resultFor("bit-quest-bonus-1", id, module);
    if (bonus && Number.isInteger(bonus.score) && bonus.score >= 0 && bonus.score <= 240) {
      score += bonus.score;
      earned += Math.floor(bonus.score / 10);
      bonusBest = Math.max(bonusBest, bonus.score);
    }
  }
  return { score, earned, gameStars, completeLevels, bonusBest };
}
function wardrobe() {
  const state = getRaw("bit-quest-hadiah:" + student.id, { owned: [], equipped: [] });
  return {
    owned: Array.isArray(state.owned) ? state.owned.filter(id => rewardCatalog.some(item => item.id === id)) : [],
    equipped: Array.isArray(state.equipped) ? state.equipped.filter(id => rewardCatalog.some(item => item.id === id)) : []
  };
}
function coinBalance() {
  const state = wardrobe();
  const spent = rewardCatalog.filter(item => state.owned.includes(item.id)).reduce((sum, item) => sum + item.cost, 0);
  return Math.max(0, adventureStats(student.id).earned - spent);
}
function applyRewards() {
  const state = wardrobe();
  for (const item of rewardCatalog) document.documentElement.dataset["reward" + item.id[0].toUpperCase() + item.id.slice(1)] =
    String(state.owned.includes(item.id) && state.equipped.includes(item.id));
}
function rewardHud() {
  const state = adventureStats(student.id);
  const node = document.createElement("div");
  node.className = "reward-hud";
  node.innerHTML = '<span>◈ <strong>' + coinBalance() + '</strong> koin</span><span><strong>' + state.score + '</strong> poin petualangan</span><a href="hadiah.html">Hadiah</a><a href="skor.html">Papan skor</a>';
  app.prepend(node);
}
function renderRewards() {
  const stats = adventureStats(student.id);
  const state = wardrobe();
  const balance = coinBalance();
  app.innerHTML = heading("Hanggar hadiah", "Kumpulkan koin, dandani Bit!", "Koin bertambah saat kamu meningkatkan hasil terbaik. Mengulang dengan hasil sama tidak menambah koin.") +
    '<div class="card wallet"><p class="eyebrow">Dompet ' + escapeText(student.name || "teman Bit") + '</p><strong>' + balance + ' koin</strong><p>Koin dari bintang permainan, bintang formatif, dan skor bonus terbaik.</p></div>' +
    '<div class="grid">' + rewardCatalog.map(item => {
      const owned = state.owned.includes(item.id), equipped = state.equipped.includes(item.id);
      return '<article class="card shop-item"><span class="reward-icon" aria-hidden="true">' + item.icon + '</span><h2>' + item.name +
        '</h2><p>' + item.detail + '</p><p class="pill">' + (owned ? "Sudah dimiliki" : item.cost + " koin") +
        '</p><div class="actions"><button data-reward="' + item.id + '"' + (!owned && balance < item.cost ? " disabled" : "") + '>' +
        (owned ? equipped ? "Lepas" : "Pakai" : "Tukar koin") + '</button></div></article>';
    }).join("") + '</div><section class="card"><h2>Lencana perjalanan</h2><div class="badge-list">' +
    [
      [stats.completeLevels >= 1, "Penjelajah Pertama", "Selesaikan satu level permainan."],
      [stats.completeLevels >= 9, "Penjelajah Tiga Pulau", "Selesaikan sembilan level di tiga modul."],
      [stats.bonusBest >= 220, "Ahli Pasangan Bit", "Raih minimal 220 poin pada permainan bonus."]
    ].map(([earned, title, detail]) => '<div class="badge ' + (earned ? "earned" : "") + '"><strong>' + (earned ? "✓ " : "") + title + '</strong><span>' + detail + '</span></div>').join("") +
    '</div><p class="notice" id="reward-message" role="status"></p></section><div class="actions"><a class="btn" href="bonus.html">Main bonus →</a><a class="textlink" href="peta.html">Kembali ke peta</a></div>';
  document.querySelectorAll("[data-reward]").forEach(button => button.addEventListener("click", () => {
    const item = rewardCatalog.find(entry => entry.id === button.dataset.reward);
    const latest = wardrobe();
    if (!latest.owned.includes(item.id)) {
      if (coinBalance() < item.cost) { toast("Koin belum cukup. Tingkatkan hasil terbaikmu dulu."); return; }
      latest.owned.push(item.id);
      latest.equipped.push(item.id);
    } else if (latest.equipped.includes(item.id)) {
      latest.equipped = latest.equipped.filter(id => id !== item.id);
    } else {
      latest.equipped.push(item.id);
    }
    try {
      localStorage.setItem("bit-quest-hadiah:" + student.id, JSON.stringify(latest));
      applyRewards(); renderRewards(); rewardHud();
      document.querySelector("#reward-message").textContent = item.name + " berhasil diperbarui untuk Bit-mu.";
    } catch { toast("Hadiah belum tersimpan. Browser membatasi penyimpanan."); }
  }));
}
function renderScoreboard() {
  const people = students.length ? students : [student];
  const rows = people.map(person => ({ ...person, ...adventureStats(person.id) }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  app.innerHTML = heading("Papan skor petualangan", "Siapa penjelajah teraktif?", "Peringkat profil pada perangkat dan browser ini. Skor petualangan menghitung permainan, formatif, dan bonus. Nilai sumatif tetap ditampilkan pada rekap.") +
    '<div class="card leaderboard"><table><caption>Hasil terbaik gabungan tiga modul</caption><thead><tr><th scope="col">Peringkat</th><th scope="col">Siswa</th><th scope="col">Poin</th><th scope="col">Bintang permainan</th></tr></thead><tbody>' +
    rows.map((person, index) => '<tr' + (person.id === student.id ? ' class="current-player"' : "") + '><td>' + (index + 1) +
      '</td><th scope="row">' + escapeText(person.name || "Profil utama") + (person.id === student.id ? " · kamu" : "") +
      '</th><td>' + person.score + '</td><td>' + person.gameStars + '/27</td></tr>').join("") +
    '</tbody></table></div><p class="notice">Poin: 10 per bintang permainan + 20 per jawaban formatif terbaik yang benar + skor bonus terbaik per modul.</p><div class="actions"><a class="btn" href="bonus.html">Main permainan bonus →</a><a class="textlink" href="profil.html">Ganti siswa</a></div>';
}
function shuffled(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function renderBonus() {
  const progress = read("bit-quest-game-1", {});
  if (!progress[0]) {
    app.innerHTML = heading("Bonus · Pasangan Kode", "Buka arena bonusmu", "Selesaikan level pertama pada modul ini untuk membuka permainan bonus.") + '<a class="btn" href="peta.html">Kembali ke peta →</a>';
    return;
  }
  const values = moduleId === "1" ? [1, 2, 3, 5, 6, 9] : moduleId === "2" ? [10, 15, 18, 26, 31, 45] : [10, 26, 31, 42, 58, 63];
  const cards = shuffled(values.flatMap((value, pair) => [
    { pair, label: moduleId === "2" ? value.toString(16).toUpperCase() + " hex" : value.toString(2).padStart(moduleId === "1" ? 4 : 8, "0") + " biner" },
    { pair, label: moduleId === "3" ? value.toString(16).toUpperCase() + " hex" : value + " desimal" }
  ]));
  let first = null, busy = false, matches = 0, mistakes = 0, moves = 0;
  const matched = new Set();
  app.innerHTML = heading("Arena bonus · Modul " + moduleId, "Pasangan Kode", "Buka dua kartu dan temukan kode yang nilainya sama. Cocokkan enam pasangan. Kamu boleh bermain dengan tenang tanpa batas waktu.") +
    '<div class="studio">' + guide("Ingat lokasi kartu, lalu cari pasangan yang nilainya sama!") +
    '<section class="stage"><p id="bonus-progress" class="pill">0/6 pasangan · 0 langkah</p><div class="memory-grid">' +
    cards.map((card, index) => '<button class="memory-card" data-memory="' + index + '" aria-label="Buka kartu ' + (index + 1) + '">?</button>').join("") +
    '</div><p id="bonus-message" class="notice" role="status"></p><div class="actions" id="bonus-end" hidden><a class="btn" href="hadiah.html">Lihat hadiah →</a><a class="textlink" href="bonus.html">Main lagi</a><a class="textlink" href="skor.html">Papan skor</a></div></section></div>';
  const buttons = [...document.querySelectorAll("[data-memory]")];
  buttons.forEach((button, index) => button.addEventListener("click", () => {
    if (busy || matched.has(index) || first === index) return;
    button.textContent = cards[index].label;
    button.classList.add("revealed");
    button.setAttribute("aria-label", "Kartu " + (index + 1) + ": " + cards[index].label);
    if (first === null) { first = index; return; }
    moves++;
    const previous = first;
    first = null;
    if (cards[previous].pair === cards[index].pair) {
      matches++;
      for (const i of [previous, index]) {
        matched.add(i); buttons[i].disabled = true; buttons[i].classList.add("matched");
      }
      say("Pasangan tepat! " + cards[previous].label + " sama nilainya dengan " + cards[index].label + ".", "happy");
      document.querySelector("#bonus-message").textContent = "✓ Pasangan ditemukan!";
    } else {
      mistakes++; busy = true;
      say("Belum berpasangan. Ingat letaknya dan coba kartu lain.", "think");
      document.querySelector("#bonus-message").textContent = "Kedua kode berbeda nilai. Ingat posisi kartunya.";
      setTimeout(() => {
        for (const i of [previous, index]) {
          buttons[i].textContent = "?"; buttons[i].classList.remove("revealed");
          buttons[i].setAttribute("aria-label", "Buka kartu " + (i + 1));
        }
        busy = false;
      }, 1400);
    }
    document.querySelector("#bonus-progress").textContent = matches + "/6 pasangan · " + moves + " langkah";
    if (matches !== 6) return;
    const score = Math.max(0, 240 - mistakes * 10);
    const old = read("bit-quest-bonus-1");
    if (!old || score > old.score) save("bit-quest-bonus-1", { score, moves, mistakes });
    document.querySelector("#bonus-message").textContent = "Semua pasangan ditemukan! Skor " + score + "/240. Dompet mengikuti skor terbaikmu.";
    document.querySelector("#bonus-end").hidden = false;
    say("Hebat! Semua paket kode sudah kembali berpasangan.", "happy");
    celebrate();
    document.querySelector(".reward-hud")?.remove();
    rewardHud();
  }));
}
