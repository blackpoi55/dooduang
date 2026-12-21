const r2 = (n: number) => Math.round(n * 100) / 100;

/** Draws the Moon as seen from the northern tropics: waxing lit on the right. angle 0 = new, 180 = full. */
export default function MoonPhase({ angle, size = 96 }: { angle: number; size?: number }) {
  const r = 40,
    c = 50;
  const k = Math.cos((angle * Math.PI) / 180);
  const waxing = angle < 180;
  const rx = r2(Math.abs(k) * r);
  const limbSweep = waxing ? 1 : 0;
  const termSweep = waxing ? (k > 0 ? 0 : 1) : k > 0 ? 1 : 0;
  const d = `M${c} ${c - r} A${r} ${r} 0 0 ${limbSweep} ${c} ${c + r} A${rx} ${r} 0 0 ${termSweep} ${c} ${c - r}Z`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id="moonlit" cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset=".7" stopColor="#f3dfae" />
          <stop offset="1" stopColor="#c9a965" />
        </radialGradient>
        <filter id="moonglow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <circle cx={c} cy={c} r={r} fill="#1b1530" stroke="#f3dfae33" />
      <path d={d} fill="#f7dc8f" opacity=".45" filter="url(#moonglow)" />
      <path d={d} fill="url(#moonlit)" />
      <g fill="#a88a4a" opacity=".22">
        <circle cx="38" cy="38" r="6" />
        <circle cx="60" cy="56" r="8" />
        <circle cx="44" cy="66" r="4" />
        <circle cx="64" cy="32" r="3.5" />
      </g>
    </svg>
  );
}
