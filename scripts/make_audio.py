"""BGMと効果音を数式で合成して public/audio/ に書き出す（著作権フリー・自作音源）。

使い方: python3 scripts/make_audio.py
出力:
  bgm.mp3        80秒ちょうどのBGM（120BPM・王道進行。0〜4秒はドラムなし、ラスト9.5秒はドラムを抜いてフェードアウト）
  se_hook.mp3    冒頭フックのドン＋キラッ
  se_whoosh.mp3  ステージ切り替えのシュッ
  se_pop.mp3     文字が出るときのポン
  se_coin.mp3    年収が出るときのチャリン
  se_tick.mp3    メーターが埋まるときのカチ
  se_outro.mp3   アウトロのチャイム
"""
import os
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def t_(sec):
    return np.arange(int(SR * sec)) / SR


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def lp(x, cut):
    return sosfilt(butter(2, cut, "low", fs=SR, output="sos"), x)


def hp(x, cut):
    return sosfilt(butter(2, cut, "high", fs=SR, output="sos"), x)


def env(n, a=0.005, d=0.1, s=0.0, r=0.05, hold=None):
    """簡易ADSR。hold秒だけサステインしてからリリース。"""
    a_n, d_n, r_n = int(a * SR), int(d * SR), int(r * SR)
    hold_n = n - a_n - d_n - r_n if hold is None else int(hold * SR)
    hold_n = max(hold_n, 0)
    e = np.concatenate([
        np.linspace(0, 1, a_n, endpoint=False),
        np.linspace(1, s, d_n, endpoint=False),
        np.full(hold_n, s),
        np.linspace(s, 0, r_n),
    ])
    e = np.pad(e, (0, max(0, n - len(e))))[:n]
    return e


def tri(f, t):
    return 2 * np.abs(2 * ((t * f) % 1) - 1) - 1


def saw(f, t):
    return 2 * ((t * f) % 1) - 1


def put(buf, x, start_sec, gain=1.0):
    i = int(start_sec * SR)
    j = min(len(buf), i + len(x))
    if i < len(buf):
        buf[i:j] += x[: j - i] * gain


def save(name, x, peak=0.89):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    wav = os.path.join(OUT, name + ".wav")
    wavfile.write(wav, SR, (x * 32767).astype(np.int16))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "2", "-b:a", "192k",
                    os.path.join(OUT, name + ".mp3")], check=True)
    os.remove(wav)


# ---------------- BGM ----------------
DUR = 80.0
BPM = 120
BEAT = 60 / BPM          # 0.5秒
BAR = BEAT * 4           # 2秒
DRUM_START = 4.0         # フックの間はドラムなし
DRUM_END = 80.0 - 9.5    # アウトロはドラムを抜く

# 王道進行 IV - V - iii - vi（Cメジャー）
CHORDS = [
    [53, 57, 60, 64],  # Fmaj7
    [55, 59, 62, 65],  # G7
    [52, 55, 59, 62],  # Em7
    [57, 60, 64, 67],  # Am7
]
BASS = [41, 43, 40, 45]

bgm = np.zeros(int(SR * DUR))
n_bars = int(np.ceil(DUR / BAR))

for b in range(n_bars):
    t0 = b * BAR
    ch = CHORDS[b % 4]
    # パッド（やわらかい和音）
    tt = t_(BAR)
    pad = sum(0.5 * saw(hz(m), tt) + 0.5 * saw(hz(m) * 1.004, tt) for m in ch)
    pad = lp(pad, 1200) * env(len(tt), a=0.25, d=0.3, s=0.8, r=0.3)
    put(bgm, pad, t0, 0.05)
    # ベース（4分音符）
    for k in range(4):
        tb = t_(BEAT)
        f = hz(BASS[b % 4])
        bass = (np.sin(2 * np.pi * f * tb) + 0.3 * np.sin(4 * np.pi * f * tb)) * env(len(tb), a=0.005, d=0.25, s=0.5, r=0.1)
        put(bgm, bass, t0 + k * BEAT, 0.22)
    # アルペジオ（8分音符・1オクターブ上）
    pattern = [0, 1, 2, 3, 2, 1, 2, 3]
    for k, p in enumerate(pattern):
        ta = t_(BEAT / 2 + 0.25)
        f = hz(ch[p] + 12)
        pl = (tri(f, ta) + 0.25 * np.sin(2 * np.pi * 2 * f * ta)) * np.exp(-ta * 9)
        put(bgm, lp(pl, 4000), t0 + k * BEAT / 2, 0.11)

# ドラム
def kick():
    tk = t_(0.35)
    f = 50 + 90 * np.exp(-tk * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tk * 11)


def snare():
    ts = t_(0.2)
    return hp(rng.standard_normal(len(ts)), 1500) * np.exp(-ts * 22) * 0.6 + np.sin(2 * np.pi * 190 * ts) * np.exp(-ts * 30) * 0.3


def hat():
    th = t_(0.06)
    return hp(rng.standard_normal(len(th)), 7000) * np.exp(-th * 70)


t = DRUM_START
while t < DRUM_END - 1e-6:
    beat_i = int(round((t - DRUM_START) / BEAT))
    if beat_i % 4 in (0, 2):
        put(bgm, kick(), t, 0.5)
    else:
        put(bgm, snare(), t, 0.22)
    put(bgm, hat(), t + BEAT / 2, 0.08)
    put(bgm, hat(), t, 0.05)
    t += BEAT

# 最後3秒でフェードアウト、頭は0.3秒でフェードイン
fade_out = np.ones_like(bgm)
n_fo = int(3 * SR)
fade_out[-n_fo:] = np.linspace(1, 0, n_fo) ** 1.5
fade_out[: int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
bgm *= fade_out
bgm = np.tanh(bgm * 1.2)  # 軽いサチュレーションでまとめる
save("bgm", bgm, peak=0.8)

# ---------------- 効果音 ----------------
# フック：低いドン＋キラッ
tt = t_(1.2)
boom = np.sin(2 * np.pi * np.cumsum(40 + 80 * np.exp(-tt * 12)) / SR) * np.exp(-tt * 4)
spark = sum(np.sin(2 * np.pi * hz(m) * tt) * np.exp(-tt * 5) for m in (84, 88, 91, 96)) * 0.25
save("se_hook", boom + spark)

# ステージ切り替え：ノイズのスイープ
tt = t_(0.55)
noise = rng.standard_normal(len(tt))
sweep = np.zeros_like(noise)
for k in range(0, len(tt), 512):
    seg = noise[k:k + 512]
    cut = 600 + 5000 * np.sin(np.pi * k / len(tt))
    sweep[k:k + 512] = lp(seg, cut)
sweep *= np.sin(np.pi * np.linspace(0, 1, len(tt))) ** 2
save("se_whoosh", sweep)

# ポン：ピッチが下がるブリップ
tt = t_(0.15)
f = 900 * np.exp(-tt * 8) + 400
save("se_pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 28))

# チャリン：2音のベル
tt = t_(0.7)
def bell(m, tt):
    f = hz(m)
    return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 6)
coin = bell(95, tt)
coin2 = np.zeros_like(coin)
put(coin2, bell(100, t_(0.6)), 0.08)
save("se_coin", coin * 0.7 + coin2)

# カチ：メーター
tt = t_(0.05)
save("se_tick", (hp(rng.standard_normal(len(tt)), 3000) * 0.5 + np.sin(2 * np.pi * 1800 * tt)) * np.exp(-tt * 120))

# アウトロ：上がっていくチャイム
outro = np.zeros(int(SR * 1.8))
for k, m in enumerate([72, 76, 79, 84]):
    put(outro, bell(m, t_(1.4)), k * 0.11)
save("se_outro", outro)

print("wrote", sorted(os.listdir(OUT)))
