#!/usr/bin/env python3
"""
Gerador da Trilha Sonora 16-bit SNES — Episódio 1: O Último Dia no Sesc
Projeto: Guerra Civil do Multiverso

Sintetiza 9 faixas musicais inéditas em estilo SNES (SPC700: multi-canal,
eco estéreo característico do console e loop perfeitamente contínuo sem cliques)
para complementar `Midday_at_the_Plaza.ogg` e `Beneath_a_Dying_Star.ogg`:

  1. ep1_sesc_interiores.wav   — Interiores calmos do Sesc (Biblioteca, Salas, Ateliê, Teatro)
  2. ep1_quadra_energia.wav    — Quadra Poliesportiva & Minigames (Pênaltis, Gato, Debate)
  3. ep1_capela_sagrada.wav    — Capela do Sesc (Seminarista Alves)
  4. ep1_sesc_corrompido.wav   — Sesc invadido pós-fenda (Subsolo, Armário, Corredores)
  5. ep1_combate_escaramuca.wav— Combates contra inimigos comuns (Eco, Rascunho, Sentinela, Soldados)
  6. ep1_grimorio_mv.wav       — Ato II: Sala de Aula de Mv & A Tentação do Grimório
  7. ep1_duelo_interno.wav     — Duelos Internos (Reflexo Sombrio / Guardião / Demônio da Dúvida)
  8. ep1_colapso_fuga.wav      — Ato III: Fuga do Sesc em colapso (barra de integridade)
  9. ep1_vitoria_epilogo.wav   — Encerramento do Cap. 1 (Praça do Caos & União dos 7)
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


# Cache de timbres pré-renderizados: (inst, midi, dur_samples, vel_bucket) -> array('d')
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
        # Rhodes 16-bit quente (FM suave + decaimento orgânico)
        atk = max(1, int(0.008 * SR))
        rel = max(1, int(0.06 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 2.6)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 1.4 * math.exp(-t * 9.0) * math.sin(2.0 * w * i)
            s = math.sin(w * i + mod) + 0.22 * math.sin(3.0 * w * i) * math.exp(-t * 6.0)
            buf[i] = s * env * vel_q * 0.42

    elif inst == 'flute':
        # Flauta doce SNES com vibrato suave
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
            s = math.sin(phase) + 0.28 * math.sin(2.0 * phase) + 0.08 * math.sin(3.0 * phase)
            buf[i] = s * env * vel_q * 0.34

    elif inst == 'strings':
        # Ensemble de cordas SNES (duas vozes levemente desafinadas + envelope lento)
        atk = max(1, int(0.14 * SR))
        rel = max(1, int(0.12 * SR))
        w1 = w * 0.9975
        w2 = w * 1.0025
        for i in range(n):
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            # Onda saw suavizada (4 harmônicos)
            s1 = (math.sin(w1 * i) + 0.5 * math.sin(2 * w1 * i) +
                  0.28 * math.sin(3 * w1 * i) + 0.14 * math.sin(4 * w1 * i))
            s2 = (math.sin(w2 * i) + 0.5 * math.sin(2 * w2 * i) +
                  0.28 * math.sin(3 * w2 * i) + 0.14 * math.sin(4 * w2 * i))
            buf[i] = (s1 + s2) * 0.16 * env * vel_q

    elif inst == 'organ':
        # Órgão de tubos sacro SNES
        atk = max(1, int(0.03 * SR))
        rel = max(1, int(0.08 * SR))
        for i in range(n):
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.7 * math.sin(w * i) +
                 0.45 * math.sin(2.0 * w * i) +
                 0.25 * math.sin(3.0 * w * i) +
                 0.18 * math.sin(4.0 * w * i) +
                 0.09 * math.sin(6.0 * w * i))
            buf[i] = s * env * vel_q * 0.25

    elif inst == 'harpsichord':
        # Cravo gótico 16-bit (Castlevania / Grimório)
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.04 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 4.2)
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.65 * math.sin(w * i) +
                 0.55 * math.sin(2 * w * i) +
                 0.40 * math.sin(3 * w * i) +
                 0.28 * math.sin(4 * w * i) +
                 0.18 * math.sin(5 * w * i) +
                 0.12 * math.sin(6 * w * i))
            buf[i] = s * env * vel_q * 0.26

    elif inst == 'harp':
        # Harpa brilhante SNES
        atk = max(1, int(0.005 * SR))
        rel = max(1, int(0.05 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 3.4)
            if i > n - rel:
                env *= (n - i) / rel
            s = (0.85 * math.sin(w * i) +
                 0.35 * math.sin(2 * w * i) * math.exp(-t * 4.5) +
                 0.18 * math.sin(3 * w * i) * math.exp(-t * 7.0))
            buf[i] = s * env * vel_q * 0.36

    elif inst == 'brass':
        # Metais synth 16-bit energéticos
        atk = max(1, int(0.028 * SR))
        rel = max(1, int(0.045 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.82 + 0.18 * math.exp(-t * 6.0))
            if i > n - rel:
                env *= (n - i) / rel
            bite = min(1.0, t * 20.0)
            s = (0.75 * math.sin(w * i) +
                 0.55 * bite * math.sin(2 * w * i) +
                 0.38 * bite * math.sin(3 * w * i) +
                 0.22 * bite * math.sin(4 * w * i) +
                 0.12 * bite * math.sin(5 * w * i))
            buf[i] = s * env * vel_q * 0.24

    elif inst == 'guitar':
        # Guitarra overdrive 16-bit (Mega Man X / SNES Boss)
        atk = max(1, int(0.006 * SR))
        rel = max(1, int(0.04 * SR))
        vib_w = TWO_PI * 6.0 * inv_sr
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else (0.78 + 0.22 * math.exp(-t * 3.5))
            if i > n - rel:
                env *= (n - i) / rel
            vib = 1.0 + 0.005 * min(1.0, t * 5.0) * math.sin(vib_w * i)
            phase += w * vib
            raw = (math.sin(phase) + 0.65 * math.sin(2 * phase) +
                   0.45 * math.sin(3 * phase) + 0.25 * math.sin(4 * phase))
            s = math.tanh(raw * 1.9)
            buf[i] = s * env * vel_q * 0.34

    elif inst == 'synth_lead':
        # Lead pulse/saw SNES clássico
        atk = max(1, int(0.01 * SR))
        rel = max(1, int(0.04 * SR))
        vib_w = TWO_PI * 5.6 * inv_sr
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else 1.0
            if i > n - rel:
                env *= (n - i) / rel
            vib = 1.0 + 0.004 * min(1.0, t * 4.5) * math.sin(vib_w * i)
            phase += w * vib
            # Pulse aproximado por harmônicos ímpares + toque de 2º harmônico
            s = (0.85 * math.sin(phase) +
                 0.25 * math.sin(2 * phase) +
                 0.30 * math.sin(3 * phase) +
                 0.16 * math.sin(5 * phase))
            buf[i] = s * env * vel_q * 0.30

    elif inst == 'bass':
        # Baixo 16-bit firme (triângulo + pluck suave)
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

    elif inst == 'bell':
        # Sino tubular / cristalino FM
        atk = max(1, int(0.004 * SR))
        rel = max(1, int(0.08 * SR))
        for i in range(n):
            t = i * inv_sr
            env = (i / atk) if i < atk else math.exp(-t * 2.1)
            if i > n - rel:
                env *= (n - i) / rel
            mod = 2.2 * math.exp(-t * 3.8) * math.sin(2.756 * w * i)
            s = math.sin(w * i + mod) + 0.25 * math.sin(2.0 * w * i) * math.exp(-t * 3.2)
            buf[i] = s * env * vel_q * 0.32

    elif inst == 'choir':
        # Pad vocal/coral sintético SNES (formantes suaves)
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

    rng = random.Random(101 + hash(kind) % 997)
    inv_sr = 1.0 / SR

    if kind == 'kick':
        n = int(0.17 * SR)
        buf = array('d', [0.0]) * n
        phase = 0.0
        for i in range(n):
            t = i * inv_sr
            f = 48.0 + 115.0 * math.exp(-t * 34.0)
            phase += TWO_PI * f * inv_sr
            env = math.exp(-t * 17.0)
            click = math.exp(-t * 180.0) * 0.35
            buf[i] = (math.sin(phase) + click) * env * vel_q * 0.62

    elif kind == 'snare':
        n = int(0.15 * SR)
        buf = array('d', [0.0]) * n
        lp = 0.0
        for i in range(n):
            t = i * inv_sr
            noise = rng.uniform(-1.0, 1.0)
            lp = lp * 0.35 + noise * 0.65
            body = math.sin(TWO_PI * (185.0 - 40.0 * t) * t) * math.exp(-t * 28.0)
            env = math.exp(-t * 21.0)
            buf[i] = (lp * 0.68 + body * 0.52) * env * vel_q * 0.44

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

    elif kind == 'open_hat':
        n = int(0.18 * SR)
        buf = array('d', [0.0]) * n
        prev = 0.0
        for i in range(n):
            t = i * inv_sr
            noise = rng.uniform(-1.0, 1.0)
            hp = noise - prev * 0.85
            prev = noise
            env = math.exp(-t * 18.0)
            buf[i] = hp * env * vel_q * 0.20

    elif kind == 'tick':
        # Tic-tac de relógio (Grimório do Mv / Tensão)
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
            f = 95.0 + 60.0 * math.exp(-t * 22.0)
            phase += TWO_PI * f * inv_sr
            env = math.exp(-t * 18.0)
            buf[i] = math.sin(phase) * env * vel_q * 0.45

    else:
        buf = array('d', [0.0])

    _DRUM_CACHE[key] = buf
    return buf


class TrackBuilder:
    """Construtor polifônico estéreo com wrap-around perfeito para loops sem clique."""

    def __init__(self, bpm, total_steps, steps_per_beat=4, echo_ms=260, echo_wet=0.22):
        self.bpm = bpm
        self.total_steps = total_steps
        self.steps_per_beat = steps_per_beat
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

        # Eco estéreo estilo SNES SPC700 (ping-pong com wrap circular para loop 100% contínuo!)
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

        # Soft-limiting + normalização para -2.5 dBFS (equilibrado com os .ogg de estúdio)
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
# COMPOSIÇÕES DAS 9 FAIXAS INÉDITAS DO EPISÓDIO 1 (16-BIT SNES)
# =============================================================================

def compose_sesc_interiores(out_dir):
    """Biblioteca, Salas 101/102, Ateliê, Teatro, Lab., Corredores (calmo/acolhedor, 108 BPM, Fá Maior)."""
    tb = TrackBuilder(bpm=108, total_steps=128, echo_ms=280, echo_wet=0.24)

    prog = [
        (['F3', 'A3', 'C4', 'E4'], 'F2'),
        (['D3', 'F3', 'A3', 'C4'], 'D2'),
        (['Bb2', 'D3', 'F3', 'A3'], 'Bb1'),
        (['C3', 'E3', 'G3', 'Bb3'], 'C2'),
        (['A2', 'C3', 'E3', 'G3'], 'A1'),
        (['D3', 'F3', 'A3', 'C4'], 'D2'),
        (['G2', 'Bb2', 'D3', 'F3'], 'G1'),
        (['C3', 'E3', 'G3', 'C4'], 'C2'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        # Piano elétrico aconchegante
        tb.add_chord('epiano', chord, b, 6, vel=0.58, pan=-0.25)
        tb.add_chord('epiano', chord, b + 8, 6, vel=0.45, pan=-0.25)
        # Baixo pizzicato suave
        tb.add_note('bass', bass, b, 4, vel=0.62, pan=0.0)
        tb.add_note('bass', bass, b + 6, 2, vel=0.42, pan=0.0)
        tb.add_note('bass', chord[2], b + 10, 4, vel=0.40, pan=0.0)
        # Harpa leve em arpejo
        for s in range(0, 16, 4):
            tb.add_note('harp', chord[(s // 4) % len(chord)], b + s, 3, vel=0.30, pan=0.35)
        # Percussão muito sutil
        tb.add_drum('hat', b + 4, vel=0.22, pan=0.2)
        tb.add_drum('hat', b + 12, vel=0.25, pan=0.2)
        tb.add_drum('kick', b, vel=0.34, pan=0.0)

    melody = [
        ('A4', 0, 4), ('C5', 4, 4), ('A4', 8, 3), ('G4', 11, 2), ('F4', 13, 3),
        ('A4', 16, 6), ('G4', 22, 2), ('F4', 24, 4), ('E4', 28, 4),
        ('D4', 32, 4), ('F4', 36, 4), ('A4', 40, 4), ('G4', 44, 4),
        ('G4', 48, 6), ('A4', 54, 2), ('G4', 56, 6), ('E4', 62, 2),
        ('C5', 64, 4), ('A4', 68, 4), ('G4', 72, 4), ('E4', 76, 4),
        ('F4', 80, 6), ('A4', 86, 2), ('C5', 88, 4), ('D5', 92, 4),
        ('Bb4', 96, 4), ('A4', 100, 4), ('G4', 104, 4), ('F4', 108, 4),
        ('G4', 112, 6), ('F4', 118, 2), ('E4', 120, 4), ('G4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.72, pan=0.18)

    tb.write_wav(os.path.join(out_dir, 'ep1_sesc_interiores.wav'))


def compose_quadra_energia(out_dir):
    """Quadra Poliesportiva & Minigames (Pênaltis, Gato, Debate — 132 BPM, Dó Maior esportivo)."""
    tb = TrackBuilder(bpm=132, total_steps=128, echo_ms=210, echo_wet=0.18)

    prog = [
        (['C4', 'E4', 'G4'], 'C2', 'G2'),
        (['G3', 'B3', 'D4'], 'G2', 'D3'),
        (['A3', 'C4', 'E4'], 'A2', 'E3'),
        (['F3', 'A3', 'C4'], 'F2', 'C3'),
        (['C4', 'E4', 'G4'], 'C2', 'G2'),
        (['F3', 'A3', 'C4'], 'F2', 'C3'),
        (['D3', 'F3', 'A3'], 'D2', 'A2'),
        (['G3', 'B3', 'D4'], 'G2', 'B2'),
    ]

    for bar, (chord, b1, b2) in enumerate(prog):
        b = bar * 16
        # Metais em contratempo animado
        tb.add_chord('brass', chord, b + 2, 2, vel=0.52, pan=-0.3)
        tb.add_chord('brass', chord, b + 10, 2, vel=0.48, pan=-0.3)
        # Baixo saltitante funk 16-bit
        for off, note, d in [(0, b1, 2), (3, b1, 1), (4, b2, 2), (8, b1, 2), (11, b2, 2), (14, b2, 2)]:
            tb.add_note('bass', note, b + off, d, vel=0.78, pan=0.0)
        # Bateria arcade
        for s in (0, 6, 8, 14):
            tb.add_drum('kick', b + s, vel=0.82)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.78)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.52 if s % 4 == 2 else 0.34, pan=0.25)

    melody = [
        ('E5', 0, 2), ('G5', 2, 2), ('E5', 4, 2), ('C5', 6, 2), ('D5', 8, 3), ('E5', 11, 3), ('C5', 14, 2),
        ('D5', 16, 4), ('B4', 20, 2), ('G4', 22, 2), ('B4', 24, 4), ('D5', 28, 4),
        ('C5', 32, 2), ('E5', 34, 2), ('A5', 36, 4), ('G5', 40, 2), ('E5', 42, 2), ('C5', 44, 4),
        ('A4', 48, 2), ('C5', 50, 2), ('F5', 52, 4), ('E5', 56, 4), ('D5', 60, 4),
        ('E5', 64, 2), ('G5', 66, 2), ('C6', 68, 4), ('B5', 72, 2), ('G5', 74, 2), ('E5', 76, 4),
        ('F5', 80, 2), ('A5', 82, 2), ('G5', 84, 2), ('F5', 86, 2), ('E5', 88, 4), ('C5', 92, 4),
        ('D5', 96, 3), ('F5', 99, 3), ('A5', 102, 2), ('G5', 104, 4), ('F5', 108, 4),
        ('G5', 112, 4), ('D5', 116, 2), ('E5', 118, 2), ('F5', 120, 2), ('G5', 122, 2), ('B5', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('synth_lead', note, st, dur, vel=0.72, pan=0.22)

    tb.write_wav(os.path.join(out_dir, 'ep1_quadra_energia.wav'))


def compose_capela_sagrada(out_dir):
    """Capela do Sesc (Seminarista Alves — 76 BPM, Sol Maior / Mi menor solene)."""
    tb = TrackBuilder(bpm=76, total_steps=128, echo_ms=360, echo_wet=0.34)

    prog = [
        (['G3', 'B3', 'D4', 'G4'], 'G2'),
        (['E3', 'G3', 'B3', 'E4'], 'E2'),
        (['C3', 'E3', 'G3', 'B3'], 'C2'),
        (['D3', 'F#3', 'A3', 'D4'], 'D2'),
        (['B2', 'D3', 'F#3', 'B3'], 'B1'),
        (['E3', 'G3', 'B3', 'D4'], 'E2'),
        (['C3', 'E3', 'G3', 'C4'], 'C2'),
        (['D3', 'F#3', 'A3', 'C4'], 'D2'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        tb.add_chord('organ', chord, b, 15.5, vel=0.55, pan=-0.2)
        tb.add_chord('strings', chord, b, 15.5, vel=0.45, pan=0.2)
        tb.add_note('bass', bass, b, 14, vel=0.52, pan=0.0)
        # Harpa arpejada suave
        arp = chord + [chord[2], chord[1], chord[2], chord[3]]
        for idx, n in enumerate(arp):
            tb.add_note('harp', n, b + idx * 2, 3, vel=0.34, pan=0.32 if idx % 2 == 0 else -0.32)
        # Sino tubular distante a cada 2 compassos
        if bar % 2 == 0:
            tb.add_note('bell', chord[3], b, 10, vel=0.42, pan=0.38)

    melody = [
        ('B4', 0, 6), ('A4', 6, 2), ('G4', 8, 8),
        ('E4', 16, 6), ('G4', 22, 2), ('B4', 24, 8),
        ('C5', 32, 6), ('B4', 38, 2), ('A4', 40, 4), ('G4', 44, 4),
        ('A4', 48, 12), ('F#4', 60, 4),
        ('D5', 64, 6), ('B4', 70, 2), ('F#4', 72, 8),
        ('G4', 80, 6), ('A4', 86, 2), ('B4', 88, 8),
        ('E5', 96, 6), ('D5', 102, 2), ('C5', 104, 4), ('B4', 108, 4),
        ('A4', 112, 10), ('B4', 122, 2), ('A4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.62, pan=0.05)

    tb.write_wav(os.path.join(out_dir, 'ep1_capela_sagrada.wav'))


def compose_sesc_corrompido(out_dir):
    """Sesc após o céu se partir: Subsolo, Armário Bloco A, Corredores invadidos (116 BPM, Mi menor frígio)."""
    tb = TrackBuilder(bpm=116, total_steps=128, echo_ms=260, echo_wet=0.28)

    prog = [
        (['E3', 'G3', 'B3'], 'E2'),
        (['F3', 'A3', 'C4'], 'F2'),
        (['E3', 'G3', 'B3'], 'E2'),
        (['D3', 'F3', 'A3'], 'D2'),
        (['C3', 'E3', 'G3'], 'C2'),
        (['B2', 'D#3', 'F#3'], 'B1'),
        (['E3', 'G3', 'B3'], 'E2'),
        (['F3', 'A3', 'B3'], 'F2'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        # Pulso grave de tensão
        for s in range(0, 16, 2):
            tb.add_note('bass', bass, b + s, 1.6, vel=0.72 if s % 4 == 0 else 0.48, pan=0.0)
        # Pad sombrio
        tb.add_chord('strings', chord, b, 15, vel=0.42, pan=-0.25)
        # Arpejo cristalino tenso
        for s in range(0, 16, 4):
            tb.add_note('harpsichord', chord[(s // 4) % 3], b + s, 2.5, vel=0.40, pan=0.35)
        # Batida seca de alerta
        tb.add_drum('kick', b, vel=0.72)
        tb.add_drum('kick', b + 10, vel=0.58)
        tb.add_drum('tick', b + 4, vel=0.55, pan=0.3)
        tb.add_drum('tick', b + 12, vel=0.55, pan=-0.3)
        if bar % 2 == 1:
            tb.add_drum('snare', b + 12, vel=0.45)

    melody = [
        ('E4', 0, 6), ('F4', 6, 2), ('E4', 8, 4), ('B3', 12, 4),
        ('C5', 16, 6), ('B4', 22, 2), ('A4', 24, 8),
        ('G4', 32, 4), ('F#4', 36, 4), ('E4', 40, 8),
        ('F4', 48, 6), ('E4', 54, 2), ('D4', 56, 8),
        ('G4', 64, 6), ('A4', 70, 2), ('G4', 72, 4), ('E4', 76, 4),
        ('F#4', 80, 6), ('D#4', 86, 2), ('B3', 88, 8),
        ('B4', 96, 4), ('A4', 100, 4), ('G4', 104, 4), ('F4', 108, 4),
        ('E4', 112, 10), ('F4', 122, 2), ('D#4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('choir', note, st, dur, vel=0.65, pan=0.12)

    tb.write_wav(os.path.join(out_dir, 'ep1_sesc_corrompido.wav'))


def compose_combate_escaramuca(out_dir):
    """Combate contra inimigos comuns (Eco de Tinta, Rascunho, Sentinela, Soldados — 148 BPM, Ré menor)."""
    tb = TrackBuilder(bpm=148, total_steps=128, echo_ms=190, echo_wet=0.18)

    prog = [
        (['D3', 'A3', 'D4'], 'D2', 'D3'),
        (['D3', 'A3', 'D4'], 'D2', 'C3'),
        (['Bb2', 'F3', 'Bb3'], 'Bb1', 'Bb2'),
        (['C3', 'G3', 'C4'], 'C2', 'C3'),
        (['D3', 'A3', 'D4'], 'D2', 'A2'),
        (['G2', 'D3', 'G3'], 'G1', 'G2'),
        (['Bb2', 'F3', 'Bb3'], 'Bb1', 'F2'),
        (['A2', 'E3', 'A3'], 'A1', 'E2'),
    ]

    for bar, (power, b_lo, b_hi) in enumerate(prog):
        b = bar * 16
        # Baixo galopante 16-bit
        for s in range(0, 16, 2):
            tb.add_note('bass', b_lo if s % 4 == 0 else b_hi, b + s, 1.6, vel=0.80)
        # Power chords de guitarra nos ataques
        tb.add_chord('guitar', power, b, 3.5, vel=0.54, pan=-0.35)
        tb.add_chord('guitar', power, b + 6, 2.0, vel=0.48, pan=-0.35)
        tb.add_chord('guitar', power, b + 10, 3.5, vel=0.52, pan=-0.35)
        # Bateria enérgica SNES
        for s in (0, 3, 8, 10):
            tb.add_drum('kick', b + s, vel=0.88)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.84)
        if bar == 7:
            tb.add_drum('tom', b + 13, vel=0.72, pan=-0.2)
            tb.add_drum('tom', b + 14, vel=0.78, pan=0.2)
            tb.add_drum('snare', b + 15, vel=0.88)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.50 if s % 4 == 2 else 0.35, pan=0.3)

    lead = [
        ('D5', 0, 2), ('F5', 2, 2), ('A5', 4, 4), ('G5', 8, 2), ('F5', 10, 2), ('E5', 12, 4),
        ('D5', 16, 2), ('E5', 18, 2), ('F5', 20, 4), ('A5', 24, 4), ('G5', 28, 4),
        ('F5', 32, 3), ('D5', 35, 3), ('Bb4', 38, 2), ('D5', 40, 4), ('F5', 44, 4),
        ('E5', 48, 4), ('G5', 52, 4), ('C6', 56, 4), ('A5', 60, 4),
        ('D5', 64, 2), ('F5', 66, 2), ('A5', 68, 2), ('D6', 70, 2), ('C6', 72, 4), ('A5', 76, 4),
        ('G5', 80, 2), ('A5', 82, 2), ('Bb5', 84, 4), ('A5', 88, 4), ('G5', 92, 4),
        ('F5', 96, 4), ('D5', 100, 4), ('Bb4', 104, 4), ('D5', 108, 4),
        ('E5', 112, 4), ('A4', 116, 2), ('C#5', 118, 2), ('E5', 120, 4), ('A5', 124, 4),
    ]
    for note, st, dur in lead:
        tb.add_note('synth_lead', note, st, dur, vel=0.76, pan=0.25)

    tb.write_wav(os.path.join(out_dir, 'ep1_combate_escaramuca.wav'))


def compose_grimorio_mv(out_dir):
    """Ato II: Sala de Aula de Mv & Tentação do Grimório (92 BPM, Dó# menor gótico + relógio)."""
    tb = TrackBuilder(bpm=92, total_steps=128, echo_ms=320, echo_wet=0.32)

    prog = [
        (['C#3', 'E3', 'G#3', 'C#4'], 'C#2'),
        (['A2', 'C#3', 'E3', 'A3'], 'A1'),
        (['F#2', 'A2', 'C#3', 'F#3'], 'F#1'),
        (['G#2', 'B#2', 'D#3', 'G#3'], 'G#1'),
        (['C#3', 'E3', 'G#3', 'B3'], 'C#2'),
        (['A2', 'C#3', 'E3', 'G#3'], 'A1'),
        (['D#2', 'F#2', 'A2', 'C#3'], 'D#2'),
        (['G#2', 'C3', 'D#3', 'G#3'], 'G#1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        # Órgão sombrio de fundo
        tb.add_chord('organ', chord, b, 15.5, vel=0.40, pan=-0.25)
        tb.add_note('bass', bass, b, 12, vel=0.58)
        # Cravo em arpejo gótico contínuo (colcheias)
        arp = [chord[0], chord[1], chord[2], chord[3], chord[2], chord[1], chord[3], chord[2]]
        for idx, n in enumerate(arp):
            tb.add_note('harpsichord', n, b + idx * 2, 2.2, vel=0.48, pan=0.28 if idx % 2 == 0 else -0.22)
        # Tic-tac rítmico simbolizando memórias sendo contadas/sacrificadas
        for s in (0, 4, 8, 12):
            tb.add_drum('tick', b + s, vel=0.52 if s % 8 == 0 else 0.34, pan=0.35 if s % 8 == 0 else -0.35)
        if bar % 2 == 0:
            tb.add_note('bell', chord[3], b, 8, vel=0.30, pan=-0.4)

    melody = [
        ('G#4', 0, 6), ('A4', 6, 2), ('G#4', 8, 4), ('E4', 12, 4),
        ('F#4', 16, 6), ('E4', 22, 2), ('C#4', 24, 8),
        ('A4', 32, 6), ('G#4', 38, 2), ('F#4', 40, 4), ('E4', 44, 4),
        ('D#4', 48, 10), ('C4', 58, 2), ('D#4', 60, 4),
        ('C#5', 64, 6), ('B4', 70, 2), ('G#4', 72, 4), ('E4', 76, 4),
        ('A4', 80, 6), ('G#4', 86, 2), ('E4', 88, 8),
        ('F#4', 96, 4), ('A4', 100, 4), ('G#4', 104, 4), ('F#4', 108, 4),
        ('G#4', 112, 8), ('D#4', 120, 4), ('C4', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('choir', note, st, dur, vel=0.66, pan=0.05)

    tb.write_wav(os.path.join(out_dir, 'ep1_grimorio_mv.wav'))


def compose_duelo_interno(out_dir):
    """Duelos Internos: Reflexo Sombrio / Guardião (Mv) & Demônio da Dúvida (Alves) — 156 BPM, Fá# menor."""
    tb = TrackBuilder(bpm=156, total_steps=128, echo_ms=195, echo_wet=0.22)

    prog = [
        (['F#3', 'A3', 'C#4'], 'F#2', 'C#3'),
        (['D3', 'F#3', 'A3'], 'D2', 'A2'),
        (['E3', 'G#3', 'B3'], 'E2', 'B2'),
        (['C#3', 'F3', 'G#3'], 'C#2', 'G#2'),
        (['F#3', 'A3', 'C#4'], 'F#2', 'F#3'),
        (['B2', 'D3', 'F#3'], 'B1', 'F#2'),
        (['D3', 'F#3', 'A3'], 'D2', 'A2'),
        (['C#3', 'F3', 'G#3'], 'C#2', 'G#2'),
    ]

    for bar, (chord, b1, b2) in enumerate(prog):
        b = bar * 16
        # Baixo acelerado em colcheias
        for s in range(0, 16, 2):
            tb.add_note('bass', b1 if s % 4 == 0 else b2, b + s, 1.5, vel=0.82)
        # Coral/strings épico + cravo neoclássico
        tb.add_chord('choir', chord, b, 15, vel=0.48, pan=-0.2)
        for s in range(0, 16, 2):
            tb.add_note('harpsichord', chord[(s // 2) % 3], b + s, 1.5, vel=0.38, pan=-0.38)
        # Bateria de chefe dupla
        for s in (0, 2, 6, 8, 10, 14):
            tb.add_drum('kick', b + s, vel=0.86)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.88)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.45, pan=0.3)

    guitar_melody = [
        ('F#5', 0, 2), ('G#5', 2, 2), ('A5', 4, 4), ('G#5', 8, 2), ('F#5', 10, 2), ('C#5', 12, 4),
        ('D5', 16, 4), ('F#5', 20, 4), ('A5', 24, 4), ('F#5', 28, 4),
        ('G#5', 32, 2), ('A5', 34, 2), ('B5', 36, 4), ('A5', 40, 2), ('G#5', 42, 2), ('E5', 44, 4),
        ('F5', 48, 6), ('G#5', 54, 2), ('C#6', 56, 8),
        ('F#5', 64, 2), ('A5', 66, 2), ('C#6', 68, 4), ('B5', 72, 2), ('A5', 74, 2), ('G#5', 76, 4),
        ('B5', 80, 4), ('F#5', 84, 4), ('D5', 88, 4), ('F#5', 92, 4),
        ('A5', 96, 3), ('G#5', 99, 3), ('F#5', 102, 2), ('D5', 104, 4), ('F#5', 108, 4),
        ('G#5', 112, 4), ('F5', 116, 4), ('C#5', 120, 4), ('G#5', 124, 4),
    ]
    for note, st, dur in guitar_melody:
        tb.add_note('guitar', note, st, dur, vel=0.78, pan=0.25)

    tb.write_wav(os.path.join(out_dir, 'ep1_duelo_interno.wav'))


def compose_colapso_fuga(out_dir):
    """Ato III: Fuga do Sesc em Colapso (barra de integridade 100 -> 0 — 164 BPM, Mi menor urgente)."""
    tb = TrackBuilder(bpm=164, total_steps=128, echo_ms=175, echo_wet=0.16)

    prog = [
        (['E3', 'B3', 'E4'], 'E2'),
        (['G3', 'D4', 'G4'], 'G2'),
        (['A3', 'E4', 'A4'], 'A2'),
        (['B3', 'F#4', 'B4'], 'B2'),
        (['C4', 'G4', 'C5'], 'C2'),
        (['A3', 'E4', 'A4'], 'A2'),
        (['F3', 'C4', 'F4'], 'F2'),
        (['B3', 'D#4', 'F#4'], 'B2'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        # Baixo frenético em semicolcheias / colcheias
        for s in range(0, 16, 2):
            tb.add_note('bass', bass, b + s, 1.4, vel=0.84 if s % 4 == 0 else 0.62)
        # Metais dramáticos de emergência
        tb.add_chord('brass', chord, b, 3, vel=0.56, pan=-0.3)
        tb.add_chord('brass', chord, b + 8, 3, vel=0.52, pan=-0.3)
        # Bateria de corrida urgente
        for s in (0, 3, 6, 8, 11, 14):
            tb.add_drum('kick', b + s, vel=0.88)
        for s in (4, 12):
            tb.add_drum('snare', b + s, vel=0.90)
        for s in range(0, 16, 2):
            tb.add_drum('hat', b + s, vel=0.50, pan=0.28)
        if bar % 2 == 0:
            tb.add_note('bell', 'B5', b, 2, vel=0.24, pan=-0.45)
            tb.add_note('bell', 'E6', b + 4, 2, vel=0.22, pan=0.45)

    lead = [
        ('E5', 0, 2), ('G5', 2, 2), ('B5', 4, 2), ('E6', 6, 2), ('D6', 8, 4), ('B5', 12, 4),
        ('G5', 16, 2), ('B5', 18, 2), ('D6', 20, 4), ('B5', 24, 4), ('G5', 28, 4),
        ('A5', 32, 2), ('C6', 34, 2), ('E6', 36, 4), ('D6', 40, 2), ('C6', 42, 2), ('A5', 44, 4),
        ('B5', 48, 4), ('F#5', 52, 4), ('D#5', 56, 4), ('B5', 60, 4),
        ('C6', 64, 2), ('G5', 66, 2), ('E5', 68, 4), ('G5', 72, 2), ('C6', 74, 2), ('E6', 76, 4),
        ('D6', 80, 2), ('C6', 82, 2), ('A5', 84, 4), ('C6', 88, 4), ('E6', 92, 4),
        ('F6', 96, 4), ('E6', 100, 2), ('C6', 102, 2), ('A5', 104, 4), ('F5', 108, 4),
        ('B5', 112, 4), ('A5', 116, 2), ('G5', 118, 2), ('F#5', 120, 4), ('D#5', 124, 4),
    ]
    for note, st, dur in lead:
        tb.add_note('guitar', note, st, dur, vel=0.76, pan=0.2)
        tb.add_note('synth_lead', note, st, dur, vel=0.38, pan=-0.15)

    tb.write_wav(os.path.join(out_dir, 'ep1_colapso_fuga.wav'))


def compose_vitoria_epilogo(out_dir):
    """Encerramento do Cap. 1: Praça do Caos / Despedida do Sesc & União dos 7 (98 BPM, Dó Maior)."""
    tb = TrackBuilder(bpm=98, total_steps=128, echo_ms=310, echo_wet=0.28)

    prog = [
        (['C3', 'E3', 'G3', 'B3'], 'C2'),
        (['G2', 'B2', 'D3', 'G3'], 'G1'),
        (['A2', 'C3', 'E3', 'G3'], 'A1'),
        (['E2', 'G2', 'B2', 'E3'], 'E1'),
        (['F2', 'A2', 'C3', 'E3'], 'F1'),
        (['C3', 'E3', 'G3', 'C4'], 'C2'),
        (['D2', 'F2', 'A2', 'C3'], 'D1'),
        (['G2', 'B2', 'D3', 'F3'], 'G1'),
    ]

    for bar, (chord, bass) in enumerate(prog):
        b = bar * 16
        tb.add_chord('strings', chord, b, 15.5, vel=0.52, pan=-0.2)
        tb.add_note('bass', bass, b, 12, vel=0.56)
        # Harpa + epiano emocionantes
        for idx, n in enumerate(chord):
            tb.add_note('harp', n, b + idx * 4, 5, vel=0.40, pan=0.30 if idx % 2 == 0 else -0.25)
        tb.add_chord('epiano', chord, b, 8, vel=0.36, pan=0.15)
        tb.add_drum('kick', b, vel=0.38)
        tb.add_drum('hat', b + 8, vel=0.22, pan=0.2)

    melody = [
        ('E5', 0, 6), ('G5', 6, 2), ('C6', 8, 6), ('B5', 14, 2),
        ('G5', 16, 10), ('D5', 26, 2), ('E5', 28, 4),
        ('E5', 32, 6), ('C5', 38, 2), ('A4', 40, 4), ('C5', 44, 4),
        ('B4', 48, 12), ('G4', 60, 4),
        ('A4', 64, 4), ('C5', 68, 4), ('F5', 72, 4), ('E5', 76, 4),
        ('E5', 80, 6), ('D5', 86, 2), ('C5', 88, 8),
        ('D5', 96, 4), ('F5', 100, 4), ('A5', 104, 4), ('G5', 108, 4),
        ('G5', 112, 10), ('F5', 122, 2), ('D5', 124, 4),
    ]
    for note, st, dur in melody:
        tb.add_note('flute', note, st, dur, vel=0.72, pan=0.12)

    tb.write_wav(os.path.join(out_dir, 'ep1_vitoria_epilogo.wav'))


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.abspath(os.path.join(script_dir, '..', 'assets', 'audio'))
    os.makedirs(out_dir, exist_ok=True)

    composers = [
        ('ep1_sesc_interiores.wav', compose_sesc_interiores),
        ('ep1_quadra_energia.wav', compose_quadra_energia),
        ('ep1_capela_sagrada.wav', compose_capela_sagrada),
        ('ep1_sesc_corrompido.wav', compose_sesc_corrompido),
        ('ep1_combate_escaramuca.wav', compose_combate_escaramuca),
        ('ep1_grimorio_mv.wav', compose_grimorio_mv),
        ('ep1_duelo_interno.wav', compose_duelo_interno),
        ('ep1_colapso_fuga.wav', compose_colapso_fuga),
        ('ep1_vitoria_epilogo.wav', compose_vitoria_epilogo),
    ]

    for filename, fn in composers:
        fn(out_dir)
        path = os.path.join(out_dir, filename)
        size_kb = os.path.getsize(path) / 1024.0
        print(f'Gerado: {filename} ({size_kb:.1f} KB)')


if __name__ == '__main__':
    main()
