export const presets = {
  blog: { edge: 1600, low: 300_000, high: 500_000 },
  gallery: { edge: 2400, low: 500_000, high: 1_000_000 },
};
export type Preset = keyof typeof presets;
export const hardLimit = 2_000_000;
export const mobilePath = (hash: string) => 'cms/mobile/' + hash + '.jpg';
export const mobileSrc = (hash: string) => '/media/' + hash + '.jpg';

export type Placement = { hash: string; caption: string; cover: boolean };
export type Draft = { id: string; title: string; kind: 'article' | 'gallery'; published: boolean };
export type LibraryItem = {
  hash: string;
  size: number;
  preset: Preset;
  created: number;
  width: number;
  height: number;
  archived?: boolean;
};
export type Library = {
  items: LibraryItem[];
  interrupted: string[];
  used: number;
  capacity: number;
  maxFile: number;
  batch: number;
};

// Remove application segments and comments, including metadata some canvas
// implementations add. Walk across all scans, respecting stuffed FF bytes.
export function cleanJpeg(bytes: Uint8Array) {
  const result = new Uint8Array(bytes.length);
  const invalid = () => new Error('Invalid JPEG. Export a new copy in Photos.');
  if (bytes[0] !== 255 || bytes[1] !== 216) throw invalid();
  result.set(bytes.subarray(0, 2));
  let out = 2;
  let at = 2;
  while (at < bytes.length) {
    const start = at;
    if (bytes[at++] !== 255) throw invalid();
    while (bytes[at] === 255) at++;
    const marker = bytes[at++];
    if (marker === 217) {
      result.set([255, 217], out);
      return result.subarray(0, out + 2);
    }
    const length = bytes[at] * 256 + bytes[at + 1];
    if (!(length >= 2) || at + length > bytes.length) throw invalid();
    at += length;
    if ((marker >= 224 && marker <= 239) || marker === 254) continue;
    if (marker === 218) {
      while (at < bytes.length) {
        if (bytes[at] === 255) {
          const next = bytes[at + 1];
          if (next !== 0 && (next < 208 || next > 215)) break;
          at++;
        }
        at++;
      }
    }
    result.set(bytes.subarray(start, at), out);
    out += at - start;
  }
  throw invalid();
}
