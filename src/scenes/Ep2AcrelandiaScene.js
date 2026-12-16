/**
 * Ep2AcrelandiaScene: Cena completa do EPISÓDIO 2 — ACRELÂNDIA: CINZAS E ESTÁTICA.
 * Segue exatamente o mesmo padrão visual, HUD, Parallax, Menu de Pausa e Jogabilidade
 * do Episódio 1 (SescExploreScene), utilizando a skin oficial `marcelo_lima`.
 */

import { wrapCutscenes } from '../systems/Cinema.js';
import { fitCamera } from '../systems/cameraFit.js';
import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP2_MAPS, TILE_SIZE_EP2, EP2_SOLID_TILES } from '../data/maps/ep2Maps.js';
import {
  EP2_PROLOGO_COLAPSO_INICIO,
  EP2_PROLOGO_ABRIR_FENDA,
  EP2_PROLOGO_SALTO_LIMA,
  EP2_CAP1_PRACA_INTRO,
  EP2_CAP1_SEU_JOAQUIM,
  EP2_IGREJA_ABRIGO,
  EP2_POCO_CORDA,
  EP2_POCO_INTRO,
  EP2_POCO_INSCRICAO,
  EP2_MERCADO_INTRO,
  EP2_MERCADO_FIM,
  EP2_CASA_LIMA_PORTAO,
  EP2_CASA_LIMA_DIARIO,
  EP2_HOSPITAL_INTRO,
  EP2_HOSPITAL_REWARD,
  EP2_AVENIDA_SUL_PROFESSORA,
  EP2_CAP2_SAGUAO,
  EP2_CAP2_PORAO_ENCONTRO,
  EP2_CAP2_BOLETO_LIVRE,
  EP2_CAP2_GALERIA_SIMBOLO,
  EP2_CAP2_PAPEL_CODIGO,
  EP2_CAP2_COFRE_TRANCADO,
  EP2_CAP2_SALA_PREFEITO_INTRO,
  EP2_CAP2_PREFEITO_LIVRE,
  EP2_CAP2_COFRE_PREFEITO,
  EP2_CAP3_VEX_INTRO,
  EP2_CAP3_ESCUDO_ATIVO,
  EP2_CAP3_VEX_DUELO_INTRO,
  EP2_CAP3_VEX_COLAPSO,
  EP2_POS_CREDITOS_SANTINA,
} from '../data/scriptEp2.js';
import { PlayerEp2 } from '../entities/PlayerEp2.js';
import {
  Bot_Medeiros_Batedor,
  Bot_Medeiros_Atirador,
  Bot_Medeiros_Blindado,
  Rastejador_Estatica,
  Criaturas_Fendas,
  MiniBoss_Prefeito,
  TransmissorFugaTarget,
  BossAI_GeneralVex,
} from '../entities/Ep2Enemies.js';
import { AcrelandiaRenderer } from '../systems/AcrelandiaRenderer.js';
import { AcrelandiaWorldState } from '../systems/AcrelandiaWorldState.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { CutsceneSystem } from '../systems/CutsceneSystem.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { DialogueAndWatcherSystem } from '../systems/DialogueAndWatcherSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { PartyManager } from '../systems/PartyManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';

const EXTERIOR_EP2_MAPS = new Set([
  'ep2_sesc_patio',
  'ep2_praca_central',
  'ep2_bairro_norte',
  'ep2_avenida_sul',
  'ep2_praca_guerra',
]);

export class Ep2AcrelandiaScene extends Phaser.Scene {
  constructor() {
    super('Ep2AcrelandiaScene');
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    PartyManager.ensureSprites(this);

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state || state.activeChapter !== 4 || !state.ep2) {
      state = SaveSystem.startEpisode2FromCurrent();
    }
    this.saveState = state;
    this.worldState = new AcrelandiaWorldState(this.saveState);
    this.ep2 = this.worldState.data;

    this.party = new PartyManager({
      boletoUnlocked: Boolean(this.ep2.boletoFreed),
      acerolaUpgrade: Boolean(this.ep2.acerolaUpgrade),
      maryaUpgrade: Boolean(this.ep2.maryaUpgrade),
      teamEnergy: this.saveState.ultimate ?? 0,
      potions: this.saveState.potions ?? 3,
      savedState: this.ep2.partyState,
    });

    this.watcher = new DialogueAndWatcherSystem(this, this.worldState);

    this.inBattle = false;
    this.isPaused = false;
    this.isInteracting = false;
    this.isTransitioning = false;
    this.inCutscene = false;
    this.battleTag = null;
    this.timerEndAt = 0;

    this.parallaxLayers = [];
    this.mapGroup = this.add.group();
    this.wallBodies = this.physics.add.staticGroup();
    this.interactables = [];
    this.entrances = [];
    this.enemies = [];
    this.projectiles = [];
    this.ashParticles = [];
    this.pauseObjects = [];
    this.endOverlayObjects = [];

    this.setupKeys();
    this.createHud();
    this.watcher.createPersistentWatcherWidget(() => {
      if (!this.inCutscene && !this.isPaused) {
        UIBuilder.showToast(this, `O Vigia: ${this.worldState.getObjectiveSummary()}`, 0xdbeeff, 54);
      }
    });

    const startMap = EP2_MAPS[this.saveState.areaId] ? this.saveState.areaId : 'ep2_sesc_patio';
    const spawnX = this.saveState.position?.x || 184;
    const spawnY = this.saveState.position?.y || 140;

    this.player = new PlayerEp2(this, spawnX, spawnY, this.party, {
      combatUnlocked: Boolean(this.ep2.prologoConcluido),
      facing: this.saveState.facing || 'up',
    });

    this.physics.add.collider(this.player.sprite, this.wallBodies);
    this.cameras.main.startFollow(this.player.sprite, true, 0.14, 0.14);

    this.loadMap(startMap, spawnX, spawnY, this.saveState.facing || 'up');
    this.refreshHud();
    this.cameras.main.fadeIn(400, 0, 0, 0);

    this.events.once('shutdown', () => {
      AudioSystem.stopMusic();
    });
  }

  setupKeys() {
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard.addKeys({
      up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT,
      w: K.W, a: K.A, s: K.S, d: K.D, shift: K.SHIFT,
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
  // HUD 16-BIT SNES (EXATAMENTE NO PADRÃO LIMPO DO EPISÓDIO 1)
  // ===========================================================================
  createHud() {
    const d = 10000;
    this.hudBg = this.add
      .rectangle(0, 0, GAME_WIDTH, 24, PALETTE.DARK_NAVY, 0.88)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d);

    this.hudLine = this.add
      .rectangle(0, 24, GAME_WIDTH, 1, PALETTE.BRIGHT_GOLD, 0.48)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d);

    this.hudPortrait = this.add
      .sprite(12, 12, 'portraits_ep1', 0)
      .setScale(0.62)
      .setScrollFactor(0)
      .setDepth(d + 2);

    this.hudHpTxt = UIBuilder.createText(this, 90, 5, '145', {
      color: PALETTE.WHITE,
      depth: d + 2,
    });

    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);

    this.areaTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 2, 'Acrelândia', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 1,
      depth: d + 2,
    });

    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 13, '', {
      color: PALETTE.CYAN,
      originX: 1,
      depth: d + 2,
    });

    this.promptBg = this.add
      .rectangle(centerX(), GAME_HEIGHT - 12, GAME_WIDTH - 14, 16, PALETTE.DARK_NAVY, 0.88)
      .setScrollFactor(0)
      .setDepth(d)
      .setVisible(false);
    this.promptText = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 16, '', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 1,
    }).setScrollFactor(0).setVisible(false);

    this.hudObjects = [
      this.hudBg,
      this.hudLine,
      this.hudPortrait,
      this.hudHpTxt,
      this.hudBarsGfx,
      this.areaTxt,
      this.objectiveTxt,
    ];
  }

  setHudVisible(visible) {
    this.hudObjects?.forEach((obj) => obj?.setVisible?.(visible));
    if (this.watcher?.watcherBadge) {
      const wb = this.watcher.watcherBadge;
      wb.frame?.setVisible(visible);
      wb.portrait?.setVisible(visible);
    }
    if (!visible) {
      this.promptBg?.setVisible(false);
      this.promptText?.setVisible(false);
    }
  }

  refreshHud() {
    if (!this.player) return;
    const h = this.player.getActiveHero();
    this.hudPortrait.setTexture('portraits_ep1', h.portraitFrame ?? 0);
    this.hudHpTxt.setText(`${h.hp}`);

    this.hudBarsGfx.clear();
    UIBuilder.drawBar(this.hudBarsGfx, 28, 4, 58, 5, h.hp / Math.max(1, h.maxHp), PALETTE.BRIGHT_GREEN);
    UIBuilder.drawBar(
      this.hudBarsGfx,
      28,
      10,
      58,
      4,
      this.party.teamEnergy / 100,
      this.party.teamEnergy >= 100 ? PALETTE.BRIGHT_GOLD : this.party.teamEnergy >= 50 ? PALETTE.CYAN : PALETTE.BRIGHT_PURPLE
    );

    const def = EP2_MAPS[this.currentMapId];
    this.areaTxt.setText(def?.title || 'Acrelândia');

    const vexReady = this.enemies.some((e) => e.alive && e.aiState === 'FINISHER_READY');
    if (this.inBattle && (this.party.teamEnergy >= 100 || vexReady)) {
      this.objectiveTxt.setText('ULTIMATE PRONTA! PRESSIONE [R]!').setTint(PALETTE.BRIGHT_GOLD);
    } else {
      const c = this.worldState.getCivilsCount();
      const cr = this.worldState.getCrystalsCount();
      const dc = this.worldState.getDocumentsCount();
      this.objectiveTxt.setText(`CIVIS ${c}/25 • CRIS ${cr}/3 • DOC ${dc}/4`).setTint(PALETTE.CYAN);
    }
  }

  // ===========================================================================
  // PARALLAX & ATMOSFERA (MESMO PADRÃO DO EPISÓDIO 1)
  // ===========================================================================
  setupParallaxBackdrop(mapId) {
    this.parallaxLayers = [];
    if (!EXTERIOR_EP2_MAPS.has(mapId)) return;

    const isWar = mapId === 'ep2_praca_guerra';
    const isCollapse = mapId === 'ep2_sesc_patio';
    const skyTint = isWar ? 0xff4455 : isCollapse ? PALETTE.NEON_VIOLET : 0x99b8d8;

    const skyStrip = this.add
      .tileSprite(0, 24, GAME_WIDTH, 38, 'ep1_clouds_sunset')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(isWar || isCollapse ? 0.42 : 0.28)
      .setTint(skyTint)
      .setDepth(1.2);
    this.mapGroup.add(skyStrip);
    this.parallaxLayers.push({ sprite: skyStrip, factorX: 0.14, autoDrift: 3.8 });

    const horizonStrip = this.add
      .tileSprite(0, 24, GAME_WIDTH, 24, 'ep1_horizon_trees')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(0.22)
      .setDepth(1.4);
    this.mapGroup.add(horizonStrip);
    this.parallaxLayers.push({ sprite: horizonStrip, factorX: 0.30, autoDrift: 0 });
  }

  updateParallax(delta) {
    if (!this.parallaxLayers?.length) return;
    const camX = this.cameras.main.scrollX;
    const dt = delta / 1000;
    this.parallaxLayers.forEach((layer) => {
      if (!layer.sprite?.active) return;
      layer.driftAcc = (layer.driftAcc || 0) + layer.autoDrift * dt;
      layer.sprite.tilePositionX = camX * layer.factorX + layer.driftAcc;
    });
  }

  clearMap() {
    this.mapGroup.clear(true, true);
    this.wallBodies.clear(true, true);
    this.enemies.forEach((e) => {
      e.cleanupVisuals?.();
      e.tornadoGfx?.destroy?.();
      e.hpBarGfx?.destroy?.();
      e.sprite?.destroy?.();
    });
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.ashParticles.forEach((p) => p.destroy?.());
    this.ashParticles = [];
    this.parallaxLayers = [];
    this.interactables = [];
    this.entrances = [];
    this.inBattle = false;
    this.battleTag = null;
  }

  spawnAtmosphereAsh(color = 0xc580ff, count = 18) {
    for (let i = 0; i < count; i += 1) {
      const dot = this.add.rectangle(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(24, GAME_HEIGHT),
        2,
        2,
        color,
        Phaser.Math.FloatBetween(0.35, 0.85)
      ).setScrollFactor(0).setDepth(9200);
      dot._vx = Phaser.Math.FloatBetween(-16, -4);
      dot._vy = Phaser.Math.FloatBetween(10, 26);
      this.ashParticles.push(dot);
    }
  }

  transitionToMap(targetMap, targetX, targetY, targetFacing = 'down') {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    AudioSystem.playDoor(this);
    this.cameras.main.fadeOut(180, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.loadMap(targetMap, targetX, targetY, targetFacing);
      this.cameras.main.fadeIn(220, 0, 0, 0);
      this.isTransitioning = false;
    });
  }

  loadMap(mapId, spawnX, spawnY, facing = 'down') {
    const def = EP2_MAPS[mapId];
    if (!def) return;
    this.clearMap();
    this.currentMapId = mapId;
    this.saveState.areaId = mapId;
    this.saveState.position = { x: spawnX, y: spawnY };
    this.saveState.facing = facing;

    const rows = def.grid.length;
    const cols = def.grid[0].length;
    const worldW = cols * TILE_SIZE_EP2;
    const worldH = rows * TILE_SIZE_EP2;

    this.physics.world.setBounds(0, 0, worldW, worldH);
    fitCamera(this.cameras.main, worldW, worldH);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const tile = def.grid[r][c];
        const x = c * TILE_SIZE_EP2;
        const y = r * TILE_SIZE_EP2;
        const spr = this.add.sprite(x, y, 'sesc_topdown', tile).setOrigin(0, 0).setDepth(0);
        if (def.tint) spr.setTint(def.tint);
        this.mapGroup.add(spr);

        if (EP2_SOLID_TILES.has(tile)) {
          // Usa Zone 16x16 exata (mesmo método do Episódio 1 — sem hitbox 32x32 invisível!)
          const wallZone = this.add.zone(x + 8, y + 8, TILE_SIZE_EP2, TILE_SIZE_EP2);
          this.wallBodies.add(wallZone);
          if (wallZone.body) {
            wallZone.body.setSize(TILE_SIZE_EP2, TILE_SIZE_EP2);
            wallZone.body.updateFromGameObject();
          }
        }
      }
    }

    // Camada visual 16-bit detalhada para TODOS os cenários do Episódio 2
    const cityObjs = AcrelandiaRenderer.decorateMap(this, mapId, worldW, worldH);
    cityObjs.forEach((o) => this.mapGroup.add(o));

    // Parallax nas áreas externas
    this.setupParallaxBackdrop(mapId);

    // Atmosfera e trilha sonora contextual
    if (mapId === 'ep2_sesc_patio') {
      this.spawnAtmosphereAsh(0xc070ff, 26);
      AudioSystem.playMusic(this, 'battle');
    } else if (mapId === 'ep2_praca_guerra') {
      this.spawnAtmosphereAsh(0xff4455, 28);
      AudioSystem.playMusic(this, 'boss');
      [96, 184, 272].forEach((rx) => {
        const rift = this.add.ellipse(rx, 24, 32, 12, PALETTE.BRIGHT_RED, 0.72).setDepth(5200);
        rift.setStrokeStyle(2, PALETTE.BRIGHT_PURPLE, 1);
        this.tweens.add({ targets: rift, scaleX: 1.25, alpha: 0.95, duration: 600, yoyo: true, repeat: -1 });
        this.mapGroup.add(rift);
      });
    } else {
      if (mapId === 'ep2_praca_central') this.spawnAtmosphereAsh(0xa8c4e0, 12);
      AudioSystem.playMusic(this, 'calm');
    }

    (def.signs || []).forEach((s) => {
      const txt = UIBuilder.createText(this, s.x, s.y, s.text, {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 5000, scrollFactor: 1,
      });
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    this.entrances = def.entrances || [];
    this.transitionCooldownUntil = this.time.now + 380;

    // Marcadores visuais 16-bit sutis em todas as entradas e saídas
    this.entrances.forEach((ent) => {
      const cx = ent.x + ent.w / 2;
      const cy = ent.y + ent.h / 2;
      const pad = this.add.rectangle(cx, cy, Math.min(ent.w, 34), Math.min(ent.h, 16), PALETTE.BRIGHT_GOLD, 0.16).setDepth(4500);
      pad.setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 0.55);
      const arrow = ent.dir === 'up' ? '^' : ent.dir === 'down' ? 'v' : ent.dir === 'left' ? '<' : '>';
      const marker = UIBuilder.createText(this, cx, cy - 4, arrow, {
        color: PALETTE.BRIGHT_GOLD,
        originX: 0.5,
        depth: 4510,
        scrollFactor: 1,
      });
      this.tweens.add({
        targets: [pad, marker.main],
        alpha: { from: 0.35, to: 0.9 },
        duration: 750,
        yoyo: true,
        repeat: -1,
      });
      this.mapGroup.add(pad);
      this.mapGroup.add(marker.main);
      if (marker.shadow) this.mapGroup.add(marker.shadow);
    });

    (def.interactables || []).forEach((item) => {
      if (item.type === 'civil' && this.worldState.getCivilState(item.id) === 'FREED') return;
      if (item.type === 'cap3_trigger' && (!this.ep2.cofreDone || this.ep2.ep2Complete)) return;
      if (item.type === 'papel_codigo_cofre' && this.ep2.cofreCodigoEncontrado) return;

      let spr;
      if (item.type === 'civil') {
        const sh = this.add.ellipse(item.x, item.y + 1, 12, 5, 0x0f0e17, 0.35).setDepth(item.y - 2);
        this.mapGroup.add(sh);
        spr = this.add.sprite(item.x, item.y, 'npc_random', 0).setOrigin(0.5, 0.85).setTint(0x66ccff).setDepth(item.y);
        const aura = this.add.circle(item.x, item.y - 8, 12, PALETTE.CYAN, 0.28).setDepth(item.y + 1);
        this.mapGroup.add(aura);
        item._aura = aura;
        item._shadow = sh;
      } else if (item.type === 'boleto_rescue' && !this.ep2.boletoFreed) {
        spr = this.add.sprite(item.x, item.y, 'hero_boleto', 0).setScale(1.0).setOrigin(0.5, 0.85).setDepth(item.y);
      } else {
        spr = this.add.sprite(item.x, item.y, 'props_objects', item.frame ?? 6).setOrigin(0.5, 0.5).setDepth(item.y);
      }
      this.mapGroup.add(spr);
      this.interactables.push({ ...item, sprite: spr });
    });

    this.player.sprite.setPosition(spawnX, spawnY);
    this.player.setDirection(facing);
    if (this.player.allySprite) {
      this.player.allySprite.setPosition(spawnX - 18, spawnY + 6);
    }
    this.refreshHud();
    this.triggerMapEntryEvents(mapId);
  }

  async playScript(lines) {
    this.inCutscene = true;
    await this.watcher.playDialogue(lines);
    this.inCutscene = false;
  }

  // ===========================================================================
  // CUTSCENE INICIAL CINEMATOGRÁFICA: OS 7 PERSONAGENS ABRINDO E ENTRANDO NO PORTAL!
  // ===========================================================================
  async runPrologueCollapseCutscene() {
    this.inCutscene = true;
    this.player.setCutsceneLock(true);
    this.player.setVisible(false);

    const letterbox = CutsceneSystem.createLetterbox(this);
    const shakeEv = this.time.addEvent({
      delay: 360,
      loop: true,
      callback: () => this.cameras.main.shake(200, 0.0045),
    });

    // Instancia todos os 7 heróis no pátio do Sesc em colapso (com Dz usando a skin oficial!)
    const castSpecs = [
      { id: 'lima', key: 'marcelo_lima', x: 184, y: 152, dir: 'up' },
      { id: 'acerola', key: 'hero_acerola', x: 146, y: 144, dir: 'up' },
      { id: 'jason', key: 'hero_jason', x: 222, y: 144, dir: 'up' },
      { id: 'marya', key: 'hero_marya', x: 118, y: 132, dir: 'up' },
      { id: 'alves', key: 'hero_alves', x: 250, y: 132, dir: 'up' },
      { id: 'andrey', key: 'hero_andrey', x: 156, y: 112, dir: 'up' },
      { id: 'mv', key: 'hero_mv', x: 212, y: 112, dir: 'up' },
    ];

    const actors = {};
    const cleanupObjs = [];
    castSpecs.forEach((sp) => {
      const sh = this.add.ellipse(sp.x, sp.y + 1, 14, 6, 0x0f0e17, 0.42).setDepth(sp.y - 2);
      const spr = this.add.sprite(sp.x, sp.y, sp.key, 0).setOrigin(0.5, 0.85).setDepth(sp.y);
      if (this.anims.exists(`${sp.key}_up_idle`)) spr.play(`${sp.key}_up_idle`);
      actors[sp.id] = { spr, sh, key: sp.key };
      cleanupObjs.push(spr, sh);
    });

    // ATO 1: O Vigia apresenta o colapso + Jason, Acerola e Marya reagem ao pátio desmoronando
    await this.watcher.triggerWatcher('ep2_prologo_abertura');
    await this.watcher.playDialogue(EP2_PROLOGO_COLAPSO_INICIO);

    // ATO 2: Andrey e Mv avançam para estabilizar o portal azul-escuro no portão norte
    const portalX = 184;
    const portalY = 48;
    await Promise.all([
      CutsceneSystem.moveActor(this, actors.andrey.spr, 152, 86, 75, 'hero_andrey'),
      CutsceneSystem.moveActor(this, actors.mv.spr, 216, 86, 75, 'hero_mv'),
      CutsceneSystem.moveActor(this, actors.alves.spr, 224, 118, 70, 'hero_alves'),
    ]);
    actors.andrey.sh.setPosition(actors.andrey.spr.x, actors.andrey.spr.y + 1);
    actors.mv.sh.setPosition(actors.mv.spr.x, actors.mv.spr.y + 1);
    actors.alves.sh.setPosition(actors.alves.spr.x, actors.alves.spr.y + 1);

    // Feixes rúnico (Andrey) + laser sombrio (Mv) rasgando o vórtice
    const beams = this.add.graphics().setDepth(8490);
    beams.lineStyle(3, PALETTE.SKY_HORIZON, 0.95);
    beams.lineBetween(actors.andrey.spr.x, actors.andrey.spr.y - 12, portalX, portalY);
    beams.lineStyle(3, PALETTE.BRIGHT_PURPLE, 0.95);
    beams.lineBetween(actors.mv.spr.x, actors.mv.spr.y - 12, portalX, portalY);

    const riftOuter = this.add.ellipse(portalX, portalY, 10, 26, 0x1d4ed8, 0.92).setDepth(8500);
    riftOuter.setStrokeStyle(3, PALETTE.CYAN, 1);
    const riftCore = this.add.ellipse(portalX, portalY, 6, 16, 0x090d24, 0.95).setDepth(8501);
    cleanupObjs.push(beams, riftOuter, riftCore);

    AudioSystem.playUltimate(this);
    this.tweens.add({ targets: riftOuter, scaleX: 3.4, scaleY: 1.9, duration: 700, ease: 'Back.easeOut' });
    this.tweens.add({ targets: riftCore, scaleX: 2.8, scaleY: 1.6, duration: 700, ease: 'Back.easeOut' });
    await CutsceneSystem.wait(this, 650);

    await this.watcher.playDialogue(EP2_PROLOGO_ABRIR_FENDA);

    // Escudo dourado de Alves cobrindo a passagem
    const alvesShield = this.add.circle(actors.alves.spr.x, actors.alves.spr.y - 8, 22, PALETTE.BRIGHT_GOLD, 0.28).setDepth(8480);
    alvesShield.setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95);
    cleanupObjs.push(alvesShield);

    // Helper para animar cada personagem CORRENDO e PULANDO DENTRO DO PORTAL!
    const leapIntoPortal = async (actorObj) => {
      await CutsceneSystem.moveActor(this, actorObj.spr, portalX, portalY + 26, 130, actorObj.key);
      actorObj.sh.setVisible(false);
      AudioSystem.playDodge(this);
      await new Promise((resolve) => {
        this.tweens.add({
          targets: actorObj.spr,
          x: portalX,
          y: portalY - 6,
          scaleX: 0.15,
          scaleY: 0.15,
          alpha: 0,
          angle: 220,
          duration: 320,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            const flash = this.add.circle(portalX, portalY, 18, PALETTE.CYAN, 0.7).setDepth(8520);
            this.tweens.add({ targets: flash, scale: 1.8, alpha: 0, duration: 220, onComplete: () => flash.destroy() });
            resolve();
          },
        });
      });
    };

    // ATO 3: Os 6 companheiros correm e saltam fisicamente no portal!
    await leapIntoPortal(actors.jason);
    await leapIntoPortal(actors.acerola);
    await leapIntoPortal(actors.marya);
    beams.clear();
    await leapIntoPortal(actors.andrey);
    await leapIntoPortal(actors.mv);
    alvesShield.setVisible(false);
    await leapIntoPortal(actors.alves);

    // Dz (skin oficial) avança, olha uma última vez para o Sesc e salta no portal!
    await CutsceneSystem.moveActor(this, actors.lima.spr, portalX, portalY + 42, 85, 'marcelo_lima');
    if (this.anims.exists('marcelo_lima_down_idle')) actors.lima.spr.play('marcelo_lima_down_idle');
    await this.watcher.playDialogue(EP2_PROLOGO_SALTO_LIMA);

    if (this.anims.exists('marcelo_lima_up_walk')) actors.lima.spr.play('marcelo_lima_up_walk');
    await leapIntoPortal(actors.lima);

    // Implosão do Sesc atrás do portal + transição dimensional
    AudioSystem.playExplosion(this);
    this.cameras.main.shake(420, 0.018);
    this.cameras.main.flash(480, 140, 180, 255);
    await CutsceneSystem.wait(this, 520);

    shakeEv.remove();
    cleanupObjs.forEach((o) => o?.destroy?.());
    await letterbox.close();

    this.ep2.prologoConcluido = true;
    this.player.combatUnlocked = true;
    this.player.setVisible(true);
    this.player.setCutsceneLock(false);
    this.inCutscene = false;

    this.transitionToMap('ep2_praca_central', 184, 152, 'up');
  }

  async triggerMapEntryEvents(mapId) {
    if (mapId === 'ep2_sesc_patio' && !this.ep2.prologoConcluido) {
      await this.runPrologueCollapseCutscene();
    } else if (mapId === 'ep2_praca_central' && !this.ep2.pracaIntroSeen) {
      this.ep2.pracaIntroSeen = true;
      this.player.combatUnlocked = true;
      // Impacto da chegada pela fenda
      this.cameras.main.shake(220, 0.01);
      await this.playScript(EP2_CAP1_PRACA_INTRO);
      await this.watcher.triggerWatcher('ep2_bots_estase');
      AudioSystem.playMusic(this, 'battle');
      this.spawnWave('praca_bots', [
        new Bot_Medeiros_Batedor(this, 88, 72),
        new Bot_Medeiros_Batedor(this, 280, 72),
        new Bot_Medeiros_Batedor(this, 92, 148),
        new Bot_Medeiros_Batedor(this, 276, 148),
        new Bot_Medeiros_Atirador(this, 140, 48),
        new Bot_Medeiros_Atirador(this, 228, 48),
      ]);
    } else if (mapId === 'ep2_poco_caverna' && !this.ep2.pocoIntroSeen) {
      this.ep2.pocoIntroSeen = true;
      await this.playScript(EP2_POCO_INTRO);
      AudioSystem.playMusic(this, 'battle');
      this.spawnWave('poco_wave', [
        new Rastejador_Estatica(this, 100, 96),
        new Rastejador_Estatica(this, 276, 96),
        new Rastejador_Estatica(this, 192, 60),
      ]);
    } else if (mapId === 'ep2_mercado' && !this.ep2.mercadoIntroSeen) {
      this.ep2.mercadoIntroSeen = true;
      await this.playScript(EP2_MERCADO_INTRO);
      AudioSystem.playMusic(this, 'battle');
      this.spawnWave('mercado_wave', [
        new Bot_Medeiros_Atirador(this, 110, 64),
        new Bot_Medeiros_Atirador(this, 230, 130),
        new Bot_Medeiros_Batedor(this, 150, 96),
        new Bot_Medeiros_Batedor(this, 210, 96),
      ]);
    } else if (mapId === 'ep2_bairro_norte' && !this.ep2.casaLimaPortaoSeen) {
      this.ep2.casaLimaPortaoSeen = true;
      await this.playScript(EP2_CASA_LIMA_PORTAO);
    } else if (mapId === 'ep2_hospital' && !this.ep2.hospitalIntroSeen) {
      this.ep2.hospitalIntroSeen = true;
      await this.playScript(EP2_HOSPITAL_INTRO);
      AudioSystem.playMusic(this, 'battle');
      this.spawnWave('hospital_wave', [
        new Bot_Medeiros_Batedor(this, 116, 62),
        new Bot_Medeiros_Atirador(this, 256, 62),
        new Bot_Medeiros_Blindado(this, 184, 118),
      ]);
    } else if (mapId === 'ep2_prefeitura_saguao' && !this.ep2.prefeituraSaguaoSeen) {
      this.ep2.prefeituraSaguaoSeen = true;
      await this.playScript(EP2_CAP2_SAGUAO);
      AudioSystem.playMusic(this, 'battle');
      this.spawnWave('prefeitura_bots', [
        new Bot_Medeiros_Blindado(this, 132, 78),
        new Bot_Medeiros_Blindado(this, 244, 78),
        new Bot_Medeiros_Atirador(this, 184, 44),
      ]);
    } else if (mapId === 'ep2_prefeitura_sala' && !this.ep2.prefeitoDefeated) {
      await this.playScript(EP2_CAP2_SALA_PREFEITO_INTRO);
      await this.watcher.triggerWatcher('ep2_prefeito_dica');
      AudioSystem.playMusic(this, 'boss');
      this.spawnWave('prefeito_boss', [
        new MiniBoss_Prefeito(this, 184, 72),
      ]);
    } else if (mapId === 'ep2_praca_guerra' && !this.ep2.cap3Started) {
      this.ep2.cap3Started = true;
      await this.playScript(EP2_CAP3_VEX_INTRO);
      this.spawnWave('cap3_onda1', [
        new Bot_Medeiros_Batedor(this, 88, 72),
        new Bot_Medeiros_Atirador(this, 288, 72),
        new Bot_Medeiros_Blindado(this, 184, 152),
        new Bot_Medeiros_Batedor(this, 184, 44),
      ]);
    }
  }

  spawnWave(tag, list) {
    this.battleTag = tag;
    this.inBattle = true;
    list.forEach((e) => {
      this.physics.add.collider(e.sprite, this.wallBodies);
      this.enemies.push(e);
    });
  }

  spawnVexMinions() {
    const m1 = new Criaturas_Fendas(this, 84, 104);
    const m2 = new Criaturas_Fendas(this, 292, 104);
    this.physics.add.collider(m1.sprite, this.wallBodies);
    this.physics.add.collider(m2.sprite, this.wallBodies);
    this.enemies.push(m1, m2);
    this.inBattle = true;
    UIBuilder.showToast(this, 'Criaturas das Fendas! Use Marya [4]+[V] Descarga Voltaica!', 0x66f0ff, 48);
  }

  onVexReadyForUltimate() {
    this.party.teamEnergy = 100;
    this.refreshHud();
    this.watcher.triggerWatcher('ep2_vex_ult_finish', { force: true });
    UIBuilder.showToast(this, 'ENERGIA 100%! PRESSIONE [R] ULTIMATE COLETIVA!', PALETTE.BRIGHT_GOLD, 50);
  }

  onSpecialUsedInWorld(kind, pos) {
    if (this.currentMapId !== 'ep2_prefeitura_porao' || this.ep2.boletoFreed) return;
    if (kind === 'andrey_hack' && !this.ep2.boletoPuzzleAndrey) {
      const panel = this.interactables.find((i) => i.type === 'boleto_panel_andrey');
      if (panel && Phaser.Math.Distance.Between(pos.x, pos.y, panel.x, panel.y) <= 72) {
        this.ep2.boletoPuzzleAndrey = true;
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Andrey hackeou o painel! Agora absorva a carga com Marya [4]!', PALETTE.SKY_HORIZON, 48);
        this.checkBoletoCellUnlock();
      }
    } else if (kind === 'marya_electric' && !this.ep2.boletoPuzzleMarya) {
      const cap = this.interactables.find((i) => i.type === 'boleto_charge_marya');
      if (cap && Phaser.Math.Distance.Between(pos.x, pos.y, cap.x, cap.y) <= 84) {
        this.ep2.boletoPuzzleMarya = true;
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Marya absorveu a sobrecarga elétrica!', 0x66f0ff, 48);
        this.checkBoletoCellUnlock();
      }
    }
  }

  async checkBoletoCellUnlock() {
    if (!this.ep2.boletoFreed && this.ep2.boletoPuzzleAndrey && this.ep2.boletoPuzzleMarya) {
      this.ep2.boletoFreed = true;
      this.party.unlockBoleto();
      this.cameras.main.flash(260, 120, 255, 140);
      const cellNpc = this.interactables.find((i) => i.type === 'boleto_rescue');
      if (cellNpc?.sprite?.active) {
        await CutsceneSystem.moveActor(this, cellNpc.sprite, 152, 76, 110, 'hero_boleto');
      }
      await this.playScript(EP2_CAP2_BOLETO_LIVRE);
      await this.watcher.triggerWatcher('ep2_boleto_unlock');
      if (cellNpc?.sprite?.active) cellNpc.sprite.destroy();
      this.refreshHud();
    }
  }

  async onWaveCleared(tag) {
    this.inBattle = false;
    this.battleTag = null;
    this.worldState.markSectorCleared(tag, 1);
    if (this.currentMapId !== 'ep2_praca_guerra') {
      AudioSystem.playMusic(this, 'calm');
    }

    if (tag === 'praca_bots') {
      this.ep2.pracaBotsDone = true;
      UIBuilder.showToast(this, 'Cargas de Estática coletadas! Use [E] nos 3 Civis Congelados!', PALETTE.CYAN, 48);
    } else if (tag === 'poco_wave') {
      this.ep2.pocoWaveDone = true;
      UIBuilder.showToast(this, 'Caverna limpa! Liberte os 2 Civis e pegue o 1º Cristal!', PALETTE.CYAN, 48);
    } else if (tag === 'mercado_wave') {
      this.ep2.mercadoWaveDone = true;
      UIBuilder.showToast(this, 'Mercado limpo! Liberte os 3 Civis e pegue os Suprimentos!', PALETTE.CYAN, 48);
    } else if (tag === 'hospital_wave') {
      this.ep2.hospitalWaveDone = true;
      UIBuilder.showToast(this, 'Hospital limpo! Liberte os 2 Civis e pegue o Upgrade de Marya!', 0x66f0ff, 48);
    } else if (tag === 'prefeitura_bots') {
      this.ep2.prefeituraBotsDone = true;
      UIBuilder.showToast(this, 'Saguão limpo! Liberte os 4 Civis e desça ao Porão (Direita)!', PALETTE.BRIGHT_GOLD, 48);
    } else if (tag === 'prefeito_boss') {
      this.ep2.prefeitoDefeated = true;
      await this.playScript(EP2_CAP2_PREFEITO_LIVRE);
    } else if (tag === 'cap3_onda1') {
      this.ep2.cap3Onda1Done = true;
      UIBuilder.showToast(this, 'Liberte os 7 Civis e ative o Escudo no Coreto [E]!', PALETTE.BRIGHT_GOLD, 48);
    } else if (tag === 'cap3_transmissores') {
      this.timerEndAt = 0;
      this.ep2.transmissoresDone = true;
      await this.playScript(EP2_CAP3_VEX_DUELO_INTRO);
      await this.watcher.triggerWatcher('ep2_vex_fases');
      this.spawnWave('cap3_vex_boss', [
        new BossAI_GeneralVex(this, 184, 66),
      ]);
    } else if (tag === 'cap3_vex_boss') {
      this.ep2.vexDefeated = true;
      this.ep2.ep2Complete = true;
      SaveSystem.markEpisodeComplete(2);
      this.syncSaveState();
      await this.playEndingAndPostCredits();
    }
    this.refreshHud();
  }

  async playEndingAndPostCredits() {
    this.inCutscene = true;
    const letterbox = CutsceneSystem.createLetterbox(this);
    AudioSystem.playExplosion(this);
    this.cameras.main.shake(450, 0.015);
    this.cameras.main.flash(500, 255, 45, 65);

    await this.watcher.playDialogue(EP2_CAP3_VEX_COLAPSO);

    // Cena Pós-Créditos em tela escura dramática (O Trono de Santina)
    const darkBg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x090412, 0.96).setOrigin(0, 0).setScrollFactor(0).setDepth(10900);
    await this.watcher.playDialogue(EP2_POS_CREDITOS_SANTINA);
    darkBg.destroy();
    await letterbox.close();

    await this.watcher.triggerWatcher('ep2_encerramento');
    this.inCutscene = false;
    this.syncSaveState();
    SaveSystem.persist(this.saveState);
    this.showEpisodeCompleteOverlay();
  }

  findNearestInteract() {
    let best = null;
    let bestDist = 32;
    this.interactables.forEach((it) => {
      if (!it.sprite?.active) return;
      const d = Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, it.x, it.y);
      if (d < bestDist) {
        bestDist = d;
        best = it;
      }
    });
    return best;
  }

  async handleInteract(item) {
    if (this.inBattle && item.type !== 'ativar_escudo') {
      const msg = item.type === 'civil'
        ? 'Elimine TODOS os inimigos do setor para coletar Cargas de Estática!'
        : 'Derrote os inimigos do setor primeiro!';
      UIBuilder.showToast(this, msg, PALETTE.BRIGHT_RED, 48);
      return;
    }

    switch (item.type) {
      case 'lore':
        await this.playScript([{ speaker: 'O Vigia', text: item.text }]);
        break;

      case 'civil':
        if (this.worldState.freeCivil(item.id)) {
          AudioSystem.playConfirm(this);
          item.sprite.destroy();
          item._aura?.destroy?.();
          item._shadow?.destroy?.();
          UIBuilder.showToast(
            this,
            `Civil libertado da estase! (${this.worldState.getCivilsCount()}/25)`,
            PALETTE.CYAN,
            48
          );
          if (item.isJoaquim && !this.ep2.seuJoaquimFreed) {
            this.ep2.seuJoaquimFreed = true;
            await this.playScript(EP2_CAP1_SEU_JOAQUIM);
          }
          this.refreshHud();
        }
        break;

      case 'heal_shelter':
        this.party.fullHealSquad();
        AudioSystem.playPotion(this);
        await this.playScript(EP2_IGREJA_ABRIGO);
        this.refreshHud();
        break;

      case 'poco_entrada':
        if (!this.ep2.limaRopeDrawn) {
          if (this.player.getActiveHero().id !== 'lima') {
            await this.watcher.triggerWatcher('ep2_poco_corda');
            this.player.switchHero(0, { force: true });
          }
          this.ep2.limaRopeDrawn = true;
          await this.playScript(EP2_POCO_CORDA);
        }
        this.transitionToMap('ep2_poco_caverna', 184, 48, 'down');
        break;

      case 'cristal_1':
        if (!this.ep2.pocoDone) {
          this.ep2.pocoDone = true;
          this.worldState.collectCrystal('c1');
          this.worldState.grantPotions(1, this.party);
          await this.playScript(EP2_POCO_INSCRICAO);
          this.refreshHud();
        }
        break;

      case 'mercado_reward':
        if (!this.ep2.mercadoDone) {
          this.ep2.mercadoDone = true;
          this.ep2.acerolaUpgrade = true;
          this.worldState.grantPotions(3, this.party);
          this.party.applyAcerolaDefenseUpgrade();
          await this.playScript(EP2_MERCADO_FIM);
          this.refreshHud();
        }
        break;

      case 'lima_diario':
        if (!this.ep2.casaLimaDone) {
          this.ep2.casaLimaDone = true;
          this.worldState.collectDocument('d1');
          await this.playScript(EP2_CASA_LIMA_DIARIO);
          this.refreshHud();
        }
        break;

      case 'hospital_potions':
        if (!this.ep2.hospitalPotionsTaken) {
          this.ep2.hospitalPotionsTaken = true;
          this.ep2.maryaUpgrade = true;
          this.worldState.grantPotions(3, this.party);
          this.party.applyMaryaElectricUpgrade();
          await this.playScript(EP2_HOSPITAL_REWARD);
          this.refreshHud();
        }
        break;

      case 'professora_quest':
        if (!this.ep2.avenidaProfessoraDone) {
          this.ep2.avenidaProfessoraDone = true;
          this.worldState.collectCrystal('c3');
          this.worldState.collectDocument('d4');
          await this.playScript(EP2_AVENIDA_SUL_PROFESSORA);
          this.refreshHud();
        }
        break;

      case 'boleto_rescue':
        if (!this.ep2.boletoFreed) {
          await this.playScript(EP2_CAP2_PORAO_ENCONTRO);
          await this.watcher.triggerWatcher('ep2_boleto_puzzle');
        }
        break;

      case 'boleto_panel_andrey':
        if (this.ep2.boletoFreed) return;
        if (this.player.getActiveHero().id !== 'andrey') {
          UIBuilder.showToast(this, 'Troque para Andrey [6] para hackear o painel eletrônico!', PALETTE.SKY_HORIZON, 48);
          return;
        }
        if (!this.ep2.boletoPuzzleAndrey) {
          this.ep2.boletoPuzzleAndrey = true;
          AudioSystem.playConfirm(this);
          UIBuilder.showToast(this, 'Painel hackeado por Andrey! Agora use Marya [4] na carga elétrica!', PALETTE.SKY_HORIZON, 48);
          await this.checkBoletoCellUnlock();
        }
        break;

      case 'boleto_charge_marya':
        if (this.ep2.boletoFreed) return;
        if (this.player.getActiveHero().id !== 'marya') {
          UIBuilder.showToast(this, 'Troque para Marya [4] para absorver a carga elétrica!', 0x66f0ff, 48);
          return;
        }
        if (!this.ep2.boletoPuzzleMarya) {
          this.ep2.boletoPuzzleMarya = true;
          AudioSystem.playConfirm(this);
          UIBuilder.showToast(this, 'Carga elétrica absorvida por Marya!', 0x66f0ff, 48);
          await this.checkBoletoCellUnlock();
        }
        break;

      case 'galeria_cristal2':
        if (!this.ep2.galeriaDone) {
          this.ep2.galeriaDone = true;
          this.worldState.collectCrystal('c2');
          await this.playScript(EP2_CAP2_GALERIA_SIMBOLO);
          this.refreshHud();
        }
        break;

      case 'papel_codigo_cofre':
        if (!this.ep2.cofreCodigoEncontrado) {
          this.ep2.cofreCodigoEncontrado = true;
          AudioSystem.playConfirm(this);
          item.sprite?.destroy?.();
          await this.playScript(EP2_CAP2_PAPEL_CODIGO);
          this.refreshHud();
        }
        break;

      case 'cofre_prefeito':
        if (!this.ep2.cofreDone) {
          if (!this.ep2.cofreCodigoEncontrado) {
            AudioSystem.playCancel(this);
            await this.playScript(EP2_CAP2_COFRE_TRANCADO);
            return;
          }
          await this.openPrefeitoSafePrompt();
        } else {
          UIBuilder.showToast(this, 'O Cofre do Prefeito já foi aberto!', PALETTE.CYAN, 48);
        }
        break;

      case 'cap3_trigger':
        if (!this.worldState.hasAllCrystals()) {
          UIBuilder.showToast(
            this,
            `Colete os 3 Cristais do Escudo (${this.worldState.getCrystalsCount()}/3): Poço, Galeria e Av. Sul!`,
            PALETTE.ORANGE,
            52
          );
          return;
        }
        this.transitionToMap('ep2_praca_guerra', 184, 152, 'up');
        break;

      case 'ativar_escudo':
        if (!this.ep2.escudoAtivado && !this.inBattle) {
          this.ep2.escudoAtivado = true;
          this.cameras.main.flash(320, 80, 180, 255);
          const dome = this.add.circle(184, 104, 148, PALETTE.CYAN, 0.12).setDepth(5100);
          dome.setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.8);
          this.mapGroup.add(dome);

          await this.playScript(EP2_CAP3_ESCUDO_ATIVO);
          await this.watcher.triggerWatcher('ep2_transmissores_dica');
          this.startTransmittersPhase();
        }
        break;

      default:
        break;
    }
  }

  startTransmittersPhase() {
    this.timerEndAt = this.time.now + 60000;
    this.party.addEnergy(50);
    this.refreshHud();
    this.spawnWave('cap3_transmissores', [
      new TransmissorFugaTarget(this, 60, 52),
      new TransmissorFugaTarget(this, 316, 52),
      new TransmissorFugaTarget(this, 60, 160),
      new TransmissorFugaTarget(this, 316, 160),
    ]);
  }

  async openPrefeitoSafePrompt() {
    this.inCutscene = true;
    let choice = 'cancel';
    try {
      choice = await DialogSystem.askChoice(
        this,
        {
          speaker: 'Cofre do Prefeito',
          text: 'Você está com o papel anotado (13-7-1). Selecione a combinação correta:',
          color: PALETTE.BRIGHT_GOLD,
          portraitSheet: 'portraits_ep1',
          portrait: 10,
        },
        [
          { id: 'wrong1', label: '07-13-9' },
          { id: 'correct', label: '13-7-1' },
          { id: 'wrong2', label: '19-9-1' },
          { id: 'cancel', label: 'Voltar' },
        ]
      );
    } finally {
      this.inCutscene = false;
    }

    if (choice === 'correct') {
      this.ep2.cofreDone = true;
      this.worldState.collectDocument('d2');
      this.worldState.collectDocument('d3');
      AudioSystem.playConfirm(this);
      await this.playScript(EP2_CAP2_COFRE_PREFEITO);
      this.refreshHud();
    } else if (choice !== 'cancel') {
      AudioSystem.playCancel(this);
      UIBuilder.showToast(this, 'Código incorreto! Confira o papel da Galeria Oeste (13-7-1).', PALETTE.BRIGHT_RED, 48);
    }
  }

  syncSaveState() {
    const active = this.player.getActiveHero();
    this.ep2.partyState = this.party.serialize();
    this.saveState.hp = active.hp;
    this.saveState.maxHp = active.maxHp;
    this.saveState.potions = this.party.potions;
    this.saveState.ultimate = Math.floor(this.party.teamEnergy);
    this.saveState.position = {
      x: Math.round(this.player.sprite.x),
      y: Math.round(this.player.sprite.y),
    };
  }

  showDocumentsJournal() {
    const docs = this.worldState.getUnlockedDocuments();
    if (docs.length === 0) {
      UIBuilder.showToast(this, 'Nenhum Documento do Arquiteto encontrado ainda (0/4).', PALETTE.ORANGE, 48);
      return;
    }
    this.togglePause();
    const pages = docs.map((doc) => ({
      speaker: doc.title,
      text: `[${doc.location}] ${doc.body}`,
    }));
    this.playScript(pages);
  }

  showEpisodeCompleteOverlay() {
    if (this.worldState.getCrystalsCount() >= 3 || this.worldState.getCivilsCount() >= 15) {
      SaveSystem.unlockGoodEndingAndVigia?.();
    }
    const d = 11500;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.88).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 140, 38, 280, 162, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 1 });
    panel.setScrollFactor?.(0);
    const t1 = UIBuilder.createText(this, centerX(), 52, 'FIM DO EPISÓDIO 2', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 68, 'ACRELÂNDIA: CINZAS E ESTÁTICA', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 88, `Civis Resgatados: ${this.worldState.getCivilsCount()}/25`, { color: PALETTE.WHITE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 102, `Cristais: ${this.worldState.getCrystalsCount()}/3  •  Docs: ${this.worldState.getDocumentsCount()}/4`, { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 118, 'O SESC VIROU CINZAS. OS 8 HERÓIS PARTEM PARA SANTINA.', { color: PALETTE.ORANGE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t6 = UIBuilder.createText(this, centerX(), 134, 'PRÓXIMO: EP. 3 — O ESPELHO DO ARANHAVERSO', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'ep3', label: 'JOGAR EPISÓDIO 3', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 68,
        startY: 156,
        spacingY: 17,
        hitWidth: 136,
        depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'ep3') {
            SaveSystem.startEpisode3FromCurrent();
            this.scene.start('Ep3AranhaversoScene');
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );
    this.endOverlayObjects = [bg, panel, t1, t2, t3, t4, t5, t6, menu];
  }

  // ===========================================================================
  // MENU DE PAUSA 16-BIT (IDÊNTICO AO PADRÃO DE 2 COLUNAS DO EPISÓDIO 1)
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

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.74)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d)
      .setInteractive();

    const topW = 396;
    const topH = 122;
    const topX = Math.round(centerX() - topW / 2);
    const topY = 14;
    const midX = topX + 206;

    const topPanel = UIBuilder.drawPanel(this, topX, topY, topW, topH, {
      borderColor: PALETTE.CYAN,
      depth: d + 1,
    });
    const title = UIBuilder.createText(this, centerX(), topY + 3, 'EPISÓDIO 2 — ESQUADRÃO & DIÁRIO', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 3,
    });

    const hero = this.player.getActiveHero();
    const portrait = this.add
      .sprite(topX + 22, topY + 32, 'portraits_ep1', hero.portraitFrame ?? 0)
      .setScale(0.95)
      .setScrollFactor(0)
      .setDepth(d + 3);

    const wpnTxt = UIBuilder.createText(this, topX + 44, topY + 18, `[${hero.slot}] ${hero.name}`, {
      color: hero.color,
      depth: d + 3,
    });
    const hpTxt = UIBuilder.createText(this, topX + 44, topY + 30, `HP ${hero.hp}/${hero.maxHp}  EN ${Math.floor(this.party.teamEnergy)}%`, {
      color: PALETTE.WHITE,
      depth: d + 3,
    });
    const spTxt = UIBuilder.createText(this, topX + 44, topY + 42, `[V] ${hero.specialName}`, {
      color: PALETTE.BRIGHT_GOLD,
      depth: d + 3,
    });

    // Grade clicável dos 8 personagens [1..8] (mesmo padrão do Episódio 1)
    const squadObjs = [];
    this.party.members.forEach((m, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const sx = topX + 8 + col * 48;
      const sy = topY + 58 + row * 24;
      const isActive = idx === this.party.activeIndex;
      const box = this.add.rectangle(sx, sy, 45, 21, isActive ? 0x1e3a5f : 0x0d1326, 0.92)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 2);
      box.setStrokeStyle(1, isActive ? PALETTE.BRIGHT_GOLD : m.unlocked ? PALETTE.CYAN : PALETTE.DARK_SLATE, 0.9);
      const lbl = UIBuilder.createText(this, sx + 3, sy + 2, `[${m.slot}]${m.shortName.slice(0, 5)}`, {
        color: m.unlocked ? (isActive ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE) : PALETTE.DARK_SLATE,
        depth: d + 3,
      });
      const hpMini = UIBuilder.createText(this, sx + 3, sy + 11, m.unlocked ? `${m.hp}HP` : 'LOCK', {
        color: m.unlocked ? PALETTE.LIME : PALETTE.DARK_SLATE,
        depth: d + 3,
      });
      if (m.unlocked) {
        const z = this.add.zone(sx, sy, 45, 21).setOrigin(0, 0).setScrollFactor(0).setDepth(d + 6).setInteractive({ useHandCursor: true });
        z.on('pointerdown', () => {
          this.player.switchHero(idx);
          this.togglePause();
          this.togglePause();
        });
        squadObjs.push(z);
      }
      squadObjs.push(box, lbl, hpMini);
    });

    const objLine = UIBuilder.createText(this, topX + 8, topY + 108, this.worldState.getObjectiveSummary(), {
      color: 0xdbeeff,
      depth: d + 3,
    });

    // Coluna Direita: Inventário, Coletáveis & Upgrades
    const rightHdr = UIBuilder.createText(this, midX + 6, topY + 16, 'INVENTÁRIO & PROGRESSO', {
      color: PALETTE.BRIGHT_GOLD,
      depth: d + 3,
    });
    const potLbl = UIBuilder.createText(this, midX + 8, topY + 32, `POÇÃO (+50% HP)   x${this.party.potions}`, {
      color: this.party.potions > 0 ? PALETTE.LIME : PALETTE.MID_SLATE,
      depth: d + 3,
    });
    const potZone = this.add.zone(midX + 6, topY + 30, 175, 14).setOrigin(0, 0).setScrollFactor(0).setDepth(d + 6).setInteractive({ useHandCursor: this.party.potions > 0 });
    potZone.on('pointerdown', () => {
      if (this.player.usePotion()) {
        this.togglePause();
        this.togglePause();
      }
    });

    const prog1 = UIBuilder.createText(this, midX + 8, topY + 48, `Civis em Estase: ${this.worldState.getCivilsCount()}/25`, { color: PALETTE.CYAN, depth: d + 3 });
    const prog2 = UIBuilder.createText(this, midX + 8, topY + 61, `Cristais do Escudo: ${this.worldState.getCrystalsCount()}/3`, { color: PALETTE.BRIGHT_GOLD, depth: d + 3 });
    const prog3 = UIBuilder.createText(this, midX + 8, topY + 74, `Docs do Arquiteto: ${this.worldState.getDocumentsCount()}/4`, { color: PALETTE.WHITE, depth: d + 3 });
    const upgList = [];
    if (this.party.acerolaDefenseUpgrade) upgList.push('Acerola+DEF');
    if (this.party.maryaElectricUpgrade) upgList.push('Marya+VOLT');
    if (this.party.boletoUnlocked) upgList.push('Sinergia[T]');
    const prog4 = UIBuilder.createText(this, midX + 8, topY + 90, upgList.length ? `UP: ${upgList.join(' ')}` : 'UP: Explore Acrelândia', {
      color: PALETTE.LIME,
      depth: d + 3,
    });

    const botW = 196;
    const botH = 88;
    const botX = Math.round(centerX() - botW / 2);
    const botY = topY + topH + 5;
    const botPanel = UIBuilder.drawPanel(this, botX, botY, botW, botH, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: d + 1,
    });

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'resume', label: 'CONTINUAR [ESC/TAB]', enabled: true },
        { id: 'journal', label: 'DIÁRIO DO ARQUITETO', tag: `${this.worldState.getDocumentsCount()}/4`, enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'controls', label: 'CONTROLES', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: botX + 18,
        startY: botY + 7,
        spacingY: 15,
        hitWidth: botW - 26,
        depth: d + 5,
        onSelect: (opt) => {
          if (opt.id === 'journal') {
            this.showDocumentsJournal();
          } else if (opt.id === 'save') {
            this.syncSaveState();
            SaveSystem.persist(this.saveState);
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Episódio 2 salvo!', PALETTE.LIME, 48);
            this.togglePause();
          } else if (opt.id === 'controls') {
            this.syncSaveState();
            SaveSystem.persist(this.saveState);
            this.togglePause();
            this.scene.start('ControlsScene', { returnTo: 'Ep2AcrelandiaScene' });
          } else if (opt.id === 'title') {
            this.scene.start('TitleScene');
          } else {
            this.togglePause();
          }
        },
      }
    );

    this.pauseObjects = [
      backdrop, topPanel, title, portrait, wpnTxt, hpTxt, spTxt,
      ...squadObjs, objLine, rightHdr, potLbl, potZone, prog1, prog2, prog3, prog4,
      botPanel, menu,
    ];
  }

  update(time, delta) {
    if (GamepadSystem.justPressed('start') || (this.isPaused && GamepadSystem.justPressed('cancel'))) {
      GamepadSystem.consumeAction('cancel');
      this.togglePause();
    }
    const dtSec = delta / 1000;
    this.updateParallax(delta);

    this.ashParticles.forEach((p) => {
      p.x += p._vx * dtSec;
      p.y += p._vy * dtSec;
      if (p.y > GAME_HEIGHT) { p.y = 24; p.x = Phaser.Math.Between(0, GAME_WIDTH); }
      if (p.x < 0) p.x = GAME_WIDTH;
    });

    if (this.isPaused || this.inCutscene || this.isTransitioning || this.watcher.isBusy() || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    const allDown = this.party.members.filter((m) => m.unlocked).every((m) => m.hp <= 0);
    if (allDown) {
      this.party.fullHealSquad();
      UIBuilder.showToast(this, 'O esquadrão se reagrupa e volta à luta!', PALETTE.BRIGHT_GOLD, 48);
      this.refreshHud();
    }

    const activeEnemies = this.enemies.filter((e) => e.alive);
    this.player.update(time, this.keys, activeEnemies, this.projectiles);
    activeEnemies.forEach((e) => e.update(time, this.player));

    if (this.inBattle && activeEnemies.length === 0 && this.battleTag) {
      this.onWaveCleared(this.battleTag);
    }

    if (this.battleTag === 'cap3_transmissores' && this.timerEndAt > 0 && time >= this.timerEndAt) {
      UIBuilder.showToast(this, 'Tempo esgotado! Reiniciando ataque aos 4 Transmissores (60s)!', PALETTE.BRIGHT_RED, 52);
      this.enemies.forEach((e) => { e.hpBarGfx?.destroy?.(); e.sprite?.destroy?.(); });
      this.enemies = [];
      this.startTransmittersPhase();
    }

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.sprite?.active || time - p.bornAt > 2600) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }
      p.sprite.x += p.vx * dtSec;
      p.sprite.y += p.vy * dtSec;

      if (!p.fromPlayer && !p.reflected) {
        if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.sprite.x, this.player.sprite.y - 6) <= 14) {
          this.player.takeDamage(p.damage);
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      } else {
        const hit = activeEnemies.find((e) => Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.sprite.x, e.sprite.y - 6) <= 22);
        if (hit) {
          const mult = p.reflected ? 2 : 1;
          hit.takeDamage(p.damage * mult, 0, 0, 80, p.reflected, p.reflected ? 'heavy_break' : (p.tag || 'ranged'));
          if (p.applyMagicDebuff) hit.applyMagicDebuff(8000);
          this.party.addEnergy(6);
          this.refreshHud();
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }

    if (!this.inBattle && time >= (this.transitionCooldownUntil || 0)) {
      const hitDoor = this.entrances.find((d) =>
        this.player.sprite.x >= d.x && this.player.sprite.x <= d.x + d.w &&
        this.player.sprite.y >= d.y && this.player.sprite.y <= d.y + d.h
      );
      if (hitDoor) {
        if (hitDoor.targetMap === 'ep2_prefeitura_sala' && !this.ep2.boletoFreed) {
          if (!this._lastDoorWarnAt || time > this._lastDoorWarnAt) {
            this._lastDoorWarnAt = time + 2000;
            UIBuilder.showToast(this, 'Porta trancada por senha! Desça ao Porão (Direita) e liberte Boleto!', PALETTE.ORANGE, 48);
          }
          this.player.sprite.y = Math.max(this.player.sprite.y, hitDoor.y + hitDoor.h + 4);
          return;
        }
        this.transitionToMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
        return;
      }
    }

    const near = this.findNearestInteract();
    const prefeitoBoss = this.battleTag === 'prefeito_boss'
      ? activeEnemies.find((e) => typeof e.getGuideText === 'function')
      : null;

    if (prefeitoBoss) {
      this.promptBg.setVisible(true);
      this.promptText.setText(prefeitoBoss.getGuideText()).setVisible(true);
    } else if (near) {
      this.promptBg.setVisible(true);
      this.promptText.setText(near.prompt).setVisible(true);
    } else if (this.timerEndAt > time) {
      const secs = Math.ceil((this.timerEndAt - time) / 1000);
      this.promptBg.setVisible(true);
      this.promptText.setText(`DESTRUA OS 4 TRANSMISSORES: ${secs}s! [T] SINERGIA`).setVisible(true);
    } else {
      this.promptBg.setVisible(false);
      this.promptText.setVisible(false);
    }

    const interact = Phaser.Input.Keyboard.JustDown(this.keys.e)
      || Phaser.Input.Keyboard.JustDown(this.keys.enter)
      || GamepadSystem.justPressed('confirm');

    // Ação contextual intuitiva [E] na batalha do Prefeito Corrompido!
    if (interact && prefeitoBoss && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      if (prefeitoBoss.bossState === 'PUPPET_SHIELDED') {
        const intact = prefeitoBoss.wallCrystals
          .filter((c) => c.intact)
          .sort((a, b) => Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, a.x, a.y) - Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, b.x, b.y));
        const targetCrystal = intact[0];
        if (targetCrystal && Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, targetCrystal.x, targetCrystal.y) <= 145) {
          if (this.player.getActiveHero().id !== 'boleto') this.player.switchHero(7, { force: true });
          this.player.animateBoletoElasticArmToPoint(targetCrystal.x, targetCrystal.y, { dual: true });
          prefeitoBoss.pullCrystal(targetCrystal, 48);
          return;
        }
        UIBuilder.showToast(this, 'Aproxime-se de um cristal roxo na parede norte e aperte [E] ou [Z]!', PALETTE.LIME, 48);
        return;
      }
      if (prefeitoBoss.bossState === 'PURIFIABLE') {
        if (this.player.getActiveHero().id !== 'alves') this.player.switchHero(4, { force: true });
        this.player.performSpecial(time, activeEnemies);
        return;
      }
    }

    if (interact && near && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      this.isInteracting = true;
      this.handleInteract(near).finally(() => { this.isInteracting = false; });
    }
  }
}

wrapCutscenes(Ep2AcrelandiaScene.prototype, ['runPrologueCollapseCutscene', 'playEndingAndPostCredits']);
