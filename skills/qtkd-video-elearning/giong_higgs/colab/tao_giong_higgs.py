"""Tạo giọng thuyết minh cho video bài học KS26 bằng Higgs TTS 3 (Boson AI), chạy trên Google Colab GPU.

Giọng: nhân bản từ giọng mẫu seed 7 (giong_seed7.wav, giọng nam khoảng 150 Hz) để mọi bài, mọi cảnh cùng một giọng.
Cách đọc: chia lời đọc thành cụm 2 câu, đọc từng cụm rồi ghép (đọc một lần cả đoạn dài bị vội và rơi câu).

Đầu ra giống hệt scripts/tao_giong.py (VieNeu) của KS26_engine, nên make_video.py dùng được ngay:
    <thư mục ra>/canhNN.wav       giọng từng phân cảnh (24 kHz, mono, 16-bit)
    <thư mục ra>/timeline.json    mốc bắt đầu/kết thúc từng câu (phụ đề, at('cụm từ'))
    <thư mục ra>/durations.json   độ dài từng cảnh
    <thư mục ra>/nhat_ky.txt      cảnh báo cụm nghi đọc vội/sót chữ (đã tự đọc lại)

Dùng trong Colab (sau khi cài thư viện, xem notebook):
    python tao_giong_higgs.py KICH_BAN_THU_AM.md --ref giong_seed7.wav --out ket_qua/L01
    ... --only 3,7          chỉ đọc lại cảnh 3 và 7
    ... --cum 1             mỗi cụm 1 câu (mốc câu chính xác nhất, giọng kém liền mạch hơn)
    ... --tag "<|emotion:contentment|>"   thẻ điều khiển đặt đầu mỗi cụm
Tệp .txt không có "## Phân cảnh" thì cả tệp được đọc thành một tệp doan01.wav.

Giấy phép: Boson Higgs TTS 3 - Creator Use Grant. Video công bố phải ghi nguồn "Boson AI's Higgs Audio".
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")  # cửa sổ PowerShell không in được tiếng Việt nếu thiếu dòng này

import numpy as np

REPO = "multimodalart/higgs-audio-v3-tts-4b-transformers"  # bản chuyển sang transformers (bản gốc bosonai chỉ có SGLang/vLLM)
REF_TEXT_MAC_DINH = ("Xin chào các bạn, chào mừng các bạn đến với bài học đầu tiên của khóa học. "
                     "Hôm nay chúng ta sẽ cùng nhau tìm hiểu những kiến thức nền tảng quan trọng nhất.")
SEED = 100
NHIET_DO = 0.7
MAX_KY_TU_CUM = 260      # cụm dài hơn thì tách, kể cả khi chưa đủ số câu
TOC_DO_THUONG = 16.0     # ký tự/giây ở giọng giảng bài (đo: 1.056 ký tự ~ 60 giây)
TOC_DO_MAX = 24.0        # nhanh hơn: nghi đọc vội hoặc sót chữ -> đọc lại
TOC_DO_MIN = 8.0         # chậm hơn: nghi kéo dài, lặp, ậm ừ -> đọc lại
SO_LAN_THU = 3


# ---------- đọc kịch bản (cùng mẫu với scripts/phat_am.py, tao_giong.py của KS26_engine) ----------

def doc_phan_canh(path: Path):
    s = path.read_text(encoding="utf-8")
    out = []
    for m in re.finditer(r"^## Phân cảnh (\d+)[^\n]*\n((?:<!--[^\n]*-->\n|File[^\n]*\n)*)\n> (.+?)\n", s, re.M | re.S):
        text = m.group(3).replace("**", "").replace(" / ", " ").strip()
        out.append((f"canh{int(m.group(1)):02d}", int(m.group(1)), text))
    if not out:
        text = " ".join(s.replace("**", "").split())
        if text:
            out.append(("doan01", 1, text))
    return out


def tach_cau(text: str) -> list[str]:
    # Đúng quy tắc tách câu của tao_giong.py và make_video.py: mốc câu phải khớp cụm từ trong scenes.tsx.
    return [p for p in re.split(r"(?<=[.?!])\s+", text) if p.strip()]


def gom_cum(cau: list[str], so_cau: int) -> list[list[str]]:
    cums, cur = [], []
    for c in cau:
        if cur and (len(cur) >= so_cau or len(" ".join(cur + [c])) > MAX_KY_TU_CUM):
            cums.append(cur)
            cur = []
        cur.append(c)
    if cur:
        cums.append(cur)
    return cums


# ---------- xử lý âm thanh ----------

def _rms_khung(x: np.ndarray, sr: int, khung=0.02):
    n = max(1, int(sr * khung))
    m = len(x) // n
    if m == 0:
        return np.array([float(np.sqrt(np.mean(x ** 2)) if len(x) else 0.0)]), n
    return np.sqrt(np.mean(x[: m * n].reshape(m, n) ** 2, axis=1) + 1e-12), n


def cat_lang_hai_dau(x: np.ndarray, sr: int, chua_dau=0.15, chua_cuoi=0.08):
    """Bỏ khoảng lặng đầu/cuối cho khoảng nghỉ giữa các cụm luôn đều.
    Ngưỡng thấp (1,5% đỉnh) và chừa 150 ms trước tiếng đầu để không cắt phụ âm nhẹ (c, th, s, tr);
    vào và ra dần 8 ms để không có tiếng tách."""
    rms, n = _rms_khung(x, sr)
    nguong = max(rms.max() * 0.015, 1e-4)
    co = np.where(rms > nguong)[0]
    if len(co) == 0:
        return x
    a = max(0, co[0] * n - int(sr * chua_dau))
    b = min(len(x), (co[-1] + 1) * n + int(sr * chua_cuoi))
    y = x[a:b].copy()
    f = min(len(y) // 4, int(sr * 0.008))
    if f > 0:
        y[:f] *= np.linspace(0, 1, f)
        y[-f:] *= np.linspace(1, 0, f)
    return y


def dau_dot_ngot(x: np.ndarray, sr: int) -> float:
    """Tỉ lệ năng lượng 20 ms đầu so với đỉnh. Cao (> 0,25) nghĩa là câu bắt đầu giữa chừng một âm:
    mô hình đã nuốt phụ âm đầu (lỗi "cụ thể" thành "ụ thể"). Đo trên âm thanh thô trước khi cắt lặng."""
    rms, _ = _rms_khung(x, sr)
    if len(rms) < 3 or rms.max() <= 0:
        return 0.0
    return float(rms[0] / rms.max())


NGUONG_DAU_DOT = 0.25
DAN_DAU = ["", "… ", "... "]  # thử đọc lại với dấu ngắt ở đầu để mô hình có nhịp lấy hơi trước tiếng đầu


def chuan_am_luong(x: np.ndarray, sr: int, muc_db=-20.0):
    rms, _ = _rms_khung(x, sr)
    noi = rms[rms > rms.max() * 0.1]
    hien = float(np.sqrt(np.mean(noi ** 2))) if len(noi) else float(np.sqrt(np.mean(x ** 2)) + 1e-9)
    y = x * (10 ** (muc_db / 20) / max(hien, 1e-6))
    dinh = float(np.abs(y).max()) if len(y) else 0.0
    return y * (0.95 / dinh) if dinh > 0.95 else y


def moc_tach_cau(x: np.ndarray, sr: int, cau: list[str]) -> list[float]:
    """Thời điểm chuyển câu trong một cụm: ước theo số ký tự, rồi dời tới chỗ lặng nhất gần đó."""
    dur = len(x) / sr
    tong = sum(len(c) for c in cau)
    rms, n = _rms_khung(x, sr)
    # trung bình trượt 160 ms: tìm quãng nghỉ thật chứ không phải chỗ ngắt phụ âm
    w = max(1, int(0.16 * sr / n))
    tron = np.convolve(rms, np.ones(w) / w, mode="same")
    moc, acc = [], 0
    for c in cau[:-1]:
        acc += len(c)
        uoc = dur * acc / tong
        lo, hi = uoc - max(0.8, dur * 0.12), uoc + max(0.8, dur * 0.12)
        i0, i1 = max(1, int(lo * sr / n)), min(len(tron) - 1, int(hi * sr / n))
        t = uoc if i1 <= i0 else (i0 + int(np.argmin(tron[i0:i1]))) * n / sr
        if moc and t <= moc[-1] + 0.2:
            t = uoc
        moc.append(round(t, 3))
    return moc



# ---------- phiên âm từ tiếng Anh (2026-12-11): chỉ áp vào chữ đưa cho mô hình đọc; phụ đề và mốc thời gian giữ nguyên chữ gốc ----------
PHIEN_AM = {
    "Pivot table editor": "Pi vốt tây bồ e đi tơ", "Pivot Table": "Pi vốt tây bồ", "Pivot table": "Pi vốt tây bồ", "Pivot": "Pi vốt",
    "Google Sheets": "Gu gồ xít", "Google Forms": "Gu gồ pho", "Google": "Gu gồ", "Sheets": "xít", "New sheet": "niu xít",
    "Split text to columns": "xờ plít tếch tu co lầm", "Data range": "đây tơ rên", "Data labels": "đây tơ lây bồ", "Data validation": "đây tơ va li đây sần",
    "Chart editor": "chát e đi tơ", "Chart type": "chát tai", "Chart and axis titles": "chát en ác xít tai tồ", "Combo chart": "com bô chát", "Bar chart": "ba chát", "Line chart": "lai chát",
    "Format data point": "pho mát đây tơ poi", "Fill color": "phiu ca lơ", "Right axis": "rai ác xít", "Left axis": "lép ác xít", "Donut hole": "đô nớt hâu",
    "Show totals": "sô tô tồ", "Show as": "sô ét", "Summarize by": "xăm mơ rai bai", "Sort by": "xo bai", "Descending": "đi xen đinh",
    "Grand Total": "gren tô tồ", "Order Status": "o đơ xta tớt", "Product Line": "pro đắc lai", "Remove duplicates": "ri múp điu pli kết",
    "Insert": "in xớt", "Create": "cri ây", "Customize": "cát tờ mai", "Setup": "sét ắp", "Series": "xi ri", "Legend": "le giần", "Gridlines": "grít lai",
    "Rows": "râu", "Columns": "co lầm", "Values": "va liu", "Filters": "phiu tơ", "Filter": "phiu tơ", "Slicer": "xờ lai xơ",
    "Add": "át", "Region": "ri giần", "Channel": "chen nồ", "Revenue": "re vơ niu", "Quarter": "quo tơ",
    "COUNTUNIQUE": "cao du ních", "COUNTIFS": "cao ích phờ", "COUNTIF": "cao ích", "COUNTA": "cao a", "COUNT": "cao",
    "SUMIFS": "xăm ích phờ", "SUMIF": "xăm ích", "SUM": "xăm", "AVERAGE": "e vơ rịt", "IFERROR": "ích e rơ", "TEXTJOIN": "tếch gioi", "SPLIT": "xờ plít",
    "Excel": "ếch xeo", "Summarize": "xăm mơ rai", "MAX": "mác", "MIN": "min", "Session": "xét sần", "Lesson": "lét sần", "Rikkei Education": "ríc kây e đu kê sần", "Table": "tây bồ", "table": "tây bồ", "editor": "e đi tơ", "Shopee Live": "sô pi lai", "Shopee": "sô pi", "OK": "ô kê", "Plain text": "plên tếch", "Locale": "lô cồ",
}
# 2026-12-12: người dùng chọn đọc nguyên văn tiếng Anh (cách A) -> tắt phiên âm.
DUNG_PHIEN_AM = False
_PA = sorted(PHIEN_AM, key=len, reverse=True)
_PA_RE = re.compile(r"(?<![\wÀ-ỹ])(" + "|".join(re.escape(k) for k in _PA) + r")(?![\wÀ-ỹ])")


def phien_am(text: str) -> str:
    return _PA_RE.sub(lambda m: PHIEN_AM[m.group(1)], text)

# ---------- mô hình ----------

class Giong:
    def __init__(self, ref_wav: str, ref_text: str):
        import soundfile as sf
        import torch
        from transformers import AutoModelForCausalLM, AutoTokenizer

        if not torch.cuda.is_available():
            sys.exit("Chưa có GPU. Colab: Runtime > Change runtime type > T4 GPU, rồi chạy lại.")
        self.torch = torch
        t0 = time.time()
        self.tok = AutoTokenizer.from_pretrained(REPO, trust_remote_code=True)
        self.model = AutoModelForCausalLM.from_pretrained(REPO, trust_remote_code=True, dtype=torch.bfloat16).to("cuda").eval()
        self.model.get_audio_codec()
        self.sr = int(self.model.config.sample_rate)  # 24000
        d, r = sf.read(ref_wav, dtype="float32", always_2d=True)
        self.ref = torch.from_numpy(d).mean(1)
        self.ref_sr = r
        self.ref_text = ref_text
        print(f"Đã nạp mô hình ({time.time() - t0:.0f} giây). Cảnh báo 'audio_head.weight MISSING' là bình thường.")

    def doc(self, text: str, seed: int) -> np.ndarray:
        self.torch.manual_seed(seed)
        with self.torch.inference_mode():
            audio = self.model.generate_speech(
                (phien_am(text) if DUNG_PHIEN_AM else text), self.tok, max_new_tokens=2048, temperature=NHIET_DO, top_p=0.95, top_k=50,
                reference_audio=self.ref, reference_sample_rate=self.ref_sr, reference_text=self.ref_text)
        if hasattr(audio, "detach"):
            audio = audio.detach().float().cpu().numpy()
        return np.asarray(audio, dtype=np.float32).reshape(-1)


def doc_cum(g: Giong, cau: list[str], tag: str, seed: int, log: list[str], ten: str):
    """Đọc một cụm, tự đọc lại (seed khác) khi tốc độ bất thường. Trả về (âm thanh, tốc độ)."""
    text = " ".join(cau)
    tot, diem_tot = None, None
    so_lan = SO_LAN_THU + 2
    for k in range(so_lan):
        dan = DAN_DAU[min(k, len(DAN_DAU) - 1)] if k else ""
        tho = g.doc(tag + dan + text, seed + k * 1000)
        dd = dau_dot_ngot(cat_lang_hai_dau(tho, g.sr, 0.0, 0.0), g.sr)
        x = cat_lang_hai_dau(tho, g.sr)
        cps = len(text) / max(len(x) / g.sr, 0.1)
        toc_on = TOC_DO_MIN <= cps <= TOC_DO_MAX
        dau_on = dd <= NGUONG_DAU_DOT
        diem = (0 if toc_on else 2) + (0 if dau_on else 1) + abs(cps - TOC_DO_THUONG) / 100
        if tot is None or diem < diem_tot:
            tot, diem_tot = (x, cps), diem
        if toc_on and dau_on:
            break
        ly_do = []
        if not toc_on:
            ly_do.append(f"tốc độ {cps:.1f} ký tự/giây (nghi {'vội/sót chữ' if cps > TOC_DO_MAX else 'kéo dài/lặp'})")
        if not dau_on:
            ly_do.append(f"mất âm đầu (đầu câu đột ngột {dd:.2f})")
        log.append(f"{ten}: lần {k + 1} {', '.join(ly_do)}: \"{text[:60]}...\"")
    if diem_tot is not None and diem_tot >= 1:
        log.append(f"{ten}: VẪN BẤT THƯỜNG sau {so_lan} lần, nghe lại cụm: \"{text[:80]}...\"")
    return tot


def tao_canh(g: Giong, text: str, a, log: list[str], key: str):
    cau = tach_cau(text)
    gap = np.zeros(int(g.sr * a.gap), dtype=np.float32)
    pieces, sents, cur = [], [], 0.0
    cums = gom_cum(cau, a.cum)
    for i, cum in enumerate(cums):
        x, _ = doc_cum(g, cum, a.tag, a.seed, log, f"{key} cụm {i + 1}/{len(cums)}")
        x = chuan_am_luong(x, g.sr)
        dur = len(x) / g.sr
        moc = [0.0] + moc_tach_cau(x, g.sr, cum) + [dur]
        for j, c in enumerate(cum):
            sents.append({"text": c, "start": round(cur + moc[j], 3), "end": round(cur + moc[j + 1], 3)})
        pieces.append(x)
        cur += dur
        if i < len(cums) - 1:
            pieces.append(gap)
            cur += a.gap
    return np.concatenate(pieces), sents


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script", help="KICH_BAN_THU_AM.md (hoặc .txt)")
    ap.add_argument("--ref", default="giong_seed7.wav")
    ap.add_argument("--ref-text", default=REF_TEXT_MAC_DINH)
    ap.add_argument("--out", default="ket_qua/voice")
    ap.add_argument("--only", default="", help="chỉ đọc lại các cảnh này, ví dụ 3,7")
    ap.add_argument("--cum", type=int, default=1, help="số câu mỗi cụm (mặc định 1, chuẩn QTKD)")
    ap.add_argument("--gap", type=float, default=0.6, help="khoảng nghỉ giữa hai cụm (giây)")
    ap.add_argument("--tag", default="", help='thẻ điều khiển đầu mỗi cụm, ví dụ "<|emotion:contentment|>"')
    ap.add_argument("--seed", type=int, default=SEED)
    ap.add_argument("--lam-lai", action="store_true", help="đọc lại cả cảnh đã có (mặc định bỏ qua để chạy tiếp khi Colab bị ngắt)")
    a = ap.parse_args()
    run(a)


def run(a, g: Giong | None = None) -> Giong:
    import soundfile as sf

    scenes = doc_phan_canh(Path(a.script))
    if not scenes:
        sys.exit(f"Không đọc được lời đọc trong {a.script}")
    only = {int(x) for x in str(a.only).split(",") if x.strip()}
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    tl_file = out / "timeline.json"
    timeline = json.loads(tl_file.read_text(encoding="utf-8")) if tl_file.exists() else {}
    g = g or Giong(a.ref, a.ref_text)
    log: list[str] = []
    for key, n, text in scenes:
        if only and n not in only:
            continue
        f = out / f"{key}.wav"
        cu = timeline.get(key)
        if not only and not a.lam_lai and f.exists() and cu and [s["text"] for s in cu["sentences"]] == tach_cau(text):
            print(f"{key}: đã có, bỏ qua")
            continue
        t0 = time.time()
        audio, sents = tao_canh(g, text, a, log, key)
        sf.write(str(f), audio, g.sr, subtype="PCM_16")
        timeline[key] = {"duration": round(len(audio) / g.sr, 3), "sentences": sents}
        tl_file.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")  # ghi ngay: Colab ngắt vẫn giữ được
        print(f"{key}: {timeline[key]['duration']:.1f} giây, {len(sents)} câu, {len(text)} ký tự (tạo trong {time.time() - t0:.0f} giây)")
    order = [k for k, _, _ in scenes]
    timeline = {k: timeline[k] for k in order if k in timeline} | {k: v for k, v in timeline.items() if k not in order}
    tl_file.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    (out / "durations.json").write_text(json.dumps({k: v["duration"] for k, v in timeline.items()}, indent=2), encoding="utf-8")
    (out / "nhat_ky.txt").write_text("\n".join(log) if log else "Không có cụm bất thường.", encoding="utf-8")
    total = sum(v["duration"] for v in timeline.values())
    print(f"Tổng: {total / 60:.1f} phút -> {out}")
    for line in log:
        print("CẢNH BÁO", line)
    return g


if __name__ == "__main__":
    main()
