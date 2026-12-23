import os
import wave
import numpy as np

OUT_DIR = "/workspace/assets/audio"
os.makedirs(OUT_DIR, exist_ok=True)
SR = 44100


def save_wav(filename, samples):
    samples = np.clip(samples, -1.0, 1.0)
    pcm = (samples * 32767.0).astype(np.int16)
    path = os.path.join(OUT_DIR, filename)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Wrote {filename} ({len(samples)/SR:.2f}s)")


def env_ad(n, attack_s=0.008, release_pow=2.0):
    t = np.linspace(0, 1, n, endpoint=False)
    atk = max(1, int(attack_s * SR))
    e = np.ones(n)
    if atk < n:
        e[:atk] = np.linspace(0, 1, atk)
        e[atk:] = (1.0 - np.linspace(0, 1, n - atk)) ** release_pow
    return e


def gen_move_ok():
    dur = 0.18
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Soft hydraulic servo chirp + pleasant harmonic blip
    f_sweep = np.linspace(320, 640, len(t))
    phase = 2 * np.pi * np.cumsum(f_sweep) / SR
    body = 0.35 * np.sin(phase) + 0.18 * np.sin(2 * phase)
    chime = 0.25 * np.sin(2 * np.pi * 880 * t) * np.exp(-t * 18)
    sig = (body * env_ad(len(t), 0.006, 2.2) + chime) * 0.75
    save_wav("sfx_move_ok.wav", sig)


def gen_move_bad():
    dur = 0.34
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Low resonant warning buzz + electric shield drain crackle
    f_drop = np.linspace(240, 115, len(t))
    phase = 2 * np.pi * np.cumsum(f_drop) / SR
    saw = 0.4 * (2 * (phase / (2 * np.pi) % 1.0) - 1)
    sub = 0.45 * np.sin(phase * 0.5)
    rng = np.random.default_rng(42)
    crackle = 0.18 * rng.uniform(-1, 1, len(t)) * np.exp(-t * 10)
    sig = (saw + sub + crackle) * env_ad(len(t), 0.008, 1.8) * 0.75
    save_wav("sfx_move_bad.wav", sig)


def gen_crystal():
    dur = 0.52
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Sparkling ascending triad arpeggio (C6 - E6 - G6 - C7)
    notes = [(0.0, 1046.5), (0.06, 1318.5), (0.12, 1568.0), (0.19, 2093.0)]
    sig = np.zeros_like(t)
    for start, freq in notes:
        mask = t >= start
        dt = t[mask] - start
        tone = (
            0.5 * np.sin(2 * np.pi * freq * dt)
            + 0.25 * np.sin(2 * np.pi * freq * 2.0 * dt)
            + 0.12 * np.sin(2 * np.pi * freq * 3.0 * dt)
        )
        sig[mask] += tone * np.exp(-dt * 9.0) * np.minimum(1.0, dt / 0.006)
    save_wav("sfx_crystal.wav", sig * 0.55)


def gen_shield_burst():
    dur = 0.65
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Deep resonant dome power-up sweep + harmonic shimmer
    f1 = 140 + 420 * (1 - np.exp(-t * 7.5))
    p1 = 2 * np.pi * np.cumsum(f1) / SR
    hum = 0.45 * np.sin(p1) + 0.25 * np.sin(2 * p1) + 0.15 * np.sin(3 * p1)
    shimmer = 0.22 * np.sin(2 * np.pi * 1174.6 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t))
    sig = (hum + shimmer) * env_ad(len(t), 0.02, 1.6) * 0.78
    save_wav("sfx_shield_burst.wav", sig)


def gen_isotope_crack():
    dur = 0.22
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Geiger click + crystalline fracture ping
    rng = np.random.default_rng(7)
    noise = rng.uniform(-1, 1, len(t))
    burst1 = noise * np.exp(-((t - 0.015) ** 2) / 0.00004)
    burst2 = noise * np.exp(-((t - 0.085) ** 2) / 0.00006)
    ping = 0.38 * np.sin(2 * np.pi * 1680 * t) * np.exp(-t * 20)
    sig = (0.65 * burst1 + 0.55 * burst2 + ping) * 0.75
    save_wav("sfx_isotope_crack.wav", sig)


def gen_isotope_collapse():
    dur = 0.55
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Low stone drop rumble + descending crunch
    rng = np.random.default_rng(99)
    raw = rng.uniform(-1, 1, len(t))
    # Simple low-pass via cumulative moving average
    kernel = np.ones(18) / 18.0
    rumble = np.convolve(raw, kernel, mode="same") * 1.6
    sub = 0.55 * np.sin(2 * np.pi * np.cumsum(np.linspace(110, 42, len(t))) / SR)
    sig = (rumble + sub) * env_ad(len(t), 0.01, 1.5) * 0.8
    save_wav("sfx_isotope_collapse.wav", sig)


def gen_upgrade():
    dur = 0.58
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Telemetry scanner lock-on: dual harmonic rise
    freqs = [(0.0, 523.25), (0.09, 659.25), (0.18, 783.99), (0.27, 1046.5), (0.36, 1318.5)]
    sig = np.zeros_like(t)
    for start, f in freqs:
        m = t >= start
        dt = t[m] - start
        sig[m] += (0.45 * np.sin(2 * np.pi * f * dt) + 0.2 * np.sin(2 * np.pi * f * 1.5 * dt)) * np.exp(-dt * 8.5)
    save_wav("sfx_upgrade.wav", sig * 0.65)


def gen_sector_clear():
    dur = 0.95
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Bright major 9th sci-fi fanfare
    chord = [(0.0, 523.25), (0.08, 659.25), (0.16, 783.99), (0.24, 987.77), (0.32, 1174.66)]
    sig = np.zeros_like(t)
    for start, f in chord:
        m = t >= start
        dt = t[m] - start
        sig[m] += (0.38 * np.sin(2 * np.pi * f * dt) + 0.16 * np.sin(2 * np.pi * f * 2 * dt)) * np.exp(-dt * 3.8) * np.minimum(1.0, dt / 0.01)
    save_wav("sfx_sector_clear.wav", sig * 0.65)


def gen_game_over():
    dur = 0.85
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Power-down descending synth
    f = np.linspace(380, 75, len(t))
    phase = 2 * np.pi * np.cumsum(f) / SR
    sig = (0.5 * np.sin(phase) + 0.25 * np.sin(phase * 1.5)) * env_ad(len(t), 0.015, 1.4) * 0.72
    save_wav("sfx_game_over.wav", sig)


def gen_ui_click():
    dur = 0.07
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (0.45 * np.sin(2 * np.pi * 1240 * t) + 0.25 * np.sin(2 * np.pi * 1860 * t)) * np.exp(-t * 55)
    save_wav("sfx_ui_click.wav", sig)


if __name__ == "__main__":
    gen_move_ok()
    gen_move_bad()
    gen_crystal()
    gen_shield_burst()
    gen_isotope_crack()
    gen_isotope_collapse()
    gen_upgrade()
    gen_sector_clear()
    gen_game_over()
    gen_ui_click()
