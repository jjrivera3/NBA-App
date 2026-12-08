const luminance = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return [n >> 16, (n >> 8) & 255, n & 255]
    .map((c) => c / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
};

/**
 * The color, darkened just enough for white text on it to be easy to read
 * (5.5:1, so 80%-white secondary text still passes). Dark colors come back unchanged.
 */
export const forWhiteText = (hex: string, target = 5.5) => {
  if (!/^#?[0-9a-f]{6}/i.test(hex)) return hex;
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  const rgb = [n >> 16, (n >> 8) & 255, n & 255];
  for (let k = 1; k > 0.2; k -= 0.02) {
    const out = `#${rgb.map((c) => Math.round(c * k).toString(16).padStart(2, "0")).join("")}`;
    if (1.05 / (luminance(out) + 0.05) >= target) return out;
  }
  return "#333333";
};
