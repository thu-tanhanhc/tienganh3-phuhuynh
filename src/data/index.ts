import curriculumRaw from './curriculum.json';
import type { CurriculumData, ReviewData, UnitData } from '../types/curriculum';

export const curriculum = curriculumRaw as CurriculumData;

export function getUnitById(id: number): UnitData | undefined {
  return curriculum.units.find((u) => u.id === id);
}

export function getReviewById(id: number): ReviewData | undefined {
  return curriculum.reviews.find((r) => r.id === id);
}

export interface ColorPalette {
  badge: string;
  softBg: string;
  border: string;
  gradient: string;
  accentText: string;
}

const PALETTES: Record<string, ColorPalette> = {
  sky: {
    badge: 'bg-sky-100 text-sky-800 border-sky-200',
    softBg: 'bg-sky-50',
    border: 'border-sky-200',
    gradient: 'from-sky-500 to-blue-600',
    accentText: 'text-sky-700',
  },
  indigo: {
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    softBg: 'bg-indigo-50',
    border: 'border-indigo-200',
    gradient: 'from-indigo-500 to-blue-600',
    accentText: 'text-indigo-700',
  },
  violet: {
    badge: 'bg-violet-100 text-violet-800 border-violet-200',
    softBg: 'bg-violet-50',
    border: 'border-violet-200',
    gradient: 'from-violet-500 to-purple-600',
    accentText: 'text-violet-700',
  },
  pink: {
    badge: 'bg-pink-100 text-pink-800 border-pink-200',
    softBg: 'bg-pink-50',
    border: 'border-pink-200',
    gradient: 'from-pink-500 to-rose-500',
    accentText: 'text-pink-700',
  },
  rose: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    softBg: 'bg-rose-50',
    border: 'border-rose-200',
    gradient: 'from-rose-500 to-pink-600',
    accentText: 'text-rose-700',
  },
  amber: {
    badge: 'bg-amber-100 text-amber-900 border-amber-200',
    softBg: 'bg-amber-50',
    border: 'border-amber-200',
    gradient: 'from-amber-500 to-orange-500',
    accentText: 'text-amber-800',
  },
  orange: {
    badge: 'bg-orange-100 text-orange-900 border-orange-200',
    softBg: 'bg-orange-50',
    border: 'border-orange-200',
    gradient: 'from-orange-500 to-amber-500',
    accentText: 'text-orange-700',
  },
  emerald: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    softBg: 'bg-emerald-50',
    border: 'border-emerald-200',
    gradient: 'from-emerald-500 to-teal-600',
    accentText: 'text-emerald-700',
  },
  teal: {
    badge: 'bg-teal-100 text-teal-800 border-teal-200',
    softBg: 'bg-teal-50',
    border: 'border-teal-200',
    gradient: 'from-teal-500 to-cyan-600',
    accentText: 'text-teal-700',
  },
  cyan: {
    badge: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    softBg: 'bg-cyan-50',
    border: 'border-cyan-200',
    gradient: 'from-cyan-500 to-sky-600',
    accentText: 'text-cyan-700',
  },
};

export function getUnitPalette(color: string): ColorPalette {
  return PALETTES[color] ?? PALETTES.sky;
}
