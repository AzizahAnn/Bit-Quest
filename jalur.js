const jalurBit = {
  dasar: {
    nama: "Bimo", avatar: "🤖", label: "Jalur dasar",
    ajakan: "Kita mulai dari satu sakelar dulu. Nyalakan bobot 1, lalu tambah bobot 2.",
    latihan: "Dari 0001, nyalakan juga sakelar berbobot 2. Berapa nilai barunya?",
    bahas: "Sakelar 2 dan 1 menyala. Kodenya 0011 dan nilainya 2 + 1 = 3."
  },
  standar: {
    nama: "Nara", avatar: "🦊", label: "Jalur standar",
    ajakan: "Cari bobot yang menyala, lalu coba ubah angka desimal menjadi kode biner.",
    latihan: "Baca 0110, lalu cari kode biner untuk angka 9.",
    bahas: "0110 = 4 + 2 = 6. Untuk 9, pilih bobot 8 dan 1 sehingga kodenya 1001."
  },
  lanjutan: {
    nama: "Kiko", avatar: "🦉", label: "Jalur lanjutan",
    ajakan: "Coba prediksi perubahan nilai sebelum menyentuh sakelar.",
    latihan: "Dari 1101 ke 1011, sakelar mana yang berubah? Apakah nilainya naik atau turun?",
    bahas: "Bobot 4 dimatikan dan bobot 2 dinyalakan. Nilainya turun 2, dari 13 ke 11."
  }
};

function bacaJalur() {
  const dariAlamat = new URLSearchParams(location.search).get("jalur");
  if (Object.hasOwn(jalurBit, dariAlamat)) return dariAlamat;

  try {
    const tersimpan = localStorage.getItem("bit-quest-jalur-1");
    return Object.hasOwn(jalurBit, tersimpan) ? tersimpan : null;
  } catch {
    return null;
  }
}

function tampilkanJalur(kunci) {
  if (!kunci) return;
  const jalur = jalurBit[kunci];

  for (const kartu of document.querySelectorAll("[data-pendamping]")) {
    kartu.className = "pendamping " + kunci;
    const avatar = document.createElement("span");
    avatar.className = "avatar-jalur";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = jalur.avatar;
    const isi = document.createElement("div");
    const judul = document.createElement("strong");
    judul.textContent = jalur.nama + " · " + jalur.label;
    const ajakan = document.createElement("p");
    ajakan.textContent = jalur.ajakan;
    isi.append(judul, ajakan);
    kartu.replaceChildren(avatar, isi);
  }

  const latihan = document.querySelector("#latihan-jalur");
  if (latihan) {
    latihan.hidden = false;
    document.querySelector("#tantangan-jalur").textContent = jalur.latihan;
    document.querySelector("#bahas-jalur").textContent = jalur.bahas;
  }

  for (const tautan of document.querySelectorAll("a[href]")) {
    const alamat = new URL(tautan.href);
    const halaman = alamat.pathname.split("/").pop();
    if (!["materi.html", "simulasi.html", "misi.html"].includes(halaman)) continue;
    alamat.searchParams.set("jalur", kunci);
    tautan.href = alamat.href;
  }
}

if (!document.querySelector("#cek-awal")) tampilkanJalur(bacaJalur());
