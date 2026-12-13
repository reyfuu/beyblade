'use client';

import { usePortrait } from './PortraitPicker';
import { useState } from 'react';
import type { BeybladeData } from '@/data/beyblades';

const portraits: Record<string, string> = {
  'Gingka Hagane': 'gingka',
  Ryuga: 'ryuga',
  'Masamune Kadoya': 'masamune',
  'Kyoya Tategami': 'kyoya',
  Faust: 'faust',
  'Zeo Abyss': 'zeo',
  'Damian Hart': 'damian',
};

const localFiles: Record<string, string> = JSON.parse(process.env.BLADER_PORTRAITS || '{}');

interface BladerAvatarProps {
  bey: BeybladeData;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BladerAvatar({ bey, size = 'md', className = '' }: BladerAvatarProps) {
  const [failed, setFailed] = useState<string[]>([]);
  const saved = usePortrait(bey.bladerName);
  const slug = bey.bladerName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const filename = localFiles[slug] || localFiles[portraits[bey.bladerName]];
  const beyImage = `/images/beys/${bey.id}.webp`;
  const source = [saved, filename && `/images/bladers/${filename}`, beyImage]
    .find(url => url && !failed.includes(url));
  const dims = size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-24 h-24' : 'w-16 h-16';

  return (
    <div className={`rounded-xl overflow-hidden border-2 shrink-0 shadow-lg bg-slate-950 ${dims} ${className}`}
      style={{ borderColor: bey.visuals.primaryColor }} title={bey.bladerName}>
      {source ? <img key={source}
        src={source}
        alt={source === beyImage ? `${bey.name} milik ${bey.bladerName}` : bey.bladerName}
        onError={() => setFailed(previous => [...previous, source])}
        className={source === beyImage ? 'w-full h-full object-contain' : 'w-full h-full object-cover object-top'} /> : (
          <span role="img" aria-label={bey.bladerName} className="grid h-full place-items-center text-sm font-bold text-white"
            style={{ background: `linear-gradient(145deg, ${bey.visuals.primaryColor}66, #090e22)` }}>
            {bey.bladerName.split(' ').map(word => word[0]).join('')}
          </span>
        )}
    </div>
  );
}
