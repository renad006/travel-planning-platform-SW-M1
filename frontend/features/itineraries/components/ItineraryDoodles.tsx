// Decorative travel doodles for the Itineraries page: suitcase, compass, pin, camera, planes
// and dotted routes in the side margins. Purely visual (aria-hidden), hidden on narrow screens.

const PLANE =
  "M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z";

const CSS = `
@keyframes itn-float { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-10px) rotate(3deg); } }
@keyframes itn-sway { 0%,100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
@keyframes itn-fly { 0%,100% { transform: translate(0,0); } 50% { transform: translate(8px,-14px); } }
.itn-float, .itn-sway, .itn-fly { transform-box: fill-box; transform-origin: center; }
.itn-float { animation: itn-float 6s ease-in-out infinite; }
.itn-sway { animation: itn-sway 5s ease-in-out infinite; }
.itn-fly { animation: itn-fly 7s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .itn-float, .itn-sway, .itn-fly { animation: none; }
}
`;

const stripStyle = { width: "calc((100% - 64rem) / 2)" } as const;

export function ItineraryDoodles() {
  return (
    <>
      <style>{CSS}</style>

      {/* Left margin */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden overflow-hidden xl:block"
        style={stripStyle}
      >
        <svg viewBox="0 0 200 1000" preserveAspectRatio="xMidYMin meet" className="h-auto w-full" fill="none">
          {/* dotted route */}
          <path
            d="M 20 40 C 150 120, 30 220, 130 320 S 40 520, 120 640 S 50 840, 110 960"
            className="text-brand-tan"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="3 9"
            strokeLinecap="round"
          />
          <circle cx="130" cy="320" r="5" className="fill-background stroke-brand-tan" strokeWidth="2" />
          <circle cx="120" cy="640" r="5" className="fill-background stroke-brand-steel" strokeWidth="2" />

          {/* suitcase */}
          <g transform="translate(95 180)">
            <g className="itn-float text-brand-coffee">
              <path
                d="M-8 -18 v-6 a4 4 0 0 1 4 -4 h8 a4 4 0 0 1 4 4 v6"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect x="-26" y="-18" width="52" height="38" rx="7" fill="currentColor" fillOpacity="0.9" />
              <path d="M-10 -18 V20 M10 -18 V20" className="stroke-background" strokeWidth="2" opacity="0.6" />
            </g>
          </g>

          {/* compass */}
          <g transform="translate(100 470)">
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

          {/* plane */}
          <g transform="translate(110 800) rotate(22) scale(0.95)">
            <g className="itn-fly text-brand-steel">
              <path d={PLANE} fill="currentColor" fillOpacity="0.85" />
            </g>
          </g>
        </svg>
      </div>

      {/* Right margin */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden overflow-hidden xl:block"
        style={stripStyle}
      >
        <svg viewBox="0 0 200 1000" preserveAspectRatio="xMidYMin meet" className="h-auto w-full" fill="none">
          {/* dotted route */}
          <path
            d="M 180 60 C 50 140, 170 260, 70 360 S 160 560, 80 680 S 150 860, 90 980"
            className="text-brand-steel"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="3 9"
            strokeLinecap="round"
            opacity="0.8"
          />
          <circle cx="70" cy="360" r="5" className="fill-background stroke-brand-maroon" strokeWidth="2" />
          <circle cx="80" cy="680" r="5" className="fill-background stroke-brand-tan" strokeWidth="2" />

          {/* map pin */}
          <g transform="translate(100 210)">
            <g className="itn-float text-brand-maroon" style={{ animationDelay: "-2s" }}>
              <path
                d="M0 -30 C-16 -30 -24 -18 -24 -8 C-24 10 0 32 0 32 C0 32 24 10 24 -8 C24 -18 16 -30 0 -30 Z"
                fill="currentColor"
                fillOpacity="0.9"
              />
              <circle cy="-8" r="8" className="fill-background" />
            </g>
          </g>

          {/* camera */}
          <g transform="translate(100 520)">
            <g className="itn-float text-brand-navy" style={{ animationDelay: "-4s" }}>
              <path d="M-12 -16 l4 -8 h16 l4 8" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
              <rect x="-30" y="-16" width="60" height="42" rx="8" fill="currentColor" fillOpacity="0.9" />
              <circle cy="5" r="12" className="fill-background" />
              <circle cy="5" r="6" className="fill-brand-tan" />
              <circle cx="21" cy="-8" r="2.5" className="fill-background" />
            </g>
          </g>

          {/* plane */}
          <g transform="translate(95 830) rotate(-28)">
            <g className="itn-fly text-brand-maroon" style={{ animationDelay: "-3s" }}>
              <path d={PLANE} fill="currentColor" fillOpacity="0.85" />
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}