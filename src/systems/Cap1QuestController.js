/**
 * Cap1QuestController: Orquestrador completo das 23 Cenas do EPISÓDIO 1 (PDF v2.4):
 * - Abertura (Cenas 01–02)
 * - Cap. 1 Hub Não-Linear (Cenas 03–08: hub_quests_done 0 -> 5 sem duplicação) + Cena 09 (Escadaria & Boleto)
 * - Cap. 2 O Fim do Semestre (Cena 10 Céu se Parte -> Cena 11 O Fragmento [STATE_MV_AMMO: 1 -> 0] -> Cena 12 Lipe não jogável)
 * - Cap. 3 A Primeira Incursão (Cena 13 Subsolo -> Cena 14 Armário [STATE_MV_AMMO: 0 -> 3] -> Cena 15 Corredor Vigia/Acerola
 *   -> Cena 16 & 17 Medeiros & Soldados [STATE_MV_AMMO: 3 -> 2] + QTE Lima)
 * - Clímax & Pós-Créditos (Cena 18 Fuga [sesc_integrity_bar: 100 -> 65 -> 30 -> 0] -> Cena 19 Praça do Caos -> Cenas 20–23)
 */

import { PALETTE } from '../data/palette.js';
import {
  CENA04_MV_INTRO,
  CENA04_MV_POS_RESGATE,
  CENA05_QUADRA_INTRO,
  CENA05_QUADRA_POS_QTE,
  CENA06_BIBLIOTECA_INTRO,
  CENA06_BIBLIOTECA_VITORIA,
  CENA07_CAPELA_ALVES,
  CENA08_PATIO_MARYA,
  CENA11_FRAGMENTO_FASE2_TRANSE,
  CENA11_FRAGMENTO_FASE3_SINERGIA,
  CENA11_POS_MORTE,
  CENA17_SINERGIA1_ACEROLA_JASON,
  CENA17_SINERGIA2_MARYA_MV,
  CENA17_SINERGIA3_ANDREY_ALVES,
  CENA17_MEDEIROS_DERROTA,
} from '../data/scriptCap1.js';
import { EP1_PORTRAITS } from './Ep1SpriteGenerator.js';
import { TriggerVigiaTutorial } from './VigiaSystem.js';
import { AudioSystem } from './AudioSystem.js';
import { resolveSescMapTrack } from './SescEpisode1AudioHooks.js';
import { DialogSystem } from './DialogSystem.js';
import { CutsceneSystem } from './CutsceneSystem.js';
import {
  CatRescueMinigame,
  PenaltyQteMinigame,
  ClariceDebateMinigame,
  CrownSlashQte,
  EscapeSescMinigame,
} from './Ep1Minigames.js';
import { SaveSystem } from './SaveSystem.js';
import { UIBuilder } from './UIBuilder.js';
import {
  FragmentoBoss,
  MedeirosBoss,
  SentinelaEstaticaEnemy,
  SoldadoVazioEnemy,
  AlliedFighter,
} from '../entities/Cap1Enemies.js';

export const Cap1QuestController = {
  // ===========================================================================
  // INTERAÇÃO COM NPCS DE HISTÓRIA (HUB CAP. 1 + GATILHOS DAS 23 CENAS)
  // ===========================================================================
  async handleStoryNpcInteract(scene, npcId) {
    scene.saveState = SaveSystem.getActiveState() || scene.saveState;
    const flags = scene.saveState.flags;

    // CENA 04 — FIGUEIRA (PÁTIO NORTE): MV & RESGATE DO GATO SIAMÊS
    if (npcId === 'mv_norte') {
      if (!flags.questMvCatDone) {
        await DialogSystem.show(scene, CENA04_MV_INTRO);
        AudioSystem.playMusic(scene, 'minigame');
        await CatRescueMinigame.run(scene);
        AudioSystem.playMusic(scene, resolveSescMapTrack(scene.currentMap?.id, flags));
        await DialogSystem.show(scene, CENA04_MV_POS_RESGATE);

        flags.questMvCatDone = true;
        flags.talkedMv = true;
        SaveSystem.setMvAmmo(1); // Garante STATE_MV_AMMO = 1 ao fim da Cena 04!
        const total = SaveSystem.markHubQuestDone('mv_cat');
        scene.saveState = SaveSystem.getActiveState();
        UIBuilder.showToast(scene, `Nó ${total}/5 concluído! Mv pronto (1 munição no canhão)`, PALETTE.NEON_VIOLET, 48);
        await TriggerVigiaTutorial(scene, 'dica_mv');
        this.notifyIfHubComplete(scene, total);
      } else {
        await DialogSystem.show(scene, [
          {
            speaker: 'Mv',
            portraitSheet: 'portraits_ep1',
            portrait: EP1_PORTRAITS.MV,
            color: PALETTE.NEON_VIOLET,
            text: 'O siamês tá dormindo aqui no moletom. Quando juntar todo mundo na Praça Central, eu chego lá.',
          },
        ]);
      }
      return;
    }

    // CENA 05 — CAMPO SOCIETY (QUADRA): ACEROLA & JASON KRUEGER (PÊNALTIS QTE)
    if (npcId === 'quadra_amigos') {
      if (!flags.questQuadraPenaltyDone) {
        await DialogSystem.show(scene, CENA05_QUADRA_INTRO);
        AudioSystem.playMusic(scene, 'minigame');
        await PenaltyQteMinigame.run(scene);
        AudioSystem.playMusic(scene, resolveSescMapTrack(scene.currentMap?.id, flags));
        await DialogSystem.show(scene, CENA05_QUADRA_POS_QTE);

        flags.questQuadraPenaltyDone = true;
        flags.talkedQuadra = true;
        flags.playedSoccerMinigame = true;
        const total = SaveSystem.markHubQuestDone('quadra_penalties');
        scene.saveState = SaveSystem.getActiveState();
        UIBuilder.showToast(scene, `Nó ${total}/5 concluído! Acerola & Jason (Campo Society)`, PALETTE.BRIGHT_GREEN, 48);
        this.notifyIfHubComplete(scene, total);
      } else {
        await DialogSystem.show(scene, [
          {
            speaker: 'Jason Krueger',
            portraitSheet: 'portraits_ep1',
            portrait: EP1_PORTRAITS.JASON,
            color: PALETTE.BRIGHT_GREEN,
            text: 'Já estanquei o nariz com o gelo do Acerola. Te encontro na Praça Central!',
          },
        ]);
      }
      return;
    }

    // CENA 06 — BIBLIOTECA: ANDREY & DONA CLARICE (DEBATE JURÍDICO)
    if (npcId === 'andrey_biblioteca') {
      if (!flags.questClariceDone) {
        await DialogSystem.show(scene, CENA06_BIBLIOTECA_INTRO);
        AudioSystem.playMusic(scene, 'minigame');
        await ClariceDebateMinigame.run(scene);
        AudioSystem.playMusic(scene, resolveSescMapTrack(scene.currentMap?.id, flags));
        await DialogSystem.show(scene, CENA06_BIBLIOTECA_VITORIA);

        flags.questClariceDone = true;
        flags.talkedAndrey = true;
        scene.saveState.equipment.dadoSorte = true;
        scene.player.equipment.dadoSorte = true;
        const total = SaveSystem.markHubQuestDone('biblioteca_clarice');
        scene.saveState = SaveSystem.getActiveState();
        UIBuilder.showToast(scene, `Nó ${total}/5 concluído! Carimbo PRORROGADO (+5% Crítico)`, PALETTE.SKY_HORIZON, 48);
        this.notifyIfHubComplete(scene, total);
      } else {
        await DialogSystem.show(scene, [
          {
            speaker: 'Andrey',
            portraitSheet: 'portraits_ep1',
            portrait: EP1_PORTRAITS.ANDREY,
            color: PALETTE.SKY_HORIZON,
            text: 'Os onze volumes estão juridicamente blindados. Bora encontrar o resto na Praça Central!',
          },
        ]);
      }
      return;
    }

    // CENA 07 — CAPELA: SEMINARISTA ALVES
    if (npcId === 'alves_capela') {
      if (!flags.questAlvesDone) {
        await DialogSystem.show(scene, CENA07_CAPELA_ALVES);
        flags.questAlvesDone = true;
        flags.talkedAlves = true;
        const total = SaveSystem.markHubQuestDone('capela_alves');
        scene.saveState = SaveSystem.getActiveState();
        UIBuilder.showToast(scene, `Nó ${total}/5 concluído! Seminarista Alves (Capela)`, PALETTE.BRIGHT_GOLD, 48);
        this.notifyIfHubComplete(scene, total);
      } else {
        await DialogSystem.show(scene, [
          {
            speaker: 'Seminarista Alves',
            portraitSheet: 'portraits_ep1',
            portrait: EP1_PORTRAITS.ALVES,
            color: PALETTE.BRIGHT_GOLD,
            text: 'Vade retro, quá-quá! Te vejo lá na Praça Central, irmão.',
          },
        ]);
      }
      return;
    }

    // CENA 08 — BANCO CURVO (PRAÇA CENTRAL): MARYA
    if (npcId === 'marya_banco') {
      if (!flags.questMaryaDone) {
        await DialogSystem.show(scene, CENA08_PATIO_MARYA);
        flags.questMaryaDone = true;
        const total = SaveSystem.markHubQuestDone('patio_marya');
        scene.saveState = SaveSystem.getActiveState();
        UIBuilder.showToast(scene, `Nó ${total}/5 concluído! Marya (Banco Curvo)`, 0x66f0ff, 48);
        this.notifyIfHubComplete(scene, total);
      } else {
        await DialogSystem.show(scene, [
          {
            speaker: 'Marya',
            portraitSheet: 'portraits_ep1',
            portrait: EP1_PORTRAITS.MARYA,
            color: 0x66f0ff,
            text: 'Se rasgar aquele desenho do nariz de tucano, eu te jogo na BR-364. Vamos pra Praça Central.',
          },
        ]);
      }
      return;
    }

    // PRAÇA CENTRAL — BLOQUEADA ATÉ hub_quests_done === 5 -> DISPARA CENAS 09, 10 E 11!
    if (npcId === 'grande_escadaria') {
      const done = SaveSystem.getHubQuestsDone();
      if (done < 5) {
        const missing = this.getMissingHubQuests(flags);
        AudioSystem.playCancel(scene);
        UIBuilder.showToast(
          scene,
          `Praça Central interditada (${done}/5)! Falta: ${missing.slice(0, 2).join(', ')}`,
          PALETTE.ORANGE,
          48
        );
        return;
      }

      const choice = await DialogSystem.askChoice(
        scene,
        {
          speaker: 'Praça Central',
          portraitSheet: 'portraits_ep1',
          portrait: EP1_PORTRAITS.LIMA,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Todos os 5 nós concluídos! Reunir a turma na Praça Central agora?',
        },
        [
          { id: 'go', label: 'Reunir na Praça Central' },
          { id: 'wait', label: 'Explorar Mais um Pouco' },
        ]
      );
      if (choice === 'go') {
        await this.runEscadariaAndChapter2Sequence(scene);
      }
      return;
    }

    // GATILHO DE RETOMADA DO FRAGMENTO / MEDEIROS (CASO CARREGUE SAVE NO MEIO)
    if (npcId === 'final_boss_trigger') {
      if (!flags.fragmentoDefeated) {
        await this.startFragmentoBattle(scene);
      } else if (flags.corredorVigiaSeen && !flags.medeirosDefeated) {
        await this.startMedeirosSequence(scene);
      }
    }
  },

  getMissingHubQuests(flags) {
    const list = [];
    if (!flags.questMvCatDone) list.push('Mv (Pátio Norte)');
    if (!flags.questQuadraPenaltyDone) list.push('Acerola/Jason (Quadra)');
    if (!flags.questClariceDone) list.push('Andrey (Biblioteca)');
    if (!flags.questAlvesDone) list.push('Alves (Capela)');
    if (!flags.questMaryaDone) list.push('Marya (Banco no Pátio)');
    return list;
  },

  notifyIfHubComplete(scene, total) {
    if (total >= 5) {
      AudioSystem.playSave(scene);
      UIBuilder.showToast(scene, '5/5 Nós completos! A Praça Central está livre para reunir a turma!', PALETTE.BRIGHT_GOLD, 48);
    }
  },

  unlockAllSevenHeroes(scene) {
    // Desbloqueia os 7 estudantes jogáveis (1..7). Lipe, o Mago, NUNCA é jogável neste episódio!
    for (let num = 1; num <= 7; num += 1) {
      SaveSystem.unlockEp1Character(num);
      scene.player.unlockCharacter(num);
    }
    const f = scene.saveState.flags;
    f.acerolaUnlocked = true;
    f.jasonUnlocked = true;
    f.maryaUnlocked = true;
    f.alvesUnlocked = true;
    f.andreyUnlocked = true;
    f.mvUnlocked = true;
    if (scene.saveState.newGamePlus && SaveSystem.isVigiaUnlocked()) {
      SaveSystem.unlockEp1Character(8);
      scene.player.unlockCharacter(8);
    }
    scene.player.combatUnlocked = true;
  },

  // ===========================================================================
  // CENAS 09 -> 10 -> 11 (ESCADARIA -> O CÉU SE PARTE -> CHEFE O FRAGMENTO)
  // ===========================================================================
  async runEscadariaAndChapter2Sequence(scene) {
    if (CutsceneSystem.isPlaying || scene.inBattle) return;
    const f = scene.saveState.flags;

    // Cena 09 — Grande Escadaria & Boleto
    await CutsceneSystem.playEscadariaReuniaoCutscene(scene, scene.player);
    f.escadariaReunidaDone = true;

    // Cena 10 — O Céu se Parte & Queda do Fragmento
    await CutsceneSystem.playSkySplitsAndChapter1Start(scene, scene.player);
    f.skySplitDone = true;
    f.prologueCompleted = true;
    f.cena6SkirmishDone = true;
    scene.saveState.chapter = 2;
    scene.saveState.chapterName = 'Cap. 2 — O Fim do Semestre';

    this.unlockAllSevenHeroes(scene);
    scene.saveState = SaveSystem.save({
      chapter: 2,
      chapterName: scene.saveState.chapterName,
      party: scene.player.party,
      flags: f,
    });

    // Transforma imediatamente o Pátio Central para a versão invadida/destruída!
    scene.loadMap('sesc_patio_central', scene.player.sprite.x, scene.player.sprite.y, 'up');
    scene.stampArenaDamage?.(272, 184, 'slam');

    // Cena 11 — Batalha contra O Fragmento (3 Fases)
    await this.startFragmentoBattle(scene);
  },

  // ===========================================================================
  // CENA 11 — CHEFE: O FRAGMENTO (3 FASES — STATE_MV_AMMO: 1 -> 0)
  // ===========================================================================
  async startFragmentoBattle(scene) {
    this.unlockAllSevenHeroes(scene);
    await TriggerVigiaTutorial(scene, 'tutorial_combate');
    AudioSystem.playMusic(scene, 'boss');

    const boss = new FragmentoBoss(scene, 272, 176, 'final');
    const allies = [
      new AlliedFighter(scene, 196, 230, 'jason'),
      new AlliedFighter(scene, 348, 230, 'alves'),
      new AlliedFighter(scene, 272, 260, 'marya'),
    ];

    scene.startEncounter({
      id: 'cena11_fragmento',
      label: 'Cena 11: O Fragmento — Fase 1 (100%-70%)',
      enemies: [boss],
      allies,
      onVictory: async () => {
        await this.afterFragmentoDefeated(scene);
      },
    });
  },

  // FASE 2 (70%-30%): Voz da mãe de Marya -> Transe -> Provocação obrigatória de Jason!
  async triggerBossPhase2(scene, boss) {
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = true;
    boss.sprite?.body?.setVelocity?.(0, 0);
    AudioSystem.playMirrorBreak(scene);
    scene.cameras.main.flash(220, 200, 90, 255);

    await DialogSystem.show(scene, CENA11_FRAGMENTO_FASE2_TRANSE.slice(0, 2));
    await TriggerVigiaTutorial(scene, 'fragmento_fase2_taunt');

    // Executa Provocação de Jason (quebra o transe de Marya e atordoa brevemente o Fragmento)
    await DialogSystem.show(scene, CENA11_FRAGMENTO_FASE2_TRANSE.slice(2));
    AudioSystem.playHeavy(scene);
    scene.cameras.main.shake(220, 0.012);
    scene.stampArenaDamage?.(boss.sprite?.x ?? 272, boss.sprite?.y ?? 184, 'crater');
    boss.applyStun(scene.time.now, 1600);
    // Invoca 2 Sentinelas da Estática na Fase 2 para aumentar a pressão!
    const add1 = new SentinelaEstaticaEnemy(scene, 188, 178);
    const add2 = new SentinelaEstaticaEnemy(scene, 356, 178);
    [add1, add2].forEach((e) => {
      scene.worldPhysics?.registerEntity?.(e.sprite, 0);
      scene.enemies.push(e);
    });
    UIBuilder.showToast(scene, 'Fase 2! Jason quebrou o transe, mas o Fragmento invocou Sentinelas!', PALETTE.ORANGE, 48);

    if (scene.activeEncounter) {
      scene.activeEncounter.label = 'Cena 11: O Fragmento — Fase 2 (70%-30%)';
      scene.activeEncounter.pendingTransition = false;
    }
    scene.refreshHud();
  },

  // FASE 3 (30%-0%): Vórtice gravitacional + chuva de meteoros até 12% HP -> Sinergia [R]!
  async triggerBossPhase3(scene, boss) {
    if (scene.activeEncounter) scene.activeEncounter.pendingTransition = true;
    boss.sprite?.body?.setVelocity?.(0, 0);
    boss.sprite.setScale(1.45);
    AudioSystem.playExplosion(scene);
    scene.cameras.main.shake(300, 0.014);
    scene.stampArenaDamage?.(boss.sprite?.x ?? 272, boss.sprite?.y ?? 184, 'slam');
    scene.stampArenaDamage?.(196, 214, 'rift');
    scene.stampArenaDamage?.(348, 214, 'rift');

    await TriggerVigiaTutorial(scene, 'fragmento_fase3_sinergia');
    UIBuilder.showToast(scene, 'FASE 3! Resista ao vórtice e meteoros até enfraquecer o núcleo (12% HP)!', PALETTE.BRIGHT_RED, 52);

    if (scene.activeEncounter) {
      scene.activeEncounter.label = 'Cena 11: Fase 3 — Enfraqueça até 12% HP!';
      scene.activeEncounter.pendingTransition = false;
    }
    scene.refreshHud();
  },

  onBossReadyForUltimate(scene) {
    scene.player.ultimate = 100;
    scene.refreshHud();
    TriggerVigiaTutorial(scene, 'comando_final_ult');
  },

  async onBossUltimateSpeech(scene) {
    if (scene.activeEncounter?.id === 'cena11_fragmento') {
      const enc = scene.activeEncounter;
      enc.pendingTransition = true;
      await DialogSystem.show(scene, CENA11_FRAGMENTO_FASE3_SINERGIA);
      // Mv dispara a única carga do Canhão de Sucata à queima-roupa -> STATE_MV_AMMO cai de 1 para 0!
      SaveSystem.setMvAmmo(0);
      scene.saveState = SaveSystem.getActiveState();
      AudioSystem.playExplosion(scene);
      scene.cameras.main.flash(280, 255, 225, 90);
      scene.cameras.main.shake(380, 0.018);
      UIBuilder.showToast(scene, 'Canhão de Sucata disparado! Munição esgotada (0 cargas)', PALETTE.NEON_VIOLET, 48);
      const boss = scene.enemies.find((e) => e.alive && e.isFinalBoss);
      if (boss) boss.die(true);
      enc.pendingTransition = false;
    }
  },

  async afterFragmentoDefeated(scene) {
    scene.saveState = SaveSystem.getActiveState() || scene.saveState;
    const f = scene.saveState.flags;
    f.fragmentoDefeated = true;
    // Garante STATE_MV_AMMO = 0 mesmo se o chefe caiu por golpe direto
    SaveSystem.setMvAmmo(0);
    await DialogSystem.show(scene, CENA11_POS_MORTE);

    // CENA 12 — LIPE, O MAGO (35 ANOS, NÃO JOGÁVEL)
    await CutsceneSystem.playLipeEntranceCutscene(scene, scene.player);
    f.lipeIntroDone = true;
    scene.saveState.chapter = 3;
    scene.saveState.chapterName = 'Cap. 3 — A Primeira Incursão';

    scene.saveState = SaveSystem.save({
      chapter: 3,
      chapterName: scene.saveState.chapterName,
      flags: f,
      party: scene.player.party,
    });

    await TriggerVigiaTutorial(scene, 'dica_armario_subsolo');
    AudioSystem.playMusic(scene, 'corrupted');
    UIBuilder.showToast(scene, 'Vá ao Vestiário (pela Quadra) reunir o grupo!', PALETTE.CYAN, 48);
    scene.rebuildMapEntitiesOnly();
    scene.refreshHud();
  },

  // ===========================================================================
  // EVENTOS DE ENTRADA EM MAPAS (CAPÍTULO 3: CENAS 13, 14, 15, 16 & 17)
  // ===========================================================================
  async checkMapEntryEvents(scene, mapId) {
    // Sempre sincroniza com SaveSystem.activeState para evitar referência desatualizada!
    scene.saveState = SaveSystem.getActiveState() || scene.saveState;
    const f = scene.saveState.flags;
    if (!f.lipeIntroDone || f.chapter1Complete || CutsceneSystem.isPlaying || scene.inBattle) return;

    // CENA 13 — SUBSOLO / VESTIÁRIO (Mesa de Ping-Pong + Memória Fotográfica de Mv)
    if (mapId === 'vestiario' && !f.subsoloReuniaoDone) {
      await CutsceneSystem.playSubsoloPingPongCutscene(scene, scene.player);
      f.subsoloReuniaoDone = true;
      scene.saveState = SaveSystem.save({ flags: f });
      UIBuilder.showToast(scene, 'Agora vá ao Depósito/Armário no Bloco A se armar!', PALETTE.BRIGHT_GOLD, 48);
      scene.refreshHud();
      return;
    }

    // CENA 14 — ARMÁRIO / ALMOXARIFADO (5 Upgrades -> STATE_MV_AMMO sobe de 0 para 3!)
    if ((mapId === 'deposito_materiais' || mapId === 'deposito_esportes') && !f.armarioUpgradesDone) {
      if (!f.subsoloReuniaoDone) {
        UIBuilder.showToast(scene, 'Reúna a turma primeiro no Vestiário (pela Quadra)!', PALETTE.ORANGE, 48);
        return;
      }
      await CutsceneSystem.playArmarioUpgradesCutscene(scene, scene.player);
      scene.saveState = SaveSystem.applyArmarioUpgrades(scene.player); // STATE_MV_AMMO = 3 e armarioUpgradesDone = true!
      scene.saveState.flags.armarioUpgradesDone = true;
      SaveSystem.persist(scene.saveState);
      UIBuilder.showToast(scene, 'Todos armados (3 munições p/ Mv)! Saia pelo Corredor do Bloco A!', PALETTE.LIME, 48);
      scene.refreshHud();
      return;
    }

    // CENA 15 — CORREDOR DO BLOCO A (Acerola atravessa O Vigia translúcido sem vê-lo)
    if (mapId === 'corredores_bloco_a' && f.armarioUpgradesDone && !f.corredorVigiaSeen) {
      await CutsceneSystem.playCorredorVigiaCutscene(scene, scene.player);
      f.corredorVigiaSeen = true;
      scene.saveState = SaveSystem.save({ flags: f });
      UIBuilder.showToast(scene, 'Saia para a Praça Central — Medeiros chegou!', PALETTE.BRIGHT_RED, 48);
      scene.refreshHud();
      return;
    }

    // CENAS 16 & 17 — PRAÇA CENTRAL: MEDEIROS & SOLDADOS DO VAZIO
    if (mapId === 'sesc_patio_central' && f.corredorVigiaSeen && !f.medeirosDefeated) {
      await this.startMedeirosSequence(scene);
    }
  },

  // ===========================================================================
  // CENAS 16 & 17 — BATALHA TÁTICA POR DUPLAS (MEDEIROS & SOLDADOS DO VAZIO)
  // ===========================================================================
  async startMedeirosSequence(scene) {
    this.unlockAllSevenHeroes(scene);
    await CutsceneSystem.playMedeirosArrivalCutscene(scene, scene.player);
    await TriggerVigiaTutorial(scene, 'dica_medeiros');

    AudioSystem.playMusic(scene, 'boss');
    const medeiros = new MedeirosBoss(scene, 272, 172);
    const guard1 = new SoldadoVazioEnemy(scene, 212, 192);
    const guard2 = new SoldadoVazioEnemy(scene, 332, 192);
    const allies = [
      new AlliedFighter(scene, 200, 236, 'acerola'),
      new AlliedFighter(scene, 272, 256, 'marya'),
      new AlliedFighter(scene, 344, 236, 'andrey'),
    ];

    scene.startEncounter({
      id: 'cena17_medeiros',
      label: 'Cena 17: Medeiros — Duplas [Seg. 1/3]',
      enemies: [medeiros, guard1, guard2],
      allies,
      onVictory: async () => {
        await this.afterMedeirosDefeated(scene);
      },
    });
  },

  /**
   * Dispara cada uma das 3 Sinergias por Duplas da Cena 17:
   * - Sinergia 1: Acerola + Jason (Impacto Mecânico)
   * - Sinergia 2: Marya + Mv (Chicote Elétrico e Chumbo Grosso -> STATE_MV_AMMO: 3 -> 2!)
   * - Sinergia 3: Andrey + Alves (A Jurisdição da Fé -> estilhaça o bastão de Medeiros!)
   */
  async triggerMedeirosSynergy(scene, boss, synNum) {
    const enc = scene.activeEncounter;
    if (!enc || enc.id !== 'cena17_medeiros') return;
    enc.pendingTransition = true;
    boss.sprite?.body?.setVelocity?.(0, 0);

    if (synNum === 1) {
      await DialogSystem.show(scene, CENA17_SINERGIA1_ACEROLA_JASON);
      AudioSystem.playHeavy(scene);
      scene.cameras.main.flash(220, 245, 166, 35);
      scene.cameras.main.shake(260, 0.012);
      scene.stampArenaDamage?.(boss.sprite?.x ?? 272, (boss.sprite?.y ?? 184) + 12, 'electric');
      boss.applyStun(scene.time.now, 2000);
      UIBuilder.showToast(scene, 'Sinergia 1 [Acerola+Jason]: IMPACTO MECÂNICO!', PALETTE.ORANGE, 48);
      // Reforço da fase 2: 2 Soldados do Vazio
      [new SoldadoVazioEnemy(scene, 198, 184), new SoldadoVazioEnemy(scene, 346, 184)].forEach((s) => {
        scene.physics.add.collider(s.sprite, scene.wallBodies);
        scene.enemies.push(s);
      });
      enc.label = 'Cena 17: Medeiros — Duplas [Seg. 2/3]';
    } else if (synNum === 2) {
      await DialogSystem.show(scene, CENA17_SINERGIA2_MARYA_MV);
      // Mv gasta 1 carga contra Medeiros -> STATE_MV_AMMO cai de 3 para 2!
      SaveSystem.setMvAmmo(2);
      scene.saveState = SaveSystem.getActiveState();
      AudioSystem.playExplosion(scene);
      scene.cameras.main.flash(240, 102, 240, 255);
      scene.cameras.main.shake(300, 0.014);
      scene.stampArenaDamage?.(boss.sprite?.x ?? 272, boss.sprite?.y ?? 184, 'slam');
      boss.applyParalyze(scene.time.now, 2200);
      UIBuilder.showToast(scene, 'Sinergia [Marya+Mv]: CHUMBO GROSSO! (Restam 2 cargas)', PALETTE.NEON_VIOLET, 48);
      [new SoldadoVazioEnemy(scene, 204, 212), new SoldadoVazioEnemy(scene, 340, 212)].forEach((s) => {
        scene.physics.add.collider(s.sprite, scene.wallBodies);
        scene.enemies.push(s);
      });
      enc.label = 'Cena 17: Medeiros — Duplas [Seg. 3/3]';
    } else if (synNum === 3) {
      await DialogSystem.show(scene, CENA17_SINERGIA3_ANDREY_ALVES);
      AudioSystem.playMirrorBreak(scene);
      scene.cameras.main.flash(240, 255, 225, 77);
      scene.cameras.main.shake(300, 0.014);
      scene.stampArenaDamage?.(boss.sprite?.x ?? 272, boss.sprite?.y ?? 184, 'rift');
      boss.applyDefenseDown(scene.time.now, 10000);
      UIBuilder.showToast(scene, 'Sinergia 3 [Andrey+Alves]: BASTÃO DE MEDEIROS QUEBRADO!', PALETTE.BRIGHT_GOLD, 48);
      enc.label = 'Cena 17: Finalize Medeiros (QTE Lima)!';
    }

    enc.pendingTransition = false;
    scene.refreshHud();
  },

  async onMedeirosReadyForQte(scene, boss) {
    const enc = scene.activeEncounter;
    if (!enc || enc.id !== 'cena17_medeiros') return;
    enc.pendingTransition = true;

    // Bullet-time QTE de Lima riscando o X no vão da 7ª ponta!
    await CrownSlashQte.run(scene);

    // Derruba todos os inimigos restantes para disparar a fuga imediata
    scene.enemies.forEach((e) => {
      if (e !== boss && e.alive) e.die(false);
    });
    if (boss.alive) boss.die(true);
    enc.pendingTransition = false;
  },

  async afterMedeirosDefeated(scene) {
    const f = scene.saveState.flags;
    f.medeirosDefeated = true;
    f.bossDefeated = true;
    // Confirma STATE_MV_AMMO = 2 após Medeiros
    SaveSystem.setMvAmmo(2);

    await DialogSystem.show(scene, CENA17_MEDEIROS_DERROTA);

    // Terremoto magnitude 8 após 2 segundos -> CENA 18: FUGA DO SESC (sesc_integrity_bar 100->65->30->0)
    AudioSystem.playExplosion(scene);
    scene.cameras.main.shake(600, 0.022);
    await EscapeSescMinigame.run(scene);
    f.fugaSescDone = true;

    await this.finishEpisode1Complete(scene);
  },

  // ===========================================================================
  // CENA 19 (PRAÇA DO CAOS) + CENAS 20–23 (4 PÓS-CRÉDITOS) + FIM DO EPISÓDIO 1
  // ===========================================================================
  async finishEpisode1Complete(scene) {
    const f = scene.saveState.flags;
    f.pracaCaosDone = true;
    f.chapter1Complete = true;
    SaveSystem.markEpisodeComplete(1);
    SaveSystem.unlockGoodEndingAndVigia();
    SaveSystem.unlockFreeRoam(1);

    SaveSystem.save({
      chapter: 4,
      chapterName: 'Episódio 1 Concluído — O Último Dia no Sesc',
      party: scene.player.party,
      potions: scene.player.potions,
      isotonicos: scene.player.isotonicos,
      equipment: scene.saveState.equipment,
      flags: f,
    });

    // Cena 19 — Acrelândia, Praça do Caos (Acerola em silêncio, gato siamês, página com 3º apagado)
    await CutsceneSystem.playChapter1EndingCutscene(scene, scene.player);

    // Cenas 20, 21, 22 e 23 — 4 Pós-Créditos Oficiais (Arquiteto, Lipe, Boleto 7ª Ponta, Escadaria/Caneta)
    await CutsceneSystem.playPostCreditsArchitectCutscene(scene);

    scene.showChapterCompleteOverlay();
  },
};
