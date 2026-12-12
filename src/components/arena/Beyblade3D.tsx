'use client';

import { UltimateFX } from './UltimateFX';
import { wheelShapes } from './wheelShapes';
import { wheelFinish, crestTexture } from './wheelFinish';
import React, { useEffect, useMemo } from 'react';
import { BeybladeData } from '@/data/beyblades';

interface Beyblade3DProps {
  bey: BeybladeData;
  isSpecialActive?: boolean;
  scale?: number;
}

export const Beyblade3D: React.FC<Beyblade3DProps> = ({
  bey,
  isSpecialActive = false,
  scale = 1,
}) => {
  const { primaryColor, secondaryColor, metalColor, tipType, accent, wheel } = bey.visuals;
  const shapes = useMemo(() => wheelShapes(bey), [bey]);
  const finish = useMemo(() => wheelFinish(bey), [bey]);
  const crest = useMemo(() => crestTexture(bey), [bey]);
  useEffect(() => () => {
    finish.dispose();
    crest.dispose();
  }, [finish, crest]);
  const layers = useMemo(() => [
    { shape: shapes.rim, y: .265, depth: .09, bevel: .012, color: metalColor },
    { shape: shapes.trim, y: .365, depth: .005, bevel: .002, color: secondaryColor },
    { shape: shapes.ring, y: .369, depth: .058, bevel: .009, color: primaryColor },
    { shape: shapes.stripe, y: .436, depth: .006, bevel: .003, color: secondaryColor },
    { shape: shapes.inset, y: .436, depth: .005, bevel: .002, color: accent },
    { shape: shapes.vents, y: .446, depth: .003, bevel: .002, color: '#182038' },
    { shape: shapes.etching, y: .445, depth: .004, bevel: .002, color: '#e5f6ff' },
    { shape: shapes.ridge, y: .437, depth: .009, bevel: .003, color: accent },
    { shape: shapes.collar, y: .439, depth: .018, bevel: .004, color: '#acbace' },
  ].map(layer => ({
    ...layer,
    options: { depth: layer.depth, bevelSize: layer.bevel, bevelThickness: layer.bevel, bevelSegments: 2 },
  })), [shapes, metalColor, primaryColor, secondaryColor, accent]);

  return (
    <group scale={[scale, scale, scale]}>
      {isSpecialActive && <UltimateFX bey={bey} />}

      {/* Performance Tip (Bottom) */}
      <group position={[0, 0.08, 0]}>
        <mesh>
          {tipType === 'flat' ? (
            <cylinderGeometry args={[0.15, 0.13, 0.14, 20]} />
          ) : tipType === 'ball' ? (
            <sphereGeometry args={[0.13, 20, 20]} />
          ) : tipType === 'semi-flat' ? (
            <cylinderGeometry args={[0.14, 0.08, 0.15, 20]} />
          ) : (
            <coneGeometry args={[0.13, 0.18, 20]} />
          )}
          <meshStandardMaterial
            color={secondaryColor}
            roughness={0.3}
            metalness={0.45}
          />
        </mesh>
        {/* Tip Collar Ring */}
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.14, 0.025, 8, 20]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Spin Track with Side Fins */}
      <group position={[0, 0.19, 0]}>
        <mesh>
          <cylinderGeometry args={[0.21, 0.16, 0.11, 16]} />
          <meshStandardMaterial color={primaryColor} roughness={0.3} metalness={0.4} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.21, 0, Math.sin(ang) * 0.21]}
            rotation={[0, -ang, 0]}
          >
            <boxGeometry args={[0.1, 0.08, 0.03]} />
            <meshStandardMaterial color={secondaryColor} roughness={0.25} metalness={0.5} />
          </mesh>
        ))}
      </group>

      <mesh position={[0, .301, 0]}>
        <cylinderGeometry args={[wheel === 'disc' ? .545 : .43, .39, .11, 64]} />
        <meshStandardMaterial color={metalColor} metalness={.38} roughness={.32} />
      </mesh>
      <mesh position={[0, .385, 0]}>
        <cylinderGeometry args={[.295, .37, .065, 36]} />
        <meshStandardMaterial color={primaryColor} roughness={.28} />
      </mesh>
      {/* All repeated sectors of each layer share a single draw call. */}
      {layers.map(({shape, y, options, color}) => (
        <mesh key={y} position={[0,y,0]} rotation={[-Math.PI/2,0,0]}>
          <extrudeGeometry args={[shape, options]} />
          <meshStandardMaterial map={finish} color={color} metalness={.26} roughness={.27}
            emissive={color} emissiveIntensity={.055} />
        </mesh>
      ))}
      <mesh position={[0,.424,0]} rotation={[Math.PI/2,0,0]}>
        <torusGeometry args={[.193,.022,8,36]} />
        <meshStandardMaterial color={metalColor} metalness={.4} roughness={.24} />
      </mesh>
      <mesh position={[0,.455,0]}>
        <cylinderGeometry args={[.166,.18,.079,6]} />
        <meshStandardMaterial color={secondaryColor} roughness={.22} />
      </mesh>
      <mesh position={[0,.5,0]}>
        <cylinderGeometry args={[.154,.157,.015,6]} />
        <meshStandardMaterial color="#101833" roughness={.35} />
      </mesh>
      <mesh position={[0, .509, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[.275, .275]} />
        <meshBasicMaterial map={crest} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};
