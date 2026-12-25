import fs from "node:fs/promises";
import path from "node:path";

export type SeedQuestion = {
  i: string;
  c: string;
  d: "E" | "M" | "H";
  q: string;
  o: string[];
  a: number;
  e: string;
  t: "P" | "Y";
  p?: string;
};

export async function readSeedBank(category: string, subject: string): Promise<SeedQuestion[]> {
  const file = path.join(process.cwd(), "data", category, `${subject}.json`);
  const raw = await fs.readFile(file, "utf8");
  return JSON.parse(raw) as SeedQuestion[];
}

export function hashSeed(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(items: T[], random: () => number) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
