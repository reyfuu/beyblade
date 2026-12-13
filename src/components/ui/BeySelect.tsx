'use client';

import React, { useState } from 'react';
import { ArrowLeft, Swords, Shield, Zap, Scale } from 'lucide-react';
import { BEYBLADES, BeybladeData, BeyType, BeySeries, appearsIn } from '@/data/beyblades';
import { useGameStore } from '@/store/gameStore';
import { PortraitImport, PortraitPicker } from './PortraitPicker';
import { BladerAvatar } from './BladerAvatar';
import { BeyPreview3D } from '../arena/BeyPreview3D';

const TYPE_ICONS: Record<BeyType, React.ReactNode> = {
  Attack: <Swords className="w-3.5 h-3.5 text-rose-400" />,
  Defense: <Shield className="w-3.5 h-3.5 text-emerald-400" />,
  Stamina: <Zap className="w-3.5 h-3.5 text-amber-400" />,
  Balance: <Scale className="w-3.5 h-3.5 text-violet-400" />,
};

export const BeySelect: React.FC = () => {
  const {
    mode,
    p1Bey,
    p2Bey,
    setP1Bey,
    setP2Bey,
    setScreen,
    initTournament,
    resetToMenu,
  } = useGameStore();

  const [filterType, setFilterType] = useState<'All' | BeyType>('All');
  const [selectingFor, setSelectingFor] = useState<'p1' | 'p2'>('p1');

  const [query, setQuery] = useState('');
  const [series, setSeries] = useState<BeySeries | 'All'>('All');
  const search = query.trim().toLowerCase().replace('pegasis', 'pegasus');
  const filtered = BEYBLADES.filter(bey =>
    (filterType === 'All' || bey.type === filterType) &&
    (series === 'All' || appearsIn(bey, series)) &&
    (bey.bladerName + ' ' + bey.name).toLowerCase().replace('pegasis', 'pegasus').includes(search)
  );

  const activeBey = selectingFor === 'p1' ? p1Bey : p2Bey;

  const handleSelectBey = (bey: BeybladeData) => {
    if (selectingFor === 'p1') setP1Bey(bey);
    else setP2Bey(bey);
  };

  const handleConfirm = () => {
    if (mode === 'tournament') {
      initTournament(p1Bey);
    } else if (mode === 'pvp' && selectingFor === 'p1') {
      setSelectingFor('p2');
    } else {
      setScreen('launch');
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-6 max-w-7xl mx-auto flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={resetToMenu}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-sm font-medium text-slate-300 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Menu
        </button>

        <div className="text-center">
          <h1 className="text-xl md:text-2xl font-black tracking-wide text-white">
            {mode === 'tournament'
              ? 'PILIH BEYBLADE UNTUK TURNAMEN 16 BEY'
              : mode === 'pvp'
              ? selectingFor === 'p1'
                ? 'PLAYER 1: PILIH BEYBLADE'
                : 'PLAYER 2: PILIH BEYBLADE'
              : selectingFor === 'p1'
              ? 'PILIH BEYBLADE KAMU'
              : 'PILIH BEYBLADE LAWAN (COM)'}
          </h1>
        </div>

        {mode !== 'tournament' && (
          <div className="flex gap-2">
            <button
              onClick={() => setSelectingFor('p1')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                selectingFor === 'p1'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              P1
            </button>
            <button
              onClick={() => setSelectingFor('p2')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                selectingFor === 'p2'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              {mode === 'pvp' ? 'P2' : 'COM'}
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Left: Beyblade Grid */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <input type="search" aria-label="Cari Blader atau Bey" placeholder="Cari Blader atau Bey"
              className="min-w-36 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2"
              value={query} onChange={e => setQuery(e.target.value)} />
            <select aria-label="Seri" className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2"
              value={series} onChange={e => setSeries(e.target.value as BeySeries | 'All')}>
              <option value="All">Semua seri</option>
              <option value="Fusion">Metal Fusion</option>
              <option value="Baku">Metal Masters · Baku</option>
              <option value="4D">Metal Fury · 4D</option>
              <option value="Zero-G">Shogun Steel · Zero-G</option>
            </select>
            <span aria-live="polite" className="text-slate-300">{filtered.length} Bey</span>
          </div>
          {/* Type Filters */}
          <div className="flex flex-wrap gap-2">
            {(['All', 'Attack', 'Defense', 'Stamina', 'Balance'] as const).map(
              (t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    filterType === t
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {t !== 'All' && TYPE_ICONS[t]}
                  {t}
                </button>
              )
            )}
          </div>

          <PortraitImport />

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto max-h-[65vh] pr-1">
            {!filtered.length && <p className="col-span-full text-slate-300">Tidak ada Bey yang cocok. Coba nama atau filter lain.</p>}
            {filtered.map((bey) => {
              const isSelected = activeBey.id === bey.id;
              return (
                <button
                  key={bey.id} data-bey={bey.id}
                  onClick={() => handleSelectBey(bey)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-950/60 border-blue-400 shadow-lg shadow-blue-500/10'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <BladerAvatar bey={bey} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {series === 'All' ? bey.series : series}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                        {TYPE_ICONS[bey.type]}
                        {bey.type}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-white truncate mt-0.5">
                      {bey.name}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {bey.bladerName}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Bey & Blader Details */}
        <div className="lg:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
          <BeyPreview3D bey={activeBey} />

          <div className="flex items-center gap-3">
            <BladerAvatar bey={activeBey} size="md" />
            <div>
              <div className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                {activeBey.bladerTitle}
              </div>
              <div className="text-lg font-black text-white">
                {activeBey.bladerName}
              </div>
              <PortraitPicker key={activeBey.bladerName} name={activeBey.bladerName} />
              <div className="text-xs text-slate-400">
                {activeBey.name} • {activeBey.spinDirection}-Spin
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-2 text-xs">
            {(
              [
                ['Attack', activeBey.stats.attack, 'bg-rose-500'],
                ['Defense', activeBey.stats.defense, 'bg-emerald-500'],
                ['Stamina', activeBey.stats.stamina, 'bg-amber-500'],
                ['Weight', activeBey.stats.weight, 'bg-slate-400'],
                ['Speed', activeBey.stats.speed, 'bg-sky-500'],
              ] as const
            ).map(([label, val, color]) => (
              <div key={label} className="space-y-1">
                <div className="flex justify-between text-slate-300 font-medium">
                  <span>{label}</span>
                  <span>{val}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${color} rounded-full`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-[11px] font-bold text-amber-400 uppercase">
              Jurus pamungkas · {activeBey.specialMove.name}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeBey.specialMove.description}
            </p>
          </div>

          <button
            onClick={handleConfirm}
            className="mt-auto w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-black tracking-wide shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
          >
            {mode === 'tournament'
              ? 'MULAI TURNAMEN 16 BEY'
              : mode === 'pvp' && selectingFor === 'p1'
              ? 'LANJUT PILIH PLAYER 2'
              : 'LET IT RIP! (MULAI BATTLE)'}
          </button>
        </div>
      </div>
    </div>
  );
};
