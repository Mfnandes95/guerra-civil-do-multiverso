/**
 * Cap1QuestController: Orquestrador completo da narrativa, missões e batalhas
 * do EPISÓDIO 1: O ÚLTIMO DIA NO SESC (Prólogo + Capítulo 1 + Pós-Créditos).
 */

import { PALETTE } from '../data/palette.js';
import {
  CENA3_ENCONTRO_MV,
  CENA3_ENCONTRO_ALVES,
  CENA3_ENCONTRO_ANDREY_INTRO,
  CENA3_ANDREY_RECUSA,
  CENA3_ENCONTRO_ANDREY_OUTRO,
  CENA3_ENCONTRO_QUADRA,
  CENA6_FRAGMENTO_FUGA,
  CENA7_ACEROLA_INTRO,
  CENA8_JASON_INTRO,
  CENA9_MARYA_INTRO,
  CENA10_ALVES_INTRO,
  CENA10_ALVES_DESPERTAR,
  CENA11_ANDREY_INTRO,
  CENA11_MV_ENTRADA,
  MISSAO1_DRAGAOZINHO,
  MISSAO2_RESENHA_INTRO,
  MISSAO2_RESENHA_FIM,
  MISSAO3_VISOES_ORBES,
  CENA12_CHEFE_INTRO,
  CENA12_FASE1_ALVES,
  CENA12_FASE2_TRIADE,
  CENA12_FASE3_DRAGAOZINHO,
} from '../data/scriptCap1.js';
import { EP1_PORTRAITS } from './Ep1SpriteGenerator.js';
import { TriggerVigiaTutorial } from './VigiaSystem.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { CutsceneSystem } from './CutsceneSystem.js';
import { DiceMinigame } from './DiceMinigame.js';
import { SoccerMinigame } from './SoccerMinigame.js';
import { SaveSystem } from './SaveSystem.js';
import { UIBuilder } from './UIBuilder.js';
import {
  EcoTintaEnemy,
  RascunhoInstavelEnemy,
  SentinelaEstaticaEnemy,
  FragmentoBoss,
  AlliedFighter,
} from '../entities/Cap1Enemies.js';

export const Cap1QuestController = {
  // ===========================================================================
  // INTERAÇÃO COM NPCS DE HISTÓRIA (PRÓLOGO & CAPÍTULO 1)
  // ===========================================================================
  async handleStoryNpcInteract(scene, npcId) {
    const flags = scene.saveState.flags;

    // CENA 3 — ENCONTRO 1: MV (Pátio Norte — Perto das Árvores)
    if (npcId === 'mv_norte') {
      await DialogSystem.show(scene, CENA3_ENCONTRO_MV);
      if (!flags.talkedMv) {
        flags.talkedMv = true;
        SaveSystem.persist(scene.saveState);

        // Mv vira as costas e sai andando, deixando cair o marcador de papel no chão!
        const mvNpc = scene.npcs.find((n) => n.id === 'mv_norte');
        if (mvNpc?.sprite?.active) {
          await new Promise((res) => {
            scene.tweens.add({
              targets: mvNpc.sprite,
              y: mvNpc.sprite.y + 42,
              alpha: 0,
              duration: 520,
              onComplete: res,
            });
          });
        }
        scene.rebuildMapEntitiesOnly();
        TriggerVigiaTutorial(scene, 'dica_mv');
      }
      this.checkAllPrologueFriendsMet(scene);
      return;
    }

    // CENA 3 — ENCONTRO 2: SEMINARISTA ALVES (Jardim Interno)
    if (npcId === 'alves_jardim') {
      await DialogSystem.show(scene, CENA3_ENCONTRO_ALVES);
      if (!flags.talkedAlves) {
        flags.talkedAlves = true;
        SaveSystem.persist(scene.saveState);
      }
      this.checkAllPrologueFriendsMet(scene);
      return;
    }

    // CENA 3 — ENCONTRO 3: ANDREY (Mesa de Jogos — Área Coberta)
    if (npcId === 'andrey_coberta') {
      if (!flags.talkedAndrey) {
        await DialogSystem.show(scene, CENA3_ENCONTRO_ANDREY_INTRO);
        const choice = await DialogSystem.askChoice(
          scene,
          {
            speaker: 'Andrey',
            portraitSheet: 'portraits_ep1',
            portrait: EP1_PORTRAITS.ANDREY,
            color: PALETTE.SKY_HORIZON,
            text: 'Ei, quer jogar uma rodada rápida de dados? Só pra testar a probabilidade do caos!',
          },
          [
            { id: 'play', label: 'Jogar Dados (D20)' },
            { id: 'skip', label: 'Recusar' },
          ]
        );

        if (choice === 'play') {
          flags.playedDiceMinigame = true;
          const res = await DiceMinigame.run(scene);
          if (res.won) {
            scene.saveState.equipment.dadoSorte = true;
            scene.player.equipment.dadoSorte = true;
            UIBuilder.showToast(scene, 'Dado da Sorte obtido! (+5% de Crítico)', PALETTE.BRIGHT_GOLD, 48);
          }
        } else {
          await DialogSystem.show(scene, CENA3_ANDREY_RECUSA);
        }

        await DialogSystem.show(scene, CENA3_ENCONTRO_ANDREY_OUTRO);
        flags.talkedAndrey = true;
        SaveSystem.persist(scene.saveState);
        this.checkAllPrologueFriendsMet(scene);
      } else {
        await DialogSystem.show(scene, CENA3_ENCONTRO_ANDREY_OUTRO);
      }
      return;
    }

    // CENA 3 — ENCONTRO 4: ACEROLA, JASON KRUEGER E MARYA (Quadra Poliesportiva)
    if (npcId === 'quadra_amigos') {
      if (flags.talkedQuadra && !flags.prologueCompleted) {
        if (flags.talkedMv && flags.talkedAlves && flags.talkedAndrey) {
          await this.triggerPrologueFinaleInPatio(scene);
        } else {
          const faltam = this.getMissingPrologueFriends(flags);
          UIBuilder.showToast(scene, `Falta falar com: ${faltam.join(', ')}`, PALETTE.CYAN, 48);
        }
        return;
      }

      await DialogSystem.show(scene, CENA3_ENCONTRO_QUADRA);
      const choice = await DialogSystem.askChoice(
        scene,
        {
          speaker: 'Marcelo Lima',
          portraitSheet: 'portraits_ep1',
          portrait: EP1_PORTRAITS.LIMA,
          color: PALETTE.CYAN,
          text: 'Vamos bater uma bola de verdade antes que escureça?',
        },
        [
          { id: 'play', label: 'Jogar Bola (60s)' },
          { id: 'watch', label: 'Só Conversar' },
        ]
      );

      if (choice === 'play') {
        flags.playedSoccerMinigame = true;
        await SoccerMinigame.run(scene, scene.player, scene.keys);
        scene.player.isotonicos += 1;
        scene.saveState.isotonicos = scene.player.isotonicos;
        UIBuilder.showToast(scene, 'Recompensa: +1x Isotônico Energético!', PALETTE.LIME, 48);
      } else {
        await CutsceneSystem.playSoccerWatchCutscene(scene);
      }

      flags.talkedQuadra = true;
      SaveSystem.persist(scene.saveState);

      if (flags.talkedMv && flags.talkedAlves && flags.talkedAndrey) {
        await this.triggerPrologueFinaleInPatio(scene);
      } else {
        const faltam = this.getMissingPrologueFriends(flags);
        UIBuilder.showToast(scene, `Falta falar com: ${faltam.join(', ')}`, PALETTE.CYAN, 48);
      }
      return;
    }

    // ATO III — MISSÃO SECUNDÁRIA 2: "RESENHA ABENÇOADA (TREINO DE COMBO)"
    if (npcId === 'missao2_resenha_npc') {
      await this.runResenhaAbencoadaQuest(scene);
      return;
    }

    // ATO IV — CENA 12: CONFRONTO FINAL CONTRA O FRAGMENTO
    if (npcId === 'final_boss_trigger') {
      const sideDone = [
        flags.missao1CadernoDone,
        flags.missao2ResenhaDone,
        flags.missao3MemoriaDone,
      ].filter(Boolean).length;

      const ch = await DialogSystem.askChoice(
        scene,
        {
          speaker: 'Seminarista Alves',
          portraitSheet: 'portraits_ep1',
          portrait: EP1_PORTRAITS.ALVES,
          color: PALETTE.BRIGHT_GOLD,
          text: `Todos os 7 estão prontos! (Missões Secundárias: ${sideDone}/3). Vamos encarar O Fragmento agora?`,
        },
        [
          { id: 'fight', label: 'Enfrentar O Fragmento!' },
          { id: 'wait', label: 'Fazer Missões Antes' },
        ]
      );
      if (ch === 'fight') {
        await this.startFinalBossBattle(scene);
      }
    }
  },

  getMissingPrologueFriends(flags) {
    const list = [];
    if (!flags.talkedMv) list.push('Mv (Pátio Norte)');
    if (!flags.talkedAlves) list.push('Alves (Jardim)');
    if (!flags.talkedAndrey) list.push('Andrey (Área Coberta)');
    if (!flags.talkedQuadra) list.push('Quadra');
    return list;
  },

  checkAllPrologueFriendsMet(scene) {
    const f = scene.saveState.flags;
    if (f.talkedMv && f.talkedAlves && f.talkedAndrey && !f.talkedQuadra) {
      UIBuilder.showToast(scene, 'Siga para a Quadra Poliesportiva (leste)!', PALETTE.LIME, 48);
    } else if (f.talkedMv && f.talkedAlves && f.talkedAndrey && f.talkedQuadra && !f.prologueCompleted) {
      UIBuilder.showToast(scene, 'Todos reunidos! Volte ao Pátio Central!', PALETTE.BRIGHT_GOLD, 48);
    }
  },

  // ===========================================================================
  // TRANSIÇÃO CENA 4, CENA 5 E CENA 6 (FIM DO PRÓLOGO -> CAPÍTULO 1 ATO I)
  // ===========================================================================
  async runPrologueFinaleDirectly(scene) {
    if (scene.saveState.flags.prologueCompleted || CutsceneSystem.isPlaying || scene.inBattle) return;

    await CutsceneSystem.playSkySplitsAndChapter1Start(scene, scene.player);

    scene.saveState.flags.prologueCompleted = true;
    scene.saveState.chapter = 1;
    scene.saveState.chapterName = 'Cap. 1 — O Despertar das Armas';

    // UnlockCharacter(1): Marcelo Lima desperta o Caderno de Desenhos & Espada/Escudo de Grafite!
    SaveSystem.unlockEp1Character(1);
    scene.player.unlockCharacter(1);

    if (scene.saveState.newGamePlus && SaveSystem.isVigiaUnlocked()) {
      SaveSystem.unlockEp1Character(8);
      scene.player.unlockCharacter(8);
    }

    SaveSystem.save({
      chapter: 1,
      chapterName: 'Cap. 1 — O Despertar das Armas',
      party: scene.player.party,
      flags: scene.saveState.flags,
    });

    await this.startCena6Skirmish(scene);
  },

  async triggerPrologueFinaleInPatio(scene) {
    scene.isTransitioning = true;
    scene.cameras.main.fadeOut(220, 15, 14, 23);
    scene.cameras.main.once('camerafadeoutcomplete', async () => {
      scene.loadMap('sesc_patio_central', 272, 258, 'up', true, true);
      scene.cameras.main.fadeIn(220, 15, 14, 23);
      scene.isTransitioning = false;
      await this.runPrologueFinaleDirectly(scene);
    });
  },

  // ===========================================================================
  // ATO I — CENA 6: PRIMEIRO COMBATE E TUTORIAL DO VIGIA
  // ===========================================================================
  async startCena6Skirmish(scene) {
    await TriggerVigiaTutorial(scene, 'tutorial_combate');

    AudioSystem.playMusic(scene, 'battle');
    scene.startEncounter({
      id: 'cena6_skirmish',
      label: 'Cena 6: Sobreviva ao Fragmento!',
      enemies: [new FragmentoBoss(scene, 272, 178, 'skirmish')],
      onVictory: async () => {
        scene.saveState.flags.cena6SkirmishDone = true;
        SaveSystem.save({ flags: scene.saveState.flags, party: scene.player.party });
        AudioSystem.playMusic(scene, 'corrupted');
        await DialogSystem.show(scene, CENA6_FRAGMENTO_FUGA);
        UIBuilder.showToast(scene, 'Entre no Bloco A (norte) -> Depósito de Materiais!', PALETTE.LIME, 48);
        scene.rebuildMapEntitiesOnly();
      },
    });
  },

  // Ao reduzir 20% da vida do Fragmento na Cena 6, ele dispara estática, foge pro telhado e invoca Ecos de Tinta!
  async handleSkirmishSplit(scene, boss) {
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = true;
    boss.alive = false;
    boss.telegraphGfx?.destroy();
    boss.hpBarGfx?.destroy();
    boss.statusTxt?.destroy();

    AudioSystem.playExplosion(scene);
    scene.cameras.main.flash(240, 208, 128, 255);
    scene.cameras.main.shake(300, 0.012);

    scene.tweens.add({
      targets: boss.sprite,
      y: 68,
      alpha: 0,
      duration: 480,
      onComplete: () => boss.sprite.destroy(),
    });

    const spawns = [
      [204, 184],
      [340, 184],
      [272, 256],
    ];
    spawns.forEach(([sx, sy]) => {
      const eco = new EcoTintaEnemy(scene, sx, sy, { maxHp: 34 });
      scene.physics.add.collider(eco.sprite, scene.wallBodies);
      scene.enemies.push(eco);
    });

    if (scene.activeEncounter) {
      scene.activeEncounter.label = 'Derrote os Ecos de Tinta!';
      scene.activeEncounter.pendingTransition = false;
    }
    scene.refreshHud();
  },

  // ===========================================================================
  // ATO II — CENAS 7, 8, 9, 10 E 11 (REUNINDO O ESQUADRÃO DE 7 HERÓIS)
  // ===========================================================================
  async checkMapEntryEvents(scene, mapId) {
    const f = scene.saveState.flags;

    // Retorno ao Pátio Central após falar com os 4 grupos no Prólogo -> dispara Cena 4 & 5!
    if (
      mapId === 'sesc_patio_central' &&
      !f.prologueCompleted &&
      f.talkedMv &&
      f.talkedAlves &&
      f.talkedAndrey &&
      f.talkedQuadra
    ) {
      await this.runPrologueFinaleDirectly(scene);
      return;
    }

    if (!f.cena6SkirmishDone) return;

    // CENA 7 — DEPÓSITO DE MATERIAIS: A LOUCURA CRIATIVA DE ACEROLA [2]
    if ((mapId === 'deposito_materiais' || mapId === 'deposito_esportes') && !f.acerolaUnlocked) {
      const acerolaNpc = scene.add.sprite(160, 104, 'hero_acerola', 0).setOrigin(0.5, 0.85).setDepth(104);
      await DialogSystem.show(scene, CENA7_ACEROLA_INTRO);

      // Energia da fenda envolve a Manopla de Papelão e o Pedaço de Pau!
      scene.cameras.main.flash(220, 245, 166, 35);
      AudioSystem.playHeavy(scene);
      acerolaNpc.destroy();

      SaveSystem.unlockEp1Character(2);
      scene.player.unlockCharacter(2);
      f.acerolaUnlocked = true;
      SaveSystem.save({ flags: f, party: scene.player.party });
      scene.refreshHud();

      await TriggerVigiaTutorial(scene, 'unlock_acerola');

      AudioSystem.playMusic(scene, 'battle');
      scene.startEncounter({
        id: 'cena7_acerola',
        label: 'Cena 7: Depósito (Teste Acerola [2])',
        enemies: [
          new EcoTintaEnemy(scene, 96, 98),
          new EcoTintaEnemy(scene, 224, 98),
          new EcoTintaEnemy(scene, 160, 78),
        ],
        allies: [new AlliedFighter(scene, 148, 128, 'acerola')],
        onVictory: () => {
          AudioSystem.playMusic(scene, 'corrupted');
          UIBuilder.showToast(scene, 'Acerola no time! Vá à Quadra Coberta ajudar Jason!', PALETTE.BRIGHT_GOLD, 48);
          scene.rebuildMapEntitiesOnly();
        },
      });
      return;
    }

    // CENA 8 — QUADRA COBERTA: O HOLOGRAMA DE JASON KRUEGER [3]
    if (mapId === 'quadra_sesc' && !f.jasonUnlocked) {
      if (!f.acerolaUnlocked) {
        UIBuilder.showToast(scene, 'Ajude Acerola primeiro no Depósito (Bloco A)!', PALETTE.ORANGE, 48);
        return;
      }

      const jasonNpc = scene.add.sprite(208, 126, 'hero_jason', 0).setOrigin(0.5, 0.85).setDepth(126);
      await DialogSystem.show(scene, CENA8_JASON_INTRO);

      scene.cameras.main.flash(220, 92, 225, 230);
      AudioSystem.playUltimate(scene);
      jasonNpc.destroy();

      SaveSystem.unlockEp1Character(3);
      scene.player.unlockCharacter(3);
      f.jasonUnlocked = true;
      SaveSystem.save({ flags: f, party: scene.player.party });
      scene.refreshHud();

      await TriggerVigiaTutorial(scene, 'unlock_jason');

      AudioSystem.playMusic(scene, 'battle');
      scene.startEncounter({
        id: 'cena8_jason',
        label: 'Cena 8: Quadra (Teste Jason [3])',
        enemies: [
          new RascunhoInstavelEnemy(scene, 124, 108),
          new RascunhoInstavelEnemy(scene, 294, 108),
          new RascunhoInstavelEnemy(scene, 294, 174),
          new EcoTintaEnemy(scene, 208, 96),
        ],
        allies: [
          new AlliedFighter(scene, 178, 148, 'acerola'),
          new AlliedFighter(scene, 226, 148, 'jason'),
        ],
        onVictory: () => {
          AudioSystem.playMusic(scene, 'corrupted');
          UIBuilder.showToast(scene, 'Jason no time! Vá ao Lab. de Informática (Bloco A)!', PALETTE.LIME, 48);
          scene.rebuildMapEntitiesOnly();
        },
      });
      return;
    }

    // CENA 9 — LABORATÓRIO DE INFORMÁTICA: A CORRENTE DE MARYA [4]
    if ((mapId === 'lab_bloco_a' || mapId === 'lab_informatica') && !f.maryaUnlocked) {
      if (!f.jasonUnlocked) {
        UIBuilder.showToast(scene, 'Passe na Quadra Coberta antes para ajudar o Jason!', PALETTE.ORANGE, 48);
        return;
      }

      const maryaNpc = scene.add.sprite(160, 106, 'hero_marya', 0).setOrigin(0.5, 0.85).setDepth(106);
      await DialogSystem.show(scene, CENA9_MARYA_INTRO);

      scene.cameras.main.flash(220, 102, 240, 255);
      AudioSystem.playParry(scene);
      maryaNpc.destroy();

      SaveSystem.unlockEp1Character(4);
      scene.player.unlockCharacter(4);
      f.maryaUnlocked = true;
      SaveSystem.save({ flags: f, party: scene.player.party });
      scene.refreshHud();

      await TriggerVigiaTutorial(scene, 'unlock_marya');

      AudioSystem.playMusic(scene, 'battle');
      scene.startEncounter({
        id: 'cena9_marya',
        label: 'Cena 9: Lab. Info (Teste Marya [4])',
        enemies: [
          new SentinelaEstaticaEnemy(scene, 82, 86),
          new SentinelaEstaticaEnemy(scene, 238, 86),
          new SentinelaEstaticaEnemy(scene, 160, 74),
        ],
        allies: [new AlliedFighter(scene, 160, 132, 'marya')],
        onVictory: () => {
          AudioSystem.playMusic(scene, 'corrupted');
          UIBuilder.showToast(scene, 'Marya no time! Siga p/ a Capela (norte do Jardim)!', 0x66f0ff, 48);
          scene.rebuildMapEntitiesOnly();
        },
      });
      return;
    }

    // CENA 10 — A CAPELA DO SESC: A FÉ DO SEMINARISTA ALVES [5]
    if (mapId === 'capela_patio' && !f.alvesUnlocked) {
      if (!f.maryaUnlocked) {
        UIBuilder.showToast(scene, 'Encontre Marya no Lab. de Informática (Bloco A) primeiro!', PALETTE.ORANGE, 48);
        return;
      }

      const alvesNpc = scene.add.sprite(160, 88, 'hero_alves', 0).setOrigin(0.5, 0.85).setDepth(88);
      await DialogSystem.show(scene, CENA10_ALVES_INTRO);

      AudioSystem.playMusic(scene, 'battle');
      scene.startEncounter({
        id: 'cena10_capela',
        label: 'Cena 10: Proteja os Calouros na Capela!',
        enemies: [
          new EcoTintaEnemy(scene, 140, 102),
          new EcoTintaEnemy(scene, 180, 102),
          new EcoTintaEnemy(scene, 160, 128),
          new RascunhoInstavelEnemy(scene, 160, 152),
        ],
        allies: [
          new AlliedFighter(scene, 140, 174, 'acerola'),
          new AlliedFighter(scene, 180, 174, 'marya'),
        ],
        onVictory: async () => {
          AudioSystem.playMusic(scene, 'corrupted');
          scene.cameras.main.flash(260, 255, 225, 77);
          AudioSystem.playSave(scene);
          await DialogSystem.show(scene, CENA10_ALVES_DESPERTAR);
          alvesNpc.destroy();

          SaveSystem.unlockEp1Character(5);
          scene.player.unlockCharacter(5);
          f.alvesUnlocked = true;
          SaveSystem.save({ flags: f, party: scene.player.party });
          scene.refreshHud();

          await TriggerVigiaTutorial(scene, 'unlock_alves');
          UIBuilder.showToast(scene, 'Alves no time! Vá à Biblioteca (Bloco A) achar Andrey!', PALETTE.BRIGHT_GOLD, 48);
          scene.rebuildMapEntitiesOnly();
        },
      });
      return;
    }

    // CENA 11 — BIBLIOTECA E CORREDOR NORTE: ANDREY [6] E MV [7]
    if (mapId === 'biblioteca' && !f.mvUnlocked) {
      if (!f.alvesUnlocked) {
        UIBuilder.showToast(scene, 'Passe antes na Capela do Sesc para ajudar Seminarista Alves!', PALETTE.ORANGE, 48);
        return;
      }

      const andreyNpc = scene.add.sprite(192, 124, 'hero_andrey', 0).setOrigin(0.5, 0.85).setDepth(124);
      await DialogSystem.show(scene, CENA11_ANDREY_INTRO);
      andreyNpc.destroy();

      SaveSystem.unlockEp1Character(6);
      scene.player.unlockCharacter(6);
      f.andreyUnlocked = true;
      SaveSystem.save({ flags: f, party: scene.player.party });
      scene.refreshHud();

      await TriggerVigiaTutorial(scene, 'unlock_andrey');

      AudioSystem.playMusic(scene, 'battle');
      scene.startEncounter({
        id: 'cena11_biblioteca',
        label: 'Cena 11: Limpe a Biblioteca Distorcida!',
        enemies: [
          new EcoTintaEnemy(scene, 84, 108),
          new EcoTintaEnemy(scene, 298, 108),
          new RascunhoInstavelEnemy(scene, 192, 158),
          new SentinelaEstaticaEnemy(scene, 84, 174),
        ],
        allies: [
          new AlliedFighter(scene, 174, 132, 'andrey'),
          new AlliedFighter(scene, 212, 132, 'alves'),
        ],
        onVictory: async () => {
          // Porta dos fundos abre com estrondo: Mv entra e desintegra uma Sentinela com laser!
          AudioSystem.playExplosion(scene);
          scene.cameras.main.shake(240, 0.01);
          const mvNpc = scene.add.sprite(192, 92, 'hero_mv', 0).setOrigin(0.5, 0.85).setDepth(92);
          const ceilSent = scene.add.sprite(264, 88, 'enemy_sentinela', 0).setDepth(88);

          const laser = scene.add.graphics().setDepth(9000);
          laser.lineStyle(3, PALETTE.NEON_VIOLET, 0.9);
          laser.lineBetween(198, 84, 264, 84);
          AudioSystem.playShadowSlash(scene);
          await new Promise((r) => scene.time.delayedCall(260, r));
          laser.destroy();
          ceilSent.destroy();

          await DialogSystem.show(scene, CENA11_MV_ENTRADA);
          mvNpc.destroy();

          SaveSystem.unlockEp1Character(7);
          scene.player.unlockCharacter(7);
          f.mvUnlocked = true;
          SaveSystem.save({ flags: f, party: scene.player.party });
          AudioSystem.playMusic(scene, 'corrupted');
          scene.refreshHud();

          await TriggerVigiaTutorial(scene, 'unlock_mv');
          UIBuilder.showToast(scene, 'Esquadrão 7/7 completo! Faça Missões ou vá ao Pátio Central!', PALETTE.BRIGHT_GOLD, 48);
          scene.rebuildMapEntitiesOnly();
        },
      });
    }
  },

  // ===========================================================================
  // ATO III — MISSÕES SECUNDÁRIAS 1, 2 E 3 (EXPLORAÇÃO LIVRE)
  // ===========================================================================

  // MISSÃO SECUNDÁRIA 1: "O CADERNO PERDIDO (PÁGINAS DE PODER)"
  async collectScratchedPage(scene, pageId, spawnPoint) {
    const f = scene.saveState.flags;
    const pages = f.paginasCaderno || [];
    if (pages.includes(pageId)) return;

    AudioSystem.playMusic(scene, 'battle');
    scene.startEncounter({
      id: `missao1_page_${pageId}`,
      label: 'Missão 1: Guardiões da Página!',
      enemies: [
        new EcoTintaEnemy(scene, spawnPoint.x - 26, spawnPoint.y + 10, { maxHp: 50, tint: PALETTE.NEON_VIOLET }),
        new EcoTintaEnemy(scene, spawnPoint.x + 26, spawnPoint.y + 10, { maxHp: 50, tint: PALETTE.NEON_VIOLET }),
      ],
      onVictory: async () => {
        pages.push(pageId);
        f.paginasCaderno = pages;
        AudioSystem.playPage(scene);

        if (pages.length >= 3) {
          f.missao1CadernoDone = true;
          scene.player.equipment.lancaGrafite = true;
          scene.player.potions += 2;
          scene.saveState.equipment.lancaGrafite = true;
          scene.saveState.potions = scene.player.potions;
          await DialogSystem.show(scene, MISSAO1_DRAGAOZINHO);
          UIBuilder.showToast(scene, 'Missão 1 Concluída! Lança de Grafite [X] + 2 Poções!', PALETTE.BRIGHT_GOLD, 48);
        } else {
          UIBuilder.showToast(scene, `Página Rasgada do Caderno (${pages.length}/3)!`, PALETTE.CYAN, 48);
        }

        SaveSystem.save({
          equipment: scene.saveState.equipment,
          potions: scene.player.potions,
          flags: f,
          party: scene.player.party,
        });
        AudioSystem.playMusic(scene, 'corrupted');
        scene.rebuildMapEntitiesOnly();
      },
    });
  },

  // MISSÃO SECUNDÁRIA 2: "RESENHA ABENÇOADA (TREINO DE COMBO)"
  async runResenhaAbencoadaQuest(scene) {
    const f = scene.saveState.flags;
    if (f.missao2ResenhaDone) {
      await DialogSystem.show(scene, MISSAO2_RESENHA_FIM);
      return;
    }

    await DialogSystem.show(scene, MISSAO2_RESENHA_INTRO);
    AudioSystem.playMusic(scene, 'battle');

    scene.startEncounter({
      id: 'missao2_resenha_combo',
      label: 'Missão 2: Treino de Combo [Troque 1-7]!',
      enemies: [
        new EcoTintaEnemy(scene, 118, 108, { maxHp: 54 }),
        new EcoTintaEnemy(scene, 298, 108, { maxHp: 54 }),
        new EcoTintaEnemy(scene, 118, 174, { maxHp: 54 }),
        new EcoTintaEnemy(scene, 298, 174, { maxHp: 54 }),
        new RascunhoInstavelEnemy(scene, 208, 96, { maxHp: 44 }),
      ],
      allies: [
        new AlliedFighter(scene, 184, 146, 'alves'),
        new AlliedFighter(scene, 232, 146, 'jason'),
      ],
      onVictory: async () => {
        f.missao2ResenhaDone = true;
        scene.player.equipment.resenhaAbencoada = true;
        scene.saveState.equipment.resenhaAbencoada = true;
        SaveSystem.save({
          equipment: scene.saveState.equipment,
          flags: f,
          party: scene.player.party,
        });
        AudioSystem.playMusic(scene, 'corrupted');
        await DialogSystem.show(scene, MISSAO2_RESENHA_FIM);
        UIBuilder.showToast(scene, 'Golpe da Graça de Alves aprimorado (+20% Cura)!', PALETTE.BRIGHT_GOLD, 48);
        scene.rebuildMapEntitiesOnly();
      },
    });
  },

  // MISSÃO SECUNDÁRIA 3: "A MEMÓRIA PERDIDA" (Desafio Cronometrado de 45 segundos!)
  async runMemoryOrbChallenge(scene, orbId, spawnPoint) {
    const f = scene.saveState.flags;
    const orbs = f.orbesMemoria || [];
    if (orbs.includes(orbId)) return;

    AudioSystem.playMusic(scene, 'battle');
    scene.startEncounter({
      id: `missao3_${orbId}`,
      label: 'Missão 3: Estabilizar Orbe (45s)!',
      timerSeconds: 45, // 45 segundos exatos conforme GDD!
      enemies: [
        new EcoTintaEnemy(scene, spawnPoint.x - 24, spawnPoint.y, { maxHp: 46, guarded: orbId === 'orbe_2' }),
        new RascunhoInstavelEnemy(scene, spawnPoint.x + 24, spawnPoint.y, { maxHp: 38 }),
        new SentinelaEstaticaEnemy(scene, spawnPoint.x, Math.max(64, spawnPoint.y - 34), { maxHp: 42 }),
      ],
      onVictory: async () => {
        orbs.push(orbId);
        f.orbesMemoria = orbs;
        await DialogSystem.show(scene, MISSAO3_VISOES_ORBES[orbId] || []);

        if (orbs.length >= 3) {
          f.missao3MemoriaDone = true;
          scene.saveState.equipment.memoriaEstabilizada = true;
          scene.player.applyEnergyUpgrade25();
          UIBuilder.showToast(scene, 'Missão 3 Concluída! Barra de Energia/Ultimate +25%!', PALETTE.BRIGHT_GOLD, 48);
        } else {
          UIBuilder.showToast(scene, `Orbe de Memória coletado (${orbs.length}/3)!`, PALETTE.NEON_VIOLET, 48);
        }

        SaveSystem.save({
          equipment: scene.saveState.equipment,
          flags: f,
          party: scene.player.party,
        });
        AudioSystem.playMusic(scene, 'corrupted');
        scene.rebuildMapEntitiesOnly();
      },
    });
  },

  // ===========================================================================
  // ATO IV — CENA 12: A BATALHA FINAL NO PÁTIO CENTRAL (O FRAGMENTO EM 3 FASES)
  // ===========================================================================
  async startFinalBossBattle(scene) {
    await DialogSystem.show(scene, CENA12_CHEFE_INTRO);
    await TriggerVigiaTutorial(scene, 'dica_chefe');

    AudioSystem.playMusic(scene, 'boss');
    const boss = new FragmentoBoss(scene, 272, 178, 'final');
    const allies = [
      new AlliedFighter(scene, 196, 230, 'acerola'),
      new AlliedFighter(scene, 348, 230, 'alves'),
      new AlliedFighter(scene, 272, 260, 'marya'),
    ];

    scene.startEncounter({
      id: 'final_boss_fragmento',
      label: 'Fase 1: O Colosso de Tinta (100%-65%)',
      enemies: [boss],
      allies,
      onVictory: async () => {
        await this.finishEpisode1Complete(scene);
      },
    });

    // Frase motivadora de Alves durante a Fase 1
    scene.time.delayedCall(2600, () => {
      if (scene.inBattle && boss.alive && boss.phase === 1) {
        UIBuilder.showToast(scene, 'Alves: "Levanta a cabeça, time! A graça tá com a gente!"', PALETTE.BRIGHT_GOLD, 44);
      }
    });
  },

  // FASE 2 — A TRÍADE CORROMPIDA (65% a 30% HP): Invulnerável enquanto se divide em 3 Cópias Ágeis!
  async triggerBossPhase2(scene, boss) {
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = true;
    boss.state = 'hidden_in_triad';
    boss.sprite.setVisible(false);
    boss.hpBarGfx.setVisible(false);
    boss.statusTxt?.setVisible(false);
    if (boss.sprite.body) boss.sprite.body.enable = false;

    AudioSystem.playExplosion(scene);
    scene.cameras.main.flash(240, 155, 77, 204);
    await DialogSystem.show(scene, CENA12_FASE2_TRIADE);

    const copy1 = new EcoTintaEnemy(scene, 272, 198, {
      maxHp: 74,
      damage: 12,
      speed: 84,
      guarded: true,
      tint: PALETTE.CYAN,
      weaknessHint: 'Cópia Blindada [X]',
    });
    const copy2 = new EcoTintaEnemy(scene, 206, 174, {
      maxHp: 66,
      damage: 14,
      speed: 92,
      tint: PALETTE.BRIGHT_RED,
      weaknessHint: 'Cópia Ágil',
    });
    const copy3 = new SentinelaEstaticaEnemy(scene, 338, 174, {
      maxHp: 62,
      damage: 13,
      speed: 54,
      tint: PALETTE.NEON_VIOLET,
      weaknessHint: 'Cópia Estática',
    });

    const triad = [copy1, copy2, copy3];
    triad.forEach((t) => {
      scene.physics.add.collider(t.sprite, scene.wallBodies);
      scene.enemies.push(t);
    });

    if (scene.activeEncounter) {
      scene.activeEncounter.label = 'Fase 2: A Tríade Corrompida (3 Cópias)';
      scene.activeEncounter.triadRefs = triad;
      scene.activeEncounter.bossRef = boss;
      scene.activeEncounter.pendingTransition = false;
    }
    scene.refreshHud();
  },

  // FASE 3 — O DEVORADOR DE FUTUROS (30% a 0% HP): Forma Gigante + Vórtice + Meteoros!
  async triggerBossPhase3(scene, boss) {
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = true;
    boss.phase = 3;
    boss.state = 'WALK';
    boss.sprite.setVisible(true).setPosition(272, 176).setScale(1.55);
    boss.hpBarGfx.setVisible(true);
    if (boss.sprite.body) boss.sprite.body.enable = true;
    boss.hp = Math.round(boss.maxHp * 0.30);

    AudioSystem.playExplosion(scene);
    scene.cameras.main.shake(340, 0.015);
    UIBuilder.showToast(scene, 'FASE 3: O DEVORADOR DE FUTUROS! Cuidado com o Vórtice!', PALETTE.BRIGHT_RED, 44);

    if (scene.activeEncounter) {
      scene.activeEncounter.label = 'Fase 3: O Devorador de Futuros (30%-0%)';
      scene.activeEncounter.pendingTransition = false;
    }
    scene.refreshHud();
  },

  // Momento Clímax da Fase 3: Barra de Ultimate Coletiva enche -> Comando Final de O Vigia!
  onBossReadyForUltimate(scene) {
    scene.player.ultimate = 100;
    // Alterna automaticamente ou permite Lima finalizar com o Dragaozinho!
    if (scene.player.activeCharNum !== 1 && scene.player.activeCharNum !== 8) {
      scene.player.switchCharacter(1);
    }
    scene.refreshHud();
    TriggerVigiaTutorial(scene, 'comando_final_ult');
  },

  async onBossUltimateSpeech(scene) {
    if (scene.activeEncounter?.id === 'final_boss_fragmento') {
      UIBuilder.showToast(
        scene,
        'Lima: "A gente não vai deixar você apagar a nossa história! Vai, Dragaozinho!"',
        PALETTE.CYAN,
        42
      );
    }
  },

  // ===========================================================================
  // CENA 13 + CENA PÓS-CRÉDITOS + ENCERRAMENTO DO EPISÓDIO 1
  // ===========================================================================
  async finishEpisode1Complete(scene) {
    const f = scene.saveState.flags;
    f.bossDefeated = true;
    f.chapter1Complete = true;
    SaveSystem.markEpisodeComplete(1);

    // Se completou todas as 3 Missões Secundárias do Episódio 1, habilita good_ending / O Vigia p/ NG+!
    const allSideQuestsDone = Boolean(
      f.missao1CadernoDone && f.missao2ResenhaDone && f.missao3MemoriaDone
    );
    if (allSideQuestsDone) {
      SaveSystem.unlockGoodEndingAndVigia();
    }

    SaveSystem.save({
      chapter: 2,
      chapterName: 'Episódio 1 Concluído — O Último Dia no Sesc',
      party: scene.player.party,
      potions: scene.player.potions,
      isotonicos: scene.player.isotonicos,
      equipment: scene.saveState.equipment,
      flags: f,
    });
    SaveSystem.unlockFreeRoam(1);

    // Cena 13: O Alvorecer de uma Nova Guerra
    await CutsceneSystem.playChapter1EndingCutscene(scene, scene.player);

    // Cena Pós-Créditos: O Olhar do Arquiteto (Gancho para o Episódio 2: Acrelândia)
    await CutsceneSystem.playPostCreditsArchitectCutscene(scene);

    scene.showChapterCompleteOverlay();
  },
};
