"""Sinh notebook Colab KS26_Higgs_tao_giong.ipynb từ tao_giong_higgs.py (mã nằm sẵn trong notebook, không cần tải tệp .py lên).

Sửa tao_giong_higgs.py xong thì chạy lại:  python tao_notebook.py
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
code = (HERE / "tao_giong_higgs.py").read_text(encoding="utf-8")


def md(s):
    return {"cell_type": "markdown", "metadata": {}, "source": s.strip("\n").splitlines(keepends=True)}


def py(s):
    return {"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": s.strip("\n").splitlines(keepends=True)}


cells = [
    md("""
# KS26 - Tạo giọng thuyết minh bằng Higgs TTS 3 (giọng seed 7)

Đọc `KICH_BAN_THU_AM.md` của từng lesson bằng giọng nam seed 7 (nhân bản từ `giong_seed7.wav`), xuất `canhNN.wav`, `timeline.json`, `durations.json` đúng như `scripts/tao_giong.py` của KS26_engine.

**Trước khi chạy:** Runtime > Change runtime type > **T4 GPU**. Rồi chạy lần lượt từng ô (Shift+Enter).

Tốc độ trên T4: khoảng 2 phút cho 1.000 ký tự (một lesson 11 cảnh khoảng 12-15 phút).

Giấy phép: Boson Higgs TTS 3, Creator Use Grant. Video công bố phải ghi: *This audio was created with Boson AI's Higgs Audio — https://www.boson.ai/higgs-audio*
"""),
    md("## 1. Kiểm tra GPU và cài thư viện (khoảng 2 phút)"),
    py("""
!nvidia-smi --query-gpu=name,memory.total --format=csv
!pip install -q -U "transformers>=5.5" accelerate soundfile torchaudio librosa
"""),
    md("""
## 2. (Không bắt buộc) Lưu kết quả vào Google Drive
Bật ô này nếu đọc nhiều lesson: Colab có ngắt giữa chừng thì phần đã đọc vẫn còn trong Drive, chạy lại ô 5 sẽ đọc tiếp phần còn thiếu.
"""),
    py("""
LUU_DRIVE = False  # đổi thành True để lưu vào Drive/KS26_giong_Higgs
OUT_ROOT = "/content/ket_qua"
if LUU_DRIVE:
    from google.colab import drive
    drive.mount("/content/drive")
    OUT_ROOT = "/content/drive/MyDrive/KS26_giong_Higgs"
print("Kết quả lưu ở", OUT_ROOT)
"""),
    md("""
## 3. Tải lên giọng mẫu và kịch bản
Chọn cùng lúc: `giong_seed7.wav` (trong thư mục `giong_mau` của bộ skill) và một hoặc nhiều tệp kịch bản.
Đặt tên kịch bản theo lesson, ví dụ `S01_L01.md`, vì tên tệp thành tên thư mục kết quả.
"""),
    py("""
import os, shutil
from google.colab import files
os.makedirs("/content/kich_ban", exist_ok=True)
for name in files.upload():
    if name.lower().endswith(".wav"):
        shutil.move(name, "/content/giong_seed7.wav")
    else:
        shutil.move(name, f"/content/kich_ban/{name}")
print("Giọng mẫu:", os.path.exists("/content/giong_seed7.wav"))
print("Kịch bản:", sorted(os.listdir("/content/kich_ban")))
"""),
    md("## 4. Mã tạo giọng (chỉ cần chạy ô này, không sửa)"),
    py("%%writefile /content/tao_giong_higgs.py\n" + code),
    md("""
## 5. Đọc kịch bản
- `CHI_CANH = "3,7"` để chỉ đọc lại cảnh 3 và 7 (sau khi sửa lời). Để trống là đọc mọi cảnh chưa có.
- `SO_CAU_MOI_CUM = 1` (chuẩn QTKD từ 2026-12-10): đọc từng câu, ngắt nghỉ rõ, mốc câu chính xác. Đặt 2 nếu muốn giọng liền mạch hơn.
- `KHOANG_NGHI = 0.6`: số giây nghỉ giữa hai câu (người duyệt QTKD thấy 0,3 giây bị gấp).
- `THE_DIEU_KHIEN`: ví dụ `"<|emotion:contentment|>"` (ấm, nhẹ nhàng) hoặc `"<|prosody:speed_slow|>"`. Để trống là giọng gốc seed 7.
"""),
    py("""
import sys, glob, os
from types import SimpleNamespace
sys.path.insert(0, "/content")
import importlib, tao_giong_higgs as T
importlib.reload(T)

CHI_CANH = ""
SO_CAU_MOI_CUM = 1
KHOANG_NGHI = 0.6
THE_DIEU_KHIEN = ""
LAM_LAI_TAT_CA = False

g = globals().get("g")  # giữ mô hình đã nạp khi chạy lại ô này
for kb in sorted(glob.glob("/content/kich_ban/*")):
    ten = os.path.splitext(os.path.basename(kb))[0]
    print(f"\\n=== {ten} ===")
    a = SimpleNamespace(script=kb, ref="/content/giong_seed7.wav", ref_text=T.REF_TEXT_MAC_DINH,
                        out=f"{OUT_ROOT}/{ten}", only=CHI_CANH, cum=SO_CAU_MOI_CUM, gap=KHOANG_NGHI,
                        tag=THE_DIEU_KHIEN, seed=T.SEED, lam_lai=LAM_LAI_TAT_CA)
    g = T.run(a, g)
"""),
    md("## 6. Nghe thử"),
    py("""
from IPython.display import Audio, display
for f in sorted(glob.glob(f"{OUT_ROOT}/*/*.wav")):
    print(f.replace(OUT_ROOT + "/", ""))
    display(Audio(f))
"""),
    md("""
## 7. Tải kết quả về máy
Tải về tệp `giong_Higgs_<ngày giờ>.zip`, rồi trên máy chạy `may_tinh/nhan_giong_colab.py` (xem HUONG_DAN_SU_DUNG.md).
"""),
    py("""
import time
zip_name = f"/content/giong_Higgs_{time.strftime('%Y%m%d_%H%M')}"
shutil.make_archive(zip_name, "zip", OUT_ROOT)
files.download(zip_name + ".zip")
"""),
]

nb = {"cells": cells, "metadata": {"accelerator": "GPU", "colab": {"provenance": [], "gpuType": "T4"},
      "kernelspec": {"display_name": "Python 3", "name": "python3"}, "language_info": {"name": "python"}},
      "nbformat": 4, "nbformat_minor": 0}
(HERE / "KS26_Higgs_tao_giong.ipynb").write_text(json.dumps(nb, ensure_ascii=False, indent=1), encoding="utf-8")
print("Đã ghi", HERE / "KS26_Higgs_tao_giong.ipynb")
