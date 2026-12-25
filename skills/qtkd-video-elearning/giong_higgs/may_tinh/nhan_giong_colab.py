"""Đưa giọng Higgs tạo trên Colab vào thư mục Video/voice của một lesson KS26, rồi dựng bằng make_video.py như cũ.

Dùng (PowerShell, Python nào cũng được, không cần thư viện thêm):
    python nhan_giong_colab.py giong_Higgs_20261209_1530.zip "<thư mục Lesson>" [--ten S01_L01]
        -> chép canhNN.wav, gộp timeline.json (giữ cảnh cũ khi zip chỉ có vài cảnh), ghi durations.json,
           sao lưu voice cũ vào Video/_to_delete/voice_<ngày giờ>/
    python nhan_giong_colab.py --kiem-tra "<thư mục Lesson>"
        -> so lời đọc trong KICH_BAN_THU_AM.md với giọng đang có; in các cảnh cần đọc lại trên Colab

Vì sao cần --kiem-tra: make_video.py tự tạo lại giọng bằng VieNeu khi kịch bản mới hơn timeline.json.
Sau khi nhận giọng Higgs, timeline.json mới hơn nên make_video.py giữ giọng Higgs. Nếu sửa kịch bản
sau đó, phải đọc lại cảnh đã sửa trên Colab và nhận lại TRƯỚC khi chạy make_video.py.
Tuyệt đối không dùng --revoice với make_video.py (sẽ đè giọng Higgs bằng VieNeu).
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
import tempfile
import time
import zipfile
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")  # cửa sổ PowerShell không in được tiếng Việt nếu thiếu dòng này


def video_dir(p: Path) -> Path:
    p = p.expanduser().resolve()
    if p.name == "Video":
        return p
    if (p / "Video").is_dir():
        return p / "Video"
    sys.exit(f"Không thấy thư mục Video trong {p}")


def cau_kich_ban(md: Path) -> dict[str, list[str]]:
    s = md.read_text(encoding="utf-8")
    out = {}
    for m in re.finditer(r"^## Phân cảnh (\d+)[^\n]*\n((?:<!--[^\n]*-->\n|File[^\n]*\n)*)\n> (.+?)\n", s, re.M | re.S):
        text = m.group(3).replace("**", "").replace(" / ", " ").strip()
        out[f"canh{int(m.group(1)):02d}"] = [p for p in re.split(r"(?<=[.?!])\s+", text) if p.strip()]
    return out


def kiem_tra(vdir: Path) -> list[str]:
    md = vdir / "KICH_BAN_THU_AM.md"
    tl_file = vdir / "voice" / "timeline.json"
    if not md.exists():
        sys.exit(f"Thiếu {md}")
    kb = cau_kich_ban(md)
    tl = json.loads(tl_file.read_text(encoding="utf-8")) if tl_file.exists() else {}
    lech = []
    for key, cau in kb.items():
        co = [s["text"] for s in tl.get(key, {}).get("sentences", [])]
        if not (vdir / "voice" / f"{key}.wav").exists() or co != cau:
            lech.append(key)
    return lech


def tim_nguon(src: Path, ten: str | None, tmp: Path) -> Path:
    if src.suffix.lower() == ".zip":
        with zipfile.ZipFile(src) as z:
            z.extractall(tmp)
        src = tmp
    if (src / "timeline.json").exists():
        return src
    cands = sorted(p.parent for p in src.rglob("timeline.json"))
    if ten:
        cands = [p for p in cands if p.name == ten]
    if len(cands) == 1:
        return cands[0]
    if not cands:
        sys.exit(f"Không thấy timeline.json{' của ' + ten if ten else ''} trong {src}")
    sys.exit("Zip có nhiều lesson, chọn một bằng --ten: " + ", ".join(p.name for p in cands))


def nhan(src: Path, vdir: Path, ten: str | None):
    voice = vdir / "voice"
    with tempfile.TemporaryDirectory() as t:
        nguon = tim_nguon(src, ten, Path(t))
        moi = json.loads((nguon / "timeline.json").read_text(encoding="utf-8"))
        kb = cau_kich_ban(vdir / "KICH_BAN_THU_AM.md")
        sai = [k for k in moi if k in kb and [s["text"] for s in moi[k]["sentences"]] != kb[k]]
        if sai:
            print("CẢNH BÁO: lời đọc của các cảnh này khác KICH_BAN_THU_AM.md hiện tại (kịch bản đã sửa sau khi đọc?):",
                  ", ".join(sai))
        if voice.exists() and any(voice.iterdir()):
            bk = vdir / "_to_delete" / f"voice_{time.strftime('%Y%m%d_%H%M%S')}"
            shutil.copytree(voice, bk)
            print(f"Đã sao lưu voice cũ: {bk}")
        voice.mkdir(parents=True, exist_ok=True)
        tl_file = voice / "timeline.json"
        tl = json.loads(tl_file.read_text(encoding="utf-8")) if tl_file.exists() else {}
        for k in moi:
            shutil.copyfile(nguon / f"{k}.wav", voice / f"{k}.wav")
        tl.update(moi)
        thu_tu = list(kb) + [k for k in tl if k not in kb]
        tl = {k: tl[k] for k in thu_tu if k in tl}
        if (nguon / "nhat_ky.txt").exists():
            shutil.copyfile(nguon / "nhat_ky.txt", voice / "nhat_ky_higgs.txt")
        (voice / "durations.json").write_text(json.dumps({k: v["duration"] for k, v in tl.items()}, indent=2), encoding="utf-8")
        tl_file.write_text(json.dumps(tl, indent=2, ensure_ascii=False), encoding="utf-8")  # ghi sau cùng: mới hơn kịch bản
        (voice / "GIONG_HIGGS.txt").write_text(
            "Giọng: Higgs TTS 3 (Boson AI), nhân bản giọng seed 7.\n"
            "Ghi nguồn khi công bố: This audio was created with Boson AI's Higgs Audio - https://www.boson.ai/higgs-audio\n"
            "Không chạy make_video.py --revoice (sẽ thay bằng giọng VieNeu).\n", encoding="utf-8")
        print(f"Đã nhận {len(moi)} cảnh vào {voice}: {', '.join(moi)}")
    lech = kiem_tra(vdir)
    if lech:
        print("CÒN THIẾU hoặc lệch kịch bản, cần đọc trên Colab (CHI_CANH):",
              ",".join(str(int(k[4:])) for k in lech))
    else:
        print("Giọng khớp đủ mọi cảnh. Dựng video (trong D:\\Video Elearning\\KS26_engine):")
        print(f'    python scripts/make_video.py "{vdir.parent}"')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("nguon", nargs="?", help="tệp zip tải từ Colab (hoặc thư mục đã giải nén)")
    ap.add_argument("lesson", nargs="?", help="thư mục Lesson (hoặc thư mục Video của lesson)")
    ap.add_argument("--ten", help="tên lesson trong zip khi zip có nhiều lesson (tên tệp kịch bản đã tải lên Colab)")
    ap.add_argument("--kiem-tra", metavar="LESSON", help="chỉ kiểm tra giọng hiện có so với kịch bản")
    a = ap.parse_args()
    if a.kiem_tra:
        vdir = video_dir(Path(a.kiem_tra))
        lech = kiem_tra(vdir)
        if lech:
            print("Cần đọc lại trên Colab, CHI_CANH =", '"' + ",".join(str(int(k[4:])) for k in lech) + '"')
            sys.exit(1)
        print("Giọng khớp kịch bản, chạy make_video.py được.")
        return
    if not (a.nguon and a.lesson):
        sys.exit(__doc__)
    nhan(Path(a.nguon), video_dir(Path(a.lesson)), a.ten)


if __name__ == "__main__":
    main()
