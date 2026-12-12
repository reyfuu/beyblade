'use client';

import React, { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { BattleCanvas, BattleHUDState } from '../arena/BattleCanvas';
import { BladerAvatar } from './BladerAvatar';
import { RipcordLauncher } from './RipcordLauncher';
import { setMuted, unlockSound } from '@/engine/sound';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';

export const BattleScreen: React.FC = () => {
  const {
    mode,
    screen,
    p1Bey,
    p2Bey,
    p1Power,
    p2Power,
    p1Score,
    p2Score,
    aiDifficulty,
    lastRoundWinner,
    lastRoundReason,
    setLaunchPowers,
    setScreen,
    recordRoundResult,
    nextRoundOrMatch,
    resetToMenu,
  } = useGameStore();

  const requests = React.useRef({ p1: false, p2: false });
  const [silent, setSilent] = useState(false);
  React.useEffect(() => () => setMuted(false), []);
  const initialHUD: BattleHUDState = {
    p1Spin: 100,
    p2Spin: 100,
    p1Special: 0,
    p2Special: 0,
    p1SpecialActive: false,
    p2SpecialActive: false,
  };
  const [hud, setHud] = useState(initialHUD);

  const handleLaunch = (power: number) => {
    requests.current = { p1: false, p2: false };
    setHud(initialHUD);
    const p2P = 0.85 + Math.random() * 0.3;
    setLaunchPowers(power, p2P);
    setScreen('battle');
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#050811]">
      {/* 3D Arena */}
      {screen === 'battle' && (
        <BattleCanvas
          p1Bey={p1Bey}
          p2Bey={p2Bey}
          p1Power={p1Power}
          p2Power={p2Power}
          isPvP={mode === 'pvp'}
          aiDifficulty={aiDifficulty}
          requests={requests}
          onHUDUpdate={setHud}
          onRoundEnd={recordRoundResult}
        />
      )}

      {/* Top Battle HUD */}
      <div className="absolute top-0 left-0 right-0 p-4 flex items-start justify-between pointer-events-none gap-4">
        {/* P1 HUD */}
        <div className="flex items-center gap-3 bg-slate-900/85 backdrop-blur border border-sky-500/40 rounded-2xl p-3 w-72 pointer-events-auto">
          <BladerAvatar bey={p1Bey} size="sm" />
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-sky-400 truncate">
                P1: {p1Bey.bladerName}
              </span>
              <span className="text-xs font-bold text-white">
                {Math.round(hud.p1Spin)}%
              </span>
            </div>
            <div className="text-[11px] text-slate-300 truncate">{p1Bey.name}</div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-75"
                style={{ width: `${hud.p1Spin}%` }}
              />
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-amber-400 transition-all duration-75"
                style={{ width: `${hud.p1Special}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center Scoreboard */}
        <div className="flex flex-col items-center gap-1 bg-slate-900/90 backdrop-blur border border-slate-700 rounded-2xl px-6 py-2.5">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Best of 3
          </div>
          <div className="text-2xl font-black text-white flex items-center gap-4">
            <span className="text-sky-400">{p1Score}</span>
            <span className="text-slate-600 text-base">-</span>
            <span className="text-rose-400">{p2Score}</span>
          </div>
        </div>

        {/* P2 / COM HUD */}
        <div className="flex items-center gap-3 bg-slate-900/85 backdrop-blur border border-rose-500/40 rounded-2xl p-3 w-72 pointer-events-auto">
          <div className="flex-1 min-w-0 text-right">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-white">
                {Math.round(hud.p2Spin)}%
              </span>
              <span className="text-xs font-black text-rose-400 truncate">
                {mode === 'pvp' ? 'P2' : 'COM'}: {p2Bey.bladerName}
              </span>
            </div>
            <div className="text-[11px] text-slate-300 truncate">{p2Bey.name}</div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-gradient-to-l from-rose-500 to-orange-400 ml-auto transition-all duration-75"
                style={{ width: `${hud.p2Spin}%` }}
              />
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-amber-400 ml-auto transition-all duration-75"
                style={{ width: `${hud.p2Special}%` }}
              />
            </div>
          </div>
          <BladerAvatar bey={p2Bey} size="sm" />
        </div>
      </div>

      {screen === 'battle' && (
        <div className="absolute inset-x-3 top-28 flex justify-between gap-3 pointer-events-none">
          {(['p1', 'p2'] as const).map(player => {
            const first = player === 'p1';
            const bey = first ? p1Bey : p2Bey;
            const active = first ? hud.p1SpecialActive : hud.p2SpecialActive;
            const ready = (first ? hud.p1Special : hud.p2Special) >= 100;
            const human = first || mode === 'pvp';
            return (
              <div key={player} className="w-[46%] max-w-72" aria-live="polite">
                {(ready || active) && (
                  <button type="button" disabled={active || !human}
                    onClick={e => { requests.current[player] = true; e.currentTarget.blur(); }}
                    className={`w-full rounded-xl border-2 bg-slate-950/90 px-2 py-2 text-white font-black italic text-sm sm:text-lg ${active ? 'rip-count' : 'pointer-events-auto enabled:cursor-pointer'}`}
                    style={{ borderColor: bey.specialMove.color, boxShadow: `0 0 20px ${bey.specialMove.color}66` }}>
                    <span className="block text-xs tracking-widest text-amber-300">
                      {active ? 'JURUS AKTIF' : human ? first ? 'SIAP · SPACE' : 'SIAP · ENTER' : 'COM SIAP'}
                    </span>
                    {bey.specialMove.name}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Controls Hint */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-none">
        <button
          onClick={resetToMenu}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-xs text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Keluar
        </button>
        <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-300 flex gap-4">
          <span>
            <strong className="text-sky-400">P1:</strong> WASD + Space (Special)
          </span>
          {mode === 'pvp' && (
            <span>
              <strong className="text-rose-400">P2:</strong> Arrow Keys + Enter (Special)
            </span>
          )}
        </div>
      </div>

      <button type="button" aria-label="Senyapkan suara" aria-pressed={silent}
        className="absolute z-30 right-3 bottom-16 rounded-full border border-slate-600 bg-slate-900 p-2.5 text-white cursor-pointer"
        onClick={event => {
          unlockSound();
          setMuted(!silent);
          setSilent(!silent);
          event.currentTarget.blur();
        }}>
        {silent ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>

      {/* Launch Overlay with Ripcord Animation */}
      {screen === 'launch' && (
        <RipcordLauncher
          p1Bey={p1Bey}
          p2Bey={p2Bey}
          onLaunchComplete={handleLaunch}
        />
      )}

      {/* Round Over / Match Over Overlay */}
      {(screen === 'round_over' || screen === 'match_over') && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-20">
          <div className="max-w-md w-full bg-slate-900 border border-amber-500/40 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
              {lastRoundReason}
            </div>
            <h2 className="text-3xl font-black text-white">
              {lastRoundWinner === 'p1'
                ? `${p1Bey.bladerName} Menang!`
                : `${p2Bey.bladerName} Menang!`}
            </h2>
            <div className="flex justify-center">
              <BladerAvatar
                bey={lastRoundWinner === 'p1' ? p1Bey : p2Bey}
                size="lg"
              />
            </div>
            <div className="text-lg font-bold text-slate-300">
              Skor: <span className="text-sky-400">{p1Score}</span> -{' '}
              <span className="text-rose-400">{p2Score}</span>
            </div>
            <button
              onClick={nextRoundOrMatch}
              className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black cursor-pointer"
            >
              {screen === 'match_over'
                ? mode === 'tournament'
                  ? 'LANJUT KE BRACKET'
                  : 'SELESAI'
                : 'RONDE BERIKUTNYA'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
