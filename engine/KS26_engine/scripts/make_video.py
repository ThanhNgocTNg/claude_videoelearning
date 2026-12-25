"""Dựng video cho một lesson, kết quả nằm trong thư mục Video của lesson đó.

Cách dùng (trong thư mục KS26_video_remotion, đã bật .venv):
    python scripts/make_video.py "<thư mục Lesson>" [--voice "Hải Đăng"] [--revoice] [--only 3,7]
    python scripts/make_video.py "<thư mục Session>"   -> dựng lần lượt mọi Lesson có Video/scenes.tsx

Thư mục Video của lesson cần có:
    KICH_BAN_THU_AM.md   kịch bản giọng đọc (nguồn sự thật cho lời đọc và phụ đề)
    scenes.tsx           các phân cảnh của lesson, viết bằng bộ thành phần trong src/lib
Script tạo ra trong Video:
    voice/canhNN.wav, voice/timeline.json   giọng đọc từng cảnh và mốc thời gian từng câu
    video.mp4                               video hoàn chỉnh
    review/sheet.jpg                        ảnh ghép khung hình mỗi cảnh để soát nhanh

Các bước: tạo giọng (khi chưa có, khi kịch bản mới hơn, hoặc khi có --revoice) -> nạp kịch bản và
scenes.tsx vào src/current -> kiểm tra cụm từ canh thời điểm -> kiểm tra TypeScript -> dựng -> ảnh soát.
"""
import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

ENGINE = Path(__file__).resolve().parent.parent
TAIL = 1.0  # phải trùng TAIL trong src/lib/Lesson.tsx


def run(cmd, **kw):
    print("$", " ".join(str(c) for c in cmd))
    r = subprocess.run(cmd, cwd=ENGINE, **kw)
    if r.returncode != 0:
        sys.exit(f"Lỗi ở bước: {' '.join(str(c) for c in cmd[:3])}")


CUE_PATTERNS = [
    r"at\(\s*'([^']+)'", r'at\(\s*"([^"]+)"',            # at('cụm') / at("cụm")
    r"cue:\s*'([^']+)'", r'cue:\s*"([^"]+)"',              # { cue: 'cụm' }
    r"\[\s*'([^']+ [^']+)'\s*,\s*[\d.]+\s*\]",        # ['cụm từ', 3] (mảng bộ đôi, cụm từ có từ 2 tiếng)
    r'\[\s*"([^"]+ [^"]+)"\s*,\s*[\d.]+\s*\]',
]


def check_cues(scenes_tsx: Path, timeline: dict):
    """Mọi cụm canh thời điểm của cảnh Sxx (at(), cue:, mảng ['cụm', n]) phải nằm trong MỘT câu của canhxx.
    Bài học: bản trước chỉ kiểm at() và cue:, bỏ sót mảng bộ đôi nên lỗi chỉ lộ lúc dựng."""
    src = scenes_tsx.read_text(encoding="utf-8")
    blocks = re.split(r"\nexport const (S\d\d)\b", src)
    missing = []
    for i in range(1, len(blocks), 2):
        key = f"canh{int(blocks[i][1:]):02d}"
        sents = [s["text"].lower() for s in timeline.get(key, {}).get("sentences", [])]
        if not sents:
            missing.append(f"{key}: chưa có giọng")
            continue
        found = set()
        for pat in CUE_PATTERNS:
            found.update(re.findall(pat, blocks[i + 1]))
        for ph in sorted(found):
            if not any(ph.lower() in s for s in sents):
                missing.append(f"{key}: không thấy cụm \"{ph}\" trong lời đọc")
    if missing:
        sys.exit("Cụm từ canh thời điểm không khớp kịch bản:\n  " + "\n  ".join(missing))
    print("Cụm từ canh thời điểm: khớp.")


def review_sheet(video: Path, timeline: dict, scene_ids, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    ff = ["npx.cmd", "remotion", "ffmpeg"]
    t = 0.0
    frames = []
    for k in scene_ids:
        dur = math.ceil((timeline[k]["duration"] + TAIL) * 30) / 30
        f = out_dir / f"{k}.jpg"
        subprocess.run(ff + ["-y", "-loglevel", "error", "-ss", f"{t + dur * 0.85:.2f}", "-i", str(video), "-frames:v", "1", "-vf", "scale=960:-1", str(f)], cwd=ENGINE)
        frames.append(f)
        t += dur
    cols = 3
    rows = math.ceil(len(frames) / cols)
    sheet = out_dir / "sheet.jpg"
    # ffmpeg đi kèm Remotion trên một số máy không nhận tùy chọn padding/color của bộ lọc tile:
    # thử lần lượt, cuối cùng ghi trang HTML ghép ảnh (mở bằng trình duyệt).
    for vf in (f"tile={cols}x{rows}:padding=6:color=white", f"tile={cols}x{rows}"):
        r = subprocess.run(ff + ["-y", "-loglevel", "error", "-framerate", "1", "-i", str(out_dir / "canh%02d.jpg"),
                                 "-vf", vf, "-frames:v", "1", str(sheet)], cwd=ENGINE)
        if r.returncode == 0 and sheet.exists():
            break
    else:
        html = "".join(f'<img src="{f.name}" style="width:32%;margin:0.5%">' for f in frames)
        sheet = out_dir / "sheet.html"
        sheet.write_text(f"<!doctype html><meta charset='utf-8'><body style='margin:0;background:#fff'>{html}</body>", encoding="utf-8")
    print(f"Ảnh soát: {sheet}")


def make_one(vdir: Path, a):
    script_md = vdir / "KICH_BAN_THU_AM.md"
    scenes_tsx = vdir / "scenes.tsx"
    for f in (script_md, scenes_tsx):
        if not f.exists():
            sys.exit(f"Thiếu {f}")
    voice = vdir / "voice"
    tl_file = voice / "timeline.json"

    # Kiểm tra câu nối giữa các cảnh (không còn từ điển phát âm).
    run([sys.executable, "scripts/tao_giong.py", str(script_md), "--check"])
    stale = not tl_file.exists() or script_md.stat().st_mtime > tl_file.stat().st_mtime
    if a.no_render and stale:
        # Chỉ kiểm tra khi chưa có giọng: dựng mốc giả từ kịch bản để kiểm tra cụm từ và TypeScript.
        sys.path.insert(0, str(ENGINE / "scripts"))
        from build_script_ts import parse
        _, scs = parse(script_md.read_text(encoding="utf-8"))
        timeline = {sc["id"]: {"duration": 1.0, "sentences": [{"text": t, "start": 0, "end": 1}
                    for t in re.split(r"(?<=[.?!])\s+", sc["text"]) if t.strip()]} for sc in scs}
    elif a.revoice or a.only or stale:
        cmd = [sys.executable, "scripts/tao_giong.py", str(script_md), "--voice", a.voice, "--out", str(voice)]
        if a.only and not a.revoice:
            cmd += ["--only", a.only]
        run(cmd)
    if not (a.no_render and stale):
        timeline = json.loads(tl_file.read_text(encoding="utf-8"))

    cur = ENGINE / "src" / "current"
    cur.mkdir(parents=True, exist_ok=True)
    run([sys.executable, "scripts/build_script_ts.py", str(script_md), str(cur / "script.ts")])
    shutil.copyfile(scenes_tsx, cur / "scenes.tsx")
    scene_ids = re.findall(r'"id": "(canh\d+)"', (cur / "script.ts").read_text(encoding="utf-8"))
    check_cues(scenes_tsx, timeline)
    run(["node", "node_modules/typescript/bin/tsc", "--noEmit", "-p", "."])
    if a.no_render:
        return
    out = vdir / "video.mp4"
    run(["npx.cmd", "remotion", "render", "Lesson", str(out), f"--public-dir={voice}", "--crf=14", "--jpeg-quality=95", "--concurrency=3", "--offthreadvideo-cache-size-in-bytes=536870912"])
    review_sheet(out, timeline, scene_ids, vdir / "review")
    total = sum(timeline[k]["duration"] for k in scene_ids)
    print(f"Xong: {out} ({total / 60:.1f} phút)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("folder", help="thư mục Lesson, thư mục Video của lesson, hoặc thư mục Session")
    ap.add_argument("--voice", default="Hải Đăng")
    ap.add_argument("--revoice", action="store_true", help="tạo lại toàn bộ giọng")
    ap.add_argument("--only", default="", help="chỉ tạo lại giọng các cảnh này, ví dụ 3,7")
    ap.add_argument("--no-render", action="store_true", help="chỉ kiểm tra, không dựng")
    a = ap.parse_args()

    root = Path(a.folder).expanduser().resolve()
    if root.name == "Video":
        targets = [root]
    elif (root / "Video" / "scenes.tsx").exists():
        targets = [root / "Video"]
    else:
        targets = sorted(p.parent for p in root.glob("Lesson*/Video/scenes.tsx"))
        if not targets:
            sys.exit(f"Không thấy Video/scenes.tsx trong {root}")
    for v in targets:
        print(f"\n=== {v.parent.name} ===")
        make_one(v, a)

if __name__ == "__main__":
    main()
