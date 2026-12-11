"use client";

// Explore page — enlarged adventure map.
// Progressive winding routes, larger floating SVG icons,
// and prominent treasure destinations.

const CSS = `
  /* ======================================
     ROUTE DISCOVERY
     ====================================== */

  @keyframes explore-route-reveal {
    0% {
      stroke-dashoffset: 1000;
      opacity: 0;
    }

    5% {
      opacity: 1;
    }

    68% {
      stroke-dashoffset: 0;
      opacity: 1;
    }

    82% {
      stroke-dashoffset: 0;
      opacity: 1;
    }

    95%, 100% {
      stroke-dashoffset: 1000;
      opacity: 0;
    }
  }

  /* ======================================
     FLOATING ICONS
     ====================================== */

  @keyframes explore-float {
    0%, 100% {
      transform: translate(0, 0) rotate(-4deg);
    }

    50% {
      transform: translate(6px, -14px) rotate(4deg);
    }
  }

  @keyframes explore-float-reverse {
    0%, 100% {
      transform: translate(0, 0) rotate(3deg);
    }

    50% {
      transform: translate(-7px, -12px) rotate(-4deg);
    }
  }

  @keyframes explore-pulse {
    0%, 100% {
      transform: scale(1);
      opacity: .75;
    }

    50% {
      transform: scale(1.13);
      opacity: 1;
    }
  }

  @keyframes explore-marker {
    0%, 100% { opacity: .3; }
    50% { opacity: .95; }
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

  .explore-map-route {
    fill: none;
    stroke: #d5b893;
    stroke-width: 5; /* Increased from 4 */
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 5 15; /* Slightly larger dashes */
  }

  .explore-map-mask-path {
    fill: none;
    stroke: white;
    stroke-width: 16;
    stroke-linecap: round;
    stroke-dasharray: 1000;
    stroke-dashoffset: 1000;
    animation: explore-route-reveal 17s ease-in-out infinite;
  }

  .explore-map-mask-path--right {
    animation-delay: 2.5s;
  }

  /* Icons are scaled independently of the SVG viewBox. */

  .explore-map-icon {
    transform-box: fill-box;
    transform-origin: center;
    animation: explore-float 7s ease-in-out infinite;
  }

  .explore-map-icon-reverse {
    transform-box: fill-box;
    transform-origin: center;
    animation: explore-float-reverse 8s ease-in-out infinite;
  }

  .explore-map-icon-slow {
    animation-duration: 10s;
  }

  .explore-map-icon-fast {
    animation-duration: 5.5s;
  }

  .explore-map-icon-delay {
    animation-delay: -3s;
  }

  .explore-map-icon-delay-2 {
    animation-delay: -5s;
  }

  .explore-map-destination {
    transform-box: fill-box;
    transform-origin: center;
    animation: explore-pulse 3.5s ease-in-out infinite;
  }

  .explore-map-marker {
    animation: explore-marker 3s ease-in-out infinite;
  }

  @media (max-width: 1279px) {
    .explore-map-strip {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .explore-map-mask-path {
      animation: none;
      stroke-dashoffset: 0;
    }

    .explore-map-icon,
    .explore-map-icon-reverse,
    .explore-map-destination,
    .explore-map-marker {
      animation: none;
    }
  }
`;


/* ======================================
   COMPASS
   ====================================== */

function Compass() {
  return (
    <g className="explore-map-icon explore-map-icon-slow">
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
    <g className="explore-map-icon-reverse">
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
    <g className="explore-map-destination">
      <circle
        r="31"
        fill="#d5b893"
        fillOpacity=".15"
        stroke="#d5b893"
        strokeWidth="1.5"
        strokeDasharray="3 6"
      />

      <circle r="23" fill="#faf6f0" fillOpacity=".85" />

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
    <g className="explore-map-icon explore-map-icon-slow">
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

      <circle cx="-16" cy="7" r="7" fill="#617891" fillOpacity=".3" />
      <circle cx="16" cy="7" r="7" fill="#617891" fillOpacity=".3" />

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
   SMALL WAYPOINT
   ====================================== */

function Waypoint() {
  return (
    <g className="explore-map-marker">
      <circle r="5" fill="#617891" fillOpacity=".2" />
      <circle r="2.5" fill="#617891" />
    </g>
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
        <defs>
          <mask id="explore-left-mask">
            <path
              d={route}
              pathLength={1000}
              className="explore-map-mask-path"
            />
          </mask>
        </defs>

        <path
          d={route}
          className="explore-map-route"
          mask="url(#explore-left-mask)"
        />

        <g transform="translate(105 300)">
          <Waypoint />
        </g>

        <g transform="translate(145 590)">
          <Waypoint />
        </g>

        <g transform="translate(85 900)">
          <Waypoint />
        </g>

        {/* Larger floating icons */}

        <g transform="translate(195 155) scale(1.8)">
          <Compass />
        </g>

        <g transform="translate(55 480) scale(1.8)">
          <Binoculars />
        </g>

        <g transform="translate(65 840) scale(1.8)">
          <g className="explore-map-icon-reverse explore-map-icon-delay">
            <LocationPin />
          </g>
        </g>

        {/* Large treasure destination */}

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
        <defs>
          <mask id="explore-right-mask">
            <path
              d={route}
              pathLength={1000}
              className="explore-map-mask-path explore-map-mask-path--right"
            />
          </mask>
        </defs>

        <path
          d={route}
          className="explore-map-route"
          mask="url(#explore-right-mask)"
        />

        <g transform="translate(175 330)">
          <Waypoint />
        </g>

        <g transform="translate(115 630)">
          <Waypoint />
        </g>

        <g transform="translate(195 925)">
          <Waypoint />
        </g>

        {/* Larger floating icons */}

        <g transform="translate(75 185) scale(1.8)">
          <LocationPin />
        </g>

        <g transform="translate(210 480) scale(1.8)">
          <g className="explore-map-icon-reverse explore-map-icon-fast">
            <Binoculars />
          </g>
        </g>

        <g transform="translate(65 790) scale(1.8)">
          <g className="explore-map-icon explore-map-icon-delay">
            <Compass />
          </g>
        </g>

        {/* Large treasure destination */}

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