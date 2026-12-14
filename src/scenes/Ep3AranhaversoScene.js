/**
 * Ep3AranhaversoScene: Cena completa do EPISÓDIO 3 — O ESPELHO DO ARANHAVERSO
 * ("Guerra Civil do Multiverso" — Action-RPG 2D estilo SNES 16-bit).
 *
 * Implementa:
 * - Prólogo: Túnel Dimensional Fractal (Cena 1)
 * - Modo A (Cap. 1 & 2): Exploração, Furtividade (Ctrl/S -75% detecção, cones de visão,
 *   Stealth Takedown [E], Chicote-Gancho de Marya, Hack Rúnico de Andrey, Holograma de Jason),
 *   6 Missões Secundárias e Mini-Chefes Duplos (Aranha-2099 + Aranha-Punk).
 * - Modo B (Cap. 3): Gauntlet Estrito de 7 Duelos 1v1 contra os 7 Chefes Espelho,
 *   sem poções e sem troca manual, com mecânicas exclusivas de arena por chefe.
 * - Encerramento: Cena 14 (Recrutamento + Sacrifício de Boleto), SquadRosterUpdater
 *   (Boleto = SACRIFICED, +7 Variantes = 14 guerreiros ativos) e Cena Pós-Créditos.
 */

import { playRecruitAndSacrifice, playArchitectPostCredits } from '../systems/Ep3Finale.js';
import { wrapCutscenes } from '../systems/Cinema.js';
import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP3_MAPS, TILE_SIZE_EP3, EP3_SOLID_TILES } from '../data/maps/ep3Maps.js';
import {
  EP3_PROLOGO_TUNEL,
  EP3_CAP1_BECO_INTRO,
  EP3_CAP1_MONITOR_NOTICIAS,
  EP3_CAP1_SIDE_MAPA,
  EP3_CAP1_SIDE_RASTRO,
  EP3_CAP2_TORRE_ENTRADA,
  EP3_CAP2_ARQUIVO_VARIANTES,
  EP3_CAP2_LAB_INTRO,
  EP3_CAP2_LAB_VICTORY,
  EP3_CAP3_GAUNTLET_INTRO,
  EP3_DUEL_SCRIPTS,
  EP3_CENA14_RECRUTAMENTO_SACRIFICIO,
  EP3_POS_CREDITOS_ARQUITETO,
  EP3_VIGIA_PRESETS,
} from '../data/scriptEp3.js';
import { PlayerEp3 } from '../entities/PlayerEp3.js';
import {
  PatrulhaAranha,
  TransmissorEp3Target,
  MiniBoss_Aranha2099,
  MiniBoss_AranhaPunk,
  Boss_LimaAranha,
  Boss_MvArmadura,
  Boss_MaryaEnergia,
  Boss_AlvesEspada,
  Boss_AcerolaManopla,
  Boss_JasonHolograma,
  Boss_AndreyLivro,
} from '../entities/Ep3Enemies.js';
import { AranhaversoRenderer } from '../systems/AranhaversoRenderer.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { DialogueAndWatcherSystem } from '../systems/DialogueAndWatcherSystem.js';
import { RuneHackMinigame, LogicDuelMinigame } from '../systems/Ep3Minigames.js';
import { Ep3WorldState, SquadRosterUpdater } from '../systems/Ep3WorldState.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { PartyManager } from '../systems/PartyManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';
import { VIGIA_TUTORIALS } from '../systems/VigiaSystem.js';

// Registra presets de O Vigia do Episódio 3
Object.assign(VIGIA_TUTORIALS, EP3_VIGIA_PRESETS);

export class Ep3AranhaversoScene extends Phaser.Scene {
  constructor() {
    super('Ep3AranhaversoScene');
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    PartyManager.ensureSprites(this);
    AranhaversoRenderer.ensureEp3Sprites(this);

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state || state.activeChapter !== 5 || !state.ep3) {
      state = SaveSystem.startEpisode3FromCurrent();
    }
    this.saveState = state;
    this.worldState = new Ep3WorldState(this.saveState);
    this.ep3 = this.worldState.data;

    // Todos os 8 heróis (incluindo Boleto) estão ativos no início do Episódio 3!
    this.party = new PartyManager({
      boletoUnlocked: this.ep3.boletoStatus !== 'SACRIFICED',
      acerolaUpgrade: true,
      maryaUpgrade: true,
      teamEnergy: this.saveState.ultimate ?? 25,
      potions: this.saveState.potions ?? 4,
      savedState: this.saveState.ep3?.partyState,
    });

    this.watcher = new DialogueAndWatcherSystem(this, this.worldState);

    this.isPaused = false;
    this.inCutscene = false;
    this.isInteracting = false;
    this.isTransitioning = false;
    this.inBattle = false;
    this.battleTag = null;
    this.timerEndAt = 0;

    // Gauntlet 1v1
    this.gauntletActive = false;
    this.currentDuelBoss = null;
    this.duelConcluding = false;
    this.logicQuestionCounter = 0;

    this.mapGroup = this.add.group();
    this.wallBodies = this.physics.add.staticGroup();
    this.enemies = [];
    this.projectiles = [];
    this.entrances = [];
    this.interactables = [];
    this.grappleBeams = [];
    this.shadowZones = [];
    this.arenaPropObjs = [];
    this.arenaPillars = [];
    this.arenaBeams = [];
    this.arenaDebris = [];
    this.rainParticles = [];
    this.pauseObjects = [];
    this.endOverlayObjects = [];
    this.activeHologram = null;

    this.setupKeys();
    this.createHud();
    this.createNeonRain();
    this.watcher.createPersistentWatcherWidget(() => {
      if (!this.inCutscene && !this.isPaused) {
        UIBuilder.showToast(this, `O Vigia: ${this.worldState.getObjectiveSummary()}`, 0xdbeeff, 54);
      }
    });

    const startMap = EP3_MAPS[this.saveState.areaId] ? this.saveState.areaId : 'ep3_beco_neon';
    const spawnX = this.saveState.position?.x || 52;
    const spawnY = this.saveState.position?.y || 132;

    this.player = new PlayerEp3(this, spawnX, spawnY, this.party, {
      facing: this.saveState.facing || 'right',
      gauntletMode: startMap === 'ep3_praca_espelhos',
    });

    this.physics.add.collider(this.player.sprite, this.wallBodies);
    this.cameras.main.startFollow(this.player.sprite, true, 0.14, 0.14);

    this.loadMap(startMap, spawnX, spawnY, this.saveState.facing || 'right');
    this.refreshHud();
    this.cameras.main.fadeIn(400, 0, 0, 0);

    // Se o prólogo ainda não foi visto, dispara a Cena 1 (Túnel Fractal)
    if (!this.ep3.prologoConcluido) {
      this.playPrologueTunnelSequence();
    }

    this.events.once('shutdown', () => {
      AudioSystem.stopMusic();
    });
  }

  persistGame() {
    this.ep3.partyState = this.party.serialize();
    SaveSystem.persist(this.saveState);
  }

  setupKeys() {
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard.addKeys({
      up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT,
      w: K.W, a: K.A, s: K.S, d: K.D, shift: K.SHIFT, ctrl: K.CTRL,
      z: K.Z, x: K.X, c: K.C, v: K.V, t: K.T, r: K.R, space: K.SPACE,
      e: K.E, enter: K.ENTER, q: K.Q, h: K.H,
      n1: K.ONE, n2: K.TWO, n3: K.THREE, n4: K.FOUR,
      n5: K.FIVE, n6: K.SIX, n7: K.SEVEN, n8: K.EIGHT,
      esc: K.ESC, tab: K.TAB, p: K.P,
    });
    const onPauseKey = (ev) => {
      if (ev.code === 'Tab') ev.preventDefault();
      if (ev.code === 'Escape' || ev.code === 'Tab' || ev.code === 'KeyP') {
        this.togglePause();
      }
    };
    this.input.keyboard.on('keydown', onPauseKey);
    this.events.once('shutdown', () => this.input?.keyboard?.off('keydown', onPauseKey));
  }

  // ===========================================================================
  // HUD 16-BIT SNES (ADAPTATIVO: MODO A FURTIVIDADE / MODO B GAUNTLET 1v1)
  // ===========================================================================
  createHud() {
    const d = 10000;
    this.hudBg = this.add.rectangle(0, 0, GAME_WIDTH, 24, PALETTE.DARK_NAVY, 0.90).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudLine = this.add.rectangle(0, 24, GAME_WIDTH, 1, PALETTE.NEON_VIOLET, 0.65).setOrigin(0, 0).setScrollFactor(0).setDepth(d + 1);

    this.hudHeroText = UIBuilder.createText(this, 6, 4, '', { color: PALETTE.CYAN, depth: d + 2 }).setScrollFactor(0);
    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    this.hudModeText = UIBuilder.createText(this, GAME_WIDTH - 6, 4, '', { color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 2 }).setScrollFactor(0);
    this.hudAreaText = UIBuilder.createText(this, GAME_WIDTH - 6, 14, '', { color: PALETTE.LIGHT_SILVER, originX: 1, depth: d + 2 }).setScrollFactor(0);
    this.hudRightText = UIBuilder.createText(this, 154, 4, '', { color: PALETTE.LIME, originX: 0, depth: d + 2 }).setScrollFactor(0);

    // Barra de prompt contextual no rodapé
    this.promptBg = this.add.rectangle(centerX(), GAME_HEIGHT - 12, GAME_WIDTH - 24, 16, PALETTE.DARK_NAVY, 0.86)
      .setStrokeStyle(1, PALETTE.CYAN, 0.85)
      .setScrollFactor(0)
      .setDepth(d + 2)
      .setVisible(false);
    this.promptText = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 16, '', {
      color: PALETTE.WHITE,
      originX: 0.5,
      depth: d + 3,
    }).setScrollFactor(0).setVisible(false);
  }

  refreshHud() {
    if (!this.player) return;
    const h = this.player.getActiveHero();
    this.hudHeroText.setText(`${h.shortName} ${h.hp}/${h.maxHp}`);
    this.hudBarsGfx.clear();
    UIBuilder.drawBar(this.hudBarsGfx, 6, 15, 62, 5, h.hp / Math.max(1, h.maxHp), PALETTE.LIME);
    UIBuilder.drawBar(this.hudBarsGfx, 72, 15, 42, 5, this.party.teamEnergy / 100, PALETTE.BRIGHT_GOLD);

    if (this.gauntletActive) {
      const idx = Math.min(7, this.ep3.currentDuelIndex + 1);
      this.hudModeText.setText(`DUELO ${idx}/7`).setTint(PALETTE.BRIGHT_RED);
      this.hudRightText.setText('[H] --').setTint(PALETTE.BRIGHT_RED);
    } else {
      this.hudModeText.setText('FURTIVO [Ctrl]').setTint(PALETTE.CYAN);
      this.hudRightText.setText(`[H]x${this.party.potions}`).setTint(PALETTE.LIME);
    }

    const mapName = EP3_MAPS[this.currentMapId]?.name || 'Nova Teia';
    this.hudAreaText.setText(mapName);
  }

  createNeonRain() {
    for (let i = 0; i < 24; i += 1) {
      const drop = this.add.rectangle(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(24, GAME_HEIGHT),
        1,
        6,
        i % 2 === 0 ? 0x5ce1e6 : 0xd080ff,
        0.28
      ).setScrollFactor(0).setDepth(9200);
      drop._vy = Phaser.Math.Between(110, 170);
      drop._vx = -18;
      this.rainParticles.push(drop);
    }
  }

  // ===========================================================================
  // PRÓLOGO — CENA 1: O TÚNEL FRACTAL ENTRE MUNDOS
  // ===========================================================================
  async playPrologueTunnelSequence() {
    this.inCutscene = true;
    const d = 11200;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0b061a, 0.96).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const rings = [];
    for (let i = 0; i < 6; i += 1) {
      const r = this.add.circle(centerX(), GAME_HEIGHT / 2 - 12, 22 + i * 24, 0x000000, 0)
        .setStrokeStyle(2, i % 2 === 0 ? PALETTE.NEON_VIOLET : PALETTE.CYAN, 0.72)
        .setScrollFactor(0)
        .setDepth(d + 1);
      this.tweens.add({ targets: r, scale: { from: 0.7, to: 1.35 }, alpha: { from: 0.85, to: 0.2 }, duration: 1100 + i * 160, repeat: -1 });
      rings.push(r);
    }
    const title = UIBuilder.createText(this, centerX(), 34, 'EPISÓDIO 3: O ESPELHO DO ARANHAVERSO', {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: d + 2,
    }).setScrollFactor(0);
    const sub = UIBuilder.createText(this, centerX(), 48, 'PRÓLOGO — DESVIO NA MALHA DIMENSIONAL', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 2,
    }).setScrollFactor(0);

    AudioSystem.playMusic(this, 'cap2_dark');
    await this.playScript(EP3_PROLOGO_TUNEL);

    // Clarão ciano cuspir os oito para dentro do Beco de Néon
    AudioSystem.playExplosion(this);
    this.cameras.main.flash(450, 92, 225, 230);
    bg.destroy();
    title.destroy();
    sub.destroy();
    rings.forEach((r) => r.destroy());

    this.ep3.prologoConcluido = true;
    this.persistGame();
    this.inCutscene = false;

    // Cena 2 — Aterrissagem no Beco de Néon
    await this.playBecoIntro();
  }

  async playBecoIntro() {
    if (this.ep3.becoIntroSeen) return;
    this.inCutscene = true;
    await this.playScript(EP3_CAP1_BECO_INTRO);
    this.ep3.becoIntroSeen = true;
    // Marya [4] assume a liderança da infiltração furtiva!
    this.player.switchHero(3, { force: true });
    this.persistGame();
    this.inCutscene = false;
    await this.watcher.triggerWatcher('ep3_stealth_tutorial');
  }

  async playScript(lines) {
    if (!lines || lines.length === 0) return;
    const prev = this.inCutscene;
    this.inCutscene = true;
    try {
      await this.watcher.playDialogue(lines);
    } finally {
      this.inCutscene = prev;
    }
  }

  // ===========================================================================
  // CARREGAMENTO DE MAPAS
  // ===========================================================================
  clearCurrentMap() {
    this.mapGroup.clear(true, true);
    this.wallBodies.clear(true, true);
    this.enemies.forEach((e) => e.destroyAll?.());
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.arenaPropObjs.forEach((o) => o?.destroy?.());
    this.arenaPropObjs = [];
    this.arenaPillars = [];
    this.arenaBeams = [];
    this.arenaDebris = [];
    if (this.activeHologram) {
      this.activeHologram.destroy();
      this.activeHologram = null;
    }
    this.inBattle = false;
    this.battleTag = null;
    this.timerEndAt = 0;
  }

  loadMap(mapId, spawnX, spawnY, facing = 'right') {
    const mapData = EP3_MAPS[mapId];
    if (!mapData) return;

    this.clearCurrentMap();
    this.currentMapId = mapId;
    this.worldW = mapData.cols * TILE_SIZE_EP3;
    this.worldH = mapData.rows * TILE_SIZE_EP3;

    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);
    this.cameras.main.setBounds(0, 0, this.worldW, this.worldH);

    // 1. Arte 16-bit ambiental do mapa
    const artObjs = AranhaversoRenderer.decorateMap(this, mapId, this.worldW, this.worldH, mapData);
    artObjs.forEach((o) => this.mapGroup.add(o));

    // 2. Colisores de paredes & abismos
    const wallGfx = this.add.graphics().setDepth(3);
    this.mapGroup.add(wallGfx);
    for (let r = 0; r < mapData.rows; r += 1) {
      for (let c = 0; c < mapData.cols; c += 1) {
        const tile = mapData.grid[r][c];
        if (EP3_SOLID_TILES.has(tile)) {
          const tx = c * TILE_SIZE_EP3 + TILE_SIZE_EP3 / 2;
          const ty = r * TILE_SIZE_EP3 + TILE_SIZE_EP3 / 2;
          const rect = this.add.rectangle(tx, ty, TILE_SIZE_EP3, TILE_SIZE_EP3, 0x000000, 0);
          this.physics.add.existing(rect, true);
          this.wallBodies.add(rect);
          if (tile === 1) {
            wallGfx.fillStyle(0x212442, 1);
            wallGfx.fillRect(c * TILE_SIZE_EP3, r * TILE_SIZE_EP3, TILE_SIZE_EP3, TILE_SIZE_EP3);
            wallGfx.lineStyle(1, 0x3b4275, 0.7);
            wallGfx.strokeRect(c * TILE_SIZE_EP3, r * TILE_SIZE_EP3, TILE_SIZE_EP3, TILE_SIZE_EP3);
          }
        }
      }
    }

    this.shadowZones = mapData.shadows || [];
    this.grappleBeams = mapData.grappleBeams || [];
    this.entrances = mapData.entrances || [];
    this.interactables = (mapData.interactables || []).map((i) => ({ ...i }));

    // Indicadores visuais de portas e interações
    const markerGfx = this.add.graphics().setDepth(6);
    this.mapGroup.add(markerGfx);
    this.entrances.forEach((ent) => {
      markerGfx.lineStyle(2, PALETTE.CYAN, 0.8);
      markerGfx.strokeRect(ent.x, ent.y, ent.w, ent.h);
    });
    this.interactables.forEach((it) => {
      const pulse = this.add.circle(it.x, it.y, 7, PALETTE.BRIGHT_GOLD, 0.48).setDepth(6);
      pulse.setStrokeStyle(1, PALETTE.WHITE, 0.9);
      this.mapGroup.add(pulse);
    });

    // 3. Patrulhas de Aranhas (Modo A)
    (mapData.patrols || []).forEach((pCfg) => {
      const patrol = new PatrulhaAranha(this, pCfg);
      this.physics.add.collider(patrol.sprite, this.wallBodies);
      this.enemies.push(patrol);
    });

    // Posiciona o jogador
    this.player.sprite.setPosition(spawnX, spawnY);
    this.player.sprite.setDepth(100 + Math.round(spawnY));
    this.player.groundShadow.setPosition(spawnX, spawnY + 1);
    this.player.setDirection(facing);
    this.saveState.areaId = mapId;
    this.saveState.position = { x: Math.round(spawnX), y: Math.round(spawnY) };
    this.persistGame();

    AudioSystem.playMusic(this, mapData.music || 'cap2_dark');
    this.refreshHud();

    // Gatilhos automáticos ao entrar em mapas-chave
    if (mapId === 'ep3_torre_servidores' && !this.ep3.torreEntradaSeen) {
      this.ep3.torreEntradaSeen = true;
      this.persistGame();
      this.playScript(EP3_CAP2_TORRE_ENTRADA).then(() => {
        this.watcher.triggerWatcher('ep3_torre_dica');
      });
    } else if (mapId === 'ep3_torre_laboratorio' && !this.ep3.labMiniBossDefeated) {
      this.startLabMiniBossFight();
    } else if (mapId === 'ep3_praca_espelhos' && !this.ep3.gauntletCompleted) {
      this.startGauntletChapter();
    }
  }

  transitionToMap(targetMap, targetX, targetY, targetFacing) {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    AudioSystem.playDoor(this);
    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.loadMap(targetMap, targetX, targetY, targetFacing);
      this.cameras.main.fadeIn(240, 0, 0, 0);
      this.isTransitioning = false;
      this.transitionCooldownUntil = this.time.now + 450;
    });
  }

  // ===========================================================================
  // CAPÍTULO 2 — COMBATE CONTRA ARANHA-2099 & ARANHA-PUNK
  // ===========================================================================
  async startLabMiniBossFight() {
    this.inCutscene = true;
    await this.playScript(EP3_CAP2_LAB_INTRO);
    this.inCutscene = false;

    this.inBattle = true;
    this.battleTag = 'lab_miniboss';
    const b1 = new MiniBoss_Aranha2099(this, 260, 96);
    const b2 = new MiniBoss_AranhaPunk(this, 260, 172);
    this.physics.add.collider(b1.sprite, this.wallBodies);
    this.physics.add.collider(b2.sprite, this.wallBodies);
    this.enemies.push(b1, b2);
    AudioSystem.playMusic(this, 'boss');
    UIBuilder.showToast(this, 'MINI-CHEFES: ARANHA-2099 & ARANHA-PUNK!', PALETTE.BRIGHT_RED, 52);
  }

  // ===========================================================================
  // CAPÍTULO 3 — GAUNTLET DE DUELOS 1v1 (7 CHEFES ESPELHO)
  // ===========================================================================
  async startGauntletChapter() {
    this.gauntletActive = true;
    this.player.setGauntletMode(true);
    this.refreshHud();

    if (!this.ep3.gauntletIntroSeen) {
      this.ep3.gauntletIntroSeen = true;
      this.ep3.gauntletStarted = true;
      this.persistGame();
      await this.playScript(EP3_CAP3_GAUNTLET_INTRO);
      await this.watcher.triggerWatcher('ep3_gauntlet_rules');
    }

    const startIdx = Math.min(6, this.ep3.currentDuelIndex || 0);
    await this.startGauntletDuel(startIdx);
  }

  clearArenaProps() {
    this.arenaPropObjs.forEach((o) => o?.destroy?.());
    this.arenaPropObjs = [];
    this.arenaPillars = [];
    this.arenaBeams = [];
    this.arenaDebris = [];
  }

  setupArenaPropsForDuel(duelIdx) {
    this.clearArenaProps();
    const mapData = EP3_MAPS.ep3_praca_espelhos;

    // Pilares de concreto para Duelo 2 (Mv cobertura) e Duelo 5 (Acerola escombros)
    if (duelIdx === 1 || duelIdx === 4) {
      mapData.pillars.forEach((p) => {
        const gfx = this.add.rectangle(p.x, p.y, 22, 22, 0x616882, 1)
          .setStrokeStyle(2, PALETTE.LIGHT_SILVER, 1)
          .setDepth(6);
        this.arenaPropObjs.push(gfx);
        this.arenaPillars.push({ x: p.x, y: p.y, collapsed: false, gfx });
      });
    }

    // Vigas isoladas do teto para Duelo 3 (Marya vs Marya-Energia)
    if (duelIdx === 2) {
      mapData.ceilingBeams.forEach((b) => {
        const gfx = this.add.rectangle(b.x, b.y, 24, 10, 0x66f0ff, 0.85)
          .setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 1)
          .setDepth(7);
        const lbl = UIBuilder.createText(this, b.x, b.y - 14, 'VIGA [E]', {
          color: 0x66f0ff,
          originX: 0.5,
          depth: 8,
        });
        this.arenaPropObjs.push(gfx, lbl);
        this.arenaBeams.push({ x: b.x, y: b.y });
      });
    }

    // Escombros arremessáveis para Duelo 6 (Jason vs Jason-Holograma)
    if (duelIdx === 5) {
      mapData.debrisPoints.forEach((dp) => {
        const gfx = this.add.circle(dp.x, dp.y, 7, PALETTE.LIGHT_SILVER, 0.9)
          .setStrokeStyle(1, PALETTE.LIME, 1)
          .setDepth(6);
        const lbl = UIBuilder.createText(this, dp.x, dp.y - 14, 'ESCOMBRO [E]', {
          color: PALETTE.LIME,
          originX: 0.5,
          depth: 7,
        });
        this.arenaPropObjs.push(gfx, lbl);
        this.arenaDebris.push({ x: dp.x, y: dp.y });
      });
    }
  }

  async startGauntletDuel(duelIdx) {
    if (duelIdx >= EP3_DUEL_SCRIPTS.length) {
      await this.concludeEpisode3();
      return;
    }

    this.duelConcluding = false;
    this.enemies.forEach((e) => e.destroyAll?.());
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];

    const cfg = EP3_DUEL_SCRIPTS[duelIdx];
    this.player.setGauntletHero(cfg.heroId);
    this.player.sprite.setPosition(116, 128);
    this.player.setDirection('right');
    this.setupArenaPropsForDuel(duelIdx);
    this.refreshHud();

    await this.playScript(cfg.intro);

    // Spawna o Chefe Espelho correspondente
    const bx = 296;
    const by = 128;
    let boss = null;
    switch (duelIdx) {
      case 0: boss = new Boss_LimaAranha(this, bx, by); break;
      case 1: boss = new Boss_MvArmadura(this, bx, by); break;
      case 2: boss = new Boss_MaryaEnergia(this, bx, by); break;
      case 3: boss = new Boss_AlvesEspada(this, bx, by); break;
      case 4: boss = new Boss_AcerolaManopla(this, bx, by); break;
      case 5: boss = new Boss_JasonHolograma(this, bx, by); break;
      case 6:
      default:
        this.logicQuestionCounter = 0;
        boss = new Boss_AndreyLivro(this, bx, by);
        break;
    }

    this.physics.add.collider(boss.sprite, this.wallBodies);
    this.enemies.push(boss);
    this.currentDuelBoss = boss;
    this.inBattle = true;
    this.battleTag = `duel_${duelIdx}`;
    AudioSystem.playMusic(this, 'cap2_boss');
    UIBuilder.showToast(this, cfg.tip, PALETTE.BRIGHT_GOLD, 52);
  }

  async onAndreyLogicSpecial() {
    if (!this.gauntletActive || !this.currentDuelBoss || !this.currentDuelBoss.alive) return;
    if (this.currentDuelBoss.name !== 'ANDREY-LIVRO' || this.currentDuelBoss.barrierCharges <= 0) {
      UIBuilder.showToast(this, 'Barreira já destruída! Finalize Andrey-Livro com [Z]/[X]!', PALETTE.CYAN, 48);
      return;
    }
    this.inCutscene = true;
    const correct = await LogicDuelMinigame.run(this, this.logicQuestionCounter);
    this.logicQuestionCounter += 1;
    this.inCutscene = false;

    if (correct) {
      this.currentDuelBoss.crackBarrier();
      UIBuilder.showToast(this, 'ARGUMENTO IRREFUTÁVEL! -33% BARREIRA!', PALETTE.LIME, 48);
    } else {
      UIBuilder.showToast(this, 'Falácia detectada! Tente [V] novamente!', PALETTE.BRIGHT_RED, 48);
      this.player.takeDamage(14, this.currentDuelBoss);
    }
  }

  async finishCurrentDuel(won) {
    if (this.duelConcluding) return;
    this.duelConcluding = true;
    this.inBattle = false;

    const duelIdx = this.ep3.currentDuelIndex;
    const cfg = EP3_DUEL_SCRIPTS[duelIdx];
    this.worldState.recordDuelResult(duelIdx, cfg.heroId, cfg.bossId, won);

    if (this.currentDuelBoss && this.currentDuelBoss.alive) {
      this.currentDuelBoss.destroyAll();
    }
    this.currentDuelBoss = null;
    this.player.physicsMode = 'NORMAL';

    if (won) {
      AudioSystem.playSave(this);
      await this.playScript(cfg.victory);
    } else {
      AudioSystem.playCancel(this);
      await this.playScript(cfg.defeat);
    }

    await this.startGauntletDuel(duelIdx + 1);
  }

  // ===========================================================================
  // CENA 14 — RECRUTAMENTO, SACRIFÍCIO DE BOLETO & PÓS-CRÉDITOS
  // ===========================================================================
  async concludeEpisode3() {
    this.inCutscene = true;
    this.clearArenaProps();
    this.ep3.gauntletCompleted = true;
    AudioSystem.playMusic(this, 'calm');

    await playRecruitAndSacrifice(this, EP3_CENA14_RECRUTAMENTO_SACRIFICIO);

    // SquadRosterUpdater: Remove Boleto (SACRIFICED) e recruta as 7 Variantes (= 14 ativos!)
    SquadRosterUpdater.applyEndOfEpisode3(this.saveState, this.ep3.duelResults);

    AudioSystem.playMusic(this, 'cap2_dark');
    await playArchitectPostCredits(this, EP3_POS_CREDITOS_ARQUITETO);

    this.inCutscene = false;
    this.showEpisodeCompleteOverlay();
  }

  showEpisodeCompleteOverlay() {
    const d = 11600;
    const wins = this.worldState.getDuelsWonCount();
    const sides = this.worldState.getSideQuestsDoneCount();

    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.90).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 154, 24, 308, 192, { borderColor: PALETTE.CYAN, depth: d + 1 });
    panel.setScrollFactor?.(0);

    const t1 = UIBuilder.createText(this, centerX(), 36, 'FIM DO EPISÓDIO 3', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 50, 'O ESPELHO DO ARANHAVERSO', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 70, `Duelos Espelho Vencidos: ${wins}/7  •  Missões Sec.: ${sides}/6`, { color: PALETTE.WHITE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 84, `Nocautes Silenciosos: ${this.ep3.stealthTakedowns}`, { color: PALETTE.LIGHT_SILVER, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 102, 'ELENCO ATUALIZADO:', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t6 = UIBuilder.createText(this, centerX(), 116, '• BOLETO: SACRIFICADO EM NOVA TEIA', { color: PALETTE.BRIGHT_RED, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t7 = UIBuilder.createText(this, centerX(), 130, '• +7 VARIANTES RECRUTADAS = 14 GUERREIROS ATIVOS!', { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t8 = UIBuilder.createText(this, centerX(), 148, 'PRÓXIMO: EPISÓDIO 4 — A GUERRA CIVIL EM SANTINA', { color: PALETTE.NEON_VIOLET, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [{ id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true }],
      {
        startX: centerX() - 62,
        startY: 174,
        spacingY: 18,
        hitWidth: 124,
        depth: d + 3,
        onSelect: () => this.scene.start('TitleScene'),
      }
    );
    this.endOverlayObjects = [bg, panel, t1, t2, t3, t4, t5, t6, t7, t8, menu];
  }

  // ===========================================================================
  // INTERAÇÕES CONTEXTUAIS [E] (MODO A & MODO B)
  // ===========================================================================
  findNearestInteractable() {
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;

    // 1. Stealth Takedown pelas costas de Patrulha Aranha
    if (!this.gauntletActive) {
      const targetGuard = this.enemies.find(
        (e) => e instanceof PatrulhaAranha && e.canBeStealthTakedown(this.player)
      );
      if (targetGuard) {
        return { kind: 'stealth_takedown', target: targetGuard, prompt: '[E] NOCAUTE SILENCIOSO (Stealth Takedown)' };
      }

      // 2. Vigas elevadas para Chicote-Gancho de Marya
      const beam = this.grappleBeams.find((b) => Phaser.Math.Distance.Between(px, py, b.x, b.y) <= 34);
      if (beam) {
        return { kind: 'grapple_beam', target: beam, prompt: beam.prompt };
      }
    }

    // 3. Interações do mapa (terminais, monitor, drone, elevador, etc.)
    const obj = this.interactables.find((it) => Phaser.Math.Distance.Between(px, py, it.x, it.y) <= 34);
    if (obj) return { kind: 'map_obj', target: obj, prompt: obj.prompt };

    return null;
  }

  async handleContextAction(near) {
    const hero = this.player.getActiveHero();

    // --- MODO B (GAUNTLET 1v1) Ações Contextuais [E] ---
    if (this.gauntletActive && this.currentDuelBoss?.alive) {
      if (hero.id === 'lima') {
        this.player.summonInkPlatform(this.time.now);
        return;
      }
      if (hero.id === 'marya' && this.arenaBeams.length > 0) {
        const nearestBeam = [...this.arenaBeams].sort(
          (a, b) => Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, a.x, a.y)
            - Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, b.x, b.y)
        )[0];
        this.player.hangOnBeam(nearestBeam, this.time.now, this.enemies);
        return;
      }
      if (hero.id === 'jason' && this.currentDuelBoss instanceof Boss_JasonHolograma) {
        // Arremessa escombros na direção da sombra real!
        AudioSystem.playHeavy(this);
        const targetX = this.currentDuelBoss.sprite.x;
        const targetY = this.currentDuelBoss.sprite.y;
        const rock = this.add.circle(this.player.sprite.x, this.player.sprite.y - 6, 5, PALETTE.LIGHT_SILVER, 1).setDepth(8400);
        this.tweens.add({
          targets: rock,
          x: targetX,
          y: targetY,
          duration: 210,
          onComplete: () => {
            rock.destroy();
            if (this.currentDuelBoss?.alive) {
              this.currentDuelBoss.revealFromDebris();
            }
          },
        });
        return;
      }
    }

    // --- MODO A: Se Jason Krueger [3] aperta [E] sem objeto próximo -> Holograma de Distração! ---
    if (!near && !this.gauntletActive && hero.id === 'jason') {
      this.spawnJasonHologramLure();
      return;
    }

    if (!near) return;

    if (near.kind === 'stealth_takedown') {
      near.target.stealthTakedown();
      this.ep3.stealthTakedowns += 1;
      this.persistGame();
      return;
    }

    if (near.kind === 'grapple_beam') {
      if (hero.id !== 'marya') {
        this.player.switchHero(3, { force: true }); // Troca automaticamente para Marya [4]
      }
      this.player.grappleTo(near.target.targetX, near.target.targetY);
      return;
    }

    const it = near.target;
    if (it.type === 'lore') {
      await this.playScript([{ speaker: 'Sistema', text: it.text }]);
    } else if (it.type === 'news_monitor') {
      this.ep3.monitorNoticiasSeen = true;
      this.persistGame();
      await this.playScript(EP3_CAP1_MONITOR_NOTICIAS);
    } else if (it.type === 'side_mapa_rede') {
      if (this.ep3.sideMapaRedeDone) {
        UIBuilder.showToast(this, 'Mapa da Torre já baixado!', PALETTE.LIME, 48);
        return;
      }
      if (hero.id !== 'andrey') this.player.switchHero(5, { force: true });
      this.inCutscene = true;
      const ok = await RuneHackMinigame.run(this, 'MISSÃO SEC. 1 — DRONE CAÍDO', 4);
      this.inCutscene = false;
      if (ok) {
        this.ep3.sideMapaRedeDone = true;
        this.persistGame();
        await this.playScript(EP3_CAP1_SIDE_MAPA);
      }
    } else if (it.type === 'side_suprimentos') {
      if (this.ep3.sideSuprimentosDone) {
        UIBuilder.showToast(this, 'Suprimentos já coletados!', PALETTE.LIME, 48);
        return;
      }
      this.ep3.sideSuprimentosDone = true;
      this.party.potions = Math.min(10, this.party.potions + 3);
      AudioSystem.playSave(this);
      this.persistGame();
      this.refreshHud();
      UIBuilder.showToast(this, 'MISSÃO SEC. 2 CONCLUÍDA! +3 Poções de Cura!', PALETTE.LIME, 48);
    } else if (it.type === 'side_rastro') {
      this.ep3.sideRastroDone = true;
      this.persistGame();
      await this.playScript(EP3_CAP1_SIDE_RASTRO);
      UIBuilder.showToast(this, 'MISSÃO SEC. 3 CONCLUÍDA: O Rastro do Arquiteto!', PALETTE.BRIGHT_GOLD, 48);
    } else if (it.type === 'terminal_porta') {
      if (this.ep3.portaMagneticaAberta) {
        UIBuilder.showToast(this, 'Porta Magnética do Laboratório já destrancada!', PALETTE.LIME, 48);
        return;
      }
      if (hero.id !== 'andrey') this.player.switchHero(5, { force: true });
      this.inCutscene = true;
      const ok = await RuneHackMinigame.run(this, 'TERMINAL MAGNÉTICO — TORRE', 4);
      this.inCutscene = false;
      if (ok) {
        this.ep3.portaMagneticaAberta = true;
        this.persistGame();
        UIBuilder.showToast(this, 'PORTA MAGNÉTICA DESTRANCADA! Siga para o Laboratório (Leste)!', PALETTE.LIME, 48);
      }
    } else if (it.type === 'side_arquivo') {
      if (this.ep3.sideArquivoVariantesDone) {
        await this.playScript(EP3_CAP2_ARQUIVO_VARIANTES);
        return;
      }
      if (hero.id !== 'andrey') this.player.switchHero(5, { force: true });
      this.inCutscene = true;
      const ok = await RuneHackMinigame.run(this, 'MISSÃO SEC. 6 — ARQUIVO SECRETO', 5);
      this.inCutscene = false;
      if (ok) {
        this.ep3.sideArquivoVariantesDone = true;
        this.persistGame();
        await this.playScript(EP3_CAP2_ARQUIVO_VARIANTES);
      }
    } else if (it.type === 'side_sabotagem') {
      if (this.ep3.sideSabotagemDone) {
        UIBuilder.showToast(this, 'Sabotagem Relâmpago já concluída!', PALETTE.LIME, 48);
        return;
      }
      if (this.battleTag === 'side_sabotagem') return;
      this.startSabotageSideQuest();
    } else if (it.type === 'elevador_praca') {
      if (!this.ep3.labMiniBossDefeated) {
        UIBuilder.showToast(this, 'Derrote Aranha-2099 e Aranha-Punk para pegar a Chave de Acesso!', PALETTE.ORANGE, 48);
        return;
      }
      this.transitionToMap('ep3_praca_espelhos', 116, 128, 'right');
    }
  }

  spawnJasonHologramLure() {
    if (this.activeHologram) this.activeHologram.destroy();
    const hx = this.player.sprite.x;
    const hy = this.player.sprite.y;
    AudioSystem.playIllusion(this);

    const holo = this.add.sprite(hx, hy, 'hero_jason', 0)
      .setOrigin(0.5, 0.85)
      .setAlpha(0.7)
      .setTint(PALETTE.BRIGHT_GREEN)
      .setDepth(8040);
    this.tweens.add({ targets: holo, y: hy - 5, duration: 220, yoyo: true, repeat: -1 });
    this.activeHologram = holo;

    let lured = 0;
    this.enemies.forEach((e) => {
      if (e instanceof PatrulhaAranha && e.alive && Phaser.Math.Distance.Between(hx, hy, e.sprite.x, e.sprite.y) <= 175) {
        e.lureTo(hx, hy, 7000);
        lured += 1;
      }
    });

    UIBuilder.showToast(
      this,
      lured > 0 ? `Holograma de Jason atraiu ${lured} guarda(s)!` : 'Holograma projetado! (Nenhum guarda por perto)',
      PALETTE.BRIGHT_GREEN,
      48
    );

    this.time.delayedCall(7000, () => {
      if (this.activeHologram === holo) {
        holo.destroy();
        this.activeHologram = null;
      }
    });
  }

  startSabotageSideQuest() {
    this.inBattle = true;
    this.battleTag = 'side_sabotagem';
    this.timerEndAt = this.time.now + 45000;
    this.party.addEnergy(50); // Garante energia para Sinergia Acerola + Boleto [T]!
    this.refreshHud();

    const spots = [
      { x: 150, y: 84 },
      { x: 280, y: 170 },
      { x: 430, y: 210 },
    ];
    spots.forEach((s) => {
      this.enemies.push(new TransmissorEp3Target(this, s.x, s.y));
    });
    UIBuilder.showToast(this, 'SABOTAGEM RELÂMPAGO: Destrua 3 Transmissores em 45s! Use [T] Sinergia!', PALETTE.ORANGE, 52);
  }

  // ===========================================================================
  // MENU DE PAUSA 16-BIT
  // ===========================================================================
  togglePause() {
    if (this.inCutscene || this.watcher.isBusy() || this.endOverlayObjects.length > 0) return;
    if (this.isPaused) {
      this.pauseObjects.forEach((o) => o?.destroy?.());
      this.pauseObjects = [];
      this.isPaused = false;
      return;
    }
    this.isPaused = true;
    AudioSystem.playConfirm(this);
    const d = 11500;

    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.78).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setInteractive();
    const panel = UIBuilder.drawPanel(this, centerX() - 138, 36, 276, 168, { borderColor: PALETTE.CYAN, depth: d + 1 });
    panel.setScrollFactor?.(0);

    const t1 = UIBuilder.createText(this, centerX(), 48, 'PAUSA — EP. 3: O ESPELHO DO ARANHAVERSO', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 64, this.worldState.getObjectiveSummary(), { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 80, `Missões Sec.: ${this.worldState.getSideQuestsDoneCount()}/6  •  Duelos: ${this.worldState.getDuelsWonCount()}/7`, { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'resume', label: 'CONTINUAR [ESC/TAB]', enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'controls', label: 'CONTROLES', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 84,
        startY: 106,
        spacingY: 18,
        hitWidth: 170,
        depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'save') {
            this.persistGame();
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Episódio 3 salvo!', PALETTE.LIME, 48);
            this.togglePause();
          } else if (opt.id === 'controls') {
            this.togglePause();
            this.scene.start('ControlsScene', { returnTo: 'Ep3AranhaversoScene' });
          } else if (opt.id === 'title') {
            this.scene.start('TitleScene');
          } else {
            this.togglePause();
          }
        },
      }
    );

    this.pauseObjects = [bg, panel, t1, t2, t3, menu];
  }

  // ===========================================================================
  // LOOP PRINCIPAL (UPDATE)
  // ===========================================================================
  update(time, delta) {
    if (GamepadSystem.justPressed('start') || (this.isPaused && GamepadSystem.justPressed('cancel'))) {
      GamepadSystem.consumeAction('cancel');
      this.togglePause();
    }
    const dtSec = delta / 1000;

    // Chuva néon atmosférica
    this.rainParticles.forEach((p) => {
      p.x += p._vx * dtSec;
      p.y += p._vy * dtSec;
      if (p.y > GAME_HEIGHT) { p.y = 24; p.x = Phaser.Math.Between(0, GAME_WIDTH); }
      if (p.x < 0) p.x = GAME_WIDTH;
    });

    if (this.isPaused || this.inCutscene || this.isTransitioning || this.watcher.isBusy() || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    const activeEnemies = this.enemies.filter((e) => e.alive);
    this.player.update(time, this.keys, activeEnemies, this.projectiles, this.shadowZones);
    activeEnemies.forEach((e) => e.update(time, this.player, this.projectiles));

    // Regra Estrita 4 do Gauntlet: Se HP do herói chegar a 0, entra em DEFEATED e avança forçadamente!
    if (this.gauntletActive && this.inBattle && !this.duelConcluding) {
      if (this.player.hp <= 0) {
        this.finishCurrentDuel(false);
        return;
      }
      if (this.currentDuelBoss && !this.currentDuelBoss.alive) {
        this.finishCurrentDuel(true);
        return;
      }
    } else if (!this.gauntletActive) {
      // No Modo A (Exploração), se um herói cair, reagrupa o esquadrão
      if (this.player.hp <= 0) {
        this.party.fullHealSquad();
        UIBuilder.showToast(this, 'O esquadrão recua para as sombras e se reagrupa!', PALETTE.BRIGHT_GOLD, 48);
        this.refreshHud();
      }
    }

    // Vitória em batalhas do Modo A (Mini-Chefes do Lab ou Sabotagem 45s)
    if (this.battleTag === 'lab_miniboss' && activeEnemies.length === 0) {
      this.inBattle = false;
      this.battleTag = null;
      this.ep3.labMiniBossDefeated = true;
      this.ep3.chaveAcessoColetada = true;
      this.persistGame();
      AudioSystem.playSave(this);
      this.playScript(EP3_CAP2_LAB_VICTORY);
    } else if (this.battleTag === 'side_sabotagem') {
      const remainingTransmitters = activeEnemies.filter((e) => e instanceof TransmissorEp3Target);
      if (remainingTransmitters.length === 0) {
        this.inBattle = false;
        this.battleTag = null;
        this.timerEndAt = 0;
        this.ep3.sideSabotagemDone = true;
        this.party.potions = Math.min(10, this.party.potions + 2);
        this.persistGame();
        AudioSystem.playSave(this);
        this.refreshHud();
        UIBuilder.showToast(this, 'MISSÃO SEC. 5 CONCLUÍDA! Sabotagem Relâmpago (+2 Poções)!', PALETTE.LIME, 52);
      } else if (this.timerEndAt > 0 && time >= this.timerEndAt) {
        this.inBattle = false;
        this.battleTag = null;
        this.timerEndAt = 0;
        remainingTransmitters.forEach((t) => t.destroyAll());
        UIBuilder.showToast(this, 'Tempo esgotado (45s)! Interaja novamente para tentar a Sabotagem!', PALETTE.BRIGHT_RED, 52);
      }
    }

    // Atualiza Projéteis
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.sprite?.active || time - p.bornAt > 2600) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }

      // Mísseis teleguiados de Mv-Armadura
      if (p.homing && !p.fromPlayer) {
        const ang = Phaser.Math.Angle.Between(p.sprite.x, p.sprite.y, this.player.sprite.x, this.player.sprite.y - 6);
        p.vx = Phaser.Math.Linear(p.vx, Math.cos(ang) * 145, 0.05);
        p.vy = Phaser.Math.Linear(p.vy, Math.sin(ang) * 145, 0.05);
      }

      p.sprite.x += p.vx * dtSec;
      p.sprite.y += p.vy * dtSec;

      if (!p.fromPlayer) {
        // Colisão com pilares de concreto (cobertura no Duelo 2)
        const hitPillar = this.arenaPillars.some(
          (pil) => !pil.collapsed && Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, pil.x, pil.y) <= 15
        );
        if (hitPillar) {
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
          continue;
        }
        if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.sprite.x, this.player.sprite.y - 6) <= 14) {
          if (p.stunMs) this.player.applyStun(p.stunMs);
          this.player.takeDamage(p.damage);
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      } else {
        const hit = activeEnemies.find((e) => Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.sprite.x, e.sprite.y - 6) <= 22);
        if (hit) {
          hit.takeDamage(p.damage, 0, 0, 50, p.tag === 'charged_ink', p.tag, { x: p.sprite.x, y: p.sprite.y });
          this.party.addEnergy(6);
          this.refreshHud();
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }

    // Transições de mapa (Modo A)
    if (!this.inBattle && !this.gauntletActive && time >= (this.transitionCooldownUntil || 0)) {
      const hitDoor = this.entrances.find((d) =>
        this.player.sprite.x >= d.x && this.player.sprite.x <= d.x + d.w &&
        this.player.sprite.y >= d.y && this.player.sprite.y <= d.y + d.h
      );
      if (hitDoor) {
        if (hitDoor.requiresDoorUnlocked && !this.ep3.portaMagneticaAberta) {
          if (!this._lastWarnAt || time > this._lastWarnAt) {
            this._lastWarnAt = time + 1800;
            UIBuilder.showToast(this, 'Porta Magnética trancada! Use Andrey [6] no Terminal de Segurança!', PALETTE.ORANGE, 48);
          }
          this.player.sprite.x = Math.min(this.player.sprite.x, hitDoor.x - 6);
          return;
        }
        this.transitionToMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
        return;
      }
    }

    // Prompt contextual no rodapé
    const near = this.findNearestInteractable();
    if (this.timerEndAt > time) {
      const secs = Math.ceil((this.timerEndAt - time) / 1000);
      this.promptBg.setVisible(true);
      this.promptText.setText(`SABOTAGEM RELÂMPAGO: ${secs}s! [T] SINERGIA ACEROLA + BOLETO`).setVisible(true);
    } else if (near) {
      this.promptBg.setVisible(true);
      this.promptText.setText(near.prompt).setVisible(true);
    } else if (this.gauntletActive && this.currentDuelBoss?.alive) {
      const duelCfg = EP3_DUEL_SCRIPTS[this.ep3.currentDuelIndex];
      this.promptBg.setVisible(true);
      this.promptText.setText(duelCfg?.tip || '').setVisible(true);
    } else if (!this.gauntletActive && this.player.getActiveHero().id === 'jason') {
      this.promptBg.setVisible(true);
      this.promptText.setText('[E] Jason: Projetar Holograma Dançante (Atrair Guardas)').setVisible(true);
    } else {
      this.promptBg.setVisible(false);
      this.promptText.setVisible(false);
    }

    // Tecla [E] / Enter
    const interact = Phaser.Input.Keyboard.JustDown(this.keys.e)
      || Phaser.Input.Keyboard.JustDown(this.keys.enter)
      || GamepadSystem.justPressed('confirm');

    if (interact && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      this.isInteracting = true;
      this.handleContextAction(near).finally(() => { this.isInteracting = false; });
    }
  }
}

wrapCutscenes(Ep3AranhaversoScene.prototype, ['playPrologueTunnelSequence', 'playBecoIntro']);
