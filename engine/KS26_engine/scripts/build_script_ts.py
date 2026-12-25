"""Sinh src/current/script.ts từ kịch bản thu âm.

    python scripts/build_script_ts.py "<.../Video/KICH_BAN_THU_AM.md>" src/current/script.ts

Đọc: dòng tiêu đề "# Kịch bản thu âm – Lesson NN: <tên bài>", dòng "Môn: <mã môn> <tên môn> · ..."
và các khối "## Phân cảnh N – <tiêu đề>" + "> <lời đọc>".
"""
import json
import re
import sys


def parse(md: str):
    title_m = re.search(r"^# Kịch bản thu âm\s*[–-]\s*(Lesson\s*\d+)\s*:\s*(.+)$", md, re.M)
    course_m = re.search(r"^Môn:\s*([^·\n]+)", md, re.M)
    lesson = title_m.group(1).strip() if title_m else "Lesson"
    title = title_m.group(2).strip() if title_m else ""
    course = course_m.group(1).strip() if course_m else ""
    scenes = []
    for m in re.finditer(r"^## Phân cảnh (\d+)\s*[–-]\s*([^\n]*)\n(?:<!--[^\n]*-->\n|File[^\n]*\n)*\n> (.+?)\n", md, re.M | re.S):
        scenes.append({"id": f"canh{int(m.group(1)):02d}", "title": m.group(2).strip(), "text": m.group(3).replace("**", "").strip()})
    meta = {"lesson": lesson, "title": title, "course": course, "header": " · ".join(x for x in [course, lesson] if x)}
    return meta, scenes


def main():
    src, dst = sys.argv[1], sys.argv[2]
    meta, scenes = parse(open(src, encoding="utf-8").read())
    if not scenes:
        sys.exit("Không đọc được phân cảnh nào trong kịch bản.")
    ts = ("// Sinh tự động từ KICH_BAN_THU_AM.md bởi scripts/build_script_ts.py. Không sửa tay.\n"
          "export type SceneText = {id: string; title: string; text: string};\n"
          f"export const META = {json.dumps(meta, ensure_ascii=False)};\n"
          "export const SCENES: SceneText[] = " + json.dumps(scenes, ensure_ascii=False, indent=2) + ";\n")
    open(dst, "w", encoding="utf-8").write(ts)
    print(f"{len(scenes)} phân cảnh -> {dst}")


if __name__ == "__main__":
    main()
