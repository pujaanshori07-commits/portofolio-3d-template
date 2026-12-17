# Portofolio 3D — template gratis

Website portofolio 3D satu halaman: kamu berdiri di atas panggung dengan lampu sorot dan kabut, lalu pengunjung scroll melewati bab Events, Content, Tech, About dan Contact. Gratis dipakai, diubah dan dibagikan (lisensi MIT).

## 1. Ganti foto (wajib)

1. Siapkan foto badan penuh, berdiri, menghadap kamera.
2. Hapus latarnya sampai transparan, misalnya dengan remove.bg, Canva atau Photoshop.
3. Simpan sebagai **PNG** dengan nama `photo.png`, lalu taruh di `public/media/photo.png`.

Foto yang sama dipakai di panggung (hero) dan di bab About. Ukuran yang pas: tinggi sekitar 1400 px, potong rapat dari kepala sampai kaki, dan ukuran file di bawah 1 MB.

Selama `photo.png` belum ada, panggung tampil kosong dengan lampu sorot, dan bab About menampilkan inisial.

## 2. Ganti teks

Semua teks ada di `index.html`. Cari tulisan `GANTI` untuk bagian yang wajib diubah:

- nama dan peran (judul tab dan judul besar)
- pengalaman di bab Events, Content dan Tech
- bio dan skill di bab About
- email dan nomor WhatsApp di bab Contact (format `62xxxxxxxxxx`, tanpa `+`)

Inisial di favicon ada di `public/favicon.svg` (`YN`).

## 3. Jalankan di laptop

Butuh [Node.js](https://nodejs.org) versi 18 ke atas.

```
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://127.0.0.1:5180).

## 4. Online-kan

```
npm run build
```

Hasilnya ada di folder `dist/`. Upload isi folder itu ke hosting statis gratis, misalnya Netlify (drag & drop folder `dist`), Vercel atau GitHub Pages.

## Catatan

- Efek 3D cukup berat (React Three Fiber, bloom, pantulan lantai). Di HP lama bisa terasa lambat.
- Pengunjung dengan setelan "kurangi animasi" mendapat versi diam.
- Kode: MIT (lihat `LICENSE`). Library yang dipakai: three.js, React, React Three Fiber, drei, @react-three/postprocessing (MIT), postprocessing (Zlib), liquid-glass-react (MIT).
- Aset: lihat `public/media/CREDITS.txt`.
