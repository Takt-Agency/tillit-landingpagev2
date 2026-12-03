/** Scalloped edge of the TilliT stamps: a circle whose radius waves 16 times (viewBox 0 0 100 100). */
export const STAMP_PATH = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    const r = 46.5 + 2.6 * Math.cos(a * 16);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
})();
