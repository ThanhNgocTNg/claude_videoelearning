"""Tạo giọng đọc cho video bài học từ kịch bản thu âm (KICH_BAN_THU_AM.md) bằng VieNeu-TTS.

VieNeu-TTS: mô hình đọc tiếng Việt chạy trên máy, miễn phí (giấy phép Apache 2.0), không cần GPU.

Cách dùng (chạy trong thư mục KS26_video_remotion, đã kích hoạt .venv):
    python scripts/tao_giong.py --list
        -> in danh sách giọng có sẵn
    python scripts/tao_giong.py KICH_BAN.md --sample
        -> đọc phân cảnh 1 bằng mọi giọng có sẵn, lưu vào public/thu_giong/ để nghe và chọn
    python scripts/tao_giong.py KICH_BAN.md --voice "Hải Đăng" --out public/l01
        -> tạo canh01.wav ... canh11.wav, timeline.json (mốc từng câu) và durations.json
    Thêm --clone giong_mau.wav để đọc bằng giọng nhân bản từ một đoạn thu 3-8 giây.
    Thêm --only 3,7 để chỉ tạo lại một vài phân cảnh.
    python scripts/tao_giong.py KICH_BAN.md --check
        -> chỉ kiểm tra câu nối (không cần VieNeu); tạo giọng cũng tự kiểm tra trước

Phát âm: KHÔNG còn từ điển phát âm (bỏ 2026-11-04). Lời đọc được đưa nguyên văn cho giọng; phần tiếng Anh
được giảm ngay trong kịch bản bằng cách nói bằng tiếng Việt (xem SKILL.md mục 3A). Lời đọc, phụ đề và
timeline.json là cùng một chuỗi chữ.
"""
import argparse
import json
import re
import sys
import time
import wave
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parent))
import phat_am  # noqa: E402


def read_scenes(md_path):
    s = Path(md_path).read_text(encoding="utf-8")
    scenes = [(n, text) for n, _, text in phat_am.scenes_of(s)]
    if not scenes:
        sys.exit("Không đọc được phân cảnh nào trong kịch bản.")
    return scenes


def check_or_exit(md_path):
    errors, warns = phat_am.check(Path(md_path).read_text(encoding="utf-8"))
    for w in warns:
        print("CẢNH BÁO", w)
    if errors:
        sys.exit("Kịch bản chưa đạt, sửa rồi chạy lại:\n  " + "\n  ".join(errors))
    print("Câu nối: đạt.")


def use_local_model_files(root):
    """Tải mô hình vào thư mục models/ của dự án (tệp thật, không dùng liên kết tắt).

    onnxruntime bản mới chặn mô hình có tệp dữ liệu ngoài nằm ở thư mục khác (bản vá bảo mật).
    Kho đệm Hugging Face trên Mac lưu tệp dạng liên kết tắt trỏ sang thư mục blobs,
    nên VieNeu báo "External data path escapes model directory". Tải bằng local_dir thì
    tệp .onnx và .data nằm cùng một thư mục, không cần hạ phiên bản onnxruntime.
    """
    from huggingface_hub import hf_hub_download
    from vieneu._v3_turbo_engine import onnx_runtime_lite as lite

    def _fetch(repo, files, subfolder):
        target = Path(root) / repo.replace("/", "__")
        last = None
        for fn in files:
            try:
                last = hf_hub_download(repo, fn, repo_type="model", subfolder=subfolder or None, local_dir=str(target))
            except Exception:
                if fn.endswith(".json"):
                    continue
                raise
        return Path(last).parent

    lite.OnnxV3LiteEngine._fetch = staticmethod(_fetch)


def voice_items(tts):
    """list_preset_voices() trả về (nhãn mô tả, tên giọng) hoặc chỉ tên giọng."""
    out = []
    for v in tts.list_preset_voices():
        if isinstance(v, (tuple, list)) and len(v) >= 2:
            out.append((str(v[1]), str(v[0])))
        else:
            out.append((str(v), str(v)))
    return out


def wav_seconds(path):
    with wave.open(str(path)) as w:
        return w.getnframes() / float(w.getframerate())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script", nargs="?")
    ap.add_argument("--voice", default=None)
    ap.add_argument("--clone", default=None, help="tệp giọng mẫu 3-8 giây để nhân bản")
    ap.add_argument("--out", default="public/voice")
    ap.add_argument("--only", default="")
    ap.add_argument("--sample", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--voices", default="", help='chỉ thử một số giọng, ví dụ "Hải Đăng,Mai Anh"')
    ap.add_argument("--gap", type=float, default=0.25, help="khoảng nghỉ giữa hai câu (giây)")
    ap.add_argument("--int8", action="store_true", help="nhanh hơn trên CPU, chất lượng giảm nhẹ")
    ap.add_argument("--check", action="store_true", help="chỉ kiểm tra câu nối")
    a = ap.parse_args()

    if a.check:
        if not a.script:
            sys.exit("Thiếu đường dẫn kịch bản.")
        check_or_exit(a.script)
        return
    if a.script and not a.list:
        check_or_exit(a.script)

    from vieneu import Vieneu
    use_local_model_files(Path(__file__).resolve().parent.parent / "models")
    tts = Vieneu(precision="int8") if a.int8 else Vieneu()

    if a.list:
        for name, label in voice_items(tts):
            print(f"{name:16s} {label}")
        return
    if not a.script:
        sys.exit("Thiếu đường dẫn kịch bản.")
    scenes = read_scenes(a.script)

    if a.sample:
        out = Path("public/thu_giong")
        out.mkdir(parents=True, exist_ok=True)
        # câu mẫu ngắn (2 câu đầu phân cảnh 1) để thử nhanh nhiều giọng
        text = " ".join(re.split(r"(?<=[.?!])\s+", scenes[0][1])[:2])
        wanted = {x.strip() for x in a.voices.split(",") if x.strip()}
        for name, label in voice_items(tts):
            if wanted and name not in wanted:
                continue
            audio = tts.infer(text, voice=name)
            f = out / (re.sub(r"\W+", "_", name).strip("_") + ".wav")
            tts.save(audio, str(f))
            print(f"{f.name:22s} {label}")
        print("Nghe thử các tệp trên rồi chọn giọng bằng --voice.")
        return

    kwargs = {}
    if a.clone:
        kwargs = {"ref_audio": a.clone, "denoise": True}
    elif a.voice:
        kwargs = {"voice": a.voice}
    import numpy as np

    sr = int(getattr(tts, "sample_rate", 48000))
    gap = np.zeros(int(sr * a.gap), dtype=np.float32)
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    only = {int(x) for x in a.only.split(",") if x.strip()}
    tl_file = out / "timeline.json"
    timeline = json.loads(tl_file.read_text(encoding="utf-8")) if tl_file.exists() else {}
    for n, text in scenes:
        if only and n not in only:
            continue
        t0 = time.time()
        # Đọc từng câu rồi ghép: biết chính xác thời điểm mỗi câu bắt đầu, để hình và phụ đề khớp giọng.
        parts = [p for p in re.split(r"(?<=[.?!])\s+", text) if p.strip()]
        pieces, sents, cur = [], [], 0.0
        for k, sent in enumerate(parts):
            # Đọc nguyên văn câu; timeline giữ câu này cho phụ đề và mốc canh hình.
            audio = np.asarray(tts.infer(sent, **kwargs), dtype=np.float32).reshape(-1)
            dur = len(audio) / sr
            sents.append({"text": sent, "start": round(cur, 3), "end": round(cur + dur, 3)})
            pieces.append(audio)
            cur += dur
            if k < len(parts) - 1:
                pieces.append(gap)
                cur += a.gap
        full = np.concatenate(pieces)
        key = f"canh{n:02d}"
        f = out / f"{key}.wav"
        tts.save(full, str(f))
        timeline[key] = {"duration": round(wav_seconds(f), 3), "sentences": sents}
        print(f"{key}: {timeline[key]['duration']:.1f} giây, {len(sents)} câu (tạo trong {time.time() - t0:.0f} giây)")
    tl_file.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    (out / "durations.json").write_text(json.dumps({k: v["duration"] for k, v in timeline.items()}, indent=2), encoding="utf-8")
    total = sum(v["duration"] for v in timeline.values())
    print(f"Tổng: {total / 60:.1f} phút. Mốc thời gian từng câu lưu ở {tl_file}")

if __name__ == "__main__":
    main()
