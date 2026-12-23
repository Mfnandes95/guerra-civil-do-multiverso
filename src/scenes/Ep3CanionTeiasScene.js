/**
 * Ep3CanionTeiasScene: Cena oficial completa do EPISÓDIO 3 — CÂNION DAS TEIAS (v2.0 — 21 Cenas Canônicas).
 * - 7 Mapas Verticais (Mirante, Viaduto, Fenda do Refúgio Hub, 3 Pilares do Medo, Pináculo das Teias)
 * - Lipe, o Mago [7] jogável (Cena 02) + Retorno de Boleto [8] com 7ª Ponta e Gato Siamês (Cena 05)
 * - 4 Missões Secundárias Opcionais (O Gato nas Alturas, Folhas Cinzentas, Eco na Linha, Treino de Convicção)
 * - Chefe Final: Mv — Comandante da Vanguarda (3 Fases, 2800 HP) com Queda das Máscaras (Marya-Energia + Dz-Aranha),
 *   QTE "ESSA BOLA NÃO PASSA!" (Jason), Revolta das Peças, Coroa de 7 Pontas e 3 Pós-Créditos!
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP3_CANION_MAPS, TILE_SIZE_EP3C, EP3C_SOLID_TILES } from '../data/maps/ep3CanionMaps.js';
import {
  EP3C_VIGIA_PRESETS,
  EP3C_CENA01_VIGIA_ABISMO,
  EP3C_CENA02_LIPE_JOGAVEL,
  EP3C_CENA03_PATRULHA_VIADUTO,
  EP3C_CENA04_SENTINELA_TEIAS_INTRO,
  EP3C_CENA04_RESGATE_BOLETO,
  EP3C_CENA05_BOLETO_GATO,
  EP3C_CENA06_FOGUEIRA_FERIDA,
  EP3C_CENA07_PILAR_NORTE_INTRO,
  EP3C_CENA07_PILAR_NORTE_FIM,
  EP3C_CENA08_PILAR_OESTE_INTRO,
  EP3C_CENA08_PILAR_OESTE_FIM,
  EP3C_CENA09_PILAR_LESTE_INTRO,
  EP3C_CENA09_PILAR_LESTE_FIM,
  EP3C_CENA10_COMANDANTE_MV,
  EP3C_CENA11_PONTE_PARTIDA,
  EP3C_CENA12_SUBIDA_PINACULO,
  EP3C_CENA13_COROA_SETE_PONTAS,
  EP3C_CENA14_BOSS_INTRO,
  EP3C_CENA14_FASE1_MARYA_REVELACAO,
  EP3C_CENA14_FASE2_DZ_REVELACAO,
  EP3C_CENA14_FASE3_REVOLTA,
  EP3C_CENA15_EXTRACAO_MV,
  EP3C_CENA16_UNIVERSO_SALVO,
  EP3C_CENA17_ALIANCA_MULTIVERSO,
  EP3C_CENA18_VIGIA_ENCERRAMENTO,
  EP3C_CENA19_POS_RACHADURA,
  EP3C_CENA20_POS_ARQUITETO,
  EP3C_CENA21_POS_SANTINA,
  EP3C_SIDE1_GATO_INTRO,
  EP3C_SIDE1_GATO_FIM,
  EP3C_SIDE2_FOLHAS_FIM,
  EP3C_SIDE3_ECO_FIM,
  EP3C_SIDE4_CONVICCAO_FIM,
  EP3C_MV_CUTSCENE_PILAR1,
  EP3C_MV_CUTSCENE_PILAR2,
  EP3C_PRACA_VANGUARDA_INTRO,
  EP3C_RAMPA_PINACULO_INTRO,
} from '../data/scriptEp3Canion.js';
import { PlayerEp3 } from '../entities/PlayerEp3.js';
import {
  Caca_Frota_Arquiteto,
  Bot_Vanguarda_Assalto,
  Bot_Vanguarda_Atirador,
  Bot_Vanguarda_Pesado,
  Sentinela_Teias,
  Sentinela_Alta_Tensao,
  Sentinela_Holograma,
  Sentinela_Manopla,
  Sentinela_Tribunal,
  Sentinela_Espada,
  Boss_Mv_Vanguarda,
} from '../entities/Ep3CanionEnemies.js';
import { AranhaversoRenderer } from '../systems/AranhaversoRenderer.js';
import { Ep3CanionRenderer } from '../systems/Ep3CanionRenderer.js';
import { AtmosphereSystem } from '../systems/AtmosphereSystem.js';
import { ObjectiveCompass } from '../systems/ObjectiveCompass.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AUDIO_EVENTS } from '../systems/MultiverseAudioManager.js';
import { preloadEpisode3Background } from '../systems/Ep3FleetAudioHooks.js';
import { CutsceneSystem } from '../systems/CutsceneSystem.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { DialogueAndWatcherSystem } from '../systems/DialogueAndWatcherSystem.js';
import { TribunalDebateMinigame, JasonBlockQteMinigame } from '../systems/Ep3CanionMinigames.js';
import { Ep3CanionWorldState } from '../systems/Ep3CanionWorldState.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { PartyManager } from '../systems/PartyManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';
import { VIGIA_TUTORIALS } from '../systems/VigiaSystem.js';
import {
  MultiverseCameraController,
  CAMERA_MODES,
  CAMERA_EVENTS,
  WorldPhysicsManager,
  computeEntityDepth,
} from '../rendering/index.js';

Object.assign(VIGIA_TUTORIALS, EP3C_VIGIA_PRESETS);

export class Ep3CanionTeiasScene extends Phaser.Scene {
  constructor() {
    super('Ep3CanionTeiasScene');
  }

  create() {
    preloadEpisode3Background(this, '../assets/audio');
    AudioSystem.initGlobalMuteShortcut(this);
    PartyManager.ensureSprites(this);
    AranhaversoRenderer.ensureEp3Sprites(this);

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state || state.activeChapter !== 6) {
      state = SaveSystem.startEpisode3CanionFromCurrent();
    }
    this.saveState = state;
    this.worldState = new Ep3CanionWorldState(this.saveState);
    this.ep3c = this.worldState.data;

    this.party = new PartyManager({
      boletoUnlocked: Boolean(this.ep3c.boleto_reunited),
      acerolaUpgrade: true,
      maryaUpgrade: true,
      elementalForge: true,
      mvBetrayed: !this.ep3c.lipe_playable,
      jasonHologramPower: true,
      lipePlayable: Boolean(this.ep3c.lipe_playable),
      teamEnergy: this.saveState.ultimate ?? 35,
      potions: this.saveState.potions ?? 5,
      savedState: this.ep3c.partyState,
    });

    this.watcher = new DialogueAndWatcherSystem(this, this.worldState);

    this.isPaused = false;
    this.inCutscene = false;
    this.isInteracting = false;
    this.isTransitioning = false;
    this.inBattle = false;
    this.battleTag = null;
    this.worldW = 384;
    this.worldH = 224;
    this._mapLoadToken = 0;
    this.stealthAlertUntil = 0;
    this._sentinelaTeiasTriggered = false;

    this.mapGroup = this.add.group();
    this.multiverseCam = new MultiverseCameraController(this, {
      reduceMotion: Boolean(this.saveState?.settings?.reduceMotion),
      initialMode: CAMERA_MODES.OPEN_WORLD_FOLLOW,
      initialCharacterId: this.party.getActiveMember().id,
    });
    this.worldPhysics = new WorldPhysicsManager(this);
    this.interactables = [];
    this.entrances = [];
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.variantAllies = [];
    this.pauseObjects = [];
    this.endOverlayObjects = [];

    this.setupKeys();
    this.createHud();
    this.atmosphere = new AtmosphereSystem(this);
    this.objectiveCompass = new ObjectiveCompass(this);
    this.watcher.createPersistentWatcherWidget(() => {
      if (!this.inCutscene && !this.isPaused) {
        UIBuilder.showToast(this, `O Vigia: ${this.worldState.getObjectiveSummary()}`, 0xdbeeff, 54);
      }
    });

    const startMap =
      this.saveState.areaId && EP3_CANION_MAPS[this.saveState.areaId]
        ? this.saveState.areaId
        : 'ep3c_mirante_teias';
    const spawnX = this.saveState.position?.x || 192;
    const spawnY = this.saveState.position?.y || 170;

    this.player = new PlayerEp3(this, spawnX, spawnY, this.party, {
      facing: this.saveState.facing || 'up',
    });
    this.stealthGfx = this.add.graphics().setDepth(4200);
    this.worldPhysics.registerEntity(this.player.sprite, 0);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);

    this.loadMap(startMap, spawnX, spawnY, this.saveState.facing || 'up');
    this.refreshHud();
    this.cameras.main.fadeIn(360, 0, 0, 0);

    this.events.once('shutdown', () => {
      AudioSystem.setMusicRate(this, 1.0);
      this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
    });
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

  createHud() {
    const d = 10000;
    this.hudBg = this.add.rectangle(0, 0, GAME_WIDTH, 24, PALETTE.DARK_NAVY, 0.90)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudLine = this.add.rectangle(0, 24, GAME_WIDTH, 1, 0x38bdf8, 0.65)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudPortrait = this.add.sprite(12, 12, 'portraits_ep1', 0)
      .setDisplaySize(20, 20).setScrollFactor(0).setDepth(d + 2);
    this.hudHpTxt = UIBuilder.createText(this, 90, 5, '175', { color: PALETTE.WHITE, depth: d + 2 });
    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    this.areaTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 2, 'Cânion das Teias', {
      color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 2,
    });
    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 13, '', {
      color: 0x38bdf8, originX: 1, depth: d + 2,
    });
    this.promptBg = this.add.rectangle(centerX(), GAME_HEIGHT - 12, GAME_WIDTH - 14, 16, PALETTE.DARK_NAVY, 0.90)
      .setScrollFactor(0).setDepth(d).setVisible(false);
    this.promptText = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 16, '', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 1,
    }).setScrollFactor(0).setVisible(false);

    this.hudObjects = [
      this.hudBg, this.hudLine, this.hudPortrait, this.hudHpTxt,
      this.hudBarsGfx, this.areaTxt, this.objectiveTxt,
    ];
  }

  setHudVisible(visible) {
    this.hudObjects?.forEach((o) => o?.setVisible?.(visible));
    if (this.watcher?.watcherBadge) {
      this.watcher.watcherBadge.frame?.setVisible(visible);
      this.watcher.watcherBadge.portrait?.setVisible(visible);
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
      this.hudBarsGfx, 28, 10, 58, 4, this.party.teamEnergy / 100,
      this.party.teamEnergy >= 100 ? PALETTE.BRIGHT_GOLD : 0x38bdf8
    );
    const def = EP3_CANION_MAPS[this.currentMapId];
    this.areaTxt.setText(def?.title || 'Cânion das Teias');
    const pil = this.worldState.getPilarsDone();
    const sq = this.worldState.getSideQuestsDone();
    this.objectiveTxt.setText(`PILARES ${pil}/3 • SEC ${sq}/4 • POÇ ${this.party.potions}`).setTint(0x38bdf8);
  }

  persistGame() {
    const active = this.player.getActiveHero();
    this.ep3c.partyState = this.party.serialize();
    this.saveState.activeChapter = 6;
    this.saveState.chapter = 6;
    this.saveState.areaId = this.currentMapId;
    this.saveState.hp = active.hp;
    this.saveState.maxHp = active.maxHp;
    this.saveState.potions = this.party.potions;
    this.saveState.ultimate = Math.floor(this.party.teamEnergy);
    this.saveState.position = { x: Math.round(this.player.sprite.x), y: Math.round(this.player.sprite.y) };
    SaveSystem.persist(this.saveState);
  }

  clearMap() {
    this.mapGroup.clear(true, true);
    this.worldPhysics.clearMapColliders();
    this.enemies.forEach((e) => { e.cleanupVisuals?.(); e.sprite?.destroy?.(); });
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.particles.forEach((p) => p.destroy?.());
    this.particles = [];
    this.variantAllies.forEach((v) => v.destroy?.());
    this.variantAllies = [];
    this.interactables = [];
    this.entrances = [];
    this.inBattle = false;
    this.battleTag = null;
  }

  transitionToMap(targetMap, targetX, targetY, targetFacing = 'down') {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    AudioSystem.playDoor(this);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (!this.sys?.isActive?.()) { this.isTransitioning = false; return; }
      this.cameras?.main?.fadeEffect?.reset?.();
      this.loadMap(targetMap, targetX, targetY, targetFacing);
      this.cameras?.main?.fadeIn?.(220, 0, 0, 0);
      this.isTransitioning = false;
    };
    this.cameras?.main?.fadeEffect?.reset?.();
    this.cameras.main.once('camerafadeoutcomplete', finish);
    this.cameras.main.fadeOut(180, 0, 0, 0);
    this.time.delayedCall(340, finish);
  }

  resolveCanionTrack(mapId) {
    if (mapId === 'ep3c_fenda_refugio') return 'ep3c_fogueira';
    if (mapId === 'ep3c_pilar_norte' || mapId === 'ep3c_pilar_oeste' || mapId === 'ep3c_pilar_leste') return 'ep3c_pilares';
    if (mapId === 'ep3c_praca_vanguarda' || mapId === 'ep3c_rampa_pinaculo') return 'ep3_ponte';
    if (mapId === 'ep3c_pinaculo_teias') return 'ep3_fronteira';
    return 'ep3_canion';
  }

  decorateCanionMap(mapId, w, h) {
    Ep3CanionRenderer.renderCanionMap(this, mapId, w, h);
  }

  configureCanionAtmosphere(mapId) {
    if (!this.atmosphere) return;
    let preset = 'noite';
    const lights = [];
    if (mapId === 'ep3c_fenda_refugio') {
      preset = 'entardecer';
      lights.push({ x: 192, y: 122, radius: 72, color: 'rgba(255,168,72,0.42)' });
      lights.push({ x: 246, y: 66, radius: 42, color: 'rgba(168,85,247,0.28)' });
    } else if (mapId === 'ep3c_pilar_norte') {
      preset = 'noite';
      lights.push({ x: 192, y: 78, radius: 64, color: this.ep3c.pilarNorteDone ? 'rgba(52,211,153,0.34)' : 'rgba(56,189,248,0.38)' });
    } else if (mapId === 'ep3c_pilar_oeste') {
      preset = 'noite';
      lights.push({ x: 192, y: 112, radius: 74, color: 'rgba(56,189,248,0.28)' });
      lights.push({ x: 192, y: 78, radius: 56, color: this.ep3c.pilarOesteDone ? 'rgba(52,211,153,0.34)' : 'rgba(168,85,247,0.38)' });
    } else if (mapId === 'ep3c_pilar_leste') {
      preset = 'entardecer';
      lights.push({ x: 192, y: 78, radius: 64, color: this.ep3c.pilarLesteDone ? 'rgba(52,211,153,0.34)' : 'rgba(251,191,36,0.36)' });
    } else if (mapId === 'ep3c_praca_vanguarda' || mapId === 'ep3c_rampa_pinaculo' || mapId === 'ep3c_pinaculo_teias') {
      preset = 'caos_sombrio';
      if (mapId === 'ep3c_pinaculo_teias') {
        lights.push({ x: 192, y: 58, radius: 78, color: this.ep3c.cena14_21FinalDone ? 'rgba(251,191,36,0.36)' : 'rgba(255,51,85,0.42)' });
      }
    } else if (mapId === 'ep3c_mirante_teias') {
      lights.push({ x: 324, y: 86, radius: 48, color: 'rgba(56,189,248,0.32)' });
    }
    this.atmosphere.configure({
      preset,
      worldW: this.worldW,
      worldH: this.worldH,
      lights,
      enableLeaves: false,
      enableDust: true,
      enableClouds: true,
    });
  }

  loadMap(mapId, spawnX, spawnY, facing = 'down') {
    const def = EP3_CANION_MAPS[mapId];
    if (!def) return;
    this._mapLoadToken += 1;
    const token = this._mapLoadToken;
    this.isInteracting = false;
    this.inCutscene = false;
    this._sentinelaTeiasTriggered = false;
    this.clearMap();
    this.currentMapId = mapId;

    const rows = def.grid.length;
    const cols = def.grid[0].length;
    this.worldW = cols * TILE_SIZE_EP3C;
    this.worldH = rows * TILE_SIZE_EP3C;
    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);
    this.multiverseCam.setWorldBounds(0, 0, this.worldW, this.worldH);

    // Colisões das paredes sólidas do grid
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (EP3C_SOLID_TILES.has(def.grid[r][c])) {
          const wall = this.add.rectangle(
            c * TILE_SIZE_EP3C + 8, r * TILE_SIZE_EP3C + 8, TILE_SIZE_EP3C, TILE_SIZE_EP3C, 0x000000, 0
          );
          this.physics.add.existing(wall, true);
          this.worldPhysics.groundWalls.add(wall);
          this.mapGroup.add(wall);
        }
      }
    }

    // Colisões dos obstáculos internos do cenário (carros, fogueira, servidores, colunas, barricadas)
    (def.obstacles || []).forEach((ob) => {
      const box = this.add.rectangle(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w, ob.h, 0x000000, 0);
      this.physics.add.existing(box, true);
      this.worldPhysics.groundWalls.add(box);
      this.mapGroup.add(box);
    });

    this.decorateCanionMap(mapId, this.worldW, this.worldH);
    this.configureCanionAtmosphere(mapId);
    AudioSystem.playMusic(this, this.resolveCanionTrack(mapId));

    (def.signs || []).forEach((s) => {
      const txt = UIBuilder.createText(this, s.x, s.y, s.text, {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 5000, scrollFactor: 1,
      });
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    this.entrances = def.entrances || [];
    this.transitionCooldownUntil = this.time.now + 380;
    this.entrances.forEach((ent) => {
      const cx = ent.x + ent.w / 2;
      const cy = ent.y + ent.h / 2;
      const pad = this.add.rectangle(cx, cy, Math.min(ent.w, 34), Math.min(ent.h, 16), 0x38bdf8, 0.22).setDepth(4500);
      pad.setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 0.7);
      this.mapGroup.add(pad);
    });

    (def.interactables || []).forEach((item) => {
      if (item.type === 'side2_folha' && this.ep3c.sideFolhasFound?.[item.folhaId]) return;
      if (item.type === 'side1_suprimentos_gato' && this.ep3c.sideGatoDone) return;
      if (item.type === 'side3_transmissor_br364' && this.ep3c.sideEcoDone) return;

      let spr;
      if (item.type === 'refugio_boleto') {
        spr = this.add.sprite(item.x, item.y, 'npc_boleto', 0).setOrigin(0.5, 0.85).setDepth(computeEntityDepth(item.y));
        // Gato Siamês do Mv em pixel art 32-bit ao lado de Boleto!
        const catKey = Ep3CanionRenderer.ensureSiameseCatTexture(this);
        const cat = this.add.image(item.x - 16, item.y - 2, catKey).setOrigin(0.5, 0.85).setDepth(computeEntityDepth(item.y));
        this.tweens.add({ targets: cat, scaleY: 0.94, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.mapGroup.add(cat);
      } else {
        spr = this.add.sprite(item.x, item.y, 'props_objects', item.frame ?? 6)
          .setOrigin(0.5, 0.5).setTint(item.type === 'refugio_pinaculo_portal' ? PALETTE.NEON_VIOLET : 0xffffff)
          .setDepth(computeEntityDepth(item.y));
      }
      this.mapGroup.add(spr);
      this.interactables.push({ ...item, sprite: spr });
    });

    this.player.sprite.setPosition(spawnX, spawnY);
    this.player.setDirection(facing);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);
    this.multiverseCam.setMode(CAMERA_MODES.ROOM_LOCKED, {
      room: { x: 0, y: 0, width: this.worldW, height: this.worldH }, snap: true,
    });
    this.refreshHud();
    this.triggerMapEntryEvents(mapId, token);
  }

  async playScript(lines) {
    const prev = Boolean(this.inCutscene);
    this.inCutscene = true;
    try {
      await this.watcher.playDialogue(lines);
    } finally {
      this.inCutscene = prev;
    }
  }

  spawnWave(tag, list) {
    this.battleTag = tag;
    this.inBattle = true;
    list.forEach((e) => {
      this.worldPhysics.registerEntity(e.sprite, 0);
      this.enemies.push(e);
    });
    this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { isBoss: list.some((e) => e.isBoss) });
  }

  async triggerMapEntryEvents(mapId, token) {
    const isStale = () => token !== this._mapLoadToken || !this.sys?.isActive?.();

    // Cenas 01 & 02: Abertura no Mirante das Teias + Lipe [7] Jogável + Batedores
    if (mapId === 'ep3c_mirante_teias' && !this.ep3c.cena01_02AberturaDone) {
      this.inCutscene = true;
      try {
        await this.watcher.triggerWatcher('ep3c_abertura');
        await this.playScript(EP3C_CENA01_VIGIA_ABISMO);
        await this.playScript(EP3C_CENA02_LIPE_JOGAVEL);
        this.ep3c.lipe_playable = true;
        this.party.enableLipePlayable();
        this.player.switchHero(6); // Coloca Lipe [7] em campo para testar!
        await this.watcher.triggerWatcher('ep3c_lipe_jogavel');
        if (isStale()) return;
        AudioSystem.playMusic(this, 'battle');
        this.spawnWave('cena02_mirante_batedores', [
          new Caca_Frota_Arquiteto(this, 108, 72, { maxHp: 85 }),
          new Caca_Frota_Arquiteto(this, 276, 72, { maxHp: 85 }),
          new Caca_Frota_Arquiteto(this, 192, 54, { maxHp: 95 }),
        ]);
      } finally {
        this.inCutscene = false;
      }
      return;
    }

    // Cena 03 & 04: Viaduto Suspenso (Stealth + Emboscada do Sentinela de Teias)
    if (mapId === 'ep3c_viaduto_suspenso' && !this.ep3c.cena03ViadutoIntroDone) {
      this.ep3c.cena03ViadutoIntroDone = true;
      await this.playScript(EP3C_CENA03_PATRULHA_VIADUTO);
      await this.watcher.triggerWatcher('ep3c_stealth_viaduto');
      return;
    }

    // Cena 05: Fenda do Refúgio (Boleto [8] + 7ª Ponta + Gato Siamês)
    if (mapId === 'ep3c_fenda_refugio' && !this.ep3c.cena05BoletoRefugioDone) {
      await this.playScript(EP3C_CENA05_BOLETO_GATO);
      this.ep3c.cena05BoletoRefugioDone = true;
      this.ep3c.boleto_reunited = true;
      this.party.unlockBoleto();
      this.party.fullHealSquad();
      this.persistGame();
      await this.watcher.triggerWatcher('ep3c_pilares');
      UIBuilder.showToast(this, 'Boleto [8] voltou ao esquadrão! Fale na Fogueira [E] ou siga aos 3 Pilares!', PALETTE.LIME, 54);
      this.refreshHud();
      return;
    }

    // Cena 07: Pilar Norte (2 Ondas: Horda de Bots -> Sentinela de Alta Tensão!)
    if (mapId === 'ep3c_pilar_norte' && !this.ep3c.pilarNorteDone) {
      await this.playScript(EP3C_CENA07_PILAR_NORTE_INTRO);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'battle');
      UIBuilder.showToast(this, 'PILAR NORTE — ONDA 1/2: HORDA DE BOTS DA VANGUARDA!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('pilar_norte_horda', [
        new Bot_Vanguarda_Assalto(this, 88, 64),
        new Bot_Vanguarda_Assalto(this, 296, 64),
        new Bot_Vanguarda_Atirador(this, 128, 92),
        new Bot_Vanguarda_Atirador(this, 256, 92),
        new Bot_Vanguarda_Pesado(this, 192, 58),
      ]);
      return;
    }

    // Cena 08: Pilar Oeste (2 Ondas: Horda de Bots -> Sentinelas Holograma & Manopla!)
    if (mapId === 'ep3c_pilar_oeste' && !this.ep3c.pilarOesteDone) {
      await this.playScript(EP3C_CENA08_PILAR_OESTE_INTRO);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'battle');
      UIBuilder.showToast(this, 'PILAR OESTE — ONDA 1/2: PELOTÃO BLINDADO!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('pilar_oeste_horda', [
        new Bot_Vanguarda_Assalto(this, 84, 62),
        new Bot_Vanguarda_Assalto(this, 84, 152),
        new Bot_Vanguarda_Pesado(this, 148, 76),
        new Bot_Vanguarda_Pesado(this, 148, 136),
        new Bot_Vanguarda_Atirador(this, 220, 62),
      ]);
      return;
    }

    // Cena 09: Pilar Leste (Debate Jurídico + Fé -> 2 Ondas: Horda + Sentinelas Livro & Espada!)
    if (mapId === 'ep3c_pilar_leste' && !this.ep3c.pilarLesteDone) {
      await this.playScript(EP3C_CENA09_PILAR_LESTE_INTRO);
      if (isStale()) return;
      await TribunalDebateMinigame.run(this);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'battle');
      UIBuilder.showToast(this, 'PILAR LESTE — ONDA 1/2: GUARDA DO TRIBUNAL!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('pilar_leste_horda', [
        new Bot_Vanguarda_Assalto(this, 296, 62),
        new Bot_Vanguarda_Assalto(this, 296, 152),
        new Bot_Vanguarda_Atirador(this, 224, 58),
        new Bot_Vanguarda_Atirador(this, 224, 156),
        new Bot_Vanguarda_Pesado(this, 260, 108),
      ]);
      return;
    }

    // NOVA ÁREA 7: Praça do Fio Central (Cerco de 3 Ondas de Hordas de Bots!)
    if (mapId === 'ep3c_praca_vanguarda' && !this.ep3c.pracaVanguardaCleared) {
      await this.playScript(EP3C_PRACA_VANGUARDA_INTRO);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'battle');
      UIBuilder.showToast(this, 'PRAÇA DO FIO CENTRAL — HORDA 1/3!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('praca_horda_1', [
        new Bot_Vanguarda_Assalto(this, 76, 66),
        new Bot_Vanguarda_Assalto(this, 192, 54),
        new Bot_Vanguarda_Assalto(this, 308, 66),
        new Bot_Vanguarda_Atirador(this, 112, 112),
        new Bot_Vanguarda_Atirador(this, 272, 112),
      ]);
      return;
    }

    // NOVA ÁREA 8: Rampa Vertical do Pináculo (2 Ondas Pesadas de Bots + Caças!)
    if (mapId === 'ep3c_rampa_pinaculo' && !this.ep3c.rampaPinaculoCleared) {
      await this.playScript(EP3C_RAMPA_PINACULO_INTRO);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'boss');
      UIBuilder.showToast(this, 'RAMPA DO PINÁCULO — ONDA 1/2: CAÇAS + BLINDADOS!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('rampa_horda_1', [
        new Bot_Vanguarda_Pesado(this, 108, 72),
        new Bot_Vanguarda_Pesado(this, 276, 72),
        new Caca_Frota_Arquiteto(this, 192, 54, { maxHp: 120 }),
        new Bot_Vanguarda_Atirador(this, 88, 124),
        new Bot_Vanguarda_Atirador(this, 296, 124),
      ]);
      return;
    }

    // Cena 12 & 13: Pináculo das Teias (Subida + Coroa de 7 Pontas)
    if (mapId === 'ep3c_pinaculo_teias' && !this.ep3c.cena12SubidaPinaculoDone) {
      await this.playScript(EP3C_CENA12_SUBIDA_PINACULO);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'battle');
      this.spawnWave('cena12_subida_wave', [
        new Caca_Frota_Arquiteto(this, 96, 72, { maxHp: 120 }),
        new Caca_Frota_Arquiteto(this, 192, 62, { maxHp: 120 }),
        new Caca_Frota_Arquiteto(this, 288, 72, { maxHp: 120 }),
        new Bot_Vanguarda_Pesado(this, 132, 108),
        new Bot_Vanguarda_Pesado(this, 252, 108),
      ]);
    }
  }

  async onWaveCleared(tag) {
    this.inBattle = false;
    this.battleTag = null;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
    AudioSystem.playMusic(this, this.resolveCanionTrack(this.currentMapId));

    if (tag === 'cena02_mirante_batedores') {
      this.ep3c.cena01_02AberturaDone = true;
      this.persistGame();
      UIBuilder.showToast(this, 'Mirante limpo! Suba ao Norte para o Viaduto Suspenso!', PALETTE.CYAN, 52);
    } else if (tag === 'cena04_sentinela_teias') {
      this.ep3c.cena04SentinelaTeiasDone = true;
      await this.playScript(EP3C_CENA04_RESGATE_BOLETO);
      this.cameras.main.flash(240, 120, 255, 160);
      this.persistGame();
      this.transitionToMap('ep3c_fenda_refugio', 192, 178, 'up');
      return;
    } else if (tag === 'pilar_norte_horda') {
      AudioSystem.playMusic(this, 'boss');
      UIBuilder.showToast(this, 'PILAR NORTE — ONDA 2/2: SENTINELA DE ALTA TENSÃO!', PALETTE.BRIGHT_GOLD, 50);
      this.spawnWave('pilar_norte_wave', [
        new Sentinela_Alta_Tensao(this, 192, 74, { maxHp: 560 }),
        new Bot_Vanguarda_Atirador(this, 96, 86),
        new Bot_Vanguarda_Atirador(this, 288, 86),
      ]);
      return;
    } else if (tag === 'pilar_norte_wave') {
      this.ep3c.pilarNorteDone = true;
      await this.playScript(EP3C_CENA07_PILAR_NORTE_FIM);
      await this.checkMvPillarCutscene();
      this.persistGame();
      UIBuilder.showToast(this, `Pilar Norte destruído (${this.worldState.getPilarsDone()}/3)!`, PALETTE.BRIGHT_GOLD, 52);
    } else if (tag === 'pilar_oeste_horda') {
      AudioSystem.playMusic(this, 'boss');
      UIBuilder.showToast(this, 'PILAR OESTE — ONDA 2/2: SENTINELAS HOLOGRAMA & MANOPLA!', PALETTE.BRIGHT_GOLD, 50);
      this.spawnWave('pilar_oeste_wave', [
        new Sentinela_Holograma(this, 128, 72),
        new Sentinela_Manopla(this, 256, 72),
        new Bot_Vanguarda_Assalto(this, 192, 54),
      ]);
      return;
    } else if (tag === 'pilar_oeste_wave') {
      this.ep3c.pilarOesteDone = true;
      await this.playScript(EP3C_CENA08_PILAR_OESTE_FIM);
      await this.checkMvPillarCutscene();
      this.persistGame();
      UIBuilder.showToast(this, `Pilar Oeste destruído (${this.worldState.getPilarsDone()}/3)!`, PALETTE.BRIGHT_GOLD, 52);
    } else if (tag === 'pilar_leste_horda') {
      AudioSystem.playMusic(this, 'boss');
      UIBuilder.showToast(this, 'PILAR LESTE — ONDA 2/2: SENTINELAS LIVRO & ESPADA!', PALETTE.BRIGHT_GOLD, 50);
      this.spawnWave('pilar_leste_wave', [
        new Sentinela_Tribunal(this, 136, 72),
        new Sentinela_Espada(this, 248, 72),
        new Bot_Vanguarda_Pesado(this, 192, 56),
      ]);
      return;
    } else if (tag === 'pilar_leste_wave') {
      this.ep3c.pilarLesteDone = true;
      await this.playScript(EP3C_CENA09_PILAR_LESTE_FIM);
      await this.checkMvPillarCutscene();
      this.persistGame();
      UIBuilder.showToast(this, `Pilar Leste destruído (${this.worldState.getPilarsDone()}/3)!`, PALETTE.BRIGHT_GOLD, 52);
    } else if (tag === 'praca_horda_1') {
      AudioSystem.playMusic(this, 'battle');
      UIBuilder.showToast(this, 'PRAÇA DO FIO CENTRAL — HORDA 2/3: BLINDADOS & CAÇAS!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('praca_horda_2', [
        new Bot_Vanguarda_Pesado(this, 96, 68),
        new Bot_Vanguarda_Pesado(this, 288, 68),
        new Bot_Vanguarda_Assalto(this, 192, 54),
        new Caca_Frota_Arquiteto(this, 128, 128, { maxHp: 115 }),
        new Caca_Frota_Arquiteto(this, 256, 128, { maxHp: 115 }),
      ]);
      return;
    } else if (tag === 'praca_horda_2') {
      AudioSystem.playMusic(this, 'boss');
      UIBuilder.showToast(this, 'PRAÇA DO FIO CENTRAL — HORDA FINAL 3/3: PELOTÃO DE ELITE!', PALETTE.BRIGHT_RED, 52);
      this.spawnWave('praca_horda_3', [
        new Bot_Vanguarda_Pesado(this, 192, 56),
        new Bot_Vanguarda_Pesado(this, 92, 92),
        new Bot_Vanguarda_Pesado(this, 292, 92),
        new Bot_Vanguarda_Atirador(this, 128, 134),
        new Bot_Vanguarda_Atirador(this, 256, 134),
        new Bot_Vanguarda_Assalto(this, 192, 128),
      ]);
      return;
    } else if (tag === 'praca_horda_3') {
      this.ep3c.pracaVanguardaCleared = true;
      this.persistGame();
      UIBuilder.showToast(this, 'Praça limpa! Suba ao Norte pela Rampa do Pináculo!', PALETTE.LIME, 54);
    } else if (tag === 'rampa_horda_1') {
      AudioSystem.playMusic(this, 'boss');
      UIBuilder.showToast(this, 'RAMPA DO PINÁCULO — ONDA FINAL 2/2: GUARDA ORBITAL!', PALETTE.BRIGHT_RED, 52);
      this.spawnWave('rampa_horda_2', [
        new Caca_Frota_Arquiteto(this, 96, 62, { maxHp: 125 }),
        new Caca_Frota_Arquiteto(this, 192, 54, { maxHp: 125 }),
        new Caca_Frota_Arquiteto(this, 288, 62, { maxHp: 125 }),
        new Bot_Vanguarda_Pesado(this, 132, 114),
        new Bot_Vanguarda_Pesado(this, 252, 114),
        new Bot_Vanguarda_Assalto(this, 192, 118),
      ]);
      return;
    } else if (tag === 'rampa_horda_2') {
      this.ep3c.rampaPinaculoCleared = true;
      this.persistGame();
      UIBuilder.showToast(this, 'Rampa liberada! Avance ao Norte até o Pináculo das Teias!', PALETTE.BRIGHT_GOLD, 54);
    } else if (tag === 'cena12_subida_wave') {
      this.ep3c.cena12SubidaPinaculoDone = true;
      this.ep3c.crown_seven_points = true;
      this.ep3c.cena13CoroaSetePontasDone = true;
      this.cameras.main.flash(280, 92, 225, 230);
      await this.playScript(EP3C_CENA13_COROA_SETE_PONTAS);
      this.party.fullHealSquad();
      this.party.teamEnergy = 100;
      this.persistGame();
      UIBuilder.showToast(this, 'Coroa de 7 Pontas completa! Avance até o Farol da Purga [E]!', PALETTE.BRIGHT_GOLD, 54);
    } else if (tag === 'cena14_boss_mv_final') {
      await this.playEndingAndPostCredits();
    }
    this.refreshHud();
  }

  async checkMvPillarCutscene() {
    const pil = this.worldState.getPilarsDone();
    if (pil === 1 && !this.ep3c.mvCutscenePilar1Done) {
      this.ep3c.mvCutscenePilar1Done = true;
      await this.playMvOrbitalCutscene(EP3C_MV_CUTSCENE_PILAR1, 'PONTE DA NAVE-MÃE — COMANDANTE MV');
    } else if (pil === 2 && !this.ep3c.mvCutscenePilar2Done) {
      this.ep3c.mvCutscenePilar2Done = true;
      await this.playMvOrbitalCutscene(EP3C_MV_CUTSCENE_PILAR2, 'OBSERVATÓRIO — SUSSURROS DO GRIMÓRIO');
    }
  }

  async playMvOrbitalCutscene(lines, bannerTitle) {
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    const objs = [];
    const addO = (o, d = 10905) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    try {
      AudioSystem.playMusic(this, 'ep3c_pilares');
      addO(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x070412, 1).setOrigin(0, 0), 10900);
      if (this.textures.exists('bg_ep3c_pinaculo_teias')) {
        const bg = addO(
          this.add.image(centerX(), GAME_HEIGHT / 2, 'bg_ep3c_pinaculo_teias')
            .setDisplaySize(GAME_WIDTH + 18, GAME_HEIGHT + 12)
            .setTint(0x7c4dff)
            .setAlpha(0.55),
          10901
        );
        this.tweens.add({ targets: bg, scaleX: bg.scaleX * 1.04, scaleY: bg.scaleY * 1.04, duration: 9000, yoyo: true, repeat: -1 });
      }
      addO(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05020e, 0.42).setOrigin(0, 0), 10902);
      const aura = addO(this.add.circle(centerX(), 98, 38, PALETTE.NEON_VIOLET, 0.28), 10904);
      this.tweens.add({ targets: aura, scale: 1.32, alpha: 0.12, yoyo: true, repeat: -1, duration: 580 });
      addO(UIBuilder.createText(this, centerX(), 28, bannerTitle, {
        color: PALETTE.NEON_VIOLET, originX: 0.5, depth: 10912,
      }), 10912);
      const mvKey = this.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv';
      addO(this.add.ellipse(centerX(), 134, 42, 10, 0x000000, 0.45), 10909);
      addO(this.add.sprite(centerX(), 102, mvKey, 0).setScale(2.0), 10910);
      await this.playScript(lines);
    } finally {
      objs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
      await lb.close();
      this.inCutscene = false;
      AudioSystem.playMusic(this, this.resolveCanionTrack(this.currentMapId));
    }
  }

  async startFinalPinaculoBoss() {
    await this.playScript(EP3C_CENA14_BOSS_INTRO);
    await this.watcher.triggerWatcher('ep3c_pinaculo_final');
    AudioSystem.playMusic(this, 'ep3c_boss_mv');
    this.spawnWave('cena14_boss_mv_final', [
      new Boss_Mv_Vanguarda(this, 192, 68),
      new Sentinela_Alta_Tensao(this, 108, 86, { maxHp: 280 }),
      new Sentinela_Teias(this, 276, 86, { maxHp: 280 }),
      new Bot_Vanguarda_Assalto(this, 76, 120),
      new Bot_Vanguarda_Atirador(this, 308, 120),
    ]);
  }

  async onMvPhase2Trigger(boss) {
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.inCutscene = true;
    try {
      this.cameras.main.flash(220, 100, 235, 255);
      await this.playScript(EP3C_CENA14_FASE1_MARYA_REVELACAO);
      // Desmascara Marya-Energia (retira a sentinela inimiga da arena)
      this.enemies.forEach((e) => {
        if (e !== boss && e.name === 'Sentinela de Alta Tensão' && e.alive) {
          e.alive = false; e.cleanupVisuals?.(); e.sprite?.destroy?.();
        }
      });
      await this.playScript(EP3C_CENA14_FASE2_DZ_REVELACAO);
      // QTE "ESSA BOLA NÃO PASSA!" — Jason reflete o Canhão Sombrio e estilhaça TODAS as máscaras!
      await JasonBlockQteMinigame.run(this);
      this.ep3c.variants_unmasked = true;
      this.enemies.forEach((e) => {
        if (e !== boss && e.alive) {
          e.alive = false; e.cleanupVisuals?.(); e.sprite?.destroy?.();
        }
      });
      await this.playScript(EP3C_CENA14_FASE3_REVOLTA);
      // Variantes desmascaradas entram na arena lutando AO LADO do jogador!
      ['marcelo_lima', 'hero_marya', 'hero_andrey', 'hero_alves'].forEach((k, idx) => {
        const ally = this.add.sprite(74 + idx * 78, 168, k, 0).setOrigin(0.5, 0.85).setTint(0x7dd3fc).setDepth(8100);
        this.tweens.add({ targets: ally, y: ally.y - 4, yoyo: true, repeat: -1, duration: 480 + idx * 60 });
        this.variantAllies.push(ally);
      });
      this.party.teamEnergy = 100;
      this.refreshHud();
      UIBuilder.showToast(this, 'FASE 3: AS VARIANTES LUTAM COM VOCÊ! Quebre a Armadura de Mv!', PALETTE.BRIGHT_GOLD, 54);
    } finally {
      this.inCutscene = false;
    }
  }

  async onMvPhase3Trigger(boss) {
    this.cameras.main.shake(260, 0.015);
    this.cameras.main.flash(220, 255, 220, 90);
    // Horda de reforço orbital na Fase 3 para manter pressão máxima!
    const r1 = new Bot_Vanguarda_Assalto(this, 76, 78);
    const r2 = new Bot_Vanguarda_Atirador(this, 308, 78);
    [r1, r2].forEach((e) => {
      this.worldPhysics.registerEntity(e.sprite, 0);
      this.enemies.push(e);
    });
    boss.applyStun(1600, 'REVOLTA DAS PEÇAS!', PALETTE.BRIGHT_GOLD);
    UIBuilder.showToast(this, 'FASE 3: GRIMÓRIO TRINCANDO! Quebre a armadura de Mv!', PALETTE.BRIGHT_GOLD, 54);
  }

  // ===========================================================================
  // CENA 15 — ABDUÇÃO DE MV PELA NAVE-MÃE (ANTES DE PERDER TODO O HP!)
  // ===========================================================================
  async onMvAbductionTrigger(boss) {
    this.inBattle = false;
    this.battleTag = null;
    this.inCutscene = true;
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    // Limpa demais bots da arena mantendo Mv vivo com ~12% HP para a abdução!
    this.enemies.forEach((e) => {
      if (e !== boss) {
        e.alive = false;
        e.cleanupVisuals?.();
        e.sprite?.destroy?.();
      }
    });
    this.enemies = [boss];

    const lb = CutsceneSystem.createLetterbox(this);
    const abdObjs = [];
    try {
      AudioSystem.playMusic(this, 'mystery');
      AudioSystem.playMirrorBreak(this);
      this.cameras.main.shake(300, 0.015);
      this.cameras.main.flash(260, 255, 210, 120);

      // Feixe trator carmesim/roxo descendo da Nave-Mãe sobre Mv!
      const bx = boss.sprite?.x || 192;
      const by = boss.sprite?.y || 86;
      const beamOuter = this.add.rectangle(bx, by / 2, 52, by + 24, PALETTE.NEON_VIOLET, 0.35).setDepth(8500);
      const beamCore = this.add.rectangle(bx, by / 2, 20, by + 24, PALETTE.BRIGHT_RED, 0.55).setDepth(8501);
      const ring = this.add.ellipse(bx, by, 44, 14, PALETTE.NEON_VIOLET, 0.45).setDepth(8502);
      ring.setStrokeStyle(2, PALETTE.WHITE, 0.95);
      abdObjs.push(beamOuter, beamCore, ring);

      this.tweens.add({ targets: [beamOuter, beamCore], scaleX: 1.25, alpha: 0.75, duration: 360, yoyo: true, repeat: -1 });
      await this.playScript(EP3C_CENA15_EXTRACAO_MV.slice(0, 4));

      // Animação de Mv sendo levantado no ar pelo feixe trator da Nave-Mãe!
      AudioSystem.playPact(this);
      this.cameras.main.shake(420, 0.018);
      if (boss.sprite?.active) {
        this.tweens.add({
          targets: boss.sprite,
          y: -36,
          angle: 18,
          alpha: 0.25,
          duration: 1450,
          ease: 'Cubic.easeIn',
        });
      }
      await new Promise((r) => this.time.delayedCall(1500, r));
      this.cameras.main.flash(360, 220, 120, 255);
      await this.playScript(EP3C_CENA15_EXTRACAO_MV.slice(4));
    } finally {
      abdObjs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
      boss.alive = false;
      boss.cleanupVisuals?.();
      boss.sprite?.destroy?.();
      this.enemies = [];
      await lb.close();
    }
    await this.playEndingAndPostCredits(true);
  }

  async playEndingAndPostCredits(skipCena15 = false) {
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    try {
      AudioSystem.playMusic(this, 'epilogue');
      if (!skipCena15) {
        await this.playScript(EP3C_CENA15_EXTRACAO_MV);
      }
      this.cameras.main.flash(420, 92, 225, 230);
      await this.playScript(EP3C_CENA16_UNIVERSO_SALVO);
      await this.playScript(EP3C_CENA17_ALIANCA_MULTIVERSO);
      await this.playScript(EP3C_CENA18_VIGIA_ENCERRAMENTO);

      // 3 Pós-Créditos (Cenas 19, 20 e 21)
      const darkBg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05030a, 1)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(10900);
      AudioSystem.playMusic(this, 'mystery');

      const mvSp = this.add.sprite(centerX(), 98, 'hero_mv', 0).setScale(2.0).setScrollFactor(0).setDepth(10910);
      await this.playScript(EP3C_CENA19_POS_RACHADURA);
      mvSp.destroy();

      const arqSp = this.add.sprite(centerX(), 96, 'arquiteto_vision', 0).setScale(1.9).setScrollFactor(0).setDepth(10910);
      await this.playScript(EP3C_CENA20_POS_ARQUITETO);
      arqSp.destroy();

      const portal = this.add.ellipse(centerX(), 96, 68, 44, PALETTE.BRIGHT_RED, 0.55).setScrollFactor(0).setDepth(10908);
      portal.setStrokeStyle(3, PALETTE.ORANGE, 1);
      await this.playScript(EP3C_CENA21_POS_SANTINA);
      portal.destroy();
      darkBg.destroy();

      this.ep3c.cena14_21FinalDone = true;
      this.ep3c.ep3CanionComplete = true;
      this.ep3c.NEXT_LOCATION = 'Cidadela de Santina';
      SaveSystem.markEpisodeComplete(3);
      this.persistGame();

      await this.watcher.triggerWatcher('ep3c_encerramento');
      this.showEpisode3CompleteOverlay();
    } finally {
      await lb.close();
      this.inCutscene = false;
    }
  }

  async handleInteract(item) {
    if (this.inBattle) {
      UIBuilder.showToast(this, 'Derrote os inimigos do setor primeiro!', PALETTE.BRIGHT_RED, 48);
      return;
    }

    switch (item.type) {
      case 'refugio_boleto':
        if (!this.ep3c.sideGatoStarted) {
          this.ep3c.sideGatoStarted = true;
          await this.playScript(EP3C_SIDE1_GATO_INTRO);
          this.persistGame();
        } else if (this.ep3c.sideGatoDone) {
          UIBuilder.showToast(this, 'Boleto: "O siamês tá de bucha cheia! Bora derrubar Mv!"', PALETTE.LIME, 48);
        } else {
          UIBuilder.showToast(this, 'Boleto: "Os suprimentos do gato tão no canto esquerdo do Mirante das Teias!"', PALETTE.BRIGHT_GOLD, 50);
        }
        break;

      case 'refugio_fogueira':
        if (!this.ep3c.cena06FogueiraDone) {
          this.ep3c.cena06FogueiraDone = true;
          await this.playScript(EP3C_CENA06_FOGUEIRA_FERIDA);
          this.persistGame();
        }
        this.party.fullHealSquad();
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, 'Esquadrão descansou na Fogueira e recuperou 100% HP!', PALETTE.LIME, 48);
        this.refreshHud();
        break;

      case 'refugio_pinaculo_portal':
        if (this.worldState.getPilarsDone() < 3) {
          UIBuilder.showToast(this, `Pináculo bloqueado! Destrua os 3 Pilares primeiro (${this.worldState.getPilarsDone()}/3)!`, PALETTE.ORANGE, 52);
          return;
        }
        if (!this.ep3c.cena10_11ComandanteMvDone) {
          this.ep3c.cena10_11ComandanteMvDone = true;
          await this.playScript(EP3C_CENA10_COMANDANTE_MV);
          await this.playScript(EP3C_CENA11_PONTE_PARTIDA);
          this.persistGame();
        }
        this.transitionToMap('ep3c_praca_vanguarda', 192, 178, 'up');
        break;

      case 'farol_purga_trigger':
        if (!this.ep3c.cena14_21FinalDone) {
          await this.startFinalPinaculoBoss();
        }
        break;

      case 'side1_suprimentos_gato':
        this.ep3c.sideGatoDone = true;
        item.sprite?.destroy?.();
        await this.playScript(EP3C_SIDE1_GATO_FIM);
        this.party.potions = Math.min(10, this.party.potions + 3);
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 1 Concluída! +3 Poções & Memória de Mv!', PALETTE.LIME, 52);
        this.persistGame();
        this.refreshHud();
        break;

      case 'side2_folha':
        this.ep3c.sideFolhasFound[item.folhaId] = true;
        item.sprite?.destroy?.();
        AudioSystem.playPage(this);
        if (this.worldState.getFolhasCount() >= 3 && !this.ep3c.sideFolhasDone) {
          this.ep3c.sideFolhasDone = true;
          const lima = this.party.getMemberById('lima');
          if (lima) lima.atk += 6;
          await this.playScript(EP3C_SIDE2_FOLHAS_FIM);
          UIBuilder.showToast(this, 'Missão Sec. 2 Concluída! Lima +6 ATQ na Caneta Flamejante!', PALETTE.CYAN, 54);
        } else {
          UIBuilder.showToast(this, `Folha Cinzenta coletada (${this.worldState.getFolhasCount()}/3)!`, PALETTE.CYAN, 48);
        }
        this.persistGame();
        this.refreshHud();
        break;

      case 'side3_transmissor_br364':
        this.ep3c.sideEcoDone = true;
        item.sprite?.destroy?.();
        const marya = this.party.getMemberById('marya');
        if (marya) marya.atk += 6;
        await this.playScript(EP3C_SIDE3_ECO_FIM);
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 3 Concluída! Sobrecarga no Chicote de Marya (+6 ATQ)!', PALETTE.LIME, 54);
        this.persistGame();
        this.refreshHud();
        break;

      case 'side4_treino_conviccao':
        if (this.ep3c.sideConviccaoDone) {
          UIBuilder.showToast(this, 'Treino de Convicção já concluído! Escudo de Jason no máximo.', 0x38bdf8, 48);
          return;
        }
        this.ep3c.sideConviccaoDone = true;
        const jason = this.party.getMemberById('jason');
        if (jason) { jason.maxHp += 35; jason.hp = jason.maxHp; }
        await this.playScript(EP3C_SIDE4_CONVICCAO_FIM);
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 4 Concluída! Escudo Holográfico de Jason (+35 HP Máx.)!', 0x38bdf8, 54);
        this.persistGame();
        this.refreshHud();
        break;

      case 'lore':
        if (item.text) UIBuilder.showToast(this, item.text, PALETTE.CYAN, 52);
        break;
      default:
        break;
    }
  }

  showEpisode3CompleteOverlay() {
    const d = 11600;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.90).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 156, 28, 312, 182, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 1 });
    const t1 = UIBuilder.createText(this, centerX(), 40, 'FIM DO EPISÓDIO 3', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 56, 'CÂNION DAS TEIAS — O PRIMEIRO UNIVERSO SALVO', { color: 0x38bdf8, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 76, `Pilares: 3/3  •  Secundárias: ${this.worldState.getSideQuestsDone()}/4`, { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 94, 'Variantes Desmascaradas & Aliança do Multiverso: ATIVA', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 112, 'Coroa de 7 Pontas Completa • Grimório Trincado', { color: PALETTE.NEON_VIOLET, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t6 = UIBuilder.createText(this, centerX(), 132, 'PRÓXIMO: EPISÓDIO 4 — A GUERRA CIVIL EM SANTINA', { color: PALETTE.ORANGE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'ep4_santina', label: 'JOGAR EP. 4 — GUERRA CIVIL EM SANTINA', enabled: true },
        { id: 'replay', label: 'REJOGAR CÂNION DAS TEIAS', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 108, startY: 148, spacingY: 17, hitWidth: 216, depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'ep4_santina') {
            SaveSystem.startEpisode4SantinaFromCurrent();
            this.scene.start('Ep4SantinaScene');
          } else if (opt.id === 'replay') {
            SaveSystem.startEpisode3CanionFromCurrent();
            this.scene.restart();
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );
    this.endOverlayObjects = [bg, panel, t1, t2, t3, t4, t5, t6, menu];
  }

  togglePause() {
    if (this.inCutscene || this.watcher.isBusy() || this.endOverlayObjects.length > 0) return;
    if (this.isPaused) {
      this.pauseObjects.forEach((o) => o?.destroy?.());
      this.pauseObjects = [];
      this.isPaused = false;
      this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
      return;
    }
    this.isPaused = true;
    this.game?.events?.emit(AUDIO_EVENTS.GAME_PAUSED, { fator: 0.4 });
    AudioSystem.playConfirm(this);
    const d = 11500;
    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.78).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setInteractive();
    const panel = UIBuilder.drawPanel(this, centerX() - 166, 20, 332, 198, { borderColor: 0x38bdf8, depth: d + 1 });
    const title = UIBuilder.createText(this, centerX(), 28, 'EPISÓDIO 3 — CÂNION DAS TEIAS', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3 });
    const hero = this.player.getActiveHero();
    const hInfo = UIBuilder.createText(this, centerX(), 46, `[${hero.slot}] ${hero.name} • ${hero.weapon}`, { color: hero.color, originX: 0.5, depth: d + 3 });
    const status = UIBuilder.createText(
      this, centerX(), 62,
      `Pilares: ${this.worldState.getPilarsDone()}/3  •  Secundárias: ${this.worldState.getSideQuestsDone()}/4  •  Poções: ${this.party.potions}`,
      { color: PALETTE.CYAN, originX: 0.5, depth: d + 3 }
    );
    const obj = UIBuilder.createText(this, centerX(), 78, this.worldState.getObjectiveSummary(), { color: PALETTE.WHITE, originX: 0.5, depth: d + 3 });
    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'resume', label: 'CONTINUAR [ESC/TAB]', enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'controls', label: 'CONTROLES', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 80, startY: 106, spacingY: 20, hitWidth: 160, depth: d + 5,
        onSelect: (opt) => {
          if (opt.id === 'save') {
            this.persistGame();
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Episódio 3 salvo!', PALETTE.LIME, 48);
            this.togglePause();
          } else if (opt.id === 'controls') {
            this.persistGame();
            this.togglePause();
            this.scene.start('ControlsScene', { returnTo: 'Ep3CanionTeiasScene' });
          } else if (opt.id === 'title') {
            this.scene.start('TitleScene');
          } else {
            this.togglePause();
          }
        },
      }
    );
    this.pauseObjects = [backdrop, panel, title, hInfo, status, obj, menu];
  }

  findNearestInteract() {
    let best = null;
    let bestDist = 36;
    this.interactables.forEach((it) => {
      if (!it.sprite?.active) return;
      const d = Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, it.x, it.y);
      if (d < bestDist) { bestDist = d; best = it; }
    });
    return best;
  }

  update(time, delta) {
    if (GamepadSystem.justPressed('start') || (this.isPaused && GamepadSystem.justPressed('cancel'))) {
      GamepadSystem.consumeAction('cancel');
      this.togglePause();
    }
    const dtSec = delta / 1000;
    this.multiverseCam?.update(time, delta);
    this.atmosphere?.update(time, delta);
    if (this.objectiveCompass && this.currentMapId) {
      const e3 = this.ep3c || {};
      let targetMapId = null;
      let targetLabel = '';
      let localTarget = null;
      if (!e3.cena01_02AberturaDone) { targetMapId = 'ep3c_mirante_teias'; targetLabel = 'MIRANTE'; }
      else if (!e3.cena04SentinelaTeiasDone) { targetMapId = 'ep3c_viaduto_suspenso'; targetLabel = 'VIADUTO'; }
      else if (!e3.cena05BoletoRefugioDone) { targetMapId = 'ep3c_fenda_refugio'; targetLabel = 'BOLETO'; localTarget = { x: 146, y: 112 }; }
      else if (!e3.cena06FogueiraDone) { targetMapId = 'ep3c_fenda_refugio'; targetLabel = 'FOGUEIRA'; localTarget = { x: 192, y: 122 }; }
      else if (!e3.pilarNorteDone) { targetMapId = 'ep3c_pilar_norte'; targetLabel = 'PILAR NORTE'; }
      else if (!e3.pilarOesteDone) { targetMapId = 'ep3c_pilar_oeste'; targetLabel = 'PILAR OESTE'; }
      else if (!e3.pilarLesteDone) { targetMapId = 'ep3c_pilar_leste'; targetLabel = 'PILAR LESTE'; }
      else if (!e3.cena10_11ComandanteMvDone) { targetMapId = 'ep3c_fenda_refugio'; targetLabel = 'PORTAL'; localTarget = { x: 246, y: 66 }; }
      else if (!e3.pracaVanguardaCleared) { targetMapId = 'ep3c_praca_vanguarda'; targetLabel = 'PRACA'; }
      else if (!e3.rampaPinaculoCleared) { targetMapId = 'ep3c_rampa_pinaculo'; targetLabel = 'RAMPA'; }
      else if (!e3.cena14_21FinalDone) { targetMapId = 'ep3c_pinaculo_teias'; targetLabel = 'FAROL / MV'; localTarget = { x: 192, y: 58 }; }

      this.objectiveCompass.update(delta, {
        hidden: Boolean(this.inBattle || this.inCutscene || this.isPaused || this.watcher?.isBusy?.() || this.endOverlayObjects.length > 0),
        maps: EP3_CANION_MAPS,
        currentMapId: this.currentMapId,
        entrances: this.entrances || [],
        targetMapId,
        targetLabel,
        localTarget,
      });
    }

    this.particles.forEach((p) => {
      p.x += p._vx * dtSec;
      p.y += p._vy * dtSec;
      if (p.y < 24) { p.y = GAME_HEIGHT; p.x = Phaser.Math.Between(8, GAME_WIDTH - 8); }
    });

    if (this.isPaused || this.inCutscene || this.isTransitioning || this.watcher.isBusy() || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    // Se todo esquadrão cair: cura 60% e recua com segurança (sem travar!)
    const allDown = this.party.members.filter((m) => m.unlocked).every((m) => m.hp <= 0);
    if (allDown) {
      this.party.members.forEach((m) => { if (m.unlocked) m.hp = Math.max(1, Math.round(m.maxHp * 0.6)); });
      AudioSystem.playCancel(this);
      UIBuilder.showToast(this, 'Esquadrão reagrupado! Recarregando setor com 60% HP!', PALETTE.ORANGE, 50);
      this.transitionToMap(this.currentMapId, 192, 178, 'up');
      return;
    }

    // Cena 03 & 04 no Viaduto Suspenso: holofotes de stealth + emboscada do Sentinela de Teias no centro!
    if (this.stealthGfx) {
      this.stealthGfx.clear();
      if (this.currentMapId === 'ep3c_viaduto_suspenso' && !this.ep3c.cena04SentinelaTeiasDone && !this.inBattle) {
        const cones = [
          { x: 120 + Math.sin(time / 700) * 44, y: 120, r: 26 },
          { x: 264 + Math.cos(time / 660) * 44, y: 92, r: 26 },
        ];
        cones.forEach((c) => {
          this.stealthGfx.fillStyle(PALETTE.BRIGHT_RED, 0.24);
          this.stealthGfx.fillCircle(c.x, c.y, c.r);
          this.stealthGfx.lineStyle(1, PALETTE.BRIGHT_RED, 0.78);
          this.stealthGfx.strokeCircle(c.x, c.y, c.r);
          if (
            Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, c.x, c.y) < c.r &&
            !this.player.isCrouching &&
            time >= this.stealthAlertUntil
          ) {
            this.stealthAlertUntil = time + 8000;
            AudioSystem.playCancel(this);
            UIBuilder.showToast(this, 'Holofote detectou o grupo! Batedores chegando!', PALETTE.BRIGHT_RED, 48);
            this.spawnWave('viaduto_stealth_alert', [
              new Caca_Frota_Arquiteto(this, c.x, Math.max(44, c.y - 24), { maxHp: 85 }),
              new Caca_Frota_Arquiteto(this, Math.min(340, c.x + 28), c.y, { maxHp: 85 }),
            ]);
          }
        });
        // Ao chegar no centro norte do Viaduto (y <= 78): Emboscada do Sentinela de Teias (Cena 04)!
        if (this.player.sprite.y <= 78 && !this._sentinelaTeiasTriggered) {
          this._sentinelaTeiasTriggered = true;
          this.inCutscene = true;
          this.playScript(EP3C_CENA04_SENTINELA_TEIAS_INTRO)
            .then(() => {
              AudioSystem.playMusic(this, 'boss');
              this.spawnWave('cena04_sentinela_teias', [
                new Sentinela_Teias(this, 192, 54),
                new Caca_Frota_Arquiteto(this, 108, 68, { maxHp: 80 }),
              ]);
            })
            .finally(() => {
              this.inCutscene = false;
            });
        }
      }
    }

    const activeEnemies = this.enemies.filter((e) => e.alive);
    this.player.update(time, this.keys, activeEnemies, this.projectiles);
    activeEnemies.forEach((e) => e.update(time, this.player));

    if (this.inBattle && activeEnemies.length === 0 && this.battleTag) {
      this.onWaveCleared(this.battleTag);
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
          hit.takeDamage(p.damage, 0, 0, 60, p.reflected);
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
        this.transitionToMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
        return;
      }
    }

    const near = this.findNearestInteract();
    if (near) {
      this.promptBg.setVisible(true);
      this.promptText.setText(near.prompt).setVisible(true);
    } else {
      this.promptBg.setVisible(false);
      this.promptText.setVisible(false);
    }

    const interact = Phaser.Input.Keyboard.JustDown(this.keys.e)
      || Phaser.Input.Keyboard.JustDown(this.keys.enter)
      || GamepadSystem.justPressed('confirm');

    if (interact && near && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      this.isInteracting = true;
      this.handleInteract(near).finally(() => { this.isInteracting = false; });
    }
  }
}
