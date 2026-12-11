// Decorative moving doodles of famous monuments for the itinerary editor.
// Two side strips run the full height of the page. Tiles of different monuments repeat
// as you scroll, joined by dotted routes with planes flying along them.
// Purely visual (aria-hidden), hidden on narrow screens.

import type { ReactNode } from "react";

const PLANE =
  "M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z";

const TILES = 8; // 8 tiles per side, enough for very long itineraries

const CSS = `
@keyframes mon-float { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-8px) rotate(1.5deg); } }
@keyframes mon-pulse { 0%,100% { transform: scale(1); opacity: .95; } 50% { transform: scale(1.18); opacity: 1; } }
@keyframes mon-twinkle { 0%,100% { transform: scale(.4); opacity: .2; } 50% { transform: scale(1.2); opacity: 1; } }
@keyframes mon-flicker { 0%,100% { transform: scale(1,1); opacity: .95; } 35% { transform: scale(.85,1.25); opacity: 1; } 70% { transform: scale(1.1,.9); opacity: .8; } }
@keyframes mon-spin { to { transform: rotate(360deg); } }
@keyframes mon-drift { 0%,100% { transform: translateX(-10px); } 50% { transform: translateX(12px); } }
@keyframes mon-dash { to { stroke-dashoffset: -24; } }
.mon-float, .mon-pulse, .mon-twinkle, .mon-flicker, .mon-drift { transform-box: fill-box; transform-origin: center; }
.mon-float { animation: mon-float 6s ease-in-out infinite; }
.mon-pulse { animation: mon-pulse 4s ease-in-out infinite; }
.mon-twinkle { animation: mon-twinkle 2.6s ease-in-out infinite; }
.mon-flicker { animation: mon-flicker 1.4s ease-in-out infinite; }
.mon-drift { animation: mon-drift 9s ease-in-out infinite; }
.mon-dash { animation: mon-dash 2.4s linear infinite; }
.mon-hand { transform-box: fill-box; transform-origin: 50% 100%; }
.mon-minute { animation: mon-spin 8s linear infinite; }
.mon-hour { animation: mon-spin 96s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .mon-float, .mon-pulse, .mon-twinkle, .mon-flicker, .mon-drift, .mon-dash, .mon-minute, .mon-hour { animation: none; }
  .mon-plane { display: none; }
}
`;

// Dotted routes (one per tile). They start and end at x=100 so tiles join up.
const LEFT_D =
  "M100 0 C 30 70, 30 120, 100 170 C 175 230, 175 440, 100 500 C 30 560, 30 770, 100 830 C 150 880, 150 940, 100 1000";
const RIGHT_D =
  "M100 0 C 170 100, 170 190, 100 250 C 30 310, 30 520, 100 580 C 170 640, 170 840, 100 900 C 60 940, 60 970, 100 1000";

/* ---------- building blocks ---------- */

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 1000" className="block h-auto w-full" fill="none">
      {children}
    </svg>
  );
}

function Mon({
  x,
  y,
  tone,
  delay = 0,
  children,
}: {
  x: number;
  y: number;
  tone: string;
  delay?: number;
  children: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.3)`}>
      <ellipse cy="50" rx="34" ry="4" className="fill-brand-coffee" opacity="0.12" />
      <g className={`mon-float ${tone}`} style={{ animationDelay: `-${delay}s` }}>
        {children}
      </g>
    </g>
  );
}

function Star({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" className="mon-twinkle fill-brand-tan" />
    </g>
  );
}

function Cloud({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="mon-drift text-brand-steel" style={{ animationDelay: `-${delay}s` }} opacity="0.18">
        <circle cx="-8" cy="0" r="7" fill="currentColor" />
        <circle cx="3" cy="-5" r="9" fill="currentColor" />
        <circle cx="13" cy="0" r="7" fill="currentColor" />
        <rect x="-15" y="0" width="35" height="7" rx="3.5" fill="currentColor" />
      </g>
    </g>
  );
}

function Route({ id, d, tone, dur, delay }: { id: string; d: string; tone: string; dur: number; delay: number }) {
  return (
    <>
      <path
        id={id}
        d={d}
        className={`mon-dash ${tone}`}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeDasharray="2 10"
        strokeLinecap="round"
        opacity="0.85"
      />
      <g className={`mon-plane ${tone}`}>
        <g transform="scale(0.5) rotate(90)">
          <path d={PLANE} fill="currentColor" fillOpacity="0.9" />
        </g>
        <animateMotion dur={`${dur}s`} begin={`-${delay}s`} repeatCount="indefinite" rotate="auto">
          <mpath href={`#${id}`} />
        </animateMotion>
      </g>
    </>
  );
}

/* ---------- monuments (drawn around 0,0; fill uses currentColor) ---------- */

function Pyramids() {
  return (
    <>
      <circle cx="44" cy="-46" r="9" className="mon-pulse fill-brand-tan" />
      <path d="M-48 28 L-2 -32 L44 28 Z" fill="currentColor" fillOpacity="0.9" />
      <path d="M-2 -32 L44 28 L14 28 Z" className="fill-brand-navy" fillOpacity="0.22" />
      <path d="M18 28 L42 -2 L66 28 Z" fill="currentColor" fillOpacity="0.7" />
      <path d="M42 -2 L66 28 L52 28 Z" className="fill-brand-navy" fillOpacity="0.2" />
      <path d="M-72 28 L-54 6 L-36 28 Z" fill="currentColor" fillOpacity="0.55" />
      <path d="M-30 14 H-12 M-24 4 H-8 M-18 -6 H-3" className="stroke-background" strokeWidth="1.2" opacity="0.5" />
      <path d="M-80 32 Q-40 22 0 32 T80 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function Eiffel() {
  return (
    <>
      <path d="M0 -54 L5 -22 L10 4 L25 44 L15 44 L9 24 L-9 24 L-15 44 L-25 44 L-10 4 L-5 -22 Z" fill="currentColor" fillOpacity="0.9" />
      <path d="M-8 24 Q0 8 8 24 Z" className="fill-background" />
      <path d="M-6.5 -22 H6.5 M-10 4 H10 M-6 -22 L10 4 M6 -22 L-10 4" className="stroke-background" strokeWidth="1.4" opacity="0.7" />
      <path d="M0 -54 V-66" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <Star x={26} y={-44} />
      <Star x={-28} y={-18} />
    </>
  );
}

function BigBen() {
  return (
    <>
      <rect x="-20" y="40" width="40" height="7" rx="2" fill="currentColor" />
      <rect x="-14" y="-24" width="28" height="66" fill="currentColor" fillOpacity="0.9" />
      <rect x="-14" y="-24" width="9" height="66" className="fill-brand-navy" fillOpacity="0.15" />
      <path d="M-16 -24 H16 L12 -32 H-12 Z" fill="currentColor" />
      <path d="M-12 -32 L0 -58 L12 -32 Z" fill="currentColor" />
      <path d="M0 -58 V-68" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cy="-8" r="11" className="fill-background" />
      <circle cy="-8" r="11" stroke="currentColor" strokeWidth="1.5" />
      <path d="M0 -17 v2 M0 1 v-2 M-9 -8 h2 M9 -8 h-2" stroke="currentColor" strokeWidth="1" />
      <g transform="translate(0 -8)">
        <path d="M0 0 V-8" className="mon-hand mon-minute stroke-brand-maroon" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M0 0 V-5" className="mon-hand mon-hour stroke-brand-navy" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <path d="M-7 14 V32 M0 14 V32 M7 14 V32" className="stroke-background" strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}

function Colosseum() {
  const row = (y: number, from: number, to: number) => {
    const out: ReactNode[] = [];
    for (let x = from; x <= to; x += 10) {
      out.push(
        <path key={`${y}-${x}`} d={`M${x - 3.5} ${y + 8} v-5 a3.5 3.5 0 0 1 7 0 v5 Z`} className="fill-background" opacity="0.85" />,
      );
    }
    return out;
  };
  return (
    <>
      <path d="M-48 44 V-6 Q-48 -22 -32 -24 H34 Q50 -22 50 -2 V44 Z" fill="currentColor" fillOpacity="0.9" />
      <path d="M26 -26 L54 -26 L54 8 Z" className="fill-background" />
      <path d="M-48 44 H50" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {row(26, -38, 40)}
      {row(6, -38, 40)}
      {row(-14, -38, 20)}
    </>
  );
}

function TajMahal() {
  return (
    <>
      <rect x="-26" y="6" width="52" height="36" fill="currentColor" fillOpacity="0.9" />
      <path d="M-18 8 Q-18 -22 0 -34 Q18 -22 18 8 Z" fill="currentColor" />
      <path d="M0 -34 V-48 M-3.5 -43 H3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M-30 8 Q-30 -4 -22 -6 Q-14 -4 -14 8 Z" fill="currentColor" />
      <path d="M14 8 Q14 -4 22 -6 Q30 -4 30 8 Z" fill="currentColor" />
      <path d="M-6 42 V22 Q0 12 6 22 V42 Z" className="fill-background" />
      <path d="M-20 38 V26 Q-16 20 -12 26 V38 Z M12 38 V26 Q16 20 20 26 V38 Z" className="fill-background" opacity="0.8" />
      <rect x="-46" y="-12" width="6" height="54" fill="currentColor" fillOpacity="0.85" />
      <path d="M-47 -12 L-43 -22 L-39 -12 Z" fill="currentColor" />
      <rect x="40" y="-12" width="6" height="54" fill="currentColor" fillOpacity="0.85" />
      <path d="M39 -12 L43 -22 L47 -12 Z" fill="currentColor" />
      <path d="M-46 46 H46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function Pisa() {
  return (
    <>
      <g transform="rotate(7 0 46)">
        <rect x="-12" y="-44" width="24" height="88" rx="3" fill="currentColor" fillOpacity="0.9" />
        <rect x="-12" y="-44" width="8" height="88" rx="3" className="fill-brand-navy" fillOpacity="0.15" />
        <path d="M-12 -30 H12 M-12 -16 H12 M-12 -2 H12 M-12 12 H12 M-12 26 H12" className="stroke-background" strokeWidth="2.5" />
        <rect x="-8" y="-54" width="16" height="12" rx="3" fill="currentColor" />
        <path d="M-3 -54 V-60 H3 V-54" stroke="currentColor" strokeWidth="2" />
      </g>
      <path d="M-40 46 H40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}

function Liberty() {
  return (
    <>
      <rect x="-17" y="26" width="34" height="18" rx="2" fill="currentColor" fillOpacity="0.8" />
      <path d="M-10 26 L-7 -12 L7 -12 L10 26 Z" fill="currentColor" fillOpacity="0.95" />
      <path d="M0 -12 L7 -12 L10 26 L0 26 Z" className="fill-brand-navy" fillOpacity="0.2" />
      <circle cy="-19" r="6" fill="currentColor" />
      <path d="M-6 -23 L-11 -29 M-2.5 -25 L-4 -33 M2.5 -25 L4 -33 M6 -23 L11 -29" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M5 -10 L16 -26 V-38" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-14" y="-6" width="8" height="12" rx="1.5" className="fill-brand-coffee" />
      <path d="M16 -40 C 10 -48, 22 -48, 16 -58 C 28 -50, 24 -42, 16 -40 Z" className="mon-flicker fill-brand-tan" />
    </>
  );
}

function Burj() {
  return (
    <>
      <path
        d="M0 -66 L2 -42 L5 -42 L6 -22 L10 -22 L11 -2 L16 -2 L19 46 L-19 46 L-16 -2 L-11 -2 L-10 -22 L-6 -22 L-5 -42 L-2 -42 Z"
        fill="currentColor"
        fillOpacity="0.9"
      />
      <path d="M0 -66 L2 -42 L5 -42 L6 -22 L10 -22 L11 -2 L16 -2 L19 46 L0 46 Z" className="fill-brand-navy" fillOpacity="0.2" />
      <path d="M-9 -12 H9 M-13 14 H13 M-16 34 H16" className="stroke-background" strokeWidth="1.2" opacity="0.5" />
      <circle cx="0" cy="-72" r="3" className="mon-twinkle fill-brand-tan" />
    </>
  );
}

function Tokyo() {
  return (
    <>
      <path d="M0 -58 L4 -22 L9 -22 L11 -2 L20 46 L-20 46 L-11 -2 L-9 -22 L-4 -22 Z" fill="currentColor" fillOpacity="0.9" />
      <path d="M0 -58 L4 -22 L9 -22 L11 -2 L20 46 L0 46 Z" className="fill-brand-navy" fillOpacity="0.2" />
      <path d="M-10 -2 H10 M-14 20 H14 M-9 -22 H9" className="stroke-background" strokeWidth="2" />
      <path d="M-10 -2 L8 20 M10 -2 L-8 20 M-14 20 L16 46 M14 20 L-16 46" className="stroke-background" strokeWidth="1" opacity="0.6" />
      <path d="M0 -58 V-70" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="0" cy="-72" r="3" className="mon-flicker fill-brand-tan" />
    </>
  );
}

function Opera() {
  return (
    <>
      <path d="M-46 42 C-46 0, -30 -24, -8 -34 C-10 -10, -10 20, -8 42 Z" fill="currentColor" fillOpacity="0.95" />
      <path d="M-8 42 C-8 8, 6 -14, 26 -22 C24 0, 24 22, 26 42 Z" fill="currentColor" fillOpacity="0.8" />
      <path d="M28 42 C28 18, 38 2, 50 -4 C49 14, 49 28, 50 42 Z" fill="currentColor" fillOpacity="0.65" />
      <path d="M-46 42 C-46 0, -30 -24, -8 -34 L-8 -20 C-30 -10, -40 14, -42 42 Z" className="fill-background" opacity="0.25" />
      <rect x="-52" y="42" width="106" height="6" rx="2" fill="currentColor" />
      <path d="M-52 54 Q-40 50 -26 54 T0 54 T26 54 T54 54" stroke="currentColor" strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
    </>
  );
}

function Christ() {
  return (
    <>
      <path d="M-44 48 L-8 6 H8 L44 48 Z" fill="currentColor" fillOpacity="0.55" />
      <path d="M0 6 L44 48 H0 Z" className="fill-brand-navy" fillOpacity="0.2" />
      <rect x="-8" y="-4" width="16" height="11" fill="currentColor" fillOpacity="0.9" />
      <path d="M-5 -4 L-3.5 -36 H3.5 L5 -4 Z" fill="currentColor" />
      <circle cy="-42" r="4.5" fill="currentColor" />
      <path d="M-32 -32 H32" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M-34 -30 L-30 -22 M34 -30 L30 -22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function Kingdom() {
  return (
    <>
      <path d="M-15 46 V-48 Q0 -64 15 -48 V46 Z" fill="currentColor" fillOpacity="0.9" />
      <path d="M0 -58 Q15 -54 15 -48 V46 H0 Z" className="fill-brand-navy" fillOpacity="0.2" />
      <path d="M-9 -50 Q0 -12 9 -50 Z" className="fill-background" />
      <path d="M-8 -30 H8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-9 -6 H9 M-9 8 H9 M-9 22 H9 M-9 36 H9" className="stroke-background" strokeWidth="1.2" opacity="0.5" />
      <circle cx="0" cy="-62" r="2.5" className="mon-twinkle fill-brand-tan" />
    </>
  );
}

/* ---------- tiles (200 x 1000 each) ---------- */

function LeftA({ i }: { i: number }) {
  return (
    <Svg>
      <Route id={`mon-l${i}`} d={LEFT_D} tone="text-brand-tan" dur={20} delay={(i * 7) % 20} />
      <Cloud x={40} y={90} />
      <Cloud x={160} y={340} delay={4} />
      <Cloud x={35} y={650} delay={2} />
      <Mon x={100} y={170} tone="text-brand-coffee"><Pyramids /></Mon>
      <Mon x={100} y={500} tone="text-brand-navy" delay={2}><Eiffel /></Mon>
      <Mon x={100} y={830} tone="text-brand-coffee" delay={4}><BigBen /></Mon>
    </Svg>
  );
}

function LeftB({ i }: { i: number }) {
  return (
    <Svg>
      <Route id={`mon-l${i}`} d={LEFT_D} tone="text-brand-tan" dur={22} delay={(i * 5) % 22} />
      <Cloud x={160} y={90} delay={3} />
      <Cloud x={35} y={340} />
      <Cloud x={165} y={650} delay={5} />
      <Mon x={100} y={170} tone="text-brand-maroon"><Colosseum /></Mon>
      <Mon x={100} y={500} tone="text-brand-steel" delay={2}><TajMahal /></Mon>
      <Mon x={100} y={830} tone="text-brand-coffee" delay={4}><Pisa /></Mon>
    </Svg>
  );
}

function RightA({ i }: { i: number }) {
  return (
    <Svg>
      <Route id={`mon-r${i}`} d={RIGHT_D} tone="text-brand-steel" dur={21} delay={(i * 6) % 21} />
      <Cloud x={160} y={110} delay={1} />
      <Cloud x={35} y={420} delay={4} />
      <Cloud x={160} y={740} />
      <Mon x={100} y={250} tone="text-brand-steel"><Liberty /></Mon>
      <Mon x={100} y={580} tone="text-brand-maroon" delay={3}><Burj /></Mon>
      <Mon x={100} y={900} tone="text-brand-maroon" delay={5}><Tokyo /></Mon>
    </Svg>
  );
}

function RightB({ i }: { i: number }) {
  return (
    <Svg>
      <Route id={`mon-r${i}`} d={RIGHT_D} tone="text-brand-steel" dur={19} delay={(i * 4) % 19} />
      <Cloud x={40} y={110} delay={2} />
      <Cloud x={165} y={420} />
      <Cloud x={35} y={740} delay={3} />
      <Mon x={100} y={250} tone="text-brand-navy"><Opera /></Mon>
      <Mon x={100} y={580} tone="text-brand-coffee" delay={3}><Christ /></Mon>
      <Mon x={100} y={900} tone="text-brand-navy" delay={5}><Kingdom /></Mon>
    </Svg>
  );
}

/* ---------- strips ---------- */

function Strip({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left";
  const tiles = Array.from({ length: TILES }, (_, i) => i);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-0 top-0 hidden overflow-hidden xl:block ${isLeft ? "right-full" : "left-full"}`}
      style={{
        width: "min(calc((100vw - 56rem) / 2 - 1.5rem), 420px)",
        ...(isLeft ? { marginRight: "1rem" } : { marginLeft: "1rem" }),
      }}
    >
      {tiles.map((i) => (
        <div key={i}>
          {isLeft ? (i % 2 === 0 ? <LeftA i={i} /> : <LeftB i={i} />) : i % 2 === 0 ? <RightB i={i} /> : <RightA i={i} />}
        </div>
      ))}
    </div>
  );
}

// Render this INSIDE a `relative` wrapper that is the 56rem (max-w-4xl) editor column.
export function MonumentDoodles() {
  return (
    <>
      <style>{CSS}</style>
      <Strip side="left" />
      <Strip side="right" />
    </>
  );
}