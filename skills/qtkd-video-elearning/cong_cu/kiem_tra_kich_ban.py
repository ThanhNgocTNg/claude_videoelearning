"""Kiểm tra kịch bản video QTKD trước khi tạo giọng Higgs và dựng Remotion.

Dùng (PowerShell, Python 3.10+, không cần thư viện thêm):
    python -X utf8 kiem_tra_kich_ban.py "<thư mục Lesson | thư mục Video | KICH_BAN_THU_AM.md>"
    ... --khong-mo-dau      bỏ kiểm câu mở chuẩn (môn không dùng câu mở Rikkei)
    ... --tieng-anh         in danh sách từ tiếng Anh trong lời đọc để nghe thử

Kiểm (LỖI thì mã thoát 1, CẢNH BÁO thì vẫn qua):
    - đọc được phân cảnh theo đúng mẫu của build_script_ts.py / tao_giong_higgs.py
    - câu mở cảnh 1, câu kết cảnh cuối
    - câu nối đầu mỗi cảnh từ cảnh 2 (cùng luật với phat_am.py), mỗi từ nối tối đa 2 lần
    - câu tối đa 35 tiếng; câu trên 250 ký tự (Higgs dễ đọc vội)
    - chữ số trong lời đọc (phải viết thành chữ), thẻ điều khiển <|...|>, từ cấm, emoji, xưng hô
    - tiếng Anh: hai từ tiếng Anh liền nhau, hơn ba từ tiếng Anh một câu
    - cụm mốc at('...') trong scenes.tsx và **Mốc:** trong popup.md: phải nằm trong đúng một câu của cảnh
    - tổng số tiếng, ước tính thời lượng với giọng Higgs (16 ký tự/giây) và VieNeu (245 tiếng/phút)
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

MO_DAU = "Chào mừng các bạn quay trở lại với Rikkei Education"
KET = "Cảm ơn các bạn đã theo dõi, hẹn gặp lại trong các bài học tiếp theo."
BRIDGES = [
    "tiếp theo", "bây giờ", "giờ mình", "giờ ta", "giờ thì", "vậy thì", "vậy", "còn", "thế còn", "nhưng",
    "quay lại", "trở lại", "sang phần", "chuyển sang", "trước khi kết thúc", "tóm lại", "như vừa thấy",
    "vừa rồi", "ở phần trước", "nhìn lại", "đến đây", "từ đó", "để", "thử", "nói vậy", "ngược lại",
    "trước hết", "đầu tiên", "cuối cùng",
]
BRIDGE_HAS = re.compile(r"^có [^.?!]{1,60} rồi", re.I)
CAM = ["nhé", "hãy cùng", "khám phá", "tuyệt vời", "thú vị là", "các em", "chúng ta"]
EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF]")
VIET = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]", re.I)
# Âm tiết tiếng Việt viết không dấu (doanh, ngang, trung...): không tính là tiếng Anh. Viết tắt in hoa (KPI, CRM) luôn tính.
VIET_AM_TIET = re.compile(r"^(ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnpqrstvx])?(uye|uya|ieu|oai|oay|uoi|[aeiouy]{1,3})(ng|nh|ch|[cmnpt])?$", re.I)

SCENE_RE = re.compile(r"^## Phân cảnh (\d+)\s*[–-]\s*([^\n]*)\n((?:<!--[^\n]*-->\n|File[^\n]*\n)*)\n> (.+?)\n", re.M | re.S)
CUE_PATTERNS = [r"at\(\s*'([^']+)'", r'at\(\s*"([^"]+)"', r"cue:\s*'([^']+)'", r'cue:\s*"([^"]+)"',
                r"\[\s*'([^']+ [^']+)'\s*,\s*[\d.]+\s*\]", r'\[\s*"([^"]+ [^"]+)"\s*,\s*[\d.]+\s*\]']


def tim_video(p: Path) -> tuple[Path, Path]:
    p = p.expanduser().resolve()
    if p.is_file():
        return p.parent, p
    v = p if p.name == "Video" or (p / "KICH_BAN_THU_AM.md").exists() else p / "Video"
    md = v / "KICH_BAN_THU_AM.md"
    if not md.exists():
        sys.exit(f"Không thấy {md}")
    return v, md


def tach_cau(text: str) -> list[str]:
    return [s for s in re.split(r"(?<=[.?!])\s+", text) if s.strip()]


def tu_noi(first: str) -> str | None:
    low = first.lower().lstrip("\"'“")
    for b in sorted(BRIDGES, key=len, reverse=True):
        if low.startswith(b + " ") or low.startswith(b + ",") or low == b:
            return b
    if BRIDGE_HAS.match(low):
        return "có ... rồi"
    if first.rstrip().endswith("?"):
        return "câu hỏi"
    return None


def tu_tieng_anh(sentence: str) -> list[tuple[int, str]]:
    out = []
    for i, w in enumerate(re.findall(r"[\wÀ-ỹ]+", sentence)):
        if VIET.search(w) or w.isdigit() or len(w) < 2:
            continue
        if VIET_AM_TIET.match(w) and not (w.isupper() and len(w) > 1):
            continue
        if re.fullmatch(r"[A-Za-z]+", w):
            out.append((i, w))
    return out


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    if not args:
        sys.exit(__doc__)
    vdir, md_path = tim_video(Path(args[0]))
    md = md_path.read_text(encoding="utf-8")
    loi, canh_bao = [], []
    scenes = []
    for m in SCENE_RE.finditer(md):
        text = m.group(4).replace("**", "").replace(" / ", " ").strip()
        scenes.append({"n": int(m.group(1)), "title": m.group(2).strip(), "skip": "khong-cau-noi" in m.group(3), "text": text})
    if not scenes:
        sys.exit("LỖI: không đọc được phân cảnh nào (cần '## Phân cảnh N – Tiêu đề', dòng 'File:', dòng trống, rồi '> lời đọc').")
    if not re.search(r"^# Kịch bản thu âm\s*[–-]\s*Lesson\s*\d+\s*:", md, re.M):
        loi.append("dòng đầu phải là '# Kịch bản thu âm – Lesson NN: <Tên bài>'")
    if not re.search(r"^Môn:\s*\S", md, re.M):
        loi.append("thiếu dòng 'Môn: <MÃ MÔN> <Tên môn> · ...'")
    so = [s["n"] for s in scenes]
    if so != list(range(1, len(so) + 1)):
        loi.append(f"số phân cảnh không liên tục: {so}")

    if "--khong-mo-dau" not in flags and not scenes[0]["text"].startswith(MO_DAU):
        loi.append(f"cảnh 1 phải mở bằng đúng câu: \"{MO_DAU}.\"")
    if not scenes[-1]["text"].rstrip().endswith(KET):
        loi.append(f"cảnh cuối phải kết bằng: \"{KET}\"")

    dem_noi: dict[str, int] = {}
    tong_tieng = tong_ky_tu = so_cau = 0
    en_all: dict[str, int] = {}
    for sc in scenes:
        n, cau = sc["n"], tach_cau(sc["text"])
        so_cau += len(cau)
        tong_tieng += len(sc["text"].split())
        tong_ky_tu += len(sc["text"])
        if n > 1 and not sc["skip"]:
            b = tu_noi(cau[0]) if cau else None
            if not b:
                loi.append(f"cảnh {n}: câu đầu chưa là câu nối: \"{cau[0][:70]}\"")
            elif b != "câu hỏi":
                dem_noi[b] = dem_noi.get(b, 0) + 1
        for c in cau:
            nt = len(c.split())
            if nt > 35:
                loi.append(f"cảnh {n}: câu {nt} tiếng (tối đa 35): \"{c[:60]}...\"")
            elif nt > 28:
                canh_bao.append(f"cảnh {n}: câu {nt} tiếng, nên tách để ngắt nghỉ rõ: \"{c[:50]}...\"")
            elif len(c) > 250:
                canh_bao.append(f"cảnh {n}: câu {len(c)} ký tự, Higgs dễ đọc vội; nên tách: \"{c[:50]}...\"")
            en = tu_tieng_anh(c)
            for _, w in en:
                en_all[w] = en_all.get(w, 0) + 1
            if len(en) > 3:
                canh_bao.append(f"cảnh {n}: {len(en)} từ tiếng Anh trong một câu: {', '.join(w for _, w in en)}")
            for (i1, w1), (i2, w2) in zip(en, en[1:]):
                if i2 == i1 + 1 and not (w1[0].isupper() and w2[0].isupper()):
                    canh_bao.append(f"cảnh {n}: hai từ tiếng Anh liền nhau \"{w1} {w2}\"")
        so_chu = sorted(set(re.findall(r"[\d.,%]*\d[\d.,%]*", sc["text"])))
        if so_chu:
            loi.append(f"cảnh {n}: còn chữ số trong lời đọc: {', '.join(so_chu)} (viết thành chữ)")
        if "<|" in sc["text"]:
            loi.append(f"cảnh {n}: có thẻ điều khiển <|...|> trong lời đọc (đặt ở ô THE_DIEU_KHIEN của notebook)")
        if EMOJI.search(sc["text"]):
            loi.append(f"cảnh {n}: có emoji")
        low = sc["text"].lower()
        for w in CAM:
            if re.search(rf"(?<![\wÀ-ỹ]){re.escape(w)}(?![\wÀ-ỹ])", low):
                canh_bao.append(f"cảnh {n}: có cụm \"{w}\" (từ cấm hoặc xưng hô lệch chuẩn)")
    for b, c in dem_noi.items():
        if c > 2:
            loi.append(f"từ nối \"{b}\" dùng {c} lần (tối đa 2)")

    # Cụm mốc trong scenes.tsx và popup.md
    cau_canh = {sc["n"]: [c.lower() for c in tach_cau(sc["text"])] for sc in scenes}
    sx = vdir / "scenes.tsx"
    if sx.exists():
        src = sx.read_text(encoding="utf-8")
        blocks = re.split(r"\nexport const S(\d\d)\b", src)
        so_moc = 0
        for i in range(1, len(blocks), 2):
            n = int(blocks[i])
            found = set()
            for pat in CUE_PATTERNS:
                found.update(re.findall(pat, blocks[i + 1]))
            for ph in sorted(found):
                so_moc += 1
                k = sum(ph.lower() in c for c in cau_canh.get(n, []))
                if k == 0:
                    loi.append(f"scenes.tsx S{n:02d}: cụm \"{ph}\" không có trong lời đọc cảnh {n}")
                elif k > 1:
                    canh_bao.append(f"scenes.tsx S{n:02d}: cụm \"{ph}\" khớp {k} câu, mốc lấy câu đầu; chọn cụm dài hơn")
        print(f"scenes.tsx: {so_moc} cụm mốc đã kiểm.")
    pp = vdir / "popup.md"
    if pp.exists():
        allc = [c for cs in cau_canh.values() for c in cs]
        for q, cue in re.findall(r"^##\s+Câu\s+(\d+).*?^\*\*Mốc:\*\*\s*\"([^\"]+)\"", pp.read_text(encoding="utf-8"), re.M | re.S):
            k = sum(cue.lower() in c for c in allc)
            if k != 1:
                loi.append(f"popup câu {q}: mốc \"{cue}\" khớp {k} câu (cần đúng 1)")

    phut_higgs = (tong_ky_tu / 17.5 + so_cau * 0.6 + len(scenes) * 1.0) / 60
    phut_vieneu = tong_tieng / 245 + len(scenes) / 60
    print(f"{md_path}")
    print(f"{len(scenes)} cảnh · {so_cau} câu · {tong_tieng} tiếng · {tong_ky_tu} ký tự")
    print(f"Thời lượng ước tính: Higgs khoảng {phut_higgs:.1f} phút · VieNeu khoảng {phut_vieneu:.1f} phút (chuẩn QTKD 6-10 phút)")
    if phut_higgs > 10.5:
        canh_bao.append("dài hơn 10 phút: đề xuất cắt cảnh hoặc chuyển chi tiết sang bài đọc")
    if "--tieng-anh" in flags or en_all:
        print("Từ tiếng Anh trong lời đọc (nghe thử sau khi tạo giọng): " + (", ".join(f"{w} ×{c}" for w, c in sorted(en_all.items())) or "không có"))
    for w in canh_bao:
        print("CẢNH BÁO", w)
    for e in loi:
        print("LỖI", e)
    print(f"{len(loi)} lỗi, {len(canh_bao)} cảnh báo")
    sys.exit(1 if loi else 0)


if __name__ == "__main__":
    main()
