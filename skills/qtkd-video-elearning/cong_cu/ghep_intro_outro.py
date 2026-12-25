"""Ghép Intro + video bài học + Outro thành video phát hành, chuẩn hóa hình và tiếng.

Dùng (PowerShell; cần imageio-ffmpeg: python -m pip install imageio-ffmpeg):
    python -X utf8 ghep_intro_outro.py "<Lesson>\\Video\\video.mp4" "<đích>.mp4"
    ... --intro "<mp4>" --outro "<mp4>"   đổi Intro/Outro (mặc định hai tệp trong D:\\Video Elearning\\Intro - Outro)
    ... --thu 5                          chỉ lấy 5 giây đầu mỗi đoạn để thử nhanh

Chuẩn đầu ra: 1920x1080, 30 fps, H.264 yuv420p (CRF 20), AAC 48 kHz stereo 192 kbps.
Mỗi đoạn được chuẩn âm lượng riêng (loudnorm I=-16 LUFS, đỉnh -1,5 dB) rồi mới nối, để Intro/Outro
không to hơn hẳn giọng đọc. Đoạn không có tiếng thì được chèn khoảng lặng.
Cuối cùng in mức trung bình và đỉnh (volumedetect): mục tiêu trung bình khoảng -20 dB, đỉnh không vượt 0 dB.
Không ghi đè tệp đích đã có: đổi tên tệp cũ thành <tên>_cu.mp4 trước.
"""
from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

import os
# Thư mục Intro/Outro: biến môi trường VIDEO_INTRO_OUTRO, rồi D:\Video Elearning\Intro - Outro, rồi thư mục intro_outro của repo.
_IO_CANDIDATES = [os.environ.get("VIDEO_INTRO_OUTRO", ""), r"D:\Video Elearning\Intro - Outro",
                  str(Path(__file__).resolve().parents[3] / "intro_outro")]
IO = next((Path(c) for c in _IO_CANDIDATES if c and Path(c).is_dir()), Path(r"D:\Video Elearning\Intro - Outro"))


def ffmpeg() -> str:
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        exe = shutil.which("ffmpeg")
        if not exe:
            sys.exit("Thiếu ffmpeg. Cài: python -m pip install imageio-ffmpeg")
        return exe


def has_audio(ff: str, f: Path) -> bool:
    r = subprocess.run([ff, "-hide_banner", "-i", str(f)], capture_output=True, text=True, encoding="utf-8", errors="replace")
    return "Audio:" in r.stderr


def thoi_luong(ff: str, f: Path) -> float:
    r = subprocess.run([ff, "-hide_banner", "-i", str(f)], capture_output=True, text=True, encoding="utf-8", errors="replace")
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", r.stderr)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0.0


def mac_dinh(ten: str) -> Path | None:
    c = sorted(IO.glob(f"*{ten}*.mp4")) if IO.exists() else []
    return c[0] if c else None


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("dich")
    ap.add_argument("--intro")
    ap.add_argument("--outro")
    ap.add_argument("--thu", type=float, default=0, help="chỉ lấy N giây đầu mỗi đoạn (thử nhanh)")
    ap.add_argument("--nhac", help="nhạc nền chỉ cho phần bài học (lặp, nhỏ, tự nén khi có giọng); 'mac-dinh' = nhạc của skill")
    ap.add_argument("--nhac-db", type=float, default=-20, help="âm lượng nhạc nền so với gốc (dB), mặc định -20")
    a = ap.parse_args()
    ff = ffmpeg()
    intro = Path(a.intro) if a.intro else mac_dinh("Intro")
    outro = Path(a.outro) if a.outro else mac_dinh("Outro")
    parts = [p for p in (intro, Path(a.video), outro) if p]
    for p in parts:
        if not p.exists():
            sys.exit(f"Không thấy {p}")
    if not intro or not outro:
        print("CẢNH BÁO: không tìm thấy Intro hoặc Outro, chỉ ghép phần có.")
    dich = Path(a.dich)
    if dich.exists():
        cu = dich.with_name(dich.stem + "_cu" + dich.suffix)
        if cu.exists():
            sys.exit(f"Đã có {dich} và {cu}: dọn bớt trước khi ghép lại.")
        dich.rename(cu)
        print(f"Đã đổi tệp cũ thành {cu}")

    cmd = [ff, "-y", "-hide_banner", "-loglevel", "error", "-stats"]
    for p in parts:
        if a.thu:
            cmd += ["-t", str(a.thu)]
        cmd += ["-i", str(p)]
    nhac = None
    if a.nhac:
        nhac = Path(__file__).resolve().parent.parent / "nhac" / "nhac_nen_tuoi_104bpm.wav" if a.nhac == "mac-dinh" else Path(a.nhac)
        if not nhac.exists():
            sys.exit(f"Không thấy nhạc nền {nhac}")
        cmd += ["-stream_loop", "-1", "-i", str(nhac)]
    i_nhac = len(parts)
    i_bai = parts.index(Path(a.video))
    fl = []
    for i, p in enumerate(parts):
        fl.append(f"[{i}:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=white,"
                  f"fps=30,setsar=1,format=yuv420p[v{i}]")
        if has_audio(ff, p):
            if nhac is not None and i == i_bai:
                d = min(a.thu, thoi_luong(ff, p)) if a.thu else thoi_luong(ff, p)
                # giọng chuẩn hóa, tách hai nhánh: một để nghe, một làm tín hiệu nén nhạc
                fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,asplit=2[g{i}][sc{i}]")
                fl.append(f"[{i_nhac}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{d:.3f},asetpts=N/SR/TB,volume={a.nhac_db}dB,"
                          f"afade=t=in:st=0:d=2,afade=t=out:st={max(0, d - 3):.3f}:d=3[m{i}]")
                fl.append(f"[m{i}][sc{i}]sidechaincompress=threshold=0.02:ratio=4:attack=30:release=600:makeup=1[md{i}]")
                fl.append(f"[g{i}][md{i}]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[a{i}]")
            else:
                fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a{i}]")
        else:
            d = min(a.thu, thoi_luong(ff, p)) if a.thu else thoi_luong(ff, p)
            fl.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{d:.3f}[a{i}]")
    fl.append("".join(f"[v{i}][a{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=1:a=1[v][a]")
    cmd += ["-filter_complex", ";".join(fl), "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-movflags", "+faststart", str(dich)]
    print("Ghép:", " + ".join(p.name for p in parts))
    r = subprocess.run(cmd)
    if r.returncode != 0 or not dich.exists():
        sys.exit("Ghép lỗi (xem thông báo ffmpeg ở trên).")
    v = subprocess.run([ff, "-hide_banner", "-i", str(dich), "-af", "volumedetect", "-vn", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    mean = re.search(r"mean_volume:\s*(-?[\d.]+)", v)
    peak = re.search(r"max_volume:\s*(-?[\d.]+)", v)
    t = thoi_luong(ff, dich)
    print(f"Xong: {dich}")
    print(f"Thời lượng: {int(t // 60)} phút {t % 60:.0f} giây")
    if mean and peak:
        print(f"Âm lượng: trung bình {mean.group(1)} dB, đỉnh {peak.group(1)} dB (mục tiêu khoảng -20 dB, đỉnh ≤ 0)")


if __name__ == "__main__":
    main()
