import type { CbeLevel } from '@/types/analytics';

export const CBE_LEVELS: Record<CbeLevel, {
  label: string;
  short: string;
  hex: string;
  badge: string;
  bar: string;
}> = {
  EE: {
    label: 'Exceeding Expectation',
    short: 'Exceeding',
    hex: '#10b981',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    bar: 'bg-emerald-500',
  },
  ME: {
    label: 'Meeting Expectation',
    short: 'Meeting',
    hex: '#3b82f6',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    bar: 'bg-blue-500',
  },
  AE: {
    label: 'Approaching Expectation',
    short: 'Approaching',
    hex: '#f59e0b',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    bar: 'bg-amber-500',
  },
  BE: {
    label: 'Below Expectation',
    short: 'Below',
    hex: '#ef4444',
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
    bar: 'bg-rose-500',
  },
};

export const levelOf = (pct: number): CbeLevel =>
  pct >= 80 ? 'EE' : pct >= 60 ? 'ME' : pct >= 40 ? 'AE' : 'BE';