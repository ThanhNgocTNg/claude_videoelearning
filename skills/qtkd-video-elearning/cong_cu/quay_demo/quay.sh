#!/bin/bash
# quay.sh <ten> <giay> [offset_x] : quay một màn hình (mặc định màn TRÁI ở x=-1920) bằng gdigrab, 30 fps.
# Ghi ra ./rec_<ten>.mp4 và thời điểm bắt đầu (epoch giây) vào ./rec_<ten>.start để khớp mốc thao tác.
# Đổi offset_x = 0 nếu muốn quay màn hình chính.
P="$(pwd)"; OX="${3:--1920}"
FF=$(python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
python -c "import time;print(time.time())" > "$P/rec_$1.start"
"$FF" -y -f gdigrab -framerate 30 -offset_x $OX -offset_y 0 -video_size 1920x1080 -t $2 -i desktop -c:v libx264 -preset ultrafast -crf 16 -pix_fmt yuv420p "$P/rec_$1.mp4" > "$P/rec_$1.log" 2>&1
