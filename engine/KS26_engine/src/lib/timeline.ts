import React, {createContext, useContext} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type Sentence = {text: string; start: number; end: number}; // giây, tính từ đầu phân cảnh
export type SceneTimeline = {duration: number; sentences: Sentence[]};
export type Timeline = Record<string, SceneTimeline>;

export const SceneContext = createContext<SceneTimeline | null>(null);

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/**
 * Hook của một phân cảnh.
 * at(cụm từ): frame mà giọng đọc bắt đầu nói cụm từ đó. Câu chứa cụm từ có mốc thật (đọc từng câu),
 * vị trí trong câu ước lượng theo số tiếng. Mốc bị kéo sớm lại để mọi hình đều ở trên màn hình
 * ít nhất HOLD giây trước khi cảnh kết thúc.
 */
export const useScene = () => {
  const tl = useContext(SceneContext);
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  if (!tl) {
    throw new Error('Thiếu SceneContext');
  }
  const HOLD = 3;
  const latest = durationInFrames - Math.round(HOLD * fps);
  const at = (phrase: string, offsetSec = 0) => {
    const p = phrase.toLowerCase();
    const s = tl.sentences.find((x) => x.text.toLowerCase().includes(p));
    if (!s) {
      throw new Error(`Không thấy cụm "${phrase}" trong lời đọc`);
    }
    const idx = s.text.toLowerCase().indexOf(p);
    const frac = words(s.text.slice(0, idx)).length / Math.max(1, words(s.text).length);
    const t = s.start + frac * (s.end - s.start) - 0.15 + offsetSec;
    return Math.max(0, Math.min(latest, Math.round(t * fps)));
  };
  const speechEnd = Math.round((tl.sentences[tl.sentences.length - 1]?.end ?? tl.duration) * fps);
  return {frame, fps, dur: durationInFrames, at, speechEnd, sentences: tl.sentences};
};

/** Phụ đề: mỗi câu cắt thành cụm ≤ maxChars theo dấu phẩy, hai chấm; thời gian chia theo số tiếng. */
export const captionChunks = (sentences: Sentence[], fps: number, maxChars = 84) => {
  const out: {text: string; from: number; to: number}[] = [];
  for (const s of sentences) {
    const pieces = s.text.split(/(?<=[,:;])\s+/);
    const groups: string[] = [];
    let cur = '';
    for (const pc of pieces) {
      if (cur && (cur + ' ' + pc).length > maxChars) {
        groups.push(cur);
        cur = pc;
      } else {
        cur = cur ? cur + ' ' + pc : pc;
      }
    }
    if (cur) {
      groups.push(cur);
    }
    const total = words(s.text).length;
    let acc = 0;
    for (const g of groups) {
      const from = s.start + (acc / total) * (s.end - s.start);
      acc += words(g).length;
      const to = s.start + (acc / total) * (s.end - s.start);
      out.push({text: g, from: Math.round(from * fps), to: Math.round(to * fps)});
    }
  }
  return out;
};

export const SceneProvider: React.FC<{value: SceneTimeline; children: React.ReactNode}> = ({value, children}) =>
  React.createElement(SceneContext.Provider, {value}, children);
