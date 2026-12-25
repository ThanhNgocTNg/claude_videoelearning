import React from 'react';
import {Freeze, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, HEAD, MONO, SHADOW, SHADOW_HOT} from './theme';
import {Appear, Card, ease} from './ui';

/* =====================================================================
   Bộ hình cho môn Quản trị kinh doanh (QTKD) · dùng với bộ máy KS26.
   Chép tệp này vào <engine>/src/lib/biz.tsx, rồi trong scenes.tsx:
       import {Matrix2x2, Funnel, FlowSteps, KpiTile, BarChart, ...} from '../lib/biz';
   Quy tắc như mọi khối của bộ máy: hàm thuần của frame, không state, không setTimeout,
   không thư viện ngoài, màu chỉ lấy từ C.* (trừ bảng màu nhận diện khai báo ở đầu scenes.tsx).
   Mọi mốc `at` là số frame, lấy từ at('cụm từ') của useScene().
   ===================================================================== */

export type Tone = 'plain' | 'hot' | 'ok' | 'warn' | 'info' | 'dim';
export const TONE: Record<Tone, {bd: string; bg: string; fg: string}> = {
  plain: {bd: C.line, bg: C.card, fg: C.ink},
  hot: {bd: C.red, bg: C.redSoft, fg: C.red},
  ok: {bd: C.green, bg: C.greenSoft, fg: C.green},
  warn: {bd: C.amber, bg: C.amberSoft, fg: C.amber},
  info: {bd: C.sky, bg: C.skySoft, fg: C.sky},
  dim: {bd: C.line, bg: C.panel, fg: C.muted},
};

const NEVER = 1e9;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Số kiểu Việt Nam: 1.250.000 · 4,2 */
export const fmtVN = (n: number, digits = 0) =>
  n.toLocaleString('vi-VN', {minimumFractionDigits: digits, maximumFractionDigits: digits});

/** Giá trị chạy từ 0 tới `to` trong `len` frame kể từ `at` (bộ đếm KPI, doanh thu...). */
export const countUp = (frame: number, at: number, to: number, len = 30) =>
  interpolate(frame, [at, at + len], [0, to], clamp);

/** Chỉ số pha hiện tại khi có nhiều mốc tăng dần: -1 trước mốc đầu. */
export const phaseOf = (frame: number, ts: number[]) => ts.filter((t) => frame >= t).length - 1;

/* ---------------- Nhãn tính chất của dữ liệu (bắt buộc với tình huống, số liệu giả định) ---------------- */
export type Nature = 'gia_dinh' | 'minh_hoa' | 'nguon' | 'quan_sat' | 'gia_thuyet' | 'du_kien';
const NATURE: Record<Nature, {label: string; tone: Tone}> = {
  gia_dinh: {label: 'Tình huống giả định', tone: 'warn'},
  minh_hoa: {label: 'Số liệu minh họa', tone: 'warn'},
  nguon: {label: 'Nguồn', tone: 'info'},
  quan_sat: {label: 'Đã quan sát', tone: 'ok'},
  gia_thuyet: {label: 'Giả thuyết cần kiểm chứng', tone: 'warn'},
  du_kien: {label: 'Kết quả dự kiến', tone: 'info'},
};
export const NatureTag: React.FC<{kind: Nature; text?: string; size?: number}> = ({kind, text, size = 20}) => {
  const n = NATURE[kind];
  const t = TONE[n.tone];
  return (
    <span style={{display: 'inline-block', alignSelf: 'flex-start', padding: '5px 14px', borderRadius: 999, background: t.bg, color: t.fg, border: `2px solid ${t.bd}`, fontFamily: MONO, fontSize: size, fontWeight: 700, whiteSpace: 'nowrap'}}>
      {n.label}{text ? ` · ${text}` : ''}
    </span>
  );
};

/* ---------------- Nhân vật phẳng (giữ cùng màu áo qua cả môn) ---------------- */
export const Person: React.FC<{name: string; role?: string; color: string; hair?: string; long?: boolean; size?: number}> = ({name, role, color, hair = '#2b2326', long = false, size = 1}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 170 * size, flexShrink: 0}}>
    <svg width={90 * size} height={116 * size} viewBox="0 0 90 116">
      {long && <rect x="22" y="14" width="46" height="46" rx="20" fill={hair} />}
      <circle cx="45" cy="32" r="20" fill="#f1d2bd" />
      <path d={long ? 'M25 30 Q45 2 65 30 Q60 16 45 15 Q30 16 25 30 Z' : 'M25 28 Q45 4 65 28 Q58 14 45 14 Q32 14 25 28 Z'} fill={hair} />
      <rect x="15" y="58" width="60" height="56" rx="24" fill={color} />
    </svg>
    <div style={{fontSize: 22 * Math.max(1, size * 0.9), fontWeight: 700, color: C.ink, textAlign: 'center', lineHeight: 1.2, whiteSpace: 'nowrap'}}>{name}</div>
    {role && <div style={{fontSize: 20, color: C.muted, textAlign: 'center', lineHeight: 1.2, whiteSpace: 'nowrap'}}>{role}</div>}
  </div>
);

/** Bong bóng lời của nhân vật (câu hỏi, yêu cầu). */
export const Speech: React.FC<{children: React.ReactNode; tone?: Tone; size?: number; maxWidth?: number}> = ({children, tone = 'info', size = 28, maxWidth = 900}) => {
  const t = TONE[tone];
  return (
    <div style={{position: 'relative', maxWidth, background: t.bg, border: `3px solid ${t.bd}`, borderRadius: 24, padding: '18px 28px', fontSize: size, fontWeight: 700, color: t.fg, lineHeight: 1.35}}>
      <span style={{position: 'absolute', left: -18, top: 26, width: 0, height: 0, borderTop: '12px solid transparent', borderBottom: '12px solid transparent', borderRight: `18px solid ${t.bd}`}} />
      {children}
    </div>
  );
};

/* ---------------- Thẻ chỉ số KPI có bộ đếm chạy ---------------- */
export const KpiTile: React.FC<{label: string; value: number; unit?: string; at: number; digits?: number; tone?: Tone; delta?: string; deltaTone?: Tone; note?: string; width?: number; h?: number}> =
  ({label, value, unit = '', at, digits = 0, tone = 'plain', delta, deltaTone = 'ok', note, width = 380, h}) => {
  const frame = useCurrentFrame();
  const v = countUp(frame, at, value, 30);
  const t = TONE[tone];
  const d = TONE[deltaTone];
  const sp = useSpringIn(at, 11, 150);
  const o = Math.min(1, sp * 1.5);
  return (
    <div style={{width, minHeight: h, opacity: o, transform: `translateY(${(1 - sp) * 40}px) scale(${0.85 + 0.15 * sp})`, background: t.bg, border: `2px solid ${t.bd}`, borderRadius: 24, padding: '24px 28px', boxShadow: tone === 'plain' ? SHADOW : SHADOW_HOT, boxSizing: 'border-box'}}>
      <div style={{fontFamily: MONO, fontSize: 22, fontWeight: 600, color: tone === 'plain' ? C.muted : t.fg, letterSpacing: '0.06em', textTransform: 'uppercase'}}>{label}</div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 10}}>
        <span style={{fontFamily: HEAD, fontSize: 60, fontWeight: 700, color: tone === 'plain' ? C.ink : t.fg, letterSpacing: '-0.03em'}}>{fmtVN(v, digits)}</span>
        {unit && <span style={{fontSize: 28, fontWeight: 600, color: C.text}}>{unit}</span>}
      </div>
      {delta && <div style={{display: 'inline-block', marginTop: 10, padding: '4px 14px', borderRadius: 999, background: d.bg, color: d.fg, fontFamily: MONO, fontSize: 22, fontWeight: 700, opacity: ease(frame, at + 30, 10)}}>{delta}</div>}
      {note && <div style={{fontSize: 20, color: C.muted, marginTop: 10, lineHeight: 1.3}}>{note}</div>}
    </div>
  );
};

/* ---------------- Ma trận 2 x 2: SWOT, BCG, Ansoff, Eisenhower, ma trận rủi ro ---------------- */
export type Quad = {title: string; lines?: string[]; tone?: Tone; at?: number};
/** quads theo thứ tự: trên trái, trên phải, dưới trái, dưới phải. hot: ô đang nói. */
export const Matrix2x2: React.FC<{quads: Quad[]; xAxis?: [string, string]; yAxis?: [string, string]; xLabel?: string; yLabel?: string; hot?: number; w?: number; h?: number; fs?: number}> =
  ({quads, xAxis, yAxis, xLabel, yLabel, hot = -1, w = 1180, h = 560, fs = 26}) => {
  const frame = useCurrentFrame();
  const axisW = yAxis || yLabel ? 150 : 0;
  const axisH = xAxis || xLabel ? 70 : 0;
  const cw = (w - axisW - 14) / 2;
  const ch = (h - axisH - 14) / 2;
  return (
    <div style={{position: 'relative', width: w, height: h, margin: '0 auto'}}>
      {yAxis && yAxis.map((lb, r) => (
        <div key={lb} style={{position: 'absolute', left: 0, width: axisW - 18, top: r * (ch + 14), height: ch, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'right', fontSize: 24, fontWeight: 700, color: C.sky, lineHeight: 1.2}}>{lb}</div>
      ))}
      {yLabel && <div style={{position: 'absolute', left: 0, width: axisW - 18, top: ch - 6, textAlign: 'right', fontFamily: MONO, fontSize: 20, color: C.muted}}>{yLabel}</div>}
      <div style={{position: 'absolute', left: axisW, top: 0, display: 'grid', gridTemplateColumns: `${cw}px ${cw}px`, gridTemplateRows: `${ch}px ${ch}px`, gap: 14}}>
        {quads.slice(0, 4).map((q, i) => {
          const tone = TONE[i === hot ? 'hot' : q.tone ?? 'plain'];
          const o = q.at === undefined ? 1 : ease(frame, q.at, 12);
          return (
            <div key={i} style={{opacity: o, transform: `scale(${0.96 + 0.04 * o})`, background: tone.bg, border: `3px solid ${tone.bd}`, borderRadius: 22, padding: '20px 26px', boxSizing: 'border-box', boxShadow: i === hot ? SHADOW_HOT : 'none', overflow: 'hidden'}}>
              <div style={{fontFamily: HEAD, fontSize: fs + 8, fontWeight: 700, color: tone.fg === C.ink ? C.ink : tone.fg, letterSpacing: '-0.02em'}}>{q.title}</div>
              {(q.lines ?? []).map((l) => <div key={l} style={{fontSize: fs, color: C.text, lineHeight: 1.35, marginTop: 8}}>{l}</div>)}
            </div>
          );
        })}
      </div>
      {xAxis && xAxis.map((lb, c) => (
        <div key={lb} style={{position: 'absolute', left: axisW + c * (cw + 14), width: cw, top: h - axisH + 12, textAlign: 'center', fontSize: 24, fontWeight: 700, color: C.sky}}>{lb}</div>
      ))}
      {xLabel && <div style={{position: 'absolute', left: axisW, right: 0, top: h - 26, textAlign: 'center', fontFamily: MONO, fontSize: 20, color: C.muted}}>{xLabel}</div>}
    </div>
  );
};

/* ---------------- Phễu: phễu bán hàng, phễu marketing, phễu tuyển dụng ---------------- */
export type Stage = {label: string; value: number; at?: number; tone?: Tone};
/** Bề rộng mỗi tầng tỉ lệ với căn bậc hai giá trị để tầng nhỏ vẫn đọc được; tỉ lệ chuyển đổi ghi bên phải. */
export const Funnel: React.FC<{stages: Stage[]; unit?: string; w?: number; rowH?: number; showRate?: boolean; hot?: number}> = ({stages, unit = '', w = 1000, rowH = 92, showRate = true, hot = -1}) => {
  const frame = useCurrentFrame();
  const max = Math.max(...stages.map((s) => s.value), 1);
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center'}}>
      {stages.map((s, i) => {
        const o = s.at === undefined ? 1 : ease(frame, s.at, 14);
        const bw = Math.max(0.28, Math.sqrt(s.value / max)) * w;
        const tone = TONE[i === hot ? 'hot' : s.tone ?? (i === stages.length - 1 ? 'ok' : 'info')];
        const rate = i > 0 && stages[i - 1].value > 0 ? (100 * s.value) / stages[i - 1].value : null;
        return (
          <div key={s.label} style={{display: 'flex', alignItems: 'center', gap: 24, opacity: o}}>
            <div style={{width: w, display: 'flex', justifyContent: 'center'}}>
              <div style={{width: Math.max(500, bw) * (0.6 + 0.4 * o), height: rowH, background: tone.bg, border: `3px solid ${tone.bd}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', boxSizing: 'border-box'}}>
                <span style={{fontSize: 26, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', marginRight: 20}}>{s.label}</span>
                <span style={{fontFamily: MONO, fontSize: 28, fontWeight: 800, color: tone.fg, whiteSpace: 'nowrap'}}>{fmtVN(s.value)}{unit ? ` ${unit}` : ''}</span>
              </div>
            </div>
            {showRate && <div style={{width: 150, fontFamily: MONO, fontSize: 24, fontWeight: 700, color: C.amber}}>{rate === null ? '' : `${fmtVN(rate, rate < 10 ? 1 : 0)}%`}</div>}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- Chuỗi bước: quy trình, chuỗi giá trị, hành trình khách hàng ---------------- */
export type Step = {title: string; sub?: string; at?: number; tone?: Tone};
export const FlowSteps: React.FC<{steps: Step[]; active?: number; numbered?: boolean; loop?: string; boxW?: number; fs?: number}> = ({steps, active = -1, numbered = true, loop, boxW, fs = 26}) => {
  const frame = useCurrentFrame();
  const n = steps.length;
  const bw = boxW ?? Math.min(330, Math.floor((1680 - (n - 1) * 56) / n));
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
      <div style={{display: 'flex', alignItems: 'stretch'}}>
        {steps.map((s, i) => {
          const o = s.at === undefined ? 1 : ease(frame, s.at, 12);
          const tone = TONE[i === active ? 'hot' : s.tone ?? 'plain'];
          return (
            <React.Fragment key={s.title}>
              {i > 0 && (
                <div style={{width: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o}}>
                  <svg width="44" height="24" viewBox="0 0 44 24"><path d="M2 12 H34 M26 4 L36 12 L26 20" stroke={C.ink} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
              )}
              <div style={{width: bw, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: tone.bg, border: `3px solid ${tone.bd}`, borderRadius: 20, padding: '18px 20px', boxSizing: 'border-box', boxShadow: i === active ? SHADOW_HOT : SHADOW}}>
                {numbered && <div style={{width: 42, height: 42, borderRadius: 999, background: i === active ? C.red : C.ink, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10}}>{i + 1}</div>}
                <div style={{fontFamily: HEAD, fontSize: fs + 2, fontWeight: 700, color: C.ink, lineHeight: 1.2}}>{s.title}</div>
                {s.sub && <div style={{fontSize: fs - 4, color: C.text, lineHeight: 1.35, marginTop: 8}}>{s.sub}</div>}
              </div>
            </React.Fragment>
          );
        })}
      </div>
      {loop && (
        <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, fontWeight: 700, color: C.sky}}>
          <svg width="60" height="24" viewBox="0 0 60 24"><path d="M56 12 H8 M16 4 L6 12 L16 20" stroke={C.sky} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {loop}
        </div>
      )}
    </div>
  );
};

/* ---------------- Biểu đồ cột ---------------- */
export type Bar = {label: string; value: number; at?: number; tone?: Tone; text?: string};
export const BarChart: React.FC<{bars: Bar[]; max?: number; unit?: string; h?: number; barW?: number; gap?: number; digits?: number; hot?: number; target?: {value: number; label: string}}> =
  ({bars, max, unit = '', h = 420, barW = 130, gap = 46, digits = 0, hot = -1, target}) => {
  const frame = useCurrentFrame();
  const m = max ?? Math.max(...bars.map((b) => b.value), target?.value ?? 0, 1);
  const width = bars.length * barW + (bars.length - 1) * gap;
  return (
    <div style={{position: 'relative', width, margin: '0 auto', paddingTop: 50}}>
      <div style={{position: 'relative', height: h, display: 'flex', alignItems: 'flex-end', gap, borderBottom: `3px solid ${C.ink}`}}>
        {target && (
          <div style={{position: 'absolute', left: -20, right: -20, bottom: (target.value / m) * h, borderTop: `3px dashed ${C.amber}`}}>
            <span style={{position: 'absolute', right: 0, top: -34, fontSize: 22, fontWeight: 700, color: C.amber, background: C.bg, padding: '0 6px'}}>{target.label}</span>
          </div>
        )}
        {bars.map((b, i) => {
          const g = b.at === undefined ? 1 : ease(frame, b.at, 18);
          const tone = TONE[i === hot ? 'hot' : b.tone ?? 'info'];
          const bh = (b.value / m) * h * g;
          return (
            <div key={b.label} style={{width: barW, position: 'relative', height: '100%', display: 'flex', alignItems: 'flex-end'}}>
              <div style={{width: '100%', height: bh, background: tone.bd, borderRadius: '10px 10px 0 0'}} />
              <div style={{position: 'absolute', left: -20, right: -20, bottom: bh + 8, textAlign: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 800, color: tone.fg === C.ink ? C.ink : tone.fg, opacity: g, whiteSpace: 'nowrap'}}>
                {b.text ?? `${fmtVN(b.value * g, digits)}${unit ? ` ${unit}` : ''}`}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', gap, marginTop: 10}}>
        {bars.map((b) => <div key={b.label} style={{width: barW, textAlign: 'center', fontSize: 22, fontWeight: 600, color: C.text, lineHeight: 1.25}}>{b.label}</div>)}
      </div>
    </div>
  );
};

/* ---------------- Đường xu hướng theo kỳ (tháng, quý, năm) ---------------- */
export type Series = {name: string; values: number[]; tone?: Tone};
export const TrendLine: React.FC<{periods: string[]; series: Series[]; at: number; len?: number; max?: number; min?: number; unit?: string; w?: number; h?: number; mark?: number; markLabel?: string}> =
  ({periods, series, at, len = 60, max, min = 0, unit = '', w = 1300, h = 420, mark, markLabel}) => {
  const frame = useCurrentFrame();
  const all = series.flatMap((s) => s.values);
  const hi = max ?? Math.max(...all) * 1.1;
  const padL = 110;
  const padB = 50;
  const padR = 130; // chỗ cho nhãn giá trị cuối đường và nhãn mốc
  const pw = w - padL - padR;
  const ph = h - padB - 20;
  const x = (i: number) => padL + (periods.length === 1 ? pw / 2 : (i * pw) / (periods.length - 1));
  const y = (v: number) => 20 + ph - ((v - min) / (hi - min)) * ph;
  const p = interpolate(frame, [at, at + len], [0, 1], clamp);
  const shown = p * (periods.length - 1);
  const ticks = [min, min + (hi - min) / 2, hi];
  return (
    <div style={{position: 'relative', width: w, margin: '0 auto'}}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke={C.line} strokeWidth={2} />
            <text x={padL - 14} y={y(t) + 8} textAnchor="end" fontFamily={MONO} fontSize={20} fill={C.muted}>{fmtVN(t)}</text>
          </g>
        ))}
        {periods.map((pd, i) => <text key={pd} x={x(i)} y={h - 14} textAnchor="middle" fontFamily={FONT} fontSize={22} fontWeight={600} fill={C.text}>{pd}</text>)}
        {mark !== undefined && (
          <g>
            <line x1={x(mark)} x2={x(mark)} y1={20} y2={20 + ph} stroke={C.amber} strokeWidth={3} strokeDasharray="8 8" />
            {markLabel && <text x={x(mark) + 10} y={44} fontFamily={FONT} fontSize={22} fontWeight={700} fill={C.amber}>{markLabel}</text>}
          </g>
        )}
        {series.map((s) => {
          const col = TONE[s.tone ?? 'hot'].bd;
          const pts: string[] = [];
          for (let i = 0; i < s.values.length; i++) {
            if (i <= shown) pts.push(`${x(i)},${y(s.values[i])}`);
            else if (i - 1 < shown) {
              const f = shown - (i - 1);
              const v = s.values[i - 1] + f * (s.values[i] - s.values[i - 1]);
              pts.push(`${x(i - 1 + f)},${y(v)}`);
            }
          }
          const lastI = Math.min(s.values.length - 1, Math.floor(shown));
          return (
            <g key={s.name}>
              <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
              {s.values.map((v, i) => (i <= shown ? <circle key={i} cx={x(i)} cy={y(v)} r={7} fill={col} /> : null))}
              {p > 0 && <text x={x(lastI) + 12} y={y(s.values[lastI]) - 12} fontFamily={MONO} fontSize={22} fontWeight={800} fill={col}>{fmtVN(s.values[lastI])}{unit ? ` ${unit}` : ''}</text>}
            </g>
          );
        })}
      </svg>
      {series.length > 1 && (
        <div style={{display: 'flex', gap: 28, justifyContent: 'center', marginTop: 6}}>
          {series.map((s) => (
            <span key={s.name} style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 600, color: C.text}}>
              <span style={{width: 28, height: 6, borderRadius: 3, background: TONE[s.tone ?? 'hot'].bd, display: 'block'}} />{s.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------------- Tháp nhiều tầng: Maslow, cấp quản trị, kim tự tháp mục tiêu ---------------- */
export type Level = {title: string; sub?: string; at?: number; tone?: Tone};
/** levels từ đỉnh xuống đáy. */
export const Pyramid: React.FC<{levels: Level[]; w?: number; rowH?: number; hot?: number}> = ({levels, w = 1000, rowH = 96, hot = -1}) => {
  const frame = useCurrentFrame();
  const n = levels.length;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
      {levels.map((lv, i) => {
        const o = lv.at === undefined ? 1 : ease(frame, lv.at, 12);
        const lw = w * (0.34 + (0.66 * (i + 1)) / n);
        const tone = TONE[i === hot ? 'hot' : lv.tone ?? 'plain'];
        return (
          <div key={lv.title} style={{width: lw, height: rowH, opacity: o, background: tone.bg, border: `3px solid ${tone.bd}`, borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', padding: '0 20px', textAlign: 'center'}}>
            <div style={{fontFamily: HEAD, fontSize: 28, fontWeight: 700, color: tone.fg === C.ink ? C.ink : tone.fg, lineHeight: 1.15}}>{lv.title}</div>
            {lv.sub && <div style={{fontSize: 21, color: C.text, lineHeight: 1.25}}>{lv.sub}</div>}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- Bảng so sánh (phương án, đối thủ, kênh bán) ---------------- */
export const CompareTable: React.FC<{head: string[]; rows: string[][]; rowAt?: number[]; hotRow?: number; hotCol?: number; colW?: number[]; fs?: number}> =
  ({head, rows, rowAt = [], hotRow = -1, hotCol = -1, colW, fs = 28}) => {
  const frame = useCurrentFrame();
  const widths = colW ?? head.map((_, i) => (i === 0 ? 380 : 300));
  const cell = (w: number, extra: React.CSSProperties = {}): React.CSSProperties => ({width: w, padding: '12px 20px', boxSizing: 'border-box', ...extra});
  return (
    <div style={{display: 'inline-block', border: `2px solid ${C.line}`, borderRadius: 18, overflow: 'hidden', background: C.card, boxShadow: SHADOW}}>
      <div style={{display: 'flex', background: C.ink}}>
        {head.map((hd, j) => <div key={hd} style={cell(widths[j], {fontSize: fs - 2, fontWeight: 700, color: j === hotCol ? '#ffb3b3' : '#fff'})}>{hd}</div>)}
      </div>
      {rows.map((r, i) => {
        const o = rowAt[i] === undefined ? 1 : ease(frame, rowAt[i], 12);
        const hotR = i === hotRow;
        return (
          <div key={i} style={{display: 'flex', opacity: o, background: hotR ? C.redSoft : i % 2 ? C.panel : C.card, borderTop: `2px solid ${hotR ? C.red : C.line}`}}>
            {r.map((c, j) => <div key={j} style={cell(widths[j], {fontSize: fs, fontWeight: j === 0 || hotR ? 700 : 500, color: j === hotCol ? C.red : C.ink, lineHeight: 1.3})}>{c}</div>)}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- Mốc thời gian (lịch sử, lộ trình, kế hoạch) ---------------- */
export type Milestone = {when: string; title: string; at?: number; tone?: Tone};
export const Timeline: React.FC<{items: Milestone[]; w?: number; hot?: number}> = ({items, w = 1600, hot = -1}) => {
  const frame = useCurrentFrame();
  const n = items.length;
  const step = n > 1 ? w / (n - 1) : 0;
  return (
    <div style={{position: 'relative', width: w + 200, height: 280, margin: '0 auto'}}>
      <div style={{position: 'absolute', left: 100, width: w, top: 120, height: 6, background: C.line, borderRadius: 3}} />
      {items.map((it, i) => {
        const o = it.at === undefined ? 1 : ease(frame, it.at, 12);
        const tone = TONE[i === hot ? 'hot' : it.tone ?? 'info'];
        const up = i % 2 === 0;
        return (
          <div key={it.when + it.title} style={{position: 'absolute', left: 100 + i * step - 100, width: 200, top: 0, height: 280, opacity: o}}>
            <div style={{position: 'absolute', left: 84, top: 107, width: 32, height: 32, borderRadius: 999, background: tone.bd, border: `5px solid ${C.bg}`, boxSizing: 'border-box'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: up ? 0 : 160, textAlign: 'center'}}>
              <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 800, color: tone.fg}}>{it.when}</div>
              <div style={{fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.25, marginTop: 4}}>{it.title}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- Công thức kinh doanh có ví dụ số dưới từng thành phần ---------------- */
export type Term = {name?: string; value?: string; op?: string; tone?: Tone; at?: number};
/** Ví dụ: [{name:'Lợi nhuận', value:'30 triệu', tone:'ok'}, {op:'='}, {name:'Doanh thu', value:'120 triệu'}, {op:'−'}, {name:'Chi phí', value:'90 triệu'}] */
export const Formula: React.FC<{terms: Term[]; fs?: number}> = ({terms, fs = 34}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 22}}>
      {terms.map((t, i) => {
        const o = t.at === undefined ? 1 : ease(frame, t.at, 12);
        if (t.op) return <div key={i} style={{fontFamily: HEAD, fontSize: fs + 14, fontWeight: 700, color: C.muted, opacity: o, paddingTop: 10}}>{t.op}</div>;
        const tone = TONE[t.tone ?? 'plain'];
        return (
          <div key={i} style={{opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
            <div style={{background: tone.bg, border: `3px solid ${tone.bd}`, borderRadius: 18, padding: '14px 26px', fontFamily: HEAD, fontSize: fs, fontWeight: 700, color: tone.fg === C.ink ? C.ink : tone.fg, whiteSpace: 'nowrap'}}>{t.name}</div>
            {t.value && <div style={{fontFamily: MONO, fontSize: fs - 6, fontWeight: 800, color: C.sky, whiteSpace: 'nowrap', opacity: t.at === undefined ? 1 : ease(frame, t.at + 18, 10)}}>{t.value}</div>}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- Danh sách ý đánh số (ba ý tổng kết, ba việc sẽ làm) ---------------- */
export const NumberedPoints: React.FC<{points: {text: string; at: number}[]; fs?: number; active?: number}> = ({points, fs = 30, active = -1}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
    {points.map((p, i) => (
      <Appear key={p.text} at={p.at}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <div style={{width: 52, height: 52, borderRadius: 999, background: i === active ? C.red : C.ink, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
          <div style={{fontSize: fs, fontWeight: 700, color: C.ink, lineHeight: 1.3}}>{p.text}</div>
        </div>
      </Appear>
    ))}
  </div>
);

/* ---------------- Ảnh quay thật công cụ (Sheets, Excel, Canva, CRM, quảng cáo...) ---------------- */
export type ShotTag = 'obs' | 'fix' | 'hyp' | 'case';
const SHOT_TAGS: Record<ShotTag, {label: string; tone: Tone}> = {
  obs: {label: 'Đã quan sát', tone: 'ok'},
  fix: {label: 'Cách làm', tone: 'info'},
  hyp: {label: 'Giả thuyết cần kiểm chứng', tone: 'warn'},
  case: {label: 'Kết quả theo bài đọc', tone: 'hot'},
};
export type Rect = [number, number, number, number];
/** k: tên ảnh trong voice/real/<k>.jpg · t: frame bắt đầu · c: [x, y, rộng] vùng cắt trên ảnh gốc · rects: khung đỏ nhấn (toạ độ ảnh gốc). */
export type Shot = {k: string; t: number; tag: ShotTag; text: string; c: [number, number, number]; rects?: Rect[]; chips?: string[]; label?: string; click?: [number, number]};
/**
 * Cửa sổ ảnh chụp màn hình thật bên trái (ảnh sau phủ ảnh trước, phóng vào vùng đang nói), thẻ ghi chú bên phải.
 * Ảnh đặt trong thư mục voice/real/ của lesson vì voice/ là public-dir khi dựng. Ảnh gốc mặc định 1568 x 726.
 */
export const Demo: React.FC<{shots: Shot[]; tool: string; footnote?: string; srcW?: number; srcH?: number; winW?: number; winH?: number}> =
  ({shots, tool, footnote, srcW = 1568, srcH = 726, winW = 1100, winH = 560}) => {
  const frame = useCurrentFrame();
  const cur = shots.reduce((a, s, i) => (frame >= s.t ? i : a), 0);
  const nextT = (i: number) => (i + 1 < shots.length ? shots[i + 1].t : NEVER);
  return (
    <div style={{display: 'flex', gap: 36, alignItems: 'flex-start', width: 1600}}>
      <div style={{width: winW, flexShrink: 0}}>
        <div style={{background: C.codeHead, borderRadius: '18px 18px 0 0', padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 14}}>
          <span style={{display: 'flex', gap: 8}}>{[C.red, C.amber, C.green].map((c) => <span key={c} style={{width: 14, height: 14, borderRadius: 999, background: c, display: 'block'}} />)}</span>
          <span style={{fontFamily: MONO, fontSize: 20, color: '#d9d4d4'}}>{tool}</span>
        </div>
        <div style={{position: 'relative', width: winW, height: winH, background: '#fff', border: `2px solid ${C.line}`, borderTop: 'none', borderRadius: '0 0 12px 12px', overflow: 'hidden'}}>
          {shots.map((s, i) => {
            if (frame < s.t && i > 0) return null;
            const o = i === 0 ? 1 : ease(frame, s.t, 10);
            const z = winW / s.c[2];
            return (
              <div key={`${s.k}-${i}`} style={{position: 'absolute', inset: 0, opacity: o}}>
                <Img src={staticFile(`real/${s.k}.jpg`)} style={{position: 'absolute', left: -s.c[0] * z, top: -s.c[1] * z, width: srcW * z, height: srcH * z, display: 'block'}} />
                {(s.rects ?? []).map((r, j) => (
                  <div key={j} style={{position: 'absolute', left: (r[0] - s.c[0]) * z, top: (r[1] - s.c[1]) * z, width: (r[2] - r[0]) * z, height: (r[3] - r[1]) * z, border: `4px solid ${C.red}`, borderRadius: 8, opacity: ease(frame, s.t + 8 + j * 6, 10), boxShadow: '0 0 0 4px rgba(190,17,28,0.14)', boxSizing: 'border-box'}} />
                ))}
                {s.click && (() => {
                  const p = ease(frame, s.t + 6, 18);
                  const r = 18 + 30 * p;
                  return <div style={{position: 'absolute', left: (s.click[0] - s.c[0]) * z - r, top: (s.click[1] - s.c[1]) * z - r, width: r * 2, height: r * 2, borderRadius: 999, border: `5px solid ${C.amber}`, background: 'rgba(240,160,40,0.18)', opacity: frame < s.t + 6 ? 0 : 1 - p * 0.55, boxSizing: 'border-box'}} />;
                })()}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{flex: 1, position: 'relative', minHeight: winH}}>
        {shots.map((s, i) => {
          if (!(frame >= s.t && frame < nextT(i)) && !(i === 0 && frame < s.t)) return null;
          const tg = SHOT_TAGS[s.tag];
          const t = TONE[tg.tone];
          return (
            <Appear key={i} at={Math.max(s.t, 0) + 4} style={{position: 'absolute', left: 0, right: 0, top: 0}}>
              <Card style={{padding: 30}} active={i === cur} accent={t.bd}>
                <div style={{display: 'inline-block', padding: '6px 18px', borderRadius: 999, background: t.bg, color: t.fg, fontFamily: MONO, fontSize: 22, fontWeight: 700}}>{s.label ?? tg.label}</div>
                <div style={{fontFamily: HEAD, fontSize: 34, fontWeight: 700, color: C.ink, lineHeight: 1.25, marginTop: 18}}>{s.text}</div>
                {s.chips && (
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20}}>
                    {s.chips.map((c) => <span key={c} style={{fontFamily: MONO, fontSize: 24, fontWeight: 600, padding: '6px 14px', borderRadius: 12, background: C.redSoft, color: C.red, border: `2px solid ${C.redLine}`}}>{c}</span>)}
                  </div>
                )}
              </Card>
            </Appear>
          );
        })}
        {footnote && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, fontSize: 20, color: C.muted, fontFamily: MONO}}>{footnote}</div>}
      </div>
    </div>
  );
};

/* =====================================================================
   HIỆU ỨNG NĂNG ĐỘNG (bổ sung 2026-12-10 theo góp ý: video phải tươi, không buồn ngủ)
   Mọi khối vẫn là hàm thuần của frame; vị trí bố cục giữ nguyên trước khi hiện (chỉ đổi opacity/transform),
   nên các thẻ trong một hàng không nhảy, không cao thấp khác nhau.
   ===================================================================== */

/** Giá trị lò xo 0 → 1 (có vượt nhẹ) bắt đầu ở frame `at`. */
export const useSpringIn = (at: number, damping = 12, stiffness = 140) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - at, fps, config: {damping, stiffness, mass: 0.7}});
};

export type PopDir = 'up' | 'left' | 'right' | 'zoom' | 'down';
/** Hiện có lò xo: bật lên, trượt vào hoặc phóng to. Giữ chỗ trong bố cục từ đầu (opacity 0). */
export const Pop: React.FC<{at: number; dir?: PopDir; children: React.ReactNode; style?: React.CSSProperties; dist?: number}> = ({at, dir = 'up', children, style, dist = 60}) => {
  const s = useSpringIn(at);
  const o = Math.min(1, Math.max(0, s * 1.4));
  const t = (1 - s) * dist;
  const tf = dir === 'zoom' ? `scale(${0.6 + 0.4 * s})` : dir === 'left' ? `translateX(${-t}px)` : dir === 'right' ? `translateX(${t}px)` : dir === 'down' ? `translateY(${-t}px)` : `translateY(${t}px) scale(${0.92 + 0.08 * s})`;
  return <div style={{opacity: o, transform: tf, ...style}}>{children}</div>;
};

/** Hàng thẻ bằng nhau: lưới N cột đều, mọi ô cao bằng ô cao nhất. Dùng cho mọi hàng thẻ song song. */
export const EqualRow: React.FC<{children: React.ReactNode; cols?: number; gap?: number; w?: number}> = ({children, cols, gap = 20, w}) => {
  const n = cols ?? React.Children.count(children);
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap, alignItems: 'stretch', width: w ?? '100%'}}>
      {React.Children.map(children, (c) => <div style={{display: 'flex', minWidth: 0}}>{c}</div>)}
    </div>
  );
};

/** Thẻ chuẩn trong hàng thẻ: luôn cao 100% ô, nhãn – tiêu đề – mô tả căn trái, tiêu đề tối đa 2 dòng. */
export const Tile: React.FC<{k?: string; title: string; sub?: string; tone?: Tone; at?: number; active?: boolean; icon?: React.ReactNode; dir?: PopDir; fs?: number}> =
  ({k, title, sub, tone = 'plain', at = 0, active, icon, dir = 'up', fs = 30}) => {
  const t = TONE[active ? 'hot' : tone];
  return (
    <Pop at={at} dir={dir} style={{display: 'flex', flex: 1}}>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 8, background: t.bg, border: `3px solid ${t.bd}`, borderRadius: 22, padding: '20px 24px', boxSizing: 'border-box', boxShadow: active ? SHADOW_HOT : SHADOW, transform: active ? 'translateY(-6px)' : undefined}}>
        {(k || icon) && (
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            {icon}
            {k && <span style={{fontFamily: MONO, fontSize: 20, fontWeight: 700, color: t.fg === C.ink ? C.muted : t.fg, letterSpacing: '0.06em', textTransform: 'uppercase'}}>{k}</span>}
          </div>
        )}
        <div style={{fontFamily: HEAD, fontSize: fs, fontWeight: 700, color: C.ink, lineHeight: 1.18}}>{title}</div>
        {sub && <div style={{fontSize: fs - 7, color: C.text, lineHeight: 1.35}}>{sub}</div>}
      </div>
    </Pop>
  );
};

/** Số lớn bật ra đúng lúc lời đọc nói tới: đếm nhanh tới giá trị, có tia sáng nhỏ. */
export const BigStat: React.FC<{value: number; at: number; digits?: number; prefix?: string; unit?: string; label: string; tone?: Tone; size?: number; burst?: boolean}> =
  ({value, at, digits = 0, prefix = '', unit = '', label, tone = 'hot', size = 92, burst = true}) => {
  const frame = useCurrentFrame();
  const s = useSpringIn(at, 11, 160);
  const v = countUp(frame, at, value, 22);
  const t = TONE[tone];
  return (
    <div style={{position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', opacity: Math.min(1, s * 1.5), transform: `scale(${0.7 + 0.3 * s})`, transformOrigin: 'left center'}}>
      {burst && <Burst at={at + 10} color={t.bd} size={size * 1.6} />}
      <div style={{fontFamily: HEAD, fontSize: size, fontWeight: 800, letterSpacing: '-0.04em', color: t.fg === C.ink ? C.ink : t.bd, lineHeight: 1}}>
        {prefix}{fmtVN(v, digits)}<span style={{fontSize: size * 0.42, marginLeft: 8, fontWeight: 700}}>{unit}</span>
      </div>
      <div style={{fontSize: 26, fontWeight: 700, color: C.text, marginTop: 6, whiteSpace: 'nowrap'}}>{label}</div>
    </div>
  );
};

/** Tia sáng ngắn quanh một điểm nhấn (8 nét toả ra rồi tắt). */
export const Burst: React.FC<{at: number; color?: string; size?: number}> = ({at, color = C.red, size = 140}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 16], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', left: -size * 0.2, top: -size * 0.25, pointerEvents: 'none', opacity: 1 - p}}>
      {Array.from({length: 8}).map((_, i) => {
        const a = (i * Math.PI) / 4;
        const r1 = 22 + 18 * p, r2 = 30 + 18 * p;
        return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={color} strokeWidth={4} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** Gạch chân bút dạ quét qua chữ khi lời đọc nhấn mạnh. */
export const Marker: React.FC<{at: number; children: React.ReactNode; color?: string}> = ({at, children, color = 'rgba(190,17,28,0.22)'}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 14], [0, 100], clamp);
  return <span style={{backgroundImage: `linear-gradient(${color}, ${color})`, backgroundRepeat: 'no-repeat', backgroundSize: `${p}% 42%`, backgroundPosition: '0 88%', padding: '0 4px'}}>{children}</span>;
};

/**
 * Khoảnh khắc tương tác: câu hỏi cho người xem tự nghĩ, vòng đếm ngược 3 giây, các phương án gợi ý.
 * Đặt đúng mốc câu hỏi trong lời đọc. `reveal`: mốc lời đọc trả lời, khi đó thẻ chuyển "Cùng xem nhé" → thu nhỏ.
 */
export const ThinkPause: React.FC<{at: number; q: string; options?: string[]; secs?: number; w?: number; start?: number}> = ({at, q, options = [], secs = 3, w = 1100, start}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = useSpringIn(at, 10, 150);
  // Đếm ngược chỉ bắt đầu khi giọng đọc xong câu hỏi (`start`, frame cuối câu hỏi); trước đó vòng đầy và hiện dấu hỏi.
  const t0 = start ?? at;
  const el = (frame - t0) / fps;
  const left = Math.max(0, Math.ceil(secs - el));
  const ring = interpolate(el, [0, secs], [1, 0], clamp);
  if (frame < at) return <div style={{width: w, height: 1, opacity: 0}} />;
  // ẩn dần sau khi đếm ngược xong để không che phần giảng tiếp theo
  const out = interpolate(frame, [t0 + Math.round((secs + 0.9) * fps), t0 + Math.round((secs + 1.3) * fps)], [1, 0], clamp);
  if (out <= 0) return <div style={{width: w, height: 1, opacity: 0}} />;
  return (
    <div style={{width: w, opacity: Math.min(1, s * 1.5) * out, transform: `scale(${0.85 + 0.15 * s})`, background: C.skySoft, border: `3px solid ${C.sky}`, borderRadius: 26, padding: '22px 28px', boxSizing: 'border-box', display: 'flex', gap: 26, alignItems: 'center', boxShadow: SHADOW_HOT}}>
      <svg width="96" height="96" viewBox="0 0 96 96" style={{flexShrink: 0}}>
        <circle cx="48" cy="48" r="40" fill="#fff" stroke={C.line} strokeWidth="8" />
        <circle cx="48" cy="48" r="40" fill="none" stroke={C.sky} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${251 * ring} 251`} transform="rotate(-90 48 48)" />
        <text x="48" y="60" textAnchor="middle" fontFamily={HEAD} fontSize="36" fontWeight="800" fill={C.sky}>{el < 0 || left <= 0 ? '?' : left}</text>
      </svg>
      <div style={{flex: 1}}>
        <div style={{fontFamily: MONO, fontSize: 20, fontWeight: 700, color: C.sky, letterSpacing: '0.08em', textTransform: 'uppercase'}}>Dừng lại nghĩ một chút</div>
        <div style={{fontFamily: HEAD, fontSize: 32, fontWeight: 700, color: C.ink, lineHeight: 1.25, marginTop: 6}}>{q}</div>
        {options.length > 0 && (
          <div style={{display: 'flex', gap: 12, marginTop: 14, flexWrap: 'wrap'}}>
            {options.map((o, i) => (
              <span key={o} style={{opacity: interpolate(frame, [at + 8 + i * 6, at + 16 + i * 6], [0, 1], clamp), fontSize: 24, fontWeight: 700, color: C.ink, background: '#fff', border: `2px solid ${C.sky}`, borderRadius: 999, padding: '6px 18px'}}>{String.fromCharCode(65 + i)}. {o}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/** Nền động nhẹ: vài khối màu mờ trôi chậm phía sau nội dung (đặt làm phần tử đầu của cảnh). */
export const Backdrop: React.FC<{seed?: number}> = ({seed = 0}) => {
  const frame = useCurrentFrame();
  const blobs = [
    {c: 'rgba(190,17,28,0.06)', r: 260, x: 0.08, y: 0.15},
    {c: 'rgba(49,91,138,0.07)', r: 320, x: 0.85, y: 0.75},
    {c: 'rgba(168,101,0,0.06)', r: 200, x: 0.6, y: 0.1},
  ];
  return (
    <div style={{position: 'absolute', left: -96, right: -96, top: -140, bottom: -190, overflow: 'hidden', pointerEvents: 'none', zIndex: 0}}>
      {blobs.map((b, i) => {
        const ph = (frame + seed * 37) / (90 + i * 25);
        const dx = Math.sin(ph + i) * 40, dy = Math.cos(ph * 0.8 + i) * 30;
        return <div key={i} style={{position: 'absolute', left: `calc(${b.x * 100}% + ${dx}px)`, top: `calc(${b.y * 100}% + ${dy}px)`, width: b.r * 2, height: b.r * 2, marginLeft: -b.r, marginTop: -b.r, borderRadius: '50%', background: b.c, filter: 'blur(2px)'}} />;
      })}
    </div>
  );
};

/** Khung cảnh có nền động: bọc nội dung một cảnh. */
export const Stage: React.FC<{children: React.ReactNode; seed?: number}> = ({children, seed}) => (
  <div style={{position: 'relative'}}>
    <Backdrop seed={seed} />
    <div style={{position: 'relative', zIndex: 1}}>{children}</div>
  </div>
);

/* =====================================================================
   TRỰC QUAN HÓA BỔ SUNG (2026-12-10, góp ý: trực quan hóa càng nhiều càng tốt)
   ===================================================================== */

/** Biểu đồ vòng (một tỉ lệ %): vòng chạy từ 0 tới giá trị, số ở giữa. */
export const Donut: React.FC<{value: number; at: number; label?: string; tone?: Tone; size?: number}> = ({value, at, label, tone = 'warn', size = 240}) => {
  const frame = useCurrentFrame();
  const s = useSpringIn(at, 14, 120);
  const v = countUp(frame, at, value, 30);
  const r = 42, c = 2 * Math.PI * r;
  const col = TONE[tone].bd;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: Math.min(1, s * 1.5), transform: `scale(${0.8 + 0.2 * s})`}}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke={C.line} strokeWidth="12" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={col} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(c * v) / 100} ${c}`} transform="rotate(-90 50 50)" />
        <text x="50" y="57" textAnchor="middle" fontFamily={HEAD} fontSize="22" fontWeight="800" fill={col}>{fmtVN(v)}%</text>
      </svg>
      {label && <div style={{fontSize: 24, fontWeight: 700, color: C.text, textAlign: 'center', maxWidth: size * 1.4, lineHeight: 1.3}}>{label}</div>}
    </div>
  );
};

/** Hai cột thay đổi (trước → sau) có mũi tên chênh lệch: hợp với 78.000 → 66.500, 29% → 17%, 4 → 11 phút. */
export const ChangeBars: React.FC<{label: string; a: number; b: number; atA: number; atB: number; fmt?: (n: number) => string; tone?: Tone; h?: number; names?: [string, string]}> =
  ({label, a, b, atA, atB, fmt = (n) => fmtVN(n), tone = 'hot', h = 240, names = ['Trước', 'Sau']}) => {
  const frame = useCurrentFrame();
  const m = Math.max(a, b) * 1.1;
  const ga = interpolate(frame, [atA, atA + 18], [0, 1], clamp);
  const gb = interpolate(frame, [atB, atB + 18], [0, 1], clamp);
  const col = TONE[tone].bd;
  const bar = (v: number, g: number, color: string, name: string) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 120}}>
      <div style={{height: h, display: 'flex', alignItems: 'flex-end', position: 'relative'}}>
        <div style={{width: 96, height: (v / m) * h * g, background: color, borderRadius: '12px 12px 0 0'}} />
        <div style={{position: 'absolute', bottom: (v / m) * h * g + 6, left: -30, right: -30, textAlign: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 800, color, opacity: g}}>{fmt(v * g)}</div>
      </div>
      <div style={{fontSize: 22, fontWeight: 700, color: C.text, marginTop: 8}}>{name}</div>
    </div>
  );
  return (
    <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', background: '#fff', border: `2px solid ${C.line}`, borderRadius: 22, padding: '18px 26px', boxShadow: SHADOW, opacity: ga > 0 ? 1 : 0}}>
      <div style={{fontFamily: MONO, fontSize: 21, fontWeight: 700, color: C.muted, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 46}}>{label}</div>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 30, borderBottom: `3px solid ${C.ink}`}}>
        {bar(a, ga, C.muted, names[0])}
        {bar(b, gb, col, names[1])}
      </div>
    </div>
  );
};

/** Bảng tính thu nhỏ mô phỏng Google Sheets: các dòng hiện dần, có thể tô một cột, thanh công thức. */
export const MiniSheet: React.FC<{cols: string[]; rows: string[][]; at: number; step?: number; hotCol?: number; formula?: string; formulaAt?: number; result?: string; w?: number}> =
  ({cols, rows, at, step = 8, hotCol = -1, formula, formulaAt = NEVER, result, w = 640}) => {
  const frame = useCurrentFrame();
  const letters = 'ABCDEFGH';
  const cw = (w - 50) / cols.length;
  const cell = (i: number): React.CSSProperties => ({width: cw, padding: '6px 10px', boxSizing: 'border-box', borderRight: `1px solid ${C.line}`, fontSize: 20, whiteSpace: 'nowrap', overflow: 'hidden', background: i === hotCol ? 'rgba(25,112,74,0.10)' : undefined});
  return (
    <div style={{width: w, background: '#fff', border: `2px solid ${C.line}`, borderRadius: 14, overflow: 'hidden', boxShadow: SHADOW, opacity: ease(frame, at, 10)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px', background: C.greenSoft, borderBottom: `1px solid ${C.line}`}}>
        <span style={{width: 18, height: 22, background: C.green, borderRadius: 3, display: 'block'}} />
        <span style={{fontSize: 18, fontWeight: 700, color: C.green}}>Google Sheets</span>
        <span style={{fontFamily: MONO, fontSize: 18, color: C.ink, marginLeft: 12, opacity: frame >= formulaAt ? 1 : 0.35}}>fx {frame >= formulaAt ? formula ?? '' : ''}</span>
      </div>
      <div style={{display: 'flex', background: C.panel, fontFamily: MONO, fontSize: 16, color: C.muted}}>
        <div style={{width: 50}} />
        {cols.map((_, i) => <div key={i} style={{...cell(i), fontSize: 16, textAlign: 'center'}}>{letters[i]}</div>)}
      </div>
      <div style={{display: 'flex', borderTop: `1px solid ${C.line}`, fontWeight: 700}}>
        <div style={{width: 50, fontFamily: MONO, fontSize: 16, color: C.muted, textAlign: 'center', paddingTop: 6}}>1</div>
        {cols.map((c, i) => <div key={c} style={cell(i)}>{c}</div>)}
      </div>
      {rows.map((r, j) => (
        <div key={j} style={{display: 'flex', borderTop: `1px solid ${C.line}`, opacity: ease(frame, at + 6 + j * step, 6)}}>
          <div style={{width: 50, fontFamily: MONO, fontSize: 16, color: C.muted, textAlign: 'center', paddingTop: 6}}>{j + 2}</div>
          {r.map((v, i) => <div key={i} style={cell(i)}>{v}</div>)}
        </div>
      ))}
      {result && (
        <div style={{display: 'flex', borderTop: `2px solid ${C.green}`, background: C.greenSoft, opacity: ease(frame, formulaAt + 8, 8)}}>
          <div style={{width: 50}} />
          <div style={{padding: '6px 10px', fontSize: 20, fontWeight: 800, color: C.green}}>{result}</div>
        </div>
      )}
    </div>
  );
};

/** Bậc thang năng lực: các bậc cao dần, mỗi bậc hiện đúng mốc. */
export const Stairs: React.FC<{steps: {title: string; at: number}[]; w?: number; h?: number; active?: number}> = ({steps, w = 1000, h = 380, active = -1}) => {
  const n = steps.length;
  const sw = (w - (n - 1) * 10) / n;
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: h, width: w}}>
      {steps.map((s, i) => {
        const tone = TONE[i === active ? 'hot' : 'info'];
        return (
          <Pop key={s.title} at={s.at} dir="up" style={{width: sw}}>
            <div style={{height: h * (0.45 + (0.55 * i) / Math.max(1, n - 1)), background: tone.bg, border: `3px solid ${tone.bd}`, borderRadius: '16px 16px 6px 6px', padding: '14px 14px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 8}}>
              <span style={{width: 44, height: 44, borderRadius: 999, background: i === active ? C.red : C.ink, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</span>
              <span style={{fontSize: 23, fontWeight: 700, color: C.ink, lineHeight: 1.25}}>{s.title}</span>
            </div>
          </Pop>
        );
      })}
    </div>
  );
};

/** Sơ đồ hội tụ: nhiều nguồn bên trái, đường nối chạy vào một khối trung tâm, rồi chuỗi đầu ra bên phải. */
export const HubFlow: React.FC<{sources: {label: string; sub?: string; at: number; tone?: Tone}[]; hub: string; hubAt: number; outs?: {label: string; tone?: Tone}[]; w?: number; h?: number}> =
  ({sources, hub, hubAt, outs = [], w = 1600, h = 520}) => {
  const frame = useCurrentFrame();
  const n = sources.length;
  const sh = Math.min(92, (h - (n - 1) * 12) / n);
  const sx = 0, swd = 470, hx = 640, hw = 300, hh = 120;
  const hy = h / 2 - hh / 2;
  const ox = hx + hw + 70;
  const ow = (w - ox - (outs.length - 1) * 40) / Math.max(1, outs.length);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        {sources.map((s, i) => {
          const y = i * (sh + 12) + sh / 2;
          const p = interpolate(frame, [Math.max(s.at, hubAt - 10), Math.max(s.at, hubAt - 10) + 18], [0, 1], clamp);
          const x1 = sx + swd, x2 = hx;
          return <path key={i} d={`M ${x1} ${y} C ${x1 + 90} ${y}, ${x2 - 90} ${h / 2}, ${x2} ${h / 2}`} fill="none" stroke={TONE[s.tone ?? 'info'].bd} strokeWidth={4} strokeDasharray={`${p * 400} 400`} opacity={0.8} />;
        })}
        {outs.length > 0 && <line x1={hx + hw} y1={h / 2} x2={ox} y2={h / 2} stroke={C.ink} strokeWidth={4} strokeDasharray={`${interpolate(frame, [hubAt + 20, hubAt + 34], [0, 70], clamp)} 70`} />}
      </svg>
      {sources.map((s, i) => {
        const t = TONE[s.tone ?? 'info'];
        return (
          <Pop key={s.label} at={s.at} dir="left" style={{position: 'absolute', left: sx, top: i * (sh + 12), width: swd, height: sh}}>
            <div style={{height: sh, boxSizing: 'border-box', background: t.bg, border: `3px solid ${t.bd}`, borderRadius: 16, padding: '6px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
              <div style={{fontSize: 25, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap'}}>{s.label}</div>
              {s.sub && <div style={{fontSize: 19, color: C.text, whiteSpace: 'nowrap'}}>{s.sub}</div>}
            </div>
          </Pop>
        );
      })}
      <Pop at={hubAt} dir="zoom" style={{position: 'absolute', left: hx, top: hy, width: hw, height: hh}}>
        <div style={{height: hh, boxSizing: 'border-box', background: C.ink, color: '#fff', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontSize: 30, fontWeight: 700, textAlign: 'center', padding: 10}}>{hub}</div>
      </Pop>
      {outs.map((o, i) => {
        const t = TONE[o.tone ?? 'plain'];
        return (
          <Pop key={o.label} at={hubAt + 24 + i * 10} dir="left" style={{position: 'absolute', left: ox + i * (ow + 40), top: h / 2 - 45, width: ow, height: 90}}>
            <div style={{height: 90, boxSizing: 'border-box', background: t.bg, border: `3px solid ${t.bd}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 25, fontWeight: 700, color: C.ink, textAlign: 'center', padding: 8}}>{o.label}</div>
          </Pop>
        );
      })}
      {outs.slice(1).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: ox + (i + 1) * (ow + 40) - 34, top: h / 2 - 20, fontSize: 30, color: C.ink, opacity: ease(frame, hubAt + 34 + i * 10, 8)}}>→</div>
      ))}
    </div>
  );
};

/** Hai cột đối lập lên/xuống so với đường 0 (ví dụ lượt khách +12%, doanh thu chiều −4,5%). */
export const UpDownBars: React.FC<{items: {label: string; value: number; at: number; unit?: string; digits?: number}[]; h?: number; scale?: number}> = ({items, h = 300, scale}) => {
  const frame = useCurrentFrame();
  const m = scale ?? Math.max(...items.map((i) => Math.abs(i.value))) * 1.25;
  const half = h / 2;
  return (
    <div style={{display: 'flex', gap: 40, alignItems: 'stretch', height: h + 40, position: 'relative', padding: '0 20px'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: half, borderTop: `3px solid ${C.ink}`}} />
      {items.map((it) => {
        const g = interpolate(frame, [it.at, it.at + 18], [0, 1], clamp);
        const bh = (Math.abs(it.value) / m) * half * g;
        const up = it.value >= 0;
        const col = up ? C.green : C.red;
        return (
          <div key={it.label} style={{width: 170, position: 'relative', height: h}}>
            <div style={{position: 'absolute', left: 35, width: 100, top: up ? half - bh : half, height: bh, background: col, borderRadius: up ? '12px 12px 0 0' : '0 0 12px 12px'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: up ? half - bh - 40 : half + bh + 6, textAlign: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 800, color: col, opacity: g}}>{up ? '+' : '−'}{fmtVN(Math.abs(it.value) * g, it.digits ?? 0)}{it.unit ?? '%'}</div>
            <div style={{position: 'absolute', left: -20, right: -20, top: up ? half + 10 : half - 40, textAlign: 'center', fontSize: 22, fontWeight: 700, color: C.text, opacity: g}}>{it.label}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- Thao tác thật từng bước (2026-12-11): chuột di chuyển, bấm, gõ trên chuỗi khung hình chụp liên tục từ công cụ thật ---------------- */
/**
 * k: ảnh voice/real/<k>.jpg chụp ngay SAU thao tác của bước · t: frame thao tác xảy ra (ảnh đổi đúng lúc này)
 * cur: vị trí chuột (toạ độ ảnh gốc) khi thao tác · act: 'click' vẽ gợn bấm, 'type' vẽ nhãn phím gõ, 'move' chỉ di chuột
 * cam: [x, y, rộng] khung camera trên ảnh gốc (máy quay lướt mượt giữa các bước) · say: dòng hướng dẫn ở danh sách bước bên phải
 * key: chữ hiện trên nhãn phím (khi gõ công thức hoặc bấm phím tắt) · hl: khung đỏ nhấn (toạ độ ảnh gốc)
 */
export type LiveStep = {k: string; t: number; cur?: [number, number]; act?: 'click' | 'type' | 'move' | 'none'; cam?: [number, number, number]; say?: string; key?: string; hl?: Rect[]; hold?: number};
const Cursor: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={34 * s} height={46 * s} viewBox="0 0 34 46" style={{position: 'absolute', left: x - 3 * s, top: y - 2 * s, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.35))', zIndex: 4}}>
    <path d="M3 2 L3 36 L12 28 L18 42 L24 39 L18 26 L30 26 Z" fill="#111" stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);
export const LiveDemo: React.FC<{steps: LiveStep[]; tool: string; srcW?: number; srcH?: number; winW?: number; winH?: number; title?: string; move?: number}> =
  ({steps, tool, srcW = 1568, srcH = 741, winW = 1180, winH = 600, title = 'Từng bước', move = 16}) => {
  const frame = useCurrentFrame();
  const camOf = (i: number): [number, number, number] => {
    for (let j = i; j >= 0; j--) if (steps[j].cam) return steps[j].cam as [number, number, number];
    return [0, 0, srcW];
  };
  const curOf = (i: number): [number, number] | null => {
    for (let j = i; j >= 0; j--) if (steps[j].cur) return steps[j].cur as [number, number];
    return null;
  };
  const cur = steps.reduce((a, s, i) => (frame >= s.t ? i : a), 0);
  // chuyển động hướng tới bước kế tiếp diễn ra trong `move` frame trước thời điểm thao tác
  const nxt = cur + 1 < steps.length ? cur + 1 : cur;
  const p = nxt === cur ? 0 : interpolate(frame, [steps[nxt].t - move, steps[nxt].t], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const ca = camOf(cur), cb = camOf(nxt);
  const cam: [number, number, number] = [ca[0] + (cb[0] - ca[0]) * e, ca[1] + (cb[1] - ca[1]) * e, ca[2] + (cb[2] - ca[2]) * e];
  const z = winW / cam[2];
  const pa = curOf(cur), pb = curOf(nxt);
  const pos = pa && pb ? [pa[0] + (pb[0] - pa[0]) * e, pa[1] + (pb[1] - pa[1]) * e] : pa ?? pb;
  const s = steps[cur];
  const since = frame - s.t;
  const say = steps.filter((x) => x.say);
  const sayIdx = steps.slice(0, cur + 1).filter((x) => x.say).length - 1;
  return (
    <div style={{display: 'flex', gap: 30, alignItems: 'flex-start', width: 1600}}>
      <div style={{width: winW, flexShrink: 0}}>
        <div style={{background: C.codeHead, borderRadius: '18px 18px 0 0', padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 14}}>
          <span style={{display: 'flex', gap: 8}}>{[C.red, C.amber, C.green].map((c) => <span key={c} style={{width: 14, height: 14, borderRadius: 999, background: c, display: 'block'}} />)}</span>
          <span style={{fontFamily: MONO, fontSize: 20, color: '#d9d4d4'}}>{tool}</span>
          <span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 18, color: '#ff8a80', display: 'flex', alignItems: 'center', gap: 8}}><span style={{width: 12, height: 12, borderRadius: 999, background: '#ff5252', opacity: Math.floor(frame / 15) % 2 ? 1 : 0.35}} />THAO TÁC THẬT</span>
        </div>
        <div style={{position: 'relative', width: winW, height: winH, background: '#fff', border: `2px solid ${C.line}`, borderTop: 'none', borderRadius: '0 0 12px 12px', overflow: 'hidden'}}>
          <Img src={staticFile(`real/${s.k}.jpg`)} style={{position: 'absolute', left: -cam[0] * z, top: -cam[1] * z, width: srcW * z, height: srcH * z, display: 'block'}} />
          {(s.hl ?? []).map((r, j) => (
            <div key={j} style={{position: 'absolute', left: (r[0] - cam[0]) * z, top: (r[1] - cam[1]) * z, width: (r[2] - r[0]) * z, height: (r[3] - r[1]) * z, border: `4px solid ${C.red}`, borderRadius: 8, opacity: ease(frame, s.t + 6, 10), boxShadow: '0 0 0 4px rgba(190,17,28,0.14)', boxSizing: 'border-box', zIndex: 3}} />
          ))}
          {s.act === 'click' && s.cur && since < 24 && (() => {
            const q = since / 24;
            const r = 10 + 34 * q;
            return <div style={{position: 'absolute', left: (s.cur[0] - cam[0]) * z - r, top: (s.cur[1] - cam[1]) * z - r, width: r * 2, height: r * 2, borderRadius: 999, border: `4px solid ${C.amber}`, background: 'rgba(240,160,40,0.22)', opacity: 1 - q, boxSizing: 'border-box', zIndex: 3}} />;
          })()}
          {pos && <Cursor x={(pos[0] - cam[0]) * z} y={(pos[1] - cam[1]) * z} s={Math.min(1.4, Math.max(0.9, z))} />}
          {s.key && since < 40 && (
            <div style={{position: 'absolute', left: '50%', bottom: 24, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(frame, s.t, 6)})`, background: 'rgba(23,23,25,0.88)', color: '#fff', fontFamily: MONO, fontSize: 30, fontWeight: 700, padding: '10px 22px', borderRadius: 14, opacity: since > 30 ? (40 - since) / 10 : 1, zIndex: 5, whiteSpace: 'nowrap'}}>⌨ {s.key}</div>
          )}
        </div>
      </div>
      <div style={{flex: 1}}>
        <div style={{fontFamily: MONO, fontSize: 20, fontWeight: 700, color: C.red, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12}}>{title}</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
          {say.map((x, i) => {
            const on = i === sayIdx, done = i < sayIdx;
            const o = frame >= x.t - move ? 1 : 0.28;
            return (
              <div key={i} style={{display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 14px', borderRadius: 14, background: on ? C.redSoft : '#fff', border: `2px solid ${on ? C.red : C.line}`, opacity: o, transform: on ? 'translateX(-6px)' : 'none'}}>
                <span style={{minWidth: 34, height: 34, borderRadius: 999, background: done ? C.green : on ? C.red : C.muted, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{done ? '✓' : i + 1}</span>
                <span style={{fontSize: 22, fontWeight: on ? 800 : 600, color: C.ink, lineHeight: 1.3}}>{x.say}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- Quay màn hình thời gian thực (2026-12-11): đoạn video thật + zoom vào chỗ thao tác + con trỏ bấm ---------------- */
/**
 * src: video quay màn hình trong voice/real/ · mỗi bước: t = frame trong cảnh lúc thao tác xảy ra,
 * at = giây trong video quay lúc thao tác thật xảy ra, cur = vị trí bấm (toạ độ video gốc), cam = khung zoom [x, y, rộng].
 * Đoạn video của bước phát thật từ (at − lead) tới bước sau; nếu lời giảng dài hơn, khung hình dừng ở cuối đoạn.
 */
export type RecStep = {t: number; at: number; cur?: [number, number]; act?: 'click' | 'type' | 'move' | 'none'; cam?: [number, number, number]; say?: string; key?: string; hl?: Rect[]; hold?: number};
export const RecDemo: React.FC<{src: string; steps: RecStep[]; tool: string; srcW: number; srcH: number; winW?: number; winH?: number; title?: string; lead?: number; showCursor?: boolean}> =
  ({src, steps, tool, srcW, srcH, winW = 1180, winH = 600, title = 'Từng bước', lead = 0.8, showCursor = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = Math.round(lead * fps);
  const move = 18;
  const camOf = (i: number): [number, number, number] => { for (let j = i; j >= 0; j--) if (steps[j].cam) return steps[j].cam as [number, number, number]; return [0, 0, srcW]; };
  const curOf = (i: number): [number, number] | null => { for (let j = i; j >= 0; j--) if (steps[j].cur) return steps[j].cur as [number, number]; return null; };
  // mốc hành động trong cảnh = t; đoạn video của bước i bắt đầu sớm hơn L frame
  const segStart = (i: number) => (i === 0 ? 0 : steps[i].t - L);
  const cur = steps.reduce((a, s, i) => (frame >= segStart(i) ? i : a), 0);
  const nxt = Math.min(cur + 1, steps.length - 1);
  const p = nxt === cur ? 0 : interpolate(frame, [steps[nxt].t - L - move, steps[nxt].t - L + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pc = interpolate(frame, [steps[cur].t - move, steps[cur].t], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ez = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const ca = camOf(Math.max(cur - 1, 0)), cb = camOf(cur);
  const e1 = ez(cur === 0 ? 1 : interpolate(frame, [segStart(cur), segStart(cur) + move], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const cam: [number, number, number] = [ca[0] + (cb[0] - ca[0]) * e1, ca[1] + (cb[1] - ca[1]) * e1, ca[2] + (cb[2] - ca[2]) * e1];
  const z = winW / cam[2];
  const pa = curOf(Math.max(cur - 1, 0)), pb = curOf(cur);
  const ec = ez(pc);
  const pos = pa && pb ? [pa[0] + (pb[0] - pa[0]) * ec, pa[1] + (pb[1] - pa[1]) * ec] : pb ?? pa;
  const s = steps[cur];
  const since = frame - s.t;
  const say = steps.filter((x) => x.say);
  const sayIdx = steps.slice(0, cur + 1).filter((x) => x.say).length - 1;
  void p;
  return (
    <div style={{display: 'flex', gap: 30, alignItems: 'flex-start', width: 1600}}>
      <div style={{width: winW, flexShrink: 0}}>
        <div style={{background: C.codeHead, borderRadius: '18px 18px 0 0', padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 14}}>
          <span style={{display: 'flex', gap: 8}}>{[C.red, C.amber, C.green].map((c) => <span key={c} style={{width: 14, height: 14, borderRadius: 999, background: c, display: 'block'}} />)}</span>
          <span style={{fontFamily: MONO, fontSize: 20, color: '#d9d4d4'}}>{tool}</span>
          <span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 18, color: '#ff8a80', display: 'flex', alignItems: 'center', gap: 8}}><span style={{width: 12, height: 12, borderRadius: 999, background: '#ff5252', opacity: Math.floor(frame / 15) % 2 ? 1 : 0.35}} />REC · THAO TÁC THẬT</span>
        </div>
        <div style={{position: 'relative', width: winW, height: winH, background: '#fff', border: `2px solid ${C.line}`, borderTop: 'none', borderRadius: '0 0 12px 12px', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -cam[0] * z, top: -cam[1] * z, width: srcW * z, height: srcH * z}}>
            {steps.map((st, i) => {
              const from = segStart(i);
              const to = i + 1 < steps.length ? segStart(i + 1) : 1e6;
              if (frame < from || frame >= to) return null;
              const vStart = Math.max(0, Math.round((st.at - (i === 0 ? 0 : lead)) * fps));
              const vEnd = st.hold ? vStart + Math.round(st.hold * fps) : i + 1 < steps.length ? Math.round((steps[i + 1].at - lead) * fps) : vStart + 10 * fps;
              const len = Math.max(1, vEnd - vStart);
              const vid = <OffthreadVideo src={staticFile(`real/${src}`)} startFrom={vStart} muted style={{width: '100%', height: '100%'}} />;
              return (
                <Sequence key={i} from={from} durationInFrames={to - from} layout="none">
                  <div style={{position: 'absolute', inset: 0}}>{frame - from >= len ? <Freeze frame={len - 1}>{vid}</Freeze> : vid}</div>
                </Sequence>
              );
            })}
          </div>
          {(s.hl ?? []).map((r, j) => (
            <div key={j} style={{position: 'absolute', left: (r[0] - cam[0]) * z, top: (r[1] - cam[1]) * z, width: (r[2] - r[0]) * z, height: (r[3] - r[1]) * z, border: `4px solid ${C.red}`, borderRadius: 8, opacity: ease(frame, s.t + 6, 10), boxShadow: '0 0 0 4px rgba(190,17,28,0.14)', boxSizing: 'border-box', zIndex: 3}} />
          ))}
          {s.act === 'click' && s.cur && since >= 0 && since < 24 && (() => {
            const q = since / 24;
            const r = 10 + 34 * q;
            return <div style={{position: 'absolute', left: (s.cur[0] - cam[0]) * z - r, top: (s.cur[1] - cam[1]) * z - r, width: r * 2, height: r * 2, borderRadius: 999, border: `4px solid ${C.amber}`, background: 'rgba(240,160,40,0.22)', opacity: 1 - q, boxSizing: 'border-box', zIndex: 3}} />;
          })()}
          {showCursor && pos && <Cursor x={(pos[0] - cam[0]) * z} y={(pos[1] - cam[1]) * z} s={Math.min(1.4, Math.max(0.9, z)) * (s.act === 'click' && since >= 0 && since < 6 ? 0.85 : 1)} />}
          {s.key && since >= 0 && since < 45 && (
            <div style={{position: 'absolute', left: '50%', bottom: 24, transform: 'translateX(-50%)', background: 'rgba(23,23,25,0.88)', color: '#fff', fontFamily: MONO, fontSize: 30, fontWeight: 700, padding: '10px 22px', borderRadius: 14, opacity: since > 35 ? (45 - since) / 10 : 1, zIndex: 5, whiteSpace: 'nowrap'}}>⌨ {s.key}</div>
          )}
        </div>
      </div>
      <div style={{flex: 1}}>
        <div style={{fontFamily: MONO, fontSize: 20, fontWeight: 700, color: C.red, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12}}>{title}</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
          {say.map((x, i) => {
            const on = i === sayIdx, done = i < sayIdx;
            return (
              <div key={i} style={{display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 14px', borderRadius: 14, background: on ? C.redSoft : '#fff', border: `2px solid ${on ? C.red : C.line}`, opacity: frame >= x.t - L - move ? 1 : 0.28, transform: on ? 'translateX(-6px)' : 'none'}}>
                <span style={{minWidth: 34, height: 34, borderRadius: 999, background: done ? C.green : on ? C.red : C.muted, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{done ? '✓' : i + 1}</span>
                <span style={{fontSize: 22, fontWeight: on ? 800 : 600, color: C.ink, lineHeight: 1.3}}>{x.say}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
