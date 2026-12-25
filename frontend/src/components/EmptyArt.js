import React from 'react';

/* Line drawings for empty pages, in the weight of the app's icons. Each draws itself once; `i` sets the order. */
const ART = {
  complaints: [
    ['M22 42v14l34 16V26z'], ['M22 42h-6a4 4 0 0 0-4 4v6a4 4 0 0 0 4 4h6'], ['M30 60l4 18h9l-4-14'],
    ['M66 40c4 5 4 13 0 18', 1], ['M74 32c8 10 8 24 0 34', 1],
  ],
  projects: [
    ['M14 66h68'], ['M20 66V56a28 28 0 0 1 56 0v10'], ['M40 30v20'], ['M56 30v20'], ['M40 30a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6'],
    ['M30 78h36', 1],
  ],
  funds: [
    ['M48 14a34 34 0 1 1 0 68a34 34 0 0 1 0-68z'], ['M36 32h24', 1], ['M36 42h24', 1], ['M36 32h8a10 10 0 0 1 0 20h-8l18 16', 1],
  ],
  events: [
    ['M20 24h56a6 6 0 0 1 6 6v46a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6z'], ['M14 42h68'], ['M32 14v18'], ['M64 14v18'],
    ['M36 62l8 8 16-16', 1],
  ],
  schemes: [
    ['M26 14h32l16 16v46a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z'], ['M58 14v16h16'], ['M32 44l4 4 7-7', 1], ['M50 45h12'],
    ['M32 62l4 4 7-7', 1], ['M50 63h12'],
  ],
  notifications: [
    ['M26 42a22 22 0 0 1 44 0c0 22 8 26 8 26H18s8-4 8-26z'], ['M41 78a8 8 0 0 0 14 0'], ['M48 20v-6'],
    ['M12 38c0-9 4-16 10-21', 1], ['M84 38c0-9-4-16-10-21', 1],
  ],
  search: [['M42 16a26 26 0 1 1 0 52a26 26 0 0 1 0-52z'], ['M61 61l20 20'], ['M32 42h20', 1]],
  error: [['M30 70h38a16 16 0 0 0 3-31.7A24 24 0 0 0 25 36a17 17 0 0 0 5 34z'], ['M48 40v12', 1], ['M48 60v.5', 1]],
};

const EmptyArt = ({ name }) => (
  <svg viewBox="0 0 96 96" width="96" height="96" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="draw" aria-hidden="true">
    {ART[name].map(([d, accent], i) => (
      <path key={d} d={d} pathLength="1" style={{ '--i': i }} className={accent ? 'stroke-sarson-500' : 'stroke-neel-600'} />
    ))}
  </svg>
);

export default EmptyArt;
