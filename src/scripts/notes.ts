// The notes Daniel shares from the notas-voz app. They are read when the page
// loads, so a new one shows up on the station without a deploy.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { PIGMENTS } from '../data/pigments';

export type Note = { id: string; title: string; fecha: string };

const isNote = (n: unknown): n is Note => {
  if (typeof n !== 'object' || n === null) return false;
  const { id, title, fecha } = n as Record<string, unknown>;
  return typeof id === 'string' && /^[a-z0-9]{10}$/.test(id) && typeof title === 'string' && typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}/.test(fecha);
};

export async function loadNotes(): Promise<Note[]> {
  const res = await fetch('https://zumodeia.com/notas.json');
  if (!res.ok) throw new Error(`notas.json: ${res.status}`);
  const notes: unknown = await res.json();
  if (!Array.isArray(notes)) throw new Error('notas.json: not a list');
  await document.fonts.load('26px DotGothic16'); // the plates are painted once
  return notes.filter(isNote);
}

const css = (k: keyof typeof PIGMENTS) => `rgb(${PIGMENTS[k].join(',')})`;
const BANDS = ['red', 'blue', 'olive', 'ochre'] as const;

// A sheet of paper with the title written large, the size of the other plates.
export function notePlate({ id, title }: Note): CanvasTexture {
  const W = 160;
  const H = 200;
  const canvas = document.createElement('canvas');
  canvas.width = W * 2;
  canvas.height = H * 2;
  const g = canvas.getContext('2d')!;
  g.scale(2, 2);
  g.fillStyle = css('cream');
  g.fillRect(0, 0, W, H);
  g.fillStyle = css(BANDS[parseInt(id, 36) % BANDS.length]);
  g.fillRect(0, 0, W, 26);

  const wrap = (size: number) => {
    g.font = `bold ${size}px DotGothic16, monospace`;
    const lines: string[] = [];
    for (const word of title.split(/\s+/)) {
      const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && g.measureText(joined).width <= W - 24) lines[lines.length - 1] = joined;
      else lines.push(word);
    }
    return lines;
  };
  const fits = (size: number) => {
    const lines = wrap(size);
    return lines.length * size * 1.2 <= H - 50 && lines.every((l) => g.measureText(l).width <= W - 24);
  };
  const size = [30, 26, 22, 18].find(fits) ?? 14;
  g.fillStyle = css('ink');
  g.textBaseline = 'top';
  wrap(size)
    .slice(0, Math.floor((H - 50) / (size * 1.2)))
    .forEach((line, k) => g.fillText(line, 12, 40 + k * size * 1.2, W - 24));

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
