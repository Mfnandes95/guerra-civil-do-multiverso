/**
 * Cap2QuestController: Gerencia toda a progressão, combates, puzzles, missões secundárias,
 * sacrifício de memória (Ato III) e as 3 fases do Guardião do Grimório (Ato IV) no Capítulo 2.
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import {
  CAP2_HUMOR_CORREDOR,
  CENA1_PORTA_SALA04,
  ATO2_SETOR1_LOUSA,
  ATO2_SETOR1_PAGINA1,
  ATO2_SETOR2_LAB_INTRO,
  ATO2_SETOR2_PAGINA2,
  ATO2_SETOR3_PAGINA3,
  ATO2_REFLEXO_INTRO,
  ATO2_REFLEXO_DERROTA,
  ATO2_SIDE_TEXTS,
  ATO3_ALTAR_INTRO,
  ATO3_MEMORIAS,
  ATO4_FASE2_TRANSICAO,
  ATO4_FASE2_MEIO,
  ATO4_FASE3_TRANSICAO,
} from '../data/scriptCap2.js';
import {
  SussurroTintaEnemy,
  EspectroDuvidaEnemy,
  SentinelaPapelEnemy,
  ReflexoSombrioBoss,
  GuardiaoGrimorioBoss,
} from '../entities/Cap2Enemies.js';
import { AudioSystem } from './AudioSystem.js';
import { Cap2CutsceneSystem } from './Cap2CutsceneSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { SaveSystem } from './SaveSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

export class Cap2QuestController {
  constructor(scene) {
    this.scene = scene;
    this.sussurroWaveStep = 0;
    this.bossCataclysmActive = false;
  }

  get c2() {
    return this.scene.saveState.cap2;
  }

  /**
   * Objetos interativos dinâmicos baseados no estado atual da história
   * (Missões Secundárias e Altar das 3 Memórias do Ato III).
   */
  getDynamicInteractables(mapId) {
    const c2 = this.c2;
    const list = [];

    if (mapId === 'bloco_b_corredor') {
      const lockers = [
        { id: 'locker_1', x: 40, y: 34, prompt: '[E] Armário Selado 1' },
        { id: 'locker_2', x: 488, y: 34, prompt: '[E] Armário Selado 2' },
        { id: 'locker_3', x: 488, y: 196, prompt: '[E] Armário Selado 3' },
      ];
      lockers.forEach((lk) => {
        if (!c2.c2_sideLockers.includes(lk.id)) {
          list.push({ ...lk, type: 'side_locker', frame: 9 });
        }
      });
    }

    if (mapId === 'lab_ciencias') {
      const reactors = [
        { id: 'reator_1', x: 48, y: 44, prompt: '[E] Reator de Tinta N' },
        { id: 'reator_2', x: 356, y: 212, prompt: '[E] Reator de Tinta S' },
      ];
      reactors.forEach((rk) => {
        if (!c2.c2_sideReactors.includes(rk.id)) {
          list.push({ ...rk, type: 'side_reactor', frame: 10 });
        }
      });
    }

    if (mapId === 'arquivo_morto') {
      const dossiers = [
        { id: 'dossier_1', x: 72, y: 44, prompt: '[E] Dossiê Secreto 1', dKey: 'dossie_1' },
        { id: 'dossier_2', x: 352, y: 216, prompt: '[E] Dossiê Secreto 2', dKey: 'dossie_2' },
      ];
      dossiers.forEach((ds) => {
        if (!c2.c2_sideDossiers.includes(ds.id)) {
          list.push({ ...ds, type: 'side_dossier', frame: 3 });
        }
      });
    }

    if (
      mapId === 'sala_04' &&
      c2.c2_pagina1 &&
      c2.c2_pagina2 &&
      c2.c2_pagina3 &&
      c2.c2_reflexoDefeated &&
      !c2.c2_sacrificedMemory
    ) {
      list.push(
        { id: 'mem_esfera_1', type: 'memory_orb', memoryId: 'memoria_1', frame: 15, tint: PALETTE.BRIGHT_RED, x: 124, y: 184, prompt: '[E] Esfera Vermelha (7 Anos)' },
        { id: 'mem_esfera_2', type: 'memory_orb', memoryId: 'memoria_2', frame: 15, tint: PALETTE.CYAN, x: 192, y: 174, prompt: '[E] Esfera Azul (A Final)' },
        { id: 'mem_esfera_3', type: 'memory_orb', memoryId: 'memoria_3', frame: 15, tint: PALETTE.NEON_VIOLET, x: 260, y: 184, prompt: '[E] Esfera Negra (Lima)' }
      );
    }

    return list;
  }

  async onMapEntered(mapData, skipEntryEvents = false) {
    const c2 = this.c2;
    const player = this.scene.player;
    this.sussurroWaveStep = 0;

    if (skipEntryEvents) return;

    if (mapData.id === 'bloco_b_corredor') {
      AudioSystem.playMusic(this.scene, 'cap2_dark');
      if (!c2.c2_introSeen) {
        c2.c2_introSeen = true;
        this.scene.syncSaveFromPlayer();
        await Cap2CutsceneSystem.playCorridorOpeningCutscene(this.scene, player);
        UIBuilder.showToast(this.scene, 'Vá até a Sala de Aula 04!', PALETTE.CYAN, 204);
      }
      return;
    }

    if (mapData.id === 'sala_04') {
      AudioSystem.playMusic(this.scene, 'cap2_dark');
      if (!c2.c2_pactAwakened) {
        await Cap2CutsceneSystem.playSala04PactCutscene(this.scene, player);
        c2.c2_pactAwakened = true;
        player.combatUnlocked = true;
        this.scene.syncSaveFromPlayer();
        this.scene.refreshHud();
        this.startSala04Wave(1);
        return;
      }

      if (!c2.c2_setor1WavesDone) {
        this.startSala04Wave(1);
        return;
      }

      if (c2.c2_pagina1 && c2.c2_pagina2 && c2.c2_pagina3 && c2.c2_reflexoDefeated && !c2.c2_sacrificedMemory) {
        await DialogSystem.show(this.scene, ATO3_ALTAR_INTRO);
        UIBuilder.showToast(this.scene, 'Toque uma Esfera para sacrificar!', PALETTE.NEON_VIOLET, 204);
      }
      return;
    }

    if (mapData.id === 'lab_ciencias') {
      AudioSystem.playMusic(this.scene, 'cap2_dark');
      if (!c2.c2_labIntroSeen) {
        c2.c2_labIntroSeen = true;
        this.scene.syncSaveFromPlayer();
        await DialogSystem.show(this.scene, ATO2_SETOR2_LAB_INTRO);
      }
      if (!c2.c2_pagina2) {
        this.scene.spawnCap2EnemyWave([
          new EspectroDuvidaEnemy(this.scene, 140, 148),
          new EspectroDuvidaEnemy(this.scene, 268, 148),
          new SentinelaPapelEnemy(this.scene, 210, 202),
        ]);
      }
      return;
    }

    if (mapData.id === 'arquivo_morto') {
      AudioSystem.playMusic(this.scene, 'cap2_dark');
      if (!c2.c2_pagina3) {
        this.scene.spawnCap2EnemyWave([
          new SentinelaPapelEnemy(this.scene, 174, 140),
          new SussurroTintaEnemy(this.scene, 248, 140),
        ]);
      } else if (!c2.c2_reflexoDefeated) {
        this.spawnReflexoBoss();
      }
      return;
    }

    if (mapData.id === 'auditorio_sombrio') {
      player.hp = player.maxHp;
      this.scene.refreshHud();
      const boss = new GuardiaoGrimorioBoss(this.scene, 208, 86, false);
      this.scene.spawnCap2EnemyWave([boss]);
      this.scene.inBattle = true;
      await Cap2CutsceneSystem.playGuardiaoIntroCutscene(this.scene, player, boss);
      boss.nextActionAt = this.scene.time.now + 1500;
    }
  }

  startSala04Wave(waveNum) {
    this.sussurroWaveStep = waveNum;
    AudioSystem.playMusic(this.scene, 'battle');
    if (waveNum === 1) {
      this.scene.spawnCap2EnemyWave([
        new SussurroTintaEnemy(this.scene, 96, 152),
        new SussurroTintaEnemy(this.scene, 288, 152),
      ]);
      UIBuilder.showToast(this.scene, 'Onda 1/2: Sussurros da Tinta!', PALETTE.BRIGHT_PURPLE, 204);
    } else {
      this.scene.spawnCap2EnemyWave([
        new SussurroTintaEnemy(this.scene, 88, 134),
        new SussurroTintaEnemy(this.scene, 192, 196),
        new SussurroTintaEnemy(this.scene, 296, 134),
      ]);
      UIBuilder.showToast(this.scene, 'Onda 2/2: Mais Sussurros!', PALETTE.BRIGHT_PURPLE, 204);
    }
  }

  spawnReflexoBoss() {
    AudioSystem.playMusic(this.scene, 'boss');
    const boss = new ReflexoSombrioBoss(this.scene, 208, 72);
    this.scene.spawnCap2EnemyWave([boss]);
  }

  async onWaveCleared(mapId) {
    const c2 = this.c2;
    const player = this.scene.player;

    if (mapId === 'sala_04' && !c2.c2_setor1WavesDone) {
      if (this.sussurroWaveStep === 1) {
        this.scene.time.delayedCall(650, () => {
          if (this.scene.sys.isActive() && this.scene.currentMap?.id === 'sala_04') {
            this.startSala04Wave(2);
          }
        });
        return;
      }
      c2.c2_setor1WavesDone = true;
      AudioSystem.playMusic(this.scene, 'cap2_dark');
      this.scene.syncSaveFromPlayer();
      UIBuilder.showToast(this.scene, 'Leia a Lousa [E] e use [C] nos Selos!', PALETTE.CYAN, 204);
      this.scene.refreshHud();
      return;
    }

    if (mapId === 'arquivo_morto' && c2.c2_pagina3 && !c2.c2_reflexoDefeated) {
      c2.c2_reflexoDefeated = true;
      c2.c2_elixirs += 1;
      player.elixirs = c2.c2_elixirs;
      c2.c2_drainUnlocked = true;
      player.drainUnlocked = true;
      AudioSystem.playMusic(this.scene, 'cap2_dark');
      this.scene.syncSaveFromPlayer();
      await DialogSystem.show(this.scene, ATO2_REFLEXO_DERROTA);
      this.scene.refreshHud();
      return;
    }

    AudioSystem.playMusic(this.scene, 'cap2_dark');
    this.scene.refreshHud();
  }

  /**
   * Permite quebrar armários selados tanto com ataque pesado quanto com interação [E].
   */
  tryBreakNearbyLocker(x, y) {
    if (this.scene.currentMap?.id !== 'bloco_b_corredor') return;
    if (!this.c2.c2_pactAwakened) return;

    const hitItem = this.scene.interactables.find(
      (it) =>
        it.ref.type === 'side_locker' &&
        !this.c2.c2_sideLockers.includes(it.ref.id) &&
        Phaser.Math.Distance.Between(x, y, it.ref.x, it.ref.y) <= 44
    );
    if (hitItem) {
      this.breakSealedLocker(hitItem.ref.id);
    }
  }

  async breakSealedLocker(lockerId) {
    const c2 = this.c2;
    if (c2.c2_sideLockers.includes(lockerId)) return;
    c2.c2_sideLockers.push(lockerId);
    AudioSystem.playChains(this.scene);
    this.scene.rebuildInteractablesOnly();

    if (c2.c2_sideLockers.length >= 3) {
      c2.c2_elixirs += 1;
      this.scene.player.elixirs = c2.c2_elixirs;
      AudioSystem.playConfirm(this.scene);
      await DialogSystem.show(this.scene, ATO2_SIDE_TEXTS.eco_aluno);
      UIBuilder.showToast(this.scene, '3/3 Armários: +1 Elixir Carmesim!', PALETTE.BRIGHT_GOLD, 204);
    } else {
      UIBuilder.showToast(this.scene, `Armário liberto (${c2.c2_sideLockers.length}/3)!`, PALETTE.CYAN, 204);
    }
    this.scene.syncSaveFromPlayer();
    this.scene.refreshHud();
  }

  async handleInteract(target) {
    if (!target) return;
    const { ref } = target;
    const c2 = this.c2;
    const player = this.scene.player;

    if (ref.type === 'humor') {
      await DialogSystem.show(this.scene, CAP2_HUMOR_CORREDOR[ref.dialogKey] || CAP2_HUMOR_CORREDOR.bilhete_aluno);
      return;
    }

    if (ref.type === 'tonico') {
      c2.c2_tonicos = (c2.c2_tonicos || 0) + 1;
      player.tonicos = c2.c2_tonicos;
      c2.c2_collectedItems = [...(c2.c2_collectedItems || []), ref.id];
      this.scene.syncSaveFromPlayer();
      AudioSystem.playPotion(this.scene);
      UIBuilder.showToast(this.scene, '+1 Tônico Sombrio! (Use no Menu)', PALETTE.NEON_VIOLET, 204);
      this.scene.rebuildInteractablesOnly();
      return;
    }

    if (ref.type === 'elixir_pickup') {
      c2.c2_elixirs = (c2.c2_elixirs || 0) + 1;
      player.elixirs = c2.c2_elixirs;
      c2.c2_collectedItems = [...(c2.c2_collectedItems || []), ref.id];
      this.scene.syncSaveFromPlayer();
      AudioSystem.playPotion(this.scene);
      UIBuilder.showToast(this.scene, '+1 Elixir Carmesim! (Use no Menu)', PALETTE.BRIGHT_RED, 204);
      this.scene.rebuildInteractablesOnly();
      return;
    }

    if (ref.type === 'crystal') {
      player.hp = player.maxHp;
      this.scene.syncSaveFromPlayer();
      AudioSystem.playSave(this.scene);
      UIBuilder.showToast(this.scene, 'HP restaurado & Progresso Salvo!', PALETTE.BRIGHT_GREEN, 204);
      this.scene.refreshHud();
      return;
    }

    if (ref.type === 'sala04_door') {
      if (!c2.c2_doorUnlocked) {
        await DialogSystem.show(this.scene, CENA1_PORTA_SALA04);
        c2.c2_doorUnlocked = true;
        AudioSystem.playDoor(this.scene);
        this.scene.syncSaveFromPlayer();
        UIBuilder.showToast(this.scene, 'Sala 04 destrancada! Entrando...', PALETTE.NEON_VIOLET, 204);
        this.scene.transitionToMap('sala_04', 192, 214, 'up');
      } else {
        this.scene.transitionToMap('sala_04', 192, 214, 'up');
      }
      return;
    }

    if (ref.type === 'lousa_clue') {
      c2.c2_lousaClueRead = true;
      await DialogSystem.show(this.scene, ATO2_SETOR1_LOUSA);
      this.scene.refreshHud();
      return;
    }

    if (ref.type === 'seal_switch') {
      if (!c2.c2_setor1WavesDone) {
        UIBuilder.showToast(this.scene, 'Derrote os Sussurros da Tinta primeiro!', PALETTE.BRIGHT_RED, 204);
        return;
      }
      if (c2.c2_lousaPuzzleDone) {
        UIBuilder.showToast(this.scene, 'Selo já foi quebrado!', PALETTE.CYAN, 204);
        return;
      }

      const expected = c2.c2_lousaSeq.length + 1;
      if (c2.c2_lousaSeq.includes(ref.order)) {
        UIBuilder.showToast(this.scene, `Selo ${ref.order} já está ativo!`, PALETTE.CREAM, 204);
        return;
      }

      if (ref.order === expected) {
        c2.c2_lousaSeq.push(ref.order);
        AudioSystem.playConfirm(this.scene);
        this.scene.rebuildInteractablesOnly();

        if (c2.c2_lousaSeq.length >= 3) {
          c2.c2_lousaPuzzleDone = true;
          AudioSystem.playDoor(this.scene);
          this.scene.syncSaveFromPlayer();
          UIBuilder.showToast(this.scene, 'Ordem correta! Pegue a Página 1 no centro!', PALETTE.BRIGHT_GOLD, 204);
        } else {
          const nextName = expected === 1 ? '2º: DIREITA' : '3º: CENTRO';
          UIBuilder.showToast(this.scene, `Selo ${ref.order}/3 ativo! Próximo: ${nextName}`, PALETTE.CYAN, 204);
        }
      } else {
        c2.c2_lousaSeq = [];
        AudioSystem.playCancel(this.scene);
        this.scene.rebuildInteractablesOnly();
        UIBuilder.showToast(this.scene, 'Ordem errada! 1º Esq -> 2º Dir -> 3º Centro', PALETTE.BRIGHT_RED, 204);
      }
      this.scene.refreshHud();
      return;
    }

    if (ref.type === 'page_1') {
      if (c2.c2_pagina1) {
        UIBuilder.showToast(this.scene, 'Página 1 já foi absorvida.', PALETTE.LIGHT_SILVER, 204);
        return;
      }
      if (!c2.c2_lousaPuzzleDone) {
        UIBuilder.showToast(this.scene, 'Ative os 3 Selos com [C] na ordem da lousa!', PALETTE.BRIGHT_RED, 204);
        return;
      }
      c2.c2_pagina1 = true;
      AudioSystem.playPage(this.scene);
      this.scene.rebuildInteractablesOnly();
      this.scene.syncSaveFromPlayer();
      await DialogSystem.show(this.scene, ATO2_SETOR1_PAGINA1);
      this.scene.refreshHud();
      return;
    }

    if (ref.type === 'mirror') {
      c2.c2_mirrors[ref.idx] = (c2.c2_mirrors[ref.idx] + 1) % 4;
      AudioSystem.playCursor(this.scene);
      this.scene.redrawMirrorBeams();

      if (!c2.c2_vaultOpened && c2.c2_mirrors.every((m) => m === 0)) {
        c2.c2_vaultOpened = true;
        AudioSystem.playDoor(this.scene);
        UIBuilder.showToast(this.scene, 'Feixe alinhado! Cofre de Vidro aberto!', PALETTE.BRIGHT_GOLD, 204);
      } else if (!c2.c2_vaultOpened) {
        UIBuilder.showToast(this.scene, `Espelho ${ref.idx + 1} girado! Alinhe todos >>>`, PALETTE.NEON_VIOLET, 204);
      }
      this.scene.syncSaveFromPlayer();
      this.scene.refreshHud();
      return;
    }

    if (ref.type === 'lab_vault') {
      if (!c2.c2_vaultOpened) {
        UIBuilder.showToast(this.scene, 'Alinhe os 3 Espelhos até o Cofre [E]!', PALETTE.BRIGHT_RED, 204);
        return;
      }
      if (c2.c2_pagina2) {
        UIBuilder.showToast(this.scene, 'Página 2 já absorvida.', PALETTE.LIGHT_SILVER, 204);
        return;
      }
      c2.c2_pagina2 = true;
      c2.c2_bloodThirst = true;
      player.bloodThirst = true;
      AudioSystem.playPage(this.scene);
      this.scene.syncSaveFromPlayer();
      await DialogSystem.show(this.scene, ATO2_SETOR2_PAGINA2);
      this.scene.refreshHud();
      return;
    }

    if (ref.type === 'page_3') {
      if (c2.c2_pagina3) return;
      c2.c2_pagina3 = true;
      AudioSystem.playPage(this.scene);
      this.scene.rebuildInteractablesOnly();
      this.scene.syncSaveFromPlayer();
      await DialogSystem.show(this.scene, ATO2_SETOR3_PAGINA3);
      await DialogSystem.show(this.scene, ATO2_REFLEXO_INTRO);
      this.spawnReflexoBoss();
      this.scene.refreshHud();
      return;
    }

    // Side Quests
    if (ref.type === 'side_locker') {
      if (!c2.c2_pactAwakened) {
        UIBuilder.showToast(this.scene, 'Correntes sombrias! Desperte o Pacto na Sala 04!', PALETTE.NEON_VIOLET, 204);
        return;
      }
      await this.breakSealedLocker(ref.id);
      return;
    }

    if (ref.type === 'side_reactor') {
      c2.c2_sideReactors.push(ref.id);
      c2.c2_maxHpBonus += 10;
      player.maxHp += 10;
      player.hp = Math.min(player.maxHp, player.hp + 25);
      AudioSystem.playConfirm(this.scene);
      this.scene.rebuildInteractablesOnly();
      if (c2.c2_sideReactors.length >= 2) {
        await DialogSystem.show(this.scene, ATO2_SIDE_TEXTS.reator);
        UIBuilder.showToast(this.scene, 'Reatores estabilizados: +20 HP Máximo!', PALETTE.BRIGHT_GREEN, 204);
      } else {
        UIBuilder.showToast(this.scene, 'Reator 1/2 estabilizado (+10 HP Máx)!', PALETTE.CYAN, 204);
      }
      this.scene.syncSaveFromPlayer();
      this.scene.refreshHud();
      return;
    }

    if (ref.type === 'side_dossier') {
      c2.c2_sideDossiers.push(ref.id);
      AudioSystem.playPage(this.scene);
      this.scene.rebuildInteractablesOnly();
      await DialogSystem.show(this.scene, ATO2_SIDE_TEXTS[ref.dKey]);
      if (c2.c2_sideDossiers.length >= 2) {
        c2.c2_atkBonusPct = 0.10;
        player.atkBonusPct = 0.10;
        UIBuilder.showToast(this.scene, '2/2 Dossiês: +10% Ataque Permanente!', PALETTE.BRIGHT_GOLD, 204);
      }
      this.scene.syncSaveFromPlayer();
      this.scene.refreshHud();
      return;
    }

    // Ato III: Escolher Memória para Sacrificar
    if (ref.type === 'memory_orb') {
      await DialogSystem.show(this.scene, ATO3_MEMORIAS[ref.memoryId]);
      this.openMemorySacrificeChoice(ref.memoryId);
    }
  }

  openMemorySacrificeChoice(memoryId) {
    this.scene.inModal = true;
    const descMap = {
      memoria_1: { title: 'ESFERA VERMELHA (7 ANOS)', bonus: '+20% Dano | Custo: -15% HP Máx.' },
      memoria_2: { title: 'ESFERA AZUL (A FINAL)', bonus: '-25% Recarga | Custo: +15% Dano Sofrido' },
      memoria_3: { title: 'ESFERA NEGRA (BANCO DO SESC)', bonus: '+25% Roubo Vida | Custo: Frieza c/ Lima' },
    };
    const info = descMap[memoryId];

    const backdrop = this.scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.72)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11500)
      .setInteractive();

    const panel = UIBuilder.drawPanel(this.scene, centerX() - 132, 56, 264, 120, {
      borderColor: PALETTE.NEON_VIOLET,
      depth: 11501,
    });
    const t1 = UIBuilder.createText(this.scene, centerX(), 68, info.title, {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11503,
    });
    const t2 = UIBuilder.createText(this.scene, centerX(), 84, info.bonus, {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 11503,
    });

    const cleanup = [];
    const menu = UIBuilder.createMenu(
      this.scene,
      [
        { id: 'sacrifice', label: 'SELAR PACTO (SACRIFICAR)', enabled: true },
        { id: 'cancel', label: 'VER OUTRAS MEMÓRIAS', enabled: true },
      ],
      {
        startX: centerX() - 92,
        startY: 112,
        spacingY: 22,
        hitWidth: 196,
        depth: 11505,
        onSelect: async (opt) => {
          cleanup.forEach((o) => o?.destroy?.());
          this.scene.inModal = false;
          if (opt.id !== 'sacrifice') return;

          this.c2.c2_sacrificedMemory = memoryId;
          this.scene.syncSaveFromPlayer();
          await Cap2CutsceneSystem.playMemorySacrificeCutscene(
            this.scene,
            this.scene.player,
            memoryId,
            this.scene.interactables.map((it) => it.sprite)
          );
          this.scene.transitionToMap('auditorio_sombrio', 208, 224, 'up');
        },
      }
    );
    cleanup.push(backdrop, panel, t1, t2, menu);
  }

  // ===========================================================================
  // EVENTOS DAS 3 FASES DO CHEFE: GUARDIÃO DO GRIMÓRIO
  // ===========================================================================
  async onGuardiaoPhase2(_boss) {
    AudioSystem.playIllusion(this.scene);
    this.scene.cameras.main.flash(260, 40, 15, 60);
    await DialogSystem.show(this.scene, ATO4_FASE2_TRANSICAO);

    // Arena escurecida + 4 Cópias Ilusórias sem sombra no chão!
    this.scene.setDarknessTint?.(0.45);
    const spots = [
      { x: 96, y: 92 },
      { x: 320, y: 92 },
      { x: 96, y: 194 },
      { x: 320, y: 194 },
    ];
    const copies = spots.map((sp) => new GuardiaoGrimorioBoss(this.scene, sp.x, sp.y, true));
    this.scene.addExtraEnemies(copies);
  }

  async onGuardiaoPhase2Mid() {
    await DialogSystem.show(this.scene, ATO4_FASE2_MEIO);
  }

  async onGuardiaoPhase3(boss) {
    this.scene.setDarknessTint?.(0);
    // Remove cópias restantes da Fase 2
    this.scene.enemies.forEach((e) => {
      if (e.isIllusionCopy && e.alive) e.die(true);
    });

    boss.sprite.play('guardiao_phase3', true);
    this.scene.collapseAuditorioFloor();
    AudioSystem.playMirrorBreak(this.scene);
    this.scene.cameras.main.shake(300, 0.014);
    await DialogSystem.show(this.scene, ATO4_FASE3_TRANSICAO);
  }

  onPactoSupremoReady() {
    UIBuilder.showToast(this.scene, 'PRONTO! Pressione [R / RT] Pacto Supremo!', PALETTE.BRIGHT_RED, 204);
    this.scene.refreshHud();
  }

  triggerCataclysm(_boss) {
    if (this.bossCataclysmActive) return;
    this.bossCataclysmActive = true;
    AudioSystem.playPact(this.scene);
    UIBuilder.showToast(this.scene, 'PERIGO! Use [C/B] nos Pilares dos cantos!', PALETTE.BRIGHT_GOLD, 204);

    // Destaque pulsante nos 4 pilares seguros
    const spots = this.scene.currentMap?.pillarSpots || [];
    const rings = spots.map((sp) => {
      const r = this.scene.add.circle(sp.x, sp.y, 18, PALETTE.CYAN, 0.25).setDepth(3);
      r.setStrokeStyle(2, PALETTE.CYAN, 1);
      return r;
    });

    this.scene.time.delayedCall(2900, () => {
      rings.forEach((r) => r.destroy());
      this.bossCataclysmActive = false;
      if (!this.scene.sys.isActive() || this.scene.currentMap?.id !== 'auditorio_sombrio') return;

      const px = this.scene.player.sprite.x;
      const py = this.scene.player.sprite.y;
      const onPillar = spots.some((sp) => Phaser.Math.Distance.Between(px, py, sp.x, sp.y) <= 30);

      AudioSystem.playExplosion(this.scene);
      this.scene.cameras.main.flash(260, 208, 128, 255);
      this.scene.cameras.main.shake(260, 0.014);

      if (!onPillar) {
        this.scene.player.takeDamage(22);
        UIBuilder.showToast(this.scene, 'Cataclisma atingiu! Fique sobre um Pilar!', PALETTE.BRIGHT_RED, 204);
      } else {
        this.scene.player.showFloatingTag('SEGURO NO PILAR!', PALETTE.CYAN);
      }
    });
  }

  async onGuardiaoDefeated(boss) {
    if (this.guardiaoFinisherStarted) return;
    this.guardiaoFinisherStarted = true;
    const c2 = this.c2;
    c2.c2_guardiaoDefeated = true;
    c2.c2_chapter2Complete = true;
    this.scene.syncSaveFromPlayer();
    SaveSystem.unlockFreeRoam(2);

    await Cap2CutsceneSystem.playPactoSupremoFinisher(this.scene, this.scene.player, boss);
    await Cap2CutsceneSystem.playCena5EndingCutscene(this.scene, this.scene.player, c2.c2_sacrificedMemory);
    await Cap2CutsceneSystem.playChapter2ToChapter3Transition(this.scene);
    SaveSystem.startChapter3FromCurrent();
    this.scene.scene.start('Cap3FeScene', { part: 1 });
  }
}
