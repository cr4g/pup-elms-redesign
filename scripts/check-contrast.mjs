// Accessibility check: verifies the maroon/gold palette meets WCAG AA (4.5:1 for text).
// Run: node scripts/check-contrast.mjs   (exits 1 on failure, so CI blocks the deploy)
const lum = (hex) => {
  const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const pairs = [
  ['Body text on page',        '#1f1f1f', '#faf8f5'],
  ['Muted text on white',      '#595959', '#ffffff'],
  ['Muted text on gold-soft',  '#595959', '#fff4d1'],
  ['Maroon heading on page',   '#800000', '#faf8f5'],
  ['White on maroon header',   '#ffffff', '#800000'],
  ['Maroon-dark on gold pill', '#5c0000', '#ffc72c'],
  ['Graded badge',             '#1b6e3a', '#e4f4ea'],
  ['Waiting badge',            '#7a4b00', '#fff1cf'],
  ['Missing badge',            '#a30000', '#fde8e8'],
  ['Not-submitted badge',      '#333333', '#eeeeee'],
];
let failed = 0;
for (const [name, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= 4.5;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  ${name}`);
}
if (failed) { console.error(`\n${failed} pair(s) below WCAG AA 4.5:1`); process.exit(1); }
console.log('\nAll color pairs meet WCAG AA.');
