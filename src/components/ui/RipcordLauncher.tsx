'use client';

import React, { useEffect, useRef, useState } from 'react';
import { sound, unlockSound } from '@/engine/sound';
import { Zap } from 'lucide-react';
import { BeybladeData } from '@/data/beyblades';
import { BladerAvatar } from './BladerAvatar';

interface RipcordLauncherProps {
  p1Bey: BeybladeData;
  p2Bey: BeybladeData;
  onLaunchComplete: (power: number) => void;
}

export const RipcordLauncher: React.FC<RipcordLauncherProps> = ({
  p1Bey,
  p2Bey,
  onLaunchComplete,
}) => {
  const [pull, setPull] = useState(0);
  const [step, setStep] = useState<number | null>(null);
  const drag = useRef<{ x: number; width: number; pct: number; id: number } | null>(null);
  const locked = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  function launch(percent: number) {
    if (locked.current) return;
    locked.current = true;
    drag.current = null;
    unlockSound();
    setPull(percent);
    setStep(3);
    sound.count(3);
    for (const n of [2, 1, 0]) {
      timers.current.push(window.setTimeout(() => {
        setStep(n);
        if (n) sound.count(n);
        else sound.release(percent);
      }, (3 - n) * 320));
    }
    timers.current.push(window.setTimeout(() => {
      onLaunchComplete(.75 + Math.max(40, percent) * .0045);
    }, 1450));
  }

  const label = step !== null ? step || 'LET IT RIP!' :
    pull >= 35 ? 'LEPASKAN!' : pull ? 'TARIK TERUS' : 'TARIK RIPCORD';
  return (
    <div className="absolute inset-0 overflow-y-auto bg-slate-950/95 backdrop-blur-md flex p-3 z-20">
      <div className="m-auto max-w-xl w-full bg-slate-900 border border-slate-700 rounded-3xl p-4 sm:p-7 text-center space-y-5 shadow-2xl">
        {/* Matchup Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col sm:flex-row items-center gap-2 min-w-0 flex-1 sm:justify-start">
            <BladerAvatar bey={p1Bey} size="sm" />
            <div className="sm:text-left">
              <div className="text-xs font-black text-sky-400">{p1Bey.bladerName}</div>
              <div className="text-[11px] text-slate-400">{p1Bey.name}</div>
            </div>
          </div>
          <span className="text-sm font-black text-amber-400">VS</span>
          <div className="flex flex-col-reverse sm:flex-row items-center gap-2 min-w-0 flex-1 sm:justify-end">
            <div className="sm:text-right">
              <div className="text-xs font-black text-rose-400">{p2Bey.bladerName}</div>
              <div className="text-[11px] text-slate-400">{p2Bey.name}</div>
            </div>
            <BladerAvatar bey={p2Bey} size="sm" />
          </div>
        </div>

        <div>
          <h2 key={step} className={`text-3xl font-black italic tracking-tight ${step !== null ? 'rip-count text-amber-300' : 'text-white'}`}>{label}</h2>
          <p className="mt-1 text-xs text-slate-300">Tarik pegangan merah ke kanan hingga minimal 35%, lalu lepaskan.</p>
        </div>
        <div className={`rip-stage ${step !== null ? "rip-armed" : ""} ${step === 0 ? 'rip-fire' : ''}`}>
          <div className="absolute inset-x-0 top-[49%] h-px bg-sky-400/30" />
          <div className="absolute left-[32%] right-[10%] top-[49%]">
            <div className="rip-rack" style={{ width: `${pull}%` }} />
            <button aria-label="Pegangan ripcord" className="rip-grip" disabled={step !== null}
              style={{ left: `${pull}%` }}
              onPointerDown={e => {
                if (drag.current || locked.current || e.button !== 0) return;
                unlockSound();
                sound.tooth();
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { x: e.clientX, width: e.currentTarget.parentElement!.clientWidth, pct: 0, id: e.pointerId };
              }}
              onPointerMove={e => {
                const d = drag.current;
                if (!d || d.id !== e.pointerId) return;
                const pct = Math.min(100, Math.max(0, (e.clientX - d.x) / d.width * 100));
                if (Math.floor(pct / 6) !== Math.floor(d.pct / 6)) sound.tooth(pct);
                d.pct = pct;
                setPull(pct);
                if (pct >= 98) launch(100);
              }}
              onPointerUp={e => {
                const d = drag.current;
                if (!d || d.id !== e.pointerId) return;
                drag.current = null;
                if (d.pct >= 35) launch(d.pct);
                else setPull(0);
              }}
              onLostPointerCapture={e => {
                if (drag.current?.id === e.pointerId) {
                  drag.current = null;
                  setPull(0);
                }
              }}
              onClick={e => { if (e.detail === 0) launch(95); }}
            />
          </div>
          <div className="rip-case" />
          <div className="rip-spindle">
            <div className="rip-hub" style={{ transform: `rotate(${pull * 11}deg)` }}>
              <img src={`/images/beys/${p1Bey.id}.webp`} alt={p1Bey.name} draggable={false} />
            </div>
          </div>
          <div className="absolute inset-x-4 bottom-3">
            <div className="flex justify-between text-xs font-bold tracking-widest">
              <span className="text-amber-300">POWER {Math.round(pull)}%</span>
              <span className="text-sky-300">MAX →</span>
            </div>
            <div className="relative h-2 mt-2 rounded-full bg-slate-700">
              <div className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-300 to-orange-500" style={{width: `${pull}%`}} />
              <span className="absolute left-[35%] -top-1 h-4 w-px bg-white" />
            </div>
          </div>
        </div>
        <button onClick={() => launch(95)} disabled={step !== null}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 disabled:opacity-70 text-slate-950 font-black tracking-wider cursor-pointer flex items-center justify-center gap-2">
          <Zap className="w-5 h-5 fill-current" />
          {step !== null ? 'BERSIAP...' : 'LET IT RIP!'}
        </button>
      </div>
    </div>
  );
};
