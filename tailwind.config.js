/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: {
    bmw: { blue: '#1C69D4', light: '#0653B6', sky: '#4FA3FF', bg: '#06080C', panel: '#0E131B', line: '#1E2733' },
    ok: '#2DD4A0', warn: '#F5B83D', bad: '#FF4D5E'
  }, fontFamily: { sans: ['Pretendard','Noto Sans KR','Segoe UI','sans-serif'], mono: ['JetBrains Mono','Consolas','monospace'] } } },
  plugins: [],
}
