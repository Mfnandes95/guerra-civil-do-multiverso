#!/usr/bin/env python3
"""
1. Compõe 5 faixas originais inéditas (16-bit SNES / SPC700) para preencher todas as
   lacunas musicais dos Episódios 3 (Cânion), 4 (Sala do Trono) e 5 (Ipê Amarelo).
2. Comprime todos os arquivos .wav de assets/audio/ para .ogg (Vorbis quality=0.6,
   qualidade transparente sem perda audível) usando GStreamer e remove os .wav brutos.
"""

import os
import sys
import gi

gi.require_version('Gst', '1.0')
from gi.repository import Gst

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, 'assets', 'audio')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from generate_ep4_ep5_ost import TrackBuilder  # noqa: E402


# =============================================================================
# 1. ep3c_fenda_fogueira — Fenda do Refúgio (Fogueira, Boleto & Gato Siamês)
#    88 BPM, 16 compassos (~43.6s), Fá Maior / Ré menor acolhedor
# =============================================================================
def build_ep3c_fenda_fogueira():
    tb = TrackBuilder(bpm=88, total_steps=256, echo_ms=340, echo_wet=0.30)
    prog = [
        ('F2', ['F3', 'A3', 'C4']), ('C2', ['E3', 'G3', 'C4']),
        ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['D3', 'F3', 'Bb3']),
        ('F2', ['F3', 'A3', 'C4']), ('G2', ['D3', 'G3', 'Bb3']),
        ('C2', ['E3', 'G3', 'C4']), ('C2', ['E3', 'G3', 'Bb3']),
        ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['D3', 'F3', 'Bb3']),
        ('F2', ['F3', 'A3', 'C4']), ('C2', ['E3', 'G3', 'C4']),
        ('Bb1', ['D3', 'F3', 'Bb3']), ('A1', ['C3', 'E3', 'A3']),
        ('G2', ['D3', 'G3', 'Bb3']), ('C2', ['E3', 'G3', 'C4']),
    ]
    arp_pat = [0, 1, 2, 1, 0, 2, 1, 2]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_note('sub_bass', bass, s, 14, vel=0.55, pan=0.0)
        tb.add_chord('holo_pad', ch, s, 16, vel=0.38, pan=-0.2)
        if bar >= 8:
            tb.add_chord('strings', ch, s, 16, vel=0.42, pan=0.25)
        for i, idx in enumerate(arp_pat):
            tb.add_note('harp', ch[idx], s + i * 2, 3, vel=0.52, pan=-0.35 if i % 2 == 0 else 0.35)
        tb.add_note('epiano', ch[0], s, 8, vel=0.36, pan=0.15)
        tb.add_note('epiano', ch[2], s + 8, 8, vel=0.34, pan=0.15)

    melody = [
        (0, 'A4', 6), (6, 'C5', 4), (10, 'D5', 6),
        (16, 'C5', 6), (22, 'G4', 4), (26, 'A4', 6),
        (32, 'F4', 8), (40, 'G4', 4), (44, 'A4', 4),
        (48, 'Bb4', 8), (56, 'A4', 4), (60, 'G4', 4),
        (64, 'A4', 6), (70, 'C5', 4), (74, 'F5', 6),
        (80, 'E5', 4), (84, 'D5', 4), (88, 'C5', 8),
        (96, 'G4', 8), (104, 'A4', 4), (108, 'G4', 4),
        (112, 'E4', 12),
        (128, 'D5', 6), (134, 'E5', 4), (138, 'F5', 6),
        (144, 'D5', 6), (150, 'C5', 4), (154, 'Bb4', 6),
        (160, 'C5', 8), (168, 'A4', 4), (172, 'C5', 4),
        (176, 'G4', 12),
        (192, 'F4', 4), (196, 'G4', 4), (200, 'A4', 4), (204, 'Bb4', 4),
        (208, 'C5', 8), (216, 'A4', 8),
        (224, 'Bb4', 6), (230, 'A4', 4), (234, 'G4', 6),
        (240, 'A4', 10), (250, 'G4', 6),
    ]
    for st, n, d in melody:
        tb.add_note('flute', n, st, d, vel=0.68, pan=0.1)
        if st >= 128 and st % 16 == 0:
            tb.add_note('bell', n, st, 6, vel=0.35, pan=-0.25)
    return tb


# =============================================================================
# 2. ep3c_pilares_medo — Os 3 Pilares do Medo (Norte, Oeste, Leste)
#    138 BPM, 16 compassos (~27.8s), Mi menor tenso e eletrônico
# =============================================================================
def build_ep3c_pilares_medo():
    tb = TrackBuilder(bpm=138, total_steps=256, echo_ms=220, echo_wet=0.26)
    prog = [
        ('E2', ['E3', 'G3', 'B3']), ('E2', ['E3', 'G3', 'B3']),
        ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F#3', 'A3']),
        ('E2', ['E3', 'G3', 'B3']), ('G2', ['G3', 'B3', 'D4']),
        ('C2', ['C3', 'E3', 'G3']), ('B1', ['B2', 'D#3', 'F#3']),
        ('E2', ['E3', 'G3', 'B3']), ('C2', ['C3', 'E3', 'G3']),
        ('A1', ['A2', 'C3', 'E3']), ('B1', ['B2', 'D#3', 'F#3']),
        ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F#3', 'A3']),
        ('E2', ['E3', 'G3', 'B3']), ('B1', ['B2', 'D#3', 'F#3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_chord('strings', ch, s, 16, vel=0.48, pan=-0.3)
        for st in range(0, 16, 2):
            tb.add_note('acid_bass', bass, s + st, 2, vel=0.68 if st % 4 == 0 else 0.48, pan=0.0)
            tb.add_note('crystal_arp', ch[(st // 2) % 3], s + st, 2, vel=0.45, pan=0.35 if st % 4 == 0 else -0.35)
        for k in (0, 6, 8, 14):
            tb.add_drum('kick', s + k, vel=0.78)
        for sn in (4, 12):
            tb.add_drum('snare', s + sn, vel=0.72)
        for h in range(0, 16, 2):
            tb.add_drum('hat', s + h, vel=0.38)
        if bar >= 8:
            tb.add_chord('brass', ch, s, 6, vel=0.52, pan=0.25)

    lead = [
        (0, 'E4', 4), (4, 'G4', 2), (6, 'B4', 4), (10, 'A4', 2), (12, 'G4', 4),
        (16, 'F#4', 4), (20, 'G4', 4), (24, 'E4', 8),
        (32, 'C5', 4), (36, 'B4', 4), (40, 'G4', 4), (44, 'A4', 4),
        (48, 'F#4', 8), (56, 'D4', 4), (60, 'F#4', 4),
        (64, 'E4', 4), (68, 'B4', 4), (72, 'D5', 4), (76, 'B4', 4),
        (80, 'G4', 6), (86, 'A4', 4), (90, 'B4', 6),
        (96, 'C5', 6), (102, 'B4', 4), (106, 'A4', 6),
        (112, 'B4', 12),
        (128, 'E5', 4), (132, 'D5', 2), (134, 'B4', 4), (138, 'G4', 2), (140, 'B4', 4),
        (144, 'C5', 6), (150, 'B4', 4), (154, 'G4', 6),
        (160, 'A4', 4), (164, 'C5', 4), (168, 'E5', 4), (172, 'C5', 4),
        (176, 'B4', 8), (184, 'D#5', 8),
        (192, 'E5', 4), (196, 'G5', 4), (200, 'F#5', 4), (204, 'E5', 4),
        (208, 'D5', 6), (214, 'C5', 4), (218, 'B4', 6),
        (224, 'E5', 8), (232, 'B4', 8),
        (240, 'B4', 6), (246, 'A4', 4), (250, 'F#4', 6),
    ]
    for st, n, d in lead:
        tb.add_note('synth_lead', n, st, d, vel=0.72, pan=0.05)
        if st >= 128:
            tb.add_note('guitar', n, st, d, vel=0.45, pan=-0.2)
    return tb


# =============================================================================
# 3. ep3c_boss_mv_canion — Chefe Final Ep. 3: Mv, Comandante da Vanguarda (3 Fases)
#    158 BPM, 16 compassos (~24.3s), Dó menor épico + Coroa de 7 Pontas
# =============================================================================
def build_ep3c_boss_mv_canion():
    tb = TrackBuilder(bpm=158, total_steps=256, echo_ms=190, echo_wet=0.22)
    prog = [
        ('C2', ['C3', 'Eb3', 'G3']), ('C2', ['C3', 'Eb3', 'G3']),
        ('Ab1', ['Ab2', 'C3', 'Eb3']), ('Bb1', ['Bb2', 'D3', 'F3']),
        ('C2', ['C3', 'Eb3', 'G3']), ('Eb2', ['Eb3', 'G3', 'Bb3']),
        ('F2', ['F3', 'Ab3', 'C4']), ('G2', ['G3', 'B3', 'D4']),
        ('C2', ['C3', 'Eb3', 'G3']), ('Ab1', ['Ab2', 'C3', 'Eb3']),
        ('F2', ['F3', 'Ab3', 'C4']), ('G2', ['G3', 'B3', 'D4']),
        ('Ab1', ['Ab2', 'C3', 'Eb3']), ('Bb1', ['Bb2', 'D3', 'F3']),
        ('C2', ['C3', 'Eb3', 'G3']), ('G2', ['G3', 'B3', 'D4']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_chord('organ', ch, s, 16, vel=0.52, pan=-0.25)
        tb.add_chord('choir', ch, s, 16, vel=0.42 if bar >= 8 else 0.28, pan=0.25)
        for st in range(0, 16, 2):
            tb.add_note('acid_bass', bass, s + st, 2, vel=0.76 if st % 4 == 0 else 0.56)
            tb.add_note('harpsichord', ch[(st // 2) % 3], s + st, 2, vel=0.42, pan=-0.4 if st % 4 == 0 else 0.4)
        for k in (0, 3, 6, 8, 11, 14):
            tb.add_drum('kick', s + k, vel=0.84)
        for sn in (4, 12):
            tb.add_drum('snare', s + sn, vel=0.82)
        for h in range(0, 16, 2):
            tb.add_drum('hat', s + h, vel=0.42)
        if bar % 2 == 0:
            tb.add_chord('brass', ch, s, 4, vel=0.62, pan=0.2)

    mel = [
        (0, 'C5', 4), (4, 'Eb5', 2), (6, 'G5', 4), (10, 'F5', 2), (12, 'Eb5', 4),
        (16, 'D5', 4), (20, 'Eb5', 4), (24, 'C5', 8),
        (32, 'Ab4', 4), (36, 'C5', 4), (40, 'Eb5', 4), (44, 'C5', 4),
        (48, 'D5', 6), (54, 'F5', 4), (58, 'Bb4', 6),
        (64, 'C5', 4), (68, 'G5', 4), (72, 'Ab5', 4), (76, 'G5', 4),
        (80, 'Eb5', 6), (86, 'F5', 4), (90, 'G5', 6),
        (96, 'F5', 4), (100, 'Eb5', 4), (104, 'D5', 4), (108, 'C5', 4),
        (112, 'B4', 8), (120, 'G4', 8),
        (128, 'G5', 4), (132, 'F5', 2), (134, 'Eb5', 4), (138, 'D5', 2), (140, 'C5', 4),
        (144, 'Ab5', 6), (150, 'G5', 4), (154, 'Eb5', 6),
        (160, 'F5', 4), (164, 'Ab5', 4), (168, 'G5', 4), (172, 'F5', 4),
        (176, 'G5', 8), (184, 'B5', 8),
        (192, 'C6', 6), (198, 'Bb5', 4), (202, 'Ab5', 6),
        (208, 'Bb5', 6), (214, 'Ab5', 4), (218, 'G5', 6),
        (224, 'C6', 8), (232, 'G5', 8),
        (240, 'G5', 6), (246, 'F5', 4), (250, 'D5', 6),
    ]
    for st, n, d in mel:
        tb.add_note('guitar', n, st, d, vel=0.72, pan=-0.15)
        tb.add_note('synth_lead', n, st, d, vel=0.58, pan=0.15)
    return tb


# =============================================================================
# 4. ep4_palacio_trono — Sala do Trono de Santina (Antes do Confronto)
#    94 BPM, 16 compassos (~40.9s), Si menor solene e cósmico
# =============================================================================
def build_ep4_palacio_trono():
    tb = TrackBuilder(bpm=94, total_steps=256, echo_ms=380, echo_wet=0.34)
    prog = [
        ('B1', ['B2', 'D3', 'F#3']), ('G1', ['G2', 'B2', 'D3']),
        ('A1', ['A2', 'C#3', 'E3']), ('F#1', ['F#2', 'A#2', 'C#3']),
        ('B1', ['B2', 'D3', 'F#3']), ('E2', ['E3', 'G3', 'B3']),
        ('C#2', ['C#3', 'E3', 'G3']), ('F#1', ['F#2', 'A#2', 'C#3']),
        ('G1', ['G2', 'B2', 'D3']), ('A1', ['A2', 'C#3', 'E3']),
        ('B1', ['B2', 'D3', 'F#3']), ('D2', ['D3', 'F#3', 'A3']),
        ('E2', ['E3', 'G3', 'B3']), ('G1', ['G2', 'B2', 'D3']),
        ('C#2', ['C#3', 'E3', 'G3']), ('F#1', ['F#2', 'A#2', 'C#3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_note('sub_bass', bass, s, 16, vel=0.62)
        tb.add_chord('organ', ch, s, 16, vel=0.52, pan=-0.2)
        tb.add_chord('choir', ch, s, 16, vel=0.46 if bar >= 4 else 0.30, pan=0.2)
        for i in range(8):
            tb.add_note('harp', ch[i % 3], s + i * 2, 3, vel=0.42, pan=-0.35 if i % 2 == 0 else 0.35)
        if bar % 2 == 0:
            tb.add_note('bell', ch[2], s, 10, vel=0.48, pan=0.0)
        if bar >= 8:
            tb.add_chord('strings', ch, s, 16, vel=0.48, pan=0.0)

    theme = [
        (0, 'B4', 8), (8, 'D5', 4), (12, 'F#5', 4),
        (16, 'G5', 8), (24, 'F#5', 4), (28, 'D5', 4),
        (32, 'E5', 8), (40, 'C#5', 8),
        (48, 'F#4', 12),
        (64, 'B4', 6), (70, 'C#5', 4), (74, 'D5', 6),
        (80, 'E5', 8), (88, 'G5', 8),
        (96, 'F#5', 8), (104, 'E5', 8),
        (112, 'C#5', 12),
        (128, 'D5', 8), (136, 'G5', 8),
        (144, 'F#5', 8), (152, 'E5', 8),
        (160, 'F#5', 8), (168, 'B5', 8),
        (176, 'A5', 8), (184, 'F#5', 8),
        (192, 'G5', 8), (200, 'E5', 8),
        (208, 'D5', 8), (216, 'B4', 8),
        (224, 'C#5', 8), (232, 'E5', 8),
        (240, 'C#5', 10), (250, 'A#4', 6),
    ]
    for st, n, d in theme:
        tb.add_note('strings', n, st, d, vel=0.62, pan=0.1)
        if st >= 128:
            tb.add_note('brass', n, st, d, vel=0.38, pan=-0.15)
    return tb


# =============================================================================
# 5. ep5_ipe_amarelo_climax — O Ipê Amarelo no Fim do Tempo (Pátio Central)
#    96 BPM, 16 compassos (~40.0s), Lá Maior / Fá# menor emotivo e transcendental
# =============================================================================
def build_ep5_ipe_amarelo_climax():
    tb = TrackBuilder(bpm=96, total_steps=256, echo_ms=360, echo_wet=0.32)
    prog = [
        ('A1', ['A2', 'C#3', 'E3']), ('E2', ['B2', 'E3', 'G#3']),
        ('F#2', ['C#3', 'F#3', 'A3']), ('D2', ['D3', 'F#3', 'A3']),
        ('A1', ['A2', 'C#3', 'E3']), ('C#2', ['C#3', 'E3', 'G#3']),
        ('D2', ['D3', 'F#3', 'A3']), ('E2', ['B2', 'E3', 'G#3']),
        ('F#2', ['C#3', 'F#3', 'A3']), ('D2', ['D3', 'F#3', 'A3']),
        ('A1', ['A2', 'C#3', 'E3']), ('E2', ['B2', 'E3', 'G#3']),
        ('D2', ['D3', 'F#3', 'A3']), ('C#2', ['C#3', 'E3', 'G#3']),
        ('B1', ['B2', 'D3', 'F#3']), ('E2', ['B2', 'E3', 'G#3']),
    ]
    for bar, (bass, ch) in enumerate(prog):
        s = bar * 16
        tb.add_note('sub_bass', bass, s, 14, vel=0.58)
        tb.add_chord('holo_pad', ch, s, 16, vel=0.40, pan=-0.2)
        tb.add_chord('strings', ch, s, 16, vel=0.44 if bar < 8 else 0.62, pan=0.2)
        for i in range(8):
            tb.add_note('harp', ch[i % 3], s + i * 2, 3, vel=0.46, pan=-0.3 if i % 2 == 0 else 0.3)
        tb.add_note('epiano', ch[0], s, 8, vel=0.45)
        tb.add_note('epiano', ch[2], s + 8, 8, vel=0.42)
        if bar >= 8:
            tb.add_chord('choir', ch, s, 16, vel=0.36, pan=0.0)
            tb.add_drum('kick', s, vel=0.48)
            tb.add_drum('kick', s + 8, vel=0.42)

    mel = [
        (0, 'C#5', 6), (6, 'E5', 4), (10, 'A5', 6),
        (16, 'G#5', 6), (22, 'E5', 4), (26, 'B4', 6),
        (32, 'C#5', 8), (40, 'B4', 4), (44, 'A4', 4),
        (48, 'F#4', 8), (56, 'A4', 8),
        (64, 'E5', 6), (70, 'F#5', 4), (74, 'E5', 6),
        (80, 'C#5', 8), (88, 'B4', 8),
        (96, 'A4', 6), (102, 'B4', 4), (106, 'C#5', 6),
        (112, 'B4', 12),
        (128, 'A5', 6), (134, 'G#5', 4), (138, 'F#5', 6),
        (144, 'F#5', 6), (150, 'E5', 4), (154, 'D5', 6),
        (160, 'E5', 8), (168, 'C#5', 8),
        (176, 'B4', 8), (184, 'E5', 8),
        (192, 'F#5', 6), (198, 'G#5', 4), (202, 'A5', 6),
        (208, 'G#5', 6), (214, 'F#5', 4), (218, 'E5', 6),
        (224, 'D5', 8), (232, 'F#5', 8),
        (240, 'E5', 10), (250, 'G#5', 6),
    ]
    for st, n, d in mel:
        tb.add_note('flute', n, st, d, vel=0.62, pan=-0.1)
        tb.add_note('bell', n, st, min(d, 6), vel=0.38, pan=0.25)
    return tb


def encode_wav_to_ogg(wav_path, ogg_path, quality=0.6):
    pipeline = Gst.parse_launch(
        f'filesrc location="{wav_path}" ! wavparse ! audioconvert ! vorbisenc quality={quality} ! oggmux ! filesink location="{ogg_path}"'
    )
    pipeline.set_state(Gst.State.PLAYING)
    bus = pipeline.get_bus()
    msg = bus.timed_pop_filtered(Gst.CLOCK_TIME_NONE, Gst.MessageType.EOS | Gst.MessageType.ERROR)
    pipeline.set_state(Gst.State.NULL)
    if msg and msg.type == Gst.MessageType.ERROR:
        err, dbg = msg.parse_error()
        raise RuntimeError(f'GStreamer error on {wav_path}: {err} ({dbg})')


def main():
    Gst.init(None)

    new_tracks = [
        ('ep3c_fenda_fogueira', build_ep3c_fenda_fogueira),
        ('ep3c_pilares_medo', build_ep3c_pilares_medo),
        ('ep3c_boss_mv_canion', build_ep3c_boss_mv_canion),
        ('ep4_palacio_trono', build_ep4_palacio_trono),
        ('ep5_ipe_amarelo_climax', build_ep5_ipe_amarelo_climax),
    ]

    print('=== 1. SINTETIZANDO 5 FAIXAS ORIGINAIS INEDITAS ===')
    for name, fn in new_tracks:
        wav_path = os.path.join(AUDIO_DIR, f'{name}.wav')
        tb = fn()
        dur = tb.write_wav(wav_path)
        print(f'  + {name}.wav ({dur:.1f}s)')

    print('=== 2. COMPRIMINDO TODOS OS .WAV -> .OGG (VORBIS Q=0.6) ===')
    wav_files = sorted(f for f in os.listdir(AUDIO_DIR) if f.endswith('.wav'))
    total_wav = 0
    total_ogg = 0
    for fn in wav_files:
        wav_path = os.path.join(AUDIO_DIR, fn)
        ogg_path = os.path.join(AUDIO_DIR, fn[:-4] + '.ogg')
        wsz = os.path.getsize(wav_path)
        total_wav += wsz
        encode_wav_to_ogg(wav_path, ogg_path, quality=0.6)
        osz = os.path.getsize(ogg_path)
        total_ogg += osz
        os.remove(wav_path)

    print(f'COMPRESSED {len(wav_files)} tracks: {total_wav/1048576:.2f} MB -> {total_ogg/1048576:.2f} MB')


if __name__ == '__main__':
    main()
