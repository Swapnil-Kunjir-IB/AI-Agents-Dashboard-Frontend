import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/** Teach tailwind-merge our type scale (src/theme/index.css) so text-caption isn't mistaken for a colour. */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['page-title', 'section-title', 'card-title', 'kpi', 'figure', 'lede', 'body', 'small', 'caption', 'overline'] }],
    },
  },
});

/** Merge Tailwind classes; later classes win (shadcn convention). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
