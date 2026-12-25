"""Chèn khoảng dừng sau câu hỏi tương tác vào giọng đọc đã có (Higgs hoặc VieNeu), cập nhật timeline.json.

Kịch bản đánh dấu ngay dưới dòng "## Phân cảnh N – ...", mỗi khoảng dừng một dòng:
    <!-- dung: "cụm nguyên văn trong câu hỏi" 3.5 -->
Sau câu chứa cụm đó, giọng im lặng thêm 3,5 giây để người học tự nghĩ; khối ThinkPause trong scenes.tsx
đếm ngược đúng trong quãng này (start = cuối câu hỏi).

Dùng (chạy SAU khi nhận giọng, TRƯỚC khi dựng):
    python -X utf8 chen_dung_nghi.py "<thư mục Lesson>"
Chạy lại nhiều lần không sao: khoảng dừng đã chèn được ghi trong timeline.json và không chèn lần hai.
"""
from __future__ import annotations

import json
import re
import sys
import wave
from pathlib import Path

import numpy as np

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

SCENE_RE = re.compile(r"^## Phân cảnh (\d+)[^\n]*\n((?:<!--[^\n]*-->\n|File[^\n]*\n)*)", re.M)
DUNG_RE = re.compile(r'<!--\s*dung:\s*"([^"]+)"\s*([\d.]+)\s*-->')


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    p = Path(sys.argv[1])
    v = p if p.name == "Video" else p / "Video"
    md = (v / "KICH_BAN_THU_AM.md").read_text(encoding="utf-8")
    tl_file = v / "voice" / "timeline.json"
    tl = json.loads(tl_file.read_text(encoding="utf-8"))
    so = 0
    for m in SCENE_RE.finditer(md):
        key = f"canh{int(m.group(1)):02d}"
        marks = DUNG_RE.findall(m.group(2))
        if not marks or key not in tl:
            continue
        sc = tl[key]
        da = sc.setdefault("dung_da_chen", [])
        wf = v / "voice" / f"{key}.wav"
        with wave.open(str(wf)) as w:
            prm = w.getparams()
            x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).copy()
        sr = prm.framerate
        for cum, giay in marks:
            if cum in da:
                continue
            idx = next((i for i, s in enumerate(sc["sentences"]) if cum.lower() in s["text"].lower()), None)
            if idx is None:
                sys.exit(f"{key}: không thấy cụm \"{cum}\" trong lời đọc")
            g = float(giay)
            t = sc["sentences"][idx]["end"]
            cut = int(t * sr) * prm.nchannels
            x = np.concatenate([x[:cut], np.zeros(int(g * sr) * prm.nchannels, dtype=np.int16), x[cut:]])
            for s in sc["sentences"][idx + 1:]:
                s["start"] = round(s["start"] + g, 3)
                s["end"] = round(s["end"] + g, 3)
            da.append(cum)
            so += 1
            print(f"{key}: dừng {g:g} giây sau \"{sc['sentences'][idx]['text'][:50]}\"")
        with wave.open(str(wf), "wb") as w:
            w.setparams(prm)
            w.writeframes(x.tobytes())
        sc["duration"] = round(len(x) / prm.nchannels / sr, 3)
    tl_file.write_text(json.dumps(tl, indent=2, ensure_ascii=False), encoding="utf-8")
    (v / "voice" / "durations.json").write_text(json.dumps({k: s["duration"] for k, s in tl.items()}, indent=2), encoding="utf-8")
    print(f"Đã chèn {so} khoảng dừng. Tổng: {sum(s['duration'] for s in tl.values()) / 60:.1f} phút")


if __name__ == "__main__":
    main()
