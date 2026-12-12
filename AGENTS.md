# AGENTS.md — Beyblade: Metal Fight Baku & 4D (3D Browser Game)

Panduan dan konteks utama proyek untuk AI agent agar memahami arsitektur, aturan, dan standar pengembangan game ini.

## 1. Ringkasan Proyek
- **Judul**: Beyblade: Metal Fight Baku & 4D — 3D Battle Arena
- **Target**: Browser game 3D yang siap di-deploy ke **Vercel** (Next.js App Router, client-side state, zero external DB).
- **Dokumen Perencanaan (`docs/`)**:
  - `docs/BRD.md` — Tujuan bisnis & ruang lingkup.
  - `docs/PRD.md` — Fitur produk, roster *Baku* & *4D*, dan alur pengguna.
  - `docs/FRED.md` — Spesifikasi fungsional, skema data, dan *state machine*.
  - `docs/TRD.md` — Arsitektur teknis, model 3D prosedural, dan deployment Vercel.

## 2. Tech Stack & Aturan Penting
- **Framework**: Next.js 16 (App Router) + TypeScript (`"type": "module"` di `package.json`).
- **3D Engine**: Three.js + `@react-three/fiber` + `@react-three/drei`.
  - **Aturan React 19 / R3F**: Jangan pernah membaca `ref.current` di dalam JSX render; gunakan `useState` untuk state visual atau mutasi langsung di dalam `useFrame`.
- **State Management**: Zustand (`src/store/gameStore.ts`).
- **Styling**: Tailwind CSS v4 + `lucide-react`.

## 3. Peta Direktori & Tanggung Jawab File
- `src/data/beyblades.ts` — Database Beyblade (*Metal Fight Baku* & *4D*) untuk 4 tipe (**Attack, Defense, Stamina, Balance**), data Blader pemilik, stat, *Special Move*, dan konfigurasi visual 3D.
- `src/engine/physics.ts` — Simulasi fisika stadium (`STADIUM_RADIUS`, `RING_OUT_RADIUS`), gaya sentripetal mangkuk, tumbukan elastis, pengurangan spin, dan deteksi *Ring Out* / *Spin Finish*.
- `src/engine/ai.ts` — Logika AI lawan berdasarkan tipe Beyblade & tingkat kesulitan (`Easy`, `Normal`, `Hard`).
- `src/store/gameStore.ts` — State global: mode (`tournament`, `pvp`, `pvc`), layar (`menu`, `select`, `bracket`, `launch`, `battle`, `round_over`, `match_over`, `champion`), skor Best of 3, dan bracket Turnamen 16 Bey.
- `src/components/arena/`:
  - `Beyblade3D.tsx` — Model 3D prosedural modular (Face Bolt, Energy Ring, Fusion/4D Metal Wheel, Spin Track, Performance Tip, Special Aura).
  - `Stadium3D.tsx` — Stadium 3D mangkuk dengan Tornado Ridge dan batas Ring-Out.
  - `BattleCanvas.tsx` — Loop `useFrame` 60 FPS, input keyboard, efek percikan api (*sparks*), dan sinkronisasi HUD.
  - `BeyPreview3D.tsx` — Preview 3D berputar di layar pemilihan Beyblade.
- `src/components/ui/`:
  - `MainMenu.tsx` — Menu utama + tombol Tutorial & Demo Video.
  - `BeySelect.tsx` — Pemilihan Beyblade, filter tipe, stat bar, preview 3D, dan potret Blader.
  - `BladerAvatar.tsx` — Potret SVG karakter Blader pemilik Beyblade.
  - `TournamentBracket.tsx` — Bagan turnamen 16 Bey (R16 → QF → SF → Grand Final) & layar Juara.
  - `RipcordLauncher.tsx` — Layar *Launch* dengan animasi tarik Ripcord interaktif (*3-2-1 Let It Rip!*).
  - `BattleScreen.tsx` — HUD pertarungan, skor Best of 3, dan kontrol.
  - `TutorialModal.tsx` — Modal tutorial singkat + simulasi video demo 3D interaktif.

## 4. Mode Permainan & Kontrol
- **16-Bey Tournament**: 1 Player + 15 COM acak; match COM-vs-COM disimulasikan otomatis saat ronde berjalan.
- **Player vs Player (PvP)**: 1 layar (`P1`: `WASD` + `Space` Special; `P2`: `Arrow Keys` + `Enter` Special).
- **Player vs COM (PvC)**: Duel cepat melawan AI (`Easy` / `Normal` / `Hard`).

## 5. Verifikasi Sebelum Selesai
- Setiap perubahan kode **wajib** diverifikasi dengan `npm run build` agar dipastikan lolos TypeScript dan kompilasi Next.js untuk deployment Vercel.
- Pertahankan blok `nextjs-agent-rules` dan `nextjs-agent-upgrade` di bawah ini agar `next dev` tidak membuat diff berulang.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
