# Trilha Sonora Dinâmica — Episódio 4: A Guerra Civil em Santina (v2.0)

## 1. Visão Geral

O **Episódio 4** (*A Guerra Civil em Santina*) conta com **5 faixas inéditas em 16-bit SNES** (sintetizadas via `scripts/generate_ep4_ep5_ost.py` em `22050 Hz` estéreo, eco circular SPC700 e `loopJump = 0.00000`), combinadas com o tema cósmico `Beneath_a_Dying_Star.ogg` (`misterio_loop`) para o Trono, a declaração "Senhor do Multiverso", o Protocolo Ômega e os 3 Pós-Créditos.

Todas as faixas são carregadas em segundo plano sem bloquear a entrada na cena via `preloadEpisode4Background(this, '../assets/audio')` em `src/systems/Ep4SantinaAudioHooks.js` e `MultiverseAudioManager.preloadBackground(scene, 'ep4')`.

---

## 2. Inventário de Faixas do Episódio 4

| # | Arquivo em `assets/audio/` | Alias `AudioSystem` | Chave `TRACK_KEYS` | Duração | BPM / Tom | Gatilhos em `Ep4SantinaScene.js` |
|---|---|---|---|---:|---|---|
| 1 | `ep4_santina_guerra.wav` | `ep4_santina` | `EP4_SANTINA_GUERRA` | `35.5s` | 108 BPM • Dm marcial | Exploração dos Portões de Ferro, Distrito Central, Reatores da Ala Leste e Escadaria do Palácio pós-batalha |
| 2 | `ep4_catacumbas_execucao.wav` | `ep4_catacumbas` | `EP4_CATACUMBAS_EXECUCAO` | `34.3s` | 84 BPM • C#m fúnebre | Ponte das Catacumbas, Catacumbas de Santina, Cutscene Paralela (Cena 04 — A Sentença do Descarte) e Cena 07 pré-execução de Medeiros |
| 3 | `ep4_batalha_coalizao.wav` | `ep4_coalizao` | `EP4_BATALHA_COALIZAO` | `25.6s` | 150 BPM • Am (16 comp. A+B) | Batalha campal nos Portões (c/ 6 Variantes), Distrito Central, Tanque do Vazio (Ala Leste) e Escadaria Imperial Ondas 1 (`1.0x`) e 2 (`1.04x`) |
| 4 | `ep4_boss_mv_usurpador.wav` | `ep4_boss_mv` | `EP4_BOSS_MV_USURPADOR` | `24.6s` | 156 BPM • Em + Bigorna da Forja | Chefe Cap. 2: **Mv, o Usurpador** (3200 HP) nas Catacumbas |
| 5 | `ep4_boss_arquiteto_trono.wav` | `ep4_boss_arquiteto` | `EP4_BOSS_ARQUITETO_TRONO` | `25.9s` | 148 BPM • Bm imperial | Chefe Final Ep. 4: **O Arquiteto no Trono** (5600 HP) — Fase 1 (`1.0x`) e Fase 2 (`1.06x` com interferência de Mv) |
| ★ | `Beneath_a_Dying_Star.ogg` *(marker `misterio_loop`)* | `mystery` | `MISTERIO` | `64.0s` | Cósmico | Entrada na Sala do Trono, Cenas 08–09 ("Senhor do Multiverso"), Cena 15–20 (Protocolo Ômega & 3 Pós-Créditos) |

---

## 3. Direção Dramática & Correções Implementadas

1. **Corte seco na Execução de Medeiros (Cena 07 → 08):** `AudioSystem.stopMusic(this, 50)` corta a trilha no instante exato do disparo à queima-roupa de Mv; os `650ms` da absorção do Núcleo da Forja ocorrem em silêncio tenso, seguidos de `'mystery'` para a declaração *"Senhor do Multiverso"* e `'ep4_boss_mv'` (que funde o Órgão do Grimório com a Bigorna metálica roubada da Forja de Medeiros!).
2. **Fuga de Mv Usurpador (Cena 10):** `onMvUsurpadorEscape` agora emite `CAMERA_EVENTS.COMBAT_ENDED`, reseta o `rate` para `1.0` e restaura `ep4_catacumbas`, corrigindo a música de chefe travada na exploração.
3. **Continuidade sem flash na Escadaria (Cena 11):** `onWaveCleared` não chama mais música de mapa entre `palacio_wave_1` e `palacio_wave_2`; `ep4_coalizao` segue contínua e acelera para `rate = 1.04` na Onda Final 2/2.
4. **Restauração pós-cutscene paralela (Cena 04):** `playSentencaDescarteCutscene` restaura `resolveEp4MapTrack` no bloco `finally`.
5. **Clímax do Arquiteto (Fase 2 + Protocolo Ômega):** `onArchitectPhase2Trigger` acelera `ep4_boss_arquiteto` para `rate = 1.06`; `onArchitectClimaxTrigger` emite `COMBAT_ENDED`, reseta `rate = 1.0`, faz hard stop (`180ms`) na quebra do visor (`playMirrorBreak`) e entra em `'mystery'` para o Sesc flutuando no vazio.
6. **Ducking de Pausa (-40% / 250ms):** `togglePause()` e `shutdown` emitem `AUDIO_EVENTS.GAME_PAUSED` / `GAME_RESUMED`.

---

## 4. Prompts de Upgrade para Estúdio (Suno / Udio `.ogg`)

Para substituir qualquer faixa `.wav` por uma versão de estúdio no futuro, gere o `.ogg` em loop contínuo e atualize a entrada correspondente em `EP4_AUDIO_MANIFEST` no arquivo `src/systems/MultiverseAudioManager.js`:

1. **`ep4_santina_guerra`:** *"16-bit SNES RPG imperial war march, 108 BPM, D minor, heavy military snare rolls, resonant timpani, heroic dark brass fanfare, tense staccato strings, Final Fantasy VI Imperial March meets Chrono Trigger, seamless loop, no vocals"*
2. **`ep4_catacumbas_execucao`:** *"16-bit SNES dark dungeon catacombs theme, 84 BPM, C# minor, deep ominous heartbeat pulse, gothic cathedral organ, eerie harpsichord arpeggios, haunting solo flute, distant funeral bells, Castlevania meets Secret of Mana, seamless loop"*
3. **`ep4_batalha_coalizao`:** *"16-bit SNES JRPG grand battlefield combat theme, 150 BPM, A minor, galloping synth bass, heroic brass and distorted electric guitar trading melodies, energetic rock drums, coalition war climax, Chrono Trigger battle style, seamless loop"*
4. **`ep4_boss_mv_usurpador`:** *"16-bit SNES dark rival boss battle theme, 156 BPM, E minor with tritone tension, demonic cathedral organ fused with metallic forge anvil strikes, shredded electric guitar lead, frantic baroque harpsichord, Final Fantasy VI boss style, seamless loop"*
5. **`ep4_boss_arquiteto_trono`:** *"16-bit SNES cosmic emperor boss theme, 148 BPM, B minor, monumental synthesized choir, geometric crystal synth arpeggios, majestic imperial brass, thunderous timpani and double-kick drums, epic final throne room duel, seamless loop"*
