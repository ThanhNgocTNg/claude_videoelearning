import React from 'react';
import {C, MONO} from './theme';

// Cửa sổ mã tối, cùng bảng màu với khung mã trong slide và bài đọc.
const COL = {kw: '#ff8c8c', fn: '#f6e3c8', str: '#a9d6b9', num: '#a9d6b9', com: '#8d8d95', def: '#f1edee', builtin: '#ffb38a'};
const KW = new Set(['def', 'for', 'in', 'if', 'elif', 'else', 'return', 'while', 'None', 'True', 'False', 'and', 'or', 'not', 'is', 'break', 'continue', 'import', 'from', 'class', 'pass']);
const BUILTIN = new Set(['len', 'print', 'range', 'list', 'dict', 'str', 'int', 'sorted', 'sum', 'max', 'min']);

type Tok = {t: string; c: string};

export const highlightLine = (line: string): Tok[] => {
  const out: Tok[] = [];
  const re = /(#.*$)|("[^"]*"|'[^']*')|(\b\d+\b)|([A-Za-z_]\w*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  let prev = '';
  while ((m = re.exec(line))) {
    const [tok, com, str, num, ident] = m;
    let c = COL.def;
    if (com) c = COL.com;
    else if (str) c = COL.str;
    else if (num) c = COL.num;
    else if (ident) {
      if (KW.has(ident)) c = COL.kw;
      else if (prev === 'def') c = COL.fn;
      else if (BUILTIN.has(ident)) c = COL.builtin;
    }
    out.push({t: tok, c});
    if (ident) prev = ident;
  }
  return out;
};

const Dots: React.FC = () => (
  <span style={{display: 'flex', gap: 8}}>
    {[0, 1, 2].map((k) => <i key={k} style={{width: 12, height: 12, borderRadius: 99, background: '#4a474d', display: 'block'}} />)}
  </span>
);

/** Khối mã tô màu. hl: các dòng (0-based) đang nói. dim: làm mờ các dòng còn lại khi có hl. */
export const CodeView: React.FC<{code: string; hl?: number[]; bad?: boolean; title?: string; size?: number; dim?: boolean}> = ({code, hl = [], bad, title, size = 32, dim = true}) => (
  <div style={{borderRadius: 22, overflow: 'hidden', background: C.codeBg, border: `3px solid ${bad ? C.red : C.codeBg}`, boxShadow: '0 24px 55px rgba(23, 23, 25, 0.18)'}}>
    <div style={{padding: '14px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: bad ? '#3a1518' : C.codeHead, borderBottom: '1px solid #2f2d33'}}>
      <span style={{fontFamily: MONO, fontSize: 22, fontWeight: 600, color: bad ? '#ff8c8c' : '#b9b3b6', letterSpacing: '0.02em'}}>{title ?? ''}</span>
      <Dots />
    </div>
    <div style={{padding: '20px 0'}}>
      {code.split('\n').map((ln, i) => {
        const on = hl.includes(i);
        const faded = dim && hl.length > 0 && !on;
        return (
          <div key={i} style={{display: 'flex', fontFamily: MONO, fontSize: size, lineHeight: 1.6, whiteSpace: 'pre', padding: '0 28px 0 0', background: on ? 'rgba(255,140,140,0.13)' : 'transparent', borderLeft: `6px solid ${on ? C.red : 'transparent'}`, opacity: faded ? 0.4 : 1}}>
            <span style={{width: 60, textAlign: 'right', paddingRight: 22, color: '#5d5a60', fontSize: size * 0.8}}>{i + 1}</span>
            <span style={{fontWeight: on ? 700 : 500}}>{highlightLine(ln).map((tk, k) => <span key={k} style={{color: tk.c}}>{tk.t}</span>)}</span>
          </div>
        );
      })}
    </div>
  </div>
);
