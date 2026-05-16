import React from 'react';

// Вспомогательные компоненты вынесены наружу для оптимизации React
const Star = ({ cx, cy, delay = 0 }) => (
  <circle
    cx={cx}
    cy={cy}
    r={3.2}
    fill="#e0f7ff"
    filter="url(#constellation404-glow)"
    className="constellation404__star"
    style={{ animationDelay: `${delay}s` }}
  />
);

const Line = ({ x1, y1, x2, y2 }) => (
  <line
    x1={x1}
    y1={y1}
    x2={x2}
    y2={y2}
    stroke="rgba(125, 211, 252, 0.7)"
    strokeWidth={1.5}
    strokeLinecap="round"
  />
);

const DigitFour = ({ ox }) => {
  // Координаты для создания "открытой" четверки как на макете
  const p1 = { x: 25 + ox, y: 15 };  // Верхний левый край (выровнен по высоте со стволом)
  const p2 = { x: 25 + ox, y: 75 };  // Угол сгиба
  const p3 = { x: 90 + ox, y: 75 };  // Пересечение со стволом
  const p4 = { x: 90 + ox, y: 15 };  // Верх ствола
  const p5 = { x: 90 + ox, y: 115 }; // Низ ствола

  return (
    <g>
      <Line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />
      <Line x1={p2.x} y1={p2.y} x2={p3.x} y2={p3.y} />
      <Line x1={p4.x} y1={p4.y} x2={p5.x} y2={p5.y} />
      <Star cx={p1.x} cy={p1.y} delay={0.1} />
      <Star cx={p2.x} cy={p2.y} delay={0.4} />
      <Star cx={p3.x} cy={p3.y} delay={0.7} />
      <Star cx={p4.x} cy={p4.y} delay={1.0} />
      <Star cx={p5.x} cy={p5.y} delay={1.3} />
    </g>
  );
};

const DigitZero = ({ cx, cy, rx, ry }) => {
  const n = 12; // 12-угольник для более "звездного" вида
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });

  return (
    <g>
      {pts.map((p, i) => (
        <Line 
          key={`l-${i}`} 
          x1={p.x} y1={p.y} 
          x2={pts[(i + 1) % n].x} y2={pts[(i + 1) % n].y} 
        />
      ))}
      {pts.map((p, i) => (
        <Star key={`s-${i}`} cx={p.x} cy={p.y} delay={i * 0.15} />
      ))}
    </g>
  );
};

function Constellation404() {
  return (
    <svg
      className="constellation404"
      viewBox="0 0 420 135"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <filter id="constellation404-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <style>{`
          @keyframes twinkle {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(0.9); }
          }
          .constellation404__star {
            animation: twinkle 4s infinite ease-in-out;
            transform-box: fill-box;
            transform-origin: center;
          }
        `}</style>
      </defs>

      <DigitFour ox={15} />
      <DigitZero cx={210} cy={65} rx={60} ry={65} />
      <DigitFour ox={290} />
    </svg>
  );
}

export default Constellation404;