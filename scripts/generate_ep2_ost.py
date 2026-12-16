#!/usr/bin/env python3
"""
Gerador da Trilha Sonora 16-bit SNES — Episódio 2: Acrelândia (Cinzas e Estática)
Projeto: Guerra Civil do Multiverso

Sintetiza as 10 faixas inéditas do Episódio 2 (eco estéreo SNES SPC700 +
wrap circular sem clique nos loops) em `assets/audio/`:

  1. ep2_praca_cinzas.wav        — Praça do Caos, Bairro Norte, Delegacia, Rodoviária, Hospital (88 BPM, Lá menor)
  2. ep2_luto_sobreviventes.wav  — Beco do Luto, Fenda do Sesc, Descanso, Casa da Variante do Lima (72 BPM, Ré menor -> Fá Maior)
  3. ep2_mercado_resistencia.wav — Mercado Negro Subterrâneo, Túneis de Contrabando & Boleto (114 BPM, Mi menor groove urbano)
  4. ep2_escola_ecos.wav         — Escola Abandonada (Ecos do Sesc) & Poço dos Desejos (84 BPM, Fá menor caixa de música quebrada)
  5. ep2_pacto_mv.wav            — Alcova do Grimório (Pacto Demoníaco de Mv) & Telhado do Custo (94 BPM, Dó# menor)
  6. ep2_combate_bots.wav        — Bots de Medeiros, Rastejadores de Estática & Criaturas das Fendas (146 BPM, Mi menor industrial)
  7. ep2_sabotagem_urgencia.wav  — Sabotagem na Av. Sul, Arena de Elite & Corrida de Extração no Templo (160 BPM, Fá menor)
  8. ep2_templo_forja.wav        — Átrio do Templo-Pirâmide, Geradores Leste/Oeste & Antecâmara (104 BPM, Si menor monumental)
  9. ep2_boss_medeiros_forja.wav — Chefe Final: Medeiros, Tirano da Forja (3 Fases) & Mini-Chefes da Forja (160 BPM, Ré menor épico)
 10. ep2_sacrificio_estrada.wav  — Sacrifício de Boleto & Estrada para o Cânion das Teias (86 BPM, Sol menor -> Si♭ Maior)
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

    if inst == 'epiano':
        atk = max(1, int(0.008 * SR))
        rel = max(1, int(0.06 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 2.4)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 1.3 * math.exp(-t * 8.5) * math.sin(2.0 * w * i)
            s = math.sin(w * i + mod) + 0.20 * math.sin(3.0 * w * i) * math.exp(-t * 5.5)
            buf[i] = s * env * vel_q * 0.42

    elif inst == 'nylon_guitar':
        # Violão dedilhado quente (Beco do Luto / Descanso)
        atk = max(1, int(0.006 * SR))
        rel = max(1, int(0.05 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 2.8)
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.85 * math.sin(w * i) +
                 0.45 * math.sin(2 * w * i) * math.exp(-t * 3.8) +
                 0.22 * math.sin(3 * w * i) * math.exp(-t * 6.5) +
                 0.10 * math.sin(4 * w * i) * math.exp(-t * 9.5))
            buf[i] = s * env * vel_q * 0.40

    elif inst == 'music_box':
        # Caixa de música frágil e levemente desafinada (Ecos do Sesc / Escola Abandonada)
        atk = max(1, int(0.003 * SR))
        rel = max(1, int(0.08 * SR))
        w_det = w * 1.0045
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 2.6)
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.75 * math.sin(w * i) +
                 0.30 * math.sin(w_det * i) +
                 0.35 * math.sin(3.98 * w * i) * math.exp(-t * 7.5))
            buf[i] = s * env * vel_q * 0.34

    elif inst == 'flute':
        atk = max(1, int(0.05 * SR))
        rel = max(1, int(0.07 * SR))
        vib_w = TWO_PI * 5.0 * inv_sr
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            vib = 1.0 + 0.0045 * min(1.0, t * 3.8) * math.sin(vib_w * i)
            phase += w * vib
            s = math.sin(phase) + 0.25 * math.sin(2.0 * phase) + 0.08 * math.sin(3.0 * phase)
            buf[i] = s * env * vel_q * 0.34

    elif inst == 'strings':
        atk = max(1, int(0.15 * SR))
        rel = max(1, int(0.13 * SR))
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
        atk = max(1, int(0.03 * SR))
        rel = max(1, int(0.08 * SR))
        for i in range(n):
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.72 * math.sin(w * i) +
                 0.46 * math.sin(2 * w * i) +
                 0.28 * math.sin(3 * w * i) +
                 0.18 * math.sin(4 * w * i) +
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
                 0.38 * math.sin(3 * w * i) + 0.25 * math.sin(4 * w * i) +
                 0.16 * math.sin(5 * w * i))
            buf[i] = s * env * vel_q * 0.27

    elif inst == 'harp':
        atk = max(1, int(0.005 * SR))
        rel = max(1, int(0.05 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 3.3)
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.85 * math.sin(w * i) +
                 0.34 * math.sin(2 * w * i) * math.exp(-t * 4.5) +
                 0.16 * math.sin(3 * w * i) * math.exp(-t * 7.0))
            buf[i] = s * env * vel_q * 0.36

    elif inst == 'brass':
        atk = max(1, int(0.028 * SR))
        rel = max(1, int(0.05 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.82 + 0.18 * math.exp(-t * 5.5))
            if i > n - rel:
                env *= (n - i) / rel
            bite = min(1.0, t * 18.0)
            s = (0.75 * math.sin(w * i) + 0.56 * bite * math.sin(2 * w * i) +
                 0.38 * bite * math.sin(3 * w * i) + 0.24 * bite * math.sin(4 * w * i) +
                 0.14 * bite * math.sin(5 * w * i))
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
        atk = max(1, int(0.01 * SR))
        rel = max(1, int(0.04 * SR))
        vib_w = TWO_PI * 5.5 * inv_sr
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            vib = 1.0 + 0.004 * min(1.0, t * 4.2) * math.sin(vib_w * i)
            phase += w * vib
            s = (0.85 * math.sin(phase) + 0.26 * math.sin(2 * phase) +
                 0.32 * math.sin(3 * phase) + 0.16 * math.sin(5 * phase))
            buf[i] = s * env * vel_q * 0.31

    elif inst == 'bass':
        atk = max(1, int(0.005 * SR))
        rel = max(1, int(0.03 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.68 + 0.32 * math.exp(-t * 9.0))
            if i > n - rel:
                env *= (n - i) / rel
            pluck = math.exp(-t * 14.0)
            s = (0.95 * math.sin(w * i) +
                 (0.32 + 0.35 * pluck) * math.sin(2 * w * i) +
                 0.16 * pluck * math.sin(3 * w * i))
            buf[i] = s * env * vel_q * 0.48

    elif inst == 'acid_bass':
        # Baixo synth industrial cortante (Bots de Medeiros / Templo)
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.025 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.62 + 0.38 * math.exp(-t * 11.0))
            if i > n - rel:
                env *= (n - i) / rel
            res = math.exp(-t * 10.0)
            raw = (0.90 * math.sin(w * i) +
                   (0.45 + 0.45 * res) * math.sin(2 * w * i) +
                   (0.25 + 0.40 * res) * math.sin(3 * w * i) +
                   0.28 * res * math.sin(5 * w * i))
            buf[i] = math.tanh(raw * 1.45) * env * vel_q * 0.46

    elif inst == 'bell':
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.08 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 1.9)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 2.3 * math.exp(-t * 3.6) * math.sin(2.756 * w * i)
            s = math.sin(w * i + mod) + 0.25 * math.sin(2.0 * w * i) * math.exp(-t * 3.0)
            buf[i] = s * env * vel_q * 0.34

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

    rng = random.Random(202 + hash(kind) % 997)
    inv_sr = 1.0 / SR

    if kind == 'kick':
        n = int(0.17 * SR)
        buf = array('d', [0.0]) * n
        phase = 0.0
        atk = max(1, int(0.0018 * SR))
        for i in range(n):
            t = i * inv_sr
            f = 46.0 + 118.0 * math.exp(-t * 35.0)
            phase += TWO_PI * f * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            env = math.exp(-t * 16.5) * ramp
            click = math.exp(-t * 185.0) * 0.32 * ramp
            buf[i] = (math.sin(phase) + click) * env * vel_q * 0.64

    elif kind == 'heartbeat':
        # Batida cardíaca grave (Pacto do Grimório de Mv)
        n = int(0.22 * SR)
        buf = array('d', [0.0]) * n
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            f = 38.0 + 48.0 * math.exp(-t * 24.0)
            phase += TWO_PI * f * inv_sr
            env = math.exp(-t * 12.5)
            buf[i] = math.sin(phase) * env * vel_q * 0.66

    elif kind == 'snare':
        n = int(0.15 * SR)
        buf = array('d', [0.0]) * n
        lp = 0.0
        for i in range(n):
            t = i * inv_sr
            noise = rng.uniform(-1.0, 1.0)
            lp = lp * 0.35 + noise * 0.65
            body = math.sin(TWO_PI * (182.0 - 40.0 * t) * t) * math.exp(-t * 26.0)
            env = math.exp(-t * 20.0)
            buf[i] = (lp * 0.68 + body * 0.52) * env * vel_q * 0.45

    elif kind == 'anvil':
        # Batida metálica de bigorna / sucata industrial (Forja de Medeiros / Mercado Negro)
        n = int(0.24 * SR)
        buf = array('d', [0.0]) * n
        atk = max(1, int(0.0022 * SR))
        for i in range(n):
            t = i * inv_sr
            ramp = (i / atk) if i < atk else 1.0
            env = math.exp(-t * 13.5) * ramp
            s = (0.55 * math.sin(TWO_PI * 520.0 * t) +
                 0.45 * math.sin(TWO_PI * 794.0 * t) +
                 0.38 * math.sin(TWO_PI * 1185.0 * t) +
                 0.30 * math.sin(TWO_PI * 1690.0 * t) +
                 0.22 * rng.uniform(-1.0, 1.0) * math.exp(-t * 45.0))
            buf[i] = s * env * vel_q * 0.34

    elif kind == 'hat':
        n = int(0.055 * SR)
        buf = array('d', [0.0]) * n
        prev = 0.0
        for i in range(n):
            t = i * inv_sr
            noise = rng.uniform(-1.0, 1.0)
            hp = noise - prev * 0.85
            prev = noise
            env = math.exp(-t * 68.0)
            buf[i] = hp * env * vel_q * 0.24

    elif kind == 'static_burst':
        # Sopro sutil de estática de rádio / cinzas (Acrelândia)
        n = int(0.28 * SR)
        buf = array('d', [0.0]) * n
        lp = 0.0
        for i in range(n):
            t = i * inv_sr
            noise = rng.uniform(-1.0, 1.0)
            lp = lp * 0.72 + noise * 0.28
            env = math.sin(math.pi * (i / max(1, n - 1)))
            buf[i] = lp * env * vel_q * 0.09

    elif kind == 'tick':
        n = int(0.035 * SR)
        buf = array('d', [0.0]) * n
        for i in range(n):
            t = i * inv_sr
            env = math.exp(-t * 115.0)
            s = math.sin(TWO_PI * 1650.0 * t) + 0.5 * math.sin(TWO_PI * 2420.0 * t)
            buf[i] = s * env * vel_q * 0.22

    elif kind == 'tom':
        n = int(0.16 * SR)
        buf = array('d', [0.0]) * n
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            f = 92.0 + 62.0 * math.exp(-t * 22.0)
            phase += TWO_PI * f * inv_sr
            env = math.exp(-t * 18.0)
            buf[i] = math.sin(phase) * env * vel_q * 0.45

    else:
        buf = array('d', [0.0])

    _DRUM_CACHE[key] = buf
    return buf


class TrackBuilder:
    def __init__(self, bpm, total_steps, steps_per_beat=4, echo_ms=260, echo_wet=0.22):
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
        left = self.left
        right = self.right
        for i in range(dur_samples):
            idx = (start_idx + i) % total
            v = wave_buf[i]
            left[idx] += v * gain_l
            right[idx] += v * gain_r

    def add_chord(self, inst, notes, start_step, dur_steps, vel=0.7, pan=0.0):
        each_vel = vel / math.sqrt(max(1, len(notes)))
        for idx, n in enumerate(notes):
            spread = pan + (idx - (len(notes) - 1) / 2.0) * 0.12
            spread = max(-0.85, min(0.85, spread))
            self.add_note(inst, n, start_step, dur_steps, each_vel, spread)

    def add_drum(self, kind, start_step, vel=1.0, pan=0.0):
        wave_buf = render_drum(kind, vel)
        start_idx = int(start_step * self.step_samples) % self.total_samples
        gain_l = math.cos((pan + 1.0) * math.pi * 0.25)
        gain_r = math.sin((pan + 1.0) * math.pi * 0.25)
        total = self.total_samples
        left = self.left
        right = self.right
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

        # Suavização circular de fronteira (24 samples ≈ 1ms) garantindo loopJump ~ 0.000 sem dip audível
        seam = min(24, total // 16)
        if seam > 2:
            for k in range(seam):
                alpha = k / seam
                mid_l = out_l[total - seam + k] * (1.0 - alpha) + out_l[k] * alpha
                mid_r = out_r[total - seam + k] * (1.0 - alpha) + out_r[k] * alpha
                out_l[total - seam + k] = out_l[total - seam + k] * (1.0 - alpha * 0.5) + mid_l * (alpha * 0.5)
                out_r[total - seam + k] = out_r[total - seam + k] * (1.0 - alpha * 0.5) + mid_r * (alpha * 0.5)
            # Iguala amostra final e inicial exatamente na média contínua
            avg_l = 0.5 * (out_l[0] + out_l[total - 1])
            avg_r = 0.5 * (out_r[0] + out_r[total - 1])
            out_l[0] = out_l[total - 1] = avg_l
            out_r[0] = out_r[total - 1] = avg_r

        peak = 1e-6
        for i in range(total):
            al = abs(out_l[i])
            ar = abs(out_r[i])
            if al > peak:
                peak = al
            if ar > peak:
                peak = ar

        target = 0.74
        scale = target / peak if peak > 0.01 else 1.0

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
# COMPOSIÇÕES DAS 10 FAIXAS INÉDITAS DO EPISÓDIO 2 (ACRELÂNDIA)
# =============================================================================

def compose_praca_cinzas(out_dir):
    """1. Acrelândia — Cinzas e Estática (88 BPM, Lá menor — ruínas sob estase & telão)."""
    tb = TrackBuilder(bpm=88, total_steps=128, echo_ms=340, echo_wet=0.30)

    prog = [
        (['A2', 'C3', 'E3', 'B3'], 'A1'),
        (['F2', 'A2', 'C3', 'E3'], 'F1'),
        (['D2', 'F2', 'A2', 'C3'], 'D1'),
        (['E2', 'G#2', 'B2', 'E3'], 'E1'),
        (['A2', 'C3', 'E3', 'G3'], 'A1'),
        (['G2', 'B2', 'D3', 'G3'], 'G1'),
        (['F2', 'A2', 'C3', 'E3'], 'F1'),
        (['E2', 'G2', 'B2', 'D3'], 'E1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        tb.add_chord('strings', chord, b, 15.5, vel=0.38, pan=-0.25)
        tb.add_chord('epiano', chord, b, 6, vel=0.52, pan=-0.18)
        tb.add_note('epiano', chord[3], b + 8, 5, vel=0.36, pan=0.28)
        # Baixo lento e solitário
        tb.add_note('bass', bass, b, 6, vel=0.64)
        tb.add_note('bass', bass, b + 10, 4, vel=0.45)
        # Estática sutil de rádio / vento de cinzas
        tb.add_drum('static_burst', b + 4, vel=0.75, pan=-0.45 if bar % 2 == 0 else 0.45)
        tb.add_drum('kick', b, vel=0.42)
        tb.add_drum('tick', b + 8, vel=0.32, pan=0.3)

    melody = [
        ('E4', 0, 6), ('A4', 6, 2), ('B4', 8, 4), ('C5', 12, 4),
        ('A4', 16, 8), ('E4', 24, 4), ('G4', 28, 4),
        ('F4', 32, 6), ('E4', 38, 2), ('D4', 40, 8),
        ('E4', 48, 10), ('B3', 58, 2), ('D4', 60, 4),
        ('C5', 64, 6), ('B4', 70, 2), ('A4', 72, 4), ('E4', 76, 4),
        ('G4', 80, 6), ('F4', 86, 2), ('D4', 88, 8),
        ('E4', 96, 6), ('C4', 102, 2), ('A4', 104, 4), ('G4', 108, 4),
        ('E4', 112, 12), ('D4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.66, pan=0.14)

    tb.write_wav(os.path.join(out_dir, 'ep2_praca_cinzas.wav'))


def compose_luto_sobreviventes(out_dir):
    """2. Beco do Luto & Descanso (72 BPM, Ré menor -> Fá Maior — violão dedilhado + cordas)."""
    tb = TrackBuilder(bpm=72, total_steps=128, echo_ms=360, echo_wet=0.32)

    prog = [
        (['D3', 'F3', 'A3', 'D4'], 'D2'),
        (['Bb2', 'D3', 'F3', 'A3'], 'Bb1'),
        (['F2', 'A2', 'C3', 'F3'], 'F1'),
        (['C3', 'E3', 'G3', 'C4'], 'C2'),
        (['G2', 'Bb2', 'D3', 'G3'], 'G1'),
        (['D3', 'F3', 'A3', 'C4'], 'D2'),
        (['Bb2', 'D3', 'F3', 'Bb3'], 'Bb1'),
        (['A2', 'C#3', 'E3', 'A3'], 'A1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        # Violão dedilhado íntimo
        pattern = [chord[0], chord[1], chord[2], chord[3], chord[2], chord[1], chord[2], chord[3]]
        for idx, n in enumerate(pattern):
            tb.add_note('nylon_guitar', n, b + idx * 2, 3.0, vel=0.58 if idx == 0 else 0.44, pan=-0.22)
        tb.add_chord('strings', chord, b, 15.5, vel=0.46, pan=0.22)
        tb.add_note('bass', bass, b, 14, vel=0.48)

    melody = [
        ('A4', 0, 6), ('G4', 6, 2), ('F4', 8, 8),
        ('D4', 16, 6), ('F4', 22, 2), ('A4', 24, 8),
        ('C5', 32, 6), ('A4', 38, 2), ('G4', 40, 4), ('F4', 44, 4),
        ('G4', 48, 12), ('E4', 60, 4),
        ('Bb4', 64, 6), ('A4', 70, 2), ('G4', 72, 8),
        ('A4', 80, 6), ('G4', 86, 2), ('F4', 88, 8),
        ('D4', 96, 4), ('F4', 100, 4), ('G4', 104, 4), ('F4', 108, 4),
        ('E4', 112, 10), ('F4', 122, 2), ('E4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.60, pan=0.10)

    tb.write_wav(os.path.join(out_dir, 'ep2_luto_sobreviventes.wav'))


def compose_mercado_resistencia(out_dir):
    """3. Mercado Negro & Resistência do Boleto (114 BPM, Mi menor groove urbano/sucata)."""
    tb = TrackBuilder(bpm=114, total_steps=128, echo_ms=230, echo_wet=0.20)

    prog = [
        (['E3', 'G3', 'B3', 'D4'], 'E2', 'G2'),
        (['E3', 'G3', 'B3', 'D4'], 'E2', 'B2'),
        (['A2', 'C3', 'E3', 'G3'], 'A1', 'E2'),
        (['B2', 'D3', 'F#3', 'A3'], 'B1', 'F#2'),
        (['C3', 'E3', 'G3', 'B3'], 'C2', 'G2'),
        (['A2', 'C3', 'E3', 'G3'], 'A1', 'E2'),
        (['B2', 'D#3', 'F#3', 'A3'], 'B1', 'F#2'),
        (['E3', 'G3', 'B3', 'D4'], 'E2', 'D2'),
    ]

    for bar, (chord, b1, b2) in enumerate(prog):
        b = bar * 16
        # Baixo funk malandro (personalidade do Boleto!)
        for off, n, d in [(0, b1, 2), (3, b1, 1.5), (6, b2, 2), (8, b1, 2), (10, b2, 2), (14, b2, 1.8)]:
            tb.add_note('bass', n, b + off, d, vel=0.80)
        # Piano elétrico + metais urbanos em staccato
        tb.add_chord('epiano', chord, b + 2, 2, vel=0.50, pan=-0.28)
        tb.add_chord('brass', chord[:3], b + 10, 2, vel=0.44, pan=-0.35)
        # Bateria boom-bap + sucata metálica sutil
        for s in (0, 6, 10):
            tb.add_drum('kick', b + s, vel=0.84)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.78)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.46 if s % 4 == 2 else 0.30, pan=0.25)
        if bar % 2 == 1:
            tb.add_drum('anvil', b + 14, vel=0.35, pan=-0.38)

    lead = [
        ('E5', 0, 2), ('G5', 2, 2), ('B5', 4, 3), ('A5', 7, 1), ('G5', 8, 2), ('E5', 10, 2), ('D5', 12, 4),
        ('E5', 16, 4), ('G5', 20, 2), ('F#5', 22, 2), ('E5', 24, 4), ('B4', 28, 4),
        ('A4', 32, 2), ('C5', 34, 2), ('E5', 36, 4), ('G5', 40, 2), ('E5', 42, 2), ('C5', 44, 4),
        ('B4', 48, 3), ('D5', 51, 3), ('F#5', 54, 2), ('E5', 56, 4), ('D5', 60, 4),
        ('C5', 64, 2), ('E5', 66, 2), ('G5', 68, 4), ('F#5', 72, 2), ('E5', 74, 2), ('C5', 76, 4),
        ('A4', 80, 2), ('C5', 82, 2), ('E5', 84, 4), ('D5', 88, 4), ('C5', 92, 4),
        ('B4', 96, 4), ('D#5', 100, 4), ('F#5', 104, 4), ('A5', 108, 4),
        ('G5', 112, 3), ('F#5', 115, 3), ('E5', 118, 2), ('B4', 120, 4), ('D5', 124, 4),
    ]
    for note, st, dur in lead:
        tb.add_note('synth_lead', note, st, dur, vel=0.68, pan=0.22)

    tb.write_wav(os.path.join(out_dir, 'ep2_mercado_resistencia.wav'))


def compose_escola_ecos(out_dir):
    """4. Ecos do Sesc — Caixa de Música Quebrada (84 BPM, Fá menor — Escola Abandonada & Poço)."""
    tb = TrackBuilder(bpm=84, total_steps=128, echo_ms=410, echo_wet=0.38)

    prog = [
        (['F3', 'Ab3', 'C4'], 'F2'),
        (['Db3', 'F3', 'Ab3'], 'Db2'),
        (['Bb2', 'Db3', 'F3'], 'Bb1'),
        (['C3', 'E3', 'G3'], 'C2'),
        (['F3', 'Ab3', 'C4'], 'F2'),
        (['Eb3', 'G3', 'Bb3'], 'Eb2'),
        (['Db3', 'F3', 'Ab3'], 'Db2'),
        (['C3', 'G3', 'B3'], 'C2'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        tb.add_chord('strings', chord, b, 15.5, vel=0.32, pan=-0.2)
        tb.add_note('bass', bass, b, 12, vel=0.42)
        # Arpejo de caixa de música assombrada
        arp = [chord[0], chord[2], chord[1], chord[2]]
        for idx, n in enumerate(arp):
            tb.add_note('music_box', n, b + idx * 4, 4.5, vel=0.52, pan=-0.3 if idx % 2 == 0 else 0.3)
        if bar % 2 == 0:
            tb.add_drum('static_burst', b + 8, vel=0.65, pan=0.0)

    # Melodia que ecoa lembranças distantes e fragmentadas do Sesc
    melody = [
        ('C5', 0, 4), ('Ab4', 4, 4), ('G4', 8, 4), ('F4', 12, 4),
        ('Ab4', 16, 6), ('G4', 22, 2), ('F4', 24, 8),
        ('Db5', 32, 4), ('C5', 36, 4), ('Bb4', 40, 4), ('Ab4', 44, 4),
        ('G4', 48, 10), ('E4', 58, 2), ('G4', 60, 4),
        ('C5', 64, 4), ('Eb5', 68, 4), ('C5', 72, 4), ('Ab4', 76, 4),
        ('Bb4', 80, 6), ('Ab4', 86, 2), ('G4', 88, 8),
        ('F4', 96, 4), ('Ab4', 100, 4), ('Db5', 104, 4), ('C5', 108, 4),
        ('G4', 112, 8), ('F4', 120, 4), ('E4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('music_box', note, st, dur, vel=0.72, pan=0.15)
        tb.add_note('choir', note, st, dur, vel=0.28, pan=-0.15)

    tb.write_wav(os.path.join(out_dir, 'ep2_escola_ecos.wav'))


def compose_pacto_mv(out_dir):
    """5. Semente do Pacto — Alcova do Grimório & Telhado do Custo (94 BPM, Dó# menor intenso)."""
    tb = TrackBuilder(bpm=94, total_steps=128, echo_ms=330, echo_wet=0.34)

    prog = [
        (['C#3', 'E3', 'G#3', 'B3'], 'C#2'),
        (['A2', 'C#3', 'E3', 'G#3'], 'A1'),
        (['F#2', 'A2', 'C#3', 'E3'], 'F#1'),
        (['G#2', 'C3', 'D#3', 'G#3'], 'G#1'),
        (['C#3', 'E3', 'G#3', 'C#4'], 'C#2'),
        (['D3', 'F#3', 'A3', 'D4'], 'D2'),
        (['F#2', 'A2', 'C#3', 'F#3'], 'F#1'),
        (['G#2', 'C3', 'D#3', 'F#3'], 'G#1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        tb.add_chord('organ', chord, b, 15.5, vel=0.48, pan=-0.22)
        tb.add_note('acid_bass', bass, b, 8, vel=0.58)
        tb.add_note('acid_bass', bass, b + 10, 4, vel=0.45)
        # Cravo gótico acelerado
        for idx in range(8):
            tb.add_note('harpsichord', chord[idx % 4], b + idx * 2, 2.0, vel=0.46, pan=0.3 if idx % 2 == 0 else -0.25)
        # Batida cardíaca dupla + tic-tac (corrupção crescendo)
        tb.add_drum('heartbeat', b, vel=0.88)
        tb.add_drum('heartbeat', b + 3, vel=0.62)
        tb.add_drum('tick', b + 8, vel=0.50, pan=0.35)
        tb.add_drum('tick', b + 12, vel=0.50, pan=-0.35)

    melody = [
        ('G#4', 0, 4), ('C#5', 4, 4), ('B4', 8, 4), ('G#4', 12, 4),
        ('A4', 16, 6), ('G#4', 22, 2), ('E4', 24, 8),
        ('F#4', 32, 4), ('A4', 36, 4), ('G#4', 40, 4), ('F#4', 44, 4),
        ('D#4', 48, 8), ('C4', 56, 4), ('D#4', 60, 4),
        ('E5', 64, 6), ('D#5', 70, 2), ('C#5', 72, 4), ('G#4', 76, 4),
        ('A4', 80, 6), ('F#4', 86, 2), ('D4', 88, 8),
        ('C#5', 96, 4), ('A4', 100, 4), ('F#4', 104, 4), ('A4', 108, 4),
        ('G#4', 112, 10), ('F#4', 122, 2), ('D#4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('choir', note, st, dur, vel=0.68, pan=0.06)

    tb.write_wav(os.path.join(out_dir, 'ep2_pacto_mv.wav'))


def compose_combate_bots(out_dir):
    """6. Patrulha da Forja — Combates contra Bots, Rastejadores & Criaturas (146 BPM, 16 compassos / ~26s, Mi menor)."""
    tb = TrackBuilder(bpm=146, total_steps=256, echo_ms=190, echo_wet=0.17)

    prog_a = [
        (['E3', 'B3', 'E4'], 'E2', 'E3'),
        (['F3', 'C4', 'F4'], 'F2', 'C3'),
        (['E3', 'B3', 'E4'], 'E2', 'G2'),
        (['D3', 'A3', 'D4'], 'D2', 'A2'),
        (['C3', 'G3', 'C4'], 'C2', 'G2'),
        (['A2', 'E3', 'A3'], 'A1', 'E2'),
        (['B2', 'F#3', 'B3'], 'B1', 'F#2'),
        (['B2', 'F#3', 'B3'], 'B1', 'D#2'),
    ]
    prog_b = [
        (['C3', 'G3', 'C4'], 'C2', 'G2'),
        (['D3', 'A3', 'D4'], 'D2', 'A2'),
        (['E3', 'B3', 'E4'], 'E2', 'B2'),
        (['G3', 'D4', 'G4'], 'G2', 'D3'),
        (['A2', 'E3', 'A3'], 'A1', 'E2'),
        (['F3', 'C4', 'F4'], 'F2', 'C3'),
        (['B2', 'F#3', 'B3'], 'B1', 'F#2'),
        (['B2', 'D#3', 'F#3'], 'B1', 'D#2'),
    ]

    for bar, (power, b1, b2) in enumerate(prog_a + prog_b):
        b = bar * 16
        is_b = bar >= 8
        for s in range(0, 16, 2):
            tb.add_note('acid_bass', b1 if s % 4 == 0 else b2, b + s, 1.5, vel=0.82 if is_b else 0.78)
        tb.add_chord('guitar', power, b, 3.0, vel=0.56, pan=-0.34)
        tb.add_chord('guitar', power, b + 6, 2.0, vel=0.50, pan=-0.34)
        tb.add_chord('guitar', power, b + 10, 3.0, vel=0.54, pan=-0.34)
        if is_b:
            tb.add_chord('brass', power, b + 4, 2.0, vel=0.38, pan=0.34)
        for s in (0, 3, 8, 11):
            tb.add_drum('kick', b + s, vel=0.88)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.84)
        tb.add_drum('anvil', b + 12 if bar % 2 == 0 else b + 4, vel=0.46, pan=-0.42)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.48 if s % 4 == 2 else 0.34, pan=0.3)
        if bar in (7, 15):
            tb.add_drum('tom', b + 13, vel=0.72, pan=-0.2)
            tb.add_drum('tom', b + 14, vel=0.78, pan=0.2)
            tb.add_drum('snare', b + 15, vel=0.88)

    lead_a = [
        ('E5', 0, 2), ('G5', 2, 2), ('B5', 4, 4), ('A5', 8, 2), ('G5', 10, 2), ('F#5', 12, 4),
        ('F5', 16, 4), ('A5', 20, 4), ('G5', 24, 4), ('E5', 28, 4),
        ('E5', 32, 2), ('G5', 34, 2), ('B5', 36, 2), ('E6', 38, 2), ('D6', 40, 4), ('B5', 44, 4),
        ('A5', 48, 4), ('F#5', 52, 4), ('D5', 56, 4), ('F#5', 60, 4),
        ('G5', 64, 2), ('C6', 66, 2), ('B5', 68, 4), ('G5', 72, 4), ('E5', 76, 4),
        ('A5', 80, 2), ('C6', 82, 2), ('E6', 84, 4), ('D6', 88, 4), ('C6', 92, 4),
        ('B5', 96, 4), ('F#5', 100, 4), ('A5', 104, 4), ('G5', 108, 4),
        ('F#5', 112, 4), ('D#5', 116, 2), ('F#5', 118, 2), ('B5', 120, 4), ('D#6', 124, 4),
    ]
    lead_b = [
        ('E6', 128, 3), ('D6', 131, 3), ('C6', 134, 2), ('G5', 136, 4), ('C6', 140, 4),
        ('D6', 144, 3), ('C6', 147, 3), ('A5', 150, 2), ('F#5', 152, 4), ('A5', 156, 4),
        ('B5', 160, 2), ('E6', 162, 2), ('G6', 164, 4), ('F#6', 168, 2), ('E6', 170, 2), ('B5', 172, 4),
        ('D6', 176, 4), ('B5', 180, 4), ('G5', 184, 4), ('B5', 188, 4),
        ('C6', 192, 2), ('B5', 194, 2), ('A5', 196, 4), ('E5', 200, 4), ('A5', 204, 4),
        ('C6', 208, 4), ('A5', 212, 4), ('F5', 216, 4), ('A5', 220, 4),
        ('B5', 224, 4), ('A5', 228, 2), ('G5', 230, 2), ('F#5', 232, 4), ('E5', 236, 4),
        ('D#5', 240, 4), ('F#5', 244, 4), ('B5', 248, 4), ('D#6', 252, 4),
    ]
    for note, st, dur in lead_a:
        tb.add_note('synth_lead', note, st, dur, vel=0.76, pan=0.26)
    for note, st, dur in lead_b:
        tb.add_note('guitar', note, st, dur, vel=0.72, pan=0.20)
        tb.add_note('synth_lead', note, st, dur, vel=0.40, pan=-0.22)

    tb.write_wav(os.path.join(out_dir, 'ep2_combate_bots.wav'))


def compose_sabotagem_urgencia(out_dir):
    """7. Sabotagem & Extração — Av. Sul, Arena de Elite & Corrida no Templo (160 BPM, 16 compassos / 24s, Fá menor)."""
    tb = TrackBuilder(bpm=160, total_steps=256, echo_ms=175, echo_wet=0.16)

    prog_a = [
        (['F3', 'C4', 'F4'], 'F2'),
        (['Ab3', 'Eb4', 'Ab4'], 'Ab2'),
        (['Bb3', 'F4', 'Bb4'], 'Bb2'),
        (['C4', 'G4', 'C5'], 'C2'),
        (['Db4', 'Ab4', 'Db5'], 'Db2'),
        (['Bb3', 'F4', 'Bb4'], 'Bb2'),
        (['G3', 'Db4', 'G4'], 'G2'),
        (['C4', 'E4', 'G4'], 'C2'),
    ]
    prog_b = [
        (['Db4', 'Ab4', 'Db5'], 'Db2'),
        (['Eb4', 'Bb4', 'Eb5'], 'Eb2'),
        (['F3', 'C4', 'F4'], 'F2'),
        (['Ab3', 'Eb4', 'Ab4'], 'Ab2'),
        (['Bb3', 'F4', 'Bb4'], 'Bb2'),
        (['G3', 'Db4', 'G4'], 'G2'),
        (['C4', 'G4', 'C5'], 'C2'),
        (['C4', 'E4', 'Bb4'], 'C2'),
    ]

    for bar, (chord, bass) in enumerate(prog_a + prog_b):
        b = bar * 16
        is_b = bar >= 8
        for s in range(0, 16, 2):
            tb.add_note('acid_bass', bass, b + s, 1.4, vel=0.84 if s % 4 == 0 else 0.62)
        tb.add_chord('brass', chord, b, 2.5, vel=0.60 if is_b else 0.56, pan=-0.3)
        tb.add_chord('brass', chord, b + 8, 2.5, vel=0.56, pan=-0.3)
        if is_b:
            tb.add_chord('strings', chord, b, 15, vel=0.38, pan=0.25)
        for s in (0, 3, 6, 8, 11, 14):
            tb.add_drum('kick', b + s, vel=0.88)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.90)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.48, pan=0.28)
        tb.add_note('bell', 'C6', b, 1.8, vel=0.22, pan=-0.45)
        if bar % 2 == 1:
            tb.add_note('bell', 'F6', b + 8, 1.8, vel=0.20, pan=0.45)

    lead = [
        ('F5', 0, 2), ('Ab5', 2, 2), ('C6', 4, 2), ('F6', 6, 2), ('Eb6', 8, 4), ('C6', 12, 4),
        ('Ab5', 16, 2), ('C6', 18, 2), ('Eb6', 20, 4), ('C6', 24, 4), ('Ab5', 28, 4),
        ('Bb5', 32, 2), ('Db6', 34, 2), ('F6', 36, 4), ('Eb6', 40, 2), ('Db6', 42, 2), ('Bb5', 44, 4),
        ('C6', 48, 4), ('G5', 52, 4), ('E5', 56, 4), ('C6', 60, 4),
        ('Db6', 64, 2), ('Ab5', 66, 2), ('F5', 68, 4), ('Ab5', 72, 2), ('Db6', 74, 2), ('F6', 76, 4),
        ('Eb6', 80, 2), ('Db6', 82, 2), ('Bb5', 84, 4), ('C6', 88, 4), ('Db6', 92, 4),
        ('G5', 96, 4), ('Bb5', 100, 4), ('Db6', 104, 4), ('Bb5', 108, 4),
        ('C6', 112, 4), ('Bb5', 116, 2), ('Ab5', 118, 2), ('G5', 120, 4), ('E5', 124, 4),
        # Seção B: clímax urgente sobre o colapso
        ('F6', 128, 4), ('Eb6', 132, 2), ('Db6', 134, 2), ('C6', 136, 4), ('Ab5', 140, 4),
        ('G6', 144, 4), ('F6', 148, 2), ('Eb6', 150, 2), ('Bb5', 152, 4), ('Eb6', 156, 4),
        ('F6', 160, 2), ('C6', 162, 2), ('Ab5', 164, 4), ('C6', 168, 4), ('F6', 172, 4),
        ('Eb6', 176, 4), ('C6', 180, 4), ('Ab5', 184, 4), ('C6', 188, 4),
        ('Db6', 192, 3), ('C6', 195, 3), ('Bb5', 198, 2), ('F5', 200, 4), ('Bb5', 204, 4),
        ('Db6', 208, 4), ('Bb5', 212, 4), ('G5', 216, 4), ('Bb5', 220, 4),
        ('C6', 224, 4), ('G5', 228, 4), ('C6', 232, 4), ('E6', 236, 4),
        ('G6', 240, 4), ('F6', 244, 2), ('E6', 246, 2), ('D6', 248, 4), ('C6', 252, 4),
    ]
    for note, st, dur in lead:
        tb.add_note('guitar', note, st, dur, vel=0.74, pan=0.22)
        tb.add_note('synth_lead', note, st, dur, vel=0.38, pan=-0.16)

    tb.write_wav(os.path.join(out_dir, 'ep2_sabotagem_urgencia.wav'))


def compose_templo_forja(out_dir):
    """8. Templo-Pirâmide — A Máquina de Medeiros (104 BPM, Si menor marcha imperial + bigorna)."""
    tb = TrackBuilder(bpm=104, total_steps=128, echo_ms=290, echo_wet=0.28)

    prog = [
        (['B2', 'D3', 'F#3', 'B3'], 'B1'),
        (['G2', 'B2', 'D3', 'G3'], 'G1'),
        (['E2', 'G2', 'B2', 'E3'], 'E1'),
        (['F#2', 'A#2', 'C#3', 'F#3'], 'F#1'),
        (['B2', 'D3', 'F#3', 'A3'], 'B1'),
        (['C3', 'E3', 'G3', 'C4'], 'C2'),
        (['G2', 'B2', 'D3', 'F#3'], 'G1'),
        (['F#2', 'A#2', 'C#3', 'E3'], 'F#1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        # Marcha imperial pesada
        tb.add_chord('brass', chord, b, 5.5, vel=0.64, pan=-0.25)
        tb.add_chord('brass', chord, b + 8, 5.5, vel=0.56, pan=-0.25)
        tb.add_chord('choir', chord, b, 15.5, vel=0.45, pan=0.25)
        for s in (0, 4, 8, 12):
            tb.add_note('acid_bass', bass, b + s, 3.2, vel=0.76)
        # Batida monumental da forja (bumbo + bigorna)
        for s in (0, 8):
            tb.add_drum('kick', b + s, vel=0.90)
        tb.add_drum('anvil', b + 4, vel=0.64, pan=-0.38)
        tb.add_drum('anvil', b + 12, vel=0.68, pan=0.38)
        tb.add_drum('snare', b + 14, vel=0.62)

    melody = [
        ('B4', 0, 6), ('C#5', 6, 2), ('D5', 8, 4), ('F#4', 12, 4),
        ('G4', 16, 6), ('F#4', 22, 2), ('D4', 24, 8),
        ('E4', 32, 6), ('G4', 38, 2), ('B4', 40, 4), ('A4', 44, 4),
        ('F#4', 48, 12), ('A#4', 60, 4),
        ('B4', 64, 4), ('D5', 68, 4), ('F#5', 72, 4), ('D5', 76, 4),
        ('E5', 80, 6), ('C5', 86, 2), ('G4', 88, 8),
        ('B4', 96, 4), ('A4', 100, 4), ('G4', 104, 4), ('D4', 108, 4),
        ('F#4', 112, 8), ('C#5', 120, 4), ('A#4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('organ', note, st, dur, vel=0.64, pan=0.05)

    tb.write_wav(os.path.join(out_dir, 'ep2_templo_forja.wav'))


def compose_boss_medeiros_forja(out_dir):
    """9. Medeiros, Tirano da Forja — Chefe Final 3 Fases (160 BPM, 16 compassos / 24s, Ré menor épico A+B)."""
    tb = TrackBuilder(bpm=160, total_steps=256, echo_ms=190, echo_wet=0.22)

    prog_a = [
        (['D3', 'F3', 'A3', 'D4'], 'D2', 'A2'),
        (['Bb2', 'D3', 'F3', 'Bb3'], 'Bb1', 'F2'),
        (['C3', 'E3', 'G3', 'C4'], 'C2', 'G2'),
        (['A2', 'C#3', 'E3', 'A3'], 'A1', 'E2'),
        (['D3', 'F3', 'A3', 'D4'], 'D2', 'D3'),
        (['G2', 'Bb2', 'D3', 'G3'], 'G1', 'D2'),
        (['Eb3', 'G3', 'Bb3', 'Eb4'], 'Eb2', 'Bb2'),
        (['A2', 'C#3', 'E3', 'G3'], 'A1', 'E2'),
    ]
    prog_b = [
        (['Bb2', 'D3', 'F3', 'A3'], 'Bb1', 'F2'),
        (['C3', 'E3', 'G3', 'B3'], 'C2', 'G2'),
        (['D3', 'F3', 'A3', 'C4'], 'D2', 'A2'),
        (['F3', 'A3', 'C4', 'F4'], 'F2', 'C3'),
        (['G2', 'Bb2', 'D3', 'G3'], 'G1', 'D2'),
        (['Eb3', 'G3', 'Bb3', 'D4'], 'Eb2', 'Bb2'),
        (['A2', 'C#3', 'E3', 'A3'], 'A1', 'E2'),
        (['A2', 'C#3', 'E3', 'G3'], 'A1', 'G2'),
    ]

    for bar, (chord, b1, b2) in enumerate(prog_a + prog_b):
        b = bar * 16
        is_b = bar >= 8
        for s in range(0, 16, 2):
            tb.add_note('acid_bass', b1 if s % 4 == 0 else b2, b + s, 1.5, vel=0.84)
        tb.add_chord('choir', chord, b, 15.5, vel=0.58 if is_b else 0.50, pan=-0.22)
        tb.add_chord('brass', chord[:3], b, 3.5, vel=0.60, pan=-0.35)
        tb.add_chord('brass', chord[:3], b + 8, 3.5, vel=0.56, pan=-0.35)
        for s in range(0, 16, 2):
            tb.add_note('organ', chord[(s // 2) % 4], b + s, 1.4, vel=0.36 if is_b else 0.32, pan=0.36)
        for s in (0, 2, 6, 8, 10, 14):
            tb.add_drum('kick', b + s, vel=0.90)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.90)
        tb.add_drum('anvil', b, vel=0.50, pan=-0.45)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.45, pan=0.3)

    lead = [
        # Seção A: Confronto do Tirano
        ('D5', 0, 2), ('F5', 2, 2), ('A5', 4, 4), ('G5', 8, 2), ('F5', 10, 2), ('E5', 12, 4),
        ('F5', 16, 4), ('D5', 20, 4), ('Bb4', 24, 4), ('D5', 28, 4),
        ('E5', 32, 2), ('G5', 34, 2), ('C6', 36, 4), ('B5', 40, 2), ('A5', 42, 2), ('G5', 44, 4),
        ('A5', 48, 6), ('E5', 54, 2), ('C#5', 56, 4), ('E5', 60, 4),
        ('D5', 64, 2), ('A5', 66, 2), ('D6', 68, 4), ('C6', 72, 2), ('Bb5', 74, 2), ('A5', 76, 4),
        ('G5', 80, 2), ('Bb5', 82, 2), ('D6', 84, 4), ('C6', 88, 4), ('Bb5', 92, 4),
        ('Eb6', 96, 4), ('D6', 100, 2), ('Bb5', 102, 2), ('G5', 104, 4), ('Bb5', 108, 4),
        ('A5', 112, 4), ('G5', 116, 2), ('F5', 118, 2), ('E5', 120, 4), ('C#5', 124, 4),
        # Seção B: Sobrecarga da Forja & Virada Heroica
        ('F5', 128, 4), ('Bb5', 132, 4), ('D6', 136, 4), ('C6', 140, 4),
        ('E6', 144, 4), ('D6', 148, 2), ('C6', 150, 2), ('G5', 152, 4), ('C6', 156, 4),
        ('D6', 160, 2), ('E6', 162, 2), ('F6', 164, 4), ('E6', 168, 2), ('D6', 170, 2), ('A5', 172, 4),
        ('C6', 176, 4), ('A5', 180, 4), ('F5', 184, 4), ('A5', 188, 4),
        ('Bb5', 192, 3), ('A5', 195, 3), ('G5', 198, 2), ('D5', 200, 4), ('G5', 204, 4),
        ('Eb6', 208, 4), ('D6', 212, 4), ('Bb5', 216, 4), ('G5', 220, 4),
        ('A5', 224, 4), ('E5', 228, 4), ('A5', 232, 4), ('C#6', 236, 4),
        ('E6', 240, 4), ('D6', 244, 2), ('C#6', 246, 2), ('A5', 248, 4), ('G5', 252, 4),
    ]
    for note, st, dur in lead:
        tb.add_note('guitar', note, st, dur, vel=0.80, pan=0.24)
        if st >= 128:
            tb.add_note('synth_lead', note, st, dur, vel=0.34, pan=-0.26)

    tb.write_wav(os.path.join(out_dir, 'ep2_boss_medeiros_forja.wav'))


def compose_sacrificio_estrada(out_dir):
    """10. Sacrifício de Boleto & Estrada para o Amanhã (86 BPM, Sol menor -> Si♭ Maior heroico)."""
    tb = TrackBuilder(bpm=86, total_steps=128, echo_ms=340, echo_wet=0.32)

    prog = [
        # Parte A (Sol menor solene — Sacrifício de Boleto)
        (['G2', 'Bb2', 'D3', 'G3'], 'G1'),
        (['Eb2', 'G2', 'Bb2', 'Eb3'], 'Eb1'),
        (['C2', 'Eb2', 'G2', 'C3'], 'C1'),
        (['D2', 'F#2', 'A2', 'D3'], 'D1'),
        # Parte B (Si♭ Maior — Esperança na Estrada Final)
        (['Bb2', 'D3', 'F3', 'Bb3'], 'Bb1'),
        (['F2', 'A2', 'C3', 'F3'], 'F1'),
        (['Eb2', 'G2', 'Bb2', 'D3'], 'Eb1'),
        (['F2', 'A2', 'C3', 'Eb3'], 'F1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        tb.add_chord('strings', chord, b, 15.5, vel=0.56, pan=-0.18)
        tb.add_chord('epiano', chord, b, 8, vel=0.44, pan=0.18)
        tb.add_note('bass', bass, b, 14, vel=0.56)
        # Harpa subindo
        for idx, n in enumerate(chord):
            tb.add_note('harp', n, b + idx * 4, 5, vel=0.42, pan=0.30 if idx % 2 == 0 else -0.25)
        if bar in (0, 4):
            tb.add_note('bell', chord[3], b, 10, vel=0.46, pan=-0.35)
        if bar >= 4:
            # Pulso suave de caminhada na Estrada Final
            tb.add_drum('kick', b, vel=0.42)
            tb.add_drum('kick', b + 8, vel=0.34)

    melody = [
        ('D5', 0, 6), ('C5', 6, 2), ('Bb4', 8, 8),
        ('G4', 16, 6), ('Bb4', 22, 2), ('Eb5', 24, 8),
        ('D5', 32, 4), ('C5', 36, 4), ('Bb4', 40, 4), ('G4', 44, 4),
        ('A4', 48, 12), ('F#4', 60, 4),
        ('Bb4', 64, 4), ('D5', 68, 4), ('F5', 72, 6), ('Eb5', 78, 2),
        ('D5', 80, 6), ('C5', 86, 2), ('A4', 88, 8),
        ('G4', 96, 4), ('Bb4', 100, 4), ('D5', 104, 4), ('C5', 108, 4),
        ('C5', 112, 8), ('Bb4', 120, 4), ('A4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.72, pan=0.10)

    tb.write_wav(os.path.join(out_dir, 'ep2_sacrificio_estrada.wav'))


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.abspath(os.path.join(script_dir, '..', 'assets', 'audio'))
    os.makedirs(out_dir, exist_ok=True)

    composers = [
        ('ep2_praca_cinzas.wav', compose_praca_cinzas),
        ('ep2_luto_sobreviventes.wav', compose_luto_sobreviventes),
        ('ep2_mercado_resistencia.wav', compose_mercado_resistencia),
        ('ep2_escola_ecos.wav', compose_escola_ecos),
        ('ep2_pacto_mv.wav', compose_pacto_mv),
        ('ep2_combate_bots.wav', compose_combate_bots),
        ('ep2_sabotagem_urgencia.wav', compose_sabotagem_urgencia),
        ('ep2_templo_forja.wav', compose_templo_forja),
        ('ep2_boss_medeiros_forja.wav', compose_boss_medeiros_forja),
        ('ep2_sacrificio_estrada.wav', compose_sacrificio_estrada),
    ]

    for filename, fn in composers:
        fn(out_dir)
        path = os.path.join(out_dir, filename)
        size_kb = os.path.getsize(path) / 1024.0
        print(f'Gerado: {filename} ({size_kb:.1f} KB)')


if __name__ == '__main__':
    main()
