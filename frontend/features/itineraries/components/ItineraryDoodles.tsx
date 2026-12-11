// Decorative travel doodles for the Itineraries page. Different tiles are stacked down both
// side margins so they fill the page however long it is, and the dotted route flows from one
// tile into the next. Purely visual (aria-hidden), hidden on narrow screens.

const PLANE =
  "M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z";

const CSS = `
@keyframes itn-float { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-10px) rotate(3deg); } }
@keyframes itn-sway { 0%,100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
@keyframes itn-fly { 0%,100% { transform: translate(0,0); } 50% { transform: translate(8px,-14px); } }
@keyframes itn-spin { to { transform: rotate(360deg); } }
.itn-float, .itn-sway, .itn-fly, .itn-spin { transform-box: fill-box; transform-origin: center; }
.itn-float { animation: itn-float 6s ease-in-out infinite; }
.itn-sway { animation: itn-sway 5s ease-in-out infinite; }
.itn-fly { animation: itn-fly 7s ease-in-out infinite; }
.itn-spin { animation: itn-spin 40s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .itn-float, .itn-sway, .itn-fly, .itn-spin { animation: none; }
}
`;

const stripStyle = { width: "calc((100% - 64rem) / 2)" } as const;

type P = { x: number; y: number; rot?: number; delay?: string };

function Suitcase({ x, y, delay }: P) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="itn-float text-brand-coffee" style={{ animationDelay: delay }}>
        <path d="M-8 -18 v-6 a4 4 0 0 1 4 -4 h8 a4 4 0 0 1 4 4 v6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <rect x="-26" y="-18" width="52" height="38" rx="7" fill="currentColor" fillOpacity="0.9" />
        <path d="M-10 -18 V20 M10 -18 V20" className="stroke-background" strokeWidth="2" opacity="0.6" />
      </g>
    </g>
  );
}

function Compass({ x, y }: P) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="text-brand-navy">
        <circle r="30" stroke="currentColor" strokeWidth="3" fill="none" opacity="0.9" />
        <path d="M0 -36 V-30 M0 30 V36 M-36 0 H-30 M30 0 H36" stroke="currentColor" strokeWidth="2" />
        <g className="itn-sway">
          <path d="M0 -22 L6 0 L0 22 L-6 0 Z" fill="currentColor" fillOpacity="0.85" />
          <path d="M0 -22 L6 0 L-6 0 Z" className="fill-brand-maroon" />
        </g>
        <circle r="3" className="fill-background" />
      </g>
    </g>
  );
}

function Plane({ x, y, rot = 0, delay }: P) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(0.95)`}>
      <g className="itn-fly text-brand-steel" style={{ animationDelay: delay }}>
        <path d={PLANE} fill="currentColor" fillOpacity="0.85" />
      </g>
    </g>
  );
}

function Pin({ x, y, delay }: P) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="itn-float text-brand-maroon" style={{ animationDelay: delay }}>
        <path
          d="M0 -30 C-16 -30 -24 -18 -24 -8 C-24 10 0 32 0 32 C0 32 24 10 24 -8 C24 -18 16 -30 0 -30 Z"
          fill="currentColor"
          fillOpacity="0.9"
        />
        <circle cy="-8" r="8" className="fill-background" />
      </g>
    </g>
  );
}

function Camera({ x, y, delay }: P) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="itn-float text-brand-navy" style={{ animationDelay: delay }}>
        <path d="M-12 -16 l4 -8 h16 l4 8" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <rect x="-30" y="-16" width="60" height="42" rx="8" fill="currentColor" fillOpacity="0.9" />
        <circle cy="5" r="12" className="fill-background" />
        <circle cy="5" r="6" className="fill-brand-tan" />
        <circle cx="21" cy="-8" r="2.5" className="fill-background" />
      </g>
    </g>
  );
}

function Globe({ x, y }: P) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="text-brand-navy">
        <circle r="28" stroke="currentColor" strokeWidth="3" fill="currentColor" fillOpacity="0.08" />
        <g className="itn-spin">
          <ellipse rx="12" ry="28" stroke="currentColor" strokeWidth="2" />
          <ellipse rx="24" ry="28" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
        </g>
        <path d="M-28 0 H28 M-24 -14 H24 M-24 14 H24" stroke="currentColor" strokeWidth="2" opacity="0.7" />
        <path d="M-12 34 H12 M0 28 V34" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Balloon({ x, y, delay }: P) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="itn-float" style={{ animationDelay: delay }}>
        <path d="M0 -34 C-26 -34 -28 -2 -12 16 L12 16 C28 -2 26 -34 0 -34 Z" className="fill-brand-maroon" fillOpacity="0.9" />
        <path d="M0 -34 C-9 -20 -9 0 -3 16 M0 -34 C9 -20 9 0 3 16" className="stroke-background" strokeWidth="2" opacity="0.6" />
        <path d="M-10 18 L-7 30 M10 18 L7 30" className="stroke-brand-coffee" strokeWidth="2" />
        <rect x="-9" y="30" width="18" height="11" rx="3" className="fill-brand-coffee" />
      </g>
    </g>
  );
}

function Palm({ x, y, delay }: P) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="itn-sway text-brand-steel" style={{ animationDelay: delay }}>
        <path d="M2 36 C8 16 -4 -4 2 -22" className="stroke-brand-coffee" strokeWidth="5" strokeLinecap="round" />
        <g transform="translate(2 -22)" fill="currentColor" fillOpacity="0.9">
          <ellipse rx="22" ry="6" transform="rotate(-25)" />
          <ellipse rx="22" ry="6" transform="rotate(25)" />
          <ellipse rx="22" ry="6" transform="rotate(-70)" />
          <ellipse rx="22" ry="6" transform="rotate(70)" />
          <ellipse rx="20" ry="6" transform="rotate(0)" />
        </g>
        <circle cx="0" cy="-18" r="3" className="fill-brand-coffee" />
        <circle cx="6" cy="-17" r="3" className="fill-brand-coffee" />
      </g>
    </g>
  );
}

function Ticket({ x, y, delay }: P) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <g className="itn-float text-brand-tan" style={{ animationDelay: delay }}>
        <path
          d="M-34 -16 H34 V-6 a6 6 0 0 0 0 12 V16 H-34 V6 a6 6 0 0 0 0 -12 Z"
          fill="currentColor"
          fillOpacity="0.95"
        />
        <path d="M14 -14 V14" className="stroke-background" strokeWidth="2" strokeDasharray="3 4" />
        <path d="M-24 -5 H4 M-24 3 H-6" className="stroke-brand-coffee" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Backpack({ x, y, delay }: P) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="itn-float text-brand-maroon" style={{ animationDelay: delay }}>
        <path d="M-10 -26 a10 10 0 0 1 20 0" stroke="currentColor" strokeWidth="3" fill="none" />
        <rect x="-24" y="-24" width="48" height="52" rx="14" fill="currentColor" fillOpacity="0.9" />
        <rect x="-14" y="6" width="28" height="16" rx="5" className="fill-background" opacity="0.35" />
        <path d="M-14 -8 H14" className="stroke-background" strokeWidth="2" opacity="0.6" />
      </g>
    </g>
  );
}

function Route({ d, tone }: { d: string; tone: "tan" | "steel" }) {
  return (
    <path
      d={d}
      className={tone === "tan" ? "text-brand-tan" : "text-brand-steel"}
      stroke="currentColor"
      strokeWidth="2"
      strokeDasharray="3 9"
      strokeLinecap="round"
      opacity="0.85"
    />
  );
}

// Every route starts and ends at x=100 so the next tile continues it smoothly.
function LeftA() {
  return (
    <>
      <Route d="M 100 0 C 20 90, 160 190, 110 300 S 30 480, 120 600 S 170 800, 100 1000" tone="tan" />
      <Suitcase x={95} y={150} />
      <Compass x={100} y={430} />
      <Plane x={110} y={740} rot={22} />
      <Globe x={100} y={910} />
    </>
  );
}
function LeftB() {
  return (
    <>
      <Route d="M 100 0 C 170 100, 40 220, 90 330 S 160 520, 80 640 S 30 860, 100 1000" tone="steel" />
      <Balloon x={100} y={160} delay="-2s" />
      <Ticket x={95} y={420} delay="-1s" />
      <Plane x={105} y={650} rot={-20} delay="-3s" />
      <Palm x={100} y={860} delay="-2s" />
    </>
  );
}
function RightA() {
  return (
    <>
      <Route d="M 100 0 C 170 90, 40 200, 100 320 S 160 520, 90 620 S 30 820, 100 1000" tone="steel" />
      <Pin x={100} y={150} delay="-2s" />
      <Camera x={100} y={420} delay="-4s" />
      <Plane x={95} y={720} rot={-28} delay="-3s" />
      <Backpack x={100} y={900} delay="-1s" />
    </>
  );
}
function RightB() {
  return (
    <>
      <Route d="M 100 0 C 30 100, 160 230, 110 350 S 40 540, 120 660 S 170 860, 100 1000" tone="tan" />
      <Palm x={100} y={170} delay="-3s" />
      <Balloon x={100} y={440} delay="-1s" />
      <Plane x={100} y={700} rot={25} delay="-2s" />
      <Ticket x={95} y={900} delay="-3s" />
    </>
  );
}

const LEFT = [LeftA, LeftB, LeftA, LeftB, LeftA, LeftB];
const RIGHT = [RightA, RightB, RightA, RightB, RightA, RightB];

function Strip({ side, tiles }: { side: "left" | "right"; tiles: (() => React.JSX.Element)[] }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 ${side === "left" ? "left-0" : "right-0"} hidden overflow-hidden xl:block`}
      style={stripStyle}
    >
      <div className="flex flex-col">
        {tiles.map((Tile, i) => (
          <svg
            key={i}
            viewBox="0 0 200 1000"
            preserveAspectRatio="xMidYMid meet"
            className="block h-auto w-full shrink-0"
            fill="none"
          >
            <Tile />
          </svg>
        ))}
      </div>
    </div>
  );
}

export function ItineraryDoodles() {
  return (
    <>
      <style>{CSS}</style>
      <Strip side="left" tiles={LEFT} />
      <Strip side="right" tiles={RIGHT} />
    </>
  );
}