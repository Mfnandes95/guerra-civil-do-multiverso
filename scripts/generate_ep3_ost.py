#!/usr/bin/env python3
"""
Gerador da Trilha Sonora 16-bit SNES — Episódio 3: A Frota do Arquiteto (v2.7 — Renascimento)
Projeto: Guerra Civil do Multiverso

Sintetiza 8 faixas inéditas em estilo 16-bit SNES sci-fi/emocional (eco estéreo SPC700
+ suavização circular de fronteira sem clique) em `assets/audio/`:

  1. ep3_fronteira_frota.wav    — Estrada de Fronteira & Observatório da Nave-Mãe (96 BPM, Dó menor sci-fi)
  2. ep3_bombardeio_orbital.wav — Bombardeio Orbital 45s, Corrida QTE & Caças da Frota (158 BPM, 16 comp., Mi menor)
  3. ep3_porto_forja_lipe.wav   — Porto Dimensional, Chegada de Lipe & Forja Elemental (122 BPM, Ré menor -> Fá Maior)
  4. ep3_traicao_confissao.wav  — Virada de Mv, Confissão & Queima do Livro de Andrey (80 BPM, Fá# menor trágico)
  5. ep3_duelo_acerola_mv.wav   — Duelo 1v1: Acerola vs. Mv Traidor (152 BPM, 16 comp., Dó# menor visceral)
  6. ep3_renascimento_jason.wav — Renascimento Holográfico de Jason & Construtos (112 BPM, Lá Maior luminoso)
  7. ep3_ponte_canion.wav       — Apagamento de Acrelândia & Ponte Holográfica (144 BPM, 16 comp., Sol menor -> Si♭ Maior)
  8. ep3_canion_teias.wav       — Chegada ao Cânion das Teias / Nova Teia Neon (100 BPM, Mi menor / Sol Maior neon)
"""

import math
import os
import random
import struct
import wave
from array import array

SR = 22050
TWO_PI = 2.0 * math.pi

NOTE_MAP = {
    'Cb': -1, 'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
    'E': 4, 'E#': 5, 'Fb': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7,
    'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11, 'B#': 12,
}


def note_to_midi(name):
    if isinstance(name, int):
        return name
    if len(name) >= 3 and name[1] in ('#', 'b'):
        pitch, octave = name[:2], int(name[2:])
    else:
        pitch, octave = name[0], int(name[1:])
    return (octave + 1) * 12 + NOTE_MAP[pitch]


def midi_to_freq(midi):
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


_NOTE_CACHE = {}


def render_instrument_note(inst, midi, dur_samples, vel=1.0):
    vel_q = round(vel * 20) / 20.0
    key = (inst, midi, dur_samples, vel_q)
    cached = _NOTE_CACHE.get(key)
    if cached is not None:
        return cached

    freq = midi_to_freq(midi)
    n = dur_samples
    buf = array('d', [0.0]) * n
    w = TWO_PI * freq / SR
    inv_sr = 1.0 / SR

    if inst == 'holo_pad':
        # Pad cristalino holográfico (Renascimento de Jason / Cânion das Teias)
        atk = max(1, int(0.11 * SR))
        rel = max(1, int(0.12 * SR))
        w1, w2 = w * 0.9965, w * 1.0035
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            shimmer = 0.25 * math.sin(2.0 * w * i + 0.8 * math.sin(TWO_PI * 3.2 * t))
            s = 0.55 * (math.sin(w1 * i) + math.sin(w2 * i)) + shimmer + 0.16 * math.sin(3 * w * i)
            buf[i] = s * 0.24 * env * vel_q

    elif inst == 'crystal_arp':
        # Arpejo cristalino sci-fi / holograma
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.05 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 4.0)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 1.8 * math.exp(-t * 7.5) * math.sin(3.0 * w * i)
            s = math.sin(w * i + mod) + 0.30 * math.sin(2.0 * w * i) * math.exp(-t * 5.0)
            buf[i] = s * env * vel_q * 0.36

    elif inst == 'epiano':
        atk = max(1, int(0.008 * SR))
        rel = max(1, int(0.06 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 2.4)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 1.4 * math.exp(-t * 8.5) * math.sin(2.0 * w * i)
            s = math.sin(w * i + mod) + 0.22 * math.sin(3.0 * w * i) * math.exp(-t * 5.5)
            buf[i] = s * env * vel_q * 0.42

    elif inst == 'flute':
        atk = max(1, int(0.045 * SR))
        rel = max(1, int(0.06 * SR))
        vib_w = TWO_PI * 5.2 * inv_sr
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            vib = 1.0 + 0.0045 * min(1.0, t * 4.0) * math.sin(vib_w * i)
            phase += w * vib
            s = math.sin(phase) + 0.28 * math.sin(2.0 * phase) + 0.09 * math.sin(3.0 * phase)
            buf[i] = s * env * vel_q * 0.35

    elif inst == 'strings':
        atk = max(1, int(0.14 * SR))
        rel = max(1, int(0.12 * SR))
        w1, w2 = w * 0.9972, w * 1.0028
        for i in range(n):
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            s1 = (math.sin(w1 * i) + 0.50 * math.sin(2 * w1 * i) +
                  0.26 * math.sin(3 * w1 * i) + 0.13 * math.sin(4 * w1 * i))
            s2 = (math.sin(w2 * i) + 0.50 * math.sin(2 * w2 * i) +
                  0.26 * math.sin(3 * w2 * i) + 0.13 * math.sin(4 * w2 * i))
            buf[i] = (s1 + s2) * 0.16 * env * vel_q

    elif inst == 'organ':
        atk = max(1, int(0.025 * SR))
        rel = max(1, int(0.07 * SR))
        for i in range(n):
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.72 * math.sin(w * i) + 0.46 * math.sin(2 * w * i) +
                 0.28 * math.sin(3 * w * i) + 0.18 * math.sin(4 * w * i) +
                 0.10 * math.sin(6 * w * i))
            buf[i] = s * env * vel_q * 0.26

    elif inst == 'harpsichord':
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.04 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 4.4)
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.65 * math.sin(w * i) + 0.52 * math.sin(2 * w * i) +
                 0.38 * math.sin(3 * w * i) + 0.25 * math.sin(4 * w * i))
            buf[i] = s * env * vel_q * 0.28

    elif inst == 'harp':
        atk = max(1, int(0.005 * SR))
        rel = max(1, int(0.05 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 3.1)
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.85 * math.sin(w * i) +
                 0.35 * math.sin(2 * w * i) * math.exp(-t * 4.2) +
                 0.18 * math.sin(3 * w * i) * math.exp(-t * 6.8))
            buf[i] = s * env * vel_q * 0.36

    elif inst == 'brass':
        atk = max(1, int(0.026 * SR))
        rel = max(1, int(0.048 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.82 + 0.18 * math.exp(-t * 5.5))
            if i > n - rel:
                env *= (n - i) / rel
            bite = min(1.0, t * 18.0)
            s = (0.75 * math.sin(w * i) + 0.56 * bite * math.sin(2 * w * i) +
                 0.38 * bite * math.sin(3 * w * i) + 0.24 * bite * math.sin(4 * w * i))
            buf[i] = s * env * vel_q * 0.25

    elif inst == 'guitar':
        atk = max(1, int(0.006 * SR))
        rel = max(1, int(0.04 * SR))
        vib_w = TWO_PI * 6.0 * inv_sr
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.78 + 0.22 * math.exp(-t * 3.4))
            if i > n - rel:
                env *= (n - i) / rel
            vib = 1.0 + 0.005 * min(1.0, t * 4.8) * math.sin(vib_w * i)
            phase += w * vib
            raw = (math.sin(phase) + 0.68 * math.sin(2 * phase) +
                   0.48 * math.sin(3 * phase) + 0.26 * math.sin(4 * phase))
            buf[i] = math.tanh(raw * 2.0) * env * vel_q * 0.34

    elif inst == 'synth_lead':
        atk = max(1, int(0.009 * SR))
        rel = max(1, int(0.04 * SR))
        vib_w = TWO_PI * 5.6 * inv_sr
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            vib = 1.0 + 0.0045 * min(1.0, t * 4.4) * math.sin(vib_w * i)
            phase += w * vib
            s = (0.85 * math.sin(phase) + 0.26 * math.sin(2 * phase) +
                 0.32 * math.sin(3 * phase) + 0.16 * math.sin(5 * phase))
            buf[i] = s * env * vel_q * 0.31

    elif inst == 'sub_bass':
        # Sub-baixo sci-fi espacial / neon
        atk = max(1, int(0.008 * SR))
        rel = max(1, int(0.04 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.76 + 0.24 * math.exp(-t * 7.0))
            if i > n - rel:
                env *= (n - i) / rel
            s = 0.96 * math.sin(w * i) + 0.28 * math.sin(2 * w * i) + 0.12 * math.sin(3 * w * i) * math.exp(-t * 10.0)
            buf[i] = s * env * vel_q * 0.50

    elif inst == 'acid_bass':
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.025 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.62 + 0.38 * math.exp(-t * 11.0))
            if i > n - rel:
                env *= (n - i) / rel
            res = math.exp(-t * 10.0)
            raw = (0.90 * math.sin(w * i) + (0.45 + 0.45 * res) * math.sin(2 * w * i) +
                   (0.25 + 0.40 * res) * math.sin(3 * w * i) + 0.25 * res * math.sin(5 * w * i))
            buf[i] = math.tanh(raw * 1.45) * env * vel_q * 0.46

    elif inst == 'bell':
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.08 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 2.0)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 2.2 * math.exp(-t * 3.8) * math.sin(2.756 * w * i)
            s = math.sin(w * i + mod) + 0.25 * math.sin(2.0 * w * i) * math.exp(-t * 3.2)
            buf[i] = s * env * vel_q * 0.33

    elif inst == 'choir':
        atk = max(1, int(0.12 * SR))
        rel = max(1, int(0.14 * SR))
        w1, w2 = w * 0.996, w * 1.004
        for i in range(n):
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.75 * (math.sin(w1 * i) + math.sin(w2 * i)) +
                 0.35 * (math.sin(2 * w1 * i) + math.sin(2 * w2 * i)) +
                 0.22 * math.sin(3 * w * i))
            buf[i] = s * 0.16 * env * vel_q

    _NOTE_CACHE[key] = buf
    return buf


_DRUM_CACHE = {}


def render_drum(kind, vel=1.0):
    vel_q = round(vel * 20) / 20.0
    key = (kind, vel_q)
    if key in _DRUM_CACHE:
        return _DRUM_CACHE[key]

    rng = random.Random(303 + hash(kind) % 997)
    inv_sr = 1.0 / SR

    if kind == 'kick':
        n = int(0.17 * SR)
        buf = array('d', [0.0]) * n
        phase = 0.0
        atk = max(1, int(0.0018 * SR))
        for i in range(n):
            t = i * inv_sr
            f = 45.0 + 120.0 * math.exp(-t * 36.0)
            phase += TWO_PI * f * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            env = math.exp(-t * 16.5) * ramp
            click = math.exp(-t * 185.0) * 0.32 * ramp
            buf[i] = (math.sin(phase) + click) * env * vel_q * 0.64

    elif kind == 'heartbeat':
        n = int(0.24 * SR)
        buf = array('d', [0.0]) * n
        phase = 0.0
        atk = max(1, int(0.004 * SR))
        for i in range(n):
            t = i * inv_sr
            f = 36.0 + 46.0 * math.exp(-t * 22.0)
            phase += TWO_PI * f * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            buf[i] = math.sin(phase) * math.exp(-t * 11.5) * ramp * vel_q * 0.68

    elif kind == 'snare':
        n = int(0.15 * SR)
        buf = array('d', [0.0]) * n
        lp = 0.0
        atk = max(1, int(0.0015 * SR))
        for i in range(n):
            t = i * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            noise = rng.uniform(-1.0, 1.0)
            lp = lp * 0.35 + noise * 0.65
            body = math.sin(TWO_PI * (185.0 - 42.0 * t) * t) * math.exp(-t * 26.0)
            env = math.exp(-t * 20.0) * ramp
            buf[i] = (lp * 0.68 + body * 0.52) * env * vel_q * 0.45

    elif kind == 'hat':
        n = int(0.055 * SR)
        buf = array('d', [0.0]) * n
        prev = 0.0
        for i in range(n):
            t = i * inv_sr
            noise = rng.uniform(-1.0, 1.0)
            hp = noise - prev * 0.85
            prev = noise
            buf[i] = hp * math.exp(-t * 68.0) * vel_q * 0.24

    elif kind == 'radar':
        # Pulso sutil de radar / mira orbital (Frota do Arquiteto)
        n = int(0.14 * SR)
        buf = array('d', [0.0]) * n
        atk = max(1, int(0.003 * SR))
        for i in range(n):
            t = i * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            env = math.exp(-t * 22.0) * ramp
            s = math.sin(TWO_PI * 1320.0 * t) + 0.35 * math.sin(TWO_PI * 1980.0 * t)
            buf[i] = s * env * vel_q * 0.20

    elif kind == 'tom':
        n = int(0.16 * SR)
        buf = array('d', [0.0]) * n
        phase = 0.0
        atk = max(1, int(0.0018 * SR))
        for i in range(n):
            t = i * inv_sr
            f = 92.0 + 62.0 * math.exp(-t * 22.0)
            phase += TWO_PI * f * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            buf[i] = math.sin(phase) * math.exp(-t * 18.0) * ramp * vel_q * 0.45

    else:
        buf = array('d', [0.0])

    _DRUM_CACHE[key] = buf
    return buf


class TrackBuilder:
    def __init__(self, bpm, total_steps, steps_per_beat=4, echo_ms=250, echo_wet=0.24):
        self.bpm = bpm
        self.total_steps = total_steps
        self.step_sec = 60.0 / (bpm * steps_per_beat)
        self.step_samples = int(round(self.step_sec * SR))
        self.total_samples = self.step_samples * total_steps
        self.left = array('d', [0.0]) * self.total_samples
        self.right = array('d', [0.0]) * self.total_samples
        self.echo_ms = echo_ms
        self.echo_wet = echo_wet

    def add_note(self, inst, note, start_step, dur_steps, vel=1.0, pan=0.0):
        midi = note_to_midi(note)
        dur_samples = max(1, int(dur_steps * self.step_samples))
        wave_buf = render_instrument_note(inst, midi, dur_samples, vel)
        start_idx = int(start_step * self.step_samples) % self.total_samples
        gain_l = math.cos((pan + 1.0) * math.pi * 0.25)
        gain_r = math.sin((pan + 1.0) * math.pi * 0.25)
        total = self.total_samples
        left, right = self.left, self.right
        for i in range(dur_samples):
            idx = (start_idx + i) % total
            v = wave_buf[i]
            left[idx] += v * gain_l
            right[idx] += v * gain_r

    def add_chord(self, inst, notes, start_step, dur_steps, vel=0.7, pan=0.0):
        each_vel = vel / math.sqrt(max(1, len(notes)))
        for idx, n in enumerate(notes):
            spread = max(-0.85, min(0.85, pan + (idx - (len(notes) - 1) / 2.0) * 0.12))
            self.add_note(inst, n, start_step, dur_steps, each_vel, spread)

    def add_drum(self, kind, start_step, vel=1.0, pan=0.0):
        wave_buf = render_drum(kind, vel)
        start_idx = int(start_step * self.step_samples) % self.total_samples
        gain_l = math.cos((pan + 1.0) * math.pi * 0.25)
        gain_r = math.sin((pan + 1.0) * math.pi * 0.25)
        total = self.total_samples
        left, right = self.left, self.right
        for i in range(len(wave_buf)):
            idx = (start_idx + i) % total
            v = wave_buf[i]
            left[idx] += v * gain_l
            right[idx] += v * gain_r

    def write_wav(self, filepath):
        total = self.total_samples
        out_l = array('d', self.left)
        out_r = array('d', self.right)

        if self.echo_wet > 0.0:
            d1 = int(self.echo_ms * 0.001 * SR)
            d2 = int(self.echo_ms * 0.00145 * SR)
            w1 = self.echo_wet
            w2 = self.echo_wet * 0.52
            src_l, src_r = self.left, self.right
            for i in range(total):
                i1 = (i - d1) % total
                i2 = (i - d2) % total
                out_l[i] += src_r[i1] * w1 + src_l[i2] * w2
                out_r[i] += src_l[i1] * w1 + src_r[i2] * w2

        # Suavização circular de fronteira (zero clique no loop!)
        seam = min(24, total // 16)
        if seam > 2:
            for k in range(seam):
                alpha = k / seam
                mid_l = out_l[total - seam + k] * (1.0 - alpha) + out_l[k] * alpha
                mid_r = out_r[total - seam + k] * (1.0 - alpha) + out_r[k] * alpha
                out_l[total - seam + k] = out_l[total - seam + k] * (1.0 - alpha * 0.5) + mid_l * (alpha * 0.5)
                out_r[total - seam + k] = out_r[total - seam + k] * (1.0 - alpha * 0.5) + mid_r * (alpha * 0.5)
            avg_l = 0.5 * (out_l[0] + out_l[total - 1])
            avg_r = 0.5 * (out_r[0] + out_r[total - 1])
            out_l[0] = out_l[total - 1] = avg_l
            out_r[0] = out_r[total - 1] = avg_r

        peak = 1e-6
        for i in range(total):
            al, ar = abs(out_l[i]), abs(out_r[i])
            if al > peak:
                peak = al
            if ar > peak:
                peak = ar

        scale = 0.74 / peak if peak > 0.01 else 1.0
        pcm = bytearray(total * 4)
        pack_into = struct.pack_into
        for i in range(total):
            vl = max(-0.98, min(0.98, math.tanh(out_l[i] * scale * 1.05)))
            vr = max(-0.98, min(0.98, math.tanh(out_r[i] * scale * 1.05)))
            pack_into('<hh', pcm, i * 4, int(vl * 32767), int(vr * 32767))

        with wave.open(filepath, 'wb') as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm)


# =============================================================================
# COMPOSIÇÕES DAS 8 FAIXAS INÉDITAS DO EPISÓDIO 3 (v2.7 — RENASCIMENTO)
# =============================================================================

def compose_fronteira_frota(out_dir):
    """1. Estrada de Fronteira & Observatório da Nave-Mãe (96 BPM, Dó menor sci-fi cósmico)."""
    tb = TrackBuilder(bpm=96, total_steps=128, echo_ms=330, echo_wet=0.32)

    prog = [
        (['C3', 'Eb3', 'G3', 'B3'], 'C2'),
        (['Ab2', 'C3', 'Eb3', 'G3'], 'Ab1'),
        (['F2', 'Ab2', 'C3', 'Eb3'], 'F1'),
        (['G2', 'B2', 'D3', 'G3'], 'G1'),
        (['C3', 'Eb3', 'G3', 'D4'], 'C2'),
        (['Db3', 'F3', 'Ab3', 'C4'], 'Db2'),
        (['Ab2', 'C3', 'Eb3', 'G3'], 'Ab1'),
        (['G2', 'B2', 'D3', 'F3'], 'G1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        tb.add_chord('holo_pad', chord, b, 15.5, vel=0.46, pan=-0.22)
        tb.add_chord('brass', chord[:3], b, 6.0, vel=0.38, pan=0.25)
        for s in (0, 4, 8, 12):
            tb.add_note('sub_bass', bass, b + s, 3.4, vel=0.72 if s == 0 else 0.52)
        # Arpejo metálico frio de nave orbital
        for s in range(0, 16, 4):
            tb.add_note('crystal_arp', chord[(s // 4) % 4], b + s + 2, 2.4, vel=0.36, pan=0.35 if s % 8 == 0 else -0.35)
        tb.add_drum('kick', b, vel=0.58)
        if bar % 2 == 0:
            tb.add_drum('radar', b + 12, vel=0.52, pan=0.40)

    melody = [
        ('G4', 0, 6), ('Ab4', 6, 2), ('G4', 8, 4), ('Eb4', 12, 4),
        ('F4', 16, 6), ('Eb4', 22, 2), ('C4', 24, 8),
        ('Ab4', 32, 4), ('G4', 36, 4), ('F4', 40, 4), ('Eb4', 44, 4),
        ('D4', 48, 12), ('G4', 60, 4),
        ('C5', 64, 6), ('B4', 70, 2), ('G4', 72, 8),
        ('Ab4', 80, 6), ('F4', 86, 2), ('Db4', 88, 8),
        ('Eb4', 96, 4), ('G4', 100, 4), ('C5', 104, 4), ('Ab4', 108, 4),
        ('G4', 112, 10), ('F4', 122, 2), ('D4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('choir', note, st, dur, vel=0.62, pan=0.05)

    tb.write_wav(os.path.join(out_dir, 'ep3_fronteira_frota.wav'))


def compose_bombardeio_orbital(out_dir):
    """2. Bombardeio Orbital 45s, Corrida QTE & Caças da Frota (158 BPM, 16 comp. / ~24s, Mi menor sci-fi)."""
    tb = TrackBuilder(bpm=158, total_steps=256, echo_ms=180, echo_wet=0.18)

    prog_a = [
        (['E3', 'B3', 'E4'], 'E2', 'E3'),
        (['G3', 'D4', 'G4'], 'G2', 'D3'),
        (['A3', 'E4', 'A4'], 'A2', 'E3'),
        (['F3', 'C4', 'F4'], 'F2', 'C3'),
        (['E3', 'B3', 'E4'], 'E2', 'B2'),
        (['C3', 'G3', 'C4'], 'C2', 'G2'),
        (['D3', 'A3', 'D4'], 'D2', 'A2'),
        (['B2', 'F#3', 'B3'], 'B1', 'F#2'),
    ]
    prog_b = [
        (['C3', 'G3', 'C4'], 'C2', 'G2'),
        (['D3', 'A3', 'D4'], 'D2', 'A2'),
        (['E3', 'B3', 'E4'], 'E2', 'E3'),
        (['F3', 'C4', 'F4'], 'F2', 'C3'),
        (['A2', 'E3', 'A3'], 'A1', 'E2'),
        (['G2', 'D3', 'G3'], 'G1', 'D2'),
        (['F3', 'C4', 'F4'], 'F2', 'C3'),
        (['B2', 'D#3', 'F#3'], 'B1', 'F#2'),
    ]

    for bar, (chord, b1, b2) in enumerate(prog_a + prog_b):
        b = bar * 16
        is_b = bar >= 8
        for s in range(0, 16, 2):
            tb.add_note('acid_bass', b1 if s % 4 == 0 else b2, b + s, 1.4, vel=0.84)
        tb.add_chord('brass', chord, b, 2.5, vel=0.58, pan=-0.32)
        tb.add_chord('brass', chord, b + 8, 2.5, vel=0.54, pan=-0.32)
        for s in range(0, 16, 4):
            tb.add_note('crystal_arp', chord[(s // 4) % 3], b + s + 2, 1.8, vel=0.34, pan=0.40)
        for s in (0, 3, 6, 8, 11, 14):
            tb.add_drum('kick', b + s, vel=0.88)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.90)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.48, pan=0.28)
        if bar % 2 == 0:
            tb.add_drum('radar', b, vel=0.55 if is_b else 0.44, pan=-0.45)

    lead = [
        ('E5', 0, 2), ('G5', 2, 2), ('B5', 4, 4), ('E6', 8, 4), ('D6', 12, 4),
        ('G5', 16, 2), ('B5', 18, 2), ('D6', 20, 4), ('B5', 24, 4), ('G5', 28, 4),
        ('A5', 32, 2), ('C6', 34, 2), ('E6', 36, 4), ('D6', 40, 2), ('C6', 42, 2), ('A5', 44, 4),
        ('F5', 48, 4), ('A5', 52, 4), ('C6', 56, 4), ('A5', 60, 4),
        ('B5', 64, 2), ('G5', 66, 2), ('E5', 68, 4), ('G5', 72, 2), ('B5', 74, 2), ('E6', 76, 4),
        ('C6', 80, 4), ('G5', 84, 4), ('E5', 88, 4), ('G5', 92, 4),
        ('A5', 96, 4), ('F#5', 100, 4), ('D5', 104, 4), ('A5', 108, 4),
        ('B5', 112, 4), ('F#5', 116, 2), ('A5', 118, 2), ('G5', 120, 4), ('F#5', 124, 4),
        # Seção B: contra-ataque sob bombardeio
        ('E6', 128, 3), ('D6', 131, 3), ('C6', 134, 2), ('G5', 136, 4), ('C6', 140, 4),
        ('F#6', 144, 3), ('E6', 147, 3), ('D6', 150, 2), ('A5', 152, 4), ('D6', 156, 4),
        ('G6', 160, 4), ('F#6', 164, 2), ('E6', 166, 2), ('B5', 168, 4), ('E6', 172, 4),
        ('F6', 176, 4), ('E6', 180, 2), ('C6', 182, 2), ('A5', 184, 4), ('C6', 188, 4),
        ('E6', 192, 4), ('C6', 196, 4), ('A5', 200, 4), ('E5', 204, 4),
        ('D6', 208, 4), ('B5', 212, 4), ('G5', 216, 4), ('B5', 220, 4),
        ('C6', 224, 4), ('A5', 228, 4), ('F5', 232, 4), ('C6', 236, 4),
        ('B5', 240, 4), ('A5', 244, 2), ('G5', 246, 2), ('F#5', 248, 4), ('D#5', 252, 4),
    ]
    for note, st, dur in lead:
        tb.add_note('synth_lead', note, st, dur, vel=0.72, pan=0.22)
        tb.add_note('guitar', note, st, dur, vel=0.44, pan=-0.20)

    tb.write_wav(os.path.join(out_dir, 'ep3_bombardeio_orbital.wav'))


def compose_porto_forja_lipe(out_dir):
    """3. Porto Dimensional & Forja Elemental de Lipe — Fogo & Vortex (122 BPM, 16 comp. / ~31s, Ré menor -> Fá Maior)."""
    tb = TrackBuilder(bpm=122, total_steps=256, echo_ms=270, echo_wet=0.28)

    prog_a = [
        (['D3', 'F3', 'A3', 'D4'], 'D2'),
        (['Bb2', 'D3', 'F3', 'A3'], 'Bb1'),
        (['C3', 'E3', 'G3', 'C4'], 'C2'),
        (['D3', 'F3', 'A3', 'C4'], 'D2'),
        (['G2', 'Bb2', 'D3', 'G3'], 'G1'),
        (['A2', 'C#3', 'E3', 'A3'], 'A1'),
        (['Bb2', 'D3', 'F3', 'Bb3'], 'Bb1'),
        (['C3', 'E3', 'G3', 'C4'], 'C2'),
    ]
    prog_b = [
        (['F3', 'A3', 'C4', 'F4'], 'F2'),
        (['C3', 'E3', 'G3', 'C4'], 'C2'),
        (['D3', 'F3', 'A3', 'D4'], 'D2'),
        (['Bb2', 'D3', 'F3', 'Bb3'], 'Bb1'),
        (['G2', 'Bb2', 'D3', 'F3'], 'G1'),
        (['C3', 'E3', 'G3', 'Bb3'], 'C2'),
        (['Bb2', 'D3', 'F3', 'A3'], 'Bb1'),
        (['A2', 'C#3', 'E3', 'G3'], 'A1'),
    ]

    for bar, (chord, bass) in enumerate(prog_a + prog_b):
        b = bar * 16
        is_b = bar >= 8
        tb.add_chord('strings', chord, b, 15.5, vel=0.46 if is_b else 0.38, pan=-0.20)
        tb.add_chord('organ', chord, b, 7.5, vel=0.34, pan=0.22)
        tb.add_note('sub_bass', bass, b, 6, vel=0.68)
        tb.add_note('sub_bass', bass, b + 8, 6, vel=0.56)
        # Harpa flamejante + arpejo vortex
        for idx in range(8):
            tb.add_note('harp', chord[idx % 4], b + idx * 2, 2.6, vel=0.42, pan=-0.34 if idx % 2 == 0 else 0.34)
        if bar % 2 == 0:
            tb.add_note('bell', chord[3], b, 8, vel=0.34, pan=0.38)
        # Percussão tribal-heroica
        tb.add_drum('kick', b, vel=0.76)
        tb.add_drum('kick', b + 10, vel=0.64)
        tb.add_drum('tom', b + 6, vel=0.52, pan=-0.25)
        tb.add_drum('snare', b + 12, vel=0.58 if is_b else 0.44)

    melody = [
        ('A4', 0, 4), ('D5', 4, 4), ('E5', 8, 4), ('F5', 12, 4),
        ('D5', 16, 6), ('C5', 22, 2), ('Bb4', 24, 8),
        ('C5', 32, 4), ('E5', 36, 4), ('G5', 40, 4), ('E5', 44, 4),
        ('F5', 48, 8), ('D5', 56, 4), ('A4', 60, 4),
        ('Bb4', 64, 4), ('D5', 68, 4), ('G5', 72, 4), ('F5', 76, 4),
        ('E5', 80, 8), ('C#5', 88, 4), ('A4', 92, 4),
        ('D5', 96, 4), ('F5', 100, 4), ('A5', 104, 4), ('G5', 108, 4),
        ('G5', 112, 8), ('F5', 120, 4), ('E5', 124, 4),
        # Seção B: Despertar das Armas de Fogo & Vortex!
        ('F5', 128, 4), ('A5', 132, 4), ('C6', 136, 6), ('Bb5', 142, 2),
        ('G5', 144, 8), ('E5', 152, 4), ('G5', 156, 4),
        ('A5', 160, 4), ('F5', 164, 4), ('D5', 168, 4), ('F5', 172, 4),
        ('G5', 176, 6), ('F5', 182, 2), ('D5', 184, 8),
        ('Bb4', 192, 4), ('D5', 196, 4), ('F5', 200, 4), ('A5', 204, 4),
        ('G5', 208, 6), ('F5', 214, 2), ('E5', 216, 8),
        ('D5', 224, 4), ('F5', 228, 4), ('A5', 232, 4), ('G5', 236, 4),
        ('E5', 240, 8), ('F5', 248, 4), ('E5', 252, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.72, pan=0.10)
        if st >= 128:
            tb.add_note('brass', note, st, dur, vel=0.30, pan=-0.16)

    tb.write_wav(os.path.join(out_dir, 'ep3_porto_forja_lipe.wav'))


def compose_traicao_confissao(out_dir):
    """4. A Traição & Confissão de Mv (80 BPM, Fá# menor trágico — após o tiro em Jason)."""
    tb = TrackBuilder(bpm=80, total_steps=128, echo_ms=370, echo_wet=0.36)

    prog = [
        (['F#2', 'A2', 'C#3', 'G#3'], 'F#1'),
        (['D2', 'F#2', 'A2', 'C#3'], 'D1'),
        (['B1', 'D2', 'F#2', 'A2'], 'B0'),
        (['C#2', 'F2', 'G#2', 'C#3'], 'C#1'),
        (['F#2', 'A2', 'C#3', 'E3'], 'F#1'),
        (['G2', 'B2', 'D3', 'F#3'], 'G1'),
        (['D2', 'F#2', 'A2', 'D3'], 'D1'),
        (['C#2', 'F2', 'G#2', 'B2'], 'C#1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        tb.add_chord('strings', chord, b, 15.5, vel=0.52, pan=-0.22)
        tb.add_note('sub_bass', bass, b, 14, vel=0.62)
        # Cravo quebrado + batida cardíaca pesada
        tb.add_note('harpsichord', chord[0], b, 3.0, vel=0.38, pan=-0.3)
        tb.add_note('harpsichord', chord[2], b + 6, 3.0, vel=0.34, pan=0.3)
        tb.add_note('harpsichord', chord[3], b + 12, 3.0, vel=0.32, pan=-0.2)
        tb.add_drum('heartbeat', b, vel=0.86)
        tb.add_drum('heartbeat', b + 3, vel=0.58)

    melody = [
        ('C#5', 0, 6), ('D5', 6, 2), ('C#5', 8, 4), ('A4', 12, 4),
        ('F#4', 16, 10), ('A4', 26, 2), ('G#4', 28, 4),
        ('D4', 32, 6), ('F#4', 38, 2), ('A4', 40, 8),
        ('G#4', 48, 12), ('F4', 60, 4),
        ('E5', 64, 6), ('D5', 70, 2), ('C#5', 72, 4), ('A4', 76, 4),
        ('B4', 80, 6), ('A4', 86, 2), ('G4', 88, 8),
        ('F#4', 96, 6), ('A4', 102, 2), ('D5', 104, 4), ('C#5', 108, 4),
        ('G#4', 112, 10), ('F#4', 122, 2), ('F4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('choir', note, st, dur, vel=0.66, pan=0.08)

    tb.write_wav(os.path.join(out_dir, 'ep3_traicao_confissao.wav'))


def compose_duelo_acerola_mv(out_dir):
    """5. Duelo 1v1: Acerola vs. Mv Traidor (152 BPM, 16 comp. / ~25s, Dó# menor — guitarra vs. órgão estéreo!)."""
    tb = TrackBuilder(bpm=152, total_steps=256, echo_ms=195, echo_wet=0.22)

    prog_a = [
        (['C#3', 'E3', 'G#3'], 'C#2', 'G#2'),
        (['A2', 'C#3', 'E3'], 'A1', 'E2'),
        (['B2', 'D#3', 'F#3'], 'B1', 'F#2'),
        (['G#2', 'C3', 'D#3'], 'G#1', 'D#2'),
        (['C#3', 'E3', 'G#3'], 'C#2', 'C#3'),
        (['F#2', 'A2', 'C#3'], 'F#1', 'C#2'),
        (['A2', 'C#3', 'E3'], 'A1', 'E2'),
        (['G#2', 'C3', 'D#3'], 'G#1', 'D#2'),
    ]
    prog_b = [
        (['A2', 'C#3', 'E3'], 'A1', 'E2'),
        (['B2', 'D#3', 'F#3'], 'B1', 'F#2'),
        (['C#3', 'E3', 'G#3'], 'C#2', 'G#2'),
        (['E3', 'G#3', 'B3'], 'E2', 'B2'),
        (['F#2', 'A2', 'C#3'], 'F#1', 'C#2'),
        (['D#2', 'F#2', 'A2'], 'D#2', 'A2'),
        (['G#2', 'C3', 'D#3'], 'G#1', 'D#2'),
        (['G#2', 'C3', 'F#3'], 'G#1', 'C2'),
    ]

    for bar, (chord, b1, b2) in enumerate(prog_a + prog_b):
        b = bar * 16
        is_b = bar >= 8
        for s in range(0, 16, 2):
            tb.add_note('acid_bass', b1 if s % 4 == 0 else b2, b + s, 1.5, vel=0.84)
        tb.add_chord('choir', chord, b, 15.5, vel=0.54 if is_b else 0.44, pan=0.0)
        # Órgão gótico do Mv (direita) respondendo aos riffs do Acerola (esquerda)
        for s in range(0, 16, 2):
            tb.add_note('organ', chord[(s // 2) % 3], b + s, 1.5, vel=0.38, pan=0.45)
        for s in (0, 2, 6, 8, 10, 14):
            tb.add_drum('kick', b + s, vel=0.90)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.90)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.46, pan=0.25)

    # Melodia duelística: Acerola (guitarra quente à esquerda) + resposta de Mv (synth sombrio à direita)
    lead = [
        ('C#5', 0, 2), ('D#5', 2, 2), ('E5', 4, 4), ('G#5', 8, 4), ('F#5', 12, 4),
        ('E5', 16, 4), ('C#5', 20, 4), ('A4', 24, 4), ('C#5', 28, 4),
        ('D#5', 32, 2), ('E5', 34, 2), ('F#5', 36, 4), ('E5', 40, 2), ('D#5', 42, 2), ('B4', 44, 4),
        ('C5', 48, 6), ('D#5', 54, 2), ('G#5', 56, 8),
        ('C#6', 64, 2), ('B5', 66, 2), ('G#5', 68, 4), ('E5', 72, 4), ('G#5', 76, 4),
        ('A5', 80, 4), ('F#5', 84, 4), ('C#5', 88, 4), ('F#5', 92, 4),
        ('E5', 96, 3), ('D#5', 99, 3), ('C#5', 102, 2), ('A4', 104, 4), ('C#5', 108, 4),
        ('D#5', 112, 4), ('C5', 116, 4), ('G#4', 120, 4), ('D#5', 124, 4),
        # Seção B: Tragédia entre amigos (clímax emocional)
        ('E5', 128, 4), ('A5', 132, 4), ('C#6', 136, 4), ('B5', 140, 4),
        ('D#6', 144, 4), ('C#6', 148, 2), ('B5', 150, 2), ('F#5', 152, 4), ('B5', 156, 4),
        ('E6', 160, 4), ('D#6', 164, 2), ('C#6', 166, 2), ('G#5', 168, 4), ('C#6', 172, 4),
        ('B5', 176, 4), ('G#5', 180, 4), ('E5', 184, 4), ('G#5', 188, 4),
        ('A5', 192, 4), ('F#5', 196, 4), ('C#5', 200, 4), ('A5', 204, 4),
        ('F#5', 208, 4), ('D#5', 212, 4), ('A5', 216, 4), ('F#5', 220, 4),
        ('G#5', 224, 4), ('D#5', 228, 4), ('G#5', 232, 4), ('C6', 236, 4),
        ('D#6', 240, 4), ('C#6', 244, 2), ('C6', 246, 2), ('G#5', 248, 4), ('F#5', 252, 4),
    ]
    for note, st, dur in lead:
        # Alterna quem lidera a frase (Acerola na esquerda vs. Mv na direita!)
        bar_idx = st // 16
        if bar_idx % 2 == 0:
            tb.add_note('guitar', note, st, dur, vel=0.80, pan=-0.30)
        else:
            tb.add_note('synth_lead', note, st, dur, vel=0.76, pan=0.32)
            tb.add_note('guitar', note, st, dur, vel=0.32, pan=-0.25)

    tb.write_wav(os.path.join(out_dir, 'ep3_duelo_acerola_mv.wav'))


def compose_renascimento_jason(out_dir):
    """6. Renascimento Holográfico de Jason (112 BPM, 16 comp. / ~34s, Lá Maior luminoso e heroico)."""
    tb = TrackBuilder(bpm=112, total_steps=256, echo_ms=300, echo_wet=0.30)

    prog_a = [
        (['A3', 'C#4', 'E4', 'A4'], 'A2'),
        (['E3', 'G#3', 'B3', 'E4'], 'E2'),
        (['F#3', 'A3', 'C#4', 'E4'], 'F#2'),
        (['D3', 'F#3', 'A3', 'C#4'], 'D2'),
        (['A3', 'C#4', 'E4', 'B4'], 'A2'),
        (['D3', 'F#3', 'A3', 'D4'], 'D2'),
        (['B2', 'D3', 'F#3', 'A3'], 'B1'),
        (['E3', 'G#3', 'B3', 'E4'], 'E2'),
    ]
    prog_b = [
        (['D3', 'F#3', 'A3', 'C#4'], 'D2'),
        (['E3', 'G#3', 'B3', 'E4'], 'E2'),
        (['C#3', 'E3', 'G#3', 'B3'], 'C#2'),
        (['F#3', 'A3', 'C#4', 'E4'], 'F#2'),
        (['D3', 'F#3', 'A3', 'D4'], 'D2'),
        (['A3', 'C#4', 'E4', 'A4'], 'A2'),
        (['B2', 'D3', 'F#3', 'A3'], 'B1'),
        (['E3', 'G#3', 'B3', 'D4'], 'E2'),
    ]

    for bar, (chord, bass) in enumerate(prog_a + prog_b):
        b = bar * 16
        is_b = bar >= 8
        tb.add_chord('holo_pad', chord, b, 15.5, vel=0.52, pan=-0.18)
        tb.add_chord('strings', chord, b, 15.5, vel=0.46 if is_b else 0.36, pan=0.22)
        tb.add_note('sub_bass', bass, b, 8, vel=0.64)
        tb.add_note('sub_bass', bass, b + 8, 6, vel=0.52)
        # Brilho holográfico azul-dourado (crystal_arp + harp)
        for idx in range(8):
            inst = 'crystal_arp' if idx % 2 == 0 else 'harp'
            tb.add_note(inst, chord[idx % 4], b + idx * 2, 2.8, vel=0.40, pan=-0.35 if idx % 2 == 0 else 0.35)
        if bar % 2 == 0:
            tb.add_note('bell', chord[3], b, 10, vel=0.38, pan=0.30)
        # Pulso crescente de renascimento
        tb.add_drum('kick', b, vel=0.62 if is_b else 0.46)
        tb.add_drum('kick', b + 8, vel=0.54 if is_b else 0.38)
        if is_b:
            tb.add_drum('snare', b + 4, vel=0.48)
            tb.add_drum('snare', b + 12, vel=0.52)

    melody = [
        ('E5', 0, 6), ('F#5', 6, 2), ('A5', 8, 6), ('E5', 14, 2),
        ('G#5', 16, 8), ('E5', 24, 4), ('B4', 28, 4),
        ('C#5', 32, 6), ('E5', 38, 2), ('A5', 40, 4), ('G#5', 44, 4),
        ('F#5', 48, 12), ('D5', 60, 4),
        ('E5', 64, 4), ('A5', 68, 4), ('B5', 72, 4), ('C#6', 76, 4),
        ('D6', 80, 6), ('C#6', 86, 2), ('A5', 88, 8),
        ('F#5', 96, 4), ('A5', 100, 4), ('B5', 104, 4), ('A5', 108, 4),
        ('G#5', 112, 10), ('F#5', 122, 2), ('E5', 124, 4),
        # Seção B: Jason ergue-se em Holograma Sólido!
        ('F#5', 128, 4), ('A5', 132, 4), ('D6', 136, 4), ('C#6', 140, 4),
        ('B5', 144, 6), ('A5', 150, 2), ('G#5', 152, 8),
        ('G#5', 160, 4), ('B5', 164, 4), ('E6', 168, 4), ('D6', 172, 4),
        ('C#6', 176, 8), ('A5', 184, 4), ('F#5', 188, 4),
        ('D5', 192, 4), ('F#5', 196, 4), ('A5', 200, 4), ('D6', 204, 4),
        ('C#6', 208, 6), ('B5', 214, 2), ('A5', 216, 8),
        ('B5', 224, 4), ('A5', 228, 4), ('F#5', 232, 4), ('D5', 236, 4),
        ('E5', 240, 8), ('G#5', 248, 4), ('B5', 252, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.72, pan=0.08)
        if st >= 128:
            tb.add_note('epiano', note, st, dur, vel=0.38, pan=-0.16)

    tb.write_wav(os.path.join(out_dir, 'ep3_renascimento_jason.wav'))


def compose_ponte_canion(out_dir):
    """7. Apagamento de Acrelândia & Ponte Holográfica (144 BPM, 16 comp. / ~27s, Sol menor -> Si♭ Maior)."""
    tb = TrackBuilder(bpm=144, total_steps=256, echo_ms=195, echo_wet=0.22)

    prog_a = [
        (['G3', 'Bb3', 'D4'], 'G2', 'D3'),
        (['Eb3', 'G3', 'Bb3'], 'Eb2', 'Bb2'),
        (['F3', 'A3', 'C4'], 'F2', 'C3'),
        (['D3', 'F#3', 'A3'], 'D2', 'A2'),
        (['G3', 'Bb3', 'D4'], 'G2', 'G3'),
        (['C3', 'Eb3', 'G3'], 'C2', 'G2'),
        (['Eb3', 'G3', 'Bb3'], 'Eb2', 'Bb2'),
        (['D3', 'F#3', 'A3'], 'D2', 'A2'),
    ]
    prog_b = [
        (['Bb2', 'D3', 'F3'], 'Bb1', 'F2'),
        (['F3', 'A3', 'C4'], 'F2', 'C3'),
        (['G3', 'Bb3', 'D4'], 'G2', 'D3'),
        (['Eb3', 'G3', 'Bb3'], 'Eb2', 'Bb2'),
        (['C3', 'Eb3', 'G3'], 'C2', 'G2'),
        (['F3', 'A3', 'C4'], 'F2', 'C3'),
        (['Eb3', 'G3', 'Bb3'], 'Eb2', 'Bb2'),
        (['D3', 'F#3', 'A3'], 'D2', 'C3'),
    ]

    for bar, (chord, b1, b2) in enumerate(prog_a + prog_b):
        b = bar * 16
        is_b = bar >= 8
        for s in range(0, 16, 2):
            tb.add_note('acid_bass', b1 if s % 4 == 0 else b2, b + s, 1.5, vel=0.82)
        tb.add_chord('brass', chord, b, 3.0, vel=0.58 if is_b else 0.52, pan=-0.28)
        tb.add_chord('brass', chord, b + 8, 3.0, vel=0.54, pan=-0.28)
        # Construtos holográficos de Jason sustentando a ponte!
        for idx in range(8):
            tb.add_note('crystal_arp', chord[idx % 3], b + idx * 2, 1.8, vel=0.40, pan=0.38)
        for s in (0, 3, 8, 11):
            tb.add_drum('kick', b + s, vel=0.88)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.86)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.46, pan=0.25)

    lead = [
        ('G5', 0, 2), ('Bb5', 2, 2), ('D6', 4, 4), ('C6', 8, 2), ('Bb5', 10, 2), ('A5', 12, 4),
        ('Bb5', 16, 4), ('G5', 20, 4), ('Eb5', 24, 4), ('G5', 28, 4),
        ('A5', 32, 2), ('C6', 34, 2), ('F6', 36, 4), ('E6', 40, 2), ('D6', 42, 2), ('C6', 44, 4),
        ('D6', 48, 6), ('A5', 54, 2), ('F#5', 56, 4), ('A5', 60, 4),
        ('Bb5', 64, 2), ('D6', 66, 2), ('G6', 68, 4), ('F6', 72, 2), ('Eb6', 74, 2), ('D6', 76, 4),
        ('C6', 80, 4), ('Eb6', 84, 4), ('G5', 88, 4), ('C6', 92, 4),
        ('Bb5', 96, 4), ('G5', 100, 4), ('Eb5', 104, 4), ('Bb5', 108, 4),
        ('A5', 112, 4), ('F#5', 116, 4), ('D5', 120, 4), ('A5', 124, 4),
        # Seção B: Travessia heroica para fora de Acrelândia!
        ('Bb5', 128, 4), ('D6', 132, 4), ('F6', 136, 4), ('Eb6', 140, 4),
        ('C6', 144, 4), ('A5', 148, 4), ('F5', 152, 4), ('C6', 156, 4),
        ('D6', 160, 4), ('Bb5', 164, 4), ('G5', 168, 4), ('D6', 172, 4),
        ('Eb6', 176, 4), ('D6', 180, 2), ('C6', 182, 2), ('Bb5', 184, 4), ('G5', 188, 4),
        ('C6', 192, 4), ('Eb6', 196, 4), ('G6', 200, 4), ('F6', 204, 4),
        ('F6', 208, 4), ('Eb6', 212, 2), ('D6', 214, 2), ('C6', 216, 4), ('A5', 220, 4),
        ('Bb5', 224, 4), ('G5', 228, 4), ('Eb5', 232, 4), ('G5', 236, 4),
        ('A5', 240, 4), ('C6', 244, 4), ('D6', 248, 4), ('F#6', 252, 4),
    ]
    for note, st, dur in lead:
        tb.add_note('synth_lead', note, st, dur, vel=0.72, pan=0.18)
        tb.add_note('guitar', note, st, dur, vel=0.45, pan=-0.22)

    tb.write_wav(os.path.join(out_dir, 'ep3_ponte_canion.wav'))


def compose_canion_teias(out_dir):
    """8. Cânion das Teias / Nova Teia Neon (100 BPM, 16 comp. / ~38s, Mi menor / Sol Maior atmosférico neon)."""
    tb = TrackBuilder(bpm=100, total_steps=256, echo_ms=300, echo_wet=0.30)

    prog_a = [
        (['E3', 'G3', 'B3', 'F#4'], 'E2'),
        (['C3', 'E3', 'G3', 'B3'], 'C2'),
        (['G3', 'B3', 'D4', 'F#4'], 'G2'),
        (['D3', 'F#3', 'A3', 'D4'], 'D2'),
        (['E3', 'G3', 'B3', 'D4'], 'E2'),
        (['A2', 'C3', 'E3', 'G3'], 'A1'),
        (['C3', 'E3', 'G3', 'B3'], 'C2'),
        (['B2', 'D3', 'F#3', 'A3'], 'B1'),
    ]
    prog_b = [
        (['C3', 'E3', 'G3', 'D4'], 'C2'),
        (['D3', 'F#3', 'A3', 'D4'], 'D2'),
        (['E3', 'G3', 'B3', 'F#4'], 'E2'),
        (['G3', 'B3', 'D4', 'G4'], 'G2'),
        (['A2', 'C3', 'E3', 'B3'], 'A1'),
        (['C3', 'E3', 'G3', 'B3'], 'C2'),
        (['D3', 'F#3', 'A3', 'C4'], 'D2'),
        (['B2', 'D#3', 'F#3', 'B3'], 'B1'),
    ]

    for bar, (chord, bass) in enumerate(prog_a + prog_b):
        b = bar * 16
        tb.add_chord('holo_pad', chord, b, 15.5, vel=0.48, pan=-0.20)
        tb.add_chord('epiano', chord, b + 2, 5.0, vel=0.44, pan=0.20)
        # Baixo neon suave com swing leve (prelúdio do Aranhaverso!)
        tb.add_note('sub_bass', bass, b, 5.0, vel=0.68)
        tb.add_note('sub_bass', bass, b + 6, 2.0, vel=0.48)
        tb.add_note('sub_bass', bass, b + 10, 4.0, vel=0.58)
        for s in range(0, 16, 4):
            tb.add_note('crystal_arp', chord[(s // 4) % 4], b + s, 2.8, vel=0.34, pan=-0.36 if s % 8 == 0 else 0.36)
        # Groove chill sci-fi
        tb.add_drum('kick', b, vel=0.58)
        tb.add_drum('kick', b + 10, vel=0.46)
        tb.add_drum('snare', b + 4, vel=0.38)
        tb.add_drum('snare', b + 12, vel=0.44)
        for s in range(0, 16, 4):
            tb.add_drum('hat', b + s + 2, vel=0.32, pan=0.28)

    melody = [
        ('B4', 0, 6), ('F#5', 6, 2), ('E5', 8, 4), ('D5', 12, 4),
        ('E5', 16, 6), ('D5', 22, 2), ('B4', 24, 8),
        ('G5', 32, 6), ('F#5', 38, 2), ('D5', 40, 4), ('B4', 44, 4),
        ('A4', 48, 12), ('D5', 60, 4),
        ('E5', 64, 4), ('G5', 68, 4), ('F#5', 72, 4), ('D5', 76, 4),
        ('E5', 80, 6), ('C5', 86, 2), ('A4', 88, 8),
        ('B4', 96, 4), ('E5', 100, 4), ('G5', 104, 4), ('F#5', 108, 4),
        ('F#5', 112, 10), ('E5', 122, 2), ('D5', 124, 4),
        # Seção B: Horizonte infinito de Nova Teia
        ('G5', 128, 6), ('F#5', 134, 2), ('E5', 136, 4), ('C5', 140, 4),
        ('A5', 144, 6), ('G5', 150, 2), ('F#5', 152, 8),
        ('B5', 160, 6), ('A5', 166, 2), ('G5', 168, 4), ('E5', 172, 4),
        ('D5', 176, 8), ('G5', 184, 4), ('B5', 188, 4),
        ('C6', 192, 4), ('B5', 196, 4), ('A5', 200, 4), ('E5', 204, 4),
        ('G5', 208, 6), ('F#5', 214, 2), ('E5', 216, 8),
        ('F#5', 224, 4), ('A5', 228, 4), ('G5', 232, 4), ('F#5', 236, 4),
        ('D#5', 240, 8), ('F#5', 248, 4), ('B4', 252, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.68, pan=0.12)

    tb.write_wav(os.path.join(out_dir, 'ep3_canion_teias.wav'))


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.abspath(os.path.join(script_dir, '..', 'assets', 'audio'))
    os.makedirs(out_dir, exist_ok=True)

    composers = [
        ('ep3_fronteira_frota.wav', compose_fronteira_frota),
        ('ep3_bombardeio_orbital.wav', compose_bombardeio_orbital),
        ('ep3_porto_forja_lipe.wav', compose_porto_forja_lipe),
        ('ep3_traicao_confissao.wav', compose_traicao_confissao),
        ('ep3_duelo_acerola_mv.wav', compose_duelo_acerola_mv),
        ('ep3_renascimento_jason.wav', compose_renascimento_jason),
        ('ep3_ponte_canion.wav', compose_ponte_canion),
        ('ep3_canion_teias.wav', compose_canion_teias),
    ]

    for filename, fn in composers:
        fn(out_dir)
        path = os.path.join(out_dir, filename)
        size_kb = os.path.getsize(path) / 1024.0
        print(f'Gerado: {filename} ({size_kb:.1f} KB)')


if __name__ == '__main__':
    main()
