/**
 * Cap1QuestController: Orquestrador da progressão narrativa, missões secundárias,
 * eventos dos 3 setores e batalha final em 3 fases do Capítulo 1 ("O Fragmento").
 */

import { PALETTE } from '../data/palette.js';
import {
  HUMOR_OBJECTS,
  DIALOGO1_MARCELO_VITOR,
  DIALOGO2_MARCELO_ALVES,
  DIALOGO3_ANDREY_INTRO,
  DIALOGO3_ANDREY_POS,
  DIALOGO4_QUADRA_INTRO,
  CAP1_ATO1_BARREIRA,
  CAP1_ATO2_ALVES_RESGATE,
  CAP1_ATO2_ANDREY_JAULA,
  CAP1_ATO2_QUADRA_REENCONTRO,
  CAP1_ATO4_CHEFE,
  FLASHBACKS_ORBES,
  PORTRAITS,
} from '../data/scriptCap1.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { CutsceneSystem } from './CutsceneSystem.js';
import { DiceMinigame } from './DiceMinigame.js';
import { SoccerMinigame } from './SoccerMinigame.js';
import { SaveSystem } from './SaveSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';
import {
  EcoTintaEnemy,
  RascunhoInstavelEnemy,
  SentinelaEstaticaEnemy,
  StaticCageTarget,
  FragmentoBoss,
  AlliedFighter,
} from '../entities/Cap1Enemies.js';

export const Cap1QuestController = {
  /**
   * Trata conversa com personagens principais durante Prólogo ou pós-Prólogo.
   */
  async handleStoryNpcInteract(scene, npcId) {
    const flags = scene.saveState.flags;

    if (npcId === 'vitor_norte') {
      await DialogSystem.show(scene, DIALOGO1_MARCELO_VITOR);
      if (!flags.talkedVitor) {
        flags.talkedVitor = true;
        SaveSystem.persist(scene.saveState);
        UIBuilder.showToast(scene, 'Nota do Grimório caiu perto da árvore!', PALETTE.NEON_VIOLET, 48);
        scene.rebuildMapEntitiesOnly();
      }
      this.checkAllPrologueFriendsMet(scene);
      return;
    }

    if (npcId === 'alves_jardim') {
      await DialogSystem.show(scene, DIALOGO2_MARCELO_ALVES);
      if (!flags.talkedAlves) {
        flags.talkedAlves = true;
        SaveSystem.persist(scene.saveState);
      }
      this.checkAllPrologueFriendsMet(scene);
      return;
    }

    if (npcId === 'andrey_coberta') {
      if (!flags.talkedAndrey) {
        await DialogSystem.show(scene, DIALOGO3_ANDREY_INTRO);
        const choice = await DialogSystem.askChoice(
          scene,
          {
            speaker: 'Andrey',
            portrait: PORTRAITS.ANDREY,
            color: PALETTE.SKY_HORIZON,
            text: 'Quer testar o combate nos dados agora?',
          },
          [
            { id: 'play', label: 'Jogar (Dados D20)' },
            { id: 'skip', label: 'Recusar' },
          ]
        );

        if (choice === 'play') {
          flags.playedDiceMinigame = true;
          const res = await DiceMinigame.run(scene);
          if (res.won) {
            scene.saveState.equipment.luckyD20 = true;
            scene.player.equipment.luckyD20 = true;
            UIBuilder.showToast(scene, 'Dado D20 da Sorte! (+10% Crítico)', PALETTE.BRIGHT_GOLD, 48);
          }
        } else {
          await DialogSystem.show(scene, [
            {
              speaker: 'Andrey',
              portrait: PORTRAITS.ANDREY,
              color: PALETTE.SKY_HORIZON,
              text: 'Ah, que dor no coração do mestre! Tudo bem, na próxima campanha você não escapa!',
            },
          ]);
        }

        await DialogSystem.show(scene, DIALOGO3_ANDREY_POS);
        flags.talkedAndrey = true;
        SaveSystem.persist(scene.saveState);
        this.checkAllPrologueFriendsMet(scene);
      } else {
        await DialogSystem.show(scene, DIALOGO3_ANDREY_POS.slice(2));
      }
      return;
    }

    if (npcId === 'quadra_amigos') {
      if (flags.talkedQuadra && !flags.prologueCompleted) {
        if (flags.talkedVitor && flags.talkedAlves && flags.talkedAndrey) {
          await this.triggerPrologueFinaleInPatio(scene);
        } else {
          const faltando = [];
          if (!flags.talkedVitor) faltando.push('Marcelo Vitor');
          if (!flags.talkedAlves) faltando.push('Marcelo Alves');
          if (!flags.talkedAndrey) faltando.push('Andrey');
          await DialogSystem.show(scene, [
            {
              speaker: 'Vitor',
              portrait: PORTRAITS.VITOR_SPORT,
              color: PALETTE.ORANGE,
              text: `Ainda falta falar com: ${faltando.join(', ')}. Depois nos encontramos no Pátio Central!`,
            },
          ]);
        }
        return;
      }

      await DialogSystem.show(scene, DIALOGO4_QUADRA_INTRO);
      const choice = await DialogSystem.askChoice(
        scene,
        {
          speaker: 'Vitor',
          portrait: PORTRAITS.VITOR_SPORT,
          color: PALETTE.ORANGE,
          text: 'Bora jogar uma partida rápida contra o outro horário?',
        },
        [
          { id: 'play', label: 'Jogar (Futebol 90s)' },
          { id: 'watch', label: 'Só assistir' },
        ]
      );

      if (choice === 'play') {
        flags.playedSoccerMinigame = true;
        const match = await SoccerMinigame.run(scene, scene.player, scene.keys);
        if (match.won) {
          scene.player.isotonicos += 1;
          scene.player.equipment.medalSesc = true;
          scene.saveState.isotonicos = scene.player.isotonicos;
          scene.saveState.equipment.medalSesc = true;
          await DialogSystem.show(scene, [
            {
              speaker: 'Vitor',
              portrait: PORTRAITS.VITOR_SPORT,
              color: PALETTE.ORANGE,
              text: `Vitória ${match.scoreHome}x${match.scoreAway}! Toma um Isotônico Energético e a Medalha do Sesc (+5 Defesa)!`,
            },
          ]);
        } else {
          await DialogSystem.show(scene, [
            {
              speaker: 'Marcos',
              portrait: PORTRAITS.MARCOS,
              color: PALETTE.BRIGHT_GREEN,
              text: `Partida acirrada (${match.scoreHome}x${match.scoreAway})! Valeu o aquecimento, Lima!`,
            },
          ]);
        }
      } else {
        await CutsceneSystem.playSoccerWatchCutscene(scene);
      }

      flags.talkedQuadra = true;
      SaveSystem.persist(scene.saveState);

      if (flags.talkedVitor && flags.talkedAlves && flags.talkedAndrey) {
        // Reúne todos no Pátio Central para a Cena 3 — O Céu Se Parte!
        await this.triggerPrologueFinaleInPatio(scene);
      } else {
        const faltando = [];
        if (!flags.talkedVitor) faltando.push('Vitor');
        if (!flags.talkedAlves) faltando.push('Alves');
        if (!flags.talkedAndrey) faltando.push('Andrey');
        UIBuilder.showToast(scene, `Falta falar com: ${faltando.join(', ')}`, PALETTE.CYAN, 48);
      }
      return;
    }

    if (npcId === 'felipe_parry_quest') {
      await this.runPerfectPaperShieldMinigame(scene);
      return;
    }

    if (npcId === 'alves_corredor') {
      await DialogSystem.show(scene, CAP1_ATO2_ALVES_RESGATE.victory);
      return;
    }

    if (npcId === 'final_boss_trigger') {
      const ch = await DialogSystem.askChoice(
        scene,
        {
          speaker: 'Vitor',
          portrait: PORTRAITS.VITOR_SPORT,
          color: PALETTE.ORANGE,
          text: 'O Fragmento está no centro do Pátio! Tudo pronto para a batalha final ou quer fazer missões antes?',
        },
        [
          { id: 'fight', label: 'Enfrentar O Fragmento!' },
          { id: 'wait', label: 'Explorar Mais Antes' },
        ]
      );
      if (ch === 'fight') {
        await this.startFinalBossBattle(scene);
      }
    }
  },

  checkAllPrologueFriendsMet(scene) {
    const f = scene.saveState.flags;
    if (f.talkedVitor && f.talkedAlves && f.talkedAndrey && !f.talkedQuadra) {
      UIBuilder.showToast(scene, 'Siga para a Quadra (leste) >>', PALETTE.LIME, 48);
    } else if (f.talkedVitor && f.talkedAlves && f.talkedAndrey && f.talkedQuadra && !f.prologueCompleted) {
      UIBuilder.showToast(scene, 'Volte ao Pátio Central!', PALETTE.BRIGHT_GOLD, 48);
    }
  },

  async runPrologueFinaleDirectly(scene) {
    if (scene.saveState.flags.prologueCompleted || CutsceneSystem.isPlaying || scene.inBattle) return;

    await CutsceneSystem.playSkySplitsAndChapter1Start(scene, scene.player);

    scene.saveState.flags.prologueCompleted = true;
    scene.saveState.chapter = 1;
    scene.saveState.chapterName = 'Cap. 1 — O Fragmento';
    scene.player.combatUnlocked = true;
    SaveSystem.save({
      chapter: 1,
      chapterName: 'Cap. 1 — O Fragmento',
      flags: scene.saveState.flags,
    });

    this.startAto1Skirmish(scene);
  },

  async triggerPrologueFinaleInPatio(scene) {
    scene.isTransitioning = true;
    scene.cameras.main.fadeOut(220, 15, 14, 23);
    scene.cameras.main.once('camerafadeoutcomplete', async () => {
      scene.loadMap('sesc_patio_central', 272, 260, 'up', true);
      scene.cameras.main.fadeIn(220, 15, 14, 23);
      scene.isTransitioning = false;
      await this.runPrologueFinaleDirectly(scene);
    });
  },

  // ===========================================================================
  // ATO I: ESCARAMUÇA INICIAL CONTRA O FRAGMENTO
  // ===========================================================================
  startAto1Skirmish(scene) {
    AudioSystem.playMusic(scene, 'battle');
    scene.startEncounter({
      id: 'ato1_skirmish',
      label: 'Escaramuça: O Fragmento',
      enemies: [new FragmentoBoss(scene, 272, 180, 'skirmish')],
      onVictory: async () => {
        scene.saveState.flags.ato1SkirmishDone = true;
        SaveSystem.save({ flags: scene.saveState.flags });
        AudioSystem.playMusic(scene, 'corrupted');
        UIBuilder.showToast(scene, 'Bloco A aberto! Entre no prédio ao norte!', PALETTE.LIME, 48);
      },
    });
  },

  // Invocado pelo FragmentoBoss aos 75% de HP na Escaramuça!
  async handleSkirmishSplit(scene, boss) {
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = true;
    boss.alive = false;
    boss.telegraphGfx?.destroy();
    boss.hpBarGfx?.destroy();
    boss.weakLabel?.destroy();
    AudioSystem.playExplosion(scene);
    scene.cameras.main.flash(240, 208, 128, 255);
    scene.cameras.main.shake(300, 0.012);

    // Recua para cima do prédio
    scene.tweens.add({
      targets: boss.sprite,
      y: 72,
      alpha: 0,
      duration: 500,
      onComplete: () => boss.sprite.destroy(),
    });

    await DialogSystem.show(scene, CAP1_ATO1_BARREIRA);

    // Invoca 4 Ecos de Tinta para o jogador derrotar
    const spawns = [
      [196, 178],
      [348, 178],
      [212, 266],
      [332, 266],
    ];
    spawns.forEach(([sx, sy]) => {
      const eco = new EcoTintaEnemy(scene, sx, sy, { maxHp: 34 });
      scene.physics.add.collider(eco.sprite, scene.wallBodies);
      scene.enemies.push(eco);
    });
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = false;
    scene.refreshHud();
  },

  // ===========================================================================
  // ATO II: SETORES 1 (BLOCO A), 2 (BIBLIOTECA) E 3 (QUADRA)
  // ===========================================================================
  async checkMapEntryEvents(scene, mapId) {
    const f = scene.saveState.flags;

    // Ao voltar para o Pátio Central após conversar com todos os amigos (mesmo em ordem livre), dispara Cena 3!
    if (
      mapId === 'sesc_patio_central' &&
      !f.prologueCompleted &&
      f.talkedVitor &&
      f.talkedAlves &&
      f.talkedAndrey &&
      f.talkedQuadra
    ) {
      await this.runPrologueFinaleDirectly(scene);
      return;
    }

    if (!f.ato1SkirmishDone) return;

    // Setor 1: Corredores Bloco A
    if (mapId === 'corredores_bloco_a' && !f.blocoAWaveDone) {
      AudioSystem.playMusic(scene, 'battle');
      scene.startEncounter({
        id: 'bloco_a_wave1',
        label: 'Bloco A: Onda 1',
        enemies: [
          new EcoTintaEnemy(scene, 96, 94),
          new EcoTintaEnemy(scene, 140, 140),
          new RascunhoInstavelEnemy(scene, 168, 86),
        ],
        onVictory: () => {
          f.blocoAWaveDone = true;
          SaveSystem.persist(scene.saveState);
          UIBuilder.showToast(scene, 'Use [E/A] na fenda p/ desenhar a Ponte!', PALETTE.CYAN, 48);
        },
      });
      return;
    }

    // Setor 2: Biblioteca Distorcida (Sentinelas + Jaula do Andrey)
    if (mapId === 'biblioteca' && f.alvesResgatado && !f.andreyResgatado) {
      AudioSystem.playMusic(scene, 'battle');
      const cage = new StaticCageTarget(scene, 192, 134);
      const sent1 = new SentinelaEstaticaEnemy(scene, 92, 78);
      const sent2 = new SentinelaEstaticaEnemy(scene, 294, 78);
      const eco = new EcoTintaEnemy(scene, 192, 172);

      scene.startEncounter({
        id: 'biblioteca_sector2',
        label: 'Biblioteca: Resgate Andrey',
        enemies: [cage, sent1, sent2, eco],
        onEnemyKilled: async (killed) => {
          if (killed === cage) {
            await DialogSystem.show(scene, CAP1_ATO2_ANDREY_JAULA.victory);
            scene.player.equipment.olhoMestre = true;
            scene.saveState.equipment.olhoMestre = true;
          }
        },
        onVictory: () => {
          const pages = f.bibliotecaPaginas || [];
          if (pages.length < 3) {
            UIBuilder.showToast(scene, 'Encontre as 3 Páginas na Biblioteca!', PALETTE.BRIGHT_GOLD, 48);
          }
          f.bibliotecaSentinelasDone = true;
          f.andreyResgatado = true;
          SaveSystem.save({ equipment: scene.saveState.equipment, flags: f });
          AudioSystem.playMusic(scene, 'corrupted');
          UIBuilder.showToast(scene, 'Andrey salvo! Siga para a Quadra Coberta!', PALETTE.LIME, 48);
        },
      });
      return;
    }

    // Setor 3: Quadra Coberta (Combate em Grupo com Vitor, Marcos e Felipe IA!)
    if (mapId === 'quadra_sesc' && f.andreyResgatado && !f.quadraTimeDone) {
      AudioSystem.playMusic(scene, 'battle');
      const allies = [
        new AlliedFighter(scene, 120, 120, 'vitor'),
        new AlliedFighter(scene, 120, 170, 'marcos'),
        new AlliedFighter(scene, 90, 145, 'felipe'),
      ];
      const wave = [
        new EcoTintaEnemy(scene, 260, 100),
        new EcoTintaEnemy(scene, 280, 130),
        new EcoTintaEnemy(scene, 270, 170),
        new RascunhoInstavelEnemy(scene, 240, 190),
        new SentinelaEstaticaEnemy(scene, 336, 115),
        new SentinelaEstaticaEnemy(scene, 336, 175),
      ];
      scene.startEncounter({
        id: 'quadra_team_battle',
        label: 'Quadra: Combate em Grupo!',
        enemies: wave,
        allies,
        onVictory: async () => {
          f.quadraTimeDone = true;
          SaveSystem.save({ flags: f });
          AudioSystem.playMusic(scene, 'corrupted');
          await DialogSystem.show(scene, CAP1_ATO2_QUADRA_REENCONTRO);
          UIBuilder.showToast(scene, 'Missões Secundárias liberadas ou vá ao Pátio!', PALETTE.BRIGHT_GOLD, 48);
          scene.rebuildMapEntitiesOnly();
        },
      });
    }
  },

  async startAlvesBarricadeDefense(scene) {
    const f = scene.saveState.flags;
    if (f.alvesResgatado) return;

    await DialogSystem.show(scene, CAP1_ATO2_ALVES_RESGATE.intro);
    AudioSystem.playMusic(scene, 'battle');

    scene.startEncounter({
      id: 'alves_60s_defense',
      label: 'Proteja Alves (40s)',
      timerSeconds: 40,
      enemies: [
        new EcoTintaEnemy(scene, 266, 90),
        new EcoTintaEnemy(scene, 266, 166),
        new RascunhoInstavelEnemy(scene, 290, 140),
        new EcoTintaEnemy(scene, 340, 175),
        new EcoTintaEnemy(scene, 320, 86),
      ],
      onVictory: async () => {
        f.alvesResgatado = true;
        scene.player.hp = scene.player.maxHp;
        scene.player.equipment.tercoAlves = true;
        scene.saveState.hp = scene.player.hp;
        scene.saveState.equipment.tercoAlves = true;
        SaveSystem.save({ hp: scene.player.hp, equipment: scene.saveState.equipment, flags: f });
        AudioSystem.playPotion(scene);
        AudioSystem.playMusic(scene, 'corrupted');
        await DialogSystem.show(scene, CAP1_ATO2_ALVES_RESGATE.victory);
        UIBuilder.showToast(scene, 'Siga para a Biblioteca ao norte!', PALETTE.LIME, 48);
      },
    });
  },

  // ===========================================================================
  // ATO III: MISSÕES SECUNDÁRIAS (CADERNO PERDIDO, ESCUDO PERFEITO, ORBES)
  // ===========================================================================
  async collectScratchedPage(scene, pageId, spawnPoint) {
    const f = scene.saveState.flags;
    const pages = f.paginasArranhadas || [];
    if (pages.includes(pageId)) return;

    AudioSystem.playMusic(scene, 'battle');
    scene.startEncounter({
      id: `page_guard_${pageId}`,
      label: 'Guardiões da Página!',
      enemies: [
        new EcoTintaEnemy(scene, spawnPoint.x - 26, spawnPoint.y + 12, { maxHp: 52, damage: 14, tint: PALETTE.NEON_VIOLET }),
        new EcoTintaEnemy(scene, spawnPoint.x + 26, spawnPoint.y + 12, { maxHp: 52, damage: 14, tint: PALETTE.NEON_VIOLET }),
      ],
      onVictory: async () => {
        pages.push(pageId);
        f.paginasArranhadas = pages;
        AudioSystem.playPage(scene);
        if (pages.length >= 3) {
          scene.player.equipment.lancaPerfurante = true;
          scene.player.potions += 1;
          scene.saveState.equipment.lancaPerfurante = true;
          scene.saveState.potions = scene.player.potions;
          await DialogSystem.show(scene, [
            {
              speaker: 'Marcelo Lima',
              portrait: PORTRAITS.LIMA,
              color: PALETTE.CYAN,
              text: 'Um pequeno dragão de origami piscou em azul na última página! "Calma aí, amigão... logo você entra em cena."',
            },
          ]);
          UIBuilder.showToast(scene, 'Lança Perfurante [X] +1 Poção!', PALETTE.BRIGHT_GOLD, 48);
        } else {
          UIBuilder.showToast(scene, `Página Arranhada (${pages.length}/3)!`, PALETTE.CYAN, 48);
        }
        SaveSystem.save({ equipment: scene.saveState.equipment, potions: scene.player.potions, flags: f });
        AudioSystem.playMusic(scene, 'corrupted');
        scene.rebuildMapEntitiesOnly();
      },
    });
  },

  async runMemoryOrbChallenge(scene, orbId, spawnPoint) {
    const f = scene.saveState.flags;
    const orbs = f.orbesMemoria || [];
    if (orbs.includes(orbId)) return;

    AudioSystem.playMusic(scene, 'battle');
    scene.startEncounter({
      id: `orb_${orbId}`,
      label: 'Estabilizar Memória (50s)',
      timerSeconds: 50,
      enemies: [
        new EcoTintaEnemy(scene, spawnPoint.x - 24, spawnPoint.y, { maxHp: 40 }),
        new RascunhoInstavelEnemy(scene, spawnPoint.x + 24, spawnPoint.y, { maxHp: 35 }),
      ],
      onVictory: async () => {
        orbs.push(orbId);
        f.orbesMemoria = orbs;
        await DialogSystem.show(scene, FLASHBACKS_ORBES[orbId] || []);
        if (orbs.length >= 3) {
          scene.player.maxInk += 25;
          scene.player.ink = scene.player.maxInk;
          scene.saveState.maxInk = scene.player.maxInk;
          UIBuilder.showToast(scene, '3 Memórias! Barra de Tinta +25%!', PALETTE.BRIGHT_GOLD, 48);
        } else {
          UIBuilder.showToast(scene, `Memória estabilizada (${orbs.length}/3)!`, PALETTE.NEON_VIOLET, 48);
        }
        SaveSystem.save({ maxInk: scene.player.maxInk, flags: f });
        AudioSystem.playMusic(scene, 'corrupted');
        scene.rebuildMapEntitiesOnly();
      },
    });
  },

  async runLoreRiftEncounter(scene, riftId, spawnPoint) {
    const f = scene.saveState.flags;
    const closed = f.loreRiftsClosed || [];
    if (closed.includes(riftId)) return;

    const loreMap = {
      lore_teatro: [
        { speaker: 'Eco do Teatro (1998)', portrait: PORTRAITS.ARQUITETO, color: PALETTE.NEON_VIOLET, text: '"Quando ergueram este palco, o subsolo vibrou. O Sesc não é apenas um prédio — é uma âncora entre sete mundos."' },
        { speaker: 'Marcelo Lima', portrait: PORTRAITS.LIMA, color: PALETTE.CYAN, text: 'Então o Vitor não tava viajando... essa porra de nó dimensional sempre esteve debaixo dos nossos pés!' },
      ],
      lore_piscina: [
        { speaker: 'Reflexo na Água', portrait: PORTRAITS.VITOR, color: PALETTE.BRIGHT_PURPLE, text: '*Por um segundo, a água da piscina reflete arranha-céus negros sob um céu vermelho-sangue...*' },
        { speaker: 'Marcelo Lima', portrait: PORTRAITS.LIMA, color: PALETTE.CYAN, text: 'Que lugar bizarro era aquele no reflexo?! Parecia uma cidade em guerra...' },
      ],
      lore_horta: [
        { speaker: 'Eco das Raízes', portrait: PORTRAITS.ALVES, color: PALETTE.BRIGHT_GOLD, text: '"A energia do Arquiteto não cria nada — ela consome o que já existe para manter outro universo vivo."' },
        { speaker: 'Marcelo Lima', portrait: PORTRAITS.LIMA, color: PALETTE.CYAN, text: 'Se ele acha que vai sugar o nosso mundo feito bateria, vai tomar muito golpe de espada antes.' },
      ],
      lore_terraco: [
        { speaker: 'Visão do Horizonte', portrait: PORTRAITS.ARQUITETO, color: PALETTE.BRIGHT_RED, text: '*No alto das nuvens roxas, a silhueta de um tirano com o mesmo rosto de Marcelo Vitor observa o Sesc...*' },
        { speaker: 'Marcelo Lima', portrait: PORTRAITS.LIMA, color: PALETTE.CYAN, text: 'Espera... aquele cara lá em cima... parecia o Vitor?! Não, devo tá vendo coisa...' },
      ],
      lore_atelie: [
        { speaker: 'Eco do Primeiro Traço', portrait: PORTRAITS.LIMA, color: PALETTE.CYAN, text: '*Seu caderno brilha forte! A energia da fenda ressoa com a imaginação de quem cria mundos no papel.*' },
        { speaker: 'Marcelo Lima', portrait: PORTRAITS.LIMA, color: PALETTE.CYAN, text: 'Agora faz sentido! O meu traço não é magia aleatória — é criação pura contra quem só sabe apagar!' },
      ],
      lore_bloco_c: [
        { speaker: 'Eco do Arquivo Secreto', portrait: PORTRAITS.ANDREY, color: PALETTE.SKY_HORIZON, text: '"Relatório 04: Quando duas realidades colidem, apenas uma sobrevive — a menos que os escolhidos quebrem o ciclo."' },
        { speaker: 'Marcelo Lima', portrait: PORTRAITS.LIMA, color: PALETTE.CYAN, text: 'A Guerra das Variantes... seja lá o que vier depois daqui, a gente vai encarar juntos!' },
      ],
    };

    AudioSystem.playMusic(scene, 'battle');
    scene.startEncounter({
      id: `rift_${riftId}`,
      label: 'Fechar Fenda de Lore!',
      enemies: [
        new EcoTintaEnemy(scene, spawnPoint.x - 28, spawnPoint.y + 10, { maxHp: 46, tint: PALETTE.NEON_VIOLET }),
        new RascunhoInstavelEnemy(scene, spawnPoint.x + 28, spawnPoint.y + 10, { maxHp: 40 }),
        new SentinelaEstaticaEnemy(scene, spawnPoint.x, spawnPoint.y - 26, { maxHp: 44 }),
      ],
      onVictory: async () => {
        closed.push(riftId);
        f.loreRiftsClosed = closed;
        scene.saveState.coins = (scene.saveState.coins ?? 25) + 25;
        await DialogSystem.show(scene, loreMap[riftId] || []);
        if (closed.length >= 6) {
          scene.player.maxHp += 20;
          scene.player.hp = scene.player.maxHp;
          scene.player.maxInk += 25;
          scene.player.ink = scene.player.maxInk;
          scene.saveState.maxHp = scene.player.maxHp;
          scene.saveState.maxInk = scene.player.maxInk;
          UIBuilder.showToast(scene, '6/6 Fendas! Coração do Sesc (+20HP +25TN)!', PALETTE.BRIGHT_GOLD, 48);
        } else {
          UIBuilder.showToast(scene, `Fenda fechada (${closed.length}/6)! +25 Moedas!`, PALETTE.CYAN, 48);
        }
        SaveSystem.persist(scene.saveState);
        AudioSystem.playMusic(scene, 'corrupted');
        scene.rebuildMapEntitiesOnly();
      },
    });
  },

  runPerfectPaperShieldMinigame(scene) {
    return new Promise((resolve) => {
      if (scene.saveState.flags.escudoPerfeitoDone) {
        DialogSystem.show(scene, [
          {
            speaker: 'Felipe',
            portrait: PORTRAITS.FELIPE,
            color: PALETTE.SKY_HORIZON,
            text: 'Reflexos afiados, Lima! Seu Contra-Ataque de Tinta tá pronto pro Fragmento!',
          },
        ]).then(resolve);
        return;
      }

      DialogSystem.show(scene, [
        {
          speaker: 'Felipe',
          portrait: PORTRAITS.FELIPE,
          color: PALETTE.SKY_HORIZON,
          text: 'Bora treinar esses reflexos, Lima! Aperta [V / RB] pra montar o Escudo de Papel na hora certa! Acerta pelo menos 4 de 5 bolas!',
        },
      ]).then(() => {
        scene.inMinigame = true;
        scene.player.combatUnlocked = true;
        let round = 0;
        let parries = 0;
        const total = 5;

        const banner = UIBuilder.createText(scene, centerX(), 34, 'TREINO PARRY: 0/5 [V / RB]', {
          color: PALETTE.BRIGHT_GOLD,
          originX: 0.5,
          depth: 10500,
        });

        const felipe = scene.add.sprite(336, 140, 'npc_felipe', 8).setFlipX(true).setDepth(140);
        scene.player.sprite.setPosition(110, 140);
        scene.player.sprite.body.setVelocity(0, 0);
        scene.player.setDirection('right');
        scene.player.playAction('idle', true);

        // Loop dedicado do minigame para que o Escudo [V / RB] apareça e funcione corretamente!
        const onMinigameUpdate = (time) => {
          if (!scene.sys.isActive() || !scene.inMinigame) return;

          if (Phaser.Input.Keyboard.JustDown(scene.keys.v) || GamepadSystem.justPressed('shield')) {
            scene.player.shieldCooldownUntil = 0; // Sem travar cooldown no treino
            scene.player.performPaperShield([], [], null);
            // Janela de parry justa para o treino (380ms)
            scene.player.parryPerfectUntil = time + 380;
            scene.player.shieldActiveUntil = time + 520;
          }

          if (scene.player.isShieldActive(time)) {
            scene.player.shieldVisual
              .setVisible(true)
              .setTint(scene.player.isParryWindow(time) ? PALETTE.BRIGHT_GOLD : PALETTE.CYAN)
              .setPosition(scene.player.sprite.x + 8, scene.player.sprite.y - 6)
              .setDepth(scene.player.sprite.y + 4);
          } else {
            scene.player.shieldVisual.setVisible(false);
          }
        };

        scene.events.on('update', onMinigameUpdate);

        const cleanupMinigame = () => {
          scene.events.off('update', onMinigameUpdate);
          scene.player.shieldVisual.setVisible(false);
          banner.destroy();
          felipe.destroy();
          scene.inMinigame = false;
        };

        const launchNext = () => {
          if (!scene.sys.isActive()) return;
          round += 1;
          if (round > total) {
            cleanupMinigame();
            if (parries >= 4) {
              scene.saveState.flags.escudoPerfeitoDone = true;
              scene.player.equipment.contraAtaqueTinta = true;
              scene.player.isotonicos += 1;
              scene.saveState.equipment.contraAtaqueTinta = true;
              scene.saveState.isotonicos = scene.player.isotonicos;
              SaveSystem.save({
                equipment: scene.saveState.equipment,
                isotonicos: scene.player.isotonicos,
                flags: scene.saveState.flags,
              });
              UIBuilder.showToast(scene, 'Contra-Ataque de Tinta + Isotônico!', PALETTE.LIME, 48);
            } else {
              UIBuilder.showToast(scene, `Parries: ${parries}/5 (precisa 4). Tente de novo!`, PALETTE.ORANGE, 48);
            }
            resolve();
            return;
          }

          const ball = scene.add.sprite(318, 134, 'props_objects', 12).setTint(PALETTE.CYAN).setDepth(145);
          const duration = Math.max(620, 1050 - round * 75);
          AudioSystem.playHeavy(scene);
          let resolvedBall = false;

          scene.tweens.add({
            targets: ball,
            x: 108,
            duration,
            onUpdate: () => {
              if (resolvedBall) return;
              if (Math.abs(ball.x - scene.player.sprite.x) <= 28 && scene.player.isParryWindow()) {
                resolvedBall = true;
                parries += 1;
                AudioSystem.playParry(scene);
                banner.setText(`TREINO PARRY: ${parries}/5 [V / RB]`);
                scene.player.showFloatingTag('PARRY PERFEITO!', PALETTE.BRIGHT_GOLD);
                ball.destroy();
                scene.time.delayedCall(500, launchNext);
              }
            },
            onComplete: () => {
              if (!resolvedBall) {
                ball.destroy();
                AudioSystem.playHit(scene);
                scene.player.showFloatingTag('ERROU TIMING!', PALETTE.BRIGHT_RED);
                scene.time.delayedCall(550, launchNext);
              }
            },
          });
        };

        scene.time.delayedCall(450, launchNext);
      });
    });
  },

  // ===========================================================================
  // ATO IV: BATALHA FINAL NO PÁTIO CENTRAL (CHEFE EM 3 FASES)
  // ===========================================================================
  async startFinalBossBattle(scene) {
    // Marcelo Vitor observando lá de cima da escadaria
    const watcherVitor = scene.add
      .sprite(272, 114, 'npc_marcelo_vitor', 0)
      .setOrigin(0.5, 0.85)
      .setDepth(114);
    scene.mapGroup.add(watcherVitor);

    await DialogSystem.show(scene, CAP1_ATO4_CHEFE.intro);

    AudioSystem.playMusic(scene, 'boss');
    const boss = new FragmentoBoss(scene, 272, 178, 'final');
    const allies = [
      new AlliedFighter(scene, 200, 232, 'vitor'),
      new AlliedFighter(scene, 344, 232, 'marcos'),
    ];

    scene.startEncounter({
      id: 'final_boss_fragmento',
      label: 'Chefe: O Fragmento (Fase 1)',
      enemies: [boss],
      allies,
      onVictory: async () => {
        watcherVitor?.destroy();
        await this.finishChapter1Final(scene);
      },
    });
  },

  async triggerBossPhase2(scene, boss) {
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = true;
    boss.state = 'hidden_in_triad';
    boss.sprite.setVisible(false);
    boss.hpBarGfx.setVisible(false);
    boss.weakLabel?.setVisible(false);
    if (boss.sprite.body) boss.sprite.body.enable = false;

    AudioSystem.playExplosion(scene);
    scene.cameras.main.flash(240, 155, 77, 204);
    await DialogSystem.show(scene, CAP1_ATO4_CHEFE.phase2);

    // Libera os aliados da fase 1 para dar foco ao trio
    scene.allies.forEach((a) => a.destroy());
    scene.allies = [];

    const shieldBearer = new EcoTintaEnemy(scene, 272, 198, {
      maxHp: 64,
      damage: 11,
      guarded: true,
      tint: PALETTE.CYAN,
      weaknessHint: 'Escudeira: Quebre [X]',
    });
    const isProtected = () => shieldBearer.alive && shieldBearer.guarded;

    const swordsman = new EcoTintaEnemy(scene, 212, 174, {
      maxHp: 56,
      damage: 14,
      speed: 82,
      tint: PALETTE.BRIGHT_RED,
      protectedBy: isProtected,
      weaknessHint: 'Espadachim',
    });
    const archer = new SentinelaEstaticaEnemy(scene, 332, 174, {
      maxHp: 52,
      damage: 13,
      tint: PALETTE.SKY_HORIZON,
      protectedBy: isProtected,
      weaknessHint: 'Arqueira [V]',
    });

    const triad = [shieldBearer, swordsman, archer];
    triad.forEach((t) => {
      scene.physics.add.collider(t.sprite, scene.wallBodies);
      scene.enemies.push(t);
    });

    if (scene.activeEncounter) {
      scene.activeEncounter.label = 'Fase 2: A Tríade Corrompida';
      scene.activeEncounter.triadRefs = triad;
      scene.activeEncounter.bossRef = boss;
      scene.activeEncounter.pendingTransition = false;
    }
    scene.refreshHud();
  },

  async triggerBossPhase3(scene, boss) {
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = true;
    boss.phase = 3;
    boss.state = 'chase';
    boss.sprite.setVisible(true).setPosition(272, 176).setScale(1.48);
    if (boss.sprite.body) boss.sprite.body.enable = true;
    boss.hp = Math.round(boss.maxHp * 0.30);

    AudioSystem.playExplosion(scene);
    scene.cameras.main.shake(320, 0.014);
    await DialogSystem.show(scene, CAP1_ATO4_CHEFE.phase3);
    if (scene.activeEncounter) {
      scene.activeEncounter.label = 'Fase 3: Devorador de Futuros';
      scene.activeEncounter.pendingTransition = false;
    }
    scene.refreshHud();
  },

  async finishChapter1Final(scene) {
    scene.saveState.flags.chapter1Complete = true;
    scene.saveState.chapter = 2;
    scene.saveState.chapterName = 'Cap. 1 Concluído — O Fragmento';
    SaveSystem.save({
      chapter: 2,
      chapterName: 'Cap. 1 Concluído — O Fragmento',
      hp: scene.player.hp,
      ink: scene.player.ink,
      maxInk: scene.player.maxInk,
      potions: scene.player.potions,
      isotonicos: scene.player.isotonicos,
      equipment: scene.saveState.equipment,
      flags: scene.saveState.flags,
    });
    SaveSystem.unlockFreeRoam(1);

    await CutsceneSystem.playChapter1EndingCutscene(scene, scene.player);
    await CutsceneSystem.playChapter1ToChapter2Transition(scene);
    SaveSystem.startChapter2FromCurrent();
    scene.scene.start('Cap2GrimorioScene', { fromChapter1: true });
  },
};
