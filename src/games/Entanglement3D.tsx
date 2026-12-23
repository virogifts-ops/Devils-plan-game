import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { playSound } from '../audio';
import { EDGES, MOVE_LIMIT, VERTICES, applyMove, generateEntanglement, isAligned, linked, opposite } from './entanglementPuzzle';

const COLOURS = ['#ff4a3a', '#ff9f1c', '#ffd60a', '#3ddc84', '#3a86ff', '#b05cff'];
const colourOf = (orb: number) => COLOURS[orb >> 1];
const signOf = (orb: number) => orb % 2 ? '−' : '+';

export function Entanglement({ seed, onWin, onLose }: { seed: number; difficulty?: number; onWin: () => void; onLose?: () => void }) {
  const start = useMemo(() => generateEntanglement(seed), [seed]);
  const [state, setState] = useState(start);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  const [view, setView] = useState({ yaw: .5, pitch: -.35 });
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number; moved: boolean; corner: number | null } | null>(null);
  const aligned = state.filter((orb, i) => orb === i).length;

  // Turn the model, then project with a little perspective.
  const points = VERTICES.map(([x, y, z]) => {
    const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const s = 6 / (6 - z2);
    return { x: 180 + x1 * 68 * s, y: 180 - y2 * 68 * s, z: z2, s };
  });

  function choose(corner: number) {
    if (done) return;
    if (selected === null || selected === corner) { setSelected(selected === corner ? null : corner); playSound('tap'); return; }
    if (!linked(selected, corner)) { setSelected(corner); playSound('tap'); return; }
    const next = applyMove(state, selected, corner);
    const used = moves + 1;
    setState(next); setSelected(null); setMoves(used); playSound('clink');
    if (isAligned(next)) { setDone(true); onWin(); }
    else if (used >= MOVE_LIMIT) { setDone(true); onLose?.(); }
  }

  // One pointer handler for both: a small movement is a tap on an orb, a larger one turns the model.
  function down(e: PointerEvent<SVGSVGElement>) {
    const corner = (e.target as Element).closest('[data-corner]')?.getAttribute('data-corner');
    drag.current = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, moved: false, corner: corner == null ? null : Number(corner) };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 8) d.moved = true;
    if (d.moved) setView({ yaw: d.yaw + dx * .012, pitch: Math.max(-1.4, Math.min(1.4, d.pitch - dy * .012)) });
  }
  function up() {
    const d = drag.current; drag.current = null;
    if (d && !d.moved && d.corner !== null) choose(d.corner);
  }

  const twin = selected === null ? null : opposite(selected);
  return <div style={{ maxWidth: 440, margin: '0 auto', textAlign: 'center' }}>
    <p className="instruction">Drag to turn. Tap an orb, then a linked orb, to swap them. The two orbs on the far side swap at the same time.</p>
    <svg viewBox="0 0 360 360" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}
      style={{ width: '100%', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', border: '1px solid #8c3430', borderRadius: 5, background: 'radial-gradient(circle at 50% 45%,#24161b,#070506 70%)' }} aria-label="Three dimensional entanglement model">
      {EDGES.map(([a, b]) => {
        const hot = selected !== null && (a === selected || b === selected);
        const echo = twin !== null && (a === twin || b === twin);
        const depth = (points[a].z + points[b].z) / 2;
        return <line key={`${a}-${b}`} x1={points[a].x} y1={points[a].y} x2={points[b].x} y2={points[b].y} stroke={hot ? '#ffd95a' : echo ? '#7fd4ff' : '#8a7f76'} strokeWidth={hot || echo ? 3 : 1.5} strokeDasharray={echo && !hot ? '6 4' : undefined} opacity={.3 + (depth + 2) * .17} />;
      })}
      {points.map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z).map(({ p, i }) => {
        const orb = state[i], home = orb === i, r = 17 * p.s;
        return <g key={i} data-corner={i} transform={`translate(${p.x} ${p.y})`} opacity={.55 + (p.z + 2) * .115} style={{ cursor: 'pointer' }}>
          <circle r={r + 9} fill="transparent" />
          <circle r={r + 5} fill="none" stroke={colourOf(i)} strokeWidth={4} strokeDasharray={home ? undefined : '5 4'} />
          <circle r={r} fill={colourOf(orb)} stroke={selected === i ? '#fff' : twin === i ? '#7fd4ff' : '#000'} strokeWidth={selected === i || twin === i ? 4 : 1} />
          <ellipse cx={-r * .3} cy={-r * .35} rx={r * .3} ry={r * .2} fill="#ffffff66" />
          <text textAnchor="middle" dy={r * .38} fontSize={r * 1.15} fontWeight="900" fill="#0b0708">{signOf(orb)}</text>
          <g transform={`translate(${r * .95} ${-r * .95})`}><circle r={r * .48} fill="#120d0c" stroke={colourOf(i)} strokeWidth="2" /><text textAnchor="middle" dy={r * .27} fontSize={r * .8} fontWeight="900" fill="#fff">{signOf(i)}</text></g>
        </g>;
      })}
    </svg>
    <p className="instruction" aria-live="polite">{done && isAligned(state) ? 'Every twin is aligned.' : done ? 'No moves left. The links stay tangled.' : `${aligned}/12 orbs home · ${moves}/${MOVE_LIMIT} moves`}</p>
    <button className="secondary-button" style={{ padding: '10px 14px' }} disabled={done || moves === 0} onClick={() => { setState(start); setSelected(null); }}>RESET ORBS (MOVES STAY USED)</button>
  </div>;
}
