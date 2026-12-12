# Product Requirements Document (PRD)
## Beyblade: Metal Fight Baku & 4D — 3D Browser Battle Game

### 1. Visi Produk
Menghadirkan pengalaman bertarung Beyblade 3D yang autentik, cepat, dan seru di browser, di mana pemain dapat memilih Beyblade favorit dari era *Metal Fight Baku* & *4D*, melihat potret Blader pemiliknya, meluncurkan Bey ke stadium 3D, dan menjuarai turnamen 16 Beyblade.

### 2. Mode Permainan
1. **Tournament Mode (16 Bey)**
   - Pemain memilih 1 Beyblade (atau beberapa, default 1 pemain + 15 COM).
   - Sistem membuat bracket 16 Beyblade secara acak atau seeded.
   - Babak: **Round of 16 (8 match) → Quarterfinals (4 match) → Semifinals (2 match) → Final (1 match)**.
   - Match antar COM dapat disimulasikan cepat atau ditonton, sedangkan match pemain dimainkan langsung di arena 3D.
   - Menampilkan layar Juara (Champion Screen) dengan trofi, Beyblade pemenang, dan potret Blader.
2. **Player vs Player (PvP)**
   - 2 pemain memilih Beyblade masing-masing di layar Character/Bey Select.
   - Bertarung di 1 layar (shared keyboard: P1 menggunakan `WASD` + `Space`, P2 menggunakan `Arrow Keys` + `Enter`).
   - Format Best of 3 (First to 2 Points: Ring Out = 1 pt, Sleep Out / Spin Finish = 1 pt).
3. **Player vs COM (PvC)**
   - Pemain memilih Beyblade sendiri dan Beyblade lawan (atau Random).
   - Pilihan tingkat kesulitan AI (Easy, Normal, Hard).

### 3. Roster Beyblade & Karakter (Metal Fight Baku & 4D)
Setiap Beyblade memiliki:
- **Nama Beyblade** & **Seri** (*Baku* atau *4D*)
- **Tipe**: `Attack`, `Defense`, `Stamina`, `Balance`
- **Pemilik (Blader)**: Nama Blader + **Gambar/Potret Blader**
- **Statistik**: Attack, Defense, Stamina, Weight, Speed
- **Special Move**: Nama jurus khas (misal: *Starbooster Attack*, *Cosmic Nova*, *Lion Gale Force Wall*, *Hades Drive*)

#### Contoh Roster Minimal (16+ Beyblade untuk Tournament):
**Tipe Attack:**
- *Galaxy Pegasis W105R2F* — Gingka Hagane (Baku)
- *Big Bang Pegasis F:D* — Gingka Hagane (4D)
- *Meteo L-Drago LW105LF* — Ryuga (Baku)
- *L-Drago Destructor F:S* — Ryuga (4D)
- *Blitz Striker 100RSF* — Masamune Kadoya (4D)

**Tipe Defense:**
- *Rock Leone 145WB* / *Fang Leone 130W2D* — Kyoya Tategami (Baku / 4D)
- *Gravity Destroyer AD145WD* — Julian Konzern (Baku)
- *Variares D:D* — King (4D)
- *Basalt Horogium (Twisted Tempo) 145WD* — Faust (Baku)

**Tipe Stamina:**
- *Flame Byxis 230WD* — Zeo Abyss (Baku)
- *Phantom Orion B:D* — Chris (4D)
- *Scythe Kronos T125EDS* — Aguma (4D)
- *Hell Kerbecs (Hades Kerbecs) BD145DS* — Damian Hart (Baku)

**Tipe Balance:**
- *Ray Unicorno (Ray Striker) D125CS* — Masamune Kadoya (Baku)
- *Diablo Nemesis X:D* — Rago (4D)
- *Death Quetzalcoatl 125RDF* — Tithi (4D)
- *Fusion Hades AD145SWD* — Johannes (4D)

### 4. Fitur Utama Gameplay
- **3D Stadium & Beyblade**:
  - Stadium berbentuk mangkuk (bowl) dengan zona tengah, lereng, dan pocket/dinding luar untuk Ring-Out.
  - Model 3D Beyblade berputar cepat sesuai arah putaran (Right-Spin / Left-Spin untuk L-Drago & Variares).
- **Launch Mechanic**:
  - Mini-game *3-2-1 Let It Rip!* dengan timing bar kekuatan luncur (Power Gauge).
- **Battle Controls**:
  - Mengarahkan dorongan/gerakan Beyblade (Attack Dash, Defense Brace, Special Move saat gauge penuh).
- **HUD Pertarungan**:
  - Potret Blader P1 vs P2/COM di sudut layar.
  - Spin/Stamina Bar, Special Gauge, Skor (Best of 3), dan Timer.

### 5. Alur Pengguna (User Flow)
`Main Menu` → `Pilih Mode (Tournament 16 / PvP / PvC)` → `Beyblade & Blader Select` → `Launch Sequence (3-2-1)` → `3D Arena Battle` → `Match Result` → (Lanjut Bracket jika Tournament / Rematch jika PvP/PvC).
