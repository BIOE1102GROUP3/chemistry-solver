/** Simple ball models (CPK colours: N blue, H white, O red, C dark grey). */
const COLORS: Record<string, [string, string]> = {
  N: ['#5b8dff', '#1c3fae'],
  H: ['#ffffff', '#a9aeb8'],
  O: ['#ff6a5c', '#a5160b'],
  C: ['#6b6b72', '#222226'],
};

type Atom = { el: string; x: number; y: number; r: number };

const MODELS: Record<string, Atom[]> = {
  N2: [
    { el: 'N', x: 34, y: 52, r: 20 },
    { el: 'N', x: 64, y: 50, r: 20 },
  ],
  H2: [
    { el: 'H', x: 40, y: 52, r: 13 },
    { el: 'H', x: 58, y: 50, r: 13 },
  ],
  NH3: [
    { el: 'H', x: 50, y: 24, r: 12 },
    { el: 'H', x: 26, y: 64, r: 12 },
    { el: 'N', x: 50, y: 50, r: 20 },
    { el: 'H', x: 74, y: 64, r: 12 },
  ],
};

export function Molecule({ formula, size = 96, offset = 0 }: { formula: keyof typeof MODELS; size?: number; offset?: number }) {
  const atoms = MODELS[formula];
  const id = `${formula}-${offset}`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        {Object.entries(COLORS).map(([el, [hi, lo]]) => (
          <radialGradient key={el} id={`g-${id}-${el}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="25%" stopColor={hi} />
            <stop offset="100%" stopColor={lo} />
          </radialGradient>
        ))}
      </defs>
      <ellipse cx="50" cy="88" rx="34" ry="5" fill="#000" opacity="0.18" />
      {atoms.map((a, i) => (
        <circle key={i} cx={a.x} cy={a.y} r={a.r} fill={`url(#g-${id}-${a.el})`} stroke="#111" strokeWidth="1.5" />
      ))}
    </svg>
  );
}
