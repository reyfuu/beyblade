# Functional Requirements & Engineering Design (FRED)
## Beyblade: Metal Fight Baku & 4D — 3D Browser Battle Game

### 1. Functional Requirements (FR)

| ID | Fitur | Deskripsi Fungsional |
|---|---|---|
| **FR-01** | **Main Menu** | Menampilkan pilihan mode: *16-Bey Tournament*, *Player vs Player*, *Player vs COM*, dan *Beyblade Encyclopedia/Roster*. |
| **FR-02** | **Beyblade & Blader Selection** | Menampilkan daftar Beyblade dari seri *Baku* & *4D*, filter berdasarkan Tipe (`All`, `Attack`, `Defense`, `Stamina`, `Balance`), stat bar, model preview 3D, serta **gambar potret Blader** pemiliknya. |
| **FR-03** | **16-Bey Tournament Bracket** | Membuat bracket 16 peserta (1 Player + 15 COM atau custom). Menyimpan state pemenang tiap ronde (R16 → QF → SF → Final). Match COM-vs-COM disimulasikan otomatis berdasarkan stat & RNG (dengan opsi "Simulate" atau "Watch"). |
| **FR-04** | **Player vs Player (PvP)** | Mendukung input 2 pemain secara bersamaan pada 1 keyboard: P1 (`W,A,S,D` + `Space` untuk Dash/Special) dan P2 (`Arrow Keys` + `Enter` untuk Dash/Special). |
| **FR-05** | **Player vs COM (PvC)** | AI mengendalikan Beyblade lawan berdasarkan tipe: *Attack* (agresif mengejar), *Defense* (bertahan di tengah stadium), *Stamina* (menghindar & menjaga putaran), *Balance* (adaptif). |
| **FR-06** | **Launch System** | Sebelum ronde dimulai, pemain menekan tombol pada timing bar untuk menentukan *Launch Power* (memengaruhi kecepatan putaran awal). |
| **FR-07** | **3D Physics & Battle Rules** | - **Spin/Stamina**: Berkurang seiring waktu dan akibat benturan.<br>- **Collision**: Benturan menghasilkan gaya pantul (knockback) berdasarkan Attack, Weight, dan Speed.<br>- **Win Conditions**: *Ring-Out* (keluar arena/masuk pocket = 1 pt) atau *Sleep-Out / Spin Finish* (putaran lawan habis = 1 pt). Format Best of 3. |
| **FR-08** | **Special Move** | Saat bertabrakan, *Special Gauge* terisi. Jika 100%, pemain dapat mengaktifkan Special Move (efek visual aura, kecepatan/damage meningkat sesaat). |

### 2. Data Model (Beyblade & Blader)
```typescript
export type BeyType = 'Attack' | 'Defense' | 'Stamina' | 'Balance';
export type BeySeries = 'Baku' | '4D';
export type SpinDirection = 'Right' | 'Left' | 'Dual';

export interface BeybladeData {
  id: string;
  name: string;
  series: BeySeries;
  type: BeyType;
  spinDirection: SpinDirection;
  bladerName: string;
  bladerImage: string; // Path ke gambar potret Blader
  stats: {
    attack: number;   // 1-100
    defense: number;  // 1-100
    stamina: number;  // 1-100
    weight: number;   // 1-100
    speed: number;    // 1-100
  };
  specialMove: {
    name: string;
    description: string;
    color: string;
  };
  visuals: {
    primaryColor: string;
    secondaryColor: string;
    metalColor: string;
    energyRingShape: 'pegasis' | 'ldrago' | 'leone' | 'orion' | 'nemesis' | 'standard';
    tipType: 'flat' | 'ball' | 'sharp' | 'semi-flat';
  };
}
```

### 3. State Machine Permainan
1. `MENU`: Pilihan mode.
2. `SELECT`: Pemilihan Beyblade (PvP: P1 lalu P2; PvC/Tournament: P1 lalu COM/Bracket).
3. `BRACKET_VIEW` *(Khusus Tournament)*: Menampilkan bagan 16 Beyblade sebelum match dimulai.
4. `LAUNCH`: Countdown 3-2-1 + Power Gauge.
5. `BATTLE`: Simulasi fisika 3D aktif, input pemain/AI aktif.
6. `ROUND_OVER`: Menampilkan hasil ronde (Ring-Out / Spin Finish) dan skor.
7. `MATCH_OVER`: Menampilkan pemenang match; kembali ke `BRACKET_VIEW` (jika Tournament) atau `SELECT`/`MENU`.
