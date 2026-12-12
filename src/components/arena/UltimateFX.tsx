'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BeybladeData } from '@/data/beyblades';
import { ULTIMATE_SECONDS } from '@/data/ultimates';

const tau = 2 * Math.PI;
const segments = 40;

// A pair of vertices at each sample forms a tapered strip with a luminous head.
function makeStrips(count: number, color: string, accent: string) {
  const geometry = new THREE.BufferGeometry();
  const size = count * (segments + 1) * 2;
  const positions = new THREE.BufferAttribute(new Float32Array(size * 3), 3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const colors = new THREE.BufferAttribute(new Float32Array(size * 3), 3);
  const indices: number[] = [];
  for (let i = 0; i < size; i += 2) {
    const u = (i / 2) % (segments + 1) / segments;
    const tint = new THREE.Color(color).lerp(new THREE.Color(accent), u ** 3);
    colors.setXYZ(i, tint.r, tint.g, tint.b);
    colors.setXYZ(i + 1, tint.r + .46, tint.g + .46, tint.b + .46);
    if (u < 1) indices.push(i, i+1, i+2, i+1, i+3, i+2);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position', positions);
  geometry.setAttribute('color', colors);
  return geometry;
}

export function UltimateFX({ bey }: { bey: BeybladeData }) {
  const root = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const wave = useRef<THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>(null);
  const elapsed = useRef(0);
  const { color, effect } = bey.specialMove;
  const { lobes, accent } = bey.visuals;
  const strands = Math.min(7, lobes + (effect === 'flame' ? 3 : 0));
  const geometry = useMemo(() => makeStrips(strands, color, accent), [strands, color, accent]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, dt) => {
    if (!root.current || !material.current || !wave.current) return;
    elapsed.current += Math.min(dt, .05);
    const t = elapsed.current;
    const fade = Math.max(0, Math.min(1, t * 6, (ULTIMATE_SECONDS - t) * 4));
    const direction = bey.spinDirection === 'Left' ? -1 : 1;
    const phase = direction * t * (3 + bey.stats.speed / 48);
    const points = geometry.getAttribute('position');
    const pulse = (t * 1.6) % 1;
    wave.current.scale.setScalar(.58 + 1.6 * pulse);
    wave.current.material.opacity = fade * (1 - pulse) * .7;
    material.current.opacity = .85 * fade;
    root.current.scale.setScalar(.62 + .38 * fade);

    for (let i = 0; i < strands; i++) {
      const offset = i * tau / strands;
      for (let j = 0; j <= segments; j++) {
        const u = j / segments;
        const a = phase + offset + u * tau * .65;
        let r = .8, h = .3, angle = a, tilt = 0;
        switch (effect) {
          case 'comet':
            r = .68 + 1.18 * (1-u) ** 2;
            h = .28 + (1-u) * (.6 + .32 * Math.sin(phase + offset));
            break;
          case 'drain':
            angle = offset - phase + u * tau;
            r = 1.95 - 1.44 * u;
            h = .58 + .33 * Math.sin(a * 2);
            break;
          case 'cyclone':
            r = .54 + u * .95;
            h = .12 + u * 1.74;
            break;
          case 'shield':
            angle = offset + phase * .4;
            r = Math.cos(u * Math.PI / 2) * 1.12;
            h = .08 + Math.sin(u * Math.PI / 2) * 1.22;
            tilt = Math.PI / 2;
            break;
          case 'orbit':
            r = .83 + .37 * Math.cos(a);
            h = .51 + .42 * Math.sin(a + offset);
            break;
          case 'gravity':
            angle = offset - phase * .6 + u * tau;
            r = 1.72 - u;
            h = .13 + .09 * Math.sin(a * 3);
            tilt = .65;
            break;
          case 'flame':
            angle = offset + phase * .4 + .23 * Math.sin(u * 7 - t * 9);
            r = .71 + u * .22;
            h = .1 + u * (1.12 + .46 * Math.sin(phase * 2 + offset));
            break;
          case 'slash':
            r = .7 + .94 * Math.sin(u * Math.PI);
            angle = offset + phase * 1.3 + u * 1.64;
            h = .59 + (u - .5) * (i % 2 ? 1 : -1);
            break;
        }
        const w = (effect === 'flame' ? .155 : .096) * Math.sin(Math.PI * u);
        const v = (i * (segments + 1) + j) * 2;
        const x = Math.cos(angle), z = Math.sin(angle);
        const dx = w * Math.sin(tilt), dy = w * Math.cos(tilt);
        points.setXYZ(v, r*x - dx*z, h-dy, r*z + dx*x);
        points.setXYZ(v+1, r*x + dx*z, h+dy, r*z - dx*x);
      }
    }
    points.needsUpdate = true;
  });

  return (
    <group ref={root}>
      <mesh geometry={geometry} frustumCulled={false}>
        <meshBasicMaterial ref={material} vertexColors transparent side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={wave} position={[0,.17,0]} rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[.961,1,64]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}
