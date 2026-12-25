"""Kiểm tra câu nối giữa các phân cảnh của kịch bản giọng đọc (VieNeu-TTS).

Từ 2026-11-04 KHÔNG còn từ điển phát âm: lời đọc đưa nguyên văn cho giọng (Hải Đăng tự suy ra cách đọc), và
kịch bản giảm tiếng Anh bằng cách nói bằng tiếng Việt (tên hàm thành mô tả, "ký hiệu O lớn", "ngăn xếp lời
gọi"...). Tệp này chỉ còn kiểm tra câu nối.

Câu nối: từ phân cảnh 2, câu đầu của lời đọc phải nối ý trước với ý sau (tóm và mở, đặt câu hỏi, đổi
hướng, quay về vấn đề). Câu nối viết theo nội dung, không chép khuôn. Cảnh cố ý không cần câu nối thì
ghi <!-- khong-cau-noi --> ngay dưới tiêu đề phân cảnh.

Dùng:
    python scripts/phat_am.py KICH_BAN_THU_AM.md            kiểm tra câu nối
    python scripts/phat_am.py KICH_BAN_THU_AM.md --show     in lời đọc từng cảnh
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# Từ mở câu nối (so ở đầu câu, không phân biệt hoa thường). Câu hỏi (kết thúc bằng "?") cũng là câu nối.
BRIDGES = [
    "tiếp theo", "bây giờ", "giờ mình", "giờ ta", "giờ thì", "vậy thì", "vậy", "còn", "thế còn", "nhưng",
    "quay lại", "trở lại", "sang phần", "chuyển sang", "trước khi kết thúc", "tóm lại", "như vừa thấy",
    "vừa rồi", "ở phần trước", "nhìn lại", "đến đây", "từ đó", "để", "thử", "nói vậy", "ngược lại",
    "trước hết", "đầu tiên", "cuối cùng",
]
BRIDGE_HAS = re.compile(r"^có [^.?!]{1,60} rồi", re.I)  # "Có hàm rồi, ..." / "Có cách thu nhỏ rồi, ..."
MAX_BRIDGE_WORDS = 15
MAX_SAME_BRIDGE = 2


def scenes_of(md: str):
    """(số cảnh, có đánh dấu không cần câu nối, lời đọc) theo cùng mẫu của tao_giong.py."""
    out = []
    for m in re.finditer(r"^## Phân cảnh (\d+)[^\n]*\n((?:<!--[^\n]*-->\n|File[^\n]*\n)*)\n> (.+?)\n", md, re.M | re.S):
        text = m.group(3).replace("**", "").replace(" / ", " ").strip()
        out.append((int(m.group(1)), "khong-cau-noi" in m.group(2), text))
    return out


def sentences(text: str) -> list[str]:
    return [p for p in re.split(r"(?<=[.?!])\s+", text) if p.strip()]


def bridge_of(first: str) -> str | None:
    low = first.lower().lstrip("\"'“")
    for b in sorted(BRIDGES, key=len, reverse=True):
        if low.startswith(b + " ") or low.startswith(b + ",") or low == b:
            return b
    if BRIDGE_HAS.match(low):
        return "có ... rồi"
    if first.rstrip().endswith("?"):
        return "câu hỏi"
    return None


def check(md: str) -> tuple[list[str], list[str]]:
    errors, warns = [], []
    scs = scenes_of(md)
    if not scs:
        return ["không đọc được phân cảnh nào"], []
    used: dict[str, int] = {}
    for n, skip, text in scs:
        if n == 1 or skip:
            continue
        sents = sentences(text)
        b = bridge_of(sents[0]) if sents else None
        if not b:
            errors.append(f"cảnh {n}: câu đầu chưa phải câu nối: \"{sents[0][:70]}\"")
            continue
        if b not in ("câu hỏi",):
            used[b] = used.get(b, 0) + 1
        if len(sents[0].split()) > MAX_BRIDGE_WORDS and b != "câu hỏi":
            warns.append(f"cảnh {n}: câu nối dài {len(sents[0].split())} tiếng")
    for b, c in used.items():
        if c > MAX_SAME_BRIDGE:
            errors.append(f"từ nối \"{b}\" dùng {c} lần (tối đa {MAX_SAME_BRIDGE})")
    return errors, warns


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    md = Path(sys.argv[1]).read_text(encoding="utf-8")
    if "--show" in sys.argv:
        for n, _, text in scenes_of(md):
            print(f"[{n}] {text}\n")
        return
    errors, warns = check(md)
    for w in warns:
        print("CẢNH BÁO", w)
    for e in errors:
        print("LỖI", e)
    print(f"{len(errors)} lỗi, {len(warns)} cảnh báo")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
