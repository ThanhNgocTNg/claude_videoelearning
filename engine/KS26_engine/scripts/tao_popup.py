"""Câu hỏi popup trong video bài học (KS26).

Video/popup.md viết theo đúng khuôn quiz.md của lesson (## Câu N (...), bốn phương án A-D,
**Đáp án: X**, **Giải thích:**, **Phản hồi khi chọn sai:**), thêm một dòng sau cùng mỗi câu:
    **Mốc:** "cụm chép nguyên văn từ một câu của lời đọc"
Popup hiện ngay khi giọng đọc xong câu chứa cụm đó.

Dùng:
    python scripts/tao_popup.py "<thư mục Lesson hoặc Session>" --check   kiểm cụm mốc (chưa cần giọng)
    python scripts/tao_popup.py "<thư mục Lesson hoặc Session>"           cần Video/voice/timeline.json:
        ghi **Thời điểm:** vào popup.md và xuất Video/Popup_SessionNN_LessonNN.xlsx (cùng định dạng
        tệp nhập quiz của QLDT, thêm sheet "Mốc thời gian").
"""
from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

FPS = 30
TAIL = 1.0  # khớp src/lib/Lesson.tsx
HEAD = re.compile(r"^##\s+Câu\s+(\d+)\s*\((.*?)\)\s*$", re.M)


def scenes_of(md: str) -> list[tuple[int, str]]:
    out = []
    for m in re.finditer(r"^## Phân cảnh (\d+)[^\n]*\n((?:<!--[^\n]*-->\n|File[^\n]*\n)*)\n> (.+?)\n", md, re.M | re.S):
        out.append((int(m.group(1)), m.group(3).replace("**", "").replace(" / ", " ").strip()))
    return out


def sentences(text: str) -> list[str]:
    return [p for p in re.split(r"(?<=[.?!])\s+", text) if p.strip()]


def parse_popup(md: str) -> list[dict]:
    heads = list(HEAD.finditer(md))
    qs = []
    for i, h in enumerate(heads):
        block = md[h.end(): heads[i + 1].start() if i + 1 < len(heads) else len(md)]
        opts = re.findall(r"^- ([ABCD])\. (.+)$", block, re.M)
        ans = re.search(r"\*\*Đáp án:\s*([ABCD])\*\*", block)
        cue = re.search(r'^\*\*Mốc:\*\*\s*"([^"]+)"', block, re.M)
        expl = re.search(r"\*\*Giải thích:\*\*\s*(.+)", block)
        fb = re.search(r"\*\*Phản hồi khi chọn sai:\*\*\s*(.+)", block)
        stem = block.split("\n- A. ", 1)[0].strip()
        stem = re.sub(r"```[a-zA-Z]*\n", "", stem).replace("```", "").strip()
        qs.append({"stt": int(h.group(1)), "label": h.group(2), "stem": stem, "options": [o[1].strip() for o in opts],
                   "letters": [o[0] for o in opts], "answer": ans.group(1) if ans else None,
                   "cue": cue.group(1) if cue else None, "explanation": expl.group(1).strip() if expl else "",
                   "feedback": fb.group(1).strip() if fb else ""})
    return qs


def check(video: Path) -> tuple[list[str], list[dict], dict]:
    errs = []
    md = (video / "popup.md").read_text(encoding="utf-8")
    script = (video / "KICH_BAN_THU_AM.md").read_text(encoding="utf-8")
    qs = parse_popup(md)
    if not 2 <= len(qs) <= 3:
        errs.append(f"cần 2-3 câu, đang có {len(qs)}")
    where = {}
    for q in qs:
        n = q["stt"]
        if q["letters"] != list("ABCD"):
            errs.append(f"câu {n}: cần đúng 4 phương án A-D")
        if not q["answer"]:
            errs.append(f"câu {n}: thiếu **Đáp án: X**")
        if not q["cue"]:
            errs.append(f'câu {n}: thiếu dòng **Mốc:** "..."')
            continue
        hits = [(sc, k) for sc, text in scenes_of(script) for k, s in enumerate(sentences(text)) if q["cue"].lower() in s.lower()]
        if len(hits) != 1:
            errs.append(f'câu {n}: cụm mốc "{q["cue"]}" phải nằm trong đúng một câu của lời đọc (đang thấy {len(hits)})')
        else:
            where[n] = hits[0]
    order = [where[q["stt"]] for q in qs if q["stt"] in where]
    if order != sorted(order):
        errs.append("các câu popup phải xếp theo thứ tự xuất hiện trong video")
    if len({w[0] for w in where.values()}) < len(where):
        errs.append("hai câu popup cùng một phân cảnh; nên đặt ở các cảnh khác nhau")
    return errs, qs, where


def stamp(video: Path, qs: list[dict], where: dict) -> dict:
    tl = json.loads((video / "voice" / "timeline.json").read_text(encoding="utf-8"))
    ids = sorted(tl)
    starts, acc = {}, 0.0
    for sid in ids:
        starts[sid] = acc
        acc += math.ceil((tl[sid]["duration"] + TAIL) * FPS) / FPS
    times = {}
    for q in qs:
        sc, k = where[q["stt"]]
        sid = f"canh{sc:02d}"
        sent = tl[sid]["sentences"][k]
        if q["cue"].lower() not in sent["text"].lower():
            raise SystemExit(f'câu {q["stt"]}: timeline.json không khớp kịch bản (cảnh {sc}, câu {k + 1}); tạo lại giọng trước')
        times[q["stt"]] = round(starts[sid] + sent["end"], 1)
    return times


def write(video: Path, qs: list[dict], times: dict) -> Path:
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font
    p = video / "popup.md"
    md = p.read_text(encoding="utf-8")
    md = re.sub(r"\n\*\*Thời điểm:\*\*[^\n]*", "", md)
    for q in qs:
        t = times[q["stt"]]
        line = f'**Mốc:** "{q["cue"]}"'
        md = md.replace(line, f"{line}\n\n**Thời điểm:** {int(t // 60):02d}:{t % 60:04.1f} ({t} giây)", 1)
    p.write_text(md, encoding="utf-8")
    m = re.search(r"Session (\d+).*?/Lesson (\d+)", str(video.resolve()))
    ses, les = (int(m.group(1)), int(m.group(2))) if m else (0, 0)
    out = video / f"Popup_Session{ses:02d}_Lesson{les:02d}.xlsx"
    wb = Workbook()
    ws = wb.active
    ws.title = f"SS{ses:02d}_L{les:02d}_POPUP"
    ws.append(["questionName", "point", "answerName", "isCorrect"])
    point = 100 // len(qs)
    for q in qs:
        for k, (letter, text) in enumerate(zip("ABCD", q["options"])):
            ws.append([f"Câu {q['stt']}: {q['stem']}".replace("`", "") if k == 0 else None, point if k == 0 else None,
                       f"{letter}. {text}".replace("`", ""), True if letter == q["answer"] else None])
    tsheet = wb.create_sheet("Mốc thời gian")
    tsheet.append(["STT", "Thời điểm (mm:ss)", "Giây", "Cụm lời đọc", "Đáp án", "Giải thích", "Phản hồi khi chọn sai"])
    for q in qs:
        t = times[q["stt"]]
        tsheet.append([q["stt"], f"{int(t // 60):02d}:{int(round(t % 60)):02d}", t, q["cue"], q["answer"], q["explanation"], q["feedback"]])
    for sheet in (ws, tsheet):
        for cell in sheet[1]:
            cell.font = Font(bold=True)
        for row in sheet.iter_rows(min_row=2):
            for cell in row:
                cell.alignment = Alignment(wrap_text=True, vertical="top")
    ws.column_dimensions["A"].width = 60
    ws.column_dimensions["C"].width = 70
    wb.save(out)
    return out


def lessons(root: Path) -> list[Path]:
    if (root / "Video" / "popup.md").exists():
        return [root / "Video"]
    return sorted(p.parent for p in root.glob("Lesson*/Video/popup.md"))


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    root = Path(sys.argv[1])
    only_check = "--check" in sys.argv
    bad = 0
    for video in lessons(root):
        name = video.parent.name
        errs, qs, where = check(video)
        if errs:
            bad += 1
            print(f"LỖI {name}:")
            for e in errs:
                print("   ", e)
            continue
        if only_check:
            print(f"ĐẠT {name}: {len(qs)} câu, cảnh {', '.join(str(where[q['stt']][0]) for q in qs)}")
            continue
        if not (video / "voice" / "timeline.json").exists():
            print(f"BỎ QUA {name}: chưa có voice/timeline.json")
            continue
        times = stamp(video, qs, where)
        out = write(video, qs, times)
        print(f"ĐÃ GHI {name}: {', '.join(f'câu {k} lúc {v} giây' for k, v in times.items())} -> {out.name}")
    if not lessons(root):
        print("Không thấy Video/popup.md nào")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
