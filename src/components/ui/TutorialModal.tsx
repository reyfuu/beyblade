'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { X, Play, Pause, HelpCircle, Gamepad2, Zap, Trophy } from 'lucide-react';
import { BEYBLADES } from '@/data/beyblades';
import { Beyblade3D } from '../arena/Beyblade3D';
import { Stadium3D } from '../arena/Stadium3D';
import { getStadiumHeight } from '@/engine/physics';

interface DemoSceneProps {
  playing: boolean;
  onTimeUpdate: (sec: number) => void;
}

const DemoScene: React.FC<DemoSceneProps> = ({ playing, onTimeUpdate }) => {
  const b1Ref = useRef<THREE.Group>(null);
  const b2Ref = useRef<THREE.Group>(null);
  const sparkRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);
  const [specialOn, setSpecialOn] = useState(false);

  const bey1 = BEYBLADES[1]; // Big Bang Pegasis
  const bey2 = BEYBLADES[3]; // L-Drago Destructor

  useFrame((_, delta) => {
    if (!playing) return;
    timeRef.current = (timeRef.current + delta) % 9;
    const t = timeRef.current;
    onTimeUpdate(t);

    const isSpecial = t > 5.0 && t < 8.0;
    if (isSpecial !== specialOn) setSpecialOn(isSpecial);

    // Scripted 9-second demo loop: Orbit -> Clash -> Special Knockback
    let x1 = 0, z1 = 0, x2 = 0, z2 = 0;
    if (t < 3.0) {
      const ang = t * 2.5;
      x1 = Math.cos(ang) * 2.2;
      z1 = Math.sin(ang) * 2.2;
      x2 = Math.cos(ang + Math.PI) * 2.2;
      z2 = Math.sin(ang + Math.PI) * 2.2;
    } else if (t < 5.0) {
      const prog = Math.abs(Math.sin((t - 3.0) * Math.PI * 1.5));
      x1 = -0.55 - prog * 1.1;
      z1 = 0.1;
      x2 = 0.55 + prog * 1.1;
      z2 = -0.1;
    } else {
      const push = (t - 5.0) / 4.0;
      x1 = -0.4 + Math.sin(t * 10) * 0.25;
      z1 = Math.cos(t * 10) * 0.25;
      x2 = 0.6 + push * 4.4;
      z2 = -push * 1.5;
    }

    if (b1Ref.current) {
      b1Ref.current.position.set(x1, getStadiumHeight(x1, z1), z1);
      b1Ref.current.rotation.y += delta * 28;
    }
    if (b2Ref.current) {
      b2Ref.current.position.set(x2, getStadiumHeight(x2, z2), z2);
      b2Ref.current.rotation.y -= delta * 28;
    }
    if (sparkRef.current) {
      const clash = (t > 2.9 && t < 3.2) || (t > 4.2 && t < 4.5) || (t > 5.0 && t < 5.3);
      sparkRef.current.visible = clash;
      sparkRef.current.position.set((x1 + x2) / 2, 0.45, (z1 + z2) / 2);
      sparkRef.current.rotation.y += delta * 12;
    }
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 8, 5]} intensity={1.4} />
      <Stadium3D />
      <group ref={b1Ref}>
        <Beyblade3D bey={bey1} isSpecialActive={specialOn} />
      </group>
      <group ref={b2Ref}>
        <Beyblade3D bey={bey2} />
      </group>
      <mesh ref={sparkRef} visible={false}>
        <octahedronGeometry args={[0.45, 0]} />
        <meshBasicMaterial color="#fde047" wireframe />
      </mesh>
    </>
  );
};

interface TutorialModalProps {
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ onClose }) => {
  const [playing, setPlaying] = useState(true);
  const [demoTime, setDemoTime] = useState(0);

  const caption =
    demoTime < 3
      ? '1. Launch & Orbit: Tarik Ripcord untuk putaran awal maksimal.'
      : demoTime < 5
      ? '2. Clash & Sparks: Arahkan Beyblade (WASD) untuk menabrak lawan!'
      : '3. Special Move & Ring-Out: Tekan Space saat gauge penuh untuk menjatuhkan lawan!';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-black text-white">
              Tutorial Singkat & Demo Battle
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Demo Video Player */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-[#050811]">
            <div className="h-64 w-full">
              <Canvas camera={{ position: [0, 6.2, 6.5], fov: 45 }}>
                <color attach="background" args={['#050811']} />
                <DemoScene playing={playing} onTimeUpdate={setDemoTime} />
              </Canvas>
            </div>

            {/* Video Overlay Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent p-3 flex items-center gap-3">
              <button
                onClick={() => setPlaying(!playing)}
                className="p-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer"
              >
                {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              </button>
              <div className="flex-1 space-y-1">
                <div className="text-xs font-bold text-amber-300">{caption}</div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-400 transition-all duration-75"
                    style={{ width: `${(demoTime / 9) * 100}%` }}
                  />
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                0:0{Math.floor(demoTime)} / 0:09
              </span>
            </div>
          </div>

          {/* 3-Step Quick Guide */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="font-bold text-sky-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                1. Tarik Ripcord
              </div>
              <p className="text-slate-400">
                Geser pegangan Ripcord ke kanan (atau klik tombol <strong>Tarik & Let It Rip!</strong>) untuk meluncurkan Beyblade.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                <Gamepad2 className="w-4 h-4" />
                2. Kontrol & Jurus Pamungkas
              </div>
              <p className="text-slate-400">
                <strong>P1:</strong> <code className="text-white">WASD</code> gerak + <code className="text-white">Space</code> Special.<br />
                <strong>P2:</strong> <code className="text-white">Arrow Keys</code> + <code className="text-white">Enter</code>.<br />Bar kuning terisi seiring waktu dan saat benturan. Saat penuh, tekan tombol jurus atau ketuk namanya. Efek berlangsung 3 detik.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="font-bold text-amber-400 flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                3. Menang (Best of 3)
              </div>
              <p className="text-slate-400">
                Dorong lawan keluar arena (<strong>Ring-Out</strong>) atau buat putarannya habis duluan (<strong>Spin Finish</strong>).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
