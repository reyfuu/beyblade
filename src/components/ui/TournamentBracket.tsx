'use client';

import React from 'react';
import { Trophy, Play, ArrowLeft } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { BladerAvatar } from './BladerAvatar';

const ROUND_NAMES = ['Round of 16', 'Quarterfinals', 'Semifinals', 'Grand Final'];

export const TournamentBracket: React.FC = () => {
  const {
    tournamentRounds,
    currentRoundIdx,
    p1Bey,
    startNextTournamentMatch,
    resetToMenu,
    screen,
    champion,
  } = useGameStore();

  if (screen === 'champion' && champion) {
    const isPlayerChamp = champion.id === p1Bey.id;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-950/40 via-[#070b14] to-[#04060c] text-center">
        <div className="max-w-md w-full bg-slate-900/90 border border-amber-500/40 rounded-3xl p-8 space-y-6 shadow-2xl">
          <div className="w-20 h-20 mx-auto rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center">
            <Trophy className="w-10 h-10 text-amber-400" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
              {isPlayerChamp ? 'SELAMAT! KAMU JUARA!' : 'TURNAMEN SELESAI'}
            </div>
            <h1 className="text-3xl font-black text-white mt-1">
              {champion.bladerName}
            </h1>
            <p className="text-sm text-slate-400">{champion.name}</p>
          </div>
          <div className="flex justify-center">
            <BladerAvatar bey={champion} size="lg" />
          </div>
          <button
            onClick={resetToMenu}
            className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black cursor-pointer"
          >
            KEMBALI KE MENU UTAMA
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-6 max-w-7xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={resetToMenu}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-300 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Keluar Turnamen
        </button>
        <div className="text-center">
          <h1 className="text-2xl font-black text-amber-400 flex items-center gap-2 justify-center">
            <Trophy className="w-6 h-6" />
            16-BEY TOURNAMENT BRACKET
          </h1>
          <p className="text-xs text-slate-400">
            Babak Saat Ini: {ROUND_NAMES[currentRoundIdx]}
          </p>
        </div>
        <button
          onClick={startNextTournamentMatch}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black shadow-lg cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          MAIN MATCH BERIKUTNYA
        </button>
      </div>

      {/* Bracket Columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 overflow-x-auto pb-4">
        {tournamentRounds.map((round, rIdx) => (
          <div key={rIdx} className="flex flex-col gap-3">
            <div
              className={`text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg text-center ${
                rIdx === currentRoundIdx
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-900 text-slate-400'
              }`}
            >
              {ROUND_NAMES[rIdx]}
            </div>
            <div className="flex flex-col justify-around flex-1 gap-3">
              {round.map((match) => (
                <div
                  key={match.id}
                  className={`p-2.5 rounded-xl border text-xs space-y-1.5 ${
                    match.isPlayerMatch
                      ? 'bg-blue-950/50 border-blue-500/60'
                      : 'bg-slate-900/70 border-slate-800'
                  }`}
                >
                  {[match.p1, match.p2].map((participant, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-2 p-1.5 rounded-lg ${
                        participant && match.winner?.id === participant.id
                          ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                          : 'bg-slate-950/60 text-slate-300'
                      }`}
                    >
                      {participant ? (
                        <>
                          <BladerAvatar bey={participant} size="sm" className="!w-7 !h-7 !rounded-md" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-semibold">
                              {participant.name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {participant.bladerName}
                              {participant.id === p1Bey.id && ' (YOU)'}
                            </div>
                          </div>
                        </>
                      ) : (
                        <span className="text-slate-600 italic py-1 px-2">TBD</span>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
