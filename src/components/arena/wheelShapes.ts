import { Shape, Vector2 } from 'three';
import type { BeybladeData } from '@/data/beyblades';

// Each pair gives a fraction of one sector and its radius on the wheel.
type Profile = [number, number][];
const rims: Record<BeybladeData['visuals']['wheel'], Profile> = {
  wing: [[0,.39],[.05,.55],[.25,.56],[.53,.54],[.8,.49],[.97,.41],[.76,.43],[.5,.38],[.32,.31]],
  claw: [[0,.4],[.08,.56],[.26,.54],[.21,.48],[.48,.55],[.71,.5],[.96,.41],[.65,.44],[.36,.34]],
  shield: [[0,.38],[.09,.49],[.28,.55],[.72,.55],[.91,.49],[1,.38],[.5,.31]],
  disc: [[0,.36],[0,.54],[.2,.55],[.4,.55],[.6,.55],[.8,.55],[1,.54],[1,.36],[.5,.3]],
};

export function wheelShapes({visuals, spinDirection}: BeybladeData) {
  const { wheel, lobes } = visuals;
  const direction = spinDirection === 'Left' ? -1 : 1;
  function repeat(count: number, profile: Profile) {
    return Array.from({length: count}, (_, i) => new Shape(profile.map(([t, r]) => {
      const angle = direction * (i + t) * Math.PI * 2 / count;
      return new Vector2(r * Math.cos(angle), r * Math.sin(angle));
    })));
  }
  const petals = wheel === 'disc' ? 6 : lobes;
  const vents = [0, 1, 2].flatMap(i => {
    const t = .56 + i * .085;
    return repeat(petals, [[t,.326],[t+.04,.36],[t+.072,.355],[t+.03,.32]]);
  });
  return {
    vents,
    collar: repeat(12, [[.04,.175],[.04,.208],[.25,.222],[.93,.215],[.93,.181]]),
    ridge: repeat(petals, [[.06,.255],[.14,.36],[.34,.43],[.2,.393],[.09,.37]]),
    etching: repeat(petals, [[.15,.252],[.24,.322],[.48,.343],[.28,.312]]),
    rim: repeat(lobes, rims[wheel]),
    trim: repeat(lobes, wheel === 'disc'
      ? [[.45,.45],[.45,.52],[.55,.52],[.55,.45]]
      : [[.1,.49],[.13,.525],[.33,.518],[.56,.49],[.31,.495],[.23,.47]]),
    ring: repeat(petals, wheel === 'claw'
      ? [[0,.22],[.1,.39],[.32,.44],[.29,.38],[.55,.426],[.8,.376],[.98,.28],[.74,.32],[.45,.27],[.25,.19]]
      : wheel === 'shield'
      ? [[0,.25],[.08,.385],[.34,.422],[.64,.422],[.91,.385],[1,.25],[.5,.207]]
      : [[0,.22],[.1,.37],[.34,.435],[.58,.42],[.9,.35],[1,.27],[.72,.32],[.45,.27],[.25,.19]]),
    stripe: repeat(petals, [[.14,.33],[.33,.413],[.54,.405],[.77,.36],[.48,.37],[.41,.34],[.36,.37]]),
    inset: repeat(petals, [[.2,.23],[.27,.305],[.39,.29],[.58,.305],[.36,.26]]),
  };
}
