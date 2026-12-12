import { create } from 'zustand';
import { BEYBLADES, BeybladeData } from '@/data/beyblades';

export type GameMode = 'tournament' | 'pvp' | 'pvc';
export type ScreenState =
  | 'menu'
  | 'select'
  | 'bracket'
  | 'launch'
  | 'battle'
  | 'round_over'
  | 'match_over'
  | 'champion';

export interface TournamentMatch {
  id: string;
  p1: BeybladeData | null;
  p2: BeybladeData | null;
  winner: BeybladeData | null;
  isPlayerMatch: boolean;
}

interface GameStore {
  mode: GameMode;
  screen: ScreenState;
  aiDifficulty: 'Easy' | 'Normal' | 'Hard';
  p1Bey: BeybladeData;
  p2Bey: BeybladeData;
  p1Power: number;
  p2Power: number;
  p1Score: number;
  p2Score: number;
  lastRoundWinner: 'p1' | 'p2' | null;
  lastRoundReason: 'Ring Out' | 'Spin Finish' | null;

  // 16-Bey Tournament
  tournamentRounds: TournamentMatch[][]; // 4 rounds: [8, 4, 2, 1]
  currentRoundIdx: number;
  currentMatchIdx: number;
  champion: BeybladeData | null;

  setMode: (mode: GameMode) => void;
  setScreen: (screen: ScreenState) => void;
  setAiDifficulty: (diff: 'Easy' | 'Normal' | 'Hard') => void;
  setP1Bey: (bey: BeybladeData) => void;
  setP2Bey: (bey: BeybladeData) => void;
  setLaunchPowers: (p1: number, p2: number) => void;
  recordRoundResult: (winner: 'p1' | 'p2', reason: 'Ring Out' | 'Spin Finish') => void;
  nextRoundOrMatch: () => void;
  initTournament: (playerBey: BeybladeData) => void;
  startNextTournamentMatch: () => void;
  resetToMenu: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function simulateComMatch(b1: BeybladeData, b2: BeybladeData): BeybladeData {
  const s1 =
    b1.stats.attack + b1.stats.defense + b1.stats.stamina + b1.stats.weight + Math.random() * 60;
  const s2 =
    b2.stats.attack + b2.stats.defense + b2.stats.stamina + b2.stats.weight + Math.random() * 60;
  return s1 >= s2 ? b1 : b2;
}

export const useGameStore = create<GameStore>((set, get) => ({
  mode: 'pvc',
  screen: 'menu',
  aiDifficulty: 'Normal',
  p1Bey: BEYBLADES[0],
  p2Bey: BEYBLADES[2],
  p1Power: 1.0,
  p2Power: 1.0,
  p1Score: 0,
  p2Score: 0,
  lastRoundWinner: null,
  lastRoundReason: null,

  tournamentRounds: [],
  currentRoundIdx: 0,
  currentMatchIdx: 0,
  champion: null,

  setMode: (mode) => set({ mode }),
  setScreen: (screen) => set({ screen }),
  setAiDifficulty: (aiDifficulty) => set({ aiDifficulty }),
  setP1Bey: (p1Bey) => set({ p1Bey }),
  setP2Bey: (p2Bey) => set({ p2Bey }),
  setLaunchPowers: (p1Power, p2Power) => set({ p1Power, p2Power }),

  recordRoundResult: (winner, reason) => {
    const { p1Score, p2Score } = get();
    const newP1 = winner === 'p1' ? p1Score + 1 : p1Score;
    const newP2 = winner === 'p2' ? p2Score + 1 : p2Score;
    const isMatchOver = newP1 >= 2 || newP2 >= 2;
    set({
      p1Score: newP1,
      p2Score: newP2,
      lastRoundWinner: winner,
      lastRoundReason: reason,
      screen: isMatchOver ? 'match_over' : 'round_over',
    });
  },

  nextRoundOrMatch: () => {
    const { screen, mode, p1Score, p2Score, p1Bey, p2Bey, tournamentRounds, currentRoundIdx, currentMatchIdx } = get();
    if (screen === 'round_over') {
      set({ screen: 'launch' });
      return;
    }

    // Match over
    if (mode === 'tournament') {
      const winner = p1Score >= p2Score ? p1Bey : p2Bey;
      const rounds = tournamentRounds.map((r) => r.map((m) => ({ ...m })));
      rounds[currentRoundIdx][currentMatchIdx].winner = winner;

      // Advance winner to next round if not final
      if (currentRoundIdx < 3) {
        const nextIdx = Math.floor(currentMatchIdx / 2);
        const isFirstSlot = currentMatchIdx % 2 === 0;
        if (isFirstSlot) {
          rounds[currentRoundIdx + 1][nextIdx].p1 = winner;
        } else {
          rounds[currentRoundIdx + 1][nextIdx].p2 = winner;
        }
        if (winner.id === p1Bey.id) {
          rounds[currentRoundIdx + 1][nextIdx].isPlayerMatch = true;
        }
      }

      // Simulate all remaining COM vs COM matches in current round
      for (let i = 0; i < rounds[currentRoundIdx].length; i++) {
        const m = rounds[currentRoundIdx][i];
        if (!m.winner && m.p1 && m.p2) {
          const comWinner = simulateComMatch(m.p1, m.p2);
          m.winner = comWinner;
          if (currentRoundIdx < 3) {
            const nextIdx = Math.floor(i / 2);
            if (i % 2 === 0) rounds[currentRoundIdx + 1][nextIdx].p1 = comWinner;
            else rounds[currentRoundIdx + 1][nextIdx].p2 = comWinner;
          }
        }
      }

      if (currentRoundIdx === 3) {
        set({
          tournamentRounds: rounds,
          champion: winner,
          screen: 'champion',
        });
        return;
      }

      // Check if player lost
      if (winner.id !== p1Bey.id) {
        // Simulate rest of tournament
        for (let r = currentRoundIdx + 1; r < 4; r++) {
          for (let i = 0; i < rounds[r].length; i++) {
            const m = rounds[r][i];
            if (m.p1 && m.p2 && !m.winner) {
              const w = simulateComMatch(m.p1, m.p2);
              m.winner = w;
              if (r < 3) {
                const nextIdx = Math.floor(i / 2);
                if (i % 2 === 0) rounds[r + 1][nextIdx].p1 = w;
                else rounds[r + 1][nextIdx].p2 = w;
              }
            }
          }
        }
        set({
          tournamentRounds: rounds,
          champion: rounds[3][0].winner,
          screen: 'champion',
        });
        return;
      }

      // Advance to next round for player
      const nextRound = currentRoundIdx + 1;
      const nextMatch = rounds[nextRound].findIndex((m) => m.isPlayerMatch);
      set({
        tournamentRounds: rounds,
        currentRoundIdx: nextRound,
        currentMatchIdx: nextMatch >= 0 ? nextMatch : 0,
        p1Score: 0,
        p2Score: 0,
        screen: 'bracket',
      });
    } else {
      set({ p1Score: 0, p2Score: 0, screen: 'select' });
    }
  },

  initTournament: (playerBey) => {
    // Toby and Faust are the same Blader.
    const owner = (bey: BeybladeData) => bey.bladerName === 'Faust' ? 'Toby' : bey.bladerName;
    const seen = new Set([owner(playerBey)]);
    const others = shuffle([...BEYBLADES]).filter(bey => {
      if (seen.has(owner(bey))) return false;
      seen.add(owner(bey));
      return true;
    }).slice(0, 15);
    const participants = [playerBey, ...others];

    const r16: TournamentMatch[] = [];
    for (let i = 0; i < 8; i++) {
      r16.push({
        id: `r16-${i}`,
        p1: participants[i * 2],
        p2: participants[i * 2 + 1],
        winner: null,
        isPlayerMatch: i === 0,
      });
    }
    const qf: TournamentMatch[] = Array.from({ length: 4 }, (_, i) => ({
      id: `qf-${i}`,
      p1: null,
      p2: null,
      winner: null,
      isPlayerMatch: false,
    }));
    const sf: TournamentMatch[] = Array.from({ length: 2 }, (_, i) => ({
      id: `sf-${i}`,
      p1: null,
      p2: null,
      winner: null,
      isPlayerMatch: false,
    }));
    const final: TournamentMatch[] = [
      { id: 'final-0', p1: null, p2: null, winner: null, isPlayerMatch: false },
    ];

    set({
      p1Bey: playerBey,
      tournamentRounds: [r16, qf, sf, final],
      currentRoundIdx: 0,
      currentMatchIdx: 0,
      p1Score: 0,
      p2Score: 0,
      champion: null,
      screen: 'bracket',
    });
  },

  startNextTournamentMatch: () => {
    const { tournamentRounds, currentRoundIdx, currentMatchIdx, p1Bey } = get();
    const match = tournamentRounds[currentRoundIdx]?.[currentMatchIdx];
    if (!match || !match.p1 || !match.p2) return;
    const opponent = match.p1.id === p1Bey.id ? match.p2 : match.p1;
    set({
      p2Bey: opponent,
      p1Score: 0,
      p2Score: 0,
      screen: 'launch',
    });
  },

  resetToMenu: () =>
    set({
      screen: 'menu',
      p1Score: 0,
      p2Score: 0,
      lastRoundWinner: null,
      lastRoundReason: null,
    }),
}));
