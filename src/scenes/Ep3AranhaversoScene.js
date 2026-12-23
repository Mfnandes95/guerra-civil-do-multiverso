/**
 * Ep3AranhaversoScene: Cena completa do EPISÓDIO 3 — A FROTA DO ARQUITETO
 * (Versão 2.7 Revisada — Renascimento | 20 Cenas Canônicas).
 *
 * Mantém a chave de cena 'Ep3AranhaversoScene' para 100% de compatibilidade com
 * TitleScene, Ep2AcrelandiaScene, ControlsScene, main.js e SaveSystem.
 *
 * Fluxo completo:
 * - Abertura (01–02): Estrada de Fronteira de Acrelândia + Chegada da Frota / Nave-Mãe
 * - Cap. 1 (03–06): Bombardeio Orbital 45s (Barreira de Andrey), Passarela de Mv,
 *   Corrida QTE (Chicote de Marya) & Defesa do Porto Dimensional
 * - Cap. 2 (07–09): Chegada de Lipe, Forja Elemental (Fogo & Vortex) & Virada no Portal
 * - Cap. 3 (10–14): O Tiro Visceral em Jason, Confissão de Mv, Duelo Tático Acerola vs. Mv
 *   (janela de 2.0s de recarga), Luto Imediato & Renascimento Holográfico de Jason
 * - Clímax (15): Apagamento de Acrelândia & Ponte Holográfica de Jason
 * - Conclusão (16–17) & 3 Pós-Créditos (18–20): Cânion das Teias, Nave-Mãe (Mv & Arquiteto),
 *   O Arquiteto, Boleto Sobrevive e Lipe na Linha de Frente.
 */

import { wrapCutscenes } from '../systems/Cinema.js';
import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP3_MAPS, TILE_SIZE_EP3, EP3_SOLID_TILES } from '../data/maps/ep3Maps.js';
import {
  EP3_V27_CENA01_ESTRADA,
  EP3_V27_CENA02_FROTA,
  EP3_V27_CENA03_BOMBARDEIO,
  EP3_V27_CENA04_PASSARELA_MV,
  EP3_V27_CENA06_PORTO_PLANO,
  EP3_V27_CENA07_LIPE_APARECE,
  EP3_V27_CENA08_FORJA_ELEMENTAL,
  EP3_V27_CENA09_PORTAL_VIRADA,
  EP3_V27_CENA10_O_TIRO_PRE,
  EP3_V27_CENA10_O_TIRO_POS,
  EP3_V27_CENA11_CONFISSAO,
  EP3_V27_CENA12_DUELO_INTRO,
  EP3_V27_CENA12_DUELO_FIM,
  EP3_V27_CENA13_LUTO,
  EP3_V27_CENA14_RENASCIMENTO_RITUAL,
  EP3_V27_CENA14_RENASCIMENTO_POS,
  EP3_V27_CENA16_CANION_TEIAS,
  EP3_V27_CENA17_NAVE_MAE,
  EP3_V27_CENA18_POS_ARQUITETO,
  EP3_V27_CENA19_POS_BOLETO,
  EP3_V27_CENA20_POS_LIPE,
  EP3_VIGIA_PRESETS,
} from '../data/scriptEp3.js';
import { PlayerEp3 } from '../entities/PlayerEp3.js';
import { Caca_Frota_Arquiteto, Boss_Mv_Traidor } from '../entities/Ep3Enemies.js';
import { AranhaversoRenderer } from '../systems/AranhaversoRenderer.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AUDIO_EVENTS } from '../systems/MultiverseAudioManager.js';
import { preloadEpisode3Background, resolveEp3MapTrack } from '../systems/Ep3FleetAudioHooks.js';
import { CutsceneSystem } from '../systems/CutsceneSystem.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { DialogueAndWatcherSystem } from '../systems/DialogueAndWatcherSystem.js';
import { AvenidaEscapeQTEMinigame, JasonHologramBridgeMinigame } from '../systems/Ep3Minigames.js';
import { Ep3WorldState, SquadRosterUpdater } from '../systems/Ep3WorldState.js';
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
} from '../rendering/index.js';

Object.assign(VIGIA_TUTORIALS, EP3_VIGIA_PRESETS);

export class Ep3AranhaversoScene extends Phaser.Scene {
  constructor() {
    super('Ep3AranhaversoScene');
  }

  create() {
    preloadEpisode3Background(this, '../assets/audio');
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

    // 7 estudantes no início do Ep. 3 (Boleto ficou para trás no Ep. 2; Mv sai na Cena 10!)
    this.party = new PartyManager({
      boletoUnlocked: false,
      acerolaUpgrade: true,
      maryaUpgrade: true,
      mvGrimoirePact: true,
      elementalForge: Boolean(this.ep3.party_elemental_forge),
      mvBetrayed: Boolean(this.ep3.mv_betrayal_triggered),
      jasonHologramPower: Boolean(this.ep3.jason_hologram_power),
      teamEnergy: this.saveState.ultimate ?? 25,
      potions: this.saveState.potions ?? 4,
      savedState: this.ep3.partyState,
    });

    this.watcher = new DialogueAndWatcherSystem(this, this.worldState);

    this.isPaused = false;
    this.inCutscene = false;
    this.isInteracting = false;
    this.isTransitioning = false;
    this.inBattle = false;
    this.battleTag = null;
    this.orbitalEndAt = 0;
    this.nextOrbitalStrikeAt = 0;
    this.nextOrbitalDroneAt = 0;

    this.mapGroup = this.add.group();
    this.multiverseCam = new MultiverseCameraController(this, {
      reduceMotion: Boolean(this.saveState?.settings?.reduceMotion),
      initialMode: CAMERA_MODES.OPEN_WORLD_FOLLOW,
      initialCharacterId: this.party?.getActiveMember?.()?.id || 'lima',
    });
    this.worldPhysics = new WorldPhysicsManager(this);
    this.wallBodies = this.worldPhysics.groundWalls;
    this.enemies = [];
    this.projectiles = [];
    this.ashParticles = [];
    this.entrances = [];
    this.interactables = [];
    this.pauseObjects = [];
    this.endOverlayObjects = [];

    this.setupKeys();
    this.createHud();
    this.watcher.createPersistentWatcherWidget(() => {
      if (!this.inCutscene && !this.isPaused) {
        UIBuilder.showToast(this, `O Vigia: ${this.worldState.getObjectiveSummary()}`, 0xdbeeff, 54);
      }
    });

    const validV27Maps = new Set([
      'ep3_fronteira_estrada',
      'ep3_perimetro_bombardeio',
      'ep3_porto_dimensional',
      'ep3_canion_teias',
    ]);
    const startMap = validV27Maps.has(this.saveState.areaId) ? this.saveState.areaId : 'ep3_fronteira_estrada';
    const spawnX = this.saveState.position?.x || 56;
    const spawnY = this.saveState.position?.y || 120;

    this.player = new PlayerEp3(this, spawnX, spawnY, this.party, {
      facing: this.saveState.facing || 'right',
      gauntletMode: false,
    });
    this.worldPhysics.registerEntity(this.player.sprite, 0);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);

    this.loadMap(startMap, spawnX, spawnY, this.saveState.facing || 'right');
    this.refreshHud();
    this.cameras.main.fadeIn(400, 0, 0, 0);

    this.events.once('shutdown', () => {
      AudioSystem.setMusicRate(this, 1.0);
      this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
    });
  }

  persistGame() {
    this.ep3.partyState = this.party.serialize();
    this.worldState.syncGlobalsToSave();
    this.saveState.potions = this.party.potions;
    this.saveState.ultimate = Math.floor(this.party.teamEnergy);
    this.saveState.position = {
      x: Math.round(this.player.sprite.x),
      y: Math.round(this.player.sprite.y),
    };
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
  // HUD 16-BIT SNES
  // ===========================================================================
  createHud() {
    const d = 10000;
    this.hudBg = this.add.rectangle(0, 0, GAME_WIDTH, 24, PALETTE.DARK_NAVY, 0.90).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudLine = this.add.rectangle(0, 24, GAME_WIDTH, 1, PALETTE.NEON_VIOLET, 0.72).setOrigin(0, 0).setScrollFactor(0).setDepth(d + 1);

    this.hudPortrait = this.add.sprite(12, 12, 'portraits_ep1', 0).setDisplaySize(20, 20).setScrollFactor(0).setDepth(d + 2);
    this.hudHeroText = UIBuilder.createText(this, 26, 3, '', { color: PALETTE.CYAN, depth: d + 2 }).setScrollFactor(0);
    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    this.hudAreaText = UIBuilder.createText(this, GAME_WIDTH - 6, 3, '', { color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 2 }).setScrollFactor(0);
    this.hudObjText = UIBuilder.createText(this, GAME_WIDTH - 6, 13, '', { color: PALETTE.CYAN, originX: 1, depth: d + 2 }).setScrollFactor(0);

    this.promptBg = this.add.rectangle(centerX(), GAME_HEIGHT - 12, GAME_WIDTH - 20, 16, PALETTE.DARK_NAVY, 0.88)
      .setStrokeStyle(1, PALETTE.CYAN, 0.85)
      .setScrollFactor(0)
      .setDepth(d + 2)
      .setVisible(false);
    this.promptText = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 16, '', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 3,
    }).setScrollFactor(0).setVisible(false);

    this.hudObjects = [
      this.hudBg,
      this.hudLine,
      this.hudPortrait,
      this.hudHeroText,
      this.hudBarsGfx,
      this.hudAreaText,
      this.hudObjText,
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
    this.hudHeroText.setText(`[${h.slot}] ${h.shortName} ${h.hp}/${h.maxHp}`);
    this.hudBarsGfx.clear();
    UIBuilder.drawBar(this.hudBarsGfx, 26, 15, 62, 4, h.hp / Math.max(1, h.maxHp), h.id === 'jason' && this.party.jasonHologramPower ? 0x38bdf8 : PALETTE.LIME);
    UIBuilder.drawBar(this.hudBarsGfx, 92, 15, 42, 4, this.party.teamEnergy / 100, PALETTE.BRIGHT_GOLD);

    const def = EP3_MAPS[this.currentMapId];
    this.hudAreaText.setText(def?.name || 'Episódio 3');

    if (this.battleTag === 'cena03_orbital_survival' && this.orbitalEndAt > 0) {
      const secs = Math.max(0, Math.ceil((this.orbitalEndAt - this.time.now) / 1000));
      this.hudObjText.setText(`BOMBARDEIO ORBITAL: ${secs}s — BARREIRA [6]+[V]!`).setTint(PALETTE.BRIGHT_RED);
    } else if (this.battleTag === 'cena12_duelo_mv') {
      this.hudObjText.setText('DUELO: ACEROLA VS MV — ATAQUE NA RECARGA!').setTint(PALETTE.LIME);
    } else {
      const forge = this.ep3.party_elemental_forge ? 'FORJA OK' : 'SUCATA';
      const holo = this.ep3.jason_hologram_power ? ' • HOLO ON' : '';
      this.hudObjText.setText(`EP.3 • ${forge}${holo} • POÇÃO x${this.party.potions}`).setTint(PALETTE.CYAN);
    }
  }

  async playScript(lines) {
    this.inCutscene = true;
    await this.watcher.playDialogue(lines);
    this.inCutscene = false;
  }

  clearMap() {
    this.mapGroup.clear(true, true);
    this.worldPhysics.clearMapColliders();
    this.enemies.forEach((e) => e.destroyAll?.());
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.ashParticles.forEach((p) => p.destroy?.());
    this.ashParticles = [];
    this.entrances = [];
    this.interactables = [];
    this.inBattle = false;
    this.battleTag = null;
    this.orbitalEndAt = 0;
  }

  loadMap(mapId, spawnX, spawnY, facing = 'right') {
    const def = EP3_MAPS[mapId];
    if (!def) return;
    this.clearMap();
    this.currentMapId = mapId;
    this.saveState.areaId = mapId;
    this.worldW = def.cols * TILE_SIZE_EP3;
    this.worldH = def.rows * TILE_SIZE_EP3;

    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);
    this.multiverseCam.setWorldBounds(0, 0, this.worldW, this.worldH);

    // Colisões sólidas do grid
    for (let r = 0; r < def.grid.length; r += 1) {
      for (let c = 0; c < def.grid[r].length; c += 1) {
        if (EP3_SOLID_TILES.has(def.grid[r][c])) {
          this.worldPhysics.addWallRect(c * TILE_SIZE_EP3 + 8, r * TILE_SIZE_EP3 + 8, TILE_SIZE_EP3, TILE_SIZE_EP3, 0);
        }
      }
    }
    this.worldPhysics.refreshAll();

    const deco = AranhaversoRenderer.decorateMap(this, mapId, this.worldW, this.worldH, def);
    deco.forEach((o) => this.mapGroup.add(o));

    // Atmosfera e detritos animados por cenário do Episódio 3
    if (mapId === 'ep3_fronteira_estrada') {
      this.spawnAtmosphereParticles(0xd8cfc4, 16, false);
      this.spawnAtmosphereParticles(0xff6b24, 10, true);
    } else if (mapId === 'ep3_perimetro_bombardeio') {
      this.spawnAtmosphereParticles(0xff4d5a, 18, true);
      this.spawnAtmosphereParticles(0xff9a36, 12, true);
      this.spawnAtmosphereParticles(0xb8b2c4, 10, false);
    } else if (mapId === 'ep3_porto_dimensional') {
      this.spawnAtmosphereParticles(0xa855f7, 14, true);
      this.spawnAtmosphereParticles(0x38bdf8, 12, true);
      this.spawnAtmosphereParticles(0xff6b24, 6, true);
    } else if (mapId === 'ep3_canion_teias') {
      this.spawnAtmosphereParticles(0x5ce1e6, 14, false);
      this.spawnAtmosphereParticles(0xd080ff, 8, false);
    }

    AudioSystem.playMusic(this, resolveEp3MapTrack(mapId, this.ep3));

    // Entradas com marcadores visuais
    this.entrances = def.entrances || [];
    this.transitionCooldownUntil = this.time.now + 420;
    this.entrances.forEach((ent) => {
      const cx = ent.x + ent.w / 2;
      const cy = ent.y + ent.h / 2;
      const pad = this.add.rectangle(cx, cy, Math.min(ent.w, 28), Math.min(ent.h, 52), PALETTE.BRIGHT_GOLD, 0.18).setDepth(4500);
      pad.setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 0.7);
      const arrow = UIBuilder.createText(this, cx, cy - 4, '>', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 4510, scrollFactor: 1 });
      this.tweens.add({ targets: [pad, arrow.main], alpha: { from: 0.35, to: 0.95 }, duration: 720, yoyo: true, repeat: -1 });
      this.mapGroup.add(pad);
      this.mapGroup.add(arrow.main);
      if (arrow.shadow) this.mapGroup.add(arrow.shadow);
    });

    // Interativos do mapa
    (def.interactables || []).forEach((item) => {
      let spr;
      if (item.type === 'lipe_forja') {
        spr = this.add.sprite(item.x, item.y, 'npc_lipe', 0).setOrigin(0.5, 0.85).setDepth(6000);
        spr.setVisible(Boolean(this.ep3.cena07LipeDone));
      } else {
        spr = this.add.sprite(item.x, item.y, 'props_objects', 5).setOrigin(0.5, 0.5).setDepth(5200);
        if (item.type === 'portal_canion') spr.setAlpha(0.01); // Portal já renderizado em AranhaversoRenderer
      }
      this.mapGroup.add(spr);
      this.interactables.push({ ...item, sprite: spr });
    });

    this.player.sprite.setPosition(spawnX, spawnY);
    this.player.setDirection(facing);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);
    this.multiverseCam.setMode(CAMERA_MODES.OPEN_WORLD_FOLLOW, { snap: true });
    this.refreshHud();
    this.triggerMapEntryEvents(mapId);
  }

  transitionToMap(targetMap, targetX, targetY, targetFacing = 'right') {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    AudioSystem.playDoor(this);
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.loadMap(targetMap, targetX, targetY, targetFacing);
      this.cameras.main.fadeIn(220, 0, 0, 0);
      this.isTransitioning = false;
    });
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

  // ===========================================================================
  // EVENTOS DE ENTRADA — PROGRESSÃO DAS 20 CENAS (VERSÃO 2.7 — RENASCIMENTO)
  // ===========================================================================
  async triggerMapEntryEvents(mapId) {
    // ABERTURA (CENAS 01 & 02): Estrada de Fronteira + Chegada da Frota & Nave-Mãe
    if (mapId === 'ep3_fronteira_estrada' && !this.ep3.cena01_02AberturaDone) {
      await this.playOpeningFleetCutscene();
      return;
    }

    // CAP. 1 — CENA 03: Sobrevivência Sob Fogo (45s de Bombardeio Orbital + Barreira de Andrey)
    if (mapId === 'ep3_perimetro_bombardeio' && !this.ep3.cena03BombardeioDone) {
      await this.playScript(EP3_V27_CENA03_BOMBARDEIO);
      await this.watcher.triggerWatcher('ep3_bombardeio');
      AudioSystem.playMusic(this, 'ep3_bombardeio');
      this.orbitalEndAt = this.time.now + 45000;
      this.nextOrbitalStrikeAt = this.time.now + 900;
      this.nextOrbitalDroneAt = this.time.now + 2200;
      this.spawnWave('cena03_orbital_survival', [
        new Caca_Frota_Arquiteto(this, 310, 78),
        new Caca_Frota_Arquiteto(this, 310, 174),
      ]);
      UIBuilder.showToast(this, 'SOBREVIVA 45s! Desvie das zonas vermelhas e use Andrey [6]+[V]!', PALETTE.BRIGHT_RED, 52);
      return;
    }

    // CAP. 1 — CENA 06: Porto Dimensional — Defesa de Ponto (2 ondas de Caças da Frota)
    if (mapId === 'ep3_porto_dimensional' && !this.ep3.cena06PortoDefesaDone) {
      await this.playScript(EP3_V27_CENA06_PORTO_PLANO);
      await this.watcher.triggerWatcher('ep3_porto_defesa');
      AudioSystem.playMusic(this, 'ep3_bombardeio');
      this.spawnWave('cena06_porto_wave1', [
        new Caca_Frota_Arquiteto(this, 268, 66),
        new Caca_Frota_Arquiteto(this, 268, 176),
        new Caca_Frota_Arquiteto(this, 326, 98),
        new Caca_Frota_Arquiteto(this, 326, 152),
      ]);
      return;
    }
  }

  async playOpeningFleetCutscene() {
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    AudioSystem.playMusic(this, 'ep3_fronteira');

    await this.watcher.playDialogue(EP3_V27_CENA01_ESTRADA);

    // Cena 02 — O Céu se Abre: Fissura colossal + Nave-Mãe Piramidal descendo + feixes + caças!
    AudioSystem.playMirrorBreak(this);
    AudioSystem.playMusic(this, 'architect');
    this.cameras.main.shake(520, 0.018);
    this.cameras.main.flash(320, 195, 95, 255);

    const fleetObjs = [];
    const addFleet = (o, d = 10605) => { fleetObjs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    addFleet(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x090514, 0.94).setOrigin(0, 0), 10600);
    const skyGfx = addFleet(this.add.graphics(), 10602);
    // Horizonte de Acrelândia em brasas + nuvens escuras
    skyGfx.fillStyle(0x3a0f2e, 0.65);
    skyGfx.fillRect(0, 96, GAME_WIDTH, 76);
    skyGfx.fillStyle(0x160e20, 1);
    skyGfx.fillRect(0, 146, GAME_WIDTH, 94);
    // Fissura no céu com brilho duplo
    skyGfx.lineStyle(6, 0xa855f7, 0.45);
    skyGfx.lineBetween(24, 24, GAME_WIDTH - 24, 48);
    skyGfx.lineStyle(2, 0xf5d0fe, 0.95);
    skyGfx.lineBetween(24, 24, GAME_WIDTH - 24, 48);

    // Feixe de varredura orbital vermelho descendo da Nave-Mãe
    const scanBeam = addFleet(this.add.triangle(centerX(), 126, 0, 94, 44, 0, 88, 94, 0xff3355, 0.2), 10606);
    this.tweens.add({ targets: scanBeam, scaleX: 1.35, alpha: 0.08, yoyo: true, repeat: -1, duration: 520 });

    // Nave-Mãe Piramidal Gigantesca descendo lentamente
    const shipContainer = addFleet(this.add.container(centerX(), -16), 10610);
    const shipGfx = this.add.graphics();
    shipGfx.fillStyle(0x161126, 1);
    shipGfx.fillTriangle(0, 0, -104, 96, 104, 96);
    shipGfx.lineStyle(2, 0xff3355, 0.95);
    shipGfx.strokeTriangle(0, 0, -104, 96, 104, 96);
    shipGfx.lineStyle(1, 0x5ce1e6, 0.5);
    shipGfx.lineBetween(0, 0, 0, 96);
    shipGfx.lineBetween(-52, 48, 52, 48);
    const shipCore = this.add.circle(0, 64, 12, 0xff3355, 0.9);
    this.tweens.add({ targets: shipCore, scale: 1.35, alpha: 0.45, yoyo: true, repeat: -1, duration: 420 });
    shipContainer.add([shipGfx, shipCore]);
    this.tweens.add({ targets: shipContainer, y: 26, duration: 950, ease: 'Sine.easeOut' });

    // Esquadrilha de caças negros deslizando em formação
    [-136, -92, 92, 136].forEach((ox, idx) => {
      const jet = addFleet(this.add.triangle(centerX() + ox, 52 + (idx % 2) * 18, 0, 16, 12, 0, 24, 16, 0x282242, 1)
        .setStrokeStyle(1, 0xff3355, 0.85), 10612);
      this.tweens.add({ targets: jet, y: jet.y + 8, duration: 600 + idx * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });

    await new Promise((r) => this.time.delayedCall(750, r));
    await this.watcher.playDialogue(EP3_V27_CENA02_FROTA);

    fleetObjs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    await lb.close();

    this.ep3.cena01_02AberturaDone = true;
    this.ep3.prologoConcluido = true;
    this.inCutscene = false;
    this.persistGame();
    UIBuilder.showToast(this, 'Corra para o Leste até o Perímetro Externo!', PALETTE.BRIGHT_GOLD, 52);
  }

  // Spawn de zona vermelha de bombardeio orbital (Cena 03)
  spawnOrbitalStrike() {
    const tx = Phaser.Math.Clamp(this.player.sprite.x + Phaser.Math.Between(-64, 64), 32, this.worldW - 32);
    const ty = Phaser.Math.Clamp(this.player.sprite.y + Phaser.Math.Between(-48, 48), 44, this.worldH - 32);
    const ring = this.add.circle(tx, ty, 30, PALETTE.BRIGHT_RED, 0.22).setDepth(7800);
    ring.setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95);
    this.tweens.add({
      targets: ring,
      scale: { from: 0.4, to: 1.05 },
      alpha: { from: 0.25, to: 0.65 },
      duration: 850,
      onComplete: () => {
        ring.destroy();
        if (this.battleTag !== 'cena03_orbital_survival' || !this.player?.sprite?.active) return;
        AudioSystem.playExplosion(this);
        this.cameras.main.shake(120, 0.008);
        const boom = this.add.circle(tx, ty, 30, PALETTE.ORANGE, 0.72).setDepth(8310);
        this.tweens.add({ targets: boom, alpha: 0, scale: 1.35, duration: 220, onComplete: () => boom.destroy() });
        const dist = Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, tx, ty);
        if (dist <= 32) {
          const shielded = this.time.now < this.player.shieldActiveUntil;
          if (shielded) {
            AudioSystem.playParry(this);
            this.player.spawnFloatingText('BARREIRA BLOQUEOU!', PALETTE.SKY_HORIZON);
          } else {
            this.player.takeDamage(18);
          }
        }
      },
    });
  }

  // Conclusão da Cena 03 (45s) -> Cena 04 (Passarela de Mv & Grimório)
  async completeOrbitalSurvivalAndCena04() {
    this.orbitalEndAt = 0;
    this.enemies.forEach((e) => e.destroyAll?.());
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.inBattle = false;
    this.battleTag = null;
    this.ep3.cena03BombardeioDone = true;

    // Cena 04 — Passarela Superior: Mv & Voz do Grimório (com letterbox + passarela sobre cidade em chamas)
    this.inCutscene = true;
    const lb04 = CutsceneSystem.createLetterbox(this);
    const p04Objs = [];
    const add04 = (o, d = 10605) => { p04Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add04(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0d0718, 1).setOrigin(0, 0), 10600);
    const p04Gfx = add04(this.add.graphics(), 10602);
    // Cidade em chamas abaixo e Nave-Mãe no céu
    p04Gfx.fillStyle(0x4c1026, 0.7);
    p04Gfx.fillRect(0, 62, GAME_WIDTH, 70);
    p04Gfx.fillStyle(0x140d21, 1);
    p04Gfx.fillTriangle(centerX() + 96, 26, centerX() + 48, 72, centerX() + 144, 72);
    p04Gfx.lineStyle(1, 0xff3355, 0.8);
    p04Gfx.strokeTriangle(centerX() + 96, 26, centerX() + 48, 72, centerX() + 144, 72);
    // Passarela metálica e guarda-corpo
    p04Gfx.fillStyle(0x1f2436, 1);
    p04Gfx.fillRect(0, 122, GAME_WIDTH, 22);
    p04Gfx.lineStyle(2, 0x475569, 0.9);
    p04Gfx.lineBetween(0, 108, GAME_WIDTH, 108);
    for (let px = 12; px < GAME_WIDTH; px += 28) p04Gfx.lineBetween(px, 108, px, 122);
    // Olhos sombrios do Grimório abrindo atrás de Mv
    const aura = add04(this.add.circle(centerX(), 98, 36, PALETTE.NEON_VIOLET, 0.32), 10607);
    this.tweens.add({ targets: aura, scale: 1.35, alpha: 0.14, yoyo: true, repeat: -1, duration: 540 });
    const eyeL = add04(this.add.ellipse(centerX() - 34, 72, 12, 4, 0xe879f9, 0.9), 10608);
    const eyeR = add04(this.add.ellipse(centerX() + 34, 72, 12, 4, 0xe879f9, 0.9), 10608);
    this.tweens.add({ targets: [eyeL, eyeR], scaleY: 0.2, yoyo: true, repeat: -1, duration: 1400, repeatDelay: 700 });
    add04(this.add.sprite(centerX(), 106, 'hero_mv', 0).setScale(1.9), 10610);
    AudioSystem.playPact(this);

    await this.watcher.playDialogue(EP3_V27_CENA04_PASSARELA_MV);

    p04Objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    await lb04.close();
    this.ep3.cena04PassarelaMvDone = true;
    this.inCutscene = false;
    this.persistGame();
    AudioSystem.playMusic(this, 'ep3_bombardeio');
    UIBuilder.showToast(this, 'Rota desenhada! Corra para a saída Leste rumo à Avenida em Colapso!', PALETTE.BRIGHT_GOLD, 52);
    this.refreshHud();
  }

  // Cap. 2 — Cenas 07 e 08: Chegada de Lipe & Forja Elemental (Fogo & Vortex)
  async triggerLipeArrivalAndForge() {
    this.inCutscene = true;
    AudioSystem.playPact(this);
    AudioSystem.playMusic(this, 'ep3_porto_forja');
    this.cameras.main.flash(260, 200, 90, 255);
    const lipeItem = this.interactables.find((i) => i.type === 'lipe_forja');
    if (lipeItem?.sprite) lipeItem.sprite.setVisible(true);

    await this.watcher.playDialogue(EP3_V27_CENA07_LIPE_APARECE);
    this.ep3.cena07LipeDone = true;

    // Cena 08 — A Forja Elemental (party_elemental_forge = true)
    AudioSystem.playUltimate(this);
    this.cameras.main.flash(320, 255, 160, 60);
    this.cameras.main.shake(220, 0.01);
    const ring = this.add.circle(this.player.sprite.x, this.player.sprite.y - 6, 48, PALETTE.ORANGE, 0.48).setDepth(8500);
    ring.setStrokeStyle(3, PALETTE.NEON_VIOLET, 0.95);
    this.tweens.add({ targets: ring, scale: 2.2, alpha: 0, duration: 500, onComplete: () => ring.destroy() });

    await this.watcher.playDialogue(EP3_V27_CENA08_FORJA_ELEMENTAL);

    this.party.applyLipeElementalForge();
    this.party.fullHealSquad();
    this.worldState.activateElementalForge();
    this.inCutscene = false;
    this.persistGame();
    UIBuilder.showToast(this, 'FORJA ELEMENTAL ATIVA! Armas de Fogo & Vortex equipadas! Siga ao Portal (Leste)!', PALETTE.ORANGE, 56);
    this.refreshHud();
  }

  // Cap. 3 — Cenas 09, 10, 11 -> Duelo Tático Acerola vs. Mv (Cena 12)
  async triggerBetrayalAndMvDuel() {
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    AudioSystem.playMusic(this, 'ep3_traicao');

    // Cena 09 — O Portal se Abre & Virada de Mv
    await this.watcher.playDialogue(EP3_V27_CENA09_PORTAL_VIRADA);
    this.ep3.cena09PortalDone = true;

    // Cena 10 — O Tiro Visceral em Jason! (Porto Dimensional + Disparo + Sangue + Queima do Livro)
    const s10Objs = [];
    const add10 = (o, d = 10605) => { s10Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add10(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x100818, 1).setOrigin(0, 0), 10600);
    const portGfx = add10(this.add.graphics(), 10602);
    portGfx.fillStyle(0x3a1026, 0.65);
    portGfx.fillRect(0, 22, GAME_WIDTH, 92);
    portGfx.fillStyle(0x1e2030, 1);
    portGfx.fillRect(0, 114, GAME_WIDTH, 126);
    portGfx.lineStyle(1, 0x334155, 0.8);
    portGfx.lineBetween(0, 114, GAME_WIDTH, 114);
    // Portal dimensional aberto ao fundo à direita
    const portalHalo = add10(this.add.ellipse(GAME_WIDTH - 44, 88, 38, 62, 0x38bdf8, 0.26).setStrokeStyle(2, 0xd080ff, 0.9), 10604);
    this.tweens.add({ targets: portalHalo, scale: 1.08, alpha: 0.48, yoyo: true, repeat: -1, duration: 520 });

    const mvSpr = add10(this.add.sprite(centerX() - 96, 116, 'ep3_boss_mv_traidor', 0).setScale(1.85), 10612);
    const jasonSpr = add10(this.add.sprite(centerX() + 62, 116, 'hero_jason', 0).setScale(1.85), 10612);
    const alvesSpr = add10(this.add.sprite(centerX() + 106, 120, 'hero_alves', 0).setScale(1.65), 10611);
    const andreySpr = add10(this.add.sprite(centerX() + 18, 124, 'hero_andrey', 0).setScale(1.55), 10610);

    await this.watcher.playDialogue(EP3_V27_CENA10_O_TIRO_PRE);

    // O Disparo do Canhão Sombrio -> Corte seco de silêncio no impacto + Muzzle Flash + Feixe Duplo!
    AudioSystem.stopMusic(this, 60);
    AudioSystem.playExplosion(this);
    AudioSystem.playHeavy(this);
    this.cameras.main.shake(520, 0.025);
    this.cameras.main.flash(300, 235, 35, 75);

    const muzzle = add10(this.add.circle(centerX() - 72, 110, 16, 0xffffff, 0.95), 10616);
    this.tweens.add({ targets: muzzle, scale: 2.4, alpha: 0, duration: 240, onComplete: () => muzzle.destroy() });

    const blastOuter = add10(this.add.rectangle(centerX() - 12, 110, 164, 16, 0xa855f7, 0.92), 10615);
    const blastCore = add10(this.add.rectangle(centerX() - 12, 110, 164, 5, 0xffffff, 1), 10616);
    this.tweens.add({ targets: [blastOuter, blastCore], alpha: 0, scaleY: 2.6, duration: 380 });

    // Respingos de sangue e faíscas voando no impacto em Jason
    for (let b = 0; b < 16; b += 1) {
      const isBlood = b % 3 !== 0;
      const drop = add10(this.add.rectangle(
        centerX() + 62,
        110,
        isBlood ? 4 : 3,
        isBlood ? 3 : 3,
        isBlood ? 0xdc2626 : 0xfde047,
        0.95
      ), 10617);
      const vx = 20 + (b % 5) * 14;
      const vy = -26 + (b % 6) * 12;
      this.tweens.add({
        targets: drop,
        x: drop.x + vx,
        y: drop.y + vy + 18,
        alpha: isBlood ? 0.85 : 0,
        duration: 360 + (b % 4) * 80,
        ease: 'Quad.easeOut',
      });
    }

    this.tweens.add({ targets: mvSpr, x: centerX() - 126, duration: 200 });
    this.tweens.add({ targets: jasonSpr, x: centerX() + 92, y: 128, angle: 90, duration: 280, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: alvesSpr, x: centerX() + 72, y: 126, duration: 480 });

    // Poça de sangue se expandindo lentamente no chão + fumaça contínua
    const bloodPool = add10(this.add.ellipse(centerX() + 92, 136, 12, 5, 0x991b1b, 0.92), 10609);
    this.tweens.add({ targets: bloodPool, scaleX: 3.4, scaleY: 2.6, duration: 1600, ease: 'Sine.easeOut' });
    const smoke = add10(this.add.circle(centerX() + 92, 118, 10, 0x94a3b8, 0.45), 10613);
    this.tweens.add({ targets: smoke, y: 92, alpha: 0.08, scale: 2.0, duration: 1400, repeat: -1 });

    await new Promise((r) => this.time.delayedCall(720, r));
    await this.watcher.playDialogue(EP3_V27_CENA10_O_TIRO_POS);

    // Cena 11 — A Confissão (dividida para animar a queima do livro de Andrey em chamas negras!)
    AudioSystem.playMusic(this, 'ep3_traicao');
    const bookSplit = EP3_V27_CENA11_CONFISSAO.findIndex((l) => /MEU LIVRO/.test(l.text));
    await this.watcher.playDialogue(EP3_V27_CENA11_CONFISSAO.slice(0, bookSplit));

    // Incineração do livro de Andrey em chamas negras/roxas!
    AudioSystem.playPact(this);
    AudioSystem.playExplosion(this);
    this.cameras.main.shake(260, 0.015);
    this.cameras.main.flash(200, 180, 40, 255);
    const bookRect = add10(this.add.rectangle(centerX() + 18, 112, 14, 18, 0x38bdf8, 1).setStrokeStyle(1, 0xffffff, 1), 10615);
    const blackFire = add10(this.add.circle(centerX() + 18, 112, 22, 0x581c87, 0.85).setStrokeStyle(2, 0xe879f9, 1), 10616);
    this.tweens.add({ targets: [bookRect, blackFire], scale: 1.8, y: 92, alpha: 0, duration: 680 });
    for (let p = 0; p < 10; p += 1) {
      const ash = add10(this.add.rectangle(centerX() + 10 + p * 2, 114, 4, 3, p % 2 ? 0x0f0a18 : 0xc084fc, 0.95), 10617);
      this.tweens.add({ targets: ash, y: 58 - (p % 3) * 12, x: ash.x + (p - 5) * 8, alpha: 0, duration: 760 });
    }
    this.tweens.add({ targets: andreySpr, x: centerX() + 28, duration: 180, yoyo: true });
    await new Promise((r) => this.time.delayedCall(420, r));
    await this.watcher.playDialogue(EP3_V27_CENA11_CONFISSAO.slice(bookSplit));

    s10Objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    await lb.close();

    this.ep3.cena10_11TraicaoDone = true;
    this.inCutscene = false;
    this.persistGame();

    // Cena 12 — Duelo Tático: Acerola vs. Mv (janela de recarga de 2.0s!)
    await this.startAcerolaVsMvDuel();
  }

  async startAcerolaVsMvDuel() {
    // Impõe Acerola [2] com Manopla Flamejante & Bastão de Vortex no Duelo 1v1!
    this.player.setGauntletMode(true);
    this.player.setGauntletHero('acerola');
    this.player.sprite.setPosition(112, 128);
    this.player.setDirection('right');

    await this.playScript(EP3_V27_CENA12_DUELO_INTRO);
    await this.watcher.triggerWatcher('ep3_duelo_mv');

    AudioSystem.playMusic(this, 'ep3_duelo_mv');
    const bossMv = new Boss_Mv_Traidor(this, 292, 128, { maxHp: 1650 });
    this.spawnWave('cena12_duelo_mv', [bossMv]);
    this.refreshHud();
  }

  // Após vencer Mv -> Cena 13 (Luto) -> Cena 14 (Renascimento Holográfico de Jason) -> Teste de Combate / Cena 15!
  async triggerGriefAndJasonRebirth() {
    this.player.setGauntletMode(false);
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);

    // Mv recua pela fenda orbital (mv_betrayal_triggered = true)
    await this.watcher.playDialogue(EP3_V27_CENA12_DUELO_FIM);
    this.party.triggerMvBetrayal();
    this.worldState.triggerMvBetrayal();
    this.ep3.cena12DueloMvDone = true;

    // Cena 13 — O Luto Imediato (Silêncio absoluto / Turma reunida + cinzas lentas)
    AudioSystem.stopMusic();
    const s13Objs = [];
    const add13 = (o, d = 10605) => { s13Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add13(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x06050d, 1).setOrigin(0, 0), 10600);
    const griefGfx = add13(this.add.graphics(), 10602);
    griefGfx.fillStyle(0x161724, 1);
    griefGfx.fillRect(0, 116, GAME_WIDTH, 124);
    griefGfx.fillStyle(0x7f1d1d, 0.55);
    griefGfx.fillEllipse(centerX(), 134, 48, 14);
    // Cinzas caindo em silêncio
    for (let c = 0; c < 18; c += 1) {
      const ash = add13(this.add.rectangle((c * 27) % GAME_WIDTH, 24 + (c * 15) % 110, 2, 2, 0x94a3b8, 0.45), 10618);
      this.tweens.add({ targets: ash, y: ash.y + 42, alpha: 0.05, duration: 2200 + (c % 4) * 350, repeat: -1 });
    }
    const jasonDown = add13(this.add.sprite(centerX(), 126, 'hero_jason', 0).setScale(1.85).setAngle(90).setTint(0x94a3b8), 10610);
    const lipeActor = add13(this.add.sprite(centerX() - 54, 116, 'npc_lipe', 0).setScale(1.8), 10612);
    add13(this.add.sprite(centerX() + 50, 118, 'hero_alves', 0).setScale(1.6), 10611);
    add13(this.add.sprite(centerX() - 96, 120, 'marcelo_lima', 0).setScale(1.55), 10609);
    add13(this.add.sprite(centerX() + 94, 120, 'hero_acerola', 0).setScale(1.55), 10609);

    await this.watcher.playDialogue(EP3_V27_CENA13_LUTO);
    this.ep3.cena13LutoDone = true;

    // Cena 14 — O Renascimento de Jason (Ritual gráfico de Fogo Dourado e Vortex -> Holograma Sólido!)
    await this.watcher.playDialogue(EP3_V27_CENA14_RENASCIMENTO_RITUAL);

    AudioSystem.playUltimate(this);
    AudioSystem.playPact(this);
    this.cameras.main.shake(560, 0.02);
    this.cameras.main.flash(480, 140, 225, 255);

    // Círculo rúnico + pilar de luz azul-dourada rasgando a tela
    const runeCircle = add13(this.add.ellipse(centerX(), 132, 92, 28, PALETTE.ORANGE, 0.32).setStrokeStyle(2, 0x38bdf8, 1), 10608);
    const lightPillar = add13(this.add.rectangle(centerX(), 82, 46, 130, 0x38bdf8, 0.45), 10614);
    const pillarCore = add13(this.add.rectangle(centerX(), 82, 16, 130, 0xffffff, 0.85), 10615);
    this.tweens.add({ targets: [lightPillar, pillarCore], scaleX: 0.2, alpha: 0, duration: 920 });

    const spiral = add13(this.add.circle(centerX(), 118, 18, PALETTE.BRIGHT_GOLD, 0.72).setStrokeStyle(3, 0x38bdf8, 1), 10615);
    this.tweens.add({ targets: spiral, scale: 3.8, alpha: 0, duration: 900 });
    for (let p = 0; p < 16; p += 1) {
      const ang = (p / 16) * Math.PI * 2;
      const orb = add13(this.add.circle(centerX() + Math.cos(ang) * 74, 116 + Math.sin(ang) * 44, 3, p % 2 ? 0x38bdf8 : PALETTE.BRIGHT_GOLD, 1), 10617);
      this.tweens.add({ targets: orb, x: centerX(), y: 112, alpha: 0, duration: 640, ease: 'Cubic.easeIn' });
    }

    // Lipe cai exausto; Jason levita e se ergue brilhando em azul holográfico sólido!
    this.tweens.add({ targets: lipeActor, y: 128, alpha: 0.78, duration: 520 });
    this.tweens.add({ targets: jasonDown, angle: 0, y: 106, duration: 680, ease: 'Back.easeOut' });
    jasonDown.setTexture('hero_jason_holo', 0);
    jasonDown.clearTint();

    const holoShield = add13(this.add.circle(centerX() + 14, 108, 18, 0x38bdf8, 0.38).setStrokeStyle(2, PALETTE.WHITE, 1), 10616);
    this.tweens.add({ targets: holoShield, scale: 1.2, alpha: 0.18, yoyo: true, repeat: -1, duration: 520 });
    this.tweens.add({ targets: runeCircle, alpha: 0.12, duration: 900 });

    await new Promise((r) => this.time.delayedCall(760, r));
    AudioSystem.playMusic(this, 'ep3_renascimento');
    await this.watcher.playDialogue(EP3_V27_CENA14_RENASCIMENTO_POS);

    s13Objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    await lb.close();

    // Desbloqueia Poderes Holográficos de Jason (jason_hologram_power = true)!
    this.party.unlockJasonHologramPower();
    this.party.fullHealSquad();
    this.worldState.activateJasonHologramPower();
    this.player.switchHero(2, { force: true }); // Seleciona [3] Jason Krueger Renascido!
    this.inCutscene = false;
    this.persistGame();

    UIBuilder.showToast(this, 'JASON RENASCIDO! Teste os Construtos Holográficos [Z/X/V] contra a escolta!', 0x38bdf8, 56);
    AudioSystem.playMusic(this, 'ep3_bombardeio');
    this.spawnWave('cena14_jason_holo_test', [
      new Caca_Frota_Arquiteto(this, 260, 74, { maxHp: 72 }),
      new Caca_Frota_Arquiteto(this, 260, 174, { maxHp: 72 }),
      new Caca_Frota_Arquiteto(this, 316, 124, { maxHp: 90 }),
    ]);
    this.refreshHud();
  }

  // Clímax (Cena 15) + Conclusão (Cenas 16–17) + 3 Pós-Créditos (Cenas 18–20)
  async playClimaxAndEnding() {
    // Cena 15 — Destruição de Acrelândia & Ponte Holográfica de Jason
    await JasonHologramBridgeMinigame.run(this);
    this.worldState.markAcrelandiaErased();
    this.persistGame();

    // Cena 16 — Chegada ao Cânion das Teias
    this.loadMap('ep3_canion_teias', 184, 124, 'right');
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    const dragonGlow = this.add.circle(this.player.sprite.x + 26, this.player.sprite.y - 16, 12, 0x38bdf8, 0.65).setDepth(8500);
    dragonGlow.setStrokeStyle(2, PALETTE.WHITE, 0.95);
    this.tweens.add({ targets: dragonGlow, y: dragonGlow.y - 10, scale: 1.25, duration: 520, yoyo: true, repeat: -1 });

    await this.watcher.playDialogue(EP3_V27_CENA16_CANION_TEIAS);
    dragonGlow.destroy();

    // Cena 17 — Observatório da Nave-Mãe: Janela espacial com Acrelândia em colapso + Mv e O Arquiteto
    const darkBg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x06040d, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(10900);
    AudioSystem.playMusic(this, 'ep3_fronteira');
    const c17Objs = [];
    const add17 = (o, d = 10905) => { c17Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const obsGfx = add17(this.add.graphics(), 10902);
    // Janela panorâmica espacial + Acrelândia ardendo em colapso lá embaixo
    obsGfx.lineStyle(2, 0x5ce1e6, 0.45);
    obsGfx.strokeRect(22, 26, GAME_WIDTH - 44, 112);
    obsGfx.fillStyle(0xb91c1c, 0.45);
    obsGfx.fillCircle(centerX(), 126, 48);
    obsGfx.fillStyle(0xf97316, 0.7);
    obsGfx.fillCircle(centerX(), 132, 28);
    for (let st = 0; st < 20; st += 1) {
      obsGfx.fillStyle(0xffffff, 0.6);
      obsGfx.fillRect(30 + (st * 37) % (GAME_WIDTH - 60), 32 + (st * 19) % 68, 2, 2);
    }
    const mvAura17 = add17(this.add.circle(centerX() - 48, 108, 26, PALETTE.NEON_VIOLET, 0.28), 10907);
    this.tweens.add({ targets: mvAura17, scale: 1.25, alpha: 0.12, yoyo: true, repeat: -1, duration: 540 });
    const arqSpr = add17(this.add.sprite(centerX() + 48, 88, 'arquiteto_vision', 0).setScale(1.8), 10910);
    add17(this.add.sprite(centerX() - 48, 108, 'ep3_boss_mv_traidor', 0).setScale(1.8), 10910);
    await this.watcher.playDialogue(EP3_V27_CENA17_NAVE_MAE);
    c17Objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });

    // Cena 18 — Pós-Créditos 1: O Arquiteto (Mapa Estelar com Cânion das Teias na mira vermelha)
    const c18Objs = [];
    const add18 = (o, d = 10905) => { c18Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const mapGfx = add18(this.add.graphics(), 10903);
    mapGfx.lineStyle(1, 0x5ce1e6, 0.35);
    mapGfx.lineBetween(48, 52, centerX(), 94);
    mapGfx.lineBetween(centerX(), 94, GAME_WIDTH - 58, 58);
    mapGfx.lineBetween(48, 52, GAME_WIDTH - 58, 58);
    const targetRing = add18(this.add.circle(GAME_WIDTH - 58, 58, 14, 0xff3355, 0.2).setStrokeStyle(2, 0xff3355, 0.95), 10906);
    this.tweens.add({ targets: targetRing, scale: 1.45, alpha: 0.25, yoyo: true, repeat: -1, duration: 520 });
    add18(this.add.sprite(centerX(), 94, 'arquiteto_vision', 0).setScale(1.85), 10910);
    await this.watcher.playDialogue(EP3_V27_CENA18_POS_ARQUITETO);
    c18Objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });

    // Cena 19 — Pós-Créditos 2: Boleto Sobrevive no Cânion das Teias (penhascos + teias + 7ª ponta vibrando!)
    const c19Objs = [];
    const add19 = (o, d = 10905) => { c19Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const canyonGfx = add19(this.add.graphics(), 10903);
    canyonGfx.fillStyle(0x1f142e, 1);
    canyonGfx.fillTriangle(0, 150, 0, 44, 108, 150);
    canyonGfx.fillTriangle(GAME_WIDTH, 150, GAME_WIDTH, 38, GAME_WIDTH - 112, 150);
    // Teias luminosas cruzando o cânion
    canyonGfx.lineStyle(1, 0xe2e8f0, 0.45);
    canyonGfx.lineBetween(12, 58, GAME_WIDTH - 12, 74);
    canyonGfx.lineBetween(24, 92, GAME_WIDTH - 24, 52);
    const pulseWave = add19(this.add.circle(centerX() + 38, 88, 12, 0xa855f7, 0).setStrokeStyle(2, 0xf0abfc, 0.9), 10907);
    this.tweens.add({ targets: pulseWave, scale: 2.8, alpha: 0, duration: 860, repeat: -1 });
    const neonTri = add19(this.add.triangle(centerX() + 38, 88, 0, 26, 12, 0, 24, 26, 0xa855f7, 1).setStrokeStyle(2, 0xf0abfc, 1), 10908);
    this.tweens.add({ targets: neonTri, y: 82, yoyo: true, repeat: -1, duration: 540 });
    add19(this.add.sprite(centerX() - 10, 104, 'npc_boleto', 0).setScale(2.0), 10910);
    await this.watcher.playDialogue(EP3_V27_CENA19_POS_BOLETO);
    c19Objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });

    // Cena 20 — Pós-Créditos 3: Lipe, o Mago (Vórtice intenso de Fogo & Vortex com brasas subindo!)
    const c20Objs = [];
    const add20 = (o, d = 10905) => { c20Objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const fireRing = add20(this.add.circle(centerX(), 100, 42, PALETTE.ORANGE, 0.32).setStrokeStyle(3, PALETTE.NEON_VIOLET, 0.95), 10906);
    const innerRing = add20(this.add.circle(centerX(), 100, 26, 0x38bdf8, 0.22).setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95), 10907);
    this.tweens.add({ targets: fireRing, scale: 1.22, alpha: 0.18, yoyo: true, repeat: -1, duration: 520 });
    this.tweens.add({ targets: innerRing, scale: 0.85, yoyo: true, repeat: -1, duration: 380 });
    for (let e = 0; e < 14; e += 1) {
      const sp = add20(this.add.rectangle(centerX() - 48 + e * 7, 138, 2, 4, e % 2 ? PALETTE.ORANGE : 0xc084fc, 0.95), 10908);
      this.tweens.add({ targets: sp, y: 38 + (e % 3) * 14, alpha: 0, duration: 840 + (e % 4) * 180, repeat: -1 });
    }
    add20(this.add.sprite(centerX(), 102, 'npc_lipe', 0).setScale(2.0), 10910);
    await this.watcher.playDialogue(EP3_V27_CENA20_POS_LIPE);
    c20Objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    darkBg.destroy();
    await lb.close();

    // Consolida Estado Salvo Oficial do Episódio 2 Completo -> pronto para o Novo Episódio 3 (Cânion das Teias)!
    this.ep3.cena16_20FinalDone = true;
    SquadRosterUpdater.applyEndOfEpisode3V27(this.saveState);
    if (this.saveState.ep2) {
      this.saveState.ep2.ep2Complete = true;
      this.saveState.ep2.NEXT_LOCATION = 'Cânion das Teias';
    }
    SaveSystem.markEpisodeComplete(2);
    this.persistGame();

    await this.watcher.triggerWatcher('ep3_encerramento');
    this.inCutscene = false;
    this.showEpisodeCompleteOverlay();
  }

  async onWaveCleared(tag) {
    this.inBattle = false;
    this.battleTag = null;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);

    const hasImmediateTransition =
      tag === 'cena06_porto_wave1' ||
      tag === 'cena06_porto_wave2' ||
      tag === 'cena12_duelo_mv' ||
      tag === 'cena14_jason_holo_test';

    if (!hasImmediateTransition) {
      AudioSystem.playMusic(this, resolveEp3MapTrack(this.currentMapId, this.ep3));
    }

    if (tag === 'cena06_porto_wave1') {
      AudioSystem.playMusic(this, 'boss');
      UIBuilder.showToast(this, 'ONDA 2/2 NO PORTO! Mais 4 caças da frota orbital!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('cena06_porto_wave2', [
        new Caca_Frota_Arquiteto(this, 240, 58, { maxHp: 94, speed: 88 }),
        new Caca_Frota_Arquiteto(this, 240, 184, { maxHp: 94, speed: 88 }),
        new Caca_Frota_Arquiteto(this, 336, 86, { maxHp: 94, speed: 88 }),
        new Caca_Frota_Arquiteto(this, 336, 160, { maxHp: 94, speed: 88 }),
      ]);
      return;
    }

    if (tag === 'cena06_porto_wave2') {
      this.ep3.cena06PortoDefesaDone = true;
      this.persistGame();
      await this.triggerLipeArrivalAndForge();
      return;
    }

    if (tag === 'cena12_duelo_mv') {
      await this.triggerGriefAndJasonRebirth();
      return;
    }

    if (tag === 'cena14_jason_holo_test') {
      await this.playClimaxAndEnding();
    }
  }

  findNearestInteract() {
    let best = null;
    let bestDist = 42;
    this.interactables.forEach((it) => {
      if (!it.sprite?.active || !it.sprite.visible) return;
      const d = Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, it.x, it.y);
      if (d < bestDist) {
        bestDist = d;
        best = it;
      }
    });
    return best;
  }

  async handleInteract(item) {
    if (this.inBattle) {
      UIBuilder.showToast(this, 'Derrote os inimigos primeiro!', PALETTE.BRIGHT_RED, 48);
      return;
    }

    if (item.type === 'lore') {
      UIBuilder.showToast(this, item.text, PALETTE.CYAN, 52);
    } else if (item.type === 'lipe_forja') {
      if (!this.ep3.cena08ForjaDone) {
        await this.triggerLipeArrivalAndForge();
      } else {
        this.party.fullHealSquad();
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, 'Lipe: "Vão pro portal ali na direita antes que a Nave-Mãe dispare!"', PALETTE.NEON_VIOLET, 50);
        this.refreshHud();
      }
    } else if (item.type === 'portal_canion') {
      if (!this.ep3.cena08ForjaDone) {
        UIBuilder.showToast(this, 'O portal precisa ser estabilizado por Lipe primeiro!', PALETTE.ORANGE, 48);
        return;
      }
      if (!this.ep3.cena12DueloMvDone) {
        await this.triggerBetrayalAndMvDuel();
      } else if (!this.ep3.cena15PonteFugaDone) {
        await this.playClimaxAndEnding();
      }
    }
  }

  showEpisodeCompleteOverlay() {
    SaveSystem.unlockGoodEndingAndVigia?.();
    const d = 11600;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.90).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 156, 30, 312, 178, { borderColor: 0x38bdf8, depth: d + 1 });
    const t1 = UIBuilder.createText(this, centerX(), 42, 'FIM DO EPISÓDIO 2', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 58, 'ACRELÂNDIA & A FROTA DO ARQUITETO', { color: 0x38bdf8, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 78, 'Forja Elemental: ATIVA  •  Traição Mv: ATIVA', { color: PALETTE.ORANGE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 94, 'Jason Renascido: CONSTRUTOS HOLOGRÁFICOS', { color: 0x38bdf8, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 112, 'PRÓXIMO EPISÓDIO (EP. 3): CÂNION DAS TEIAS', { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t6 = UIBuilder.createText(this, centerX(), 130, 'Boleto sobrevive • Lipe jogável no Episódio 3!', { color: PALETTE.NEON_VIOLET, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'ep3_canion', label: 'JOGAR EP. 3 — CÂNION DAS TEIAS', enabled: true },
        { id: 'replay', label: 'REJOGAR EPISÓDIO 2', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 96,
        startY: 148,
        spacingY: 17,
        hitWidth: 192,
        depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'ep3_canion') {
            AudioSystem.playPact(this);
            const flashBg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x070a18, 0.96).setOrigin(0, 0).setScrollFactor(0).setDepth(12500);
            const portal = this.add.ellipse(centerX(), 98, 22, 16, 0x38bdf8, 0.72).setScrollFactor(0).setDepth(12501);
            portal.setStrokeStyle(2, PALETTE.NEON_VIOLET, 1);
            this.tweens.add({ targets: portal, scaleX: 6.5, scaleY: 4.5, duration: 700, ease: 'Sine.easeOut' });
            UIBuilder.createText(this, centerX(), 156, 'EPISÓDIO 3 — CÂNION DAS TEIAS', {
              color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 12502,
            }).setScrollFactor(0);
            UIBuilder.createText(this, centerX(), 174, 'ATRAVESSANDO O PORTAL...', {
              color: 0x38bdf8, originX: 0.5, depth: 12502,
            }).setScrollFactor(0);
            this.time.delayedCall(1250, () => {
              flashBg.destroy();
              SaveSystem.startEpisode3CanionFromCurrent();
              this.scene.start('Ep3CanionTeiasScene');
            });
          } else if (opt.id === 'replay') {
            SaveSystem.startEpisode2FromCurrent();
            this.scene.start('Ep2AcrelandiaScene');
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
    const panel = UIBuilder.drawPanel(this, centerX() - 166, 20, 332, 198, { borderColor: PALETTE.CYAN, depth: d + 1 });
    const title = UIBuilder.createText(this, centerX(), 28, 'EPISÓDIO 2 — ACRELÂNDIA', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3 });
    const hero = this.player.getActiveHero();
    const hInfo = UIBuilder.createText(this, centerX(), 46, `[${hero.slot}] ${hero.name} • ${hero.weapon}`, { color: hero.color, originX: 0.5, depth: d + 3 });
    const status = UIBuilder.createText(
      this,
      centerX(),
      62,
      `Forja: ${this.ep3.party_elemental_forge ? 'SIM' : 'Não'}  •  Holograma Jason: ${this.ep3.jason_hologram_power ? 'SIM' : 'Não'}  •  Poções: ${this.party.potions}`,
      { color: PALETTE.CYAN, originX: 0.5, depth: d + 3 }
    );
    const obj = UIBuilder.createText(this, centerX(), 80, this.worldState.getObjectiveSummary(), { color: PALETTE.WHITE, originX: 0.5, depth: d + 3 });

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'resume', label: 'CONTINUAR [ESC/TAB]', enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'controls', label: 'CONTROLES', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 78,
        startY: 112,
        spacingY: 20,
        hitWidth: 156,
        depth: d + 4,
        onSelect: (opt) => {
          if (opt.id === 'save') {
            this.persistGame();
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Episódio 3 salvo!', PALETTE.LIME, 48);
            this.togglePause();
          } else if (opt.id === 'controls') {
            this.persistGame();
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
    this.pauseObjects = [backdrop, panel, title, hInfo, status, obj, menu];
  }

  spawnAtmosphereParticles(color = 0xff6b24, count = 14, rising = false) {
    for (let i = 0; i < count; i += 1) {
      const size = rising ? Phaser.Math.Between(1, 2) : 2;
      const dot = this.add.rectangle(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(24, GAME_HEIGHT),
        size,
        size,
        color,
        Phaser.Math.FloatBetween(0.32, 0.85)
      ).setScrollFactor(0).setDepth(9200);
      dot._vx = rising ? Phaser.Math.FloatBetween(-10, 10) : Phaser.Math.FloatBetween(-18, -5);
      dot._vy = rising ? Phaser.Math.FloatBetween(-30, -12) : Phaser.Math.FloatBetween(12, 28);
      this.ashParticles.push(dot);
    }
  }

  update(time, delta) {
    if (GamepadSystem.justPressed('start') || (this.isPaused && GamepadSystem.justPressed('cancel'))) {
      GamepadSystem.consumeAction('cancel');
      this.togglePause();
    }
    const dtSec = delta / 1000;
    this.multiverseCam?.update(time, delta);

    this.ashParticles.forEach((p) => {
      p.x += p._vx * dtSec;
      p.y += p._vy * dtSec;
      if (p.y > GAME_HEIGHT) { p.y = 24; p.x = Phaser.Math.Between(0, GAME_WIDTH); }
      if (p.y < 24) { p.y = GAME_HEIGHT; p.x = Phaser.Math.Between(0, GAME_WIDTH); }
      if (p.x < 0) p.x = GAME_WIDTH;
      if (p.x > GAME_WIDTH) p.x = 0;
    });

    if (this.isPaused || this.inCutscene || this.isTransitioning || this.watcher.isBusy() || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    // Cena 03 — Cronômetro de 45s de Bombardeio Orbital + Ataques do Céu
    if (this.battleTag === 'cena03_orbital_survival' && this.orbitalEndAt > 0) {
      this.refreshHud();
      if (time >= this.orbitalEndAt) {
        this.completeOrbitalSurvivalAndCena04();
        return;
      }
      if (time >= this.nextOrbitalStrikeAt) {
        this.nextOrbitalStrikeAt = time + 1450;
        this.spawnOrbitalStrike();
        if (Math.random() < 0.65) this.spawnOrbitalStrike();
      }
      const aliveDrones = this.enemies.filter((e) => e.alive).length;
      if (aliveDrones < 2 && time >= this.nextOrbitalDroneAt) {
        this.nextOrbitalDroneAt = time + 4500;
        const drone = new Caca_Frota_Arquiteto(this, Phaser.Math.Between(180, 360), Phaser.Math.Between(64, 184));
        this.worldPhysics.registerEntity(drone.sprite, 0);
        this.enemies.push(drone);
      }
    }

    // Derrota do herói ativo no Duelo 1v1 contra Mv ou queda de todo o esquadrão
    if (this.battleTag === 'cena12_duelo_mv' && this.player.hp <= 0) {
      this.enemies.forEach((e) => e.destroyAll?.());
      this.enemies = [];
      this.projectiles.forEach((p) => p.sprite?.destroy?.());
      this.projectiles = [];
      this.inBattle = false;
      this.battleTag = null;
      UIBuilder.showToast(this, 'Acerola caiu! Esquive com [C/Espaço] e ataque na recarga de 2.0s!', PALETTE.ORANGE, 52);
      this.startAcerolaVsMvDuel();
      return;
    }

    const unlockedMembers = this.party.members.filter((m) => m.unlocked);
    if (unlockedMembers.length > 0 && unlockedMembers.every((m) => m.hp <= 0)) {
      this.party.fullHealSquad();
      this.player.switchHero(0, { force: true });
      UIBuilder.showToast(this, 'O esquadrão se ergue novamente!', PALETTE.BRIGHT_GOLD, 48);
      this.refreshHud();
    }

    const activeEnemies = this.enemies.filter((e) => e.alive);
    this.player.update(time, this.keys, activeEnemies, this.projectiles, []);
    activeEnemies.forEach((e) => e.update(time, this.player, this.projectiles));

    if (this.inBattle && this.battleTag !== 'cena03_orbital_survival' && activeEnemies.length === 0 && this.battleTag) {
      this.onWaveCleared(this.battleTag);
    }

    // Atualiza projéteis (reutiliza dtSec já calculado no início do update)
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.sprite?.active || time - p.bornAt > 2600) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }
      p.sprite.x += p.vx * dtSec;
      p.sprite.y += p.vy * dtSec;

      if (!p.fromPlayer) {
        const hitR = p.hitRadius || 14;
        if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.sprite.x, this.player.sprite.y - 6) <= hitR) {
          this.player.takeDamage(p.damage);
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      } else {
        const hit = activeEnemies.find((e) => Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.sprite.x, e.sprite.y - 6) <= 22);
        if (hit) {
          hit.takeDamage(p.damage, 0, 0, 70, false, p.tag || 'ranged');
          this.party.addEnergy(6);
          this.refreshHud();
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }

    // Transições entre áreas
    if (!this.inBattle && time >= (this.transitionCooldownUntil || 0)) {
      const hitDoor = this.entrances.find((d) =>
        this.player.sprite.x >= d.x && this.player.sprite.x <= d.x + d.w &&
        this.player.sprite.y >= d.y && this.player.sprite.y <= d.y + d.h
      );
      if (hitDoor) {
        if (hitDoor.targetMap === 'ep3_porto_dimensional' && !this.ep3.cena05CorridaDone) {
          // Cena 05 — Avenida em Colapso (Corrida QTE com Chicote de Marya) antes do Porto Dimensional!
          this.transitionCooldownUntil = time + 2000;
          AvenidaEscapeQTEMinigame.run(this).then(() => {
            this.ep3.cena05CorridaDone = true;
            this.persistGame();
            this.transitionToMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
          });
          return;
        }
        this.transitionToMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
        return;
      }
    }

    // Prompts e Interação [E / Enter]
    const near = this.findNearestInteract();
    if (near) {
      this.promptBg.setVisible(true);
      this.promptText.setText(near.prompt).setVisible(true);
    } else if (this.battleTag === 'cena12_duelo_mv' && activeEnemies.some((e) => e.bossState === 'RELOADING')) {
      this.promptBg.setVisible(true);
      this.promptText.setText('MV RECARREGANDO (2.0s)! ATAQUE COM ACEROLA [Z / X / V]!').setVisible(true);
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

wrapCutscenes(Ep3AranhaversoScene.prototype, [
  'playOpeningFleetCutscene',
  'triggerLipeArrivalAndForge',
  'triggerBetrayalAndMvDuel',
  'triggerGriefAndJasonRebirth',
]);
