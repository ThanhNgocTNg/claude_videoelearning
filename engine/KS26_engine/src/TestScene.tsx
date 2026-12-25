import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';

const stages = ['Đo hiệu quả', 'CTDL tuyến tính', 'Tra cứu, sắp xếp, tìm kiếm', 'Tối ưu và kiểm chứng'];

export const TestScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#f8fafc', justifyContent: 'center', alignItems: 'center', fontFamily: 'Inter, system-ui, sans-serif'}}>
      <div style={{display: 'flex', gap: 32}}>
        {stages.map((s, i) => {
          const t = interpolate(frame, [i * 12, i * 12 + 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
          return (
            <div key={s} style={{width: 360, padding: 36, borderRadius: 24, background: '#fff', border: '2px solid #e2e8f0', opacity: t, transform: `translateY(${(1 - t) * 40}px)`}}>
              <div style={{color: '#be111c', fontSize: 28, fontWeight: 700}}>Chặng {i + 1}</div>
              <div style={{color: '#0f172a', fontSize: 40, fontWeight: 700, marginTop: 8}}>{s}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
