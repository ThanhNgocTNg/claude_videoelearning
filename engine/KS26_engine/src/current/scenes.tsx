import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, HEAD, MONO} from '../lib/theme';
import {useScene} from '../lib/timeline';
import {Card, Chip, Kicker, Row, Small, Swap} from '../lib/ui';
import {BigStat, Demo, EqualRow, FlowSteps, MiniSheet, NatureTag, Person, Pop, RecDemo, Speech, Stage, ThinkPause, Tile} from '../lib/biz';
import type {RecStep, Shot} from '../lib/biz';
import type {Sentence} from '../lib/timeline';
import {META} from './script';

/* DA101 · Session 02 · Lesson 01 · Các thành phần trong tổ chức dữ liệu (2026-12-10).
   Ảnh quay thật Google Sheets (1568 x 741) ở voice/real/<mã>.jpg. Tình huống Coolmate giả định theo bài đọc. */

export const TRANSITION = 'slide';
const SRC_H = 741;
const TOOL = 'Google Sheets · quay thật · dữ liệu giả định';
/* Quay màn hình thời gian thực (voice/real/rec_s02l01.mp4, 1920 x 906; toạ độ theo khung 1568 x 740). */
const REC = {src: 'rec_s02l01.mp4', srcW: 1568, srcH: 740, tool: 'Google Sheets · quay màn hình thật · dữ liệu giả định', winW: 1010, winH: 514};

const LEAD = <Person name="Trưởng nhóm dữ liệu" role="Coolmate · vận hành đa kênh" color={C.sky} />;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const endOf = (sents: Sentence[], fps: number, phrase: string) => {
  const s = sents.find((x) => x.text.toLowerCase().includes(phrase.toLowerCase()));
  return Math.round((s ? s.end : 0) * fps);
};

const Overlay: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to + 12) return null;
  const o = Math.min(interpolate(frame, [from, from + 8], [0, 1], clamp), interpolate(frame, [to, to + 12], [1, 0], clamp));
  return (
    <div style={{position: 'absolute', left: -40, right: -40, top: -30, bottom: -30, zIndex: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `rgba(255,253,252,${0.88 * o})`, opacity: o}}>
      {children}
    </div>
  );
};

const Line: React.FC<{n: number | string; text: string; color?: string; fs?: number}> = ({n, text, color = C.red, fs = 28}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: `2px solid ${C.line}`, borderRadius: 18, padding: '14px 20px'}}>
    <span style={{width: 52, height: 52, borderRadius: 999, background: color, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{n}</span>
    <span style={{fontSize: fs, fontWeight: 700, color: C.ink, lineHeight: 1.3}}>{text}</span>
  </div>
);

/** Ô dữ liệu mô phỏng với căn lề theo kiểu dữ liệu. */
const Cell: React.FC<{v: string; align: 'left' | 'right' | 'center'; hot?: boolean; w?: number}> = ({v, align, hot, w = 300}) => (
  <div style={{width: w, height: 64, border: `3px solid ${hot ? C.red : C.line}`, background: hot ? C.redSoft : '#fff', borderRadius: 10, fontFamily: MONO, fontSize: 30, fontWeight: 600, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center', padding: '0 16px', boxSizing: 'border-box'}}>{v}</div>
);

/* 1. Mở đầu */
/* Demo cho phần lý thuyết: quay màn hình thật (voice/real/rec_v2b.mp4, khung 1568 x 709). */
const REC2 = {src: 'rec_v2b.mp4', srcW: 1568, srcH: 709, tool: 'Google Sheets · quay màn hình thật · dữ liệu giả định', winW: 1010, winH: 514};
const R2 = (steps: RecStep[], title: string) => <RecDemo {...REC2} steps={steps} title={title} />;

export const S01: React.FC = () => {
  const {at} = useScene();
  const ph1 = (
    <Row gap={46} style={{alignItems: 'center', width: 1600}}>
      <Pop at={at('Ở Session một')} dir="left">
        <FlowSteps boxW={250} fs={24} steps={[
          {title: 'Thu thập', tone: 'dim', at: at('Ở Session một')},
          {title: 'Làm sạch', tone: 'hot', at: at('và làm sạch là bước bản lề')},
          {title: 'Phân tích', tone: 'dim', at: at('Ở Session một')},
          {title: 'Trình bày', tone: 'dim', at: at('Ở Session một')},
        ]} />
      </Pop>
      <Pop at={at('Nhưng trước khi làm sạch')} dir="zoom">
        <div style={{fontFamily: HEAD, fontSize: 60, fontWeight: 800, color: C.ink, lineHeight: 1.15, maxWidth: 560}}>Bảng “sạch” <span style={{color: C.red}}>trông như thế nào?</span></div>
      </Pop>
    </Row>
  );
  const ph2 = (
    <div>
      <Pop at={at('Trong Lesson một này')} dir="left"><Chip size={26}>DA101 · {META.lesson} · Session 02</Chip></Pop>
      <Pop at={at('Trong Lesson một này', 0.4)} dir="up"><div style={{fontFamily: HEAD, fontSize: 64, fontWeight: 700, letterSpacing: '-0.035em', color: C.ink, margin: '22px 0 36px', lineHeight: 1.08, maxWidth: 1450}}>{META.title}</div></Pop>
      <EqualRow cols={3} gap={20} w={1450}>
        <Tile k="01" title="Google Sheets và vì sao doanh nghiệp dùng" tone="info" at={at('Đầu tiên, làm quen với Google Sheets')} fs={27} />
        <Tile k="02" title="Thành phần bảng và 5 kiểu dữ liệu" tone="info" at={at('Tiếp theo, gọi tên các thành phần')} fs={27} />
        <Tile k="03" title="4 nguyên tắc + chuẩn hóa trên Sheets thật" tone="hot" at={at('Cuối cùng, áp dụng bốn nguyên tắc')} fs={27} />
      </EqualRow>
    </div>
  );
  return <Swap at={at('Trong Lesson một này')} a={ph1} b={ph2} />;
};

/* 2. Bốn trang tính không ghép được */
export const S02: React.FC = () => {
  const {at, fps, sentences} = useScene();
  const q = at('vì sao bộ lọc lại báo lỗi');
  const qe = endOf(sentences, fps, 'vì sao bộ lọc lại báo lỗi');
  const ph1 = (
    <Row gap={40} style={{alignItems: 'center', width: 1600}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 16, width: 520}}>
        <Pop at={0} dir="left">{LEAD}</Pop>
        <Pop at={at('Đây là tình huống giả định')} dir="left"><NatureTag kind="gia_dinh" /></Pop>
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 20}}>
        <EqualRow cols={4} gap={14} w={1000}>
          <Tile title="Trang web" tone="info" at={at('trang web riêng')} fs={26} />
          <Tile title="Shopee" tone="info" at={at('Shopee, Lazada')} fs={26} />
          <Tile title="Lazada" tone="info" at={at('Lazada và TikTok Shop')} fs={26} />
          <Tile title="TikTok Shop" tone="info" at={at('Lazada và TikTok Shop', 0.5)} fs={26} />
        </EqualRow>
        <Pop at={at('Đợt siêu khuyến mãi')} dir="up"><Chip size={26} color={C.sky} bg={C.skySoft}>Siêu khuyến mãi 11/2024 · 4 trang tính từ 4 nhân sự</Chip></Pop>
        <Pop at={at('Trưởng nhóm cần ghép chúng lại')} dir="up"><Speech size={28}>Ghép lại để lọc đơn theo kho giao hàng</Speech></Pop>
      </div>
    </Row>
  );
  const shots: Shot[] = [
    {k: 'L01_c9_a_report', t: at('Nhưng một tệp được trình bày'), tag: 'obs', label: 'Bảng kiểu báo cáo để in', text: 'Đẹp khi in, nhưng máy không đọc được', c: [0, 100, 760]},
    {k: 'L01_c9_a_report', t: at('Có hai dòng tiêu đề gộp ô'), tag: 'obs', label: 'Lỗi 1 · 2', text: 'Tiêu đề gộp ô, nhiều tầng · dòng trống giữa các tuần', c: [0, 100, 760], rects: [[37, 135, 532, 188], [37, 275, 532, 291]]},
    {k: 'L01_c9_a_report', t: at('Có cả dòng tổng cộng'), tag: 'obs', label: 'Lỗi 3 · 4', text: 'Dòng tổng giữa bảng · số lẫn chữ “VNĐ”', c: [0, 100, 760], rects: [[37, 258, 532, 275], [449, 223, 532, 240], [449, 309, 532, 326]]},
  ];
  const ph2 = <Demo shots={shots} tool={TOOL} srcH={SRC_H} winW={1000} winH={560} />;
  return (
    <div style={{position: 'relative', height: 600}}>
      <Swap at={at('Nhưng một tệp được trình bày')} a={ph1} b={ph2} />
      <Overlay from={q} to={qe + Math.round(3.4 * fps)}>
        <ThinkPause at={q} start={qe} q="Vì sao bộ lọc lại báo lỗi?" options={['Máy tính chậm', 'Cách tổ chức bảng', 'Thiếu dữ liệu']} />
      </Overlay>
    </div>
  );
};

/* 3. Bảng đẹp khi in chưa chắc dùng được */
export const S03: React.FC = () => {
  const {at} = useScene();
  const ph1 = (
    <EqualRow cols={2} gap={30} w={1500}>
      <Tile k="In" title="Bảng báo cáo để in" sub="Gộp ô tiêu đề, dòng trống chia nhóm, ghi chú trong cột số" tone="warn" at={at('Nhiều nhân viên văn phòng')} fs={32} />
      <Tile k="Data" title="Bảng dữ liệu để phân tích" sub="Phẳng, mỗi dòng một bản ghi, mỗi cột một kiểu" tone="ok" at={at('Vì vậy, bảng để lưu')} fs={32} />
    </EqualRow>
  );
  const ph2 = (
    <Row gap={40} style={{alignItems: 'center', width: 1600}}>
      <div style={{width: 640}}>
        <MiniSheet cols={['Tuần', 'Doanh thu']} at={at('Tệ hơn, các hàm thống kê')} step={6} hotCol={1}
          rows={[['Tuần 1', '1.204.000'], ['Tổng tuần 1', '1.204.000'], ['Tuần 2', '1.643.000'], ['Tổng tuần 2', '1.643.000']]}
          formula="=SUM(B2:B5)" formulaAt={at('hoặc cộng thêm cả dòng tổng phụ')} result="5.694.000 (gấp đôi!)" w={640} />
      </div>
      <div style={{flex: 1}}>
        <FlowSteps boxW={270} fs={25} steps={[
          {title: 'Sửa tay hàng giờ', tone: 'warn', at: at('Người làm phân tích khi nhận bảng')},
          {title: 'Doanh thu đếm gấp đôi', tone: 'hot', at: at('Doanh thu bị đếm gấp đôi')},
          {title: 'Quyết định sai, mất tiền thật', tone: 'hot', at: at('Nếu quản lý dựa vào đó')},
        ]} />
      </div>
    </Row>
  );
  return <Swap at={at('Tệ hơn, các hàm thống kê')} a={ph1} b={ph2} />;
};

/* 4. Google Sheets và bốn ưu thế */
export const S04: React.FC = () => {
  const {at} = useScene();
  return <Swap at={at("Một, nhiều bộ phận cùng làm trên một tệp duy nhất")} a={<S04_lt />} b={R2([
    {t: 0, at: 11.1, act: 'none', cam: [800, 0, 768]},
    {t: at("Một, nhiều bộ phận cùng làm trên một tệp duy nhất"), at: 12.3, cur: [1418, 23], act: 'move', cam: [800, 0, 768], say: "Share: nhiều người cùng làm một tệp"},
    {t: at("Hai, tệp tự lưu lịch sử phiên bản"), at: 16.76, cur: [60, 37], act: 'click', cam: [0, 10, 800], say: "File → Version history"},
    {t: at("thao tác nhầm thì khôi phục lại được"), at: 22.01, cur: [370, 452], act: 'click', cam: [0, 10, 800]},
    {t: at("Ba, có đủ hàm xử lý văn bản"), at: 26.36, cur: [1440, 230], act: 'move', cam: [700, 0, 868], say: "Danh sách phiên bản để khôi phục", hold: 5},
  ], "Google Sheets: cộng tác · lịch sử phiên bản")} />;
};

/* Phần lý thuyết (hình gốc) của cảnh S04 */
const S04_lt: React.FC = () => {
  const {at} = useScene();
  const ph1 = <Demo shots={[{k: 'L02_c4_a', t: 0, tag: 'obs', label: 'Google Sheets', text: 'Bảng tính chạy trên trình duyệt, thuộc bộ công cụ văn phòng của Google', c: [0, 0, 1568]}]} tool={TOOL} srcH={SRC_H} winW={1000} winH={480} />;
  const ph2 = (
    <div style={{display: 'flex', flexDirection: 'column', gap: 24, width: 1600}}>
      <Pop at={at('Doanh nghiệp thương mại điện tử ưa dùng')} dir="left"><Kicker>4 ưu thế với doanh nghiệp</Kicker></Pop>
      <EqualRow cols={4} gap={18} w={1600}>
        <Tile k="1" title="Nhiều bộ phận, một tệp, cùng lúc" tone="info" at={at('Một, nhiều bộ phận')} fs={27} />
        <Tile k="2" title="Lịch sử phiên bản, khôi phục khi nhầm" tone="info" at={at('Hai, tệp tự lưu lịch sử')} fs={27} />
        <Tile k="3" title="Đủ hàm và bảng tổng hợp" tone="info" at={at('Ba, có đủ hàm')} fs={27} />
        <Tile k="4" title="Nối Google Forms, báo cáo tự cập nhật" tone="info" at={at('Bốn, kết nối thẳng')} fs={27} />
      </EqualRow>
    </div>
  );
  return <Swap at={at('Doanh nghiệp thương mại điện tử ưa dùng')} a={ph1} b={ph2} />;
};

/* 5. Ba thành phần của bảng */
export const S05: React.FC = () => {
  const {at, frame} = useScene();
  const tH = at('Mảnh đầu tiên là dòng tiêu đề');
  const tF = at('Mảnh thứ hai là trường thông tin');
  const tR = at('Mảnh thứ ba là bản ghi');
  const cols = ['Ma_Don', 'Ngay_Dat', 'Kenh_Ban', 'So_Luong', 'Gia_Tri_Don'];
  const rows = [['CM2411001', '11/11/2024', 'Website', '3', '597.000 ₫'], ['CM2411002', '11/11/2024', 'Shopee', '2', '358.000 ₫'], ['CM2411003', '12/11/2024', 'TikTok Shop', '1', '249.000 ₫']];
  const cw = 230;
  const hl = (on: boolean, color: string) => (on ? {background: color, outline: `4px solid ${C.ink}`} : {});
  return (
    <Row gap={40} style={{alignItems: 'center', width: 1600}}>
      <Pop at={0} dir="up">
        <div style={{display: 'grid', gridTemplateColumns: `repeat(5, ${cw}px)`, gap: 4, fontFamily: MONO, fontSize: 24}}>
          {cols.map((c, j) => <div key={c} style={{height: 62, display: 'flex', alignItems: 'center', padding: '0 12px', fontWeight: 800, borderRadius: 8, background: C.skySoft, ...(frame >= tH && frame < tF ? hl(true, '#ffe7a3') : {}), ...(frame >= tF && frame < tR && j === 2 ? hl(true, '#c9f0d6') : {})}}>{c}</div>)}
          {rows.map((r, i) => r.map((v, j) => <div key={`${i}-${j}`} style={{height: 58, display: 'flex', alignItems: 'center', justifyContent: j >= 3 ? 'flex-end' : 'flex-start', padding: '0 12px', borderRadius: 8, background: '#fff', border: `2px solid ${C.line}`, ...(frame >= tF && frame < tR && j === 2 ? hl(true, '#c9f0d6') : {}), ...(frame >= tR && i === 1 ? hl(true, '#ffd6d6') : {})}}>{v}</div>))}
        </div>
      </Pop>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 16}}>
        <Pop at={tH} dir="right"><Line n="H" text="Header · dòng tiêu đề duy nhất, tên cột ngắn, không trùng, không gộp" color={C.amber} fs={26} /></Pop>
        <Pop at={tF} dir="right"><Line n="F" text="Field · mỗi cột một thuộc tính, cùng kiểu dữ liệu" color={C.green} fs={26} /></Pop>
        <Pop at={tR} dir="right"><Line n="R" text="Record · mỗi hàng một đơn hàng, một sự kiện" color={C.red} fs={26} /></Pop>
      </div>
    </Row>
  );
};

/* 6. Năm kiểu dữ liệu */
export const S06: React.FC = () => {
  const {at} = useScene();
  return <Swap at={at("Kiểu văn bản dùng cho mã đơn")} a={<S06_lt />} b={R2([
    {t: 0, at: 60.73, act: 'none', cam: [0, 100, 600]},
    {t: at("Kiểu văn bản dùng cho mã đơn"), at: 61.93, cur: [160, 160], act: 'click', cam: [0, 100, 600], say: "Văn bản: DH001 căn trái"},
    {t: at("Kiểu số dùng cho số lượng hay tỉ lệ"), at: 65.58, cur: [160, 177], act: 'click', cam: [0, 100, 600], say: "Số: 25 căn phải"},
    {t: at("Kiểu tiền tệ thực chất vẫn là số"), at: 72.17, cur: [290, 68], act: 'click', cam: [0, 40, 700], say: "Tiền tệ: 199.000,00 đ"},
    {t: at("Kiểu ngày giờ cũng căn phải"), at: 76.13, cur: [160, 212], act: 'click', cam: [0, 100, 600], say: "Ngày: căn phải"},
    {t: at("Cuối cùng là kiểu luận lý"), at: 79.63, cur: [160, 229], act: 'click', cam: [0, 100, 600], say: "Luận lý: TRUE / FALSE"},
    {t: at("Nếu lưu số dưới dạng chữ"), at: 82.47, cur: [160, 246], act: 'click', cam: [0, 100, 600], say: "Số lưu dạng chữ: căn trái"},
    {t: at("đều cho kết quả sai"), at: 107.57, cur: [242, 177], act: 'move', cam: [0, 100, 600], say: "SUM bỏ qua 120 → chỉ ra 25", hold: 3.5},
  ], "Năm kiểu dữ liệu")} />;
};

/* Phần lý thuyết (hình gốc) của cảnh S06 */
const S06_lt: React.FC = () => {
  const {at} = useScene();
  const ph1 = (
    <EqualRow cols={5} gap={16} w={1600}>
      <Tile k="Text" title="CM-202501" sub="Căn trái · mã, tên, trạng thái" tone="info" at={at('Kiểu văn bản dùng cho')} fs={28} />
      <Tile k="Number" title="2 · 15%" sub="Căn phải · số lượng, tỉ lệ" tone="ok" at={at('Kiểu số dùng cho')} fs={28} />
      <Tile k="Currency" title="299.000 ₫" sub="Vẫn là số, chỉ thêm ký hiệu" tone="ok" at={at('Kiểu tiền tệ thực chất')} fs={28} />
      <Tile k="Date" title="11/11/2024" sub="Căn phải · bên trong là số đếm ngày" tone="warn" at={at('Kiểu ngày giờ cũng căn phải')} fs={28} />
      <Tile k="Boolean" title="TRUE / FALSE" sub="Căn giữa · đã giao hay chưa" tone="plain" at={at('Cuối cùng là kiểu luận lý')} fs={28} />
    </EqualRow>
  );
  const ph2 = (
    <Row gap={50} style={{alignItems: 'center', justifyContent: 'center', width: 1600}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        <Pop at={at('Nếu lưu số dưới dạng chữ')} dir="left"><Cell v="597000" align="right" /></Pop>
        <Pop at={at('Nếu lưu số dưới dạng chữ', 0.3)} dir="left"><Cell v="358.000 VNĐ" align="left" hot /></Pop>
        <Pop at={at('Nếu lưu số dưới dạng chữ', 0.6)} dir="left"><Cell v="249000" align="right" /></Pop>
      </div>
      <Pop at={at('các hàm tính tổng, tính trung bình')} dir="right">
        <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
          {['SUM · bỏ sót ô chữ', 'AVERAGE · sai', 'Sắp xếp theo ngày · sai'].map((x) => <Chip key={x} size={28}>✗ {x}</Chip>)}
        </div>
      </Pop>
    </Row>
  );
  return <Swap at={at('Nếu lưu số dưới dạng chữ')} a={ph1} b={ph2} />;
};

/* 7. Mẹo kiểm tra kiểu dữ liệu */
export const S07: React.FC = () => {
  const {at} = useScene();
  const ph1 = (
    <Row gap={50} style={{alignItems: 'center', justifyContent: 'center', width: 1600}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        <Pop at={at('Khi chưa ai chỉnh căn lề')} dir="left"><Cell v="597000 →" align="right" /></Pop>
        <Pop at={at('Một ô số mà lại nằm bên trái')} dir="left"><Cell v="← 358.000 VNĐ" align="left" hot /></Pop>
        <Pop at={at('Khi chưa ai chỉnh căn lề', 0.5)} dir="left"><Cell v="← Áo thun" align="left" /></Pop>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 16, width: 620}}>
        <Pop at={at('Cách nhanh nhất là nhìn lề')} dir="right"><Line n="1" text="Số, ngày → bên phải · chữ → bên trái" color={C.sky} /></Pop>
        <Pop at={at('Một ô số mà lại nằm bên trái')} dir="right"><Line n="!" text="Số nằm bên trái = đang bị lưu thành chữ" color={C.red} /></Pop>
      </div>
    </Row>
  );
  const steps: RecStep[] = [
    {t: 0, at: 12.5, cam: [300, 90, 700], act: 'none', hl: [[449, 223, 532, 240]], say: 'Ô “358.000 VNĐ” nằm lệch trái'},
    {t: at('Hàm kiểm tra là số'), at: 16.9, cur: [655, 215], act: 'click', say: '=ISNUMBER(F5) → TRUE: số thật'},
    {t: at('Hàm kiểm tra là chữ'), at: 23.6, cur: [655, 232], act: 'click', say: '=ISTEXT(F6) → TRUE: đang là chữ'},
  ];
  const ph2 = <RecDemo {...REC} steps={steps} title="Kiểm tra kiểu dữ liệu" />;
  return <Swap at={at('Cách thứ hai là dùng hàm kiểm tra')} a={ph1} b={ph2} />;
};

/* 8. Bốn nguyên tắc Tidy Data */
export const S08: React.FC = () => {
  const {at} = useScene();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 24, width: 1600}}>
      <Pop at={0} dir="left"><Kicker>Chuẩn Tidy Data · Hadley Wickham, 2014</Kicker></Pop>
      <EqualRow cols={4} gap={18} w={1600}>
        <Tile k="1" title="Một dòng tiêu đề" sub="Gọn ở dòng 1 → bộ lọc, Pivot nhận đúng cột" tone="info" at={at('Nguyên tắc một')} fs={29} />
        <Tile k="2" title="Không gộp ô" sub="Lặp giá trị nhóm ở từng dòng" tone="info" at={at('Nguyên tắc hai')} fs={29} />
        <Tile k="3" title="Không dòng trống, dòng tổng giữa bảng" sub="Tránh cộng doanh thu hai lần" tone="info" at={at('Nguyên tắc ba')} fs={29} />
        <Tile k="4" title="Mỗi cột một kiểu" sub="“349.000 VNĐ” → 349000 định dạng tiền" tone="info" at={at('Nguyên tắc bốn')} fs={29} />
      </EqualRow>
    </div>
  );
};

/* 9. Thực hành: bản sao, bỏ gộp ô */
export const S09: React.FC = () => {
  const {at} = useScene();
  const steps: RecStep[] = [
    {t: 0, at: 41, cam: [0, 100, 760], act: 'none', say: 'Bảng báo cáo gốc (giả định)'},
    {t: at('Các bạn bấm chuột phải vào thẻ trang tính'), at: 46.1, cur: [290, 727], act: 'click', cam: [0, 350, 760], say: 'Chuột phải thẻ trang tính → Duplicate'},
    {t: at('chọn Duplicate'), at: 56.6, cur: [270, 428], act: 'click'},
    {t: at('rồi đổi tên thành Structured Data'), at: 67.6, cur: [462, 727], act: 'click', say: 'Đổi tên bản sao: Structured Data'},
    {t: at('Làm vậy để nếu lỡ thao tác sai'), at: 72, act: 'none', hl: [[366, 716, 500, 738]], say: 'Giữ bản gốc để đối chiếu'},
    {t: at('Các bạn bấm vào ô vuông ở góc trên bên trái'), at: 82, cur: [18, 125], act: 'click', cam: [0, 20, 760], say: 'Bấm góc trên trái → chọn cả bảng'},
    {t: at('Trên thanh menu, chọn Format'), at: 86.2, cur: [214, 37], act: 'click', say: 'Format → Merge cells → Unmerge'},
    {t: at('rồi Merge cells'), at: 93.2, cur: [250, 302], act: 'move'},
    {t: at('rồi Unmerge'), at: 101.1, cur: [488, 386], act: 'click'},
    {t: at('Lệnh Unmerge tách'), at: 104, act: 'none', cam: [0, 100, 760], hl: [[37, 135, 532, 170]], say: 'Ô gộp → từng ô riêng, bộ lọc đọc đúng'},
    {t: at('Các bạn điền lại giá trị nhóm'), at: 118.8, cur: [573, 180], act: 'click', say: 'Điền cột Tuần cho từng dòng'},
    {t: at('và rút gọn tiêu đề'), at: 123, act: 'none', hl: [[532, 172, 615, 360]]},
  ];
  return <RecDemo {...REC} steps={steps} title="Bản sao · bỏ gộp ô" />;
};

/* 10. Thực hành: xóa dòng nhiễu, kiểu dữ liệu, khóa tiêu đề */
export const S10: React.FC = () => {
  const {at} = useScene();
  const steps: RecStep[] = [
    {t: 0, at: 139, cam: [0, 100, 760], act: 'none', say: 'Bước 3 · Xóa dòng nhiễu'},
    {t: at('Các bạn chọn các dòng tiêu đề báo cáo'), at: 140.8, cur: [18, 144], act: 'click', cam: [0, 100, 700]},
    {t: at('Bấm chuột phải vào số dòng'), at: 146.2, cur: [18, 369], act: 'click'},
    {t: at('chọn Delete selected rows'), at: 155.5, cur: [103, 387], act: 'click', say: 'Delete selected rows · dòng nhiễu bị cộng nhầm'},
    {t: at('Những dòng này không phải dữ liệu'), at: 158, act: 'none'},
    {t: at('Ô nào còn dính chữ VNĐ'), at: 171.3, cur: [490, 178], act: 'click', cam: [200, 100, 700], say: 'Gõ lại số, bỏ chữ VNĐ'},
    {t: at('Sau đó chọn cột giá trị đơn'), at: 176.9, cur: [490, 125], act: 'click', cam: [100, 20, 760], say: 'Format → Number → Currency: cột tiền tính được'},
    {t: at('rồi Currency'), at: 191.9, cur: [507, 322], act: 'click'},
    {t: at('Định dạng này giúp Google Sheets hiểu'), at: 193, act: 'none', cam: [0, 100, 760], hl: [[449, 135, 532, 256]]},
    {t: at('Chọn cột ngày đặt'), at: 196.1, cur: [160, 125], act: 'click', cam: [0, 20, 760], say: 'Format → Number → Date'},
    {t: at('để sắp xếp và lọc theo thời gian'), at: 201.6, cur: [497, 388], act: 'click'},
    {t: at('Cuối cùng, vào View'), at: 210.6, cur: [127, 37], act: 'click', say: 'View → Freeze → 1 row'},
    {t: at('rồi chọn một dòng'), at: 226.9, cur: [400, 123], act: 'click'},
    {t: at('Để kiểm tra, các bạn bấm vào biểu tượng phễu'), at: 231.2, cur: [1020, 70], act: 'click', cam: [300, 20, 1000], say: 'Create a filter → lọc thử theo kho'},
    {t: at('Nếu mọi cột đều có nút lọc'), at: 242.3, cur: [275, 144], act: 'click', cam: [0, 100, 760]},
  ];
  return <RecDemo {...REC} steps={steps} title="Dòng nhiễu · kiểu dữ liệu · khóa tiêu đề" />;
};

/* 11. Kết quả Coolmate */
export const S11: React.FC = () => {
  const {at} = useScene();
  const cols: [string, string][] = [['Ma_Don', 'Text'], ['Ngay_Dat', 'Date'], ['Kenh_Ban', 'Text'], ['Kho_Xuat', 'Text'], ['Nhom_San_Pham', 'Text'], ['So_Luong', 'Number'], ['Gia_Tri_Don', 'Currency'], ['Phi_Van_Chuyen', 'Currency'], ['Da_Giao', 'Boolean'], ['Yeu_Cau_Doi_Tra', 'Boolean']];
  const ph1 = (
    <div style={{display: 'flex', flexDirection: 'column', gap: 22, width: 1600}}>
      <Pop at={at('Áp dụng đúng quy trình này')} dir="left"><Kicker>Coolmate_Orders_Clean · 10 cột chuẩn trên dòng 1</Kicker></Pop>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12}}>
        {cols.map(([c, t], i) => (
          <Pop key={c} at={at('Đó là mã đơn', i * 0.35)} dir="up">
            <div style={{background: '#fff', border: `2px solid ${C.line}`, borderRadius: 14, padding: '12px 14px'}}>
              <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 800, color: C.ink}}>{c}</div>
              <div style={{fontFamily: MONO, fontSize: 20, color: C.sky, marginTop: 4}}>{t}</div>
            </div>
          </Pop>
        ))}
      </div>
    </div>
  );
  const ph2 = (
    <Row gap={50} style={{alignItems: 'center', justifyContent: 'center', width: 1600}}>
      <BigStat value={48000} at={at('Sau khi chuẩn hóa')} unit="+" label="đơn của cả 4 kênh" tone="info" size={96} />
      <BigStat value={3} at={at('chỉ mất chưa đầy ba phút')} prefix="< " unit=" phút" label="để gộp và lọc" tone="ok" size={96} burst />
      <Pop at={at('Bộ lọc chạy được')} dir="right"><Card active accent={C.green}><Small size={28}>Bộ lọc chạy · Pivot đo đúng tỉ lệ đổi trả theo kho và dòng sản phẩm</Small></Card></Pop>
    </Row>
  );
  return <Swap at={at('Sau khi chuẩn hóa')} a={ph1} b={ph2} />;
};

/* 12. Hai lỗi cấu trúc */
export const S12: React.FC = () => {
  const {at} = useScene();
  const ph1 = (
    <EqualRow cols={2} gap={30} w={1500}>
      <Tile k="✗ 1" title="Tô màu vàng thay cho cột Muc_Uu_Tien" sub="Hàm thông thường không lọc, không tính theo màu" tone="hot" at={at('Lỗi thứ nhất')} fs={30} />
      <Tile k="✗ 2" title="0912… nhập dạng số → mất số 0" sub="Số điện thoại, mã bắt đầu bằng 0" tone="hot" at={at('Lỗi thứ hai')} fs={30} />
    </EqualRow>
  );
  const ph2 = (
    <div style={{display: 'flex', flexDirection: 'column', gap: 18, width: 1600}}>
      <Pop at={at('Cách làm đúng')} dir="left"><Kicker color={C.green}>Cách làm đúng</Kicker></Pop>
      <EqualRow cols={3} gap={20} w={1600}>
        <Tile title="Tách trang dữ liệu phẳng và trang báo cáo" tone="ok" at={at('Cách làm đúng')} fs={28} />
        <Tile title="Mã, số điện thoại: Plain text trước khi nhập" tone="ok" at={at('Với mã và số điện thoại')} fs={28} />
        <Tile title="Tiền tệ: định dạng hiển thị, không gõ chữ" tone="ok" at={at('Với tiền tệ')} fs={28} />
      </EqualRow>
    </div>
  );
  return <Swap at={at('Cách làm đúng')} a={ph1} b={ph2} />;
};

/* 13. Tổng kết */
export const S13: React.FC = () => {
  const {at} = useScene();
  const ph1 = (
    <Demo shots={[{k: 'L01_c9_a_report', t: 0, tag: 'case', label: 'Trả lời câu hỏi đầu bài', text: 'Tiêu đề gộp ô · dòng trống · dòng tổng giữa bảng · chữ trong cột số', c: [0, 100, 760], rects: [[37, 135, 532, 188], [37, 258, 532, 291], [449, 223, 532, 240]]}]} tool={TOOL} srcH={SRC_H} winW={1000} winH={560} />
  );
  const pts: [string, string][] = [
    ['Một, mọi bảng phân tích', '1 dòng tiêu đề · các cột thuộc tính · các hàng bản ghi'],
    ['Hai, phân biệt đúng năm kiểu', '5 kiểu dữ liệu · nhìn lề để phát hiện ô sai kiểu'],
    ['Ba, bảng sạch theo bốn nguyên tắc', '4 nguyên tắc Tidy Data'],
  ];
  const ph2 = (
    <Row gap={44} style={{alignItems: 'center', width: 1600}}>
      <div style={{flex: 1.5, display: 'flex', flexDirection: 'column', gap: 16}}>
        <Pop at={at('Qua bài này')} dir="left"><Kicker>3 ý cần nhớ</Kicker></Pop>
        {pts.map(([cue, text], i) => <Pop key={cue} at={at(cue)} dir="left"><Line n={i + 1} text={text} /></Pop>)}
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 18}}>
        <Pop at={at('Ở Lesson hai')} dir="right"><Chip size={24} color={C.sky} bg={C.skySoft}>Lesson 2: Các lỗi thường gặp</Chip></Pop>
        <Pop at={at('các bạn mở bài đọc')} dir="right"><Card active><Kicker>Việc tiếp theo</Kicker><Small size={27}>Chuẩn hóa một bảng báo cáo theo 4 bước vừa làm.</Small></Card></Pop>
      </div>
    </Row>
  );
  return <Swap at={at('Qua bài này')} a={ph1} b={ph2} />;
};

export const SCENE_COMPONENTS: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13];
export const SECTION_LABELS = ['', 'Bài toán', 'Vì sao', 'Công cụ', 'Thành phần bảng', 'Kiểu dữ liệu', 'Kiểu dữ liệu', 'Tidy Data', 'Thực hành', 'Thực hành', 'Trả lời bài toán', 'Lỗi thường gặp', ''];
export const PLAIN = new Set([0, 12]);
