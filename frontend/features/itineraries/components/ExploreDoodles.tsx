
"use client";

// Lightweight Explore adventure map.
// No SVG masks. Routes draw once, then become dashed.
// Minimal floating animations for better performance.

const CSS = `
  /* ======================================
     ROUTE DRAWING
     ====================================== */

  @keyframes explore-draw {
    from {
      stroke-dashoffset: 1000;
      opacity: 0;
    }
    to {
      stroke-dashoffset: 0;
      opacity: 1;
    }
  }

  @keyframes explore-dashes-appear {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  /* ======================================
     FLOATING ICONS
     ====================================== */

  @keyframes explore-float {
    0%, 100% {
      transform: translateY(0) rotate(-3deg);
    }
    50% {
      transform: translateY(-9px) rotate(3deg);
    }
  }

  @keyframes explore-float-alt {
    0%, 100% {
      transform: translateY(0) rotate(3deg);
    }
    50% {
      transform: translateY(-8px) rotate(-3deg);
    }
  }

  /* ======================================
     MAP STYLING
     ====================================== */

  .explore-map-strip {
    position: absolute;
    top: 0;
    bottom: 0;
    width: calc((100% - 64rem) / 2);
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }

  .explore-map-svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  /* Continuous route that draws itself */

  .explore-map-draw {
    fill: none;
    stroke: #d5b893;
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1000;
    stroke-dashoffset: 1000;
    opacity: 0;
    animation: explore-draw 4.5s ease-out forwards;
  }

  /* Dashed route appears after drawing */

  .explore-map-dashes {
    fill: none;
    stroke: #d5b893;
    stroke-width: 5;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 5 15;
    opacity: 0;
    animation: explore-dashes-appear .6s ease-out 4.3s forwards;
  }

  .explore-map-draw--right {
    animation-delay: .8s;
  }

  .explore-map-dashes--right {
    animation-delay: 5.1s;
  }

  /* Only a few icons float */

  .explore-map-float {
    transform-box: fill-box;
    transform-origin: center;
    animation: explore-float 7s ease-in-out infinite;
  }

  .explore-map-float-alt {
    transform-box: fill-box;
    transform-origin: center;
    animation: explore-float-alt 8s ease-in-out infinite;
  }

  @media (max-width: 1279px) {
    .explore-map-strip {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .explore-map-draw {
      animation: none;
      stroke-dasharray: none;
      stroke-dashoffset: 0;
      opacity: 1;
    }

    .explore-map-dashes {
      animation: none;
      opacity: 1;
    }

    .explore-map-float,
    .explore-map-float-alt {
      animation: none;
    }
  }
`;


/* ======================================
   COMPASS
   ====================================== */

function Compass() {
  return (
    <g className="explore-map-float">
      <circle
        r="25"
        fill="#faf6f0"
        fillOpacity=".85"
        stroke="#25344f"
        strokeWidth="2"
      />

      <circle
        r="19"
        fill="none"
        stroke="#617891"
        strokeWidth="1"
        strokeDasharray="2 4"
      />

      <path
        d="M0 -18 L6 2 L0 18 L-6 2 Z"
        fill="#25344f"
      />

      <path
        d="M0 -18 L6 2 L-6 2 Z"
        fill="#632024"
      />

      <circle r="3" fill="#d5b893" />

      <path
        d="M0 -30 V-25 M0 25 V30 M-30 0 H-25 M25 0 H30"
        stroke="#25344f"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}


/* ======================================
   LOCATION PIN
   ====================================== */

function LocationPin() {
  return (
    <g>
      <path
        d="
          M0 27
          C-6 17 -23 0 -23 -12
          A23 23 0 1 1 23 -12
          C23 0 6 17 0 27 Z
        "
        fill="#632024"
        stroke="#faf6f0"
        strokeWidth="2"
      />

      <circle cy="-12" r="8" fill="#faf6f0" />
      <circle cy="-12" r="3" fill="#632024" />
    </g>
  );
}


/* ======================================
   TREASURE — X MARKS THE SPOT
   ====================================== */

function TreasureX() {
  return (
    <g>
      <circle
        r="31"
        fill="#d5b893"
        fillOpacity=".15"
        stroke="#d5b893"
        strokeWidth="1.5"
        strokeDasharray="3 6"
      />

      <circle
        r="23"
        fill="#faf6f0"
        fillOpacity=".85"
      />

      <path
        d="M-13 -13 L13 13 M13 -13 L-13 13"
        stroke="#632024"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <circle r="3" fill="#d5b893" />
    </g>
  );
}


/* ======================================
   BINOCULARS
   ====================================== */

function Binoculars() {
  return (
    <g className="explore-map-float-alt">
      <path
        d="M-12 -12 L-17 -21 M12 -12 L17 -21"
        stroke="#6f4d38"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <path
        d="
          M-20 -10 L-25 12
          Q-27 22 -16 22
          Q-7 22 -6 12
          L-4 1

          M20 -10 L25 12
          Q27 22 16 22
          Q7 22 6 12
          L4 1
        "
        stroke="#617891"
        strokeWidth="4"
        fill="#faf6f0"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle
        cx="-16"
        cy="7"
        r="7"
        fill="#617891"
        fillOpacity=".3"
      />

      <circle
        cx="16"
        cy="7"
        r="7"
        fill="#617891"
        fillOpacity=".3"
      />

      <path
        d="M-5 0 H5"
        stroke="#6f4d38"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  );
}


/* ======================================
   ROUTE
   ====================================== */

function Route({ d, side }: { d: string; side: "left" | "right" }) {
  const right = side === "right";

  return (
    <>
      {/* Animated solid drawing line */}
      <path
        d={d}
        pathLength={1000}
        className={`explore-map-draw ${right ? "explore-map-draw--right" : ""}`}
      />

      {/* Dashed line appears after drawing */}
      <path
        d={d}
        className={`explore-map-dashes ${right ? "explore-map-dashes--right" : ""}`}
      />
    </>
  );
}


/* ======================================
   LEFT MAP
   ====================================== */

function LeftMap() {
  const route =
    "M135 -30 C25 90 230 175 105 300 S10 465 145 590 S235 760 85 900 S35 1080 125 1200";

  return (
    <div aria-hidden="true" className="explore-map-strip left-0">
      <svg
        viewBox="0 0 280 1200"
        preserveAspectRatio="xMidYMid meet"
        className="explore-map-svg"
        fill="none"
      >
        <Route d={route} side="left" />

        {/* Floating decorations */}

        <g transform="translate(195 155) scale(1.8)">
          <Compass />
        </g>

        <g transform="translate(55 480) scale(1.8)">
          <Binoculars />
        </g>

        <g transform="translate(65 840) scale(1.8)">
          <LocationPin />
        </g>

        {/* Final destination */}

        <g transform="translate(125 1080) scale(1.8)">
          <TreasureX />
        </g>
      </svg>
    </div>
  );
}


/* ======================================
   RIGHT MAP
   ====================================== */

function RightMap() {
  const route =
    "M145 -30 C255 100 55 205 175 330 S255 500 115 630 S35 790 195 925 S230 1090 125 1200";

  return (
    <div aria-hidden="true" className="explore-map-strip right-0">
      <svg
        viewBox="0 0 280 1200"
        preserveAspectRatio="xMidYMid meet"
        className="explore-map-svg"
        fill="none"
      >
        <Route d={route} side="right" />

        {/* Floating decorations */}

        <g transform="translate(75 185) scale(1.8)">
          <LocationPin />
        </g>

        <g transform="translate(210 480) scale(1.8)">
          <Binoculars />
        </g>

        <g transform="translate(65 790) scale(1.8)">
          <Compass />
        </g>

        {/* Final destination */}

        <g transform="translate(125 1080) scale(1.8)">
          <TreasureX />
        </g>
      </svg>
    </div>
  );
}


/* ======================================
   MAIN COMPONENT
   ====================================== */

export function ExploreDoodles() {
  return (
    <>
      <style>{CSS}</style>
      <LeftMap />
      <RightMap />
    </>
  );
}
