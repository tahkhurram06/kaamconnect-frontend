// Shared Recharts styling for both themes — Recharts renders its grid lines
// and tooltip cursor as raw SVG attributes, which can't read CSS custom
// properties, so the dark-mode equivalents of our --color-line/-surface/-ink
// tokens are mirrored here as plain values instead.
export const chartTheme = (dark) => ({
  grid: dark ? '#24352D' : '#E8E4D8',
  cursor: dark ? 'rgba(255,255,255,.06)' : '#E4F0EC',
  tooltip: {
    contentStyle: {
      background: dark ? '#13211C' : '#FFFFFF',
      border: `1px solid ${dark ? '#24352D' : '#E8E4D8'}`,
      borderRadius: 12,
      boxShadow: '0 10px 28px rgba(0,0,0,.18)',
      fontSize: 13,
    },
    labelStyle: { color: dark ? '#93A39B' : '#55625D', fontWeight: 700, marginBottom: 4 },
    itemStyle: { color: dark ? '#EAF2EE' : '#14201C', fontWeight: 600 },
  },
});
