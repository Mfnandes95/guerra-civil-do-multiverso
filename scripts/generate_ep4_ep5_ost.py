#!/usr/bin/env python3
"""
Gerador da Trilha Sonora 16-bit SNES — Episódios 4 e 5 (11 Faixas Inéditas)
Projeto: Guerra Civil do Multiverso (Phaser 3 / Web Audio API)

Sintetiza 11 faixas inéditas em estilo 16-bit SNES (22050 Hz estéreo 16-bit,
eco circular SPC700 + suavização circular de fronteira sem clique) em `assets/audio/`:

EPISÓDIO 4 — A GUERRA CIVIL EM SANTINA (5 faixas):
  1. ep4_santina_guerra.wav         — Portões de Ferro, Distrito Central & Escadaria (108 BPM, 16 comp., Ré menor marcial)
  2. ep4_catacumbas_execucao.wav    — Catacumbas, Ponte & A Sentença do Descarte (84 BPM, 12 comp., Dó# menor sombrio)
  3. ep4_batalha_coalizao.wav       — Batalha Campal da Coalizão & Tanque do Vazio (150 BPM, 16 comp. A+B, Lá menor)
  4. ep4_boss_mv_usurpador.wav      — Chefe Cap. 2: Mv, o Usurpador (156 BPM, 16 comp. A+B, Mi menor + Bigorna da Forja)
  5. ep4_boss_arquiteto_trono.wav   — Chefe Final Ep. 4: O Arquiteto no Trono (148 BPM, 16 comp. A+B, Si menor monumental)

EPISÓDIO 5 — O ÚLTIMO DIA DO MULTIVERSO: O GRANDE FINAL (6 faixas):
  6. ep5_sesc_convergente.wav       — Sesc Convergente Flutuando no Espaço (98 BPM, 16 comp. A+B, Sol Maior celestial)
  7. ep5_sentinelas_omega.wav       — Combate: Sentinelas Ômega & 3 Selos da Memória (152 BPM, 16 comp. A+B, Fá# menor)
  8. ep5_boss_arquiteto_supremo.wav — Chefe Penúltimo: O Arquiteto Supremo (158 BPM, 16 comp. A+B, Dó menor épico)
  9. ep5_boss_mv_admin_supremo.wav  — Chefe Final Fases 1–5: Mv, Administrador Central (162 BPM, 16 comp. A+B, Ré menor apocalíptico)
 10. ep5_duelo_final_dz_mv.wav      — Fase 6: O Guardião vs. O Administrador — 1v1 Dz vs. Mv (156 BPM, 16 comp. A+B, Mi menor -> Sol Maior)
 11. ep5_grand_finale_epilogo.wav   — Suíte do Grande Final & 4 Epílogos em 3 Movimentos (102 BPM, 24 comp. ~56.5s, Dó Maior triunfante)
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
        atk = max(1, int(0.12 * SR))
        rel = max(1, int(0.14 * SR))
        w1, w2 = w * 0.9965, w * 1.0035
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            shimmer = 0.24 * math.sin(2.0 * w * i + 0.75 * math.sin(TWO_PI * 3.0 * t))
            s = 0.56 * (math.sin(w1 * i) + math.sin(w2 * i)) + shimmer + 0.14 * math.sin(3 * w * i)
            buf[i] = s * 0.23 * env * vel_q

    elif inst == 'crystal_arp':
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.05 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 4.2)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 1.8 * math.exp(-t * 7.5) * math.sin(3.0 * w * i)
            s = math.sin(w * i + mod) + 0.30 * math.sin(2.0 * w * i) * math.exp(-t * 5.0)
            buf[i] = s * env * vel_q * 0.35

    elif inst == 'epiano':
        atk = max(1, int(0.008 * SR))
        rel = max(1, int(0.06 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 2.2)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 1.35 * math.exp(-t * 8.0) * math.sin(2.0 * w * i)
            s = math.sin(w * i + mod) + 0.22 * math.sin(3.0 * w * i) * math.exp(-t * 5.2)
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
            buf[i] = s * env * vel_q * 0.36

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
        atk = max(1, int(0.022 * SR))
        rel = max(1, int(0.065 * SR))
        for i in range(n):
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.72 * math.sin(w * i) + 0.48 * math.sin(2 * w * i) +
                 0.30 * math.sin(3 * w * i) + 0.20 * math.sin(4 * w * i) +
                 0.12 * math.sin(6 * w * i))
            buf[i] = s * env * vel_q * 0.27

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
            env = (i / atk) if i < atk else math.exp(-t * 2.9)
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.85 * math.sin(w * i) +
                 0.35 * math.sin(2 * w * i) * math.exp(-t * 4.0) +
                 0.18 * math.sin(3 * w * i) * math.exp(-t * 6.5))
            buf[i] = s * env * vel_q * 0.37

    elif inst == 'brass':
        atk = max(1, int(0.024 * SR))
        rel = max(1, int(0.048 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.82 + 0.18 * math.exp(-t * 5.5))
            if i > n - rel:
                env *= (n - i) / rel
            bite = min(1.0, t * 18.0)
            s = (0.75 * math.sin(w * i) + 0.56 * bite * math.sin(2 * w * i) +
                 0.38 * bite * math.sin(3 * w * i) + 0.24 * bite * math.sin(4 * w * i))
            buf[i] = s * env * vel_q * 0.26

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
            env = (i / atk) if i < atk else math.exp(-t * 1.9)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 2.2 * math.exp(-t * 3.6) * math.sin(2.756 * w * i)
            s = math.sin(w * i + mod) + 0.25 * math.sin(2.0 * w * i) * math.exp(-t * 3.0)
            buf[i] = s * env * vel_q * 0.33

    elif inst == 'choir':
        atk = max(1, int(0.11 * SR))
        rel = max(1, int(0.13 * SR))
        w1, w2 = w * 0.996, w * 1.004
        for i in range(n):
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.75 * (math.sin(w1 * i) + math.sin(w2 * i)) +
                 0.36 * (math.sin(2 * w1 * i) + math.sin(2 * w2 * i)) +
                 0.24 * math.sin(3 * w * i))
            buf[i] = s * 0.17 * env * vel_q

    _NOTE_CACHE[key] = buf
    return buf


_DRUM_CACHE = {}


def render_drum(kind, vel=1.0):
    vel_q = round(vel * 20) / 20.0
    key = (kind, vel_q)
    if key in _DRUM_CACHE:
        return _DRUM_CACHE[key]

    rng = random.Random(405 + hash(kind) % 997)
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

    elif kind == 'timpani':
        n = int(0.32 * SR)
        buf = array('d', [0.0]) * n
        phase = 0.0
        atk = max(1, int(0.004 * SR))
        for i in range(n):
            t = i * inv_sr
            f = 73.4 + 34.0 * math.exp(-t * 18.0)  # D2 imperial
            phase += TWO_PI * f * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            s = math.sin(phase) + 0.42 * math.sin(1.5 * phase) * math.exp(-t * 9.0)
            buf[i] = s * math.exp(-t * 6.8) * ramp * vel_q * 0.62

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

    elif kind == 'anvil':
        # Bigorna metálica da Forja absorvida por Mv Usurpador / Admin Central
        n = int(0.26 * SR)
        buf = array('d', [0.0]) * n
        atk = max(1, int(0.0020 * SR))
        for i in range(n):
            t = i * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            s = (0.55 * math.sin(TWO_PI * 740.0 * t) +
                 0.45 * math.sin(TWO_PI * 1110.0 * t) +
                 0.35 * math.sin(TWO_PI * 1645.0 * t) +
                 0.25 * math.sin(TWO_PI * 2390.0 * t))
            buf[i] = s * math.exp(-t * 12.5) * ramp * vel_q * 0.42

    elif kind == 'snare':
        n = int(0.15 * SR)
        buf = array('d', [0.0]) * n
        lp = 0.0
        atk = max(1, int(0.0016 * SR))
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
        n = int(0.14 * SR)
        buf = array('d', [0.0]) * n
        atk = max(1, int(0.003 * SR))
        for i in range(n):
            t = i * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            env = math.exp(-t * 22.0) * ramp
            s = math.sin(TWO_PI * 1320.0 * t) + 0.35 * math.sin(TWO_PI * 1980.0 * t)
            buf[i] = s * env * vel_q * 0.19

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

        # Suavização circular de fronteira (garante loopJump = 0.00000 sem clique!)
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

        return total / SR


# =============================================================================
# EPISÓDIO 4 — 1. ep4_santina_guerra.wav (108 BPM, 16 compassos, ~35.6s)
# Marcha da Fortaleza de Ferro — Portões, Distrito Central, Ala Leste & Escadaria
# =============================================================================
def build_ep4_santina_guerra():
    tb = TrackBuilder(bpm=108, total_steps=256, echo_ms=280, echo_wet=0.25)

    prog = [
        ('D2', ['D3', 'F3', 'A3']), ('D2', ['D3', 'F3', 'A3']),
        ('Bb1', ['Bb2', 'D3', 'F3']), ('A1', ['A2', 'C#3', 'E3']),
        ('G2', ['G3', 'Bb3', 'D4']), ('F2', ['F3', 'A3', 'C4']),
        ('E2', ['E3', 'G3', 'Bb3']), ('A1', ['A2', 'C#3', 'E3']),
        ('D2', ['D3', 'F3', 'A3']), ('F2', ['F3', 'A3', 'C4']),
        ('Bb1', ['Bb2', 'D3', 'F3']), ('G2', ['G3', 'Bb3', 'D4']),
        ('A1', ['A2', 'D3', 'F3']), ('Bb1', ['Bb2', 'D3', 'F3']),
        ('G2', ['G3', 'Bb3', 'D4']), ('A1', ['A2', 'C#3', 'E3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_chord('strings', ch, s, 16, vel=0.56, pan=-0.25)
        if bar >= 8:
            tb.add_chord('choir', [n[:-1] + str(int(n[-1]) + 1) for n in ch[:2]], s, 16, vel=0.38, pan=0.28)
        for st in (0, 6, 8, 12):
            tb.add_note('sub_bass', bass, s + st, 3.2 if st != 6 else 1.8, vel=0.84, pan=0.0)
        # Marcha militar imperial (caixa com rufo + tímpano)
        tb.add_drum('timpani', s + 0, vel=0.88, pan=-0.15)
        tb.add_drum('kick', s + 0, vel=0.72, pan=0.0)
        tb.add_drum('snare', s + 4, vel=0.62, pan=0.12)
        tb.add_drum('kick', s + 8, vel=0.76, pan=0.0)
        tb.add_drum('snare', s + 12, vel=0.68, pan=0.12)
        tb.add_drum('snare', s + 14, vel=0.45, pan=0.16)
        tb.add_drum('snare', s + 15, vel=0.52, pan=0.16)
        if bar % 2 == 1:
            tb.add_drum('timpani', s + 8, vel=0.72, pan=0.18)

    # Fanfarra marcial de metais (Parte A + resposta épica Parte B)
    mel = [
        # Parte A (Comp. 0–7)
        ('D4', 0, 6), ('F4', 6, 2), ('A4', 8, 6), ('G4', 14, 2),
        ('F4', 16, 4), ('E4', 20, 4), ('D4', 24, 8),
        ('Bb4', 32, 6), ('A4', 38, 2), ('G4', 40, 4), ('F4', 44, 4),
        ('E4', 48, 8), ('A4', 56, 8),
        ('G4', 64, 6), ('Bb4', 70, 2), ('D5', 72, 6), ('C5', 78, 2),
        ('A4', 80, 6), ('F4', 86, 2), ('C5', 88, 8),
        ('Bb4', 96, 4), ('A4', 100, 4), ('G4', 104, 4), ('F4', 108, 4),
        ('E4', 112, 12), ('A4', 124, 4),
        # Parte B (Comp. 8–15 — Cidade Dividida em Guerra)
        ('D5', 128, 6), ('A4', 134, 2), ('F4', 136, 4), ('A4', 140, 4),
        ('C5', 144, 6), ('A4', 150, 2), ('F4', 152, 8),
        ('D5', 160, 6), ('C5', 166, 2), ('Bb4', 168, 4), ('A4', 172, 4),
        ('G4', 176, 6), ('A4', 182, 2), ('Bb4', 184, 8),
        ('A4', 192, 4), ('D5', 196, 4), ('F5', 200, 8),
        ('E5', 208, 4), ('D5', 212, 4), ('Bb4', 216, 8),
        ('G4', 224, 4), ('A4', 228, 4), ('Bb4', 232, 4), ('D5', 236, 4),
        ('C#5', 240, 12), ('A4', 252, 4),
    ]
    for n, st, du in mel:
        tb.add_note('brass', n, st, du, vel=0.80, pan=0.12)
        if st >= 128:
            tb.add_note('strings', n, st, du, vel=0.44, pan=-0.22)

    return tb


# =============================================================================
# EPISÓDIO 4 — 2. ep4_catacumbas_execucao.wav (84 BPM, 12 compassos, ~34.3s)
# Catacumbas de Santina, Ponte & A Sentença do Descarte (Sombrio / Fúnebre)
# =============================================================================
def build_ep4_catacumbas_execucao():
    tb = TrackBuilder(bpm=84, total_steps=192, echo_ms=340, echo_wet=0.33)

    prog = [
        ('C#2', ['C#3', 'E3', 'G#3']), ('C#2', ['C#3', 'E3', 'G#3']),
        ('A1', ['A2', 'C#3', 'E3']), ('G#1', ['G#2', 'B2', 'D#3']),
        ('F#1', ['F#2', 'A2', 'C#3']), ('A1', ['A2', 'C#3', 'E3']),
        ('D#2', ['D#3', 'F#3', 'A3']), ('G#1', ['G#2', 'C3', 'D#3']),
        ('C#2', ['C#3', 'E3', 'G#3']), ('F#1', ['F#2', 'A2', 'C#3']),
        ('A1', ['A2', 'C#3', 'E3']), ('G#1', ['G#2', 'C3', 'D#3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_chord('organ', ch, s, 16, vel=0.52, pan=-0.22)
        tb.add_chord('strings', ch, s, 16, vel=0.45, pan=0.25)
        tb.add_note('sub_bass', bass, s, 14, vel=0.76, pan=0.0)
        # Batimento cardíaco fúnebre + sino distante
        tb.add_drum('heartbeat', s + 0, vel=0.78, pan=0.0)
        tb.add_drum('heartbeat', s + 3, vel=0.44, pan=0.0)
        if bar % 2 == 0:
            tb.add_note('bell', ch[0][:-1] + '5', s + 0, 12, vel=0.40, pan=-0.38)
        # Cravo ameaçador (eco do Grimório nas catacumbas)
        arp = [ch[0], ch[1], ch[2], ch[1], ch[2], ch[0], ch[2], ch[1]]
        for idx, an in enumerate(arp):
            tb.add_note('harpsichord', an, s + idx * 2, 1.8, vel=0.42, pan=0.34 if idx % 2 else -0.30)

    mel = [
        ('G#4', 8, 8), ('E4', 16, 6), ('F#4', 22, 2), ('G#4', 24, 8),
        ('A4', 32, 6), ('G#4', 38, 2), ('F#4', 40, 8), ('D#4', 48, 12),
        ('C#4', 64, 6), ('E4', 70, 2), ('F#4', 72, 8), ('E4', 80, 6), ('C#4', 86, 10),
        ('D#4', 96, 6), ('F#4', 102, 2), ('A4', 104, 8), ('G#4', 112, 14),
        ('C#5', 128, 6), ('B4', 134, 2), ('G#4', 136, 8),
        ('A4', 144, 6), ('F#4', 150, 10),
        ('E4', 160, 6), ('D#4', 166, 2), ('C#4', 168, 8), ('G#4', 176, 14),
    ]
    for n, st, du in mel:
        tb.add_note('flute', n, st, du, vel=0.64, pan=-0.10)

    return tb


# =============================================================================
# EPISÓDIO 4 — 3. ep4_batalha_coalizao.wav (150 BPM, 16 comp. A+B, ~25.6s)
# Batalha Campal da Coalizão (8 Heróis + 6 Variantes vs. Império de Santina)
# =============================================================================
def build_ep4_batalha_coalizao():
    tb = TrackBuilder(bpm=150, total_steps=256, echo_ms=190, echo_wet=0.20)

    prog = [
        # Parte A (Comp. 0–7)
        ('A1', ['A2', 'C3', 'E3']), ('F1', ['F2', 'A2', 'C3']),
        ('G1', ['G2', 'B2', 'D3']), ('E1', ['E2', 'G#2', 'B2']),
        ('A1', ['A2', 'C3', 'E3']), ('D2', ['D3', 'F3', 'A3']),
        ('E1', ['E2', 'G#2', 'B2']), ('A1', ['A2', 'C3', 'E3']),
        # Parte B (Comp. 8–15 — Investida das Variantes)
        ('F1', ['F2', 'A2', 'C3']), ('G1', ['G2', 'B2', 'D3']),
        ('E1', ['E2', 'G2', 'B2']), ('A1', ['A2', 'C3', 'E3']),
        ('D2', ['D3', 'F3', 'A3']), ('F1', ['F2', 'A2', 'C3']),
        ('G1', ['G2', 'B2', 'D3']), ('E1', ['E2', 'G#2', 'B2']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_chord('strings', ch, s, 16, vel=0.50, pan=-0.30)
        # Baixo galopante em colcheias
        oct_hi = bass[:-1] + str(int(bass[-1]) + 1)
        for st in range(0, 16, 2):
            bn = oct_hi if st % 4 == 2 else bass
            tb.add_note('acid_bass', bn, s + st, 1.7, vel=0.78, pan=0.0)
        # Bateria de guerra campal
        for st in (0, 6, 8, 10):
            tb.add_drum('kick', s + st, vel=0.84, pan=0.0)
        for st in (4, 12):
            tb.add_drum('snare', s + st, vel=0.80, pan=0.10)
        for st in range(0, 16, 2):
            tb.add_drum('hat', s + st, vel=0.52 if st % 4 == 0 else 0.34, pan=-0.22)
        if bar in (7, 15):
            tb.add_drum('tom', s + 12, vel=0.76, pan=-0.25)
            tb.add_drum('tom', s + 14, vel=0.82, pan=0.25)

    mel = [
        # Parte A — Fanfarra heroica de assalto
        ('E5', 0, 3), ('E5', 3, 1), ('A5', 4, 4), ('G5', 8, 2), ('E5', 10, 2), ('D5', 12, 4),
        ('C5', 16, 4), ('D5', 20, 4), ('E5', 24, 6), ('C5', 30, 2),
        ('D5', 32, 4), ('E5', 36, 2), ('G5', 38, 2), ('F5', 40, 4), ('D5', 44, 4),
        ('E5', 48, 8), ('B4', 56, 4), ('E5', 60, 4),
        ('A5', 64, 4), ('G5', 68, 2), ('E5', 70, 2), ('C5', 72, 4), ('E5', 76, 4),
        ('F5', 80, 4), ('G5', 84, 4), ('A5', 88, 8),
        ('G#5', 96, 4), ('E5', 100, 4), ('B5', 104, 4), ('G#5', 108, 4),
        ('A5', 112, 12), ('E5', 124, 4),
        # Parte B — Clímax das 6 Variantes Aliadas
        ('F5', 128, 4), ('A5', 132, 4), ('C6', 136, 4), ('A5', 140, 4),
        ('B5', 144, 4), ('G5', 148, 4), ('D5', 152, 8),
        ('E5', 160, 4), ('G5', 164, 4), ('B5', 168, 4), ('G5', 172, 4),
        ('A5', 176, 6), ('G5', 182, 2), ('E5', 184, 8),
        ('D5', 192, 4), ('F5', 196, 4), ('A5', 200, 4), ('G5', 204, 4),
        ('F5', 208, 4), ('E5', 212, 4), ('C5', 216, 8),
        ('D5', 224, 4), ('G5', 228, 4), ('B5', 232, 8),
        ('G#5', 240, 6), ('E5', 246, 2), ('B5', 248, 8),
    ]
    for n, st, du in mel:
        tb.add_note('brass', n, st, du, vel=0.76, pan=0.18)
        tb.add_note('guitar', n, st, du, vel=0.62, pan=-0.20)

    return tb


# =============================================================================
# EPISÓDIO 4 — 4. ep4_boss_mv_usurpador.wav (156 BPM, 16 comp. A+B, ~24.6s)
# Chefe Cap. 2: Mv, o Usurpador (Órgão do Grimório + Bigorna da Forja Roubada)
# =============================================================================
def build_ep4_boss_mv_usurpador():
    tb = TrackBuilder(bpm=156, total_steps=256, echo_ms=185, echo_wet=0.22)

    prog = [
        # Parte A (Mi menor com trítono Bb)
        ('E1', ['E2', 'G2', 'B2']), ('C2', ['C3', 'E3', 'G3']),
        ('A1', ['A2', 'C3', 'E3']), ('B1', ['B2', 'D#3', 'F#3']),
        ('E1', ['E2', 'G2', 'B2']), ('Bb1', ['Bb2', 'D3', 'F3']),
        ('A1', ['A2', 'C3', 'E3']), ('B1', ['B2', 'D#3', 'F#3']),
        # Parte B (Assalto do Usurpador)
        ('G1', ['G2', 'B2', 'D3']), ('F#1', ['F#2', 'A2', 'C3']),
        ('E1', ['E2', 'G2', 'B2']), ('C2', ['C3', 'E3', 'G3']),
        ('A1', ['A2', 'C3', 'E3']), ('F#1', ['F#2', 'A2', 'C3']),
        ('B1', ['B2', 'D#3', 'F#3']), ('B1', ['B2', 'D#3', 'F#3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_chord('organ', ch, s, 16, vel=0.70, pan=-0.28)
        # Cravo frenético em semicolcheias
        arp_notes = [ch[0], ch[2], ch[1], ch[2]] * 4
        for idx, an in enumerate(arp_notes):
            hi = an[:-1] + str(int(an[-1]) + 1)
            tb.add_note('harpsichord', hi, s + idx, 0.9, vel=0.46, pan=0.35 if idx % 2 else -0.35)
        # Baixo ácido agressivo
        for st in range(0, 16, 2):
            tb.add_note('acid_bass', bass, s + st, 1.5, vel=0.82, pan=0.0)
        # Percussão + Bigorna da Forja (marca registrada de Medeiros absorvida por Mv!)
        for st in (0, 3, 6, 8, 11):
            tb.add_drum('kick', s + st, vel=0.84, pan=0.0)
        for st in (4, 12):
            tb.add_drum('snare', s + st, vel=0.82, pan=0.10)
        if bar % 2 == 0:
            tb.add_drum('anvil', s + 0, vel=0.72, pan=-0.30)
            tb.add_drum('anvil', s + 8, vel=0.60, pan=0.30)
        else:
            tb.add_drum('anvil', s + 12, vel=0.78, pan=0.25)
        for st in range(0, 16, 2):
            tb.add_drum('hat', s + st, vel=0.45, pan=-0.22)

    mel = [
        # Motivo sinistro do Usurpador (Órgão + Guitarra)
        ('E5', 0, 3), ('G5', 3, 1), ('F#5', 4, 2), ('E5', 6, 2), ('B4', 8, 4), ('E5', 12, 4),
        ('G5', 16, 4), ('E5', 20, 4), ('C5', 24, 8),
        ('A4', 32, 3), ('C5', 35, 1), ('E5', 36, 4), ('D5', 40, 4), ('C5', 44, 4),
        ('B4', 48, 6), ('D#5', 54, 2), ('F#5', 56, 8),
        ('E5', 64, 4), ('G5', 68, 4), ('B5', 72, 4), ('A5', 76, 4),
        ('Bb5', 80, 6), ('A5', 86, 2), ('F5', 88, 8),
        ('E5', 96, 4), ('C5', 100, 4), ('A4', 104, 4), ('C5', 108, 4),
        ('B4', 112, 8), ('D#5', 120, 4), ('F#5', 124, 4),
        # Parte B — Declaração "Senhor do Multiverso"
        ('G5', 128, 4), ('F#5', 132, 2), ('E5', 134, 2), ('D5', 136, 4), ('G5', 140, 4),
        ('F#5', 144, 4), ('E5', 148, 2), ('D#5', 150, 2), ('C5', 152, 8),
        ('B4', 160, 4), ('E5', 164, 4), ('G5', 168, 4), ('B5', 172, 4),
        ('C6', 176, 6), ('B5', 182, 2), ('G5', 184, 8),
        ('A5', 192, 4), ('G5', 196, 4), ('E5', 200, 4), ('C5', 204, 4),
        ('F#5', 208, 4), ('A5', 212, 4), ('C6', 216, 8),
        ('B5', 224, 6), ('A5', 230, 2), ('F#5', 232, 4), ('D#5', 236, 4),
        ('B4', 240, 4), ('D#5', 244, 4), ('F#5', 248, 4), ('B5', 252, 4),
    ]
    for n, st, du in mel:
        tb.add_note('guitar', n, st, du, vel=0.78, pan=0.16)
        tb.add_note('organ', n, st, du, vel=0.52, pan=-0.18)

    return tb


# =============================================================================
# EPISÓDIO 4 — 5. ep4_boss_arquiteto_trono.wav (148 BPM, 16 comp. A+B, ~25.9s)
# Chefe Final Ep. 4: O Arquiteto no Trono de Santina (Coral + Matriz Cristalina)
# =============================================================================
def build_ep4_boss_arquiteto_trono():
    tb = TrackBuilder(bpm=148, total_steps=256, echo_ms=220, echo_wet=0.26)

    prog = [
        # Parte A (Si menor imperial)
        ('B1', ['B2', 'D3', 'F#3']), ('G1', ['G2', 'B2', 'D3']),
        ('E1', ['E2', 'G2', 'B2']), ('F#1', ['F#2', 'A#2', 'C#3']),
        ('B1', ['B2', 'D3', 'F#3']), ('A1', ['A2', 'C#3', 'E3']),
        ('G1', ['G2', 'B2', 'D3']), ('F#1', ['F#2', 'A#2', 'C#3']),
        # Parte B (Majestade Cósmica + Interferência de Mv)
        ('D2', ['D3', 'F#3', 'A3']), ('A1', ['A2', 'C#3', 'E3']),
        ('B1', ['B2', 'D3', 'F#3']), ('F#1', ['F#2', 'A2', 'C#3']),
        ('G1', ['G2', 'B2', 'D3']), ('E1', ['E2', 'G2', 'B2']),
        ('C#2', ['C#3', 'E3', 'G3']), ('F#1', ['F#2', 'A#2', 'C#3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        hi_ch = [n[:-1] + str(int(n[-1]) + 1) for n in ch]
        tb.add_chord('choir', hi_ch, s, 16, vel=0.68, pan=0.0)
        tb.add_chord('strings', ch, s, 16, vel=0.56, pan=-0.26)
        # Arpejo geométrico do Arquiteto
        for idx in range(0, 16, 2):
            cn = hi_ch[idx // 2 % 3]
            tb.add_note('crystal_arp', cn, s + idx, 1.8, vel=0.50, pan=0.38 if idx % 4 == 0 else -0.38)
        for st in (0, 4, 6, 8, 12, 14):
            tb.add_note('sub_bass', bass, s + st, 1.8, vel=0.84, pan=0.0)
        # Bateria imperial com tímpanos
        tb.add_drum('timpani', s + 0, vel=0.78, pan=-0.20)
        for st in (0, 6, 8, 14):
            tb.add_drum('kick', s + st, vel=0.82, pan=0.0)
        for st in (4, 12):
            tb.add_drum('snare', s + st, vel=0.78, pan=0.12)
        for st in range(0, 16, 2):
            tb.add_drum('hat', s + st, vel=0.42, pan=0.24)

    mel = [
        # Parte A
        ('F#5', 0, 6), ('D5', 6, 2), ('B4', 8, 4), ('F#5', 12, 4),
        ('G5', 16, 6), ('F#5', 22, 2), ('D5', 24, 8),
        ('E5', 32, 4), ('G5', 36, 4), ('B5', 40, 4), ('G5', 44, 4),
        ('F#5', 48, 8), ('C#5', 56, 4), ('A#4', 60, 4),
        ('B4', 64, 4), ('D5', 68, 4), ('F#5', 72, 4), ('B5', 76, 4),
        ('A5', 80, 6), ('F#5', 86, 2), ('E5', 88, 8),
        ('G5', 96, 4), ('F#5', 100, 4), ('D5', 104, 4), ('B4', 108, 4),
        ('C#5', 112, 8), ('F#5', 120, 8),
        # Parte B
        ('A5', 128, 6), ('F#5', 134, 2), ('D5', 136, 8),
        ('E5', 144, 6), ('C#5', 150, 2), ('A4', 152, 8),
        ('B4', 160, 4), ('D5', 164, 4), ('F#5', 168, 4), ('B5', 172, 4),
        ('A5', 176, 6), ('F#5', 182, 2), ('C#5', 184, 8),
        ('G5', 192, 4), ('B5', 196, 4), ('D6', 200, 4), ('B5', 204, 4),
        ('G5', 208, 4), ('E5', 212, 4), ('B4', 216, 8),
        ('C#5', 224, 4), ('E5', 228, 4), ('G5', 232, 4), ('A#5', 236, 4),
        ('F#5', 240, 12), ('A#5', 252, 4),
    ]
    for n, st, du in mel:
        tb.add_note('brass', n, st, du, vel=0.78, pan=0.14)
        tb.add_note('synth_lead', n, st, du, vel=0.45, pan=-0.16)

    return tb


# =============================================================================
# EPISÓDIO 5 — 6. ep5_sesc_convergente.wav (98 BPM, 16 comp. A+B, ~39.2s)
# Pátio Entre as Estrelas — Sesc Convergente flutuando no Vazio Branco/Violeta
# =============================================================================
def build_ep5_sesc_convergente():
    tb = TrackBuilder(bpm=98, total_steps=256, echo_ms=320, echo_wet=0.34)

    prog = [
        # Parte A (Nostalgia do Sesc no espaço)
        ('G2', ['G3', 'B3', 'D4']), ('F#2', ['F#3', 'A3', 'D4']),
        ('E2', ['E3', 'G3', 'B3']), ('C2', ['C3', 'E3', 'G3', 'B3']),
        ('A1', ['A2', 'C3', 'E3', 'G3']), ('D2', ['D3', 'F#3', 'A3']),
        ('G2', ['G3', 'B3', 'D4']), ('D2', ['D3', 'F#3', 'A3']),
        # Parte B (Pétalas do Ipê Amarelo no Cosmo)
        ('C2', ['C3', 'E3', 'G3', 'B3']), ('B1', ['B2', 'D3', 'F#3', 'A3']),
        ('A1', ['A2', 'C3', 'E3', 'G3']), ('G2', ['G3', 'B3', 'D4']),
        ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F#3', 'A3']),
        ('E2', ['E3', 'G3', 'B3']), ('D2', ['D3', 'F#3', 'A3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_chord('holo_pad', ch, s, 16, vel=0.58, pan=-0.18)
        tb.add_note('sub_bass', bass, s, 14, vel=0.64, pan=0.0)
        # Harpa solar + arpejo cristalino de estrelas
        arp = [ch[0], ch[1], ch[2], ch[1], ch[2], ch[0], ch[1], ch[2]]
        for idx, an in enumerate(arp):
            tb.add_note('harp', an, s + idx * 2, 2.5, vel=0.52, pan=0.32 if idx % 2 else -0.28)
        if bar % 2 == 1:
            star = ch[2][:-1] + str(int(ch[2][-1]) + 1)
            tb.add_note('crystal_arp', star, s + 4, 4, vel=0.42, pan=0.45)
            tb.add_note('bell', star, s + 12, 4, vel=0.30, pan=-0.45)

    mel = [
        # Parte A — Flauta & Piano Elétrico (eco luminoso de Midday at the Plaza)
        ('B4', 0, 6), ('D5', 6, 2), ('G5', 8, 6), ('F#5', 14, 2),
        ('D5', 16, 8), ('A4', 24, 8),
        ('B4', 32, 6), ('G4', 38, 2), ('B4', 40, 4), ('D5', 44, 4),
        ('E5', 48, 12), ('D5', 60, 4),
        ('C5', 64, 6), ('B4', 70, 2), ('A4', 72, 4), ('C5', 76, 4),
        ('D5', 80, 6), ('E5', 86, 2), ('F#5', 88, 8),
        ('G5', 96, 8), ('D5', 104, 8),
        ('A4', 112, 12), ('B4', 124, 4),
        # Parte B — Memórias dos 3 Selos
        ('E5', 128, 6), ('G5', 134, 2), ('F#5', 136, 4), ('E5', 140, 4),
        ('D5', 144, 6), ('B4', 150, 2), ('F#5', 152, 8),
        ('E5', 160, 6), ('C5', 166, 2), ('A4', 168, 4), ('C5', 172, 4),
        ('B4', 176, 8), ('G4', 184, 8),
        ('C5', 192, 4), ('E5', 196, 4), ('G5', 200, 8),
        ('F#5', 208, 4), ('D5', 212, 4), ('A5', 216, 8),
        ('G5', 224, 6), ('E5', 230, 2), ('B4', 232, 8),
        ('A4', 240, 8), ('D5', 248, 8),
    ]
    for n, st, du in mel:
        tb.add_note('flute', n, st, du, vel=0.66, pan=-0.08)
        tb.add_note('epiano', n, st, du, vel=0.46, pan=0.14)

    return tb


# =============================================================================
# EPISÓDIO 5 — 7. ep5_sentinelas_omega.wav (152 BPM, 16 comp. A+B, ~25.3s)
# Combate nos 3 Selos da Memória — Sentinelas Ômega & Espectros do Reset
# =============================================================================
def build_ep5_sentinelas_omega():
    tb = TrackBuilder(bpm=152, total_steps=256, echo_ms=190, echo_wet=0.22)

    prog = [
        ('F#1', ['F#2', 'A2', 'C#3']), ('D2', ['D3', 'F#3', 'A3']),
        ('E2', ['E3', 'G#3', 'B3']), ('C#2', ['C#3', 'E3', 'G#3']),
        ('F#1', ['F#2', 'A2', 'C#3']), ('B1', ['B2', 'D3', 'F#3']),
        ('C#2', ['C#3', 'E#3', 'G#3']), ('F#1', ['F#2', 'A2', 'C#3']),
        ('D2', ['D3', 'F#3', 'A3']), ('E2', ['E3', 'G#3', 'B3']),
        ('F#1', ['F#2', 'A2', 'C#3']), ('A1', ['A2', 'C#3', 'E3']),
        ('B1', ['B2', 'D3', 'F#3']), ('D2', ['D3', 'F#3', 'A3']),
        ('C#2', ['C#3', 'E#3', 'G#3']), ('C#2', ['C#3', 'E#3', 'G#3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        hi_ch = [n[:-1] + str(int(n[-1]) + 1) for n in ch]
        tb.add_chord('holo_pad', ch, s, 16, vel=0.46, pan=-0.26)
        for idx in range(0, 16, 2):
            tb.add_note('crystal_arp', hi_ch[idx // 2 % 3], s + idx, 1.5, vel=0.48, pan=0.36 if idx % 4 else -0.36)
        for st in range(0, 16, 2):
            tb.add_note('acid_bass', bass, s + st, 1.5, vel=0.80, pan=0.0)
        for st in (0, 6, 8, 10):
            tb.add_drum('kick', s + st, vel=0.82, pan=0.0)
        for st in (4, 12):
            tb.add_drum('snare', s + st, vel=0.78, pan=0.10)
        for st in range(0, 16, 2):
            tb.add_drum('hat', s + st, vel=0.46, pan=-0.20)
        if bar % 4 == 0:
            tb.add_drum('radar', s + 2, vel=0.48, pan=0.40)

    mel = [
        ('C#5', 0, 3), ('F#5', 3, 1), ('A5', 4, 4), ('G#5', 8, 4), ('F#5', 12, 4),
        ('D5', 16, 4), ('F#5', 20, 4), ('A5', 24, 8),
        ('G#5', 32, 4), ('E5', 36, 4), ('B5', 40, 4), ('G#5', 44, 4),
        ('C#5', 48, 8), ('E5', 56, 4), ('G#5', 60, 4),
        ('F#5', 64, 4), ('A5', 68, 4), ('C#6', 72, 4), ('A5', 76, 4),
        ('B5', 80, 6), ('A5', 86, 2), ('F#5', 88, 8),
        ('G#5', 96, 4), ('E#5', 100, 4), ('C#5', 104, 4), ('G#5', 108, 4),
        ('F#5', 112, 12), ('C#5', 124, 4),
        # Parte B
        ('D5', 128, 4), ('F#5', 132, 4), ('A5', 136, 4), ('B5', 140, 4),
        ('G#5', 144, 4), ('B5', 148, 4), ('E5', 152, 8),
        ('F#5', 160, 4), ('A5', 164, 4), ('C#6', 168, 8),
        ('E5', 176, 4), ('A5', 180, 4), ('C#6', 184, 4), ('B5', 188, 4),
        ('B5', 192, 4), ('A5', 196, 4), ('F#5', 200, 4), ('D5', 204, 4),
        ('F#5', 208, 4), ('A5', 212, 4), ('D6', 216, 8),
        ('C#6', 224, 6), ('B5', 230, 2), ('G#5', 232, 8),
        ('E#5', 240, 4), ('G#5', 244, 4), ('C#6', 248, 8),
    ]
    for n, st, du in mel:
        tb.add_note('synth_lead', n, st, du, vel=0.74, pan=0.14)
        tb.add_note('guitar', n, st, du, vel=0.52, pan=-0.18)

    return tb


# =============================================================================
# EPISÓDIO 5 — 8. ep5_boss_arquiteto_supremo.wav (158 BPM, 16 comp. A+B, ~24.3s)
# Chefe Penúltimo: O Arquiteto Supremo + Intervenção de O Vigia
# =============================================================================
def build_ep5_boss_arquiteto_supremo():
    tb = TrackBuilder(bpm=158, total_steps=256, echo_ms=195, echo_wet=0.25)

    prog = [
        ('C2', ['C3', 'Eb3', 'G3']), ('Ab1', ['Ab2', 'C3', 'Eb3']),
        ('F1', ['F2', 'Ab2', 'C3']), ('G1', ['G2', 'B2', 'D3']),
        ('C2', ['C3', 'Eb3', 'G3']), ('Bb1', ['Bb2', 'D3', 'F3']),
        ('Ab1', ['Ab2', 'C3', 'Eb3']), ('G1', ['G2', 'B2', 'D3']),
        # Parte B — Intervenção de O Vigia (Brilho em Eb Maior -> G7)
        ('Eb2', ['Eb3', 'G3', 'Bb3']), ('Bb1', ['Bb2', 'D3', 'F3']),
        ('C2', ['C3', 'Eb3', 'G3']), ('G1', ['G2', 'Bb2', 'D3']),
        ('Ab1', ['Ab2', 'C3', 'Eb3']), ('F1', ['F2', 'Ab2', 'C3']),
        ('D2', ['D3', 'F3', 'Ab3']), ('G1', ['G2', 'B2', 'D3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        hi_ch = [n[:-1] + str(int(n[-1]) + 1) for n in ch]
        tb.add_chord('choir', hi_ch, s, 16, vel=0.74, pan=0.0)
        tb.add_chord('strings', ch, s, 16, vel=0.54, pan=-0.26)
        # Matriz cristalina acelerada em semicolcheias
        for idx in range(16):
            cn = hi_ch[idx % 3]
            tb.add_note('crystal_arp', cn, s + idx, 0.9, vel=0.44, pan=0.42 if idx % 2 else -0.42)
        for st in range(0, 16, 2):
            tb.add_note('acid_bass', bass, s + st, 1.5, vel=0.84, pan=0.0)
        # Pedal duplo épico
        for st in (0, 2, 6, 8, 10, 14):
            tb.add_drum('kick', s + st, vel=0.82, pan=0.0)
        for st in (4, 12):
            tb.add_drum('snare', s + st, vel=0.84, pan=0.10)
        tb.add_drum('timpani', s + 0, vel=0.72, pan=-0.22)
        for st in range(0, 16, 2):
            tb.add_drum('hat', s + st, vel=0.44, pan=0.22)

    mel = [
        ('G5', 0, 4), ('C6', 4, 4), ('Bb5', 8, 2), ('G5', 10, 2), ('Eb5', 12, 4),
        ('Ab5', 16, 6), ('G5', 22, 2), ('Eb5', 24, 8),
        ('F5', 32, 4), ('Ab5', 36, 4), ('C6', 40, 4), ('Ab5', 44, 4),
        ('G5', 48, 8), ('D5', 56, 4), ('B4', 60, 4),
        ('C5', 64, 4), ('Eb5', 68, 4), ('G5', 72, 4), ('C6', 76, 4),
        ('Bb5', 80, 6), ('G5', 86, 2), ('F5', 88, 8),
        ('Ab5', 96, 4), ('G5', 100, 4), ('Eb5', 104, 4), ('C5', 108, 4),
        ('D5', 112, 6), ('F5', 118, 2), ('G5', 120, 8),
        # Parte B
        ('Bb5', 128, 6), ('G5', 134, 2), ('Eb5', 136, 8),
        ('F5', 144, 4), ('Bb5', 148, 4), ('D6', 152, 8),
        ('C6', 160, 4), ('Bb5', 164, 4), ('G5', 168, 4), ('Eb5', 172, 4),
        ('G5', 176, 6), ('F5', 182, 2), ('D5', 184, 8),
        ('Ab5', 192, 4), ('C6', 196, 4), ('Eb6', 200, 4), ('C6', 204, 4),
        ('Ab5', 208, 4), ('F5', 212, 4), ('C5', 216, 8),
        ('D5', 224, 4), ('F5', 228, 4), ('Ab5', 232, 4), ('B5', 236, 4),
        ('G5', 240, 8), ('B5', 248, 4), ('D6', 252, 4),
    ]
    for n, st, du in mel:
        tb.add_note('brass', n, st, du, vel=0.78, pan=0.14)
        tb.add_note('guitar', n, st, du, vel=0.62, pan=-0.16)

    return tb


# =============================================================================
# EPISÓDIO 5 — 9. ep5_boss_mv_admin_supremo.wav (162 BPM, 16 comp. A+B, ~23.7s)
# CHEFE FINAL SUPREMO (Fases 1–5): Mv, Administrador Central do Multiverso
# =============================================================================
def build_ep5_boss_mv_admin_supremo():
    tb = TrackBuilder(bpm=162, total_steps=256, echo_ms=180, echo_wet=0.24)

    prog = [
        # Parte A (Ré menor apocalíptico com acorde napolitano Eb)
        ('D1', ['D2', 'F2', 'A2']), ('Bb1', ['Bb2', 'D3', 'F3']),
        ('G1', ['G2', 'Bb2', 'D3']), ('A1', ['A2', 'C#3', 'E3']),
        ('D1', ['D2', 'F2', 'A2']), ('Eb2', ['Eb3', 'G3', 'Bb3']),
        ('G1', ['G2', 'Bb2', 'D3']), ('A1', ['A2', 'C#3', 'E3']),
        # Parte B (Exclusão do Sistema — Coral & Órgão Monumentais)
        ('Bb1', ['Bb2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3']),
        ('D2', ['D3', 'F3', 'A3']), ('F1', ['F2', 'A2', 'C3']),
        ('G1', ['G2', 'Bb2', 'D3']), ('E1', ['E2', 'G2', 'Bb2']),
        ('A1', ['A2', 'C#3', 'E3']), ('A1', ['A2', 'C#3', 'E3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        hi_ch = [n[:-1] + str(int(n[-1]) + 1) for n in ch]
        tb.add_chord('organ', ch, s, 16, vel=0.76, pan=-0.25)
        tb.add_chord('choir', hi_ch, s, 16, vel=0.72, pan=0.25)
        # Arpejo apocalíptico cravo + cristal (Grimório + Geometria do Arquiteto fundidos!)
        for idx in range(16):
            cn = hi_ch[idx % 3]
            inst = 'harpsichord' if idx % 2 == 0 else 'crystal_arp'
            tb.add_note(inst, cn, s + idx, 0.9, vel=0.45, pan=0.40 if idx % 2 else -0.40)
        for st in range(0, 16, 2):
            tb.add_note('acid_bass', bass, s + st, 1.4, vel=0.86, pan=0.0)
        # Bateria implacável + bigorna divina
        for st in (0, 2, 6, 8, 10, 14):
            tb.add_drum('kick', s + st, vel=0.86, pan=0.0)
        for st in (4, 12):
            tb.add_drum('snare', s + st, vel=0.85, pan=0.10)
        if bar % 2 == 0:
            tb.add_drum('anvil', s + 0, vel=0.66, pan=-0.28)
        else:
            tb.add_drum('anvil', s + 8, vel=0.66, pan=0.28)
        for st in range(0, 16, 2):
            tb.add_drum('hat', s + st, vel=0.44, pan=-0.20)

    mel = [
        # Parte A — Tema Apocalíptico do Administrador
        ('D5', 0, 2), ('F5', 2, 2), ('A5', 4, 4), ('G5', 8, 2), ('F5', 10, 2), ('E5', 12, 4),
        ('F5', 16, 4), ('D5', 20, 4), ('Bb4', 24, 4), ('F5', 28, 4),
        ('G5', 32, 4), ('Bb5', 36, 4), ('A5', 40, 4), ('G5', 44, 4),
        ('E5', 48, 6), ('C#5', 54, 2), ('A4', 56, 4), ('A5', 60, 4),
        ('D5', 64, 2), ('E5', 66, 2), ('F5', 68, 4), ('A5', 72, 4), ('D6', 76, 4),
        ('Eb6', 80, 6), ('D6', 86, 2), ('Bb5', 88, 8),
        ('G5', 96, 4), ('A5', 100, 4), ('Bb5', 104, 4), ('G5', 108, 4),
        ('A5', 112, 8), ('C#6', 120, 4), ('E6', 124, 4),
        # Parte B — Clímax das 5 Fases
        ('D6', 128, 6), ('Bb5', 134, 2), ('F5', 136, 8),
        ('E5', 144, 4), ('G5', 148, 4), ('C6', 152, 8),
        ('D6', 160, 4), ('C6', 164, 4), ('A5', 168, 4), ('F5', 172, 4),
        ('A5', 176, 6), ('G5', 182, 2), ('F5', 184, 8),
        ('G5', 192, 4), ('Bb5', 196, 4), ('D6', 200, 4), ('Bb5', 204, 4),
        ('Bb5', 208, 4), ('G5', 212, 4), ('E5', 216, 8),
        ('A5', 224, 4), ('G5', 228, 4), ('E5', 232, 4), ('C#5', 236, 4),
        ('A4', 240, 4), ('C#5', 244, 4), ('E5', 248, 4), ('A5', 252, 4),
    ]
    for n, st, du in mel:
        tb.add_note('guitar', n, st, du, vel=0.80, pan=0.14)
        tb.add_note('brass', n, st, du, vel=0.64, pan=-0.14)

    return tb


# =============================================================================
# EPISÓDIO 5 — 10. ep5_duelo_final_dz_mv.wav (156 BPM, 16 comp. A+B, ~24.6s)
# FASE 6/6: O GUARDIÃO CONTRA O ADMINISTRADOR — Duelo Final 1v1 Dz [1] vs. Mv
# =============================================================================
def build_ep5_duelo_final_dz_mv():
    tb = TrackBuilder(bpm=156, total_steps=256, echo_ms=200, echo_wet=0.25)

    prog = [
        # Parte A — Confronto Trágico (Mi menor)
        ('E1', ['E2', 'G2', 'B2']), ('C2', ['C3', 'E3', 'G3']),
        ('D2', ['D3', 'F#3', 'A3']), ('B1', ['B2', 'D3', 'F#3']),
        ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F#3', 'A3']),
        ('E1', ['E2', 'G2', 'B2']), ('B1', ['B2', 'D#3', 'F#3']),
        # Parte B — Ascensão da Coroa de 7 Pontas (Modulação para Sol Maior!)
        ('G1', ['G2', 'B2', 'D3']), ('D2', ['D3', 'F#3', 'A3']),
        ('E1', ['E2', 'G2', 'B2']), ('C2', ['C3', 'E3', 'G3']),
        ('G1', ['G2', 'B2', 'D3']), ('D2', ['D3', 'F#3', 'A3']),
        ('C2', ['C3', 'E3', 'G3']), ('B1', ['B2', 'D#3', 'F#3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        hi_ch = [n[:-1] + str(int(n[-1]) + 1) for n in ch]
        tb.add_chord('strings', hi_ch, s, 16, vel=0.62, pan=0.0)
        if bar >= 8:
            tb.add_chord('choir', hi_ch, s, 16, vel=0.66, pan=0.0)
        for st in range(0, 16, 2):
            tb.add_note('sub_bass', bass, s + st, 1.6, vel=0.84, pan=0.0)
        # Bateria emocional de duelo final
        for st in (0, 6, 8, 10):
            tb.add_drum('kick', s + st, vel=0.84, pan=0.0)
        for st in (4, 12):
            tb.add_drum('snare', s + st, vel=0.82, pan=0.08)
        for st in range(0, 16, 2):
            tb.add_drum('hat', s + st, vel=0.44, pan=-0.18)
        if bar in (7, 15):
            tb.add_drum('tom', s + 12, vel=0.80, pan=-0.25)
            tb.add_drum('tom', s + 14, vel=0.85, pan=0.25)

    # Diálogo estéreo na Parte A: Mv (Esquerda, Órgão+Guitarra) vs. Dz (Direita, Brass+Synth)
    mv_lines = [
        ('B4', 0, 4), ('E5', 4, 4), ('G5', 8, 4), ('F#5', 12, 4),
        ('E5', 16, 6), ('D5', 22, 2), ('C5', 24, 8),
        ('G5', 64, 4), ('E5', 68, 4), ('C5', 72, 4), ('E5', 76, 4),
        ('F#5', 80, 4), ('A5', 84, 4), ('D5', 88, 8),
    ]
    dz_lines = [
        ('F#5', 32, 4), ('A5', 36, 4), ('D5', 40, 4), ('F#5', 44, 4),
        ('B5', 48, 6), ('A5', 54, 2), ('F#5', 56, 8),
        ('B5', 96, 4), ('A5', 100, 4), ('G5', 104, 4), ('E5', 108, 4),
        ('F#5', 112, 8), ('B5', 120, 8),
    ]
    for n, st, du in mv_lines:
        tb.add_note('organ', n, st, du, vel=0.74, pan=-0.38)
        tb.add_note('guitar', n, st, du, vel=0.72, pan=-0.32)
    for n, st, du in dz_lines:
        tb.add_note('brass', n, st, du, vel=0.78, pan=0.36)
        tb.add_note('synth_lead', n, st, du, vel=0.68, pan=0.30)

    # Parte B — Convergência Heroico-Trágica (Golpe da Coroa de 7 Pontas!)
    climax = [
        ('G5', 128, 6), ('A5', 134, 2), ('B5', 136, 4), ('D6', 140, 4),
        ('A5', 144, 6), ('F#5', 150, 2), ('D5', 152, 8),
        ('E5', 160, 4), ('G5', 164, 4), ('B5', 168, 4), ('A5', 172, 4),
        ('G5', 176, 6), ('E5', 182, 2), ('C5', 184, 8),
        ('B5', 192, 6), ('D6', 198, 2), ('G5', 200, 8),
        ('A5', 208, 4), ('B5', 212, 4), ('F#5', 216, 8),
        ('E5', 224, 4), ('G5', 228, 4), ('C6', 232, 4), ('B5', 236, 4),
        ('F#5', 240, 8), ('D#5', 248, 4), ('B5', 252, 4),
    ]
    for n, st, du in climax:
        tb.add_note('brass', n, st, du, vel=0.76, pan=0.22)
        tb.add_note('guitar', n, st, du, vel=0.72, pan=-0.22)
        tb.add_note('crystal_arp', n, st, min(2.0, du), vel=0.42, pan=0.0)

    return tb


# =============================================================================
# EPISÓDIO 5 — 11. ep5_grand_finale_epilogo.wav (102 BPM, 24 comp., ~56.5s!)
# SUÍTE DO GRANDE FINAL & 4 EPÍLOGOS (3 Movimentos: LegoVerso -> Ipê -> Portais)
# =============================================================================
def build_ep5_grand_finale_epilogo():
    tb = TrackBuilder(bpm=102, total_steps=384, echo_ms=310, echo_wet=0.30)

    prog = [
        # Movimento I (Comp. 0–7): Reescrita do LegoVerso (Dó Maior luminoso)
        ('C2', ['C3', 'E3', 'G3']), ('G2', ['G3', 'B3', 'D4']),
        ('A1', ['A2', 'C3', 'E3']), ('E2', ['E3', 'G3', 'B3']),
        ('F1', ['F2', 'A2', 'C3']), ('C2', ['C3', 'E3', 'G3']),
        ('D2', ['D3', 'F3', 'A3']), ('G2', ['G3', 'B3', 'D4']),
        # Movimento II (Comp. 8–15): Última Reunião sob o Ipê Amarelo & Rádios de Lipe
        ('A1', ['A2', 'C3', 'E3']), ('F1', ['F2', 'A2', 'C3']),
        ('C2', ['C3', 'E3', 'G3']), ('G2', ['G3', 'B3', 'D4']),
        ('F1', ['F2', 'A2', 'C3']), ('E2', ['E3', 'G3', 'B3']),
        ('D2', ['D3', 'F3', 'A3']), ('G2', ['G3', 'B3', 'D4']),
        # Movimento III (Comp. 16–23): Os 4 Portais & Os Senadores do Espaço (Triunfo!)
        ('C2', ['C3', 'E3', 'G3']), ('G2', ['G3', 'B3', 'D4']),
        ('A1', ['A2', 'C3', 'E3']), ('F1', ['F2', 'A2', 'C3']),
        ('C2', ['C3', 'E3', 'G3']), ('F1', ['F2', 'A2', 'C3']),
        ('G2', ['G3', 'B3', 'D4']), ('C2', ['C3', 'E3', 'G3']),
    ]

    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        hi_ch = [n[:-1] + str(int(n[-1]) + 1) for n in ch]
        tb.add_note('sub_bass', bass, s, 14, vel=0.68 if bar < 16 else 0.78, pan=0.0)

        # Movimento I: Harpa + Pad Celestial + Sinos
        if bar < 8:
            tb.add_chord('holo_pad', ch, s, 16, vel=0.56, pan=0.0)
            arp = [ch[0], ch[1], ch[2], hi_ch[0], ch[2], ch[1], ch[2], hi_ch[0]]
            for idx, an in enumerate(arp):
                tb.add_note('harp', an, s + idx * 2, 2.5, vel=0.52, pan=0.34 if idx % 2 else -0.34)
            if bar % 2 == 0:
                tb.add_note('bell', hi_ch[2], s + 0, 8, vel=0.32, pan=0.40)

        # Movimento II: Cordas calorosas + Piano Elétrico + Percussão suave
        elif bar < 16:
            tb.add_chord('strings', hi_ch, s, 16, vel=0.58, pan=-0.20)
            tb.add_chord('epiano', ch, s + 0, 8, vel=0.48, pan=0.24)
            tb.add_chord('epiano', ch, s + 8, 8, vel=0.42, pan=0.24)
            tb.add_drum('kick', s + 0, vel=0.52, pan=0.0)
            tb.add_drum('kick', s + 10, vel=0.44, pan=0.0)
            tb.add_drum('snare', s + 8, vel=0.38, pan=0.12)

        # Movimento III: Orquestra Completa 16-bit (Cordas + Coral + Harpa + Marcha Triunfante)
        else:
            tb.add_chord('strings', hi_ch, s, 16, vel=0.64, pan=-0.24)
            tb.add_chord('choir', hi_ch, s, 16, vel=0.58, pan=0.24)
            arp = [ch[0], ch[1], ch[2], hi_ch[0], ch[2], ch[1], ch[2], hi_ch[0]]
            for idx, an in enumerate(arp):
                tb.add_note('harp', an, s + idx * 2, 2.2, vel=0.46, pan=-0.36 if idx % 2 else 0.36)
            tb.add_drum('timpani', s + 0, vel=0.68, pan=-0.18)
            tb.add_drum('kick', s + 0, vel=0.68, pan=0.0)
            tb.add_drum('snare', s + 4, vel=0.52, pan=0.10)
            tb.add_drum('kick', s + 8, vel=0.64, pan=0.0)
            tb.add_drum('snare', s + 12, vel=0.56, pan=0.10)
            for st in range(0, 16, 4):
                tb.add_drum('hat', s + st, vel=0.32, pan=0.22)

    # Melodia Movimento I (Epiano + Flauta — Despertar do Novo Mundo)
    mel1 = [
        ('E5', 0, 6), ('G5', 6, 2), ('C6', 8, 8),
        ('B5', 16, 6), ('A5', 22, 2), ('G5', 24, 8),
        ('E5', 32, 6), ('G5', 38, 2), ('A5', 40, 8),
        ('G5', 48, 6), ('E5', 54, 2), ('B4', 56, 8),
        ('C5', 64, 6), ('D5', 70, 2), ('F5', 72, 4), ('A5', 76, 4),
        ('G5', 80, 8), ('E5', 88, 8),
        ('F5', 96, 4), ('E5', 100, 4), ('D5', 104, 4), ('F5', 108, 4),
        ('G5', 112, 12), ('D5', 124, 4),
    ]
    for n, st, du in mel1:
        tb.add_note('epiano', n, st, du, vel=0.68, pan=0.08)
        tb.add_note('flute', n, st, du, vel=0.48, pan=-0.12)

    # Melodia Movimento II (Flauta Solista — Pôr do Sol no Ipê Amarelo)
    mel2 = [
        ('E5', 128, 6), ('D5', 134, 2), ('C5', 136, 4), ('E5', 140, 4),
        ('F5', 144, 6), ('G5', 150, 2), ('A5', 152, 8),
        ('G5', 160, 6), ('E5', 166, 2), ('C5', 168, 8),
        ('D5', 176, 6), ('E5', 182, 2), ('G5', 184, 8),
        ('A5', 192, 6), ('G5', 198, 2), ('F5', 200, 4), ('A5', 204, 4),
        ('G5', 208, 6), ('E5', 214, 2), ('B4', 216, 8),
        ('D5', 224, 4), ('F5', 228, 4), ('A5', 232, 4), ('G5', 236, 4),
        ('G5', 240, 12), ('B5', 252, 4),
    ]
    for n, st, du in mel2:
        tb.add_note('flute', n, st, du, vel=0.76, pan=-0.06)

    # Melodia Movimento III (Brass + Strings — Os 4 Portais & Os Senadores do Espaço!)
    mel3 = [
        ('C6', 256, 6), ('G5', 262, 2), ('E5', 264, 4), ('G5', 268, 4),
        ('B5', 272, 6), ('A5', 278, 2), ('G5', 280, 8),
        ('A5', 288, 6), ('B5', 294, 2), ('C6', 296, 4), ('E5', 300, 4),
        ('F5', 304, 6), ('G5', 310, 2), ('A5', 312, 8),
        ('G5', 320, 4), ('C6', 324, 4), ('E6', 328, 8),
        ('D6', 336, 4), ('C6', 340, 4), ('A5', 344, 8),
        ('G5', 352, 4), ('A5', 356, 4), ('B5', 360, 4), ('D6', 364, 4),
        ('C6', 368, 12), ('G5', 380, 4),
    ]
    for n, st, du in mel3:
        tb.add_note('brass', n, st, du, vel=0.76, pan=0.14)
        tb.add_note('strings', n, st, du, vel=0.58, pan=-0.16)

    return tb


TRACKS = [
    # Episódio 4 — A Guerra Civil em Santina
    ('ep4_santina_guerra.wav', build_ep4_santina_guerra),
    ('ep4_catacumbas_execucao.wav', build_ep4_catacumbas_execucao),
    ('ep4_batalha_coalizao.wav', build_ep4_batalha_coalizao),
    ('ep4_boss_mv_usurpador.wav', build_ep4_boss_mv_usurpador),
    ('ep4_boss_arquiteto_trono.wav', build_ep4_boss_arquiteto_trono),
    # Episódio 5 — O Último Dia do Multiverso (O Grande Final)
    ('ep5_sesc_convergente.wav', build_ep5_sesc_convergente),
    ('ep5_sentinelas_omega.wav', build_ep5_sentinelas_omega),
    ('ep5_boss_arquiteto_supremo.wav', build_ep5_boss_arquiteto_supremo),
    ('ep5_boss_mv_admin_supremo.wav', build_ep5_boss_mv_admin_supremo),
    ('ep5_duelo_final_dz_mv.wav', build_ep5_duelo_final_dz_mv),
    ('ep5_grand_finale_epilogo.wav', build_ep5_grand_finale_epilogo),
]


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(root, 'assets', 'audio')
    os.makedirs(out_dir, exist_ok=True)
    print(f'Gerando 11 faixas 16-bit SNES inéditas (Ep. 4 + Ep. 5) em {out_dir} ...')
    for filename, builder in TRACKS:
        tb = builder()
        path = os.path.join(out_dir, filename)
        dur = tb.write_wav(path)
        size_kb = os.path.getsize(path) / 1024.0
        print(f'  [OK] {filename:34s} | {dur:5.1f}s | {size_kb:7.1f} KB')
    print('Concluído! Trilha sonora inédita dos Episódios 4 e 5 pronta.')


if __name__ == '__main__':
    main()
