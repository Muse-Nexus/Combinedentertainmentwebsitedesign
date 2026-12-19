import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { UMBRELLA_SECTIONS } from './UmbrellaNav';

// Prototype menu treatments that put the services on the umbrella itself.
// Shown only when the page URL carries ?nav=panels | angled | tags.
export type NavVariant = 'panels' | 'angled' | 'tags';

export function readNavVariant(search: string): NavVariant | null {
  const v = new URLSearchParams(search).get('nav');
  return v === 'panels' || v === 'angled' || v === 'tags' ? v : null;
}

const W = 2417;
const H = 1278;
const S = 1.2085; // measured on a 2000px-wide crop of the rim
const Y0 = 380;
const p = (x: number, y: number): [number, number] => [x * S, y * S + Y0];

// The seven visible underside panels, left to right: top-left, top-right, bottom-right, bottom-left.
const PANELS: [number, number][][] = [
  [p(150, 62), p(400, 55), p(340, 118), p(100, 125)],
  [p(400, 55), p(660, 50), p(612, 128), p(340, 118)],
  [p(660, 50), p(900, 52), p(884, 135), p(612, 128)],
  [p(900, 52), p(1150, 50), p(1160, 135), p(884, 135)],
  [p(1150, 50), p(1370, 52), p(1410, 128), p(1160, 135)],
  [p(1370, 52), p(1615, 55), p(1658, 118), p(1410, 128)],
  [p(1615, 55), p(1860, 65), p(1895, 100), p(1658, 118)],
];

const SHORT: string[][] = [
  ['Balloons &', 'Face Painting'],
  ['Game Show', 'NITE'],
  ['Stilt', 'Walkers'],
  ['LED', 'Performers'],
  ['Magic'],
  ['Casino', 'NITE'],
  ['Balloon', 'Decor'],
];

const deg = (r: number) => (r * 180) / Math.PI;

function panelGeometry(q: [number, number][]) {
  const [tl, tr, br, bl] = q;
  const cx = (tl[0] + tr[0] + br[0] + bl[0]) / 4;
  const cy = (tl[1] + tr[1] + br[1] + bl[1]) / 4;
  const bottomAngle = deg(Math.atan2(br[1] - bl[1], br[0] - bl[0]));
  const leanL = Math.atan2(bl[0] - tl[0], bl[1] - tl[1]);
  const leanR = Math.atan2(br[0] - tr[0], br[1] - tr[1]);
  const skew = deg((leanL + leanR) / 2);
  const width = (Math.hypot(tr[0] - tl[0], tr[1] - tl[1]) + Math.hypot(br[0] - bl[0], br[1] - bl[1])) / 2;
  return { cx, cy, bottomAngle, skew, width };
}

function Label({ lines, size, anchorY = 0 }: { lines: string[]; size: number; anchorY?: number }) {
  const lh = size * 1.05;
  const start = anchorY - ((lines.length - 1) * lh) / 2;
  return (
    <text
      textAnchor="middle"
      dominantBaseline="middle"
      fontFamily="Poppins, sans-serif"
      fontWeight={600}
      fontSize={size}
      fill="#fff"
      style={{ paintOrder: 'stroke', letterSpacing: '0.01em' }}
      stroke="rgba(15,23,42,0.55)"
      strokeWidth={size * 0.14}
      strokeLinejoin="round"
    >
      {lines.map((line, i) => (
        <tspan key={line} x={0} y={start + i * lh}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

export function UmbrellaNavVariant({
  variant,
  displayWidth,
  mobile,
}: {
  variant: NavVariant;
  displayWidth: string;
  mobile: boolean;
}) {
  const navigate = useNavigate();
  const [hover, setHover] = useState<number | null>(null);
  const go = (route: string) => navigate(route);
  const extraH = variant === 'tags' ? (mobile ? 760 : 520) : 0;
  const fontSize = mobile ? 54 : 40;

  return (
    <div style={{ width: displayWidth, maxWidth: '100%' }}>
      <svg viewBox={`0 0 ${W} ${H + extraH}`} className="block h-auto w-full select-none" xmlns="http://www.w3.org/2000/svg">
        <title>Raining Entertainment services</title>
        <image href="/media/umbrella-photo.webp" x="0" y="0" width={W} height={H} aria-hidden="true" style={{ pointerEvents: 'none' }} />
        <g role="navigation" aria-label="Entertainment services">
          {UMBRELLA_SECTIONS.map((section, i) => {
            const q = PANELS[i];
            const g = panelGeometry(q);
            const active = hover === i;
            const common = {
              role: 'link',
              tabIndex: 0,
              'aria-label': section.label,
              onClick: () => go(section.route),
              onKeyDown: (e: KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') go(section.route);
              },
              onMouseEnter: () => setHover(i),
              onMouseLeave: () => setHover(null),
              onFocus: () => setHover(i),
              onBlur: () => setHover(null),
              style: { cursor: 'pointer', outline: 'none' } as CSSProperties,
            };

            if (variant === 'tags') {
              // tags hang on a cord from the bottom middle of each underside panel
              const bx = (q[2][0] + q[3][0]) / 2;
              const by = (q[2][1] + q[3][1]) / 2;
              const stagger = mobile ? [0, 330, 0, 330, 0, 330, 0][i] : [0, 150, 40, 190, 40, 150, 0][i];
              const len = (mobile ? 150 : 120) + stagger;
              const tw = mobile ? 440 : 300;
              const th = mobile ? 230 : 150;
              const ty = by + len;
              return (
                <g key={section.id} {...common}>
                  <line x1={bx} y1={by} x2={bx} y2={ty} stroke="rgba(255,255,255,0.85)" strokeWidth={mobile ? 5 : 4} />
                  <circle cx={bx} cy={by} r={mobile ? 9 : 7} fill="#e5e7eb" />
                  <g transform={`translate(${bx} ${ty}) rotate(${active ? 0 : [-4, 3, -2, 2, -3, 3, 4][i]})`} style={{ transition: 'transform 300ms' }}>
                    <rect x={-tw / 2} y={0} width={tw} height={th} rx={th / 2} fill={active ? '#0f172a' : 'rgba(15,23,42,0.86)'} stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
                    <g transform={`translate(0 ${th / 2})`}>
                      <Label lines={SHORT[i]} size={mobile ? 62 : 42} />
                    </g>
                  </g>
                </g>
              );
            }

            const points = q.map(([x, y]) => `${x},${y}`).join(' ');
            const transform =
              variant === 'angled'
                ? `translate(${g.cx} ${g.cy}) rotate(${g.bottomAngle}) skewX(${g.skew})`
                : `translate(${g.cx} ${g.cy})`;
            return (
              <g key={section.id} {...common}>
                <polygon
                  points={points}
                  fill={active ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.001)'}
                  stroke={active ? 'rgba(255,255,255,0.7)' : 'none'}
                  strokeWidth={3}
                />
                <g transform={transform} style={{ pointerEvents: 'none' }}>
                  <Label lines={SHORT[i]} size={Math.min(fontSize, g.width / 6.2)} />
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
