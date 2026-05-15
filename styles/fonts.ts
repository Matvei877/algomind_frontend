// Stolzl font family — maps fontWeight values to the bundled font file.
// Use `font('700')` instead of `fontWeight: '700'` when you need a custom weight.
export const FONTS = {
  thin: 'Stolzl-Thin',
  light: 'Stolzl-Light',
  book: 'Stolzl-Book',
  regular: 'Stolzl-Regular',
  medium: 'Stolzl-Medium',
  bold: 'Stolzl-Bold',
} as const;

export type FontWeightish = string | number | undefined;

export function font(weight?: FontWeightish): string {
  const w = String(weight ?? '400');
  if (w === '100' || w === 'thin') return FONTS.thin;
  if (w === '200' || w === '300' || w === 'light') return FONTS.light;
  if (w === '400' || w === 'normal') return FONTS.book;
  if (w === '500' || w === 'medium') return FONTS.medium;
  if (w === '600') return FONTS.medium;
  if (w === '700' || w === 'bold') return FONTS.bold;
  if (w === '800' || w === '900') return FONTS.bold;
  return FONTS.book;
}
