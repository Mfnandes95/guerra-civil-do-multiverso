# Trilha Sonora Oficial (OST 16-bit SNES) — Episódio 2: Acrelândia (Cinzas e Estática)
## Projeto: Guerra Civil do Multiverso (Phaser 3 / Web Audio API)

A trilha completa do **Episódio 2** adiciona **10 faixas inéditas em 16-bit SNES** (com eco estéreo SPC700 e loop circular contínuo sem cliques), geradas por [`scripts/generate_ep2_ost.py`](../scripts/generate_ep2_ost.py), pré-carregadas sob demanda em `Ep2AcrelandiaScene.preload()` e integradas aos **20 mapas**, **17 cenas principais**, **10 missões secundárias**, **3 minigames** e **10 tipos de inimigos/chefes** via [`AcrelandiaEp2AudioHooks.js`](../src/systems/AcrelandiaEp2AudioHooks.js) e [`MultiverseAudioManager.js`](../src/systems/MultiverseAudioManager.js).

Além das 10 novas faixas, o Episódio 2 preserva intencionalmente **3 leitmotivs do Episódio 1** para amarrar a narrativa da trilogia:
- `bgm_colapso_fuga` no Prólogo (`ep2_sesc_patio` — continuidade imediata do Sesc desmoronando);
- `bgm_capela_sagrada` e `bgm_duelo_interno` na Capela em Ruínas (Seminarista Alves vs. Demônio da Dúvida);
- `bgm_misterio` (`Beneath_a_Dying_Star.ogg`, Marker `0–64s`) nos Pós-Créditos do Arquiteto, Lipe e Boleto.

---

## Inventário das 10 Faixas Inéditas do Episódio 2

| # | Chave Lógica (`TRACK_KEYS`) | Arquivo em `assets/audio/` | BPM / Tom | Cenários, Inimigos e Cutscenes |
|---|---|---|---|---|
| 1 | `bgm_ep2_praca_cinzas` | `ep2_praca_cinzas.wav` | 88 / Lá menor | Praça do Caos (Cena 01), Bairro Norte, Avenida Sul, Hospital, Delegacia, Rodoviária, Subestação |
| 2 | `bgm_ep2_luto_sobreviventes` | `ep2_luto_sobreviventes.wav` | 72 / Ré menor → Fá Maior | Beco do Luto (Cena 02), Casa da Variante do Lima (Sec. 1), Fenda do Sesc (Cena 11) e Descanso antes do Colapso (Cena 12) |
| 3 | `bgm_ep2_mercado_resistencia` | `ep2_mercado_resistencia.wav` | 114 / Mi menor | Mercado Negro Subterrâneo, Túneis de Contrabando (Sec. 10), Resgate de Boleto & Resistência (Cenas 06 e 08) |
| 4 | `bgm_ep2_escola_ecos` | `ep2_escola_ecos.wav` | 84 / Fá menor | Escola Abandonada — Ecos do Sesc (Sec. 9) e Poço dos Desejos (Sec. 4) — caixa de música fragilmente desafinada |
| 5 | `bgm_ep2_pacto_mv` | `ep2_pacto_mv.wav` | 94 / Dó# menor | Alcova do Grimório — Pacto Demoníaco de Mv (Cena 07) e Telhado do Custo (Cena 09) |
| 6 | `bgm_ep2_combate_bots` | `ep2_combate_bots.wav` | 146 / Mi menor industrial | Combates contra `Bot_Medeiros_*`, `Rastejador_Estatica`, `Criaturas_Fendas` e ondas nas missões secundárias / patrulha da Praça |
| 7 | `bgm_ep2_sabotagem_urgencia` | `ep2_sabotagem_urgencia.wav` | 160 / Fá menor | Sabotagem cronometrada na Avenida Sul (Sec. 3), Arena de Elite Ondas 1–2 (Sec. 5) e Corrida de Extração no Templo (Cena 13) |
| 8 | `bgm_ep2_templo_forja` | `ep2_templo_forja.wav` | 104 / Si menor | Átrio do Templo-Pirâmide, Geradores Leste/Oeste, Antecâmara da Forja e entrada do Salão do Trono |
| 9 | `bgm_ep2_boss_medeiros_forja` | `ep2_boss_medeiros_forja.wav` | 160 / Ré menor *(+7% rate na Fase 3!)* | **Chefe Final: Medeiros, Tirano da Forja (3 Fases)** + Mini-Chefes (`Sentinela da Forja`, `Guardião do Poço Alfa`, `Sargento de Ferro`, `Eco do Medo`, `Comandante da Elite`, `Guardião Supremo`) |
| 10 | `bgm_ep2_sacrificio_estrada` | `ep2_sacrificio_estrada.wav` | 86 / Sol menor → Si♭ Maior | **Sacrifício de Boleto** (Cena 13) fluindo sem corte para a **Estrada Final rumo ao Cânion das Teias** (Cena 14) |

---

## Prompts Prontos para Versões `.ogg` de Estúdio (Suno / Udio / DAW)

Caso queira substituir qualquer `.wav` do Episódio 2 por uma faixa `.ogg` de estúdio no futuro, basta salvar em `assets/audio/` e atualizar o nome do arquivo em `EP2_AUDIO_MANIFEST` no `src/systems/MultiverseAudioManager.js`:

* **`bgm_ep2_praca_cinzas` (88 BPM, A Minor):**
  `16-bit SNES post-apocalyptic ruined city theme, lonely electric piano, subtle radio static ash texture, melancholic wooden flute, slow pulsing bass, Chrono Trigger 2300 AD meets Final Fantasy VI World of Ruin, loopable, instrumental`

* **`bgm_ep2_luto_sobreviventes` (72 BPM, D Minor to F Major):**
  `16-bit SNES intimate grief and hope ballad, warm nylon acoustic guitar fingerpicking, emotional orchestral strings swell, gentle solo flute, bittersweet survivors refuge theme, JRPG emotional cutscene, loopable, instrumental`

* **`bgm_ep2_mercado_resistencia` (114 BPM, E Minor):**
  `16-bit SNES underground resistance black market theme, groovy funky retro synth bass, streetwise boom-bap drums with metallic scrap percussion, cool retro brass stabs and electric piano, rebellious underdog vibe, loopable, instrumental`

* **`bgm_ep2_escola_ecos` (84 BPM, F Minor):**
  `16-bit SNES haunted abandoned school theme, fragile slightly detuned music box melody echoing distant childhood memories, eerie dark choir pad, soft radio static, nostalgic yet unsettling JRPG dungeon, loopable, instrumental`

* **`bgm_ep2_pacto_mv` (94 BPM, C# Minor):**
  `16-bit SNES dark demonic pact theme, gothic harpsichord arpeggios, deep pipe organ drone, heavy double heartbeat percussion and ticking clock, haunting ethereal choir, psychological corruption suspense, loopable, instrumental`

* **`bgm_ep2_combate_bots` (146 BPM, E Minor):**
  `16-bit SNES industrial robot battle theme, Mega Man X meets cyber-dystopia, crunchy acid synth bass, heavy metallic anvil clangs, aggressive retro rock guitar riffs and sharp synth lead, high energy action RPG combat, loopable, instrumental`

* **`bgm_ep2_sabotagem_urgencia` (160 BPM, F Minor):**
  `16-bit SNES countdown sabotage and temple escape theme, blistering sixteenth-note synth bass, urgent dramatic brass hits, frantic arcade drums, subtle high tonal alarm chimes, adrenaline rush action RPG, loopable, instrumental`

* **`bgm_ep2_templo_forja` (104 BPM, B Minor):**
  `16-bit SNES monumental tyrant fortress march, heavy orchestral brass chords, deep male synth choir, rhythmic metallic forge anvil strikes, Final Fantasy VI Magitek Facility imperial menace, loopable, instrumental`

* **`bgm_ep2_boss_medeiros_forja` (160 BPM, D Minor):**
  `16-bit SNES epic final boss theme, Forge Tyrant battle, dramatic neoclassical pipe organ arpeggios, blazing distorted electric guitar lead, thunderous double-kick drums, metallic anvil hits and dramatic choir swells, Chrono Trigger and FFVI boss climax, loopable, instrumental`

* **`bgm_ep2_sacrificio_estrada` (86 BPM, G Minor to Bb Major):**
  `16-bit SNES heroic sacrifice transitioning into hopeful road epilogue, solemn tubular bells and weeping strings shifting into uplifting piano, harp and heroic flute melody, bittersweet JRPG ending, loopable, instrumental`
