'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { BeybladeData } from '@/data/beyblades';
import {
  BeyBody,
  createBeyBody,
  getStadiumHeight,
  stepPhysics,
} from '@/engine/physics';
import { sound } from '@/engine/sound';
import { computeAIInput } from '@/engine/ai';
import { UltimateFX } from './UltimateFX';
import { Beyblade3D } from './Beyblade3D';
import { Stadium3D } from './Stadium3D';

export interface BattleHUDState {
  p1Spin: number;
  p2Spin: number;
  p1Special: number;
  p2Special: number;
  p1SpecialActive: boolean;
  p2SpecialActive: boolean;
}

interface BattleSceneProps {
  p1Bey: BeybladeData;
  p2Bey: BeybladeData;
  p1Power: number;
  p2Power: number;
  isPvP: boolean;
  aiDifficulty: 'Easy' | 'Normal' | 'Hard';
  requests: React.RefObject<{ p1: boolean; p2: boolean }>;
  onHUDUpdate: (hud: BattleHUDState) => void;
  onRoundEnd: (winner: 'p1' | 'p2', reason: 'Ring Out' | 'Spin Finish') => void;
}

const BattleScene: React.FC<BattleSceneProps> = ({
  p1Bey,
  p2Bey,
  p1Power,
  p2Power,
  isPvP,
  aiDifficulty,
  requests,
  onHUDUpdate,
  onRoundEnd,
}) => {
  const b1Ref = useRef<BeyBody>(createBeyBody('p1', p1Bey, p1Power));
  const b2Ref = useRef<BeyBody>(createBeyBody('p2', p2Bey, p2Power));
  const spin1 = useRef<THREE.Group>(null);
  const m1Ref = useRef<THREE.Group>(null);
  const spin2 = useRef<THREE.Group>(null);
  const m2Ref = useRef<THREE.Group>(null);
  const sparkRef = useRef<THREE.Mesh>(null);
  const sparkTimer = useRef(0);
  const endedRef = useRef(false);
  const hudTick = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const [p1SpecialActive, setP1SpecialActive] = useState(false);
  const [p2SpecialActive, setP2SpecialActive] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (e.target instanceof HTMLButtonElement) return;
        e.preventDefault();
        if (!e.repeat) requests.current[e.code === 'Space' ? 'p1' : 'p2'] = true;
        return;
      }
      keysRef.current[e.code] = true;
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      sound.stop();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [requests]);

  useFrame((_, delta) => {
    if (endedRef.current) return;

    const k = keysRef.current;
    const input1 = {
      ax: (k['KeyD'] ? 1 : 0) - (k['KeyA'] ? 1 : 0),
      az: (k['KeyS'] ? 1 : 0) - (k['KeyW'] ? 1 : 0),
      dash: requests.current.p1,
    };

    const input2 = isPvP
      ? {
          ax: (k['ArrowRight'] ? 1 : 0) - (k['ArrowLeft'] ? 1 : 0),
          az: (k['ArrowDown'] ? 1 : 0) - (k['ArrowUp'] ? 1 : 0),
          dash: requests.current.p2,
        }
      : computeAIInput(b2Ref.current, b1Ref.current, aiDifficulty);

    requests.current.p1 = requests.current.p2 = false;
    const wasActive1 = b1Ref.current.specialActiveTimer > 0;
    const wasActive2 = b2Ref.current.specialActiveTimer > 0;
    const { collision, winner, reason } = stepPhysics(
      b1Ref.current,
      b2Ref.current,
      input1,
      input2,
      delta
    );

    // Update 3D transforms
    const b1 = b1Ref.current;
    const b2 = b2Ref.current;

    if (m1Ref.current) {
      m1Ref.current.position.set(b1.x, getStadiumHeight(b1.x, b1.z), b1.z);
      spin1.current?.rotation.set(b1.tiltX, b1.rotationAngle, b1.tiltZ);
    }
    if (m2Ref.current) {
      m2Ref.current.position.set(b2.x, getStadiumHeight(b2.x, b2.z), b2.z);
      spin2.current?.rotation.set(b2.tiltX, b2.rotationAngle, b2.tiltZ);
    }

    if (!wasActive1 && b1.specialActiveTimer > 0) sound.special(b1);
    if (!wasActive2 && b2.specialActiveTimer > 0) sound.special(b2);
    if (collision) sound.hit(collision.intensity, collision.x, b1.specialActiveTimer > 0 || b2.specialActiveTimer > 0);
    if (collision && sparkRef.current) {
      sparkRef.current.position.set(
        collision.x,
        getStadiumHeight(collision.x, collision.z) + 0.35,
        collision.z
      );
      sparkTimer.current = 0.14;
    }

    if (sparkRef.current) {
      if (sparkTimer.current > 0) {
        sparkTimer.current -= delta;
        sparkRef.current.visible = true;
        const s = 1 + (0.14 - sparkTimer.current) * 8;
        sparkRef.current.scale.set(s, s, s);
      } else {
        sparkRef.current.visible = false;
      }
    }

    hudTick.current += delta;
    if (hudTick.current > 0.05) {
      hudTick.current = 0;
      sound.spin(b1);
      sound.spin(b2);
      const s1 = b1.specialActiveTimer > 0;
      const s2 = b2.specialActiveTimer > 0;
      setP1SpecialActive((prev) => (prev !== s1 ? s1 : prev));
      setP2SpecialActive((prev) => (prev !== s2 ? s2 : prev));
      onHUDUpdate({
        p1Spin: b1.spin,
        p2Spin: b2.spin,
        p1Special: b1.specialGauge,
        p2Special: b2.specialGauge,
        p1SpecialActive: s1,
        p2SpecialActive: s2,
      });
    }

    if (winner && reason) {
      endedRef.current = true;
      sound.stop();
      sound.finish(reason, winner === 'p1' ? b2.x : b1.x);
      onRoundEnd(winner, reason);
    }
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[6, 10, 6]} intensity={1.4} castShadow />
      <pointLight position={[-5, 6, -5]} intensity={0.8} color="#38bdf8" />
      <pointLight position={[5, 6, 5]} intensity={0.8} color="#f59e0b" />

      <Stadium3D />

      <group ref={m1Ref}>
        <group ref={spin1}><Beyblade3D bey={p1Bey} /></group>
        {p1SpecialActive && <UltimateFX bey={p1Bey} />}
      </group>
      <group ref={m2Ref}>
        <group ref={spin2}><Beyblade3D bey={p2Bey} /></group>
        {p2SpecialActive && <UltimateFX bey={p2Bey} />}
      </group>

      {/* Collision Spark */}
      <mesh ref={sparkRef} visible={false}>
        <octahedronGeometry args={[0.35, 0]} />
        <meshBasicMaterial color="#fde047" wireframe />
      </mesh>

      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={13}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
};

export const BattleCanvas: React.FC<BattleSceneProps> = (props) => {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 7.5, 7.5], fov: 45 }} shadows>
        <color attach="background" args={['#050811']} />
        <BattleScene {...props} />
      </Canvas>
    </div>
  );
};
