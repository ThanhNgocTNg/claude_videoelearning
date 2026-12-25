#!/bin/bash
# cat_rec2.sh <ten> <thu muc real dich> <y_top> <cao> : cắt đúng vùng trang web khỏi bản quay ./rec_<ten>.mp4, CFR 30 fps, keyframe 15, che nhãn "Claude is working here".
# Đo y_top và cao bằng một khung chụp thử (xem README trong thư mục này).
P="$(pwd)"
FF=$(python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
"$FF" -y -loglevel error -i "$P/rec_$1.mp4" -vf "crop=1920:$4:0:$3,drawbox=x=848:y=0:w=224:h=50:color=0xF9FBFD@1:t=fill,fps=30" -c:v libx264 -preset medium -crf 15 -g 15 -keyint_min 15 -pix_fmt yuv420p -an "$2/rec_$1.mp4" && echo "OK $1"
