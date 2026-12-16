# Trilha Sonora Oficial (OST 16-bit SNES) — Episódio 3: A Frota do Arquiteto (v2.7 — Renascimento)
## Projeto: Guerra Civil do Multiverso (Phaser 3 / Web Audio API)

A trilha completa do **Episódio 3 (v2.7)** adiciona **8 faixas inéditas em 16-bit SNES** (síntese sci-fi orbital, pad holográfico, duelos estéreo e suavização circular de fronteira sem clique), geradas por [`scripts/generate_ep3_ost.py`](../scripts/generate_ep3_ost.py) e integradas às **20 cenas**, aos **4 mapas canônicos** (`ep3Maps.js`), aos minigames ([`Ep3Minigames.js`](../src/systems/Ep3Minigames.js)) e à continuação no **Cânion das Teias** ([`Ep3CanionTeiasScene.js`](../src/scenes/Ep3CanionTeiasScene.js)) via [`Ep3FleetAudioHooks.js`](../src/systems/Ep3FleetAudioHooks.js) e [`MultiverseAudioManager.js`](../src/systems/MultiverseAudioManager.js).

Além das 8 faixas inéditas, o Episódio 3 mantém intencionalmente dois leitmotivs de continuidade:
- `Beneath_a_Dying_Star.ogg` (`misterio_loop`: 0–64s) na descida da Nave-Mãe Piramidal (Cena 02) e nos Pós-Créditos do Arquiteto (Cenas 18–20);
- `Beneath_a_Dying_Star.ogg` (`batalha_epica_loop`: 65–180s) na Onda 2 do Porto Dimensional e confrontos de chefes no Cânion das Teias.

---

## Inventário das 8 Faixas Inéditas do Episódio 3

| # | Chave Lógica (`TRACK_KEYS`) | Arquivo em `assets/audio/` | BPM / Tom | Cenas, Mapas e Combates |
|---|---|---|---|---|
| 1 | `bgm_ep3_fronteira_frota` | `ep3_fronteira_frota.wav` | 96 / Dó menor sci-fi | Estrada de Fronteira de Acrelândia (Cena 01), Observatório da Nave-Mãe (Cena 17) e Pináculo das Teias |
| 2 | `bgm_ep3_bombardeio_orbital` | `ep3_bombardeio_orbital.wav` | 158 / Mi menor *(16 comp.)* | Bombardeio Orbital 45s (Cena 03), Passarela de Mv (Cena 04), Corrida QTE da Avenida (Cena 05), Onda 1 do Porto e teste dos Construtos Holográficos |
| 3 | `bgm_ep3_porto_forja_lipe` | `ep3_porto_forja_lipe.wav` | 122 / Ré menor → Fá Maior *(16 comp.)* | Porto Dimensional, Chegada de Lipe (Cena 07) e Forja Elemental de Fogo & Vortex (Cena 08) |
| 4 | `bgm_ep3_traicao_confissao` | `ep3_traicao_confissao.wav` | 80 / Fá# menor trágico | Virada de Mv no Portal (Cena 09) e Confissão + queima do livro de Andrey (Cena 11), após o corte seco de silêncio no tiro em Jason (Cena 10) |
| 5 | `bgm_ep3_duelo_acerola_mv` | `ep3_duelo_acerola_mv.wav` | 152 / Dó# menor *(16 comp.)* | **Duelo Tático 1v1: Acerola vs. Mv Traidor** (Cena 12) — guitarra de Acerola (esquerda) duelando com órgão/synth de Mv (direita) |
| 6 | `bgm_ep3_renascimento_jason` | `ep3_renascimento_jason.wav` | 112 / Lá Maior *(16 comp.)* | **Renascimento Holográfico de Jason** (Cena 14) após o silêncio absoluto do Luto (Cena 13) |
| 7 | `bgm_ep3_ponte_canion` | `ep3_ponte_canion.wav` | 144 / Sol menor → Si♭ Maior *(16 comp.)* | **Apagamento de Acrelândia & Ponte Holográfica de Jason** (Cena 15 — `JasonHologramBridgeMinigame`) |
| 8 | `bgm_ep3_canion_teias` | `ep3_canion_teias.wav` | 100 / Mi menor / Sol Maior neon *(16 comp.)* | **Chegada ao Cânion das Teias** (Cena 16) e exploração atmosférica do Cânion / Nova Teia (`Ep3CanionTeiasScene`) |

---

## Prompts Prontos para Versões `.ogg` de Estúdio (Suno / Udio / DAW)

Para substituir qualquer `.wav` por um `.ogg` de estúdio no futuro, salve em `assets/audio/` e atualize o arquivo correspondente em `EP3_AUDIO_MANIFEST` no `src/systems/MultiverseAudioManager.js`:

* **`bgm_ep3_fronteira_frota` (96 BPM, C Minor):**
  `16-bit SNES sci-fi orbital invasion theme, deep pulsing sub-bass, cold metallic crystal arpeggios, ominous low brass swells, subtle radar pings, Super Metroid meets Chrono Trigger cosmic dread, loopable, instrumental`

* **`bgm_ep3_bombardeio_orbital` (158 BPM, E Minor):**
  `16-bit SNES frantic orbital bombardment survival theme, Mega Man X Sigma Stage energy, blistering acid synth bass, punchy sci-fi brass stabs, radar warning tones, driving retro drums and sharp electric guitar, loopable, instrumental`

* **`bgm_ep3_porto_forja_lipe` (122 BPM, D Minor to F Major):**
  `16-bit SNES mystical heroic awakening theme, blazing harp arpeggios, resonant pipe organ and sweeping strings, tribal heroic drums, fire and vortex elemental power forge, Final Fantasy VI and Chrono Trigger triumph, loopable, instrumental`

* **`bgm_ep3_traicao_confissao` (80 BPM, F# Minor):**
  `16-bit SNES tragic betrayal cutscene theme, broken gothic harpsichord, heavy slow heartbeat percussion, weeping dissonant strings, haunting dark choir melody, heartbreak and shock between former friends, loopable, instrumental`

* **`bgm_ep3_duelo_acerola_mv` (152 BPM, C# Minor):**
  `16-bit SNES tragic 1v1 rival boss battle theme, fiery distorted electric guitar dueling against dark gothic pipe organ and sharp synth lead, thunderous double-kick drums and dramatic choir swells, emotional clash between best friends, loopable, instrumental`

* **`bgm_ep3_renascimento_jason` (112 BPM, A Major):**
  `16-bit SNES emotional holographic rebirth theme, shimmering crystalline synth pads and delicate harp arpeggios, uplifting solo flute and warm orchestral strings swelling into heroic hope, miraculous revival cutscene, loopable, instrumental`

* **`bgm_ep3_ponte_canion` (144 BPM, G Minor to Bb Major):**
  `16-bit SNES desperate dimensional bridge escape theme, collapsing world erasing into white static, sparkling holographic crystal arpeggios over urgent galloping bass, soaring heroic brass and rock guitar climax, loopable, instrumental`

* **`bgm_ep3_canion_teias` (100 BPM, E Minor / G Major):**
  `16-bit SNES atmospheric neon cyber-canyon exploration theme, dreamy synthwave pads, smooth groovy sub-bass, shimmering crystal chimes and chill retro breakbeat drums, arriving in a mysterious Spider-Verse metropolis, loopable, instrumental`
