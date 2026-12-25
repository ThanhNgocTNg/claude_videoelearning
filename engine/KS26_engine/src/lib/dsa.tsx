import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {C, FONT, MONO} from './theme';
import {ease} from './ui';

/* ------------------------------------------------------------------ */
/* ArrayTrace: tìm kiếm tuần tự trên một hàng ô, mũi tên chạy qua từng ô */
/* ------------------------------------------------------------------ */

export type TraceState = {pos: number; steps: number; done: boolean; result: 'found' | 'none' | 'error' | null};

/** Trạng thái tìm kiếm tuần tự tại frame: mỗi lần so sánh mất stepFrames. overflow = cách viết while lỗi. */
export const traceState = (cells: string[], target: string, frame: number, start: number, stepFrames: number, overflow = false): TraceState => {
  if (frame < start) return {pos: -1, steps: 0, done: false, result: null};
  const k = Math.floor((frame - start) / stepFrames);
  const hit = cells.indexOf(target);
  const last = hit >= 0 ? hit : overflow ? cells.length : cells.length - 1;
  const pos = Math.min(k, last);
  const done = k >= last;
  let result: TraceState['result'] = null;
  if (done) result = hit >= 0 ? 'found' : overflow ? 'error' : 'none';
  const steps = Math.min(pos + 1, cells.length);
  return {pos, steps, done, result};
};

export const ArrayTrace: React.FC<{
  cells: string[];
  target: string;
  start: number;
  stepFrames: number;
  overflow?: boolean;
  cellW?: number;
  label?: string;
  showIndex?: boolean;
  compact?: boolean;
}> = ({cells, target, start, stepFrames, overflow, cellW = 210, label, showIndex = true, compact}) => {
  const frame = useCurrentFrame();
  const st = traceState(cells, target, frame, start, stepFrames, overflow);
  const n = overflow ? cells.length + 1 : cells.length;
  const gap = 18;
  const h = compact ? 76 : 96;
  const x = (i: number) => i * (cellW + gap) + cellW / 2;
  const px = st.pos < 0 ? x(0) : x(st.pos);
  const pointerIn = ease(frame, start - 8, 8);
  const resultIn = st.done ? ease(frame, start + st.pos * stepFrames + stepFrames * 0.6, 10) : 0;
  const badge = st.result === 'found' ? {t: `Tìm thấy sau ${st.steps} bước`, c: C.green, bg: C.greenSoft}
    : st.result === 'none' ? {t: `Trả về None sau ${st.steps} bước`, c: C.amber, bg: C.amberSoft}
    : st.result === 'error' ? {t: 'IndexError: list index out of range', c: C.red, bg: C.redSoft} : null;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 36, fontFamily: FONT}}>
      {label ? <div style={{width: 300, fontSize: compact ? 30 : 34, fontWeight: 700, color: C.ink}}>{label}</div> : null}
      <div style={{position: 'relative', width: n * (cellW + gap) - gap, paddingTop: compact ? 44 : 62}}>
        <div style={{position: 'absolute', top: 0, left: px - 70, width: 140, textAlign: 'center', whiteSpace: 'nowrap', opacity: pointerIn}}>
          {showIndex && !compact ? <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 700, color: C.red}}>i = {Math.max(0, st.pos)}</div> : null}
          <div style={{width: 0, height: 0, margin: '0 auto', borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `20px solid ${C.red}`}} />
        </div>
        <div style={{display: 'flex', gap}}>
          {Array.from({length: n}).map((_, i) => {
            const missing = i >= cells.length;
            const isCur = i === st.pos;
            const visited = st.pos > i;
            const found = st.result === 'found' && isCur;
            const err = missing && isCur;
            const border = found ? C.green : err ? C.red : isCur ? C.red : missing ? '#d6cccb' : C.line;
            const bg = found ? C.greenSoft : err ? C.redSoft : isCur ? '#fff' : visited ? C.panel : '#fff';
            return (
              <div key={i} style={{width: cellW, height: h, borderRadius: 16, border: `3px ${missing ? 'dashed' : 'solid'} ${border}`, background: bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: missing && !isCur ? 0 : 1}}>
                <div style={{fontFamily: MONO, fontSize: compact ? 28 : 32, fontWeight: isCur ? 700 : 500, color: visited ? C.muted : C.ink}}>{missing ? '?' : cells[i]}</div>
                {showIndex && !compact ? <div style={{fontSize: 18, color: C.muted}}>vị trí {i}</div> : null}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{minWidth: 230}}>
        <div style={{fontFamily: MONO, fontSize: compact ? 30 : 36, fontWeight: 700, color: C.red, opacity: pointerIn}}>steps = {st.steps}</div>
        {badge ? <div style={{marginTop: 10, opacity: resultIn, display: 'inline-block', padding: '8px 18px', borderRadius: 12, background: badge.bg, color: badge.c, fontSize: compact ? 24 : 28, fontWeight: 700}}>{badge.t}</div> : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* VarPanel: bảng biến giống mô phỏng trong bài đọc                     */
/* ------------------------------------------------------------------ */

export const VarPanel: React.FC<{vars: [string, string][]; title?: string}> = ({vars, title = 'Biến'}) => (
  <div style={{border: `3px solid ${C.line}`, borderRadius: 20, background: '#fff', padding: '18px 24px', minWidth: 300}}>
    <div style={{fontSize: 24, fontWeight: 700, color: C.muted, marginBottom: 8}}>{title}</div>
    {vars.map(([k, v]) => (
      <div key={k} style={{display: 'flex', justifyContent: 'space-between', gap: 24, fontFamily: MONO, fontSize: 30, padding: '6px 0', borderTop: `1px solid ${C.line}`}}>
        <span style={{color: C.text}}>{k}</span>
        <span style={{fontWeight: 700, color: C.red}}>{v}</span>
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/* GrowthChart: số bước tăng theo n (vẽ dần), các điểm mốc hiện theo cue */
/* ------------------------------------------------------------------ */

export const GrowthChart: React.FC<{
  start: number;
  maxN: number;
  points: {n: number; label?: string; at: number; color?: string}[];
  width?: number;
  height?: number;
  yLabel?: string;
  xLabel?: string;
}> = ({start, maxN, points, width = 1100, height = 520, yLabel = 'Số bước', xLabel = 'Số học viên n'}) => {
  const frame = useCurrentFrame();
  const pad = {l: 110, r: 40, t: 30, b: 80};
  const W = width - pad.l - pad.r;
  const H = height - pad.t - pad.b;
  const sx = (n: number) => pad.l + (n / maxN) * W;
  const sy = (s: number) => pad.t + H - (s / maxN) * H;
  const path = `M ${sx(0)} ${sy(0)} L ${sx(maxN)} ${sy(maxN)}`;
  const prog = interpolate(frame, [start, start + 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ev = evolvePath(prog, path);
  return (
    <svg width={width} height={height} style={{fontFamily: FONT, overflow: 'visible'}}>
      <line x1={pad.l} y1={pad.t + H} x2={pad.l + W} y2={pad.t + H} stroke="#94a3b8" strokeWidth={3} />
      <line x1={pad.l} y1={pad.t} x2={pad.l} y2={pad.t + H} stroke="#94a3b8" strokeWidth={3} />
      <text x={pad.l + W / 2} y={height - 18} textAnchor="middle" fontSize={28} fill={C.muted}>{xLabel}</text>
      <text x={28} y={pad.t + H / 2} textAnchor="middle" fontSize={28} fill={C.muted} transform={`rotate(-90 28 ${pad.t + H / 2})`}>{yLabel}</text>
      <path d={path} stroke={C.red} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
      {points.map((p) => {
        const t = ease(frame, p.at, 12);
        const col = p.color ?? C.red;
        const x = sx(p.n);
        const y = sy(p.n);
        const right = x > pad.l + W * 0.6;
        return (
          <g key={`${p.n}-${p.at}`} opacity={t}>
            <circle cx={x} cy={y} r={14} fill={col} />
            {p.label ? <text x={right ? x - 28 : x + 28} y={y - 26} textAnchor={right ? 'end' : 'start'} fontSize={30} fontWeight={700} fill={col}>{p.label}</text> : null}
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* CompareBars: so sánh độ dài số bước                                  */
/* ------------------------------------------------------------------ */

export const CompareBars: React.FC<{items: {label: string; value: number; text: string; at: number; color?: string}[]; max: number}> = ({items, max}) => {
  const frame = useCurrentFrame();
  return (
    <div>
      {items.map((it) => {
        const t = ease(frame, it.at, 24);
        const w = Math.max(0.012, it.value / max) * t;
        const col = it.color ?? C.red;
        return (
          <div key={it.label} style={{display: 'flex', alignItems: 'center', gap: 28, margin: '20px 0', opacity: Math.min(1, t * 3)}}>
            <div style={{width: 360, fontSize: 34, fontWeight: 700, color: C.ink}}>{it.label}</div>
            <div style={{flex: 1, height: 60, background: C.panel, borderRadius: 14, overflow: 'hidden'}}>
              <div style={{width: `${w * 100}%`, height: '100%', background: col, borderRadius: 14}} />
            </div>
            <div style={{width: 320, fontSize: 40, fontWeight: 800, color: col}}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* HalvingSteps: chia đôi n đến khi còn 1, mỗi lần một ô, bộ đếm số lần */
/* ------------------------------------------------------------------ */

export const HalvingSteps: React.FC<{start: number; n: number; stepFrames: number}> = ({start, n, stepFrames}) => {
  const frame = useCurrentFrame();
  const values: number[] = [n];
  while (values[values.length - 1] > 1) values.push(Math.floor(values[values.length - 1] / 2));
  const shown = frame < start ? 0 : Math.min(values.length, 1 + Math.floor((frame - start) / stepFrames));
  const count = Math.max(0, shown - 1);
  const done = shown === values.length;
  return (
    <div style={{fontFamily: FONT}}>
      <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14}}>
        {values.slice(0, shown).map((v, i) => (
          <React.Fragment key={i}>
            {i > 0 ? <div style={{fontSize: 30, color: C.muted, fontWeight: 700}}>÷2 →</div> : null}
            <div style={{padding: '12px 22px', borderRadius: 14, border: `3px solid ${i === shown - 1 ? C.red : C.line}`, background: i === shown - 1 ? C.redSoft : '#fff', fontFamily: MONO, fontSize: 34, fontWeight: 700, color: C.ink}}>{v.toLocaleString('vi-VN')}</div>
          </React.Fragment>
        ))}
      </div>
      <div style={{marginTop: 26, fontFamily: MONO, fontSize: 38, fontWeight: 700, color: done ? C.green : C.red}}>số lần chia đôi = {count}{done ? ' (còn 1, dừng)' : ''}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* NestedGrid: hai vòng lồng nhau n × n, mỗi ô là một lần lặp trong     */
/* ------------------------------------------------------------------ */

export const nestedState = (n: number, frame: number, start: number, stepFrames: number) => {
  const k = frame < start ? 0 : Math.min(n * n, 1 + Math.floor((frame - start) / stepFrames));
  const i = k === 0 ? -1 : Math.floor((k - 1) / n);
  const j = k === 0 ? -1 : (k - 1) % n;
  return {k, i, j, done: k === n * n};
};

export const NestedGrid: React.FC<{n: number; start: number; stepFrames: number; cell?: number}> = ({n, start, stepFrames, cell = 92}) => {
  const frame = useCurrentFrame();
  const st = nestedState(n, frame, start, stepFrames);
  return (
    <div style={{fontFamily: FONT, display: 'inline-block'}}>
      <div style={{display: 'flex', marginLeft: 90, gap: 10, marginBottom: 8}}>
        {Array.from({length: n}).map((_, j) => (
          <div key={j} style={{width: cell, textAlign: 'center', fontFamily: MONO, fontSize: 24, fontWeight: 700, color: j === st.j ? C.red : C.muted}}>j = {j}</div>
        ))}
      </div>
      {Array.from({length: n}).map((_, i) => (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10}}>
          <div style={{width: 80, fontFamily: MONO, fontSize: 24, fontWeight: 700, color: i === st.i ? C.red : C.muted}}>i = {i}</div>
          {Array.from({length: n}).map((__, j) => {
            const idx = i * n + j + 1;
            const filled = idx <= st.k;
            const cur = idx === st.k;
            return <div key={j} style={{width: cell, height: cell * 0.62, borderRadius: 12, border: `3px solid ${cur ? C.red : filled ? C.redLine : C.line}`, background: cur ? C.red : filled ? C.redSoft : '#fff', color: cur ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 700}}>{filled ? idx : ''}</div>;
          })}
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* MemoryRow: một hàng ô bộ nhớ hiện dần (bộ nhớ phụ tăng theo bước)    */
/* ------------------------------------------------------------------ */

export const MemoryRow: React.FC<{label: string; cells: string[]; start: number; stepFrames: number; color?: string; note?: string; cellW?: number}> = ({label, cells, start, stepFrames, color = C.red, note, cellW = 110}) => {
  const frame = useCurrentFrame();
  const shown = frame < start ? 0 : Math.min(cells.length, 1 + Math.floor((frame - start) / stepFrames));
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26, fontFamily: FONT}}>
      <div style={{width: 330, fontSize: 30, fontWeight: 700, color: C.ink}}>{label}</div>
      <div style={{display: 'flex', gap: 12, minHeight: 76}}>
        {cells.map((c, i) => (
          <div key={i} style={{width: cellW, height: 70, borderRadius: 14, border: `3px solid ${i < shown ? color : C.line}`, background: i < shown ? '#fff' : 'transparent', opacity: i < shown ? 1 : 0.25, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.ink}}>{i < shown ? c : ''}</div>
        ))}
      </div>
      <div style={{fontFamily: MONO, fontSize: 30, fontWeight: 700, color}}>{shown} ô{note ? ` · ${note}` : ''}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* CallStack: ngăn xếp lời gọi đệ quy, đẩy lần lượt rồi trả về từ đỉnh */
/* ------------------------------------------------------------------ */

/**
 * calls: các lời gọi từ ngoài vào trong, ví dụ ['sum_to(3)', 'sum_to(2)', 'sum_to(1)'].
 * returns: giá trị trả về của từng lời gọi theo cùng thứ tự, ví dụ ['6', '3', '1'].
 * Bước 0..n-1: đẩy từng khung; bước n..2n-1: khung trên cùng trả về rồi rời ngăn xếp.
 * error: thay cho phần trả về (ví dụ 'RecursionError'), ngăn xếp chỉ đẩy rồi báo lỗi.
 */
export const callStackState = (n: number, frame: number, start: number, stepFrames: number, error?: string) => {
  const t = frame < start ? -1 : Math.floor((frame - start) / stepFrames);
  if (t < 0) return {depth: 0, returning: -1, done: false};
  if (t < n) return {depth: t + 1, returning: -1, done: false};
  if (error) return {depth: n, returning: -1, done: true};
  const r = t - n;
  if (r >= n) return {depth: 0, returning: -1, done: true};
  return {depth: n - r, returning: n - 1 - r, done: false};
};

export const CallStack: React.FC<{calls: string[]; returns?: string[]; start: number; stepFrames: number; error?: string; width?: number; result?: string}> = ({calls, returns = [], start, stepFrames, error, width = 560, result}) => {
  const frame = useCurrentFrame();
  const n = calls.length;
  const st = callStackState(n, frame, start, stepFrames, error);
  const boxH = Math.min(84, Math.floor(520 / Math.max(n, 1)) - 10);
  const finalIn = st.done ? ease(frame, start + (error ? n : 2 * n) * stepFrames, 10) : 0;
  return (
    <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT}}>
      <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 600, color: C.muted, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12}}>call stack · độ sâu {st.depth}</div>
      <div style={{width: width + 40, minHeight: (boxH + 10) * n + 20, padding: '10px 20px', borderLeft: `4px solid ${C.line}`, borderRight: `4px solid ${C.line}`, borderBottom: `4px solid ${C.line}`, borderRadius: '0 0 18px 18px', display: 'flex', flexDirection: 'column-reverse', gap: 10, boxSizing: 'border-box'}}>
        {calls.slice(0, st.depth).map((c, i) => {
          const isTop = i === st.depth - 1;
          const ret = i === st.returning;
          const appear = ease(frame, start + i * stepFrames, 8);
          return (
            <div key={i} style={{height: boxH, borderRadius: 14, border: `3px solid ${ret ? C.green : isTop ? C.red : C.line}`, background: ret ? C.greenSoft : isTop ? C.redSoft : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', opacity: appear, transform: `translateY(${(1 - appear) * -24}px)`}}>
              <span style={{fontFamily: MONO, fontSize: Math.min(32, boxH * 0.45), fontWeight: 700, color: C.ink}}>{c}</span>
              {ret ? <span style={{fontFamily: MONO, fontSize: Math.min(30, boxH * 0.42), fontWeight: 700, color: C.green}}>trả về {returns[i]}</span> : null}
            </div>
          );
        })}
      </div>
      {st.done ? (
        <div style={{marginTop: 18, opacity: finalIn, padding: '10px 22px', borderRadius: 12, background: error ? C.redSoft : C.greenSoft, color: error ? C.red : C.green, fontFamily: MONO, fontSize: 30, fontWeight: 700}}>{error ?? `kết quả = ${result ?? returns[0]}`}</div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* RecursionTree: cây lời gọi fib(n), nút hiện theo thứ tự gọi          */
/* ------------------------------------------------------------------ */

type TreeNode = {k: number; depth: number; x: number; order: number; parent: number; cached: boolean};

/** Dựng cây lời gọi fib(n). memo = true: lời gọi đã có trong bộ nhớ đệm không gọi tiếp (nút lá "cache"). */
export const fibTree = (n: number, memo = false) => {
  const nodes: TreeNode[] = [];
  const seen = new Set<number>();
  let leaf = 0;
  const visit = (k: number, depth: number, parent: number): number => {
    const id = nodes.length;
    const cached = memo && seen.has(k);
    nodes.push({k, depth, x: 0, order: id, parent, cached});
    if (k <= 1 || cached) {
      nodes[id].x = leaf++;
    } else {
      const a = visit(k - 1, depth + 1, id);
      const b = visit(k - 2, depth + 1, id);
      nodes[id].x = (nodes[a].x + nodes[b].x) / 2;
    }
    if (memo) seen.add(k);
    return id;
  };
  visit(n, 0, -1);
  return {nodes, leaves: leaf, depth: Math.max(...nodes.map((d) => d.depth)) + 1};
};

export const RecursionTree: React.FC<{n: number; start: number; stepFrames: number; memo?: boolean; highlight?: number; width?: number; height?: number; fn?: string}> = ({n, start, stepFrames, memo = false, highlight, width = 1400, height = 560, fn = 'fib'}) => {
  const frame = useCurrentFrame();
  const {nodes, leaves, depth} = fibTree(n, memo);
  const shown = frame < start ? 0 : Math.min(nodes.length, 1 + Math.floor((frame - start) / stepFrames));
  const nodeW = Math.min(150, (width / Math.max(leaves, 1)) - 12);
  const nodeH = 58;
  const px = (x: number) => (leaves <= 1 ? width / 2 : 20 + nodeW / 2 + (x / (leaves - 1)) * (width - 40 - nodeW));
  const py = (d: number) => 30 + nodeH / 2 + (depth <= 1 ? 0 : (d / (depth - 1)) * (height - 60 - nodeH));
  const calls = nodes.slice(0, shown).filter((d) => !d.cached).length;
  return (
    <div style={{fontFamily: FONT, display: 'inline-block'}}>
      <svg width={width} height={height} style={{overflow: 'visible', display: 'block'}}>
        {nodes.slice(1, shown).map((d, i) => {
          const p = nodes[d.parent];
          return <line key={`l${i}`} x1={px(p.x)} y1={py(p.depth) + nodeH / 2} x2={px(d.x)} y2={py(d.depth) - nodeH / 2} stroke={C.line} strokeWidth={3} />;
        })}
        {nodes.slice(0, shown).map((d, i) => {
          const cur = i === shown - 1;
          const hot = highlight !== undefined && d.k === highlight && !d.cached;
          const stroke = d.cached ? C.muted : cur ? C.red : hot ? C.red : C.line;
          const fill = d.cached ? C.panel : cur ? C.red : hot ? C.redSoft : '#fff';
          return (
            <g key={i}>
              <rect x={px(d.x) - nodeW / 2} y={py(d.depth) - nodeH / 2} width={nodeW} height={nodeH} rx={14} fill={fill} stroke={stroke} strokeWidth={3} strokeDasharray={d.cached ? '8 6' : undefined} />
              <text x={px(d.x)} y={py(d.depth) + 10} textAnchor="middle" fontFamily={MONO} fontSize={Math.min(28, nodeW / 4.6)} fontWeight={700} fill={cur ? '#fff' : d.cached ? C.muted : C.ink}>{`${fn}(${d.k})`}</text>
            </g>
          );
        })}
      </svg>
      <div style={{marginTop: 14, fontFamily: MONO, fontSize: 30, fontWeight: 700, color: C.red, textAlign: 'center', maxWidth: width, marginLeft: 'auto', marginRight: 'auto'}}>{memo ? `tính thật ${calls} lần, còn lại lấy từ cache` : `số lời gọi = ${calls}`}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* CapacityArray: mảng động, append từng phần tử, đầy thì gấp đôi và chép */
/* ------------------------------------------------------------------ */

/** Trạng thái sau k bước: mỗi append một bước; khi đầy, thêm một bước "chuyển sang vùng nhớ mới". */
export const capacityTimeline = (values: string[], cap0 = 1) => {
  type St = {size: number; cap: number; copying: boolean; copies: number};
  const states: St[] = [{size: 0, cap: cap0, copying: false, copies: 0}];
  let size = 0, cap = cap0, copies = 0;
  for (let i = 0; i < values.length; i++) {
    if (size === cap) {
      copies += size;
      cap *= 2;
      states.push({size, cap, copying: true, copies});
    }
    size += 1;
    states.push({size, cap, copying: false, copies});
  }
  return states;
};

export const CapacityArray: React.FC<{values: string[]; start: number; stepFrames: number; cap0?: number; cell?: number}> = ({values, start, stepFrames, cap0 = 1, cell = 92}) => {
  const frame = useCurrentFrame();
  const states = capacityTimeline(values, cap0);
  const k = frame < start ? 0 : Math.min(states.length - 1, Math.floor((frame - start) / stepFrames));
  const st = states[k];
  const pop = ease(frame, start + k * stepFrames, 8);
  return (
    <div style={{fontFamily: FONT, display: 'inline-block'}}>
      <div style={{display: 'flex', gap: 10, flexWrap: 'wrap', maxWidth: (cell + 10) * 8}}>
        {Array.from({length: st.cap}).map((_, i) => {
          const filled = i < st.size;
          const isNew = !st.copying && i === st.size - 1;
          return (
            <div key={i} style={{width: cell, height: cell * 0.8, borderRadius: 14, border: `3px ${filled ? 'solid' : 'dashed'} ${st.copying && filled ? C.amber : isNew ? C.red : filled ? C.ink : C.line}`, background: st.copying && filled ? C.amberSoft : isNew ? C.redSoft : filled ? '#fff' : C.panel, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.ink, transform: isNew ? `scale(${0.85 + 0.15 * pop})` : undefined}}>{filled ? values[i] : ''}</div>
          );
        })}
      </div>
      <div style={{display: 'flex', gap: 34, marginTop: 22, fontFamily: MONO, fontSize: 30, fontWeight: 700}}>
        <span style={{color: C.ink}}>size = {st.size}</span>
        <span style={{color: C.red}}>capacity = {st.cap}</span>
        <span style={{color: C.amber}}>{st.copying ? `đầy: chép ${st.size} phần tử sang vùng mới` : `đã chép tổng ${st.copies}`}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* ShiftArray: chèn hoặc xóa ở vị trí i, các phần tử phía sau dịch từng ô */
/* ------------------------------------------------------------------ */

export const ShiftArray: React.FC<{cells: string[]; op: 'insert' | 'remove'; index: number; value?: string; start: number; stepFrames: number; cell?: number}> = ({cells, op, index, value = '', start, stepFrames, cell = 104}) => {
  const frame = useCurrentFrame();
  const n = cells.length;
  const moves = op === 'insert' ? n - index : n - index - 1;
  const k = frame < start ? 0 : Math.min(moves + 1, Math.floor((frame - start) / stepFrames));
  let row: (string | null)[] = [...cells];
  let hot = -1;
  if (op === 'insert') {
    row = [...cells, null];
    // dịch từ cuối về: bước j chuyển phần tử n-1-j sang ô n-j
    for (let j = 0; j < Math.min(k, moves); j++) {
      const from = n - 1 - j;
      row[from + 1] = cells[from];
      row[from] = null;
      hot = from + 1;
    }
    if (k > moves) {
      row[index] = value;
      hot = index;
    }
  } else {
    row[index] = null;
    for (let j = 0; j < Math.min(k, moves); j++) {
      const from = index + 1 + j;
      row[from - 1] = cells[from];
      row[from] = null;
      hot = from - 1;
    }
    if (k > moves) {
      row = row.slice(0, n - 1);
    }
  }
  const shifted = Math.min(k, moves);
  return (
    <div style={{fontFamily: FONT, display: 'inline-block'}}>
      <div style={{display: 'flex', gap: 10}}>
        {row.map((c, i) => (
          <div key={i} style={{width: cell, height: cell * 0.75, borderRadius: 14, border: `3px solid ${i === hot ? C.red : c === null ? C.line : C.ink}`, background: i === hot ? C.redSoft : c === null ? C.panel : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.ink}}>{c ?? ''}</div>
        ))}
      </div>
      <div style={{display: 'flex', gap: 10, marginTop: 8}}>
        {row.map((_, i) => <div key={i} style={{width: cell, textAlign: 'center', fontFamily: MONO, fontSize: 20, color: i === index ? C.red : C.muted}}>{i}</div>)}
      </div>
      <div style={{marginTop: 18, fontFamily: MONO, fontSize: 30, fontWeight: 700, color: C.red}}>đã dịch chuyển {shifted} / {moves} phần tử</div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* LinkedChain: danh sách liên kết đơn hoặc đôi, vẽ theo từng trạng thái  */
/* ------------------------------------------------------------------ */

export type ChainState = {
  nodes: string[];          // giá trị các node theo thứ tự từ head
  cur?: number;             // vị trí biến current (-1 hoặc bỏ trống: không vẽ); = nodes.length: current là None
  hot?: number;             // node đang được nói tới (viền đỏ)
  fresh?: number;           // node mới tạo (nền đỏ nhạt, nhô lên)
  gone?: number;            // node vừa bị tách khỏi danh sách (mờ, gạch chéo mũi tên vào)
  head?: boolean;           // vẽ nhãn head (mặc định có)
  tail?: boolean;           // vẽ nhãn tail ở node cuối
  note?: string;            // dòng chú thích dưới hình
};

export const LinkedChain: React.FC<{steps: ChainState[]; start: number; stepFrames: number; doubly?: boolean; cell?: number; gap?: number}> = ({steps, start, stepFrames, doubly = false, cell = 150, gap = 74}) => {
  const frame = useCurrentFrame();
  const k = frame < start ? 0 : Math.min(steps.length - 1, Math.floor((frame - start) / stepFrames));
  const st = steps[k];
  const pop = ease(frame, start + k * stepFrames, 8);
  const h = 84;
  const n = st.nodes.length;
  const unit = cell + gap;
  const width = Math.max(1, n) * unit + 120;
  const top = 64;
  const showHead = st.head !== false;
  return (
    <div style={{fontFamily: FONT, display: 'inline-block'}}>
      <div style={{position: 'relative', width, height: top + h + 70}}>
        {showHead && (
          <div style={{position: 'absolute', left: 0, top: 0, width: cell, textAlign: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.red}}>head ↓</div>
        )}
        {st.tail && n > 0 && (
          <div style={{position: 'absolute', left: (n - 1) * unit, top: 0, width: cell, textAlign: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.sky}}>tail ↓</div>
        )}
        {st.nodes.map((v, i) => {
          const isHot = i === st.hot, isFresh = i === st.fresh, isGone = i === st.gone;
          const border = isGone ? C.line : isHot || isFresh ? C.red : C.ink;
          const bg = isFresh ? C.redSoft : isGone ? C.panel : '#fff';
          const lift = isFresh ? -14 * (1 - pop) : 0;
          return (
            <div key={i} style={{position: 'absolute', left: i * unit, top: top + lift, width: cell, height: h, borderRadius: 14, border: `3px solid ${border}`, background: bg, display: 'flex', opacity: isGone ? 0.45 : 1, overflow: 'hidden'}}>
              {doubly && <div style={{width: 26, borderRight: `2px solid ${C.line}`, background: C.panel}} />}
              <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.ink}}>{v}</div>
              <div style={{width: 34, borderLeft: `2px solid ${C.line}`, background: C.panel, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{width: 10, height: 10, borderRadius: 5, background: C.ink}} />
              </div>
            </div>
          );
        })}
        <svg width={width} height={top + h + 10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {st.nodes.map((_, i) => {
            const x1 = i * unit + cell - 17, x2 = (i + 1) * unit - 4;
            const y = top + (doubly ? h * 0.36 : h / 2);
            const cut = i + 1 === st.gone || i === st.gone;
            const color = cut ? C.line : C.ink;
            return (
              <g key={i}>
                <line x1={x1} y1={y} x2={x2 - 8} y2={y} stroke={color} strokeWidth={3} strokeDasharray={cut ? '6 6' : undefined} />
                <polygon points={`${x2},${y} ${x2 - 12},${y - 7} ${x2 - 12},${y + 7}`} fill={color} />
                {doubly && i < n - 1 && (
                  <g>
                    <line x1={(i + 1) * unit + 13} y1={top + h * 0.7} x2={i * unit + cell + 12} y2={top + h * 0.7} stroke={color} strokeWidth={3} strokeDasharray={cut ? '6 6' : undefined} />
                    <polygon points={`${i * unit + cell + 4},${top + h * 0.7} ${i * unit + cell + 16},${top + h * 0.7 - 7} ${i * unit + cell + 16},${top + h * 0.7 + 7}`} fill={color} />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
        <div style={{position: 'absolute', left: n * unit, top: top + h / 2 - 20, fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.muted}}>None</div>
        {st.cur !== undefined && st.cur >= 0 && (
          <div style={{position: 'absolute', left: Math.min(st.cur, n) * unit, top: top + h + 14, width: cell, textAlign: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.green}}>↑ current</div>
        )}
      </div>
      {st.note && <div style={{marginTop: 6, fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.red}}>{st.note}</div>}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* StackPile: ngăn xếp dựng đứng, đỉnh ở trên; QueueLine: hàng đợi ngang */
/* ------------------------------------------------------------------ */

export type PileState = {
  items: string[];          // từ đáy lên đỉnh (stack) hoặc từ đầu đến cuối hàng (queue)
  fresh?: boolean;          // phần tử vừa thêm (đỉnh của stack, cuối của queue) tô đỏ nhạt
  out?: string;             // giá trị vừa lấy ra, vẽ tách bên cạnh
  note?: string;            // chú thích dưới hình
};

const pileStep = (steps: PileState[], frame: number, start: number, stepFrames: number) =>
  frame < start ? 0 : Math.min(steps.length - 1, Math.floor((frame - start) / stepFrames));

export const StackPile: React.FC<{steps: PileState[]; start: number; stepFrames: number; cell?: number; label?: string}> = ({steps, start, stepFrames, cell = 230, label}) => {
  const frame = useCurrentFrame();
  const k = pileStep(steps, frame, start, stepFrames);
  const st = steps[k];
  const pop = ease(frame, start + k * stepFrames, 8);
  const h = 66;
  const n = st.items.length;
  return (
    <div style={{fontFamily: FONT, display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start'}}>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 34}}>
        <div style={{display: 'flex', flexDirection: 'column-reverse', gap: 8, padding: '10px 12px', minHeight: h * 4 + 40, width: cell + 24, borderLeft: `4px solid ${C.ink}`, borderRight: `4px solid ${C.ink}`, borderBottom: `4px solid ${C.ink}`, borderRadius: '0 0 14px 14px', justifyContent: 'flex-start'}}>
          {st.items.map((v, i) => {
            const top = i === n - 1;
            const isFresh = top && st.fresh;
            return (
              <div key={i} style={{height: h, borderRadius: 12, border: `3px solid ${top ? C.red : C.ink}`, background: isFresh ? C.redSoft : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.ink, transform: isFresh ? `translateY(${-18 * (1 - pop)}px)` : undefined}}>{v}</div>
            );
          })}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 12}}>
          {n > 0 && <div style={{fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.red}}>← đỉnh</div>}
          {st.out !== undefined && (
            <div style={{opacity: pop, fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.green, border: `3px dashed ${C.green}`, borderRadius: 12, padding: '10px 18px', background: C.greenSoft}}>lấy ra: {st.out}</div>
          )}
        </div>
      </div>
      {label && <div style={{marginTop: 10, fontFamily: MONO, fontSize: 24, color: C.muted}}>{label}</div>}
      {st.note && <div style={{marginTop: 8, fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.red}}>{st.note}</div>}
    </div>
  );
};

export const QueueLine: React.FC<{steps: PileState[]; start: number; stepFrames: number; cell?: number}> = ({steps, start, stepFrames, cell = 150}) => {
  const frame = useCurrentFrame();
  const k = pileStep(steps, frame, start, stepFrames);
  const st = steps[k];
  const pop = ease(frame, start + k * stepFrames, 8);
  const h = 80;
  const n = st.items.length;
  return (
    <div style={{fontFamily: FONT, display: 'inline-flex', flexDirection: 'column'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        {st.out !== undefined && (
          <div style={{opacity: pop, fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.green, border: `3px dashed ${C.green}`, borderRadius: 12, padding: '10px 16px', background: C.greenSoft}}>ra: {st.out}</div>
        )}
        <div style={{display: 'flex', gap: 10, padding: 12, minWidth: cell * 3, borderTop: `4px solid ${C.ink}`, borderBottom: `4px solid ${C.ink}`}}>
          {st.items.map((v, i) => {
            const last = i === n - 1;
            const isFresh = last && st.fresh;
            return (
              <div key={i} style={{width: cell, height: h, borderRadius: 12, border: `3px solid ${i === 0 ? C.green : last ? C.red : C.ink}`, background: isFresh ? C.redSoft : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.ink, transform: isFresh ? `translateX(${24 * (1 - pop)}px)` : undefined}}>{v}</div>
            );
          })}
        </div>
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8, fontFamily: MONO, fontSize: 24, fontWeight: 700}}>
        <span style={{color: C.green}}>{n > 0 ? '↑ đầu hàng (lấy ra)' : ''}</span>
        <span style={{color: C.red}}>{n > 0 ? 'cuối hàng (thêm vào) ↑' : ''}</span>
      </div>
      {st.note && <div style={{marginTop: 8, fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.red}}>{st.note}</div>}
    </div>
  );
};
