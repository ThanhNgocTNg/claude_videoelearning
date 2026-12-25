import React from 'react';
import {C, HEAD} from '../lib/theme';
import {useScene} from '../lib/timeline';
import {Appear, Card, Chip, Kicker, Row, Small, Swap} from '../lib/ui';
import {BarChart, FlowSteps, Formula, Funnel, KpiTile, Matrix2x2, NatureTag, NumberedPoints, Person, Speech} from '../lib/biz';
import {META} from './script';

/* MẪU KỸ THUẬT · MAN101 Lesson 01 (tình huống giả định). Cần engine/src/lib/biz.tsx.
   Dữ liệu dùng chung khai báo một lần ở đầu tệp; nhân vật giữ màu áo suốt môn. */
const MAI = <Person name="Chị Mai" role="Quản lý ba cửa hàng" color={C.sky} long hair="#3b2a22" />;
const STORES = [
  {label: 'Cửa hàng A', value: 135},
  {label: 'Cửa hàng B', value: 125},
  {label: 'Cửa hàng C', value: 90},
];

/* 1. Mở đầu */
export const S01: React.FC = () => {
  const {at} = useScene();
  const road = [
    ['bốn chức năng mà nhà quản trị', 'Bốn chức năng'],
    ['đọc một tình huống kinh doanh', 'Đọc một tình huống'],
    ['hai sai lầm thường gặp', 'Hai sai lầm thường gặp'],
  ];
  return (
    <div>
      <Chip size={26}>{META.lesson}</Chip>
      <div style={{fontFamily: HEAD, fontSize: 76, fontWeight: 700, letterSpacing: '-0.035em', color: C.ink, margin: '24px 0 40px', lineHeight: 1.05}}>{META.title}</div>
      <Row gap={20}>
        {road.map(([cue, label]) => (
          <Appear key={cue} at={at(cue)}><Chip color={C.ink} bg={C.panel} size={30}>{label}</Chip></Appear>
        ))}
      </Row>
    </div>
  );
};

/* 2. Bài toán */
export const S02: React.FC = () => {
  const {at} = useScene();
  return (
    <Row gap={56} style={{alignItems: 'center', justifyContent: 'center'}}>
      {MAI}
      <div style={{display: 'flex', flexDirection: 'column', gap: 26}}>
        <NatureTag kind="gia_dinh" text="số liệu minh họa" />
        <Row gap={28}>
          <KpiTile label="Tháng trước" value={420} unit="triệu đồng" at={at('Tháng trước')} />
          <KpiTile label="Tháng này" value={350} unit="triệu đồng" at={at('Tháng này chỉ còn')} tone="hot" delta="−16,7%" deltaTone="hot" />
        </Row>
        <Appear at={at('Chị Mai hỏi')}><Speech>Mình nên sửa ở đâu trước?</Speech></Appear>
      </div>
    </Row>
  );
};

/* 3. Bốn chức năng */
export const S03: React.FC = () => {
  const {at, frame} = useScene();
  const ts = [at('Hoạch định là'), at('Tổ chức là'), at('Lãnh đạo là'), at('Kiểm tra là')];
  const active = ts.filter((t) => frame >= t).length - 1;
  return (
    <FlowSteps
      active={active}
      loop="Điều chỉnh kế hoạch"
      steps={[
        {title: 'Hoạch định', sub: 'Đặt mục tiêu, chọn cách làm', at: ts[0]},
        {title: 'Tổ chức', sub: 'Phân công người và nguồn lực', at: ts[1]},
        {title: 'Lãnh đạo', sub: 'Dẫn dắt, tạo động lực', at: ts[2]},
        {title: 'Kiểm tra', sub: 'So kết quả với mục tiêu', at: ts[3]},
      ]}
    />
  );
};

/* 4. Hoạch định bằng phép tính */
export const S04: React.FC = () => {
  const {at} = useScene();
  const t = at('Doanh thu bằng số lượt khách');
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 48, alignItems: 'center'}}>
      <Formula terms={[
        {name: 'Doanh thu', value: '350 triệu', tone: 'hot', at: t},
        {op: '=', at: t},
        {name: 'Số lượt khách', value: '7.000', at: t},
        {op: '×', at: t},
        {name: 'Giá trị đơn trung bình', value: '50.000 đ', at: t},
      ]} />
      <Appear at={at('Muốn quay lại bốn trăm hai mươi triệu')}>
        <Row gap={24}>
          <Card accent={C.sky} active><Kicker color={C.sky}>Cách 1</Kicker><Small size={28}>Thêm lượt khách</Small></Card>
          <Card accent={C.sky} active><Kicker color={C.sky}>Cách 2</Kicker><Small size={28}>Tăng giá trị mỗi đơn</Small></Card>
        </Row>
      </Appear>
    </div>
  );
};

/* 5. Phễu khách */
export const S05: React.FC = () => {
  const {at, frame} = useScene();
  const a = at('Hai mươi nghìn người đi ngang');
  const hot = frame >= at('Bước rơi nhiều nhất') ? 1 : -1;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
      <Funnel unit="người" hot={hot} stages={[
        {label: 'Đi ngang cửa hàng', value: 20000, at: a},
        {label: 'Bước vào', value: 9000, at: a + 25},
        {label: 'Mua', value: 7000, at: a + 50},
        {label: 'Quay lại', value: 2100, at: a + 75},
      ]} />
      <NatureTag kind="minh_hoa" text="một tháng, ba cửa hàng" />
    </div>
  );
};

/* 6. Kiểm tra theo mục tiêu */
export const S06: React.FC = () => {
  const {at} = useScene();
  const a = at('Cửa hàng A đạt');
  const c = at('Riêng cửa hàng C');
  const bars = STORES.map((s, i) => ({...s, at: i < 2 ? a + i * 20 : c, tone: i === 2 ? ('hot' as const) : ('info' as const)}));
  return (
    <Row gap={56} style={{alignItems: 'center', justifyContent: 'center'}}>
      <BarChart bars={bars} max={160} unit="tr" target={{value: 140, label: 'Mục tiêu 140 tr'}} h={380} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 20, width: 520}}>
        <Appear at={at('Đây mới là điều đã quan sát')}><NatureTag kind="quan_sat" text="C thấp hơn hẳn" size={22} /></Appear>
        <Appear at={at('Đây mới là điều đã quan sát', 2.5)}><NatureTag kind="gia_thuyet" text="nguyên nhân ở C" size={22} /></Appear>
      </div>
    </Row>
  );
};

/* 7. Lỗi: việc gấp lấn việc quan trọng */
export const S07: React.FC = () => {
  const {at, frame} = useScene();
  const m = at('Ma trận ưu tiên chia việc');
  const hot = frame >= at('Việc quan trọng mà chưa gấp') ? 1 : -1;
  return (
    <Matrix2x2
      hot={hot}
      xAxis={['Gấp', 'Chưa gấp']}
      yAxis={['Quan trọng', 'Không quan trọng']}
      quads={[
        {title: 'Làm ngay', lines: ['Máy pha hỏng giờ cao điểm'], at: m},
        {title: 'Đặt lịch trước', lines: ['Đào tạo nhân viên cửa hàng C'], at: m + 12},
        {title: 'Giao cho người khác', lines: ['Thiếu ly, gọi nhà cung cấp'], at: m + 24, tone: 'dim'},
        {title: 'Bỏ qua', lines: ['Họp không có mục tiêu'], at: m + 36, tone: 'dim'},
      ]}
      h={520}
    />
  );
};

/* 8. Tổng kết */
export const S08: React.FC = () => {
  const {at} = useScene();
  const ph1 = (
    <Row gap={48} style={{alignItems: 'center', justifyContent: 'center'}}>
      {MAI}
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        <Appear at={at('Chị nên bắt đầu từ')}><Card accent={C.green} active><Small size={30}>Kiểm tra cửa hàng C trước</Small></Card></Appear>
        <Appear at={at('Chị nên bắt đầu từ', 2)}><Card accent={C.green} active><Small size={30}>Tìm vì sao khách đi ngang không vào</Small></Card></Appear>
      </div>
    </Row>
  );
  const ph2 = (
    <Row gap={48} style={{alignItems: 'flex-start'}}>
      <div style={{flex: 1.4}}>
        <NumberedPoints points={[
          {text: 'Bốn chức năng nối thành một vòng', at: at('Một, nhà quản trị')},
          {text: 'Hoạch định bắt đầu từ con số cụ thể', at: at('Hai, hoạch định')},
          {text: 'Kiểm tra: tách quan sát khỏi giả thuyết', at: at('Ba, kiểm tra')},
        ]} />
      </div>
      <Appear at={at('mở bài đọc')} style={{flex: 1}}>
        <Card active><Kicker>Việc tiếp theo</Kicker><Small size={28}>Mở bài đọc, làm phần tự kiểm tra cuối bài.</Small></Card>
      </Appear>
    </Row>
  );
  return <Swap at={at('Qua bài này')} a={ph1} b={ph2} />;
};

export const SCENE_COMPONENTS: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08];
export const SECTION_LABELS = ['', 'Bài toán', 'Khái niệm', 'Hoạch định', 'Phân tích', 'Kiểm tra', 'Lỗi thường gặp', ''];
export const PLAIN = new Set([0, 7]);
