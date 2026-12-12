# Technical Requirements Document (TRD)
## Beyblade: Metal Fight Baku & 4D — 3D Browser Battle Game

### 1. Arsitektur & Tech Stack
- **Framework**: **Next.js (App Router)** dengan **TypeScript** — optimal untuk deployment di **Vercel**.
- **3D Rendering**: **Three.js** melalui **React Three Fiber (`@react-three/fiber`)** dan **`@react-three/drei`** untuk kamera, pencahayaan, partikel percikan api, dan kontrol 3D.
- **Physics Engine**: Custom 3D/2.5D Stadium Physics Engine (berbasis vektor kecepatan, gaya sentripetal mangkuk stadium, gesekan udara/tip, dan impuls tumbukan elastis) agar deterministik, ringan, dan bebas bug *tunneling* pada kecepatan putar tinggi.
- **State Management**: **Zustand** (mengelola state turnamen 16-bey, skor, HP/Spin, dan transisi layar).
- **Styling & UI**: **Tailwind CSS** + ikon **Lucide React**.

### 2. Arsitektur Model 3D Beyblade
Setiap Beyblade dibangun secara **prosedural & modular** di Three.js sehingga ringan (tidak perlu load puluhan file `.glb` berat) namun tetap memiliki detail khas Metal Fight:
1. **Face Bolt**: Hexagon/oktagon di bagian atas dengan warna & emblem khas.
2. **Energy Ring (Clear Wheel)**: Cincin polikarbonat semi-transparan dengan bentuk/siluet berbeda per seri (misal sayap Pegasis, kepala naga L-Drago, cakar Leone).
3. **Fusion Wheel / 4D Metal Wheel**: Cincin logam reflektif (`metalness: 0.85, roughness: 0.25`) dengan gerigi/sayap sesuai tipe.
4. **Spin Track & Performance Tip**: Kerucut bawah yang menentukan tinggi dan gaya gerak (Flat untuk Attack, Ball untuk Defense, Sharp untuk Stamina).
5. **Efek Visual**: Trail cahaya saat bergerak cepat, percikan api (sparks) saat dua Beyblade bertabrakan, dan aura warna saat Special Move aktif.

### 3. Manajemen Aset Gambar Blader
- Gambar potret Blader disimpan di `public/images/bladers/` (format `.png`/`.webp` atau SVG/avatar terkurasi yang ringan dan tajam).
- Ditampilkan pada kartu pemilihan Beyblade, HUD pertarungan (kiri & kanan atas), dan layar pemenang turnamen.

### 4. Struktur Direktori Proyek
```text
/
├── docs/                  # BRD, PRD, FRED, TRD
├── public/
│   └── images/bladers/    # Gambar potret Blader
├── src/
│   ├── app/               # Next.js App Router (page.tsx, layout.tsx)
│   ├── components/
│   │   ├── arena/         # Komponen 3D (Stadium3D, Beyblade3D, SparksVFX)
│   │   ├── ui/            # MainMenu, BeySelect, TournamentBracket, BattleHUD
│   ├── data/
│   │   └── beyblades.ts   # Database 16+ Beyblade (Baku & 4D) + data Blader
│   ├── engine/
│   │   ├── physics.ts     # Simulasi fisika stadium, tumbukan, & spin
│   │   └── ai.ts          # Logika AI untuk PvC & Tournament COM
│   └── store/
│       └── gameStore.ts   # Zustand store (Tournament, PvP, PvC state)
├── package.json
└── next.config.ts
```

### 5. Target Performa & Deployment (Vercel)
- **Target FPS**: Stabil 60 FPS pada browser modern (Chrome, Edge, Firefox, Safari).
- **Bundle Size**: Optimasi tree-shaking Three.js dan lazy-loading komponen 3D.
- **Vercel Deployment**:
  - Zero-config Next.js deployment (`npm run build` menghasilkan static/hybrid build).
  - Tidak memerlukan database eksternal (state turnamen berjalan di client-side).
