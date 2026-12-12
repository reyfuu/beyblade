'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { STADIUM_RADIUS } from '@/engine/physics';

export const Stadium3D: React.FC = () => {
  const bowlGeometry = useMemo(() => {
    const points: THREE.Vector2[] = [];
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const r = (i / steps) * STADIUM_RADIUS;
      const y = Math.pow(r / STADIUM_RADIUS, 2) * 1.15;
      points.push(new THREE.Vector2(r, y));
    }
    // Outer rim lip
    points.push(new THREE.Vector2(STADIUM_RADIUS + 0.35, 1.35));
    points.push(new THREE.Vector2(STADIUM_RADIUS + 0.5, 1.1));
    points.push(new THREE.Vector2(STADIUM_RADIUS + 0.5, -0.3));
    return new THREE.LatheGeometry(points, 64);
  }, []);

  return (
    <group>
      {/* Main Stadium Bowl */}
      <mesh geometry={bowlGeometry} receiveShadow>
        <meshStandardMaterial
          color="#0f172a"
          roughness={0.35}
          metalness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Center Circle */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.0, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} />
      </mesh>

      {/* Tornado Ridge */}
      <mesh position={[0, 0.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.95, 3.05, 64]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.45} />
      </mesh>

      {/* Outer Ring-Out Boundary */}
      <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[STADIUM_RADIUS + 0.18, 0.14, 16, 64]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
};
