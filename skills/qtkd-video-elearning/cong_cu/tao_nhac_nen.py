"""Tạo nhạc nền tươi, nhẹ cho video bài học bằng tổng hợp âm thanh (không dùng mẫu có bản quyền).

    python -X utf8 tao_nhac_nen.py <đích.wav> [--bpm 104] [--seed 1]

Nhạc là một vòng 16 ô nhịp (khoảng 37 giây ở 104 BPM) lặp liền mạch: hợp âm Cmaj7 – G6 – Am7 – Fmaj7,
tiếng gảy (pluck) rải hợp âm, nền pad mềm, bass, trống nhẹ (kick, clap, hi-hat). Âm lượng đã chuẩn hóa;
khi ghép vào video, `ghep_intro_outro.py --nhac` tự lặp, giảm âm lượng và nén xuống khi có giọng đọc.
Do Claude tạo ra bằng mã, không có bản quyền bên thứ ba. Muốn dùng bài khác thì đưa tệp đó vào --nhac.
"""
import argparse
import sys
import wave

import numpy as np

SR = 44100
CHORDS = [  # nốt MIDI: Cmaj7, G6, Am7, Fmaj7
    [48, 60, 64, 67, 71],
    [43, 59, 62, 67, 64],
    [45, 60, 64, 67, 69],
    [41, 60, 64, 65, 69],
]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a, d, s=0.0, r=0.0):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    if r:
        tail = int(r * SR)
        e[-tail:] *= np.linspace(1, 0, tail)
    return e


def add(buf, start, sig, pan=0.0, gain=1.0):
    i = int(start * SR)
    j = min(len(buf), i + len(sig))
    if i >= len(buf):
        return
    sig = sig[: j - i] * gain
    buf[i:j, 0] += sig * (1 - max(0, pan))
    buf[i:j, 1] += sig * (1 + min(0, pan))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dich")
    ap.add_argument("--bpm", type=float, default=104)
    ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()
    rng = np.random.default_rng(a.seed)
    beat = 60 / a.bpm
    bar = 4 * beat
    bars = 16
    total = bars * bar
    buf = np.zeros((int(total * SR) + SR, 2))

    for b in range(bars):
        ch = CHORDS[b % 4]
        t0 = b * bar
        # pad: các nốt hợp âm, vào chậm, rất nhẹ
        n = int(bar * SR)
        tt = np.arange(n) / SR
        pad = sum(np.sin(2 * np.pi * hz(m) * tt) + 0.5 * np.sin(2 * np.pi * hz(m) * 1.003 * tt) for m in ch[1:])
        add(buf, t0, pad * env(n, 0.4, 9, 0.7, 0.3), 0, 0.035)
        # bass: nốt gốc ở phách 1 và 3, phách 4 lặp nốt nửa
        for k, dur in ((0, 1.5), (2, 1.0), (3.5, 0.5)):
            nn = int(dur * beat * SR)
            tb = np.arange(nn) / SR
            f = hz(ch[0])
            s = np.tanh(1.5 * np.sin(2 * np.pi * f * tb)) + 0.3 * np.sin(4 * np.pi * f * tb)
            add(buf, t0 + k * beat, s * env(nn, 0.01, 0.35, 0.3, 0.05), 0, 0.16)
        # pluck rải hợp âm theo nốt móc đơn, có nhịp lệch nhẹ (swing)
        pattern = [1, 2, 3, 4, 2, 3, 4, 2]
        for k in range(8):
            if b % 2 == 1 and k == 7:
                continue
            m = ch[pattern[k]] + (12 if k in (3, 6) else 0)
            nn = int(0.6 * SR)
            tp = np.arange(nn) / SR
            f = hz(m)
            s = (np.sin(2 * np.pi * f * tp) + 0.35 * np.sin(4 * np.pi * f * tp) + 0.12 * np.sin(6 * np.pi * f * tp))
            sw = 0.06 * beat if k % 2 else 0
            add(buf, t0 + k * beat / 2 + sw, s * env(nn, 0.004, 0.18), 0.35 if k % 2 else -0.25, 0.10)
        # trống
        for k in range(4):
            tb0 = t0 + k * beat
            if k in (0, 2):  # kick
                nn = int(0.35 * SR)
                tk = np.arange(nn) / SR
                f = 45 + 80 * np.exp(-tk * 30)
                kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tk * 9)
                add(buf, tb0, kick, 0, 0.42)
            else:  # clap nhẹ
                nn = int(0.18 * SR)
                noise = rng.standard_normal(nn)
                noise = np.convolve(noise, np.ones(6) / 6, mode="same") - np.convolve(noise, np.ones(40) / 40, mode="same")
                add(buf, tb0, noise * env(nn, 0.002, 0.05), 0, 0.10)
            for h in (0, 1):  # hi-hat móc đơn
                nn = int(0.06 * SR)
                noise = rng.standard_normal(nn)
                noise = noise - np.convolve(noise, np.ones(4) / 4, mode="same")
                add(buf, tb0 + h * beat / 2 + (0.06 * beat if h else 0), noise * env(nn, 0.001, 0.015), 0.4 if h else -0.4, 0.06 if h else 0.04)

    # gập đuôi vào đầu để lặp liền mạch
    n = int(total * SR)
    tail = buf[n:]
    buf = buf[:n]
    buf[: len(tail)] += tail
    buf /= np.max(np.abs(buf)) + 1e-9
    buf *= 0.8
    pcm = (buf * 32767).astype(np.int16)
    with wave.open(a.dich, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"Đã ghi {a.dich}: {total:.1f} giây, {a.bpm:g} BPM, lặp liền mạch")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
