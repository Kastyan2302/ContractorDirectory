export default function LoadingCircuit() {
  const paths = [
    ["M100 100 H200 V210 H326", "purple"],
    ["M80 180 H180 V230 H326", "blue"],
    ["M60 260 H150 V250 H326", "yellow"],
    ["M100 350 H200 V270 H326", "green"],
    ["M700 90 H560 V210 H474", "blue"],
    ["M740 160 H580 V230 H474", "green"],
    ["M720 250 H590 V250 H474", "red"],
    ["M680 340 H570 V270 H474", "yellow"]
  ];

  return (
    <div className="main-container">
      <div className="loader">
        <svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="chipGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2d2d2d" />
              <stop offset="100%" stopColor="#0f0f0f" />
            </linearGradient>
            <linearGradient id="textGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#eeeeee" />
              <stop offset="100%" stopColor="#888888" />
            </linearGradient>
            <linearGradient id="pinGradient" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#bbbbbb" />
              <stop offset="50%" stopColor="#888888" />
              <stop offset="100%" stopColor="#555555" />
            </linearGradient>
          </defs>

          <g>
            {paths.map(([path, color]) => (
              <g key={`${path}-${color}`}>
                <path d={path} className="trace-bg" />
                <path d={path} className={`trace-flow ${color}`} />
              </g>
            ))}
          </g>

          <rect x="330" y="190" width="140" height="100" rx="20" ry="20" fill="url(#chipGradient)" />
          {[205, 225, 245, 265].map((y) => (
            <rect key={`l-${y}`} x="322" y={y} width="8" height="10" fill="url(#pinGradient)" rx="2" />
          ))}
          {[205, 225, 245, 265].map((y) => (
            <rect key={`r-${y}`} x="470" y={y} width="8" height="10" fill="url(#pinGradient)" rx="2" />
          ))}
          <text x="400" y="240" className="chip-text" textAnchor="middle" dominantBaseline="middle">
            Loading
          </text>
        </svg>
      </div>
    </div>
  );
}
