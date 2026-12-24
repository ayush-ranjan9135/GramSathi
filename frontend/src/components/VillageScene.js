import React, { useRef } from 'react';
import { usePauseOffscreen } from '../motion';
import './village.css';

/*
 * An isometric village drawn from a tiny projection helper.
 * World units: x runs down-right, y runs down-left, z is up. The ground is 12 x 12.
 */
const UNIT = 36;
const ORIGIN = { x: 400, y: 118 };
export const VIEW = { width: 800, height: 610 };

const project = (x, y, z = 0) => [
  ORIGIN.x + (x - y) * 0.866 * UNIT,
  ORIGIN.y + (x + y) * 0.5 * UNIT - z * UNIT,
];

/** Position of a world point as percentages, for HTML placed over the drawing. */
export const scenePosition = (x, y, z = 0) => {
  const [px, py] = project(x, y, z);
  return { left: `${(px / VIEW.width) * 100}%`, top: `${(py / VIEW.height) * 100}%` };
};

const pts = (...points) => points.map((p) => project(...p).map((n) => n.toFixed(1)).join(',')).join(' ');

const Poly = ({ at, fill, ...rest }) => <polygon points={pts(...at)} fill={fill} {...rest} />;

const Ground = ({ x, y, w, d, fill, z = 0 }) => (
  <Poly fill={fill} at={[[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]} />
);

const Line = ({ from, to, ...rest }) => {
  const [x1, y1] = project(...from);
  const [x2, y2] = project(...to);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap="round" {...rest} />;
};

/** Cuboid: the three faces the viewer can see. */
const Box = ({ x, y, z = 0, w, d, h, top, left, right }) => (
  <g>
    <Poly fill={left} at={[[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]} />
    <Poly fill={right} at={[[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]} />
    <Poly fill={top} at={[[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]} />
  </g>
);

/** Openings on the two visible walls. */
const LeftPane = ({ x, y, z, w, h, fill }) => (
  <Poly fill={fill} at={[[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]]} />
);
const RightPane = ({ x, y, z, w, h, fill }) => (
  <Poly fill={fill} at={[[x, y, z], [x, y + w, z], [x, y + w, z + h], [x, y, z + h]]} />
);

/** One piece of the village, and when it arrives. How it arrives is in village.css. */
const Part = ({ kind, at = 0, style, children }) => <g className={`v-part v-${kind}`} style={{ '--at': `${at}ms`, ...style }}>{children}</g>;

const ROOFS = {
  clay: ['#C9573F', '#E0745A'],
  indigo: ['#2E4AA6', '#4563C0'],
  straw: ['#C98F1B', '#E5B343'],
};

/** House with a pitched roof; the ridge runs along x. */
const House = ({ x, y, w = 1.8, d = 1.5, h = 0.95, pitch = 0.7, roof = 'clay', wall = ['#F3EEE4', '#DDD5C6'] }) => {
  const [front, back] = ROOFS[roof];
  const e = 0.14;
  const ridge = h + pitch;
  const mid = y + d / 2;
  return (
    <g>
      <Box x={x} y={y} w={w} d={d} h={h} left={wall[0]} right={wall[1]} top={wall[0]} />
      <Poly fill={wall[1]} at={[[x + w, y, h], [x + w, y + d, h], [x + w, mid, ridge]]} />
      <LeftPane x={x + w * 0.14} y={y + d} z={0} w={0.4} h={0.66} fill="#7A4A2B" />
      <LeftPane x={x + w * 0.56} y={y + d} z={0.32} w={0.42} h={0.36} fill="#3B4C80" />
      <RightPane x={x + w} y={y + d * 0.34} z={0.34} w={0.42} h={0.36} fill="#33426F" />
      <Poly fill={back} at={[[x - e, y - e, h - 0.1], [x + w + e, y - e, h - 0.1], [x + w + e, mid, ridge], [x - e, mid, ridge]]} />
      <Poly fill={front} at={[[x - e, y + d + e, h - 0.1], [x + w + e, y + d + e, h - 0.1], [x + w + e, mid, ridge], [x - e, mid, ridge]]} />
    </g>
  );
};

const Tree = ({ x, y, s = 1, tone = 0 }) => {
  // Trees further forward arrive a little later, and no two sway at the same pace
  const at = 850 + (x + y) * 18;
  const pace = 3.6 + ((x * 7 + y * 3) % 10) * 0.28;
  const [cx, cy] = project(x, y);
  const [dark, mid, light] = [['#1F6B3D', '#2F8C52', '#4BA76B'], ['#2B7A48', '#4BA76B', '#7CC593']][tone];
  return (
    <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${s})`}>
      <Part kind="grow" at={at}>
        <ellipse cx="3" cy="1" rx="17" ry="7" fill="#16234F" opacity=".13" />
        <g className="v-sway loop" style={{ '--pace': `${pace.toFixed(2)}s` }}>
          <path d="M-2.4 0h4.8l-1-20h-2.8z" fill="#7A5534" />
          <circle cx="-8" cy="-24" r="11" fill={dark} />
          <circle cx="8" cy="-24" r="11.5" fill={mid} />
          <circle cx="0" cy="-34" r="13" fill={mid} />
          <circle cx="4" cy="-38" r="7.5" fill={light} />
        </g>
      </Part>
    </g>
  );
};

const Person = ({ x, y, shirt, hair = '#2A2430', s = 1 }) => {
  const [cx, cy] = project(x, y);
  return (
    <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${s})`}>
      <Part kind="grow" at={1000 + x * 15}>
        <ellipse cx="1" cy="0" rx="6" ry="2.6" fill="#16234F" opacity=".16" />
        <path d="M-4.6 0v-10a4.6 4.6 0 0 1 9.2 0V0z" fill={shirt} />
        <circle cx="0" cy="-17" r="3.9" fill="#A5714A" />
        <path d="M-4 -17.4a4 4 0 0 1 8 0c-2-1.6-6-1.6-8 0z" fill={hair} />
      </Part>
    </g>
  );
};

const SolarLamp = ({ x, y }) => (
  <g>
    <Line from={[x, y, 0]} to={[x, y, 1.75]} stroke="#4C556B" strokeWidth="2.6" />
    <Poly fill="#243B87" at={[[x - 0.28, y - 0.2, 1.72], [x + 0.28, y - 0.2, 1.9], [x + 0.28, y + 0.2, 1.9], [x - 0.28, y + 0.2, 1.72]]} />
    <Line from={[x, y, 1.45]} to={[x + 0.36, y, 1.52]} stroke="#4C556B" strokeWidth="2" />
    <circle cx={project(x + 0.4, y, 1.46)[0]} cy={project(x + 0.4, y, 1.46)[1]} r="3.4" fill="#FBD04F" />
  </g>
);

const Rows = ({ x, y, w, d, count, stroke, width = 5 }) =>
  Array.from({ length: count }, (_, i) => {
    const offset = y + ((i + 0.5) * d) / count;
    return <Line key={i} from={[x + 0.2, offset]} to={[x + w - 0.2, offset]} stroke={stroke} strokeWidth={width} />;
  });

const WaterTower = ({ x, y }) => {
  const [cx, cy] = project(x, y, 2.5);
  return (
    <g>
      {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([dx, dy]) => (
        <Line key={`${dx}${dy}`} from={[x + dx * 1.15, y + dy * 1.15, 0]} to={[x + dx * 0.9, y + dy * 0.9, 2.5]} stroke="#949DB0" strokeWidth="4" />
      ))}
      <Line from={[x - 0.42, y + 0.42, 1.2]} to={[x + 0.42, y + 0.42, 1.2]} stroke="#949DB0" strokeWidth="2.4" />
      <Line from={[x + 0.42, y - 0.42, 1.2]} to={[x + 0.42, y + 0.42, 1.2]} stroke="#949DB0" strokeWidth="2.4" />
      <path d={`M${cx - 29} ${cy}v-32h58v32a29 13 0 0 1-58 0z`} fill="#6B86D4" />
      <path d={`M${cx + 6} ${cy - 32}h23v32a29 13 0 0 1-23 12.6z`} fill="#4563C0" />
      <ellipse cx={cx} cy={cy - 32} rx="29" ry="13" fill="#9BB0E5" />
      <path d={`M${cx - 29} ${cy - 18}a29 13 0 0 0 58 0`} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" />
    </g>
  );
};

const HandPump = ({ x, y, flowing }) => {
  const [cx, cy] = project(x, y);
  return (
    <g>
      <Ground x={x - 0.62} y={y - 0.5} w={1.3} d={1.15} z={0.03} fill="#C3C9D6" />
      <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}>
        <path d="M-3.5 0v-27h7V0z" fill="#243B87" />
        <path d="M-5 -27h10v-7H-5z" fill="#2E4AA6" />
        <path d="M2 -32l19 8" stroke="#16234F" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M-3 -21h-10v4" fill="none" stroke="#2E4AA6" strokeWidth="4.4" strokeLinejoin="round" />
        <path
          d="M-13 -15V3"
          stroke="#5BA8DD"
          strokeWidth="3.6"
          strokeLinecap="round"
          style={{ opacity: flowing ? 1 : 0, transition: 'opacity .5s ease' }}
        />
        <path className="v-water loop" d="M-13 -15V3" stroke="#D3EBFA" strokeWidth="1.6" strokeDasharray="4 8" style={{ opacity: flowing ? 1 : 0, transition: 'opacity .5s ease' }} />
        <ellipse cx="-13" cy="4" rx="8" ry="3.2" fill="#5BA8DD" style={{ opacity: flowing ? 0.75 : 0, transition: 'opacity .5s ease' }} />
      </g>
    </g>
  );
};

const POND = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  const r = 1 + 0.12 * Math.sin(a * 3 + 1);
  return [1.75 + Math.cos(a) * 1.25 * r, 10.35 + Math.sin(a) * 1.02 * r];
});
const grow = (k) => POND.map(([x, y]) => [1.75 + (x - 1.75) * k, 10.35 + (y - 10.35) * k]);

/** Where each road starts, so it can unroll from there. */
const origin = (x, y) => ({ transformOrigin: project(x, y).map((n) => `${n.toFixed(1)}px`).join(' ') });

/** `assemble` builds the scene once; `living` keeps trees, water and flag moving gently. */
const VillageScene = ({ flowing = false, assemble = false, living = false, className = '' }) => {
  const ref = useRef(null);
  usePauseOffscreen(ref);
  return (
    <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} ref={ref} className={`${assemble ? 'v-assemble' : ''} ${living ? 'v-living' : ''} ${className}`} role="img" aria-label="Illustration of a village with fields, a school, homes, a water tower and the panchayat building">
      {/* Slab */}
      <defs>
        <radialGradient id="village-shadow">
          <stop offset=".55" stopColor="#0E1734" stopOpacity=".22" />
          <stop offset="1" stopColor="#0E1734" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Part kind="land">
        <ellipse cx="400" cy="400" rx="396" ry="204" fill="url(#village-shadow)" />
        <Box x={0} y={0} z={-0.55} w={12} d={12} h={0.55} top="#8CCB9F" left="#A9743F" right="#8A5C30" />
        <Box x={0} y={0} z={-0.14} w={12} d={12} h={0.14} top="#93CFA5" left="#4BA76B" right="#2F8C52" />
      </Part>

      {/* Fields */}
      <Part kind="lay" at={260}>
        <Ground x={0.3} y={0.3} w={4.9} d={2.4} fill="#F5BC1E" />
        <Rows x={0.3} y={0.3} w={4.9} d={2.4} count={7} stroke="#FBD85E" />
      </Part>
      <Part kind="lay" at={320}>
        <Ground x={0.3} y={2.95} w={2.9} d={2.1} fill="#5DB37C" />
        <Rows x={0.3} y={2.95} w={2.9} d={2.1} count={6} stroke="#2F8C52" width={4} />
      </Part>
      <Part kind="lay" at={380}>
        <Ground x={9.3} y={7} w={2.4} d={4.7} fill="#5DB37C" />
        <Rows x={9.3} y={7} w={2.4} d={4.7} count={13} stroke="#84CC9A" width={4} />
      </Part>

      {/* Roads */}
      <Part kind="road" at={360} style={origin(0, 5.9)}>
        <Ground x={0} y={5.35} w={12} d={1.1} fill="#E3E7EF" />
        <Line from={[0.2, 5.9]} to={[5.3, 5.9]} stroke="#fff" strokeWidth="2.6" strokeDasharray="9 11" />
        <Line from={[6.9, 5.9]} to={[11.8, 5.9]} stroke="#fff" strokeWidth="2.6" strokeDasharray="9 11" />
      </Part>
      <Part kind="road" at={440} style={origin(6.05, 0)}>
        <Ground x={5.5} y={0} w={1.1} d={12} fill="#E3E7EF" />
        <Line from={[6.05, 0.2]} to={[6.05, 5.2]} stroke="#fff" strokeWidth="2.6" strokeDasharray="9 11" />
        <Line from={[6.05, 6.7]} to={[6.05, 11.8]} stroke="#fff" strokeWidth="2.6" strokeDasharray="9 11" />
      </Part>

      {/* School yard */}
      <Part kind="lay" at={420}>
        <Ground x={6.95} y={0.35} w={4.7} d={4.65} fill="#F2DFB6" />
      </Part>

      {/* Pond */}
      <Part kind="lay" at={460}>
        <Poly fill="#D9C79A" at={grow(1.13)} />
        <Poly fill="#5BA8DD" at={POND} />
        <Poly fill="#8CC6EC" at={grow(0.62)} />
        <Poly className="v-ripple loop" opacity="0" fill="none" stroke="#fff" strokeWidth="1.6" at={grow(0.7)} />
      </Part>

      {/* Back to front from here */}
      <Tree x={0.55} y={2.85} s={0.95} />
      <Tree x={5.05} y={0.45} s={0.9} tone={1} />
      <Part kind="drop" at={560}>
        <Box x={7.4} y={0.7} w={3.7} d={1.5} h={1.15} top="#F7F3EA" left="#FFF9E6" right="#E6DCC4" />
        <Box x={7.3} y={0.6} z={1.15} w={3.9} d={1.7} h={0.16} top="#4563C0" left="#2E4AA6" right="#243B87" />
        {[7.65, 8.35, 9.85, 10.5].map((x) => <LeftPane key={x} x={x} y={2.2} z={0.42} w={0.4} h={0.42} fill="#4563C0" />)}
        <LeftPane x={9.08} y={2.2} z={0} w={0.46} h={0.82} fill="#7A4A2B" />
      </Part>
      <Part kind="drop" at={680}>
        <WaterTower x={4.3} y={4.05} />
      </Part>
      <Tree x={11.35} y={2.9} s={0.9} />
      <Part kind="drop" at={960}>
        <HandPump x={8.05} y={3.95} flowing={flowing} />
      </Part>
      <Person x={9.05} y={3.7} shirt="#D2432F" />
      <Person x={9.45} y={3.95} shirt="#F5BC1E" s={0.8} />
      <Person x={7.35} y={4.55} shirt="#4563C0" />
      <Part kind="drop" at={900}>
        <SolarLamp x={7.0} y={5.15} />
        <SolarLamp x={2.6} y={5.15} />
      </Part>

      <Part kind="drop" at={640}><House x={0.5} y={6.9} roof="clay" /></Part>
      <Tree x={2.95} y={7.2} s={0.85} tone={1} />
      <Part kind="drop" at={720}><House x={3.3} y={7.3} w={1.7} roof="straw" wall={['#F6E3C8', '#E2C9A6']} /></Part>
      <Tree x={0.5} y={9.1} s={0.8} />
      <Part kind="drop" at={800}><House x={3.35} y={9.75} w={1.75} roof="clay" wall={['#E6EDFB', '#C9D5EF']} /></Part>
      <Tree x={3.1} y={11.65} s={0.85} />
      <Person x={5.15} y={9.35} shirt="#2F8C52" />

      {/* Panchayat bhavan */}
      <Part kind="drop" at={860}>
        <Box x={6.95} y={6.9} w={2.05} d={2.9} h={0.14} top="#ECEEF3" left="#C3C9D6" right="#AEB6C6" />
        <Box x={7.05} y={7.05} z={0.14} w={1.75} d={2.4} h={1.45} top="#fff" left="#FDFBF5" right="#E4DECF" />
        <Box x={6.95} y={6.95} z={1.59} w={1.95} d={2.6} h={0.15} top="#F5BC1E" left="#DFA10B" right="#B57C07" />
        <Box x={7.5} y={7.7} z={1.74} w={0.85} d={1.1} h={0.42} top="#fff" left="#FDFBF5" right="#E4DECF" />
        {[7.35, 7.95, 8.55].map((y) => <RightPane key={y} x={8.8} y={y} z={0.58} w={0.38} h={0.56} fill="#33426F" />)}
        <LeftPane x={7.66} y={9.45} z={0.14} w={0.52} h={0.95} fill="#7A4A2B" />
        <Line from={[7.9, 8.2, 2.16]} to={[7.9, 8.2, 3.35]} stroke="#4C556B" strokeWidth="2.2" />
        <g transform={`translate(${project(7.9, 8.2, 3.35).join(' ')})`}>
          <g className="v-flag loop">
            <path d="M1 0h24v5H1z" fill="#FF9933" /><path d="M1 5h24v5H1z" fill="#fff" /><path d="M1 10h24v5H1z" fill="#138808" />
            <circle cx="13" cy="7.5" r="1.8" fill="none" stroke="#000080" strokeWidth=".8" />
          </g>
        </g>
      </Part>
      <Tree x={9.1} y={10.6} s={0.9} tone={1} />
      <Person x={7.4} y={10.6} shirt="#6B86D4" />
      <Person x={7.85} y={10.75} shirt="#fff" hair="#5a5560" />
      <Tree x={7.0} y={11.6} s={0.8} />
    </svg>
  );
};

export default VillageScene;
