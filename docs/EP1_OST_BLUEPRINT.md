# Trilha Sonora Oficial (OST Híbrida) — Episódio 1: O Último Dia no Sesc
## Projeto: Guerra Civil do Multiverso (Phaser 3 / 16-bit SNES)

A trilha completa do Episódio 1 combina **2 faixas `.ogg` de estúdio** (3 temas via *Audio Markers*) com **9 faixas `.wav` inéditas sintetizadas em 16-bit SNES** (eco estéreo SPC700 + loops perfeitos sem clique), geradas por [`scripts/generate_ep1_ost.py`](../scripts/generate_ep1_ost.py) e integradas automaticamente em [`MultiverseAudioManager.js`](../src/systems/MultiverseAudioManager.js), [`AudioSystem.js`](../src/systems/AudioSystem.js) e [`SescEpisode1AudioHooks.js`](../src/systems/SescEpisode1AudioHooks.js).

---

## Inventário Completo das 12 Faixas / Temas

| # | Chave Lógica (`TRACK_KEYS`) | Arquivo em `assets/audio/` | Origem | BPM / Tom | Cenários, Inimigos e Cutscenes |
|---|---|---|---|---|---|
| 1 | `bgm_sesc_cotidiano` | `Midday_at_the_Plaza.ogg` | Estúdio (`.ogg`) | ~120 / Maior | Praça Central, Pátio Norte/Jardim, Área Coberta, Cantina, Piscina & Deck, Horta, Terraço, Escadaria (`playEscadariaReuniaoCutscene`) |
| 2 | `bgm_misterio` | `Beneath_a_Dying_Star.ogg` (`misterio_loop`: 0–64s) | Estúdio (`.ogg`) | ~110 / Menor | Tela de Título, Abertura Cósmica (`playPrologueComicIntro`), O Céu se Parte (`playSkySplitsAndChapter1Start`), Corredor com O Vigia (`playCorredorVigiaCutscene`), Pós-Créditos do Arquiteto (`playPostCreditsArchitectCutscene`) |
| 3 | `bgm_batalha_epica` | `Beneath_a_Dying_Star.ogg` (`batalha_epica_loop`: 65–180s) | Estúdio (`.ogg`) | ~138 / Menor | **Chefe: O Fragmento** (3 Fases — Espada de Grafite + Dragaozinho de Papel), **Chefe: Medeiros** (`playMedeirosArrivalCutscene` + Sinergias das Duplas), Incursão das Tropas no Pátio (`Cap3FeScene` Parte 2) |
| 4 | `bgm_sesc_interiores` | `ep1_sesc_interiores.wav` | 16-bit SNES | 108 / Fá Maior | Biblioteca, Salas de Aula 101/102, Ateliê de Artes, Corredores Bloco A, Lab. de Informática, Teatro, Galeria Bloco C, Vestiário e Depósito (antes da invasão) |
| 5 | `bgm_quadra_minigame` | `ep1_quadra_energia.wav` | 16-bit SNES | 132 / Dó Maior | Quadra Poliesportiva (Acerola & Jason) e minigames do Hub: Resgate do Gato Siamês, Pênaltis QTE e Debate Jurídico com Dona Clarice |
| 6 | `bgm_capela_sagrada` | `ep1_capela_sagrada.wav` | 16-bit SNES | 76 / Sol Maior | Capela do Sesc (Seminarista Alves no Cap. 1 e Corredor de Vitrais / Oração no Cap. 3 antes do Demônio da Dúvida) |
| 7 | `bgm_sesc_corrompido` | `ep1_sesc_corrompido.wav` | 16-bit SNES | 116 / Mi menor frígio | Exploração do Sesc após o céu se partir (Subsolo/Vestiário, Armário/Depósito Bloco A, Corredores invadidos, `playLipeEntranceCutscene`, `playSubsoloPingPongCutscene`, `playArmarioUpgradesCutscene`) |
| 8 | `bgm_combate_escaramuca` | `ep1_combate_escaramuca.wav` | 16-bit SNES | 148 / Ré menor | Inimigos comuns: Eco de Tinta, Rascunho Instável, Sentinela Estática, Soldados do Vazio, Sussurros, Espectros e Papel Cortante |
| 9 | `bgm_grimorio_mv` | `ep1_grimorio_mv.wav` | 16-bit SNES | 92 / Dó# menor | Ato II: Sala de Aula de Mv, A Tentação do Grimório e escolha de memória a sacrificar (`Cap2GrimorioScene`) |
| 10 | `bgm_duelo_interno` | `ep1_duelo_interno.wav` | 16-bit SNES | 156 / Fá# menor | Duelos Internos & Chefes do Ato II/III: **Reflexo Sombrio**, **Guardião** (`cap2_boss`) e **Demônio da Dúvida** (`Cap3FeScene`) |
| 11 | `bgm_colapso_fuga` | `ep1_colapso_fuga.wav` | 16-bit SNES | 164 / Mi menor | Ato III: Fuga do Sesc em Colapso (`EscapeSescMinigame`, barra `sesc_integrity_bar: 100 -> 0`) |
| 12 | `bgm_vitoria_epilogo` | `ep1_vitoria_epilogo.wav` | 16-bit SNES | 98 / Dó Maior | Encerramento do Cap. 1 (`playChapter1EndingCutscene` — Acrelândia / Praça do Caos & União dos 7 sobreviventes) |

---

## Como Substituir Qualquer `.wav` por uma Faixa `.ogg` de Estúdio no Futuro

Se você gerar versões de estúdio (Suno, Udio ou DAW) para qualquer uma das 9 faixas 16-bit acima:
1. Salve o arquivo convertido em `assets/audio/` (ex.: `ep1_grimorio_mv.ogg`).
2. Atualize apenas a extensão no array `EP1_AUDIO_MANIFEST` em `src/systems/MultiverseAudioManager.js`.
3. Todas as cenas, cutscenes, *crossfades*, memória pós-combate e *ducking* continuarão funcionando automaticamente!

### Prompts Prontos (Estilo Suno / Udio — Estética 16-bit SNES Híbrida)

* **`bgm_sesc_interiores` (108 BPM, F Major):**
  `16-bit SNES JRPG cozy school interior theme, warm electric piano Rhodes, soft wooden flute melody, gentle harp arpeggios, light pizzicato bass, Chrono Trigger and EarthBound nostalgia, loopable, instrumental, no vocals`

* **`bgm_quadra_minigame` (132 BPM, C Major):**
  `16-bit SNES upbeat sports arcade minigame theme, bouncy funk synth bass, punchy retro brass stabs, cheerful chiptune lead, energetic 90s video game drums, Super Mario World meets anime school courtyard, loopable, instrumental`

* **`bgm_capela_sagrada` (76 BPM, G Major / E Minor):**
  `16-bit SNES sacred chapel sanctuary theme, warm pipe organ chords, delicate shimmering harp arpeggios, distant tubular bells, serene orchestral strings, Final Fantasy VI and Zelda Link to the Past sanctuary mood, loopable, instrumental`

* **`bgm_sesc_corrompido` (116 BPM, E Phrygian):**
  `16-bit SNES corrupted school dungeon tension theme, dark pulsing synth bass, eerie harpsichord arpeggios, subtle clockwork percussion, haunting atmospheric choir pad, Chrono Trigger Black Omen suspense vibe, loopable, instrumental`

* **`bgm_combate_escaramuca` (148 BPM, D Minor):**
  `16-bit SNES fast action RPG battle theme, Mega Man X style synth lead and crunchy electric guitar riffs, galloping octave bassline, driving retro rock drums, adrenaline anime skirmish energy, loopable, instrumental`

* **`bgm_grimorio_mv` (92 BPM, C# Minor):**
  `16-bit SNES gothic temptation theme, haunting harpsichord arpeggios, ominous pipe organ drone, subtle ticking clock percussion symbolizing fading memories, melancholic ethereal synth choir, Castlevania IV meets JRPG psychological suspense, loopable, instrumental`

* **`bgm_duelo_interno` (156 BPM, F# Minor):**
  `16-bit SNES dramatic inner demon boss battle theme, neoclassical harpsichord runs, blazing distorted electric guitar lead, intense dramatic choir swells, double-kick retro drums, Chrono Trigger Magus Confronted energy, loopable, instrumental`

* **`bgm_colapso_fuga` (164 BPM, E Minor):**
  `16-bit SNES urgent escape sequence theme, collapsing building panic, blistering sixteenth-note synth bass, dramatic brass hits, frantic drums, subtle tonal alarm chimes, Metroid and Chrono Trigger Ocean Palace escape intensity, loopable, instrumental`

* **`bgm_vitoria_epilogo` (98 BPM, C Major / A Minor):**
  `16-bit SNES bittersweet heroic epilogue theme, emotional solo flute and warm strings over gentle harp and electric piano, sense of survival and friendship after disaster, Chrono Trigger To Far Away Times nostalgia, loopable, instrumental`
