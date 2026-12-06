"""SkyPort LIVE audio builder.

Builds every clip in dist/audio/ :
  * spoken lines (Microsoft neural voices via edge-tts, cached in tools/tts-cache/)
  * PA processing (chime + ceiling-speaker band + large-hall reverb)
  * original procedural lounge music loop, terminal ambience loop and sound effects

Run:  python tools/build-audio.py            (needs: pip install edge-tts numpy scipy soundfile, ffmpeg on PATH)
Only the fixed announcement texts below are sent to the TTS service; no viewer data.
"""
import asyncio, json, os, subprocess, sys, hashlib, socket
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent

# Some networks reset IPv6 connections to the TTS endpoint: resolve IPv4 only.
_getaddrinfo = socket.getaddrinfo
def _ipv4_only(host, *a, **k):
    res = _getaddrinfo(host, *a, **k)
    v4 = [r for r in res if r[0] == socket.AF_INET]
    return v4 or res
socket.getaddrinfo = _ipv4_only
OUT = ROOT / 'dist' / 'audio'
CACHE = ROOT / 'tools' / 'tts-cache'
SR = 44100
RNG = np.random.default_rng(876)

ATTENDANT = ('en-US-AvaNeural', '+6%', '+4Hz')
PA = ('en-GB-SoniaNeural', '-4%', '+0Hz')
CONTROL = ('en-US-AndrewNeural', '+0%', '-2Hz')
# Vietnam route (Vietnamese audience): attendant + PA + captain
ATTENDANT_VI = ('vi-VN-HoaiMyNeural', '+8%', '+6Hz')
PA_VI = ('vi-VN-HoaiMyNeural', '-6%', '+0Hz')
CAPTAIN_VI = ('vi-VN-NamMinhNeural', '+0%', '-2Hz')

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = {2: 'twenty', 3: 'thirty', 4: 'forty', 5: 'fifty', 6: 'sixty', 7: 'seventy', 8: 'eighty', 9: 'ninety'}

def number_words(n):
    if n < 20:
        return ONES[n]
    return TENS[n // 10] + ('' if n % 10 == 0 else '-' + ONES[n % 10])

def load_destinations():
    """Single source of truth: dist/destinations.mjs (read through node)."""
    uri = (ROOT / 'dist' / 'destinations.mjs').as_uri()
    js = f"import('{uri}').then(m=>console.log(JSON.stringify(m.destinations)))"
    out = subprocess.run(['node', '-e', js], capture_output=True, check=True, text=True, encoding='utf-8').stdout
    dests = []
    for d in json.loads(out):
        digits = d['flight'].replace('SP', '').strip()
        flight = ' '.join(ONES[int(ch)] for ch in digits)              # "SP 876" -> "eight seven six"
        gate = d['gate'][0] + ' ' + number_words(int(d['gate'][1:]))  # "E22"    -> "E twenty-two"
        dests.append((d['theme'], d['say'], flight, gate))
    return dests

ATTENDANT_LINES = {
    'passport': 'Passport, please!',
    'passport-2': 'Boarding pass, please!',
    'frequent': 'Frequent flyer!',
    'boarding': 'Boarding!',
    'boarding-2': 'Have a nice flight!',
    'boarding-3': 'Enjoy your trip!',
    'welcome': 'Welcome aboard!',
    'follow': 'Thanks for the follow!',
    'lounge': 'Enjoy the lounge!',
    'thanks': 'Thank you!',
    'premium': 'Your premium pass is ready!',
    'business': 'Welcome to business class!',
    'first': 'First class! Welcome aboard!',
    'surprise': 'Surprise! Eighty extra seats are now open!',
}

# Speech-bubble text in dist/i18n.mjs (STR.vi.speech) matches these lines.
ATTENDANT_LINES_VI = {
    'vi-passport': 'Cho xem hộ chiếu nhé!',
    'vi-passport-2': 'Vui lòng cho xem vé!',
    'vi-frequent': 'Khách quen đây rồi!',
    'vi-boarding': 'Mời lên máy bay!',
    'vi-boarding-2': 'Chúc chuyến bay vui vẻ!',
    'vi-boarding-3': 'Đi chơi vui nha!',
    'vi-welcome': 'Chào mừng bạn!',
    'vi-follow': 'Cảm ơn bạn đã follow!',
    'vi-lounge': 'Mời bạn ly cà phê!',
    'vi-thanks': 'Cảm ơn bạn nhiều!',
    'vi-premium': 'Vé phổ thông đặc biệt đã sẵn sàng!',
    'vi-business': 'Chào mừng hạng thương gia!',
    'vi-first': 'Hạng nhất! Xin mời quý khách!',
    'vi-surprise': 'Bất ngờ! Mở thêm tám mươi ghế!',
}

BABBLE_VI = [  # Vietnamese terminal chatter for the Vietnam route
    ('vi-VN-HoaiMyNeural', '+0%', '+0Hz', 'Anh ơi, mình ra cửa số mấy vậy?'),
    ('vi-VN-NamMinhNeural', '+0%', '+0Hz', 'Còn bốn mươi phút nữa mới lên máy bay, đi uống cà phê không?'),
    ('vi-VN-HoaiMyNeural', '-8%', '-6Hz', 'Con nhớ cầm theo áo khoác nha, ngoài đó lạnh lắm.'),
    ('vi-VN-NamMinhNeural', '+6%', '+4Hz', 'Alo, anh tới sân bay rồi, chút nữa anh gọi lại nha.'),
    ('vi-VN-HoaiMyNeural', '+8%', '+8Hz', 'Chị ơi cho em hỏi quầy làm thủ tục ở đâu ạ?'),
    ('vi-VN-NamMinhNeural', '-6%', '-8Hz', 'Đi Đà Nẵng mà quên mang kem chống nắng rồi.'),
    ('vi-VN-HoaiMyNeural', '+4%', '-2Hz', 'Ngồi gần cửa sổ đi, cho mấy đứa nhỏ ngắm máy bay.'),
    ('vi-VN-NamMinhNeural', '+2%', '+2Hz', 'Cho anh hai ly cà phê sữa đá nha em.'),
    ('vi-VN-HoaiMyNeural', '-4%', '+4Hz', 'Hành lý ký gửi nhiêu ký vậy em?'),
    ('vi-VN-NamMinhNeural', '+8%', '-4Hz', 'Xếp hàng nhanh ghê, chưa tới mười phút.'),
]

BABBLE = [  # distant crowd chatter, mixed far below the music
    ('en-US-GuyNeural', 'Did you remember the chargers? I think they are in the blue bag.'),
    ('en-US-JennyNeural', 'Our gate is just over there, past the coffee shop.'),
    ('en-GB-RyanNeural', 'Right, we have about forty minutes before boarding.'),
    ('en-AU-NatashaNeural', 'Can you grab me a bottle of water on the way?'),
    ('en-US-BrianNeural', 'Yeah, I just landed. I will call you from the hotel.'),
    ('en-GB-LibbyNeural', 'Excuse me, is this the queue for the shuttle?'),
    ('fr-FR-YvetteNeural', 'On a encore le temps de prendre un café, non?'),
    ('ja-JP-NanamiNeural', 'すみません、ゲートはどちらですか？'),
    ('vi-VN-HoaiMyNeural', 'Anh ơi, mình ra cổng số mấy vậy?'),
    ('ko-KR-SunHiNeural', '비행기 몇 시에 출발해요?'),
    ('es-ES-AlvaroNeural', 'Vamos, que ya están llamando para embarcar.'),
    ('en-US-EmmaNeural', 'I love the view of the launch pad from here.'),
    ('de-DE-TanjaNeural', 'Hast du die Bordkarte schon ausgedruckt?'),
    ('en-IN-NeerjaNeural', 'Let us sit near the window, the kids want to watch.'),
    ('en-US-AndrewNeural', 'Two coffees please, one with oat milk.'),
    ('it-IT-ElsaNeural', 'Guarda, il razzo è già sulla rampa!'),
    ('zh-CN-XiaoxiaoNeural', '我们先去休息室坐一会儿吧。'),
    ('en-GB-ThomasNeural', 'Honestly the queue moved faster than I expected.'),
]

# ----------------------------------------------------------------------------- utilities

def t_axis(dur):
    return np.arange(int(dur * SR)) / SR

def env_adsr(n, a=0.005, d=0.1, s=0.0, r=0.05, hold=None):
    a_n, d_n, r_n = int(a * SR), int(d * SR), int(r * SR)
    e = np.zeros(n)
    a_n = min(a_n, n)
    e[:a_n] = np.linspace(0, 1, a_n, endpoint=False) if a_n else 0
    rest = n - a_n
    if rest > 0:
        k = np.arange(rest)
        e[a_n:] = s + (1 - s) * np.exp(-k / max(1, d_n))
    if r_n and n > r_n:
        e[-r_n:] *= np.linspace(1, 0, r_n)
    return e

def sos(kind, f, order=2):
    nyq = SR / 2
    if isinstance(f, (list, tuple)):
        f = [min(x / nyq, 0.99) for x in f]
    else:
        f = min(f / nyq, 0.99)
    return signal.butter(order, f, btype=kind, output='sos')

def filt(x, kind, f, order=2):
    return signal.sosfilt(sos(kind, f, order), x, axis=0)

def pink(n):
    w = RNG.standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    return signal.lfilter(b, a, w)

def brown(n):
    x = np.cumsum(RNG.standard_normal(n))
    x = filt(x, 'highpass', 20)
    return x / (np.abs(x).max() + 1e-9)

def reverb_ir(rt60=2.0, pre=0.02, bright=6000, dark=1500, length=None, early=8):
    length = length or rt60 * 1.2
    n = int(length * SR)
    t = np.arange(n) / SR
    decay = np.exp(-6.9 * t / rt60)
    ir = np.zeros((n, 2))
    for ch in range(2):
        nz = RNG.standard_normal(n)
        b = filt(nz, 'lowpass', bright)
        d = filt(nz, 'lowpass', dark)
        mix = np.clip(t / rt60, 0, 1)
        ir[:, ch] = (b * (1 - mix) + d * mix) * decay
    # early reflections
    for i in range(early):
        k = int((0.008 + RNG.random() * 0.05) * SR)
        ir[k, i % 2] += (0.6 - i * 0.05)
    p = int(pre * SR)
    ir = np.vstack([np.zeros((p, 2)), ir])
    return ir / np.sqrt((ir ** 2).sum() / 2)

def convolve(x, ir):
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    return np.stack([signal.fftconvolve(x[:, c], ir[:, c]) for c in range(2)], 1)

def add_reverb(x, ir, wet=0.25, dry=1.0):
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    w = convolve(x, ir)
    y = np.zeros((len(w), 2))
    y[:len(x)] += x * dry
    y += w * wet
    return y

def stereo(x, pan=0.0):
    if x.ndim == 2:
        return x
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l, x * r], 1) * np.sqrt(2)

def place(buf, x, at, gain=1.0, wrap=False):
    k = int(at * SR)
    if x.ndim == 1 and buf.ndim == 2:
        x = stereo(x)
    n = len(x)
    if wrap:
        idx = (np.arange(n) + k) % len(buf)
        np.add.at(buf, idx, x * gain)
    else:
        end = min(len(buf), k + n)
        if end > k:
            buf[k:end] += x[:end - k] * gain
    return buf

def rms(x):
    return np.sqrt(np.mean(x ** 2) + 1e-12)

def norm_peak(x, db=-1.0):
    return x * (10 ** (db / 20) / (np.abs(x).max() + 1e-9))

def norm_rms(x, db=-18.0, peak=-1.0):
    y = x * (10 ** (db / 20) / rms(x))
    p = np.abs(y).max()
    lim = 10 ** (peak / 20)
    if p > lim:  # soft limiter
        y = np.tanh(y / lim) * lim
    return y

def trim(x, thresh=0.003):
    a = np.abs(x if x.ndim == 1 else x.mean(1))
    idx = np.where(a > thresh)[0]
    if not len(idx):
        return x
    s, e = max(0, idx[0] - int(0.01 * SR)), min(len(x), idx[-1] + int(0.05 * SR))
    return x[s:e]

def fade(x, fi=0.005, fo=0.03):
    x = x.copy()
    a, b = int(fi * SR), int(fo * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None] if x.ndim == 2 else np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None] if x.ndim == 2 else np.linspace(1, 0, b)
    return x

def compress(x, thresh_db=-20, ratio=3.0, attack=0.005, release=0.08):
    mono = np.abs(x if x.ndim == 1 else x.mean(1))
    env = np.zeros_like(mono)
    ca, cr = np.exp(-1 / (attack * SR)), np.exp(-1 / (release * SR))
    level = 0.0
    for i, v in enumerate(mono):
        c = ca if v > level else cr
        level = c * level + (1 - c) * v
        env[i] = level
    db = 20 * np.log10(env + 1e-9)
    over = np.maximum(0, db - thresh_db)
    gain = 10 ** (-over * (1 - 1 / ratio) / 20)
    return x * (gain[:, None] if x.ndim == 2 else gain)

def write(name, x, meta, manifest):
    """Speech is stored as MP3 (small; 30 destinations x 3 PA clips). Effects and loops stay WAV (sample-exact)."""
    x = np.clip(np.asarray(x, dtype=np.float64), -1, 1)
    speech = meta.get('role') in ('attendant', 'pa')
    wav = OUT / f'{name}.wav'
    sf.write(wav, x.astype(np.float32), SR, subtype='PCM_16')
    file = f'{name}.wav'
    if speech:
        file = f'{name}.mp3'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(wav), '-codec:a', 'libmp3lame', '-b:a', '160k', str(OUT / file)], check=True)
        wav.unlink()
    manifest[name] = {**meta, 'file': file, 'duration': round(len(x) / SR, 6)}
    print(f'  {name:22s} {len(x)/SR:6.2f}s  {file}')

# ----------------------------------------------------------------------------- TTS

async def _tts(text, voice, rate, pitch, path):
    import edge_tts
    com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await com.save(str(path))

def tts(text, voice=ATTENDANT, tries=8):
    name, rate, pitch = voice
    key = hashlib.sha1(f'{name}|{rate}|{pitch}|{text}'.encode()).hexdigest()[:16]
    path = CACHE / f'{key}.mp3'
    if not path.exists() or path.stat().st_size < 500:
        import time
        tmp = path.with_suffix('.part')
        for attempt in range(tries):
            try:
                asyncio.run(_tts(text, name, rate, pitch, tmp))
                if tmp.exists() and tmp.stat().st_size > 500:
                    os.replace(tmp, path)
                    break
            except Exception as e:  # network hiccup
                print('    retry', name, type(e).__name__)
            time.sleep(1.5 * (attempt + 1))
        if tmp.exists():
            tmp.unlink()
        if not path.exists():
            raise RuntimeError(f'TTS failed: {name}: {text}')
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return trim(np.frombuffer(raw, dtype=np.float32).astype(np.float64))

# ----------------------------------------------------------------------------- instruments

def midi(n):
    return 440 * 2 ** ((n - 69) / 12)

def rhodes(f, dur, vel=0.7):
    t = t_axis(dur + 1.2)
    idx = 1.6 * vel * np.exp(-t * 3.0) + 0.15
    mod = np.sin(2 * np.pi * f * t) * idx
    tone = np.sin(2 * np.pi * f * t + mod)
    tine = np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t * 28) * 0.18 * vel
    e = np.exp(-t * (1.2 + f / 900))
    rel = np.clip((dur + 1.2 - t) / 0.25, 0, 1) * np.clip((dur + 0.05 - t) / 0.3 + 1, 0, 1)
    att = np.clip(t / 0.004, 0, 1)
    return (tone * 0.8 + tine) * e * att * rel * vel

def vibes(f, dur, vel=0.6):
    t = t_axis(dur + 1.5)
    tone = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 9)
    trem = 1 - 0.25 * (0.5 + 0.5 * np.sin(2 * np.pi * 5.2 * t))
    e = np.exp(-t * 1.6) * np.clip(t / 0.002, 0, 1)
    return tone * e * trem * vel

def bell(f, dur=1.6, vel=0.6):
    t = t_axis(dur)
    parts = [(1, 1, 1.2), (2.0, 0.35, 2.4), (3.01, 0.15, 3.5), (4.2, 0.08, 5), (0.5, 0.2, 1.0)]
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in parts)
    return y * np.clip(t / 0.003, 0, 1) * vel

def marimba(f, vel=0.6):
    t = t_axis(0.9)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 25)
    return y * np.clip(t / 0.002, 0, 1) * vel

def bass(f, dur, vel=0.8):
    t = t_axis(dur + 0.1)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4)
    e = np.clip(t / 0.012, 0, 1) * np.exp(-t * 1.4) * np.clip((dur + 0.1 - t) / 0.06, 0, 1)
    return filt(y * e * vel, 'lowpass', 900)

def kick(vel=0.8):
    t = t_axis(0.3)
    f = 48 + 60 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 11) * vel

def shaker(vel=0.3):
    n = int(0.07 * SR)
    t = np.arange(n) / SR
    return filt(RNG.standard_normal(n), 'bandpass', [5000, 11000]) * np.exp(-t * 60) * np.clip(t / 0.006, 0, 1) * vel

def rim(vel=0.4):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 1750 * t) * np.exp(-t * 80)
    nz = filt(RNG.standard_normal(n), 'bandpass', [1500, 4000]) * np.exp(-t * 120)
    return (tone * 0.6 + nz * 0.5) * vel

def pad(freqs, dur, vel=0.12):
    t = t_axis(dur)
    y = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.11):
            ph = 2 * np.pi * f * 2 ** (det / 12) * t
            y += signal.sawtooth(ph) * 0.5
    y = filt(y, 'lowpass', 1400)
    e = np.clip(t / 0.6, 0, 1) * np.clip((dur - t) / 0.6, 0, 1)
    return y * e * vel / len(freqs)

# ----------------------------------------------------------------------------- music

CHORDS = {  # midi voicings (rhodes, mid register) + bass root
    'Fmaj9': ([57, 60, 64, 67], 41), 'Dm9': ([57, 60, 64, 65], 38), 'Gm9': ([58, 62, 65, 69], 43),
    'C13': ([58, 62, 64, 69], 36), 'Am7': ([55, 60, 64, 67], 45), 'Bbmaj7': ([57, 62, 65, 69], 46),
    'C9sus': ([58, 62, 65, 67], 36), 'D7b9': ([57, 60, 63, 66], 38), 'Em7b5': ([55, 58, 62, 64], 40),
    'A7': ([55, 61, 64, 67], 45),
}
PROG = ['Fmaj9', 'Dm9', 'Gm9', 'C13', 'Fmaj9', 'Am7', 'Bbmaj7', 'C9sus',
        'Fmaj9', 'Dm9', 'Gm9', 'C13', 'Em7b5', 'A7', 'Dm9', 'Gm9', 'Bbmaj7', 'C13', 'Fmaj9', 'C9sus']

def build_music():
    bpm = 104
    beat = 60 / bpm
    bar = beat * 4
    L = bar * len(PROG)
    total = int((L + 4) * SR)
    keys = np.zeros((total, 2)); low = np.zeros((total, 2)); drums = np.zeros((total, 2)); lead = np.zeros((total, 2)); pads = np.zeros((total, 2)); arps = np.zeros((total, 2))
    comp = [0, 1.5, 3.0]          # bossa comping (in beats)
    comp_b = [0.5, 2.0, 3.5]
    scale = [77, 79, 81, 84, 86, 89, 91, 93]  # F pentatonic, upper register
    motif_rng = np.random.default_rng(42)
    for i, name in enumerate(PROG):
        notes, root = CHORDS[name]
        t0 = i * bar
        pattern = comp if i % 2 == 0 else comp_b
        for j, b in enumerate(pattern):
            dur = beat * (1.2 if j < 2 else 0.8)
            vel = 0.55 if j else 0.7
            for k, n in enumerate(notes):
                strum = k * 0.012
                place(keys, stereo(rhodes(midi(n), dur, vel * (0.9 if k else 1.0)), -0.25 + k * 0.15), t0 + b * beat + strum)
        # bass: root, fifth, approach
        place(low, bass(midi(root), beat * 1.4), t0)
        place(low, bass(midi(root + 7), beat * 0.9, 0.65), t0 + beat * 1.5)
        place(low, bass(midi(root), beat * 1.4, 0.7), t0 + beat * 2)
        place(low, bass(midi(root + 7 if i % 2 else root + 12), beat * 0.9, 0.6), t0 + beat * 3.5)
        # pad (soft spacey shimmer)
        place(pads, stereo(pad([midi(n + 12) for n in notes[1:]], bar + 0.6), 0.0), max(0, t0 - 0.3))
        # marimba ostinato on chord tones, two octaves up (adds the bright 1-2.5 kHz layer)
        for e8 in range(8):
            if e8 in (1, 5) or (i % 2 and e8 == 6):
                continue
            n = notes[(e8 * 3 + i) % len(notes)] + 24
            place(arps, stereo(marimba(midi(n), 0.35 if e8 % 2 else 0.5), 0.4 - (e8 % 3) * 0.3), t0 + e8 * beat / 2)
        # drums
        for s16 in range(16):
            acc = 0.45 if s16 % 4 == 2 else 0.25
            place(drums, stereo(shaker(acc), 0.35), t0 + s16 * beat / 4 + (0.012 if s16 % 2 else 0))
        for b in ([0, 1.5, 3] if i % 2 == 0 else [1, 2.5]):
            place(drums, stereo(rim(0.35), -0.3), t0 + b * beat)
        place(drums, stereo(kick(0.35)), t0)
        place(drums, stereo(kick(0.25)), t0 + 2 * beat)
        # vibes melody: phrase every 2 bars, rest on some bars
        if i % 2 == 0 or i % 4 == 3:
            chord_tones = sorted(set([n % 12 for n in notes]))
            cands = [n for n in scale if n % 12 in chord_tones] or scale
            for step, pos in enumerate([0.5, 1.0, 2.0, 3.0, 4.5, 6.0]):
                if motif_rng.random() < 0.2:
                    continue
                n = cands[(step + i) % len(cands)]
                place(lead, stereo(vibes(midi(n), beat * 1.5, 0.45), 0.3), t0 + pos * beat)
    keys = filt(keys, "highpass", 140) + filt(keys, "bandpass", [1200, 4000]) * 0.6
    low = filt(low, "highpass", 45)
    mix = keys * 0.5 + low * 0.62 + drums * 0.3 + lead * 0.5 + pads * 0.2 + arps * 0.32
    ir = reverb_ir(1.4, 0.015, 7000, 2500)
    wet = convolve(keys * 0.42 + lead * 0.3 + drums * 0.1 + pads * 0.4, ir)[:total] * 0.05
    mix = mix + wet
    n = int(L * SR)
    loop = mix[:n].copy()
    loop[:total - n] += mix[n:]  # fold tail into the start -> seamless loop
    loop = filt(loop, "highpass", 35)
    return norm_rms(loop, -19, -2)

# ----------------------------------------------------------------------------- ambience

def footsteps(n_steps, pace=0.52, vel=0.4):
    out = np.zeros(int((n_steps * pace + 0.3) * SR))
    for i in range(n_steps):
        k = int(0.04 * SR)
        t = np.arange(k) / SR
        click = filt(RNG.standard_normal(k), 'bandpass', [1800, 6000]) * np.exp(-t * 140)
        thud = np.sin(2 * np.pi * 140 * t) * np.exp(-t * 60) * 0.5
        place(out, click + thud, i * pace + RNG.random() * 0.03, vel * (0.8 + 0.4 * RNG.random()))
    return out

def suitcase(dur=4.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    roll = filt(RNG.standard_normal(n), 'bandpass', [80, 600]) * 0.25
    joints = np.zeros(n)
    for k in np.arange(0, dur, 0.33 + RNG.random() * 0.05):
        place(joints, np.sin(2 * np.pi * 220 * t[:800]) * np.exp(-t[:800] * 90), k, 0.6)
    e = np.sin(np.pi * t / dur) ** 1.5
    return (roll + joints) * e

def build_ambience(babble=None):
    L = 48.0
    n = int(L * SR)
    buf = np.zeros((n, 2))
    # room tone + ventilation
    tone = filt(pink(n), 'lowpass', 500) * 0.5 + filt(pink(n), 'bandpass', [800, 3000]) * 0.05
    buf += stereo(tone / np.abs(tone).max() * 0.12)
    hum = np.sin(2 * np.pi * 55 * t_axis(L)) * 0.006 + np.sin(2 * np.pi * 110 * t_axis(L)) * 0.003
    buf += stereo(hum)
    # babble: many voices at a distance
    hall = reverb_ir(2.6, 0.03, 3500, 900)
    talk = np.zeros((n, 2))
    clips = []
    for voice, rate, pitch, text in (babble or [(v, '+0%', '+0Hz', t) for v, t in BABBLE]):
        try:
            clips.append(tts(text, (voice, rate, pitch)))
        except Exception as e:
            print('    babble voice skipped', voice, e)
    pos = 0.0
    for rep in range(3):
        order = RNG.permutation(len(clips))
        for i in order:
            c = filt(clips[i], 'lowpass', 2600 + RNG.random() * 1500)
            c = filt(c, 'highpass', 180)
            place(talk, stereo(c, RNG.uniform(-0.9, 0.9)), (pos + RNG.uniform(-0.6, 0.6)) % L, RNG.uniform(0.25, 0.6), wrap=True)
            pos += len(clips[i]) / SR * 0.42
    wet = convolve(talk, hall)
    wet[:len(wet) - n] += wet[n:]          # wrap the reverb tail so the loop is seamless
    talk = talk * 0.5 + wet[:n] * 0.06
    talk = filt(talk, 'lowpass', 3200)
    buf += talk * (0.08 / rms(talk))
    # footsteps and rolling luggage passing by
    for k in range(9):
        steps = footsteps(int(RNG.integers(6, 14)), RNG.uniform(0.45, 0.6), 0.35)
        pan = RNG.uniform(-1, 1)
        s = add_reverb(steps, hall, 0.6)[:len(steps) + SR]
        place(buf, s * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.2, RNG.uniform(0, L), 0.05, wrap=True)
    for k in range(5):
        sc = suitcase(RNG.uniform(3, 5.5))
        d = len(sc)
        sweep = np.linspace(-0.9, 0.9, d) * (1 if k % 2 else -1)
        st = np.stack([sc * np.cos((sweep + 1) * np.pi / 4), sc * np.sin((sweep + 1) * np.pi / 4)], 1)
        place(buf, add_reverb(st, hall, 0.5)[:d + SR], RNG.uniform(0, L), 0.04, wrap=True)
    # distant cup/cutlery clinks from the cafe
    for k in range(14):
        c = bell(RNG.uniform(2400, 4200), 0.4, 0.3)
        place(buf, add_reverb(c, hall, 0.8)[:len(c) + SR // 2], RNG.uniform(0, L), 0.012, wrap=True)
    return norm_rms(buf, -27, -6)

# ----------------------------------------------------------------------------- effects

HALL = None

def ting(f, dur=2.4, vel=0.6):
    # bright terminal chime tone: near-pure sine with a soft metallic shimmer
    t = t_axis(dur)
    y = (np.sin(2 * np.pi * f * t) + 0.28 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3)
         + 0.08 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6))
    return y * np.exp(-t * 1.5) * np.clip(t / 0.003, 0, 1) * vel

def chime(notes=(79, 84, 88), gap=0.42):
    # classic airport 'ting - ting - tong' (G5 C6 E6), heard through the same hall as the PA voice
    y = np.zeros(int((gap * len(notes) + 2.6) * SR))
    for i, n in enumerate(notes):
        place(y, ting(midi(n), 2.6, 0.6), i * gap)
    y = add_reverb(y, HALL, 0.5)
    return norm_peak(trim(y, 0.0005), -2)

def seatbelt():
    y = np.zeros(int(2.4 * SR))
    for i, n in enumerate((88, 84)):
        t = t_axis(2.0)
        tone = (np.sin(2 * np.pi * midi(n) * t) + 0.2 * np.sin(4 * np.pi * midi(n) * t) * np.exp(-t * 6)) * np.exp(-t * 2.2) * np.clip(t / 0.004, 0, 1)
        place(y, tone, i * 0.55)
    y = add_reverb(y, reverb_ir(0.6, 0.005, 5000, 2000), 0.3)
    return norm_peak(trim(y, 0.0005), -4)

def scan_beep():
    y = np.zeros(int(0.5 * SR))
    for i in range(2):
        t = t_axis(0.085)
        b = signal.square(2 * np.pi * 2350 * t) * 0.4 + np.sin(2 * np.pi * 2350 * t) * 0.6
        place(y, fade(filt(b, 'lowpass', 5000), 0.003, 0.01), i * 0.13)
    return norm_peak(add_reverb(y, reverb_ir(0.4, 0.003, 6000, 3000), 0.15), -6)

def stamp():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 35)
    knock = np.sin(2 * np.pi * 420 * t) * np.exp(-t * 70) * 0.5
    slap = filt(RNG.standard_normal(n), 'bandpass', [900, 4000]) * np.exp(-t * 90) * 0.6
    y = thump + knock + slap
    return norm_peak(add_reverb(y, reverb_ir(0.35, 0.003, 4000, 1500), 0.2), -2)

def printer():
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    buzz = filt(RNG.standard_normal(n), 'bandpass', [1500, 5500]) * (0.55 + 0.45 * signal.square(2 * np.pi * 38 * t))
    whir = np.sin(2 * np.pi * 620 * t + 3 * np.sin(2 * np.pi * 38 * t)) * 0.15
    e = np.clip(t / 0.02, 0, 1) * np.clip((0.55 - t) / 0.03, 0, 1)
    tear = filt(RNG.standard_normal(n), 'highpass', 2500) * np.exp(-np.maximum(0, t - 0.58) * 40) * (t > 0.58) * 0.8
    return norm_peak(stereo((buzz + whir) * e * 0.6 + tear), -6)

def gift_fx():
    y = np.zeros((int(1.6 * SR), 2))
    for i, n in enumerate((84, 88, 91, 96, 100)):
        place(y, stereo(bell(midi(n), 1.0, 0.5), -0.6 + i * 0.3), i * 0.07)
    for k in range(18):
        place(y, stereo(bell(RNG.uniform(3000, 7000), 0.4, 0.15), RNG.uniform(-1, 1)), 0.2 + RNG.random() * 0.8)
    whoosh = filt(RNG.standard_normal(int(0.6 * SR)), 'bandpass', [1500, 7000]) * np.sin(np.linspace(0, np.pi, int(0.6 * SR))) * 0.12
    place(y, stereo(whoosh), 0)
    y = add_reverb(y, reverb_ir(1.2, 0.01, 8000, 3000), 0.3)
    return norm_peak(trim(y, 0.0005), -4)

def arrive_jingle():
    y = np.zeros((int(3.0 * SR), 2))
    for i, n in enumerate((65, 69, 72, 77)):
        place(y, stereo(marimba(midi(n), 0.6), -0.3 + i * 0.2), i * 0.13)
    for n in (65, 69, 72, 76, 81):
        place(y, stereo(rhodes(midi(n), 1.4, 0.5)), 0.6)
    place(y, stereo(bass(midi(41), 1.4)), 0.6)
    y = add_reverb(y, reverb_ir(1.5, 0.01, 7000, 2500), 0.35)
    return norm_peak(trim(y, 0.0005), -3)

def pop():
    t = t_axis(0.25)
    f = 500 + 900 * (1 - np.exp(-t * 30))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18)
    return norm_peak(stereo(y), -9)

def launch():
    """9 s: vents (0-4.4) -> clamp release (4.5) -> ignition & roar (4.7+) -> fading as the ship climbs."""
    L = 9.0
    n = int(L * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    hiss = filt(RNG.standard_normal(n), 'bandpass', [2000, 8000])
    hiss_env = np.clip(t / 2, 0, 1) * 0.15 * (t < 4.6) + np.exp(-np.maximum(0, t - 4.6) * 3) * 0.15 * (t >= 4.6)
    out += stereo(hiss * hiss_env)
    # clamp release clank
    k = int(4.45 * SR)
    clank = np.zeros(n)
    m = int(0.5 * SR)
    tt = np.arange(m) / SR
    clank[k:k + m] = (np.sin(2 * np.pi * 180 * tt) + np.sin(2 * np.pi * 437 * tt) * 0.6) * np.exp(-tt * 9) * 0.5
    out += stereo(clank)
    # roar
    rb = brown(n) * 1.0
    crackle = np.zeros(n)
    idx = RNG.integers(int(4.7 * SR), n, 2600)
    crackle[idx] = RNG.uniform(-1, 1, len(idx))
    crackle = filt(crackle, 'bandpass', [400, 3500]) * 6
    roar_env = np.clip((t - 4.65) / 0.35, 0, 1) * np.clip(1.25 - (t - 6.0) / 6.0, 0, 1)
    l = filt(rb + crackle, 'lowpass', 2200) * roar_env
    r = filt(np.roll(rb, 3000) + np.roll(crackle, 1700), 'lowpass', 2200) * roar_env
    sub = np.sin(2 * np.pi * 38 * t) * roar_env * 0.25
    out += np.stack([l + sub, r + sub], 1)
    out[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None]
    return norm_rms(out, -14, -1)

def jet():
    """9 s airliner takeoff seen from outside: spool-up (0-0.8), roll with runway joints (0.8-4.6),
    rotation (4.6), climb-out roar fading as the plane leaves (to 9 s). Matches scenes.mjs ROTATE=4.6."""
    L = 9.0
    n = int(L * SR)
    t = np.arange(n) / SR
    # turbine whine: rising tone + an octave, slightly detuned between ears
    f = 1400 + 2600 * np.clip(t / 4.6, 0, 1) ** 0.7
    ph = 2 * np.pi * np.cumsum(f) / SR
    whine_env = (0.25 + 0.75 * np.clip(t / 2.5, 0, 1)) * np.clip(1 - (t - 5.0) / 4.0, 0, 1)
    wl = (np.sin(ph) + 0.4 * np.sin(2 * ph)) * whine_env * 0.05
    wr = (np.sin(ph * 1.003) + 0.4 * np.sin(2 * ph * 1.003)) * whine_env * 0.05
    # roar: broadband jet noise, opening up with thrust, then receding (darker and quieter)
    roar_env = np.clip((t - 0.3) / 3.2, 0.08, 1) * np.clip(1.25 - (t - 5.2) / 3.6, 0, 1)
    low = filt(brown(n), 'lowpass', 700) * 0.9
    mid = filt(pink(n), 'bandpass', [500, 3500])
    mid = mid / (np.abs(mid).max() + 1e-9)
    bright = np.clip((t - 1.0) / 3.0, 0, 1) * np.clip(1 - (t - 4.8) / 2.0, 0.15, 1)
    roar = low * roar_env + mid * roar_env * bright * 0.5
    roar_r = np.roll(low, 2200) * roar_env + np.roll(mid, 1300) * roar_env * bright * 0.5
    # wheels: low rumble and runway expansion joints getting faster, stops at rotation
    rumble_env = np.clip((t - 0.8) / 0.6, 0, 1) * (t < 4.6)
    rumble = filt(RNG.standard_normal(n), 'lowpass', 140) * rumble_env * 0.5
    joints = np.zeros(n)
    tj = 1.0
    while tj < 4.55:
        k = int(tj * SR)
        m = int(0.06 * SR)
        joints[k:k + m] += np.sin(2 * np.pi * 70 * np.arange(m) / SR) * np.exp(-np.arange(m) / SR * 60)
        speed = 0.2 + (tj - 0.8) * 0.9
        tj += 0.55 / speed
    joints = joints * 0.5
    out = np.stack([roar + wl + rumble + joints, roar_r + wr + rumble + joints], 1)
    out[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))[:, None]
    return norm_rms(out, -15, -1)

def gate_words(g):
    return f'số {g}'

def lower_first(text):
    keep = ('Đại ', 'Tràng ')
    return text if text.startswith(keep) else text[0].lower() + text[1:]

def load_vietnam(export='vietnamDestinations'):
    """Destinations of a Vietnamese-stage route: vietnamDestinations (20 VN cities) or worldDestinations (30 world cities)."""
    uri = (ROOT / 'dist' / 'destinations.mjs').as_uri()
    js = f"import('{uri}').then(m=>console.log(JSON.stringify(m.{export})))"
    out = subprocess.run(['node', '-e', js], capture_output=True, check=True, text=True, encoding='utf-8').stdout
    digits = 'không một hai ba bốn năm sáu bảy tám chín'.split()
    return [(d['theme'], d['say'], ' '.join(digits[int(ch)] for ch in d['flight'].replace('SP', '').strip()), d['gate'], d['highlight'])
            for d in json.loads(out)]

def build_vietnam(manifest):
    """Vietnam route: every spoken clip in Vietnamese (prefix vi-), the jet takeoff and a Vietnamese terminal bed."""
    src_att = f'{ATTENDANT_VI[0]} neural voice (edge-tts), processed locally'
    src_pa = f'{PA_VI[0]} neural voice (edge-tts), PA chime + ceiling speaker + hall reverb'
    print('Vietnam route: attendant lines')
    for key, text in ATTENDANT_LINES_VI.items():
        write(key, attendant_chain(tts(text, ATTENDANT_VI)), {'text': text, 'role': 'attendant', 'source': src_att}, manifest)
    print('Vietnam route: PA announcements')
    for theme, say, flight, gate, highlight in load_vietnam():
        dep = f'Xin quý khách chú ý. Chuyến bay SkyPort {flight} đi {say} đang mời hành khách lên máy bay tại cửa {gate_words(gate)}. Quý khách vui lòng chuẩn bị sẵn thẻ lên máy bay.'
        last = f'Chuyến bay SkyPort {flight} đi {say} sắp đóng cửa. Hành khách chưa lên máy bay vui lòng đến ngay cửa {gate_words(gate)}.'
        arr = f'Chào mừng quý khách đến với {say}!'   # must end inside the 6.5 s arrival phase (a new round cancels speech)
        write(f'vi-departure-{theme}', pa_chain(tts(dep, PA_VI)), {'text': dep, 'role': 'pa', 'source': src_pa}, manifest)
        write(f'vi-lastcall-{theme}', pa_chain(tts(last, PA_VI)), {'text': last, 'role': 'pa', 'source': src_pa}, manifest)
        write(f'vi-arrival-{theme}', pa_chain(tts(arr, PA_VI)), {'text': arr, 'role': 'pa', 'source': src_pa}, manifest)
    closed = 'Hết giờ lên máy bay. Cửa máy bay đang đóng.'
    write('vi-final', pa_chain(tts(closed, PA_VI)), {'text': closed, 'role': 'pa', 'source': src_pa}, manifest)
    cab = 'Máy bay chuẩn bị cất cánh. Xin quý khách thắt dây an toàn.'
    cabin_voice = pa_chain(tts(cab, PA_VI), with_chime=False)
    sb = seatbelt()
    cabin = np.zeros((int(0.9 * SR) + len(cabin_voice), 2))
    cabin[:len(sb)] += sb * 0.7
    cabin[int(0.9 * SR):] += cabin_voice
    write('vi-cabin', norm_rms(cabin, -17, -1), {'text': cab, 'role': 'pa', 'source': src_pa}, manifest)
    capt = 'Tổ tiếp viên, chuẩn bị cất cánh.'
    tk = np.zeros((int(3.2 * SR), 2))
    place(tk, radio_chain(tts(capt, CAPTAIN_VI)), 0.2)
    write('vi-takeoff', norm_rms(trim(tk, 0.001), -15, -1), {'text': capt, 'role': 'pa', 'source': f'{CAPTAIN_VI[0]} neural voice, radio processed'}, manifest)
    write('jet', jet(), {'role': 'effect', 'source': 'Original procedural sound design (airliner takeoff)'}, manifest)
    write('vi-ambience', build_ambience(BABBLE_VI), {'role': 'bed', 'source': 'Procedural terminal ambience: distant Vietnamese chatter, footsteps, luggage, HVAC'}, manifest)

# ----------------------------------------------------------------------------- world route: bilingual airport PA
# Only the airport's own calls (boarding, last call, gate closed, welcome on arrival) are bilingual:
# English first, then the destination's local language. Crew, captain and cabin speak English.
# Templates: {city} local name, {f} flight digits, {g} gate. Kept short: arrival must end inside the
# 6.5 s phase and gate-closed inside the 8.5 s final call (same budget as the recorded clips).
LOCAL = {
    'fr': ('fr-FR-YvetteNeural', 'Le vol SkyPort {f} à destination de {city} est prêt à l\'embarquement, porte {g}.',
           'Dernier appel pour le vol SkyPort {f} à destination de {city}, porte {g}.',
           'Bienvenue à {city} !', 'L\'embarquement est terminé.'),
    'es': ('es-ES-ElviraNeural', 'El vuelo SkyPort {f} con destino a {city} embarca por la puerta {g}.',
           'Última llamada para el vuelo SkyPort {f} con destino a {city}, puerta {g}.',
           '¡Bienvenidos a {city}!', 'El embarque ha finalizado.'),
    'it': ('it-IT-ElsaNeural', 'Il volo SkyPort {f} per {city} è in imbarco al gate {g}.',
           'Ultima chiamata per il volo SkyPort {f} per {city}, gate {g}.',
           'Benvenuti a {city}!', 'L\'imbarco è chiuso.'),
    'ja': ('ja-JP-NanamiNeural', 'スカイポート{f}便、{city}行きは、ただいま{g}番ゲートにてご搭乗を開始しております。',
           'スカイポート{f}便、{city}行き、最終案内です。{g}番ゲートへどうぞ。',
           '{city}へようこそ。', '搭乗を締め切りました。'),
    'nl': ('nl-NL-FennaNeural', 'SkyPort-vlucht {f} naar {city} is gereed voor het instappen bij gate {g}.',
           'Laatste oproep voor SkyPort-vlucht {f} naar {city}, gate {g}.',
           'Welkom in {city}!', 'Het instappen is gesloten.'),
    'zh': ('zh-CN-XiaoxiaoNeural', '前往{city}的SkyPort {f}航班，现在开始在{g}号登机口登机。',
           '前往{city}的SkyPort {f}航班，最后登机广播，请尽快前往{g}号登机口。',
           '欢迎来到{city}！', '登机已经结束。'),
    'ko': ('ko-KR-SunHiNeural', '{city}행 스카이포트 {f}편, 지금 {g}번 게이트에서 탑승을 시작합니다.',
           '{city}행 스카이포트 {f}편 마지막 탑승 안내입니다. {g}번 게이트로 와 주십시오.',
           '{city}에 오신 것을 환영합니다.', '탑승이 마감되었습니다.'),
    'ar': ('ar-AE-FatimaNeural', 'رحلة سكاي بورت رقم {f} المتجهة إلى {city} جاهزة للصعود من البوابة {g}.',
           'النداء الأخير لرحلة سكاي بورت {f} إلى {city}، البوابة {g}.',
           'مرحباً بكم في {city}!', 'تم إغلاق الصعود.'),
    'tr': ('tr-TR-EmelNeural', 'İstanbul\'a giden SkyPort {f} sefer sayılı uçuşun yolcuları {g} numaralı kapıdan uçağa alınıyor.',
           'İstanbul\'a giden SkyPort {f} uçuşu için son çağrı, kapı {g}.',
           'İstanbul\'a hoş geldiniz!', 'Uçağa biniş tamamlandı.'),
    'zh-tw': ('zh-TW-HsiaoChenNeural', '搭乘SkyPort {f}班機前往{city}的旅客，請至{g}號登機門登機。',
              'SkyPort {f}班機前往{city}，最後登機廣播，請盡速前往{g}號登機門。',
              '歡迎來到{city}！', '登機已經結束。'),
    'de': ('de-DE-TanjaNeural', 'SkyPort-Flug {f} nach {city} ist jetzt zum Einsteigen bereit, Gate {g}.',
           'Letzter Aufruf für SkyPort-Flug {f} nach {city}, Gate {g}.',
           'Willkommen in {city}!', 'Boarding beendet.'),
    'yue': ('zh-HK-HiuGaaiNeural', '前往{city}嘅SkyPort {f}班機，而家喺{g}號閘口登機。',
            '{city}SkyPort {f}班機最後召集，請到{g}號閘口。',
            '歡迎嚟到{city}！', '登機已經結束。'),
    'th': ('th-TH-NiwatNeural',   # PremwadeeNeural refuses some of these lines (ConnectionClosedBeforeAudio)
            'เที่ยวบินสกายพอร์ต {f} ไป{city} ขณะนี้เปิดให้ขึ้นเครื่องที่ประตู {g}',
           'ประกาศเรียกครั้งสุดท้าย เที่ยวบินสกายพอร์ต {f} ไป{city} ประตู {g}',
           'ยินดีต้อนรับสู่{city}', 'ปิดการขึ้นเครื่องแล้ว'),
    'ms': ('ms-MY-YasminNeural', 'Penerbangan SkyPort {f} ke {city} kini sedia untuk menaiki pesawat di pintu {g}.',
           'Panggilan terakhir untuk penerbangan SkyPort {f} ke {city}, pintu {g}.',
           'Selamat datang!', 'Pintu pesawat ditutup.'),
    'el': ('el-GR-AthinaNeural', 'Η πτήση SkyPort {f} προς Αθήνα επιβιβάζεται από την έξοδο {g}.',
           'Τελευταία κλήση για την πτήση SkyPort {f} προς Αθήνα, έξοδος {g}.',
           'Καλώς ήρθατε στην Αθήνα!', 'Η επιβίβαση ολοκληρώθηκε.'),
    'vi': ('vi-VN-HoaiMyNeural', 'Chuyến bay SkyPort {f} đi {city} đang mời hành khách lên máy bay tại cửa số {g}.',
           'Chuyến bay SkyPort {f} đi {city} sắp đóng cửa, mời quý khách đến ngay cửa số {g}.',
           'Chào mừng đến {city}!', 'Hết giờ lên máy bay.'),
    'pt': ('pt-PT-RaquelNeural', 'O voo SkyPort {f} com destino a {city} está em embarque na porta {g}.',
           'Última chamada para o voo SkyPort {f} com destino a {city}, porta {g}.',
           'Bem-vindos a {city}!', 'O embarque está encerrado.'),
}
# Backup voice per language (same language, other speaker), used when the main voice refuses a line.
LOCAL_BACKUP = {'fr': 'fr-FR-YvesNeural', 'es': 'es-ES-XimenaNeural', 'it': 'it-IT-IsabellaNeural', 'ja': 'ja-JP-KeitaNeural',
                'nl': 'nl-NL-ColetteNeural', 'zh': 'zh-CN-XiaoyiNeural', 'ko': 'ko-KR-InJoonNeural', 'ar': 'ar-AE-HamdanNeural',
                'tr': 'tr-TR-AhmetNeural', 'zh-tw': 'zh-TW-HsiaoYuNeural', 'de': 'de-DE-ChristophNeural', 'yue': 'zh-HK-HiuMaanNeural',
                'th': 'th-TH-PremwadeeNeural', 'ms': 'ms-MY-OsmanNeural', 'el': 'el-GR-NestorasNeural', 'pt': 'pt-PT-DuarteNeural',
                'vi': 'vi-VN-NamMinhNeural'}
# theme -> (language, city name in that language). English-speaking cities: English only, in a local accent.
WORLD_LOCAL = {
    'paris': ('fr', 'Paris'), 'madrid': ('es', 'Madrid'), 'tokyo': ('ja', '東京'), 'rome': ('it', 'Roma'),
    'milan': ('it', 'Milano'), 'newyork': ('en-US', None), 'amsterdam': ('nl', 'Amsterdam'), 'barcelona': ('es', 'Barcelona'),
    'singapore': ('zh', '新加坡'), 'seoul': ('ko', '서울'), 'osaka': ('ja', '大阪'), 'dubai': ('ar', 'دبي'),
    'losangeles': ('en-US', None), 'istanbul': ('tr', 'İstanbul'), 'taipei': ('zh-tw', '台北'), 'berlin': ('de', 'Berlin'),
    'hongkong': ('yue', '香港'), 'london': ('en-GB', None), 'kyoto': ('ja', '京都'), 'bangkok': ('th', 'กรุงเทพฯ'),
    'orlando': ('en-US', None), 'munich': ('de', 'München'), 'florence': ('it', 'Firenze'), 'kualalumpur': ('ms', 'Kuala Lumpur'),
    'athens': ('el', 'Αθήνα'), 'lisbon': ('pt', 'Lisboa'), 'lasvegas': ('en-US', None), 'sydney': ('en-AU', None),
    'melbourne': ('en-AU', None), 'venice': ('it', 'Venezia'), 'danangw': ('vi', 'Đà Nẵng'),
}
EN_ACCENT = {'en-US': ('en-US-AvaNeural', '-4%', '+0Hz'), 'en-GB': PA, 'en-AU': ('en-AU-NatashaNeural', '-4%', '+0Hz')}
EN_DIGITS = 'oh one two three four five six seven eight nine'.split()
# World terminal: the international crowd of the space bed, minus its rocket/shuttle lines.
BABBLE_WORLD = [(v, '+0%', '+0Hz', {
    'Excuse me, is this the queue for the shuttle?': 'Excuse me, is this the queue for gate twenty?',
    'I love the view of the launch pad from here.': 'I love watching the planes take off from here.',
    'Guarda, il razzo è già sulla rampa!': 'Guarda, il nostro aereo è già al gate!',
}.get(t, t)) for v, t in BABBLE]

def bilingual(en, local, voice):
    """English then the local language, each levelled alone so both sit at the same loudness, one PA chain."""
    a, b = norm_rms(tts(en, PA), -20), norm_rms(tts(local, voice), -20)
    return pa_chain(np.concatenate([a, np.zeros(int(0.4 * SR)), b]))

def build_world(manifest):
    """World route (English stage): airline cabin/captain calls, terminal bed, and the airport's calls per city:
    w-<kind>-<city> bilingual (English, then the local language) and wen-<kind>-<city> English only.
    Crew lines reuse the English attendant recordings."""
    print('World route: airport calls (bilingual + English only)')
    uri = (ROOT / 'dist' / 'destinations.mjs').as_uri()
    js = f"import('{uri}').then(m=>console.log(JSON.stringify(m.worldDestinations)))"
    world = json.loads(subprocess.run(['node', '-e', js], capture_output=True, check=True, text=True, encoding='utf-8').stdout)
    assert {d['theme'] for d in world} == set(WORLD_LOCAL), 'WORLD_LOCAL must cover every world city'
    for d in world:
        theme, digits, gate = d['theme'], d['flight'].replace('SP', '').strip(), d['gate']
        city = d['name'].title()
        f_en, g_en = ' '.join(EN_DIGITS[int(c)] for c in digits), number_words(int(gate))
        en = (f'Attention please. SkyPort flight {f_en} to {city} is now boarding at gate {g_en}.',
              f'Last call for SkyPort flight {f_en} to {city}, gate {g_en}.',
              f'Welcome to {city}.', 'Boarding is closed.')
        lang, local_city = WORLD_LOCAL[theme]
        src_en = f'{PA[0]} neural voice (edge-tts), PA chime + ceiling speaker + hall reverb'
        for kind, e in zip(('departure', 'lastcall', 'arrival', 'final'), en):
            write(f'wen-{kind}-{theme}', pa_chain(tts(e, PA)), {'text': e, 'role': 'pa', 'lang': ['en'], 'source': src_en}, manifest)
        if lang in EN_ACCENT:
            voice = EN_ACCENT[lang]
            for kind, e in zip(('departure', 'lastcall', 'arrival', 'final'), en):
                write(f'w-{kind}-{theme}', pa_chain(tts(e, voice)), {'text': e, 'role': 'pa', 'lang': [lang], 'source': f'{voice[0]} neural voice (edge-tts), PA chain'}, manifest)
            continue
        v, *tpl = LOCAL[lang]
        loc = [t.format(city=local_city, f=digits, g=gate) for t in tpl]
        # The voice service intermittently refuses some lines for some voices (ConnectionClosedBeforeAudio).
        # A city keeps one local voice: if the main voice refuses any of its lines, all four use the backup.
        voice = (v, '+0%', '+0Hz')
        try:
            for l in loc:
                tts(l, voice, tries=4)
        except RuntimeError:
            voice = (LOCAL_BACKUP[lang], '+0%', '+0Hz')
            print('    backup voice', voice[0], 'for', theme)
            v = voice[0]
        src = f'{PA[0]} + {v} neural voices (edge-tts), PA chime + ceiling speaker + hall reverb'
        for kind, e, l in zip(('departure', 'lastcall', 'arrival', 'final'), en, loc):
            write(f'w-{kind}-{theme}', bilingual(e, l, voice), {'text': f'{e} {l}', 'role': 'pa', 'lang': ['en', lang], 'source': src}, manifest)
    print('World route: cabin, captain, terminal bed')
    cab = 'Cabin crew, prepare for takeoff. Please fasten your seatbelts.'
    cabin_voice = pa_chain(tts(cab, PA), with_chime=False)
    sb = seatbelt()
    cabin = np.zeros((int(0.9 * SR) + len(cabin_voice), 2))
    cabin[:len(sb)] += sb * 0.7
    cabin[int(0.9 * SR):] += cabin_voice
    write('w-cabin', norm_rms(cabin, -17, -1), {'text': cab, 'role': 'pa', 'source': f'{PA[0]} neural voice, seat-belt chime'}, manifest)
    capt = 'Cabin crew, seats for takeoff.'
    tk = np.zeros((int(3.2 * SR), 2))
    place(tk, radio_chain(tts(capt, CONTROL)), 0.2)
    write('w-takeoff', norm_rms(trim(tk, 0.001), -15, -1), {'text': capt, 'role': 'pa', 'source': f'{CONTROL[0]} neural voice, radio processed'}, manifest)
    write('w-ambience', build_ambience(BABBLE_WORLD), {'role': 'bed', 'source': 'Procedural terminal ambience: distant international chatter, footsteps, luggage, HVAC'}, manifest)

# ----------------------------------------------------------------------------- voice chains

def attendant_chain(x):
    x = filt(x, 'highpass', 110)
    x = x + filt(x, 'bandpass', [2500, 5000]) * 0.25  # presence
    x = compress(x, -24, 2.5)
    y = add_reverb(x, reverb_ir(0.5, 0.004, 6000, 2500, early=4), 0.12)
    return norm_rms(fade(trim(y, 0.001)), -17, -1)

def pa_chain(x, with_chime=True):
    x = filt(x, 'highpass', 280, 3)
    x = filt(x, 'lowpass', 5200, 3)
    x = np.tanh(x * 2.2) / 1.2
    x = compress(x, -22, 3.0)
    # distributed ceiling speakers: the same voice arrives again from further speakers
    taps = np.zeros_like(x)
    for delay, gain in ((0.065, 0.32), (0.14, 0.22), (0.23, 0.14), (0.34, 0.08)):
        d = int(delay * SR)
        taps[d:] += filt(x, 'lowpass', 3500)[:-d] * gain
    y = add_reverb(x + taps, HALL, 0.55)
    y = trim(y, 0.0004)
    if with_chime:
        c = chime()
        lead = int(1.55 * SR)          # voice starts while the last chime note still rings
        out = np.zeros((max(len(c), lead + len(y)), 2))
        out[:len(c)] += norm_rms(c, -15)
        out[lead:lead + len(y)] += norm_rms(y, -17)
        y = out
    return norm_rms(fade(y, 0.002, 0.15), -17, -1)

def radio_chain(x):
    x = filt(x, 'bandpass', [420, 3300], 3)
    x = np.tanh(x * 3) * 0.7
    sq = filt(RNG.standard_normal(int(0.08 * SR)), 'highpass', 1500) * 0.12
    y = np.concatenate([sq, x, sq * 0.7])
    return norm_rms(stereo(y), -16, -1)

def countdown():
    words = ['Five', 'Four', 'Three', 'Two', 'One']
    out = np.zeros((int(7.0 * SR), 2))
    for i, w in enumerate(words):
        place(out, radio_chain(tts(w + '.', CONTROL)), 0.25 + i * 0.85)
    place(out, radio_chain(tts('Ignition. Liftoff!', CONTROL)), 0.25 + 5 * 0.85 - 0.05)
    return norm_rms(trim(out, 0.001), -15, -1)

# ----------------------------------------------------------------------------- main

def main():
    global HALL
    OUT.mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)
    HALL = reverb_ir(3.2, 0.035, 4500, 1200, length=4.0)
    manifest = {}
    src_att = f'{ATTENDANT[0]} neural voice (edge-tts), processed locally'
    src_pa = f'{PA[0]} neural voice (edge-tts), PA chime + ceiling speaker + hall reverb'
    print('Attendant lines')
    for key, text in ATTENDANT_LINES.items():
        write(key, attendant_chain(tts(text, ATTENDANT)), {'text': text, 'role': 'attendant', 'source': src_att}, manifest)
    print('PA announcements')
    for theme, place_name, flight, gate in load_destinations():
        dep = f'Attention please. Space flight S P {flight} to {place_name} is now boarding at gate {gate}. Please have your boarding pass ready.'
        last = f'Final call for space flight S P {flight} to {place_name}. Please proceed immediately to gate {gate}.'
        arr = f'Ladies and gentlemen, welcome to {place_name}.'
        write(f'departure-{theme}', pa_chain(tts(dep, PA)), {'text': dep, 'role': 'pa', 'source': src_pa}, manifest)
        write(f'lastcall-{theme}', pa_chain(tts(last, PA)), {'text': last, 'role': 'pa', 'source': src_pa}, manifest)
        write(f'arrival-{theme}', pa_chain(tts(arr, PA)), {'text': arr, 'role': 'pa', 'source': src_pa}, manifest)
    closed = 'Boarding is now complete. Doors are closing.'
    write('final', pa_chain(tts(closed, PA)), {'text': closed, 'role': 'pa', 'source': src_pa}, manifest)
    cab = 'Cabin crew, please be seated for launch. Fasten your seatbelts.'
    cabin_voice = pa_chain(tts(cab, PA), with_chime=False)
    sb = seatbelt()
    cabin = np.zeros((int(0.9 * SR) + len(cabin_voice), 2))
    cabin[:len(sb)] += sb * 0.7
    cabin[int(0.9 * SR):] += cabin_voice
    write('cabin', norm_rms(cabin, -17, -1), {'text': cab, 'role': 'pa', 'source': src_pa}, manifest)
    write('countdown', countdown(), {'text': 'Five, four, three, two, one. Ignition. Liftoff!', 'role': 'pa', 'source': f'{CONTROL[0]} neural voice, radio processed'}, manifest)
    print('Effects')
    orig = 'Original procedural sound design'
    write('chime', chime(), {'role': 'effect', 'source': orig}, manifest)
    write('seatbelt', sb, {'role': 'effect', 'source': orig}, manifest)
    write('scan', scan_beep(), {'role': 'effect', 'source': orig}, manifest)
    write('stamp', stamp(), {'role': 'effect', 'source': orig}, manifest)
    write('paper', printer(), {'role': 'effect', 'source': orig}, manifest)
    write('gift', gift_fx(), {'role': 'effect', 'source': orig}, manifest)
    write('arrive', arrive_jingle(), {'role': 'effect', 'source': orig}, manifest)
    write('pop', pop(), {'role': 'effect', 'source': orig}, manifest)
    write('launch', launch(), {'role': 'effect', 'source': orig}, manifest)
    print('Beds')
    write('music', build_music(), {'role': 'bed', 'source': 'Original procedural lounge bossa loop (104 BPM, F major)'}, manifest)
    write('ambience', build_ambience(), {'role': 'bed', 'source': 'Procedural terminal ambience: distant multilingual chatter, footsteps, luggage, HVAC'}, manifest)
    build_vietnam(manifest)   # last, so the space-route clips above keep their exact random sequence
    build_world(manifest)
    (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding='utf-8')
    keep = {m['file'] for m in manifest.values()} | {'manifest.json'}
    for f in OUT.iterdir():
        if f.name not in keep:
            f.unlink()
            print('  removed stale', f.name)
    print('done', len(manifest), 'clips')

if __name__ == '__main__':
    main()
