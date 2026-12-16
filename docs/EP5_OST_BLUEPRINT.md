# Trilha Sonora Dinâmica — Episódio 5: O Último Dia do Multiverso (O Grande Final, v3.0)

## 1. Visão Geral

O **Episódio 5** (*O Último Dia do Multiverso — O Grande Final*) encerra a saga com **6 faixas inéditas em 16-bit SNES** (sintetizadas via `scripts/generate_ep4_ep5_ost.py` em `22050 Hz` estéreo, eco circular SPC700 e `loopJump = 0.00000`), culminando em uma **Suíte do Grande Final em 3 Movimentos (`56.5s`)** para acompanhar as 10 cenas de epílogo (Reescrita do LegoVerso, Última Reunião sob o Ipê Amarelo, Rádios de Lipe e os 4 Portais Ilustrados).

O streaming em segundo plano é iniciado em `Ep5UltimoDiaScene.create()` via `preloadEpisode5Background(this, '../assets/audio')` (`src/systems/Ep5FinalAudioHooks.js`), que também garante `ep2_luto_sobreviventes.wav` em cache para entrar sem latência logo após o silêncio da decapitação de Mv na Cena 11.

---

## 2. Inventário de Faixas do Episódio 5

| # | Arquivo em `assets/audio/` | Alias `AudioSystem` | Chave `TRACK_KEYS` | Duração | BPM / Tom | Gatilhos em `Ep5UltimoDiaScene.js` |
|---|---|---|---|---:|---|---|
| 1 | `ep5_sesc_convergente.wav` | `ep5_sesc_espaco` | `EP5_SESC_CONVERGENTE` | `39.2s` | 98 BPM • G Maior celestial | Sesc Convergente flutuando no espaço: Catraca do Vazio, Quadra, Biblioteca & Capela, Banco Curvo & Figueira |
| 2 | `ep5_sentinelas_omega.wav` | `ep5_sentinelas` | `EP5_SENTINELAS_OMEGA` | `25.3s` | 152 BPM • F#m (16 comp. A+B) | Batalhas contra Sentinelas Ômega e Espectros do Reset nos 3 Selos da Memória |
| 3 | `ep5_boss_arquiteto_supremo.wav` | `ep5_boss_arquiteto` | `EP5_BOSS_ARQUITETO_SUPREMO` | `24.3s` | 158 BPM • Cm épico | Chefe Penúltimo: **O Arquiteto Supremo** (4800 HP) com Intervenção de O Vigia |
| 4 | `ep5_boss_mv_admin_supremo.wav` | `ep5_boss_mv_admin` | `EP5_BOSS_MV_ADMIN_SUPREMO` | `23.7s` | 162 BPM • Dm apocalíptico | Chefe Final Supremo: **Mv, Administrador Central** (7200 HP) — Fases 1 a 5 com escalonamento progressivo de `rate` (`1.00` → `1.02` → `1.04` → `1.06` → `1.08`) |
| 5 | `ep5_duelo_final_dz_mv.wav` | `ep5_duelo_dz_mv` | `EP5_DUELO_FINAL_DZ_MV` | `24.6s` | 156 BPM • Em → G Maior | **Fase 6/6: O Guardião Contra o Administrador** — Duelo final 1v1 **Dz [1] vs. Mv**, com diálogo estéreo (Órgão/Guitarra à esquerda vs. Metais/Synth luminoso à direita) convergindo para o Golpe da Coroa de 7 Pontas `[R]` |
| 6 | `ep5_grand_finale_epilogo.wav` | `ep5_grand_finale` | `EP5_GRAND_FINALE_EPILOGO` | `56.5s` | 102 BPM • C Maior (24 comp. / 3 mov.) | **Suíte do Grande Final (Cenas 12–21):** Mov. I Reescrita do LegoVerso → Mov. II Ipê Amarelo & Rádios de Lipe → Mov. III Os 4 Portais & Senadores do Espaço |
| ★ | `ep2_luto_sobreviventes.wav` *(reprise emocional)* | `ep2_luto` | `EP2_LUTO_SOBREVIVENTES` | `24.6s` | 78 BPM • Luto | Cena 11 pós-decapitação de Mv (após 650ms de silêncio absoluto) |
| ★ | `Beneath_a_Dying_Star.ogg` *(marker `misterio_loop`)* | `mystery` | `MISTERIO` | `64.0s` | Cósmico | Entrada no Pátio Central, Cenas 07–09 (Ascensão Divina de Mv) e Cena 22 (Pós-Créditos: Alma de Mv no Grimório) |

---

## 3. Direção Dramática & Correções Implementadas

1. **Zero vazamento de `corrupted` após o Arquiteto Supremo:** `onWaveCleared` não restaura música de mapa quando `tag === 'cena07_arquiteto_supremo'`; `onArquitetoSupremoDefeated` entra diretamente em `'mystery'` para as Cenas 07–09 (absorção divina de Mv).
2. **Progressão real nas 6 Fases do Chefe Final Supremo (`Boss_Mv_Admin_Central`):**
   - Fase 1: `ep5_boss_mv_admin` (`rate = 1.00`)
   - Fase 2 (*O Grimório Absoluto*): `rate = 1.02`
   - Fase 3 (*A Geometria do Arquiteto*): `rate = 1.04`
   - Fase 4 (*O Colapso das Variantes*): `rate = 1.06`
   - Fase 5 (*Exclusão do Sistema*): `rate = 1.08`
   - **Fase 6 (*O Guardião Contra o Administrador* — Dz [1] 1v1 vs. Mv):** transição dramática para o tema inédito **`ep5_duelo_dz_mv`** (`rate = 1.00`)!
3. **Silêncio Absoluto no Corte Branco e Preto (Cena 11):** `onMvAdminDecapitationFinish` emite `CAMERA_EVENTS.COMBAT_ENDED`, reseta `rate = 1.0` e executa `AudioSystem.stopMusic(this, 40)` junto ao `playMirrorBreak`, deixando os `650ms` do golpe horizontal em puro silêncio antes de entrar suavemente em `'ep2_luto'`.
4. **Suíte Longa de Encerramento (Cenas 12–21):** substitui o antigo loop curto de 19.6s pela suíte de 3 movimentos (`56.5s`) sem cansar o jogador ao longo dos 4 Epílogos Ilustrados.
5. **Ducking de Pausa (-40% / 250ms):** `togglePause()` e `shutdown` emitem `AUDIO_EVENTS.GAME_PAUSED` / `GAME_RESUMED`.

---

## 4. Prompts de Upgrade para Estúdio (Suno / Udio `.ogg`)

Para substituir qualquer faixa `.wav` por uma versão de estúdio no futuro, gere o `.ogg` em loop contínuo e atualize a entrada correspondente em `EP5_AUDIO_MANIFEST` no arquivo `src/systems/MultiverseAudioManager.js`:

1. **`ep5_sesc_convergente`:** *"16-bit SNES bittersweet nostalgic space hub theme, 98 BPM, G major, warm electric piano and sparkling harp arpeggios, shimmering cosmic synth pads, expressive melancholy flute melody, golden petals floating in outer space, Chrono Trigger Corridors of Time meets EarthBound, seamless loop"*
2. **`ep5_sentinelas_omega`:** *"16-bit SNES sci-fi cosmic RPG battle theme, 152 BPM, F# minor, crisp synth lead, sparkling crystal arpeggios, driving bassline, clean distorted guitar accents, energetic drums, fighting void sentinels to unlock memory seals, seamless loop"*
3. **`ep5_boss_arquiteto_supremo`:** *"16-bit SNES penultimate cosmic god boss theme, 158 BPM, C minor modulating to Eb major, massive synthesized choir, rapid geometric crystal synth arpeggios, soaring heroic brass, double-kick rock drums and timpani, Chrono Trigger Lavos battle vibe, seamless loop"*
4. **`ep5_boss_mv_admin_supremo`:** *"16-bit SNES apocalyptic final boss theme, 162 BPM, D minor with Neapolitan chromaticism, thunderous gothic pipe organ, dramatic choir, ferocious distorted electric guitar, frantic harpsichord and glitchy crystal arps, anvil hits, Final Fantasy VI Dancing Mad energy, seamless loop"*
5. **`ep5_duelo_final_dz_mv`:** *"16-bit SNES emotional final 1v1 rival duel theme, 156 BPM, E minor lifting into triumphant G major, stereo call-and-response between dark organ/guitar and luminous heroic brass/synth lead, soaring strings and choir climax, tragic yet hopeful friendship battle, seamless loop"*
6. **`ep5_grand_finale_epilogo`:** *"16-bit SNES grand finale ending credits suite in 3 movements, 102 BPM, C major, starting with delicate cosmic harp and celestial bells, growing into nostalgic solo flute with warm strings at sunset, blooming into triumphant full 16-bit orchestra with noble brass and choir, Chrono Trigger To Far Away Times spirit, seamless loop"*
