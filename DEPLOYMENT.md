# Menjalankan Beyblade 3D

Proyek ini memakai Next.js 16 App Router, React 19, TypeScript, Three.js, React Three Fiber, Drei, Tailwind CSS 4, Zustand, dan Web Audio. Gunakan Node.js 22 atau 24 dengan npm. Game berjalan di browser dan tidak memerlukan database, API key, atau variabel rahasia.

## Source untuk Vercel

Ekstrak paket source ke direktori proyek. Gunakan preset Next.js, direktori utama yang berisi `package.json`, perintah instalasi `npm ci`, perintah build `npm run build`, dan pengaturan output bawaan Next.js. Build memakai Webpack. Untuk pengujian lokal jalankan `npm start` setelah build.

## Hosting statis

Ekstrak paket statis ke root situs. Pastikan `index.html`, direktori `_next/`, dan `images/` berada di tingkat yang sama. Gunakan server web HTTP atau HTTPS. Untuk membangun ulang di Linux atau macOS jalankan `npm ci` lalu `npm run build:static`. Hasilnya ada di `out/`.

## Potret

Potret bawaan ada di `public/images/bladers/`. Untuk menambahkan foto yang kamu miliki, simpan nama lengkap Blader dalam huruf kecil dengan tanda hubung, misalnya `kenta-yumiya.webp`. Dukungan format mencakup JPG, JPEG, PNG dan WebP. Jalankan ulang build untuk menyertakan berkas baru. Tanpa potret, kartu menampilkan Bey milik pemain. Inisial muncul jika gambar Bey juga gagal dimuat. Fitur Ganti potret hanya menyimpan gambar di browser pemain.
