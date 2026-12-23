/**
 * Ep4SantinaScene: Cena oficial completa do EPISÓDIO 4 — A GUERRA CIVIL EM SANTINA (v2.0 — 20 Cenas Canônicas).
 * - 7 Mapas Monumentais: Portões de Ferro, Distrito Central, Reatores Ala Leste, Ponte das Catacumbas,
 *   Catacumbas de Santina, Escadaria do Palácio Imperial e Sala do Trono do Arquiteto.
 * - Guerra em 3 Frentes: Coalizão (8 Jogáveis + 6 Variantes Aliadas) vs. Império do Arquiteto vs. Mv, o Usurpador!
 * - Cutscene da Execução de Medeiros por Mv + Chefe Cap. 2 (Mv Usurpador 3200 HP) + Chefe Final (O Arquiteto 5600 HP
 *   com interferência de Mv) + Protocolo Ômega (Sesc Flutuando no Vazio) + 3 Pós-Créditos gancho para o Episódio 5!
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP4_SANTINA_MAPS, TILE_SIZE_EP4, EP4_SOLID_TILES } from '../data/maps/ep4SantinaMaps.js';
import {
  EP4_VIGIA_PRESETS,
  EP4_CENA01_FRONTEIRA_FERRO,
  EP4_CENA02_COALIZAO,
  EP4_CENA03_DOIS_LADOS,
  EP4_CENA04_SENTENCA_DESCARTE,
  EP4_CENA05_REATORES_LESTE,
  EP4_CENA06_ECO_CATACUMBAS,
  EP4_CENA07_FIM_CAPATAZ,
  EP4_CENA08_EXECUCAO_MEDEIROS,
  EP4_CENA09_SENHOR_MULTIVERSO,
  EP4_CENA10_MV_FUGA_TRONO,
  EP4_CENA11_CORRIDA_PALACIO,
  EP4_CENA12_SALA_TRONO,
  EP4_CENA13_VERDADE_COROA,
  EP4_CENA14_GOLPE_CRUZADO_MV,
  EP4_CENA15_PROTOCOLO_OMEGA,
  EP4_CENA16_RUMO_ULTIMO_DIA,
  EP4_CENA17_VESPERA_FINAL,
  EP4_CENA18_POS_JURAMENTO_VIGIA,
  EP4_CENA19_POS_TRONO_PATIO,
  EP4_CENA20_POS_CARTAO_EP5,
} from '../data/scriptEp4Santina.js';
import { PlayerEp3 } from '../entities/PlayerEp3.js';
import {
  Caca_Frota_Arquiteto,
  Bot_Vanguarda_Assalto,
  Bot_Vanguarda_Atirador,
  Bot_Vanguarda_Pesado,
  Guarda_Imperial_Santina,
  Torre_Laser_Santina,
  Tanque_Vazio_Santina,
  Boss_Mv_Usurpador,
  Boss_Arquiteto_Santina,
} from '../entities/Ep4SantinaEnemies.js';
import { AranhaversoRenderer } from '../systems/AranhaversoRenderer.js';
import { AtmosphereSystem } from '../systems/AtmosphereSystem.js';
import { ObjectiveCompass } from '../systems/ObjectiveCompass.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AUDIO_EVENTS } from '../systems/MultiverseAudioManager.js';
import {
  preloadEpisode4Background,
  resolveEp4MapTrack,
} from '../systems/Ep4SantinaAudioHooks.js';
import { CutsceneSystem } from '../systems/CutsceneSystem.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { DialogueAndWatcherSystem } from '../systems/DialogueAndWatcherSystem.js';
import { Ep4SantinaWorldState } from '../systems/Ep4SantinaWorldState.js';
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

Object.assign(VIGIA_TUTORIALS, EP4_VIGIA_PRESETS);

export class Ep4SantinaScene extends Phaser.Scene {
  constructor() {
    super('Ep4SantinaScene');
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    preloadEpisode4Background(this, '../assets/audio');
    PartyManager.ensureSprites(this);
    AranhaversoRenderer.ensureEp3Sprites(this);

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state || state.activeChapter !== 7) {
      state = SaveSystem.startEpisode4SantinaFromCurrent();
    }
    this.saveState = state;
    this.worldState = new Ep4SantinaWorldState(this.saveState);
    this.ep4 = this.worldState.data;

    // Os 8 heróis jogáveis ([1]..[6] Originais + [7] Lipe + [8] Boleto) com Forja Elemental + Jason Holográfico!
    this.party = new PartyManager({
      boletoUnlocked: true,
      acerolaUpgrade: true,
      maryaUpgrade: true,
      elementalForge: true,
      jasonHologramPower: true,
      lipePlayable: true,
      teamEnergy: this.saveState.ultimate ?? 50,
      potions: this.saveState.potions ?? 6,
      savedState: this.ep4.partyState,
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
      this.saveState.areaId && EP4_SANTINA_MAPS[this.saveState.areaId]
        ? this.saveState.areaId
        : 'ep4_portoes_santina';
    const spawnX = this.saveState.position?.x || 192;
    const spawnY = this.saveState.position?.y || 176;

    this.player = new PlayerEp3(this, spawnX, spawnY, this.party, {
      facing: this.saveState.facing || 'up',
    });
    this.worldPhysics.registerEntity(this.player.sprite, 0);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);

    this.loadMap(startMap, spawnX, spawnY, this.saveState.facing || 'up');
    this.refreshHud();
    this.cameras.main.fadeIn(360, 0, 0, 0);

    this.events.once('shutdown', () => {
      this.events.emit(AUDIO_EVENTS.GAME_RESUMED);
      AudioSystem.setMusicRate(this, 1.0);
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
    this.hudLine = this.add.rectangle(0, 24, GAME_WIDTH, 1, PALETTE.BRIGHT_RED, 0.65)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudPortrait = this.add.sprite(12, 12, 'portraits_ep1', 0)
      .setDisplaySize(20, 20).setScrollFactor(0).setDepth(d + 2);
    this.hudHpTxt = UIBuilder.createText(this, 90, 5, '190', { color: PALETTE.WHITE, depth: d + 2 });
    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    this.areaTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 2, 'Santina', {
      color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 2,
    });
    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 13, '', {
      color: PALETTE.ORANGE, originX: 1, depth: d + 2,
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
      this.party.teamEnergy >= 100 ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET
    );
    const def = EP4_SANTINA_MAPS[this.currentMapId];
    this.areaTxt.setText(def?.title || 'Santina');
    const nuc = this.worldState.getNucleosDone();
    this.objectiveTxt.setText(`NÚCLEOS ${nuc}/3 • POÇ ${this.party.potions}`).setTint(PALETTE.ORANGE);
  }

  persistGame() {
    const active = this.player.getActiveHero();
    this.ep4.partyState = this.party.serialize();
    this.saveState.activeChapter = 7;
    this.saveState.chapter = 7;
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

  decorateSantinaMap(mapId, w, h) {
    const theme = EP4_SANTINA_MAPS[mapId]?.theme || 'portoes';
    const artKey = `bg_${mapId}`;

    if (this.textures.exists(artKey)) {
      const bg = this.add.image(0, 0, artKey)
        .setOrigin(0, 0)
        .setDisplaySize(w, h)
        .setDepth(1);
      this.mapGroup.add(bg);
    } else {
      const g = this.add.graphics().setDepth(2);
      const bgCol = theme === 'trono' ? 0x1e1b2e : theme === 'catacumbas' ? 0x160912 : 0x14121f;
      const floorCol = theme === 'trono' ? 0x3b3556 : theme === 'catacumbas' ? 0x2a1822 : theme === 'reatores' ? 0x1f2937 : 0x2b2938;

      g.fillStyle(bgCol, 1);
      g.fillRect(0, 0, w, h);
      g.fillStyle(floorCol, 1);
      g.fillRect(16, 16, w - 32, h - 32);
      g.lineStyle(2, theme === 'trono' ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_GOLD, 0.45);
      g.strokeRect(16, 16, w - 32, h - 32);
      this.mapGroup.add(g);
    }

    if (this.atmosphere) {
      const lights = [];
      let preset = 'caos_sombrio';
      if (theme === 'trono') {
        preset = 'noite';
        lights.push({ x: 76, y: 66, radius: 48, color: 'rgba(255,175,70,0.34)' });
        lights.push({ x: 308, y: 66, radius: 48, color: 'rgba(255,175,70,0.34)' });
        lights.push({ x: 192, y: 62, radius: 74, color: 'rgba(200,150,255,0.32)' });
      } else if (theme === 'catacumbas') {
        lights.push({ x: 192, y: 92, radius: 66, color: 'rgba(255,60,90,0.32)' });
      } else if (theme === 'reatores') {
        preset = 'noite';
        lights.push({ x: 120, y: 54, radius: 42, color: 'rgba(56,189,248,0.32)' });
        lights.push({ x: 292, y: 54, radius: 42, color: 'rgba(56,189,248,0.32)' });
        lights.push({ x: 292, y: 168, radius: 42, color: 'rgba(56,189,248,0.32)' });
      }
      this.atmosphere.configure({
        preset,
        worldW: w,
        worldH: h,
        lights,
        enableLeaves: false,
        enableDust: true,
        enableClouds: theme !== 'trono' && theme !== 'catacumbas',
      });
    }

    // Brasas / fagulhas de guerra civil em Santina
    for (let i = 0; i < 14; i += 1) {
      const dot = this.add.rectangle(
        Phaser.Math.Between(8, GAME_WIDTH - 8),
        Phaser.Math.Between(26, GAME_HEIGHT - 8),
        2, 2,
        theme === 'trono' ? PALETTE.WHITE : (i % 2 === 0 ? PALETTE.BRIGHT_RED : PALETTE.NEON_VIOLET),
        0.55
      ).setScrollFactor(0).setDepth(9200);
      dot._vx = Phaser.Math.FloatBetween(-10, 4);
      dot._vy = Phaser.Math.FloatBetween(-24, -8);
      this.particles.push(dot);
    }
  }

  spawnVariantAlliesVisual() {
    // Mostra as Variantes aliadas dando suporte no flanco esquerdo nas batalhas campais!
    ['marcelo_lima', 'hero_marya', 'hero_andrey'].forEach((k, idx) => {
      const v = this.add.sprite(36, 72 + idx * 42, k, 0).setOrigin(0.5, 0.85).setTint(0x7dd3fc).setDepth(8050);
      this.tweens.add({ targets: v, y: v.y - 3, yoyo: true, repeat: -1, duration: 480 + idx * 70 });
      this.variantAllies.push(v);
    });
  }

  loadMap(mapId, spawnX, spawnY, facing = 'down') {
    const def = EP4_SANTINA_MAPS[mapId];
    if (!def) return;
    this._mapLoadToken += 1;
    const token = this._mapLoadToken;
    this.isInteracting = false;
    this.inCutscene = false;
    this.clearMap();
    this.currentMapId = mapId;

    const rows = def.grid.length;
    const cols = def.grid[0].length;
    this.worldW = cols * TILE_SIZE_EP4;
    this.worldH = rows * TILE_SIZE_EP4;
    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);
    this.multiverseCam.setWorldBounds(0, 0, this.worldW, this.worldH);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (EP4_SOLID_TILES.has(def.grid[r][c])) {
          const wall = this.add.rectangle(c * TILE_SIZE_EP4 + 8, r * TILE_SIZE_EP4 + 8, TILE_SIZE_EP4, TILE_SIZE_EP4, 0x000000, 0);
          this.physics.add.existing(wall, true);
          this.worldPhysics.groundWalls.add(wall);
          this.mapGroup.add(wall);
        }
      }
    }

    (def.obstacles || []).forEach((ob) => {
      const box = this.add.rectangle(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w, ob.h, 0x000000, 0);
      this.physics.add.existing(box, true);
      this.worldPhysics.groundWalls.add(box);
      this.mapGroup.add(box);
    });

    this.decorateSantinaMap(mapId, this.worldW, this.worldH);
    AudioSystem.setMusicRate(this, 1.0);
    AudioSystem.playMusic(this, resolveEp4MapTrack(mapId, this.ep4));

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
      const pad = this.add.rectangle(ent.x + ent.w / 2, ent.y + ent.h / 2, Math.min(ent.w, 34), Math.min(ent.h, 16), PALETTE.BRIGHT_RED, 0.22).setDepth(4500);
      pad.setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 0.7);
      this.mapGroup.add(pad);
    });

    (def.interactables || []).forEach((item) => {
      if (item.type === 'reator_nucleo' && this.ep4.reatoresNucleos?.[item.nucleoId]) return;
      if (item.type === 'central_bloqueio' && this.ep4.centralBloqueioDone) return;
      const spr = this.add.sprite(item.x, item.y, 'props_objects', item.frame ?? 6)
        .setOrigin(0.5, 0.5).setTint(item.type === 'reator_nucleo' ? PALETTE.NEON_VIOLET : 0xffffff)
        .setDepth(computeEntityDepth(item.y));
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

    // Cenas 01 & 02: Portões de Ferro de Santina (Batalha Campal com Variantes!)
    if (mapId === 'ep4_portoes_santina' && !this.ep4.cena01_02PortoesDone) {
      await this.watcher.triggerWatcher('ep4_abertura');
      await this.playScript(EP4_CENA01_FRONTEIRA_FERRO);
      await this.playScript(EP4_CENA02_COALIZAO);
      if (isStale()) return;
      this.spawnVariantAlliesVisual();
      AudioSystem.playMusic(this, 'ep4_coalizao');
      UIBuilder.showToast(this, 'PORTÕES DE SANTINA — DERRUBE A GUARDA IMPERIAL E TORRES!', PALETTE.BRIGHT_RED, 52);
      this.spawnWave('portoes_wave', [
        new Torre_Laser_Santina(this, 104, 58),
        new Torre_Laser_Santina(this, 280, 58),
        new Guarda_Imperial_Santina(this, 148, 86),
        new Guarda_Imperial_Santina(this, 236, 86),
        new Bot_Vanguarda_Pesado(this, 192, 68),
      ]);
      return;
    }

    // Cena 03: Distrito Central Dividido
    if (mapId === 'ep4_distrito_central' && !this.ep4.cena03DistritoDone) {
      this.ep4.cena03DistritoDone = true;
      await this.playScript(EP4_CENA03_DOIS_LADOS);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'ep4_coalizao');
      this.spawnWave('distrito_wave', [
        new Guarda_Imperial_Santina(this, 96, 68),
        new Guarda_Imperial_Santina(this, 288, 68),
        new Bot_Vanguarda_Atirador(this, 142, 114),
        new Bot_Vanguarda_Atirador(this, 242, 114),
      ]);
      return;
    }

    // Cena 05: Reatores da Ala Leste
    if (mapId === 'ep4_ala_leste' && !this.ep4.cena05ReatoresIntroDone) {
      this.ep4.cena05ReatoresIntroDone = true;
      await this.playScript(EP4_CENA05_REATORES_LESTE);
      await this.watcher.triggerWatcher('ep4_reatores');
      if (isStale()) return;
      AudioSystem.playMusic(this, 'ep4_coalizao');
      this.spawnWave('reatores_wave', [
        new Tanque_Vazio_Santina(this, 212, 108),
        new Guarda_Imperial_Santina(this, 136, 68),
        new Guarda_Imperial_Santina(this, 272, 142),
      ]);
      return;
    }

    // Cena 06: Ponte das Catacumbas
    if (mapId === 'ep4_ponte_catacumbas' && !this.ep4.cena06PonteEcoDone) {
      this.ep4.cena06PonteEcoDone = true;
      this.cameras.main.shake(320, 0.015);
      this.cameras.main.flash(240, 200, 90, 255);
      AudioSystem.playExplosion(this);
      await this.playScript(EP4_CENA06_ECO_CATACUMBAS);
      this.persistGame();
      return;
    }

    // Cenas 07, 08, 09 e 10: Catacumbas — EXECUÇÃO DE MEDEIROS POR MV + CHEFE MV USURPADOR!
    if (mapId === 'ep4_catacumbas_santina' && !this.ep4.cena07_10CatacumbasMvDone) {
      await this.runMedeirosExecutionAndStartMvBoss();
      return;
    }

    // Cena 11: Escadaria do Palácio Imperial (2 Ondas Pesadas!)
    if (mapId === 'ep4_palacio_escadaria' && !this.ep4.cena11PalacioEscadariaDone) {
      await this.playScript(EP4_CENA11_CORRIDA_PALACIO);
      if (isStale()) return;
      this.spawnVariantAlliesVisual();
      AudioSystem.setMusicRate(this, 1.0);
      AudioSystem.playMusic(this, 'ep4_coalizao');
      UIBuilder.showToast(this, 'ESCADARIA DO PALÁCIO — ONDA 1/2: GUARDA IMPERIAL!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('palacio_wave_1', [
        new Guarda_Imperial_Santina(this, 96, 68),
        new Guarda_Imperial_Santina(this, 288, 68),
        new Bot_Vanguarda_Pesado(this, 192, 58),
        new Caca_Frota_Arquiteto(this, 140, 114, { maxHp: 130 }),
        new Caca_Frota_Arquiteto(this, 244, 114, { maxHp: 130 }),
      ]);
    }
  }

  // Cutscene Paralela (Cena 04): A Sentença do Descarte (Palácio de Santina — Arquiteto, Mv & Medeiros Forjado)
  async playSentencaDescarteCutscene() {
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    const objs = [];
    const addO = (o, d = 10905) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    try {
      AudioSystem.playMusic(this, 'ep4_palacio_trono');
      addO(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x070410, 1).setOrigin(0, 0), 10900);
      if (this.textures.exists('bg_ep4_trono_arquiteto')) {
        const bg = addO(
          this.add.image(centerX(), GAME_HEIGHT / 2, 'bg_ep4_trono_arquiteto')
            .setDisplaySize(GAME_WIDTH + 16, GAME_HEIGHT + 10)
            .setTint(0xb496d8)
            .setAlpha(0.72),
          10901
        );
        this.tweens.add({ targets: bg, scaleX: bg.scaleX * 1.04, scaleY: bg.scaleY * 1.04, duration: 9500, yoyo: true, repeat: -1 });
      }
      addO(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x070410, 0.38).setOrigin(0, 0), 10902);

      addO(UIBuilder.createText(this, centerX(), 26, 'PALÁCIO DE SANTINA — A SENTENÇA DO DESCARTE', {
        color: PALETTE.BRIGHT_RED, originX: 0.5, depth: 10912,
      }), 10912);
      const arqHalo = addO(this.add.circle(centerX(), 88, 36, PALETTE.NEON_VIOLET, 0.24), 10906);
      this.tweens.add({ targets: arqHalo, scale: 1.25, alpha: 0.1, yoyo: true, repeat: -1, duration: 720 });
      const mvKey = this.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv';
      addO(this.add.ellipse(centerX() - 78, 138, 36, 9, 0x000000, 0.45), 10909);
      addO(this.add.sprite(centerX() - 78, 110, mvKey, 0).setScale(2.0), 10910);
      addO(this.add.sprite(centerX(), 86, 'arquiteto_vision', 0).setScale(2.0).setAlpha(0.94), 10908);
      const medAura = addO(this.add.circle(centerX() + 78, 110, 26, 0xd946ef, 0.25), 10907);
      this.tweens.add({ targets: medAura, scale: 1.22, alpha: 0.1, yoyo: true, repeat: -1, duration: 540 });
      addO(this.add.ellipse(centerX() + 78, 138, 36, 9, 0x000000, 0.45), 10909);
      addO(this.add.sprite(centerX() + 78, 110, 'boss_medeiros', 0).setScale(1.5).setTint(0xd946ef), 10910);
      await this.playScript(EP4_CENA04_SENTENCA_DESCARTE);
    } finally {
      objs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
      await lb.close();
      this.inCutscene = false;
      AudioSystem.playMusic(this, resolveEp4MapTrack(this.currentMapId, this.ep4));
    }
  }

  // Cenas 07–10: Execução definitiva de Medeiros por Mv + Declaração "Senhor do Multiverso" + Chefe Mv Usurpador!
  async runMedeirosExecutionAndStartMvBoss() {
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    const objs = [];
    try {
      AudioSystem.playMusic(this, 'ep4_catacumbas');
      const mvKey = this.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv';
      const medSpr = this.add.sprite(192, 102, 'boss_medeiros', 0).setScale(1.3).setTint(0x94a3b8).setAngle(-14).setDepth(8400);
      const mvSpr = this.add.sprite(192, 66, mvKey, 0).setScale(1.35).setTint(0xf43f5e).setDepth(8410);
      const mvAura = this.add.circle(192, 66, 22, PALETTE.NEON_VIOLET, 0.26).setDepth(8405);
      this.tweens.add({ targets: mvAura, scale: 1.3, alpha: 0.1, yoyo: true, repeat: -1, duration: 480 });
      objs.push(medSpr, mvSpr, mvAura);

      await this.playScript(EP4_CENA07_FIM_CAPATAZ);

      // EXECUÇÃO À QUEIMA-ROUPA: Corte seco na trilha + feixe sombrio + estilhaços + 12 orbes da Forja sugados por Mv!
      AudioSystem.stopMusic(this, 50);
      AudioSystem.playExplosion(this);
      AudioSystem.playHeavy(this);
      this.cameras.main.flash(360, 255, 50, 100);
      this.cameras.main.shake(520, 0.025);

      const beam = this.add.rectangle(192, 84, 18, 46, 0xf43f5e, 0.95).setDepth(8418);
      const beamCore = this.add.rectangle(192, 84, 6, 46, 0xffffff, 1).setDepth(8419);
      this.tweens.add({ targets: [beam, beamCore], scaleX: 2.2, alpha: 0, duration: 380, onComplete: () => { beam.destroy(); beamCore.destroy(); } });

      const blast = this.add.circle(192, 102, 34, PALETTE.BRIGHT_RED, 0.85).setDepth(8420);
      this.tweens.add({ targets: blast, scale: 2.3, alpha: 0, duration: 500, onComplete: () => blast.destroy() });
      for (let s = 0; s < 14; s += 1) {
        const ang = (s / 14) * Math.PI * 2;
        const sh = this.add.rectangle(192, 102, 4, 4, s % 2 ? 0xd946ef : 0xf43f5e, 0.95).setDepth(8422);
        this.tweens.add({
          targets: sh,
          x: 192 + Math.cos(ang) * 48,
          y: 102 + Math.sin(ang) * 32,
          alpha: 0,
          duration: 460,
          onComplete: () => sh.destroy(),
        });
      }
      medSpr.destroy();

      for (let k = 0; k < 12; k += 1) {
        const ang = (k / 12) * Math.PI * 2;
        const orb = this.add.circle(192 + Math.cos(ang) * 36, 102 + Math.sin(ang) * 24, 4, k % 2 ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_GOLD, 0.95).setDepth(8425);
        this.tweens.add({
          targets: orb,
          x: 192,
          y: 66,
          scale: 0.2,
          duration: 620,
          delay: k * 25,
          ease: 'Cubic.easeIn',
          onComplete: () => orb.destroy(),
        });
      }
      await new Promise((r) => this.time.delayedCall(780, r));
      AudioSystem.playPact(this);
      const powerRing = this.add.circle(192, 66, 10, PALETTE.NEON_VIOLET, 0).setStrokeStyle(3, 0xf43f5e, 1).setDepth(8426);
      this.tweens.add({ targets: powerRing, scale: 5.5, alpha: 0, duration: 520, onComplete: () => powerRing.destroy() });
      mvSpr.setScale(1.5);

      this.ep4.medeiros_killed_by_mv = true;
      AudioSystem.playMusic(this, 'ep4_palacio_trono');
      await this.playScript(EP4_CENA08_EXECUCAO_MEDEIROS);
      this.ep4.mv_lord_ambition_revealed = true;
      await this.playScript(EP4_CENA09_SENHOR_MULTIVERSO);
      await this.watcher.triggerWatcher('ep4_catacumbas_mv');
    } finally {
      objs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
      await lb.close();
      this.inCutscene = false;
    }

    AudioSystem.setMusicRate(this, 1.0);
    AudioSystem.playMusic(this, 'ep4_boss_mv');
    this.spawnWave('cena10_mv_usurpador', [
      new Boss_Mv_Usurpador(this, 192, 74),
      new Bot_Vanguarda_Assalto(this, 96, 92),
      new Bot_Vanguarda_Atirador(this, 288, 92),
    ]);
  }

  async onMvUsurpadorEscape(boss) {
    this.inBattle = false;
    this.battleTag = null;
    this.inCutscene = true;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
    AudioSystem.setMusicRate(this, 1.0);
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.enemies.forEach((e) => { e.alive = false; e.cleanupVisuals?.(); e.sprite?.destroy?.(); });
    this.enemies = [];

    try {
      AudioSystem.playExplosion(this);
      AudioSystem.playMusic(this, resolveEp4MapTrack(this.currentMapId, this.ep4));
      this.cameras.main.shake(360, 0.018);
      this.cameras.main.flash(260, 220, 80, 255);
      await this.playScript(EP4_CENA10_MV_FUGA_TRONO);
      this.ep4.cena07_10CatacumbasMvDone = true;
      this.persistGame();
      UIBuilder.showToast(this, 'Mv subiu ao Palácio! Siga ao Norte para a Escadaria Imperial!', PALETTE.BRIGHT_GOLD, 54);
    } finally {
      this.inCutscene = false;
    }
  }

  async onWaveCleared(tag) {
    this.inBattle = false;
    this.battleTag = null;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);

    if (tag === 'palacio_wave_1') {
      // Continuidade sem flash: mantém `ep4_coalizao` tocando e acelera para a Onda Final 2/2!
      AudioSystem.setMusicRate(this, 1.04);
      UIBuilder.showToast(this, 'ESCADARIA IMPERIAL — ONDA FINAL 2/2: ELITE DO ARQUITETO!', PALETTE.BRIGHT_RED, 52);
      this.spawnWave('palacio_wave_2', [
        new Tanque_Vazio_Santina(this, 192, 64),
        new Guarda_Imperial_Santina(this, 92, 86),
        new Guarda_Imperial_Santina(this, 292, 86),
        new Bot_Vanguarda_Pesado(this, 136, 124),
        new Bot_Vanguarda_Pesado(this, 248, 124),
      ]);
      return;
    }

    AudioSystem.setMusicRate(this, 1.0);
    AudioSystem.playMusic(this, resolveEp4MapTrack(this.currentMapId, this.ep4));

    if (tag === 'portoes_wave') {
      this.ep4.cena01_02PortoesDone = true;
      this.persistGame();
      UIBuilder.showToast(this, 'Portões abertos! Avance ao Norte para o Distrito Central!', PALETTE.LIME, 52);
    } else if (tag === 'distrito_wave') {
      UIBuilder.showToast(this, 'Desative a Central de Bloqueio [E] no centro do Distrito!', PALETTE.BRIGHT_GOLD, 52);
    } else if (tag === 'reatores_wave') {
      UIBuilder.showToast(this, 'Tanque do Vazio destruído! Destrua os 3 Núcleos de Dobra [E]!', PALETTE.CYAN, 52);
    } else if (tag === 'palacio_wave_2') {
      this.ep4.cena11PalacioEscadariaDone = true;
      this.party.fullHealSquad();
      this.persistGame();
      UIBuilder.showToast(this, 'Escadaria tomada! Suba ao Norte para a Sala do Trono!', PALETTE.BRIGHT_GOLD, 54);
    }
    this.refreshHud();
  }

  async startTronoBossFight() {
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    try {
      await this.playScript(EP4_CENA12_SALA_TRONO);
      this.ep4.dz_origin_revealed = true;
      await this.playScript(EP4_CENA13_VERDADE_COROA);
      await this.watcher.triggerWatcher('ep4_trono_arquiteto');
    } finally {
      await lb.close();
      this.inCutscene = false;
    }
    this.spawnVariantAlliesVisual();
    AudioSystem.setMusicRate(this, 1.0);
    AudioSystem.playMusic(this, 'ep4_boss_arquiteto');
    this.spawnWave('cena14_trono_arquiteto', [
      new Boss_Arquiteto_Santina(this, 192, 68),
      new Torre_Laser_Santina(this, 76, 62),
      new Torre_Laser_Santina(this, 308, 62),
    ]);
  }

  onArchitectPhase2Trigger() {
    AudioSystem.setMusicRate(this, 1.06);
    this.cameras.main.shake(260, 0.015);
    this.cameras.main.flash(220, 220, 120, 255);
    UIBuilder.showToast(this, 'FASE 2: MV DISPUTA O TRONO! Rache o visor do Arquiteto!', PALETTE.NEON_VIOLET, 54);
  }

  // Cenas 14 (fim) a 20: Golpe Cruzado de Mv + Protocolo Ômega (Sesc Flutuante) + 3 Pós-Créditos!
  async onArchitectClimaxTrigger(boss) {
    this.inBattle = false;
    this.battleTag = null;
    this.inCutscene = true;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
    AudioSystem.setMusicRate(this, 1.0);
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.enemies.forEach((e) => { e.alive = false; e.cleanupVisuals?.(); e.sprite?.destroy?.(); });
    this.enemies = [];

    const lb = CutsceneSystem.createLetterbox(this);
    try {
      AudioSystem.stopMusic(this, 180);
      AudioSystem.playMirrorBreak(this);
      this.cameras.main.flash(360, 255, 255, 255);
      this.cameras.main.shake(360, 0.02);
      await this.playScript(EP4_CENA14_GOLPE_CRUZADO_MV);

      // Cena 15: Protocolo Ômega — Tempestade Multiversal puxando o Sesc para o centro do fim do mundo!
      this.ep4.omega_convergence_started = true;
      AudioSystem.playMusic(this, 'mystery');
      const omegaObjs = [];
      const addOm = (o, d = 10894) => { omegaObjs.push(o.setScrollFactor(0).setDepth(d)); return o; };
      addOm(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120620, 1).setOrigin(0, 0), 10890);
      // Anéis de vórtice do Protocolo Ômega girando ao redor do Sesc
      const vRing1 = addOm(this.add.circle(centerX(), 88, 72, PALETTE.NEON_VIOLET, 0.16).setStrokeStyle(2, 0xe879f9, 0.85), 10892);
      const vRing2 = addOm(this.add.circle(centerX(), 88, 52, PALETTE.BRIGHT_GOLD, 0.14).setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95), 10893);
      this.tweens.add({ targets: vRing1, scale: 1.15, alpha: 0.3, yoyo: true, repeat: -1, duration: 640 });
      this.tweens.add({ targets: vRing2, scale: 0.9, yoyo: true, repeat: -1, duration: 500 });
      // Fragmentos de universos orbitando o vórtice
      for (let f = 0; f < 14; f += 1) {
        const ang = (f / 14) * Math.PI * 2;
        const frag = addOm(this.add.rectangle(centerX() + Math.cos(ang) * 116, 88 + Math.sin(ang) * 58, 6, 4, f % 2 ? 0x38bdf8 : 0xf43f5e, 0.85), 10895);
        this.tweens.add({ targets: frag, x: centerX(), y: 88, alpha: 0.1, duration: 1400 + (f % 4) * 240, repeat: -1 });
      }
      // Silhueta do Sesc flutuando com Bloco A, Quadra e Ipê Amarelo!
      const sescIso = addOm(this.add.graphics(), 10896);
      sescIso.fillStyle(0x334155, 1);
      sescIso.fillEllipse(centerX(), 102, 108, 22); // base rochosa da ilha flutuante
      sescIso.fillStyle(0x4b5563, 1);
      sescIso.fillRect(centerX() - 42, 76, 84, 24);
      sescIso.fillStyle(0x1e3a8a, 0.9);
      sescIso.fillRect(centerX() - 34, 82, 12, 8);
      sescIso.fillRect(centerX() + 22, 82, 12, 8);
      sescIso.fillStyle(0x78350f, 1);
      sescIso.fillRect(centerX() - 2, 74, 4, 14);
      sescIso.fillStyle(PALETTE.BRIGHT_GOLD, 1);
      sescIso.fillCircle(centerX(), 68, 13); // Ipê Amarelo do Pátio!
      await this.playScript(EP4_CENA15_PROTOCOLO_OMEGA);
      await this.playScript(EP4_CENA16_RUMO_ULTIMO_DIA);
      await this.playScript(EP4_CENA17_VESPERA_FINAL);
      omegaObjs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });

      // 3 Pós-Créditos (Cenas 18, 19 e 20)
      const darkBg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05030a, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(10900);
      // Pós-Crédito 1: O Vigia de corpo inteiro ('hero_vigia') + Olho Prateado cósmico quebrando o juramento!
      const p18Objs = [];
      const add18 = (o, d = 10906) => { p18Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
      const eyeGfx = add18(this.add.graphics(), 10904);
      eyeGfx.lineStyle(2, 0xdbeeff, 0.75);
      eyeGfx.strokeEllipse(centerX(), 74, 96, 36);
      const vigiaHalo = add18(this.add.circle(centerX(), 102, 34, 0xdbeeff, 0.22), 10906);
      this.tweens.add({ targets: vigiaHalo, scale: 1.3, alpha: 0.08, yoyo: true, repeat: -1, duration: 720 });
      const vigiaKey = this.textures.exists('hero_vigia') ? 'hero_vigia' : 'portraits_ep1';
      const vigiaSp = add18(this.add.sprite(centerX(), 106, vigiaKey, vigiaKey === 'hero_vigia' ? 0 : 12).setScale(2.0).setTint(0xe8f4ff), 10910);
      this.tweens.add({ targets: vigiaSp, y: 100, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });
      await this.playScript(EP4_CENA18_POS_JURAMENTO_VIGIA);
      p18Objs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });

      // Pós-Crédito 2: Mv no Pátio do Sesc Flutuante sob céu carmesim com cinzas!
      const p19Objs = [];
      const add19 = (o, d = 10906) => { p19Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
      const patioGfx = add19(this.add.graphics(), 10904);
      patioGfx.fillStyle(0x3a0c24, 0.75);
      patioGfx.fillRect(0, 22, GAME_WIDTH, 94);
      patioGfx.fillStyle(0x1f2233, 1);
      patioGfx.fillRect(0, 116, GAME_WIDTH, 124);
      patioGfx.lineStyle(1.5, 0xf43f5e, 0.6);
      patioGfx.lineBetween(0, 116, GAME_WIDTH, 116);
      const mvKey = this.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv';
      const mvAura19 = add19(this.add.circle(centerX(), 104, 30, 0xf43f5e, 0.28), 10907);
      this.tweens.add({ targets: mvAura19, scale: 1.25, alpha: 0.1, yoyo: true, repeat: -1, duration: 540 });
      add19(this.add.sprite(centerX(), 104, mvKey, 0).setScale(2.05).setTint(0xf43f5e), 10910);
      await this.playScript(EP4_CENA19_POS_TRONO_PATIO);
      p19Objs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });

      // Pós-Crédito 3: Cartão Final Episódio 5 com moldura 16-bit!
      const cardFrame = UIBuilder.drawPanel(this, centerX() - 168, 76, 336, 48, { borderColor: PALETTE.BRIGHT_GOLD, depth: 10910 });
      const cardTxt = UIBuilder.createText(this, centerX(), 94, 'EPISÓDIO 5 — O ÚLTIMO DIA DO MULTIVERSO', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 10912,
      }).setScrollFactor(0);
      await this.playScript(EP4_CENA20_POS_CARTAO_EP5);
      cardFrame.destroy();
      cardTxt.destroy();
      darkBg.destroy();

      this.ep4.cena12_20TronoFinalDone = true;
      this.ep4.ep4SantinaComplete = true;
      this.ep4.NEXT_LOCATION = 'Sesc Convergente';
      SaveSystem.markEpisodeComplete(4);
      this.persistGame();

      await this.watcher.triggerWatcher('ep4_encerramento');
      this.showEpisode4CompleteOverlay();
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

    if (item.type === 'central_bloqueio') {
      this.ep4.centralBloqueioDone = true;
      item.sprite?.destroy?.();
      AudioSystem.playConfirm(this);
      this.cameras.main.flash(200, 120, 255, 160);
      if (!this.ep4.cena04CutsceneParalelaDone) {
        this.ep4.cena04CutsceneParalelaDone = true;
        await this.playSentencaDescarteCutscene();
      }
      this.persistGame();
      UIBuilder.showToast(this, 'Central desligada! Siga a Leste (Reatores da Ala Leste)!', PALETTE.BRIGHT_GOLD, 54);
      this.refreshHud();
    } else if (item.type === 'reator_nucleo') {
      this.ep4.reatoresNucleos[item.nucleoId] = true;
      item.sprite?.destroy?.();
      AudioSystem.playExplosion(this);
      this.cameras.main.shake(180, 0.012);
      if (this.worldState.getNucleosDone() >= 3) {
        this.ep4.reatoresLesteDone = true;
        UIBuilder.showToast(this, '3/3 Núcleos destruídos! Escudo do Palácio caiu — volte ao Distrito e suba ao Norte!', PALETTE.LIME, 56);
      } else {
        UIBuilder.showToast(this, `Núcleo de Dobra destruído (${this.worldState.getNucleosDone()}/3)!`, PALETTE.CYAN, 48);
      }
      this.persistGame();
      this.refreshHud();
    } else if (item.type === 'catacumbas_cura') {
      this.party.fullHealSquad();
      AudioSystem.playPotion(this);
      UIBuilder.showToast(this, 'Esquadrão recuperou 100% HP nas Catacumbas!', PALETTE.LIME, 48);
      this.refreshHud();
    } else if (item.type === 'trono_confronto') {
      if (!this.ep4.cena12_20TronoFinalDone) {
        await this.startTronoBossFight();
      }
    } else if (item.type === 'lore' && item.text) {
      UIBuilder.showToast(this, item.text, PALETTE.CYAN, 52);
    }
  }

  showEpisode4CompleteOverlay() {
    const d = 11600;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.92).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 160, 26, 320, 186, { borderColor: PALETTE.BRIGHT_RED, depth: d + 1 });
    const t1 = UIBuilder.createText(this, centerX(), 38, 'FIM DO EPISÓDIO 4', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 54, 'A GUERRA CIVIL EM SANTINA — A USURPAÇÃO', { color: PALETTE.BRIGHT_RED, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 76, 'Medeiros Executado • Mv, o Usurpador', { color: PALETTE.NEON_VIOLET, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 94, 'Protocolo Ômega: O Sesc Flutua no Vazio!', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 112, 'O Vigia quebrou o juramento e desce ao pátio!', { color: 0xdbeeff, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t6 = UIBuilder.createText(this, centerX(), 132, 'GRANDE FINAL: EPISÓDIO 5 — O ÚLTIMO DIA DO MULTIVERSO', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'ep5_final', label: 'JOGAR EP. 5 — O ÚLTIMO DIA DO MULTIVERSO', enabled: true },
        { id: 'replay', label: 'REJOGAR EPISÓDIO 4', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 122, startY: 148, spacingY: 17, hitWidth: 244, depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'ep5_final') {
            SaveSystem.startEpisode5FinalFromCurrent();
            this.scene.start('Ep5UltimoDiaScene');
          } else if (opt.id === 'replay') {
            SaveSystem.startEpisode4SantinaFromCurrent();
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
      this.events.emit(AUDIO_EVENTS.GAME_RESUMED);
      return;
    }
    this.isPaused = true;
    this.events.emit(AUDIO_EVENTS.GAME_PAUSED);
    AudioSystem.playConfirm(this);
    const d = 11500;
    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.78).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setInteractive();
    const panel = UIBuilder.drawPanel(this, centerX() - 166, 20, 332, 198, { borderColor: PALETTE.BRIGHT_RED, depth: d + 1 });
    const title = UIBuilder.createText(this, centerX(), 28, 'EPISÓDIO 4 — GUERRA CIVIL EM SANTINA', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3 });
    const hero = this.player.getActiveHero();
    const hInfo = UIBuilder.createText(this, centerX(), 46, `[${hero.slot}] ${hero.name} • ${hero.weapon}`, { color: hero.color, originX: 0.5, depth: d + 3 });
    const status = UIBuilder.createText(this, centerX(), 62, `Núcleos Leste: ${this.worldState.getNucleosDone()}/3  •  Poções: ${this.party.potions}`, { color: PALETTE.CYAN, originX: 0.5, depth: d + 3 });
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
            UIBuilder.showToast(this, 'Episódio 4 salvo!', PALETTE.LIME, 48);
            this.togglePause();
          } else if (opt.id === 'controls') {
            this.persistGame();
            this.togglePause();
            this.scene.start('ControlsScene', { returnTo: 'Ep4SantinaScene' });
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
      const e4 = this.ep4 || {};
      let targetMapId = null;
      let targetLabel = '';
      let localTarget = null;
      if (!e4.cena01_02PortoesDone) { targetMapId = 'ep4_portoes_santina'; targetLabel = 'PORTOES'; }
      else if (!e4.centralBloqueioDone) { targetMapId = 'ep4_distrito_central'; targetLabel = 'BLOQUEIO'; localTarget = { x: 192, y: 92 }; }
      else if (!e4.reatoresLesteDone) { targetMapId = 'ep4_ala_leste'; targetLabel = 'REATORES'; }
      else if (!e4.cena07_10CatacumbasMvDone) { targetMapId = 'ep4_catacumbas_santina'; targetLabel = 'CATACUMBAS'; }
      else if (!e4.cena11PalacioEscadariaDone) { targetMapId = 'ep4_palacio_escadaria'; targetLabel = 'PALACIO'; }
      else if (!e4.cena12_20TronoFinalDone) { targetMapId = 'ep4_trono_arquiteto'; targetLabel = 'TRONO'; localTarget = { x: 192, y: 66 }; }
      this.objectiveCompass.update(delta, {
        hidden: Boolean(this.inBattle || this.inCutscene || this.isPaused || this.watcher?.isBusy?.() || this.endOverlayObjects.length > 0),
        maps: EP4_SANTINA_MAPS,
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

    const allDown = this.party.members.filter((m) => m.unlocked).every((m) => m.hp <= 0);
    if (allDown) {
      this.party.members.forEach((m) => { if (m.unlocked) m.hp = Math.max(1, Math.round(m.maxHp * 0.6)); });
      AudioSystem.setMusicRate(this, 1.0);
      AudioSystem.playCancel(this);
      UIBuilder.showToast(this, 'Coalizão reagrupada! Recarregando setor com 60% HP!', PALETTE.ORANGE, 50);
      this.transitionToMap(this.currentMapId, 192, 178, 'up');
      return;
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
        const hit = activeEnemies.find((e) => Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.sprite.x, e.sprite.y - 6) <= 24);
        if (hit) {
          hit.takeDamage(p.damage, 0, 0, 50, p.reflected);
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
        if (hitDoor.targetMap === 'ep4_ponte_catacumbas' && !this.ep4.reatoresLesteDone) {
          UIBuilder.showToast(this, `Escudo do Palácio ativo! Destrua os 3 Núcleos na Ala Leste (${this.worldState.getNucleosDone()}/3)!`, PALETTE.ORANGE, 52);
          this.player.sprite.y = Math.max(this.player.sprite.y, hitDoor.y + hitDoor.h + 4);
          return;
        }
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
