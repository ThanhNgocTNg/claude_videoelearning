import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {fitText} from '@remotion/layout-utils';
import {C, FONT, HEAD, LOGO, MONO, SHADOW, SHADOW_HOT} from './theme';
import {captionChunks, useScene} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const ease = (frame: number, start: number, len = 14) =>
  interpolate(frame, [start, start + len], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

/** Khối xuất hiện (mờ dần + trượt lên) từ frame `at`. */
export const Appear: React.FC<{at: number; children: React.ReactNode; dy?: number; style?: React.CSSProperties}> = ({at, children, dy = 28, style}) => {
  const frame = useCurrentFrame();
  const t = ease(frame, at);
  return <div style={{opacity: t, transform: `translateY(${(1 - t) * dy}px)`, ...style}}>{children}</div>;
};

/** Hai trạng thái nối tiếp: phần A mờ đi, phần B hiện lên từ frame `at`. */
export const Swap: React.FC<{at: number; a: React.ReactNode; b: React.ReactNode}> = ({at, a, b}) => {
  const frame = useCurrentFrame();
  const t = ease(frame, at, 12);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - t, display: t >= 1 ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center'}}>{a}</div>
      <div style={{position: 'absolute', inset: 0, opacity: t, display: t <= 0 ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - t) * 24}px)`}}>{b}</div>
    </div>
  );
};

const TITLE_W = 1600;
const pad2 = (n: number) => String(n).padStart(2, '0');

/** Logo Rikkei Education + vạch ngăn + nhãn môn học (giống brandmark của slide). */
const Brandmark: React.FC<{header: string}> = ({header}) => (
  <div style={{position: 'absolute', top: 44, left: 96, display: 'flex', alignItems: 'center', gap: 22}}>
    <Img src={LOGO} style={{height: 46, width: 'auto'}} />
    <span style={{width: 2, height: 30, background: C.line}} />
    <span style={{fontFamily: MONO, fontSize: 21, fontWeight: 600, color: C.red, letterSpacing: '0.12em', textTransform: 'uppercase'}}>{header}</span>
  </div>
);

/** Thanh tiến độ mảnh ở mép trên + bộ đếm cảnh ở góc phải. */
const Progress: React.FC<{index: number; total: number; progress: number}> = ({index, total, progress}) => (
  <>
    <div style={{position: 'absolute', left: 0, top: 0, height: 6, width: `${progress * 100}%`, background: C.red}} />
    <div style={{position: 'absolute', top: 52, right: 96, fontFamily: MONO, fontSize: 24, color: C.muted}}>
      <b style={{color: C.red}}>{pad2(index + 1)}</b> / {pad2(total)}
    </div>
  </>
);

/** Số cảnh in mờ cỡ lớn ở góc dưới phải (giống số chương của slide). */
const Watermark: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', right: 70, bottom: 40, fontFamily: HEAD, fontSize: 360, fontWeight: 700, lineHeight: 0.8, letterSpacing: '-0.06em', color: 'rgba(23,23,25,0.035)'}}>{text}</div>
);

const Caption: React.FC = () => {
  const {frame, fps, sentences} = useScene();
  const chunks = captionChunks(sentences, fps);
  const cur = chunks.find((c) => frame >= c.from && frame < c.to + 6);
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', left: 200, right: 200, bottom: 44, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(23,23,25,0.9)', color: '#fff', fontSize: 34, fontWeight: 500, lineHeight: 1.35, padding: '12px 30px', borderRadius: 16, textAlign: 'center'}}>{cur.text}</div>
    </div>
  );
};

/** Nhãn phần (eyebrow): vạch đỏ + chữ đơn cách in hoa. */
export const Eyebrow: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.red}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18, fontFamily: MONO, fontSize: 24, fontWeight: 600, color, letterSpacing: '0.14em', textTransform: 'uppercase'}}>
    <span style={{width: 48, height: 3, background: color, display: 'block'}} />
    {children}
  </div>
);

/** Khung chung: brandmark, nhãn phần + tiêu đề, vùng nội dung căn giữa, phụ đề ≤ 2 dòng, tiến độ. */
export const SceneFrame: React.FC<{section: string; title: string; index: number; total: number; header?: string; children: React.ReactNode}> = ({section, title, index, total, header = 'IT-301 · Lesson 01', children}) => {
  const {frame, dur} = useScene();
  const progress = (index + frame / dur) / total;
  const head = ease(frame, 0, 14);
  const titleSize = Math.min(64, fitText({text: title, withinWidth: TITLE_W, fontFamily: HEAD, fontWeight: '700'}).fontSize);
  return (
    <AbsoluteFill style={{background: C.bg, fontFamily: FONT, color: C.ink}}>
      <Watermark text={pad2(index + 1)} />
      <Brandmark header={header} />
      <Progress index={index} total={total} progress={progress} />
      <div style={{position: 'absolute', top: 132, left: 96, right: 96, opacity: head, transform: `translateY(${(1 - head) * 22}px)`}}>
        <Eyebrow>{section}</Eyebrow>
        <div style={{fontFamily: HEAD, fontSize: titleSize, fontWeight: 700, letterSpacing: '-0.035em', color: C.ink, marginTop: 14, whiteSpace: 'nowrap', lineHeight: 1.05}}>{title}</div>
      </div>
      <div style={{position: 'absolute', top: 270, left: 96, right: 96, bottom: 190, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: '100%'}}>{children}</div>
      </div>
      <Caption />
    </AbsoluteFill>
  );
};

/** Cảnh mở đầu và kết thúc: kiểu trang bìa của slide (vòng tròn mảnh, không tiêu đề phần). */
export const PlainFrame: React.FC<{index: number; total: number; header?: string; mark?: string; children: React.ReactNode}> = ({index, total, header = 'IT-301 · Cấu trúc dữ liệu và giải thuật I', mark = '', children}) => {
  const {frame, dur} = useScene();
  const progress = (index + frame / dur) / total;
  const ring = ease(frame, 0, 30);
  return (
    <AbsoluteFill style={{background: C.bg, fontFamily: FONT, color: C.ink}}>
      <div style={{position: 'absolute', width: 980, height: 980, borderRadius: '50%', border: `2px solid ${C.line}`, right: -220, top: 50, opacity: ring, transform: `scale(${0.9 + 0.1 * ring})`}} />
      <div style={{position: 'absolute', width: 620, height: 620, borderRadius: '50%', border: `2px solid ${C.redLine}`, right: -40, top: 230, opacity: ring}} />
      <Watermark text={mark} />
      <Brandmark header={header} />
      <Progress index={index} total={total} progress={progress} />
      <div style={{position: 'absolute', top: 170, left: 160, right: 160, bottom: 200, display: 'flex', alignItems: 'center'}}>
        <div style={{width: '100%'}}>{children}</div>
      </div>
      <Caption />
    </AbsoluteFill>
  );
};

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; accent?: string; active?: boolean}> = ({children, style, accent = C.red, active}) => (
  <div style={{background: C.card, border: `2px solid ${active ? accent : C.line}`, borderRadius: 24, padding: 34, boxShadow: active ? `${SHADOW_HOT}, 0 0 0 4px rgba(190,17,28,0.08)` : SHADOW, boxSizing: 'border-box', ...style}}>{children}</div>
);

export const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.red}) => (
  <div style={{fontFamily: MONO, fontSize: 22, fontWeight: 600, color, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12}}>{children}</div>
);

export const Big: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 44, color = C.ink}) => (
  <div style={{fontFamily: HEAD, fontSize: size, fontWeight: 700, letterSpacing: '-0.025em', color, lineHeight: 1.15}}>{children}</div>
);

export const Small: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 30}) => (
  <div style={{fontSize: size, color: C.text, lineHeight: 1.45, marginTop: 12}}>{children}</div>
);

export const Chip: React.FC<{children: React.ReactNode; color?: string; bg?: string; size?: number}> = ({children, color = C.red, bg = C.redSoft, size = 32}) => (
  <div style={{display: 'inline-block', padding: '12px 28px', borderRadius: 999, background: bg, color, fontSize: size, fontWeight: 700}}>{children}</div>
);

export const Row: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 32, style}) => (
  <div style={{display: 'flex', gap, alignItems: 'stretch', ...style}}>{children}</div>
);

export const useFps = () => useVideoConfig().fps;
