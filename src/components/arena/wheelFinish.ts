import { CanvasTexture, SRGBColorSpace } from 'three';
import { crests, motifOf } from '@/data/crests';
import type { BeybladeData } from '@/data/beyblades';

// ExtrudeGeometry uses local XY coordinates for its cap UVs.
export function wheelFinish({ visuals, spinDirection }: BeybladeData) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(512, 512);
  ctx.scale(850, spinDirection === 'Left' ? 850 : -850);
  const tau = Math.PI * 2;
  const light = ctx.createConicGradient(.3, 0, 0);
  for (let i = 0; i <= 6; i++) {
    light.addColorStop(i / 6, '#9da9c1');
    if (i < 6) {
      light.addColorStop((i + .19) / 6, '#ffffff');
      light.addColorStop((i + .41) / 6, '#d8e6fa');
      light.addColorStop((i + .73) / 6, '#f8fcff');
    }
  }
  ctx.fillStyle = light;
  ctx.fillRect(-1, -1, 2, 2);

  function arc(r: number, start: number, end: number, width: number, color: string) {
    ctx.beginPath();
    ctx.arc(0, 0, r, start, end);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  const shadow = 'rgba(6,12,35,.65)';
  const shine = 'rgba(255,255,255,.84)';
  for (const r of [.218,.241,.323,.453,.465]) {
    arc(r, 0, tau, .007, shadow);
    arc(r + .005, 0, tau, .003, shine);
  }
  const step = tau / visuals.lobes;
  for (let i = 0; i < visuals.lobes; i++) {
    ctx.save();
    ctx.rotate(step * i);
    const disc = visuals.wheel === 'disc';
    const count = disc ? 5 : 3;
    for (let j = 0; j < count; j++) {
      const t = (disc ? j / count : .36 + j * .065) * step;
      arc(.49, t, t + .018, j === 0 ? .047 : .023, shadow);
      arc(.49, t + .018, t + .026, .023, shine);
    }
    arc(.432, step * .18, step * .65, .013, shadow);
    arc(.438, step * .18, step * .65, .004, shine);
    ctx.rotate(step * .215);
    ctx.translate(.495, 0);
    ctx.fillStyle = '#303948';
    ctx.beginPath();
    ctx.arc(0, 0, .021, 0, tau);
    ctx.fill();
    arc(.016, 0, tau, .006, '#c1cada');
    arc(.016, .6, 3, .005, '#ffffff');
    ctx.fillStyle = '#8190a7';
    ctx.fillRect(-.009,-.002,.018,.004);
    ctx.restore();
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.repeat.setScalar(850 / 1024);
  map.offset.set(.5,.5);
  return map;
}

export function crestTexture(bey: BeybladeData) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext('2d')!;
  pen.scale(2.56, 2.56);
  const ink = pen.createLinearGradient(0, 12, 0, 86);
  ink.addColorStop(0, '#ffffff');
  ink.addColorStop(.53, bey.visuals.accent);
  ink.addColorStop(1, '#ffffff');
  pen.fillStyle = ink;
  pen.fill(new Path2D(crests[motifOf(bey.name)]), 'evenodd');
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}
