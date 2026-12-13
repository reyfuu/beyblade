'use client';

import React, { useState } from 'react';
import { Trophy, Users, Cpu, Sparkles, PlayCircle } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { TutorialModal } from './TutorialModal';

export const MainMenu: React.FC = () => {
  const { setMode, setScreen, aiDifficulty, setAiDifficulty } = useGameStore();
  const [showTutorial, setShowTutorial] = useState(false);

  const startMode = (mode: 'tournament' | 'pvp' | 'pvc') => {
    setMode(mode);
    setScreen('select');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/60 via-[#070b14] to-[#04060c]">
      <div className="max-w-4xl w-full text-center space-y-8">
        <div className="space-y-3">
          <div className="flex justify-center mb-2">
            <img
              src="/logo.png"
              alt="Logo Beyblade 3D Battle Arena"
              width={88}
              height={88}
              className="w-20 h-20 md:w-22 md:h-22 rounded-2xl border border-sky-400/40 shadow-xl shadow-blue-500/20"
            />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-xs font-semibold tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            Metal Fight Beyblade · Metal Saga
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight bg-gradient-to-r from-sky-400 via-blue-500 to-amber-400 bg-clip-text text-transparent drop-shadow">
            BEYBLADE 3D
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">
            Pilih Beyblade legendaris dari Metal Fusion hingga Shogun Steel, hadapi lawan di Stadium 3D, dan menangkan Turnamen 16 Bey!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 16-Bey Tournament */}
          <button
            onClick={() => startMode('tournament')}
            className="group relative flex flex-col items-center p-7 rounded-2xl bg-slate-900/80 border border-amber-500/30 hover:border-amber-400 hover:bg-slate-900 transition-all duration-200 text-left shadow-xl hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Trophy className="w-7 h-7 text-amber-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">16-Bey Tournament</h2>
            <p className="text-xs text-slate-400 text-center">
              Sistem gugur 16 peserta (R16 → QF → SF → Final). Rebut gelar Blader Juara!
            </p>
          </button>

          {/* Player vs Player */}
          <button
            onClick={() => startMode('pvp')}
            className="group relative flex flex-col items-center p-7 rounded-2xl bg-slate-900/80 border border-sky-500/30 hover:border-sky-400 hover:bg-slate-900 transition-all duration-200 text-left shadow-xl hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Users className="w-7 h-7 text-sky-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Player vs Player</h2>
            <p className="text-xs text-slate-400 text-center">
              Duel 2 pemain di 1 layar! P1 (WASD + Space) vs P2 (Arrow Keys + Enter).
            </p>
          </button>

          {/* Player vs COM */}
          <button
            onClick={() => startMode('pvc')}
            className="group relative flex flex-col items-center p-7 rounded-2xl bg-slate-900/80 border border-emerald-500/30 hover:border-emerald-400 hover:bg-slate-900 transition-all duration-200 text-left shadow-xl hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Cpu className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Player vs COM</h2>
            <p className="text-xs text-slate-400 text-center">
              Latihan cepat melawan AI sesuai tipe Beyblade (Attack, Defense, Stamina, Balance).
            </p>
          </button>
        </div>

        {/* AI Difficulty & Tutorial Button */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              COM Difficulty:
            </span>
            {(['Easy', 'Normal', 'Hard'] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => setAiDifficulty(diff)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  aiDifficulty === diff
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowTutorial(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-300 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" />
            Tutorial & Demo Video
          </button>
        </div>
      </div>

      {showTutorial && <TutorialModal onClose={() => setShowTutorial(false)} />}
    </div>
  );
};
