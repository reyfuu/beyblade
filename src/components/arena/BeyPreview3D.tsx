'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BeybladeData } from '@/data/beyblades';
import { ULTIMATE_SECONDS } from '@/data/ultimates';
import { crests, motifOf } from '@/data/crests';
import { Beyblade3D } from './Beyblade3D';

const RotatingBey: React.FC<{ bey: BeybladeData; active: boolean }> = ({ bey, active }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current) {
      const dir = bey.spinDirection === 'Left' ? -1 : 1;
      ref.current.rotation.y += dir * delta * (active ? 2 : .38);
      const scale = THREE.MathUtils.damp(ref.current.scale.x, active ? .31 : 1, 13, delta);
      ref.current.scale.setScalar(scale);
    }
  });
  return (
    <group ref={ref} position={[0, -0.14, 0.02]} rotation={[0.63, 0, 0]}>
      <Beyblade3D bey={bey} scale={1.45} isSpecialActive={active} />
    </group>
  );
};

export const BeyPreview3D: React.FC<{ bey: BeybladeData }> = ({ bey }) => {
  const [previewId, setPreviewId] = useState<string | null>(null);
  const active = previewId === bey.id;
  useEffect(() => { setPreviewId(null); }, [bey.id]);
  useEffect(() => {
    if (!previewId) return;
    const timer = window.setTimeout(() => setPreviewId(null), ULTIMATE_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [previewId]);
  return (
    <div className="relative w-full aspect-square max-h-80 rounded-xl overflow-hidden bg-slate-950/80 border border-slate-800">
      <Canvas dpr={[1.5, 2]} camera={{ position: [0, 1.4, 2.5], fov: 40 }}>
        <ambientLight intensity={1.35} />
        <directionalLight position={[3, 5, 3]} intensity={2.2} />
        <pointLight position={[-3, 2, -2]} intensity={0.7} color={bey.specialMove.color} />
        <RotatingBey key={bey.id} bey={bey} active={active} />
      </Canvas>
      <svg viewBox="0 0 100 100" role="img" aria-label={`Emblem ${motifOf(bey.name)}`}
        className="absolute left-2 top-2 w-11 h-11 rounded-full bg-slate-950 border-2 p-1 pointer-events-none"
        style={{ borderColor: bey.visuals.secondaryColor }}>
        <path d={crests[motifOf(bey.name)]} fill={bey.visuals.accent} fillRule="evenodd" />
      </svg>
      <button type="button" onClick={() => setPreviewId(active ? null : bey.id)} aria-pressed={active}
        className="absolute right-2 bottom-2 rounded-lg px-3 py-2 text-xs font-bold bg-slate-950/90 border border-amber-300/50 text-amber-300 cursor-pointer">
        {active ? 'Hentikan' : '▶ Lihat jurus'}
      </button>
    </div>
  );
};
