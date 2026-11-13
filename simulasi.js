const sakelar = [...document.querySelectorAll("[data-bobot]")];
const hasil = document.querySelector("#hasil");
const pesan = document.querySelector("#pesan");
const target = 13;
let jumlah = 0;

function perbaruiPanel() {
  const aktif = sakelar.map(tombol => tombol.getAttribute("aria-pressed") === "true");
  const kode = aktif.map(menyala => menyala ? "1" : "0").join("");
  const bobotAktif = sakelar
    .filter((tombol, indeks) => aktif[indeks])
    .map(tombol => Number(tombol.dataset.bobot));

  jumlah = bobotAktif.reduce((total, bobot) => total + bobot, 0);
  const penjumlahan = bobotAktif.length > 1
    ? bobotAktif.join(" + ") + " = " + jumlah
    : String(jumlah);

  hasil.textContent = kode + " → " + penjumlahan;
  pesan.textContent = "";
  delete pesan.dataset.berhasil;
}

sakelar.forEach(tombol => {
  tombol.addEventListener("click", () => {
    const menyala = tombol.getAttribute("aria-pressed") !== "true";
    tombol.setAttribute("aria-pressed", String(menyala));
    tombol.textContent = menyala ? "1" : "0";
    perbaruiPanel();
  });
});

document.querySelector("#cek-kode").addEventListener("click", () => {
  pesan.dataset.berhasil = String(jumlah === target);
  if (jumlah === target) {
    pesan.textContent = "Panel aktif! Kamu berhasil menyusun angka 13.";
    document.querySelector("#mulai-misi").hidden = false;
  } else if (jumlah < target) {
    pesan.textContent = "Kamu masih membutuhkan " + (target - jumlah) + ". Coba ubah sakelarnya.";
  } else {
    pesan.textContent = "Jumlahmu lebih " + (jumlah - target) + " dari target. Coba ubah sakelarnya.";
  }
});
