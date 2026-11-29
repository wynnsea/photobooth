# Brief: frame "rame" bergaya scrapbook/zine untuk KROMA Photobooth

Untuk: Gemini di **Antigravity**. Kamu boleh memakai editor, terminal, browser, dan image generation.

Tujuan: menambah banyak frame photobooth yang **ramai dan penuh dekorasi**, terinspirasi dari referensi, plus beberapa gaya lain supaya pilihannya banyak. Kodenya sudah disiapkan: kamu cukup membuat file artwork dan mendaftarkan frame. **Jangan mengubah renderer** (`features/photobooth/lib/`).

Baca `AGENTS.md` di root repo dulu (Next.js di proyek ini versinya baru).

---

## 1. Referensi

`public/references/frames/zine-scrapbook.jpg`: poster photobooth ulang tahun bergaya zine/scrapbook. Ciri yang harus ditangkap:

- **Kertas buku tulis bergaris** (garis biru tipis + margin merah) sebagai dasar, ditempel di atas latar biru bergaris
- **Tepi kertas sobek** (torn paper) putih dan biru di atas/bawah
- **Selotip/masking tape** miring di sudut-sudut foto
- **Foto miring bergaya polaroid** dan foto dengan **border merah sobek** di belakangnya
- **Bingkai kamera digital** hitam yang mengelilingi satu foto (layar kamera = slot foto)
- **Coretan spidol merah**: hati digambar tangan, panah, lingkaran
- **Doodle hitam**: bintang coretan, hati kecil, karakter stickman lucu, telepon putar retro, cupcake
- **Lettering tangan** besar ("Happy … Birthday") dengan efek stiker (outline putih tebal)
- Label kecil: "Daily News", "Love", tanggal dalam lingkaran, teks Korea kecil
- Palet: putih kertas, biru `#3A6EA5`-ish, merah `#D8333F`, hitam, abu

Yang **tidak boleh** disalin: foto orang di poster, nama "Bae Jinsol", logo/brand "JUSTFOTO", dan handle `@…`. Ambil gayanya saja, bukan isinya.

## 2. Cara kerja frame artwork

Setiap frame bisa punya 2 layer gambar **per layout**:

- `under`: digambar di atas background, **di bawah foto** (kertas, tekstur, bentuk di belakang foto)
- `over`: digambar **di atas foto** (selotip, coretan, stiker, bingkai kamera). Area foto harus **transparan**, kecuali dekorasi yang memang sengaja menimpa tepi/sudut foto.

Urutan render: background → `under` → foto → karakter (kalau ada) → `over` → caption/tanggal.

### Ukuran kanvas dan posisi slot foto (WAJIB pas)

| Layout | Kanvas (px) | Slot foto `[x, y, w, h]` | Footer (bawah) |
|---|---|---|---|
| `strip-4` | 720 × 2140 | [56,64,608,432] [56,522,608,432] [56,980,608,432] [56,1438,608,432] | 200 px |
| `strip-3` | 720 × 1670 | [56,64,608,432] [56,526,608,432] [56,988,608,432] | 200 px |
| `grid-4` | 1200 × 1160 | [60,60,524,420] [616,60,524,420] [60,512,524,420] [616,512,524,420] | 170 px |
| `polaroid-1` | 900 × 1120 | [64,64,772,790] | 220 px |

Template panduan siap pakai ada di `docs/gemini/frame-templates/<layout>.svg` (slot = kotak pink putus-putus). Buka sebagai panduan, **jangan** dipakai sebagai artwork.

Foto user selalu di-crop ke kotak slot itu (sudut bisa membulat). Foto **tidak bisa** diputar atau dipindah. Efek "foto miring" dibuat dengan menaruh bentuk miring (kertas/polaroid/border merah) di layer `under` yang sedikit lebih besar dari slot, lalu selotip/coretan di layer `over`.

## 3. Aturan file artwork

- Lokasi: `public/frames/<frame-id>/<layout>-under.<ext>` dan `public/frames/<frame-id>/<layout>-over.<ext>`
- Format: **SVG** (disarankan untuk garis, doodle, lettering) atau **PNG/WebP** transparan (untuk tekstur kertas sobek hasil image generation).
- Ukuran file harus **persis** ukuran kanvas layout. SVG wajib punya `width`, `height`, dan `viewBox` yang sama dengan kanvas.
- SVG digambar sebagai gambar, jadi: **tanpa font eksternal**. Lettering harus berupa `path`, atau font di-embed sebagai data URI. Tanpa `<script>`, tanpa link ke file lain (gambar raster boleh di-embed sebagai data URI).
- Batas ukuran: SVG ≤ 250 KB, PNG/WebP ≤ 700 KB per file (pakai WebP kalau bisa). Di halaman pilih frame, semua frame dirender sebagai thumbnail, jadi file yang berat akan memperlambat.
- Footer (bagian bawah kanvas) adalah tempat caption user. Kalau frame punya lettering sendiri di footer, set `hideCaption: true`. Kalau tidak, sisakan area tengah footer yang cukup polos supaya caption terbaca.
- Semua dekorasi harus **original** buatanmu (digambar atau di-generate), bukan potongan dari poster referensi.

## 4. Frame yang diminta

### 4a. Gaya referensi: Zine Scrapbook (prioritas)

Buat **3 variasi** gaya zine scrapbook:

1. `zine-birthday`: paling mirip referensi (biru-merah, kertas bergaris, telepon putar, cupcake, kamera digital, lettering "Happy Birthday")
2. `zine-love-letter`: versi pink-merah, lettering "Love", amplop, perangko, hati spidol
3. `zine-daily-news`: versi koran hitam-putih, potongan headline, klip kertas, stempel tanggal

Masing-masing **wajib untuk semua 4 layout**.

### 4b. Gaya tambahan (supaya pilihan banyak)

Buat minimal **6** dari daftar ini (boleh usul gaya lain yang sama ramainya). Minimal untuk `strip-4` dan `strip-3`, idealnya semua layout:

- `y2k-sticker-bomb`: chrome, bintang Y2K, hp flip, kupu-kupu, glitter
- `kawaii-diary`: binder bertitik, washi tape pastel, stiker beruang/kelinci, highlighter
- `film-contact-sheet`: contact sheet film, coretan grease pencil merah, nomor frame
- `receipt-memories`: struk belanja panjang, barcode, cap "PAID", font mesin kasir (sebagai path)
- `polaroid-wall`: papan gabus, pin, benang merah, catatan tempel
- `ocean-wynnsea`: palet WYNNSEA (`#2a5677`, `#4d7087`, `#eaf4fa`, `#a7d8f2`), ombak, kerang, botol pesan, cap pos
- `school-notebook`: halaman buku catatan, coretan pensil, sticky note, penghapus
- `concert-ticket`: tiket konser, lightstick, gelang, confetti

### 4c. (Opsional) Bikin frame lama lebih rame

Kalau sempat, tambahkan layer `over` (stiker, doodle, selotip) ke beberapa frame fandom yang sudah ada. Frame fandom punya karakter chibi di posisi ini, jadi **jangan tutupi area-area ini**:

- kiri dan kanan footer (±25% lebar kanvas di masing-masing sisi)
- sudut kiri atas foto 1
- tepi kanan foto di tengah strip

## 5. Mendaftarkan frame

File: `features/photobooth/constants/frames.ts`. Tambahkan array `AESTHETIC_FRAMES` (pakai helper `f({...})` yang sudah ada), lalu masukkan ke `FRAME_THEMES` **paling atas** (sebelum `...FANDOM_FRAMES`).

```ts
const AESTHETIC_FRAMES: FrameTheme[] = [
  f({
    id: "zine-birthday", name: "Zine Birthday", category: "aesthetic",
    featuring: "Scrapbook · Happy Birthday",
    background: "#3A6EA5", pattern: "stripes", patternColor: "rgba(255,255,255,0.12)",
    textColor: "#1F2A44", accentColor: "#D8333F",
    characters: [],
    plainSlots: true,
    // hideCaption: true,   // hanya kalau footer sudah ada lettering sendiri
    artwork: {
      "strip-4": { under: "/frames/zine-birthday/strip-4-under.svg", over: "/frames/zine-birthday/strip-4-over.svg" },
      "strip-3": { under: "/frames/zine-birthday/strip-3-under.svg", over: "/frames/zine-birthday/strip-3-over.svg" },
      "grid-4": { under: "/frames/zine-birthday/grid-4-under.svg", over: "/frames/zine-birthday/grid-4-over.svg" },
      "polaroid-1": { under: "/frames/zine-birthday/polaroid-1-under.svg", over: "/frames/zine-birthday/polaroid-1-over.svg" },
    },
  }),
];
```

Catatan field:

- `category: "aesthetic"`: kategorinya sudah ada di UI ("Aesthetic") dan otomatis muncul begitu ada frame.
- `background`/`pattern` tetap diisi: dipakai sebagai fallback untuk layout yang belum punya artwork, dan sebagai warna kartu thumbnail.
- `plainSlots: true` menghilangkan bingkai putih + bayangan default di sekitar foto, supaya artwork-mu yang mengatur tepi foto. Kalau mau tetap pakai bingkai putih default, hapus baris ini.
- `characters: []` untuk frame aesthetic. Boleh diisi id karakter (lihat `lib/chibi-roster.ts`) kalau desainnya cocok.
- `textColor` harus kontras dengan area footer di artwork-mu.

## 6. Cek hasil (wajib, per frame)

1. Render cepat file artwork ke PNG lalu lihat hasilnya:
   ```bash
   google-chrome --headless=new --disable-gpu --window-size=720,2140 \
     --screenshot=/tmp/check.png "file://$PWD/public/frames/zine-birthday/strip-4-over.svg"
   ```
2. Jalankan app (`npm run dev`; kalau tampilan masih pakai CSS lama, stop lalu jalankan ulang). Buka `http://localhost:3000` di browser Antigravity:
   - Tekan **Upload** di halaman kamera, pilih 4 foto apa saja (atau pakai kamera), lalu tekan **Lanjut: pilih frame** di panel kanan.
   - Pilih frame barumu di kategori **Aesthetic**, lalu ganti tab **Susunan** ke tiap layout.
   - Pastikan: foto terlihat utuh di slotnya (tidak tertutup artwork kecuali sudut/tepi yang disengaja), caption terbaca, dan tidak ada artwork yang meleset dari slot.
3. `npx tsc --noEmit && npx eslint features` harus bersih.

## 7. Selesai jika

- [ ] 3 frame zine (4a) lengkap untuk 4 layout
- [ ] ≥ 6 frame gaya tambahan (4b), minimal `strip-4` + `strip-3`
- [ ] Semua file mengikuti aturan bagian 3 (ukuran kanvas pas, tanpa font eksternal, ukuran file wajar)
- [ ] Semua terdaftar di `frames.ts` dan muncul di kategori Aesthetic
- [ ] Sudah dicek di browser dengan foto sungguhan untuk tiap layout yang dibuat
- [ ] Tidak ada perubahan di `features/photobooth/lib/` dan tidak ada isi poster referensi (foto, nama, logo) yang ikut terpakai
- [ ] Laporan akhir: daftar frame baru beserta layout yang didukung, dan screenshot hasilnya
