'use client';

import { useState, useSyncExternalStore } from 'react';

import { BEYBLADES } from '@/data/beyblades';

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

async function savePortrait(name: string, file: File) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  try {
    const edge = Math.min(bitmap.width, bitmap.height);
    canvas.getContext('2d')!.drawImage(bitmap, (bitmap.width - edge) / 2, 0, edge, edge, 0, 0, 160, 160);
  } finally {
    bitmap.close();
  }
  localStorage.setItem(key(name), canvas.toDataURL('image/webp', .9));
}

const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(BEYBLADES.map(({ bladerName }) => [normalize(bladerName), bladerName]));
const aliases = {
  aleksei: 'Aleksey', enzogarcia: 'Enso Garcia', genkikura: 'Kikura Gen',
  akirametalsaga: 'Akira', bladerdjmetalsaga: 'Blader DJ', kingmetalseries: 'King',
  klausgeorge: 'Klaus', zidaneaiden: 'Zidane', selengarciaselengracie: 'Selen Garcia',
  gingka: 'Gingka Hagane', kyoya: 'Kyoya Tategami', masamune: 'Masamune Kadoya',
  damian: 'Damian Hart', zeo: 'Zeo Abyss',
};
for (const [alias, name] of Object.entries(aliases)) byName.set(alias, name);

export function PortraitImport() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  async function importFiles(files: File[]) {
    setBusy(true);
    setResult('');
    const saved = new Set<string>();
    const skipped: string[] = [];
    for (const file of files) {
      const name = byName.get(normalize(file.name.replace(/\.(png|jpe?g|webp)$/i, '')));
      if (!name || saved.has(name)) {
        skipped.push(file.name);
        continue;
      }
      try {
        await savePortrait(name, file);
        saved.add(name);
      } catch {
        skipped.push(file.name);
      }
    }
    window.dispatchEvent(new Event('portraitchange'));
    setResult(saved.size + ' potret tersimpan.' + (skipped.length
      ? ' Dilewati (' + skipped.length + ') ' + skipped.join(', ') + '. Cek nama, duplikat, format, atau ruang browser.'
      : ''));
    setBusy(false);
  }

  return (
    <details className="text-xs text-slate-300">
      <summary className="cursor-pointer text-sky-300">Impor banyak potret</summary>
      <p className="my-2">Pilih JPG, PNG atau WebP sesuai nama Blader, misalnya kenta-yumiya.jpg. Potret yang cocok akan diganti di browser ini saja.</p>
      <input type="file" multiple disabled={busy} accept="image/png,image/jpeg,image/webp"
        aria-label="Pilih potret Blader" className="max-w-full file:cursor-pointer file:rounded-lg file:bg-blue-600 file:px-3 file:py-2 file:text-white file:mr-2"
        onChange={event => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          if (files.length) void importFiles(files);
        }} />
      <p role="status" className="mt-1 break-all">{busy ? 'Menyimpan potret…' : result}</p>
    </details>
  );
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
        await savePortrait(name, file);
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
