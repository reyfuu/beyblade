'use client';

import { useState, useSyncExternalStore } from 'react';

const key = (name: string) => 'beyblade:portrait:' + name;

function subscribe(refresh: () => void) {
  window.addEventListener('portraitchange', refresh);
  window.addEventListener('storage', refresh);
  return () => {
    window.removeEventListener('portraitchange', refresh);
    window.removeEventListener('storage', refresh);
  };
}

export function usePortrait(name: string) {
  return useSyncExternalStore(subscribe, () => {
    try {
      return localStorage.getItem(key(name));
    } catch {
      return null;
    }
  }, () => null);
}

export function PortraitPicker({ name }: { name: string }) {
  const custom = usePortrait(name);
  const [error, setError] = useState('');

  async function change(file: File | null) {
    setError('');
    try {
      if (!file) {
        localStorage.removeItem(key(name));
      } else {
        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 160;
        const edge = Math.min(bitmap.width, bitmap.height);
        canvas.getContext('2d')!.drawImage(bitmap, (bitmap.width - edge) / 2, 0, edge, edge, 0, 0, 160, 160);
        bitmap.close();
        localStorage.setItem(key(name), canvas.toDataURL('image/webp', .9));
      }
      window.dispatchEvent(new Event('portraitchange'));
    } catch {
      setError('Gagal menyimpan potret. Cek format gambar dan ruang penyimpanan browser.');
    }
  }

  return (
    <div className="flex flex-wrap gap-x-3 text-xs">
      <label className="cursor-pointer text-sky-300 hover:underline focus-within:ring">
        Ganti potret
        <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp"
          onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void change(file);
          }} />
      </label>
      {custom && <button className="cursor-pointer text-slate-300" onClick={() => change(null)}>Pulihkan</button>}
      {error && <p role="alert" className="text-rose-300">{error}</p>}
    </div>
  );
}
