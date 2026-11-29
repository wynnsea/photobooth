# Brief: karakter chibi Genshin Impact (SVG) untuk KROMA Photobooth

Kamu (Gemini CLI) diminta menggambar karakter chibi Genshin Impact sebagai **file SVG** yang semirip mungkin dengan gambar referensi, lalu memasangnya ke frame photobooth. Jangan mengubah kode renderer: jalurnya sudah disiapkan, kamu cukup menambah file SVG, entri registry, dan frame.

Baca juga `AGENTS.md` di root repo (Next.js di proyek ini versinya baru; jangan menebak API).

---

## 1. Gambar referensi

| File | Grid | Isi |
|---|---|---|
| `public/references/genshin/sheet-1.jpg` | 5 kolom × 7 baris (735×1040 px) | 35 chibi |
| `public/references/genshin/sheet-2.jpg` | 3 kolom × 5 baris (736×1308 px) | 15 chibi |

Posisi ditulis `S1-r3c2` = sheet-1, baris 3, kolom 2 (dihitung dari kiri atas, mulai 1).

Gambar ini **hanya untuk referensi**. Jangan di-import, di-embed (`<image href>`), di-trace otomatis, atau di-crop ke dalam aplikasi. Semua karakter harus digambar ulang sebagai vektor.

## 2. Langkah kerja (wajib urut)

### Langkah A: identifikasi dulu, jangan langsung menggambar

Lihat kedua sheet, lalu buat tabel: posisi → nama karakter → id → 3–5 ciri khas (warna rambut, warna mata, aksesori utama, ekspresi). Di bawah ini tebakan awal; **verifikasi sendiri dari gambar**. Yang bertanda `?` belum pasti.

**Sheet-2 (cukup yakin):**

| Posisi | Karakter | Posisi | Karakter | Posisi | Karakter |
|---|---|---|---|---|---|
| r1c1 | Wanderer (Scaramouche) | r1c2 | Wanderer, pose 2 | r1c3 | Klee |
| r2c1 | Arlecchino | r2c2 | Hu Tao | r2c3 | Kaedehara Kazuha |
| r3c1 | Mualani | r3c2 | Xiao | r3c3 | Yae Miko |
| r4c1 | Nahida | r4c2 | Furina | r4c3 | Mavuika |
| r5c1 | Zhongli | r5c2 | Raiden Shogun | r5c3 | Venti |

**Sheet-1 (campuran):**

- Yakin: r1c3 Nahida, r1c4 Furina, r2c1 Navia, r2c2 Clorinde, r2c3 Wriothesley, r2c4 Neuvillette, r2c5 Sigewinne, r3c1 Charlotte, r4c1 Arlecchino, r4c2 Freminet, r4c3 Lynette, r4c4 Lyney, r5c5 Chasca
- Belum pasti: r7c4 Aether?, r1c1 Layla?, r5c4 Kinich?, r6c3 Citlali?, r4c5/r6c4 Xilonen?, r5c2 Varesa?
- Tidak dikenali: r1c2, r1c5, r3c2, r3c3, r3c4, r3c5, r5c1, r5c3, r6c1, r6c2, r6c5, r7c1, r7c2, r7c3, r7c5

Karakter yang muncul dua kali (Nahida, Furina, Arlecchino, Wanderer) cukup dibuat **satu** SVG. Pilih pose yang paling jelas.

**Tunjukkan tabel ini ke user dan tunggu konfirmasi** sebelum lanjut, terutama untuk yang belum pasti atau tidak dikenali. Jangan mengarang nama.

### Langkah B: gambar per batch

Kerjakan **maksimal 5 karakter per batch**. Urutan prioritas: semua karakter sheet-2 dulu, lalu sisanya dari sheet-1.

Untuk tiap karakter:

1. Perhatikan crop referensinya baik-baik. Kalau `python3` dengan Pillow tersedia, ambil warna langsung dari gambar (rambut, bayangan rambut, mata, kulit, baju) supaya palet akurat.
2. Tulis `public/characters/genshin/gi-<nama>.svg` (aturan di bagian 3).
3. Render SVG ke PNG lalu **lihat hasilnya sendiri** dan bandingkan dengan referensi:
   ```bash
   google-chrome --headless=new --disable-gpu --window-size=512,512 \
     --screenshot=/tmp/gi-<nama>.png "file://$PWD/public/characters/genshin/gi-<nama>.svg"
   ```
   Perbaiki sampai ciri khasnya cocok (siluet rambut, aksesori, warna, ekspresi). Minimal satu putaran revisi per karakter.
4. Daftarkan di registry (bagian 4).

Setelah tiap batch, jalankan `npx tsc --noEmit && npx eslint features`, lalu laporkan ke user karakter mana saja yang sudah jadi.

### Langkah C: pasang ke frame

Ikuti bagian 5.

## 3. Aturan file SVG

**Teknis (wajib):**

- Tag pembuka persis: `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">`. Atribut `width`/`height` wajib, karena tanpa itu canvas tidak bisa menggambarnya.
- Background **transparan**. Jangan menambah border putih/stiker: renderer sudah otomatis membuat outline putih die-cut dan bayangan.
- Tanpa `<image>`, tanpa font eksternal, tanpa `<text>`, tanpa `<script>`, tanpa `<foreignObject>`, tanpa link eksternal. Hanya `path`, `circle`, `ellipse`, `rect`, `g`, `linearGradient`/`radialGradient`, `clipPath`.
- Ukuran file sebaiknya < 60 KB. Pakai `<defs>` untuk gradien yang dipakai ulang.
- Id di dalam SVG (gradien, clipPath) diberi prefix nama karakter supaya tidak bentrok, mis. `furina-hair-grad`.

**Gaya (supaya mirip referensi):**

- Proporsi chibi chubby: kepala ±65–70% tinggi gambar, badan kecil terlihat dari dada ke atas, tangan kecil boleh ikut pose (mis. peace sign Mualani, telunjuk Klee).
- Komposisi: karakter di tengah, mengisi ±90% kanvas. Topi, telinga, dan ahoge tidak boleh terpotong.
- Garis luar gelap kecokelatan/ungu (±`#3E3346`), tebal 6–8 px untuk siluet dan 3–4 px untuk detail dalam.
- Cel shading: 1 warna dasar + 1–2 warna bayangan per area, highlight rambut berbentuk pita/garis putih transparan.
- Mata besar mengilap: gradien iris (gelap di atas, terang di bawah), pupil, 2–3 titik highlight putih. Ekspresi mengikuti referensi (mata tertutup "^ ^", wink, mulut terbuka, dll.).
- Pipi tembem dengan blush merah muda transparan.
- Aksesori ikonik **harus ada dan jelas**, contoh: topi lebar Wanderer, topi + bunga plum Hu Tao, topi merah + semanggi Klee, topi kecil biru Furina, hiasan daun Nahida, telinga rubah Yae Miko, beret + bunga Venti, tanda ungu di dahi Xiao, kepang ungu Raiden.

## 4. Registry

Tambahkan entri di `features/photobooth/constants/asset-characters.ts`, di dalam `ASSET_CHARACTERS`:

```ts
"gi-furina": { name: "Furina", series: "genshin", src: "/characters/genshin/gi-furina.svg" },
```

- Id **harus** diawali `gi-` dan kebab-case (`gi-hu-tao`, `gi-raiden-shogun`). Jangan memakai id tanpa prefix seperti `paimon`, `klee`, `hu-tao`, `nahida`, `venti`: itu karakter bawaan yang digambar dengan kode.
- Nama file SVG = id.

## 5. Frame

File: `features/photobooth/constants/frames.ts`, array `FANDOM_FRAMES`, bagian `// ── Genshin Impact ──`.

1. Pada 5 frame Genshin yang sudah ada (`teyvat-trip`, `spark-knight`, `wangsheng-parlor`, `sumeru-dream`, `mondstadt-breeze`), ganti id bawaan dengan versi `gi-` yang sudah kamu buat (mis. `"klee"` → `"gi-klee"`). Karakter yang belum dibuat biarkan seperti semula.
2. Tambahkan frame baru per wilayah, pakai helper `f({...})` yang sudah ada. Contoh struktur:
   ```ts
   f({
     id: "fontaine-court", name: "Fontaine Court", category: "genshin",
     featuring: "Furina, Neuvillette, Navia, Lyney",
     background: "#EEF4FF", gradientStops: ["#F4F8FF", "#DCE8FF", "#E9F6FF"],
     pattern: "stars", patternColor: "rgba(80, 120, 200, 0.35)",
     textColor: "#1F3A6E", accentColor: "#4A78C8",
     characters: ["gi-furina", "gi-neuvillette", "gi-navia", "gi-lyney"],
   }),
   ```
   Saran: Mondstadt, Liyue, Inazuma, Sumeru, Fontaine, Natlan, Fatui (Arlecchino, Wanderer, …).
3. Aturan frame:
   - `characters` berisi 4 id: `[footer kiri, footer kanan, pojok atas, samping]`. Dua yang pertama tampil paling besar, jadi taruh karakter utama di sana.
   - `pattern` pilih dari: `none`, `dots`, `hearts`, `stars`, `sakura`, `gingham`, `stripes`, `clouds`, `checker`, `film`.
   - `textColor` harus kontras dengan background (caption tercetak di bagian bawah frame). Untuk background ramai atau gelap, tambahkan `captionPill: true`.
   - `id` frame unik dan kebab-case. `featuring` berisi nama karakter yang benar-benar muncul.

## 6. Selesai jika

- [ ] Tabel identifikasi sudah dikonfirmasi user
- [ ] Setiap karakter terkonfirmasi punya `public/characters/genshin/gi-*.svg` yang lolos aturan bagian 3
- [ ] Setiap SVG sudah kamu render dan bandingkan dengan referensi
- [ ] Semua terdaftar di `asset-characters.ts` dan dipakai di minimal satu frame
- [ ] `npx tsc --noEmit` dan `npx eslint features` bersih
- [ ] Tidak ada perubahan di `features/photobooth/lib/` (renderer) dan tidak ada gambar referensi yang di-import ke aplikasi
- [ ] Laporan akhir ke user: daftar karakter yang selesai, yang dilewati beserta alasannya, dan frame baru
