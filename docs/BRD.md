# Business Requirements Document (BRD)
## Beyblade: Metal Fight Baku & 4D — 3D Browser Battle Game

### 1. Ringkasan Eksekutif
Proyek ini bertujuan membangun game browser 3D bertema **Metal Fight Beyblade: Baku (Metal Masters)** hingga **Metal Fight Beyblade 4D (Metal Fury)** yang dapat dimainkan langsung di browser dan di-deploy di **Vercel**. Game ini menghadirkan pertarungan Beyblade 3D di dalam stadium, lengkap dengan semua tipe Beyblade (**Attack, Defense, Stamina, Balance**), gambar/potret karakter pemilik (Blader), mode **Player vs Player (PvP)**, **Player vs COM (PvC)**, serta **Tournament Mode 16 Bey**.

### 2. Tujuan Bisnis & Produk
1. **Aksesibilitas Tinggi**: Dapat dimainkan langsung di browser desktop/mobile tanpa instalasi melalui hosting Vercel.
2. **Nostalgia & Fan Appeal**: Menghadirkan roster ikonik dari era *Metal Fight Beyblade: Baku* dan *4D* lengkap dengan potret Blader pemiliknya.
3. **Replayability**: Menyediakan mode turnamen 16 Beyblade (sistem gugur) serta mode cepat PvP dan PvC.
4. **Visual 3D Interaktif**: Menampilkan model 3D Beyblade yang berputar, bertabrakan, mengeluarkan percikan api/efek, serta perubahan mode (untuk Bey 4D).

### 3. Ruang Lingkup (Scope)
#### In-Scope:
- **Roster Beyblade**: Beyblade dari seri *Metal Fight Beyblade: Baku* dan *Metal Fight Beyblade 4D* mencakup keempat tipe (Attack, Defense, Stamina, Balance).
- **Karakter Blader**: Setiap Beyblade memiliki data dan gambar/potret pemiliknya (Blader).
- **Model 3D**: Representasi 3D Beyblade (Face Bolt, Energy Ring, Fusion/4D Wheel, Spin Track, Performance Tip) dan Stadium 3D.
- **Mode Permainan**:
  - **16-Bey Tournament Mode**: Bracket 16 peserta (Round of 16 → Quarterfinals → Semifinals → Final).
  - **Player vs Player (PvP)**: Pertarungan 2 pemain lokal (shared keyboard / split control).
  - **Player vs COM (PvC)**: Pertarungan melawan AI dengan perilaku sesuai tipe Beyblade.
- **Deployment**: Siap deploy ke **Vercel** (Next.js / Vite React).

#### Out-of-Scope (Fase Awal):
- Online multiplayer real-time (WebSockets/WebRTC) — dapat menjadi fase lanjutan.
- Sistem gacha/pembelian dalam aplikasi (in-app purchase).

### 4. Target Pengguna
- Penggemar seri *Metal Fight Beyblade* (Baku & 4D).
- Pemain kasual browser game yang menyukai game aksi/arena 3D cepat.

### 5. Kriteria Keberhasilan (Success Metrics)
- Game dapat diakses dan dimainkan dengan lancar di Vercel (target 60 FPS pada desktop modern).
- Seluruh 3 mode (Tournament 16 Bey, PvP, PvC) berjalan tanpa bug dari pemilihan Bey hingga layar pemenang.
- Semua 4 tipe Beyblade memiliki karakteristik fisika dan strategi yang terasa berbeda.
