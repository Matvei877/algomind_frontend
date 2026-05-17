// Stolzl font family — only Medium and Book as requested (no bold, no thin, no heavy).
export const FONTS = {
  book: 'Stolzl-Book',
  medium: 'Stolzl-Medium',
} as const;

export type FontWeightish = string | number | undefined;

export function font(weight?: FontWeightish): string {
  const w = String(weight ?? '400');
  // 500+ → Medium, otherwise Book
  if (w === '500' || w === '600' || w === '700' || w === '800' || w === '900' || w === 'bold' || w === 'medium') {
    return FONTS.medium;
  }
  return FONTS.book;
}
