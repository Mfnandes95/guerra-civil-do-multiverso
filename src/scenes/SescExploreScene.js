/**
 * SescExploreScene: Cena principal Top-Down Action RPG (estilo Zelda: ALTTP & Chrono Trigger).
 * Gerencia os 8 mapas conectados do Sesc, NPCs da trama e aleatórios, eventos do Prólogo
 * e Cap. 1 (Setores Bloco A, Biblioteca, Quadra), missões secundárias do Ato III,
 * combate completo (HP, Tinta, Imaginação, Escudo/Parry, Dragaozinho) e Chefe em 3 fases.
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { getCharacterById } from '../data/characters.js';
import { SESC_MAPS, TILE_SIZE, SOLID_TILES } from '../data/maps/sescMaps.js';
import { RANDOM_NPCS_BY_MAP } from '../data/randomNpcs.js';
import { HUMOR_OBJECTS, PORTRAITS } from '../data/scriptCap1.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { CutsceneSystem } from '../systems/CutsceneSystem.js';
import { Cap1QuestController } from '../systems/Cap1QuestController.js';
import { SescRoomRenderer } from '../systems/SescRoomRenderer.js';
import { BaseCharacter } from '../entities/BaseCharacter.js';
import { PlayerTopDown } from '../entities/PlayerTopDown.js';

export class SescExploreScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SescExploreScene' });
  }

  init(data) {
    this.fromContinue = Boolean(data?.fromContinue);
    this.fromNewGame = Boolean(data?.fromNewGame);
    this.returningFromControls = Boolean(data?.fromControls);
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    BaseCharacter.ensureAnimations(this, 'marcelo_lima');

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state) {
      state = SaveSystem.createNewSave('marcelo_lima');
    }
    this.saveState = state;
    this.heroData = getCharacterById(state.selectedCharacterId);

    this.elapsedSessionMs = 0;
    this.isPaused = false;
    this.inMinigame = false;
    this.isInteracting = false;
    this.isTransitioning = false;
    this.inputCooldownUntil = 0;
    this.lastBlockToastAt = 0;

    this.mapGroup = this.add.group();
    this.wallBodies = this.physics.add.staticGroup();
    this.npcs = [];
    this.interactables = [];
    this.entrances = [];
    this.bridgeEntries = [];
    this.waterTiles = [];
    this.nextRippleAt = 0;
    this.wasInWater = false;
    this.enemies = [];
    this.allies = [];
    this.projectiles = [];
    this.pauseModalObjects = [];
    this.endOverlayObjects = [];
    this.stickyNoteObjects = [];

    this.inBattle = false;
    this.activeEncounter = null;
    this.alvesDefenseTriggered = false;
    this.currentMap = null;
    this.playerCollider = null;

    this.keys = this.input.keyboard.addKeys({
      up: 'UP',
      down: 'DOWN',
      left: 'LEFT',
      right: 'RIGHT',
      w: 'W',
      a: 'A',
      s: 'S',
      d: 'D',
      shift: 'SHIFT',
      e: 'E',
      enter: 'ENTER',
      q: 'Q',
      r: 'R',
      z: 'Z',
      x: 'X',
      c: 'C',
      v: 'V',
      one: 'ONE',
      two: 'TWO',
      space: 'SPACE',
    });

    this.createHud();

    const startMap = state.areaId && SESC_MAPS[state.areaId] ? state.areaId : 'sesc_patio_central';
    const startX = state.position?.x ?? 240;
    const startY = state.position?.y ?? 238;
    const startFacing = state.facing || 'down';

    this.loadMap(startMap, startX, startY, startFacing, true);

    const onKeyDown = (event) => {
      if (
        this.isInteracting ||
        DialogSystem.isOpen ||
        DialogSystem.isRecentlyClosed(this) ||
        CutsceneSystem.isPlaying ||
        this.inMinigame ||
        this.isTransitioning
      ) {
        return;
      }
      if (this.time.now < this.inputCooldownUntil) return;

      if (event.code === 'Escape') {
        if (this.endOverlayObjects.length > 0) return;
        if (this.isPaused) {
          this.closePauseMenu();
        } else {
          this.openPauseMenu();
        }
        return;
      }

      if (this.isPaused || this.endOverlayObjects.length > 0) return;

      if (event.code === 'KeyE' && this.keys.q?.isDown) return;

      if (event.code === 'KeyE' || event.code === 'Enter') {
        this.handleInteract();
      }
    };

    this.input.keyboard.on('keydown', onKeyDown);
    this.events.once('shutdown', () => {
      this.input?.keyboard?.off('keydown', onKeyDown);
      AudioSystem.stopMusic();
    });

    // Inicia Cena 1 em quadrinhos no primeiro Novo Jogo
    if (!this.saveState.flags?.prologueComicSeen && startMap === 'sesc_patio_central') {
      this.time.delayedCall(250, async () => {
        if (!this.sys.isActive()) return;
        await CutsceneSystem.playPrologueComicIntro(this, this.player);
        this.saveState.flags.prologueComicSeen = true;
        SaveSystem.persist(this.saveState);
        this.showStickyNoteHint();
        AudioSystem.playMusic(this, 'calm');
        this.refreshHud();
      });
    } else if (this.saveState.flags?.prologueCompleted && !this.saveState.flags?.ato1SkirmishDone && startMap === 'sesc_patio_central') {
      this.player.combatUnlocked = true;
      this.time.delayedCall(200, () => {
        if (this.sys.isActive() && !this.inBattle) {
          Cap1QuestController.startAto1Skirmish(this);
        }
      });
    } else {
      const fl = this.saveState.flags || {};
      if (
        startMap === 'sesc_patio_central' &&
        !fl.prologueCompleted &&
        fl.talkedVitor &&
        fl.talkedAlves &&
        fl.talkedAndrey &&
        fl.talkedQuadra
      ) {
        this.time.delayedCall(220, () => {
          if (this.sys.isActive() && !this.inBattle) {
            Cap1QuestController.checkMapEntryEvents(this, startMap);
          }
        });
      }
    }
  }

  showStickyNoteHint() {
    this.clearStickyNote();
    const bg = this.add
      .rectangle(138, 34, 176, 26, PALETTE.BRIGHT_GOLD, 0.96)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(10020);
    const border = this.add
      .rectangle(138, 34, 176, 26)
      .setOrigin(0, 0)
      .setStrokeStyle(1, PALETTE.DARK_GOLD, 1)
      .setScrollFactor(0)
      .setDepth(10021);
    const t1 = UIBuilder.createText(this, 144, 38, 'WASD/Setas | Shift: Correr', {
      color: PALETTE.BLACK,
      depth: 10022,
      shadow: false,
    });
    const t2 = UIBuilder.createText(this, 144, 48, 'E / Enter / [A]: Interagir', {
      color: PALETTE.DARK_GOLD,
      depth: 10022,
      shadow: false,
    });
    this.stickyNoteObjects = [bg, border, t1, t2];

    this.time.delayedCall(12000, () => {
      if (this.sys.isActive()) this.clearStickyNote();
    });
  }

  clearStickyNote() {
    this.stickyNoteObjects.forEach((o) => o?.destroy?.());
    this.stickyNoteObjects = [];
  }

  // ===========================================================================
  // HUD MINIMALISTA SNES (SEM POLUIÇÃO — HP E ITENS FICAM NO MENU [ESC/START])
  // ===========================================================================
  createHud() {
    const hudDepth = 10000;

    this.hudBg = this.add
      .rectangle(0, 0, GAME_WIDTH, 14, PALETTE.DARK_NAVY, 0.78)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(hudDepth);

    this.hudLine = this.add
      .rectangle(0, 14, GAME_WIDTH, 1, PALETTE.WHITE, 0.35)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(hudDepth);

    this.areaTxt = UIBuilder.createText(this, 6, 3, 'Sesc', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0,
      depth: hudDepth + 2,
    });
    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 3, '', {
      color: PALETTE.CYAN,
      originX: 1,
      depth: hudDepth + 2,
    });

    this.promptBg = this.add
      .rectangle(0, GAME_HEIGHT - 14, GAME_WIDTH, 14, PALETTE.BLACK, 0.75)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(hudDepth)
      .setVisible(false);
    this.promptTxt = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 11, '', {
      color: PALETTE.WHITE,
      originX: 0.5,
      depth: hudDepth + 2,
    });
    this.promptTxt.setVisible(false);

    this.hudObjects = [
      this.hudBg,
      this.hudLine,
      this.areaTxt,
      this.objectiveTxt,
      this.promptBg,
      this.promptTxt,
    ];
  }

  setHudVisible(visible) {
    this.hudObjects?.forEach((obj) => obj?.setVisible?.(visible));
  }

  getCurrentObjectiveText() {
    if (this.activeEncounter) {
      if (this.activeEncounter.timerSeconds > 0) {
        const secs = Math.max(0, Math.ceil(this.activeEncounter.timerLeft));
        return `${this.activeEncounter.label} (${secs}s)`;
      }
      return this.activeEncounter.label;
    }

    const f = this.saveState?.flags || {};
    if (!f.prologueCompleted) {
      const friendsMet = [f.talkedVitor, f.talkedAlves, f.talkedAndrey].filter(Boolean).length;
      if (friendsMet < 3) {
        const falta = [];
        if (!f.talkedVitor) falta.push('Vitor');
        if (!f.talkedAlves) falta.push('Alves');
        if (!f.talkedAndrey) falta.push('Andrey');
        return `Faltam (${friendsMet}/3): ${falta[0]}`;
      }
      if (!f.talkedQuadra) return 'Vá à Quadra (leste) [E/A]';
      return 'Volte ao Pátio Central!';
    }
    if (!f.ato1SkirmishDone) return 'Detenha o Fragmento (Patio)';
    if (!f.blocoAWaveDone) return 'Bloco A: Lute e faça Ponte';
    if (!f.ponteDesenhada) return '[E/A] Desenhar Ponte';
    if (!f.alvesResgatado) return 'Proteja M. Alves (leste)';
    if (!f.andreyResgatado) return 'Biblioteca: Salve Andrey';
    if (!f.quadraTimeDone) return 'Quadra: Reúna o Time!';
    if (!f.chapter1Complete) return 'Pátio: Chefe ou Missões';
    return 'Cap. 1 Concluído — Explore!';
  }

  refreshHud() {
    if (!this.player) return;

    this.areaTxt.setText(this.currentMap?.title || 'Sesc');
    const bossLowHp = this.enemies.some((e) => e.alive && e.isFinalBoss && e.hp <= e.maxHp * 0.14);
    const ultReady = this.player.ultimate >= 100 || bossLowHp;
    if (this.inBattle && ultReady) {
      this.objectiveTxt.setText('ULT PRONTO! [R / RT]').setTint(PALETTE.BRIGHT_GOLD);
    } else {
      this.objectiveTxt.setText(this.getCurrentObjectiveText()).setTint(PALETTE.CYAN);
    }
  }

  updateBottomPrompt() {
    if (this.inBattle) {
      this.promptBg.setVisible(true);
      this.promptTxt.setVisible(true);
      if (GamepadSystem.isConnected()) {
        this.promptTxt.setText('[X]Atq [Y]Pes [B]Esq [RB]Esc [RT]Ult [Start]Menu');
      } else {
        this.promptTxt.setText('[Z]Atq [X]Pes [C]Esq [V]Esc [R]Ult [Esc]Menu');
      }
      this.promptTxt.setTint(PALETTE.BRIGHT_GOLD);
      return;
    }

    const nearest = this.findNearestInteractTarget();
    if (nearest) {
      this.promptBg.setVisible(true);
      this.promptTxt.setVisible(true);
      const btn = GamepadSystem.isConnected() ? '[A]' : '[E]';
      const label = nearest.kind === 'npc' ? `Falar com ${nearest.ref.name}` : nearest.ref.prompt.replace('[E]', '').trim();
      this.promptTxt.setText(`${btn} ${label}`);
      this.promptTxt.setTint(PALETTE.CYAN);
    } else {
      this.promptBg.setVisible(false);
      this.promptTxt.setVisible(false);
    }
  }

  // ===========================================================================
  // CONSTRUÇÃO DOS 8 MAPAS DO SESC + PONTE DINÂMICA + IPÊS AMARELOS
  // ===========================================================================
  loadMap(mapId, spawnX, spawnY, facing = 'down', isInitialLoad = false, skipEntryEvents = false) {
    const mapData = SESC_MAPS[mapId] || SESC_MAPS.sesc_patio_central;
    this.currentMap = mapData;
    this.entrances = mapData.entrances || [];

    this.mapGroup.clear(true, true);
    this.wallBodies.clear(true, true);
    this.clearDynamicEntities();
    this.bridgeEntries = [];
    this.waterTiles = [];
    this.wasInWater = false;

    this.enemies.forEach((e) => e.destroy?.());
    this.enemies = [];
    this.allies.forEach((a) => a.destroy?.());
    this.allies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.inBattle = false;
    this.activeEncounter = null;
    this.alvesDefenseTriggered = false;

    const rows = mapData.grid.length;
    const cols = mapData.grid[0].length;
    const worldW = cols * TILE_SIZE;
    const worldH = rows * TILE_SIZE;

    const flags = this.saveState.flags || {};
    this.cameras.main.setBackgroundColor(
      mapData.isExterior
        ? (flags.prologueCompleted ? PALETTE.DARK_PURPLE : PALETTE.SKY_TOP)
        : PALETTE.BLACK
    );
    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.cameras.main.setBounds(0, 0, worldW, worldH);

    const hasCustomBg = Boolean(mapData.customBgKey && this.textures.exists(mapData.customBgKey));
    const isBlocoCGaleria = !hasCustomBg && mapData.id === 'bloco_c_galeria';
    const isCustomBlocoCRoom = !hasCustomBg && SescRoomRenderer.isCustomRoom(mapData.id);
    if (hasCustomBg) {
      let renderKey = mapData.customBgKey;
      if (mapData.customBgCrop) {
        const croppedKey = `${mapData.customBgKey}_cropped`;
        if (!this.textures.exists(croppedKey)) {
          const srcImg = this.textures.get(mapData.customBgKey).getSourceImage();
          const sw = srcImg.width;
          const sh = srcImg.height;
          const sy = Math.round(sh * (mapData.customBgCrop.top || 0));
          const ch = Math.round(sh * (1 - (mapData.customBgCrop.top || 0) - (mapData.customBgCrop.bottom || 0)));
          const cTex = this.textures.createCanvas(croppedKey, sw, ch);
          cTex.getContext().drawImage(srcImg, 0, sy, sw, ch, 0, 0, sw, ch);
          cTex.refresh();
        }
        renderKey = croppedKey;
      }
      const customBg = this.add
        .image(0, 0, renderKey)
        .setOrigin(0, 0)
        .setDisplaySize(worldW, worldH)
        .setDepth(0);
      this.mapGroup.add(customBg);
    } else if (isCustomBlocoCRoom) {
      const roomTexKey = SescRoomRenderer.ensureRoomTexture(this, mapData.id);
      const roomBg = this.add
        .image(0, 0, roomTexKey)
        .setOrigin(0, 0)
        .setDisplaySize(worldW, worldH)
        .setDepth(0);
      this.mapGroup.add(roomBg);
    } else if (isBlocoCGaleria) {
      // Visual remodelado do Corredor das 25 Salas (baseado na referência Corredor de Aulas - Sesc)
      const galGfx = this.add.graphics().setDepth(0);
      galGfx.fillStyle(0x1f242c, 1);
      galGfx.fillRect(0, 0, worldW, worldH);

      // Paredes creme com faixa azul inferior estilo Sesc
      galGfx.fillStyle(0xe5dcc8, 1);
      galGfx.fillRect(16, 16, worldW - 32, worldH - 32);
      galGfx.fillStyle(0x6b8ead, 1);
      galGfx.fillRect(16, 26, worldW - 32, 7);
      galGfx.fillRect(16, worldH - 24, worldW - 32, 8);

      // Piso cerâmico creme quadriculado
      for (let gx = 16; gx < worldW - 16; gx += 16) {
        for (let gy = 33; gy < worldH - 33; gy += 16) {
          const alt = ((gx / 16 + gy / 16) % 2) === 0;
          galGfx.fillStyle(alt ? 0xe5dcc8 : 0xdad0ba, 1);
          galGfx.fillRect(gx, gy, 16, 16);
          galGfx.lineStyle(1, 0xc2b69e, 0.45);
          galGfx.strokeRect(gx, gy, 16, 16);
        }
      }

      // Ilhas centrais decorativas de armários azuis/cinzas e bancos de madeira
      for (let lx = 96; lx < worldW - 120; lx += 176) {
        galGfx.fillStyle(0x526b85, 1);
        galGfx.fillRect(lx, 74, 42, 18);
        galGfx.lineStyle(1, 0x263240, 1);
        galGfx.strokeRect(lx, 74, 42, 18);
        galGfx.fillStyle(0x8c9eb0, 1);
        galGfx.fillRect(lx + 2, 76, 11, 14);
        galGfx.fillRect(lx + 15, 76, 11, 14);
        galGfx.fillRect(lx + 28, 76, 11, 14);
        // Banco de madeira ao lado dos armários
        galGfx.fillStyle(0x9e6c3f, 1);
        galGfx.fillRect(lx + 52, 78, 30, 12);
        galGfx.lineStyle(1, 0x3b2412, 1);
        galGfx.strokeRect(lx + 52, 78, 30, 12);
      }

      // Portas de madeira numeradas + plantas, extintores e lixeiras
      (mapData.entrances || []).forEach((ent, idx) => {
        if (ent.targetMap === 'sesc_patio_central') {
          galGfx.fillStyle(0x63a6c8, 1);
          galGfx.fillRect(12, ent.y + 4, 8, ent.h - 8);
          return;
        }
        const dx = ent.x + 6;
        const isTop = ent.y < 60;
        const dy = isTop ? 16 : worldH - 32;
        galGfx.fillStyle(0x6b4728, 1);
        galGfx.fillRect(dx, dy, 28, 16);
        galGfx.fillStyle(0xa87645, 1);
        galGfx.fillRect(dx + 2, dy + 2, 11, 12);
        galGfx.fillRect(dx + 15, dy + 2, 11, 12);
        galGfx.fillStyle(0xb9d8e8, 0.85);
        galGfx.fillRect(dx + 4, dy + 4, 7, 5);
        galGfx.fillRect(dx + 17, dy + 4, 7, 5);

        // Vaso de planta ou extintor entre portas superiores
        if (isTop && idx % 2 === 0) {
          galGfx.fillStyle(0xa85a38, 1);
          galGfx.fillRect(dx + 32, 26, 8, 6);
          galGfx.fillStyle(0x448f3e, 1);
          galGfx.fillRect(dx + 30, 20, 12, 7);
        } else if (isTop && idx % 3 === 1) {
          galGfx.fillStyle(0xd93636, 1);
          galGfx.fillRect(dx + 33, 22, 5, 9);
        }
      });
      this.mapGroup.add(galGfx);
    }

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const rawTile = mapData.grid[r][c];
        const px = c * TILE_SIZE + TILE_SIZE / 2;
        const py = r * TILE_SIZE + TILE_SIZE / 2;
        const isBridgePos = Boolean(mapData.bridgeTiles?.some((b) => b.rx === c && b.ry === r));

        let tileIdx = rawTile === -39 ? 12 : rawTile;
        if (tileIdx === 36 && (!flags.prologueCompleted || flags.ponteDesenhada || flags.chapter1Complete)) {
          // Sem fenda durante o Prólogo ou após desenhar a Ponte / concluir Cap. 1
          tileIdx = 34;
        } else if (isBridgePos && flags.ponteDesenhada) {
          tileIdx = 37;
        }

        let tileSprite = null;
        if (!hasCustomBg && !isBlocoCGaleria && !isCustomBlocoCRoom) {
          tileSprite = this.add.image(px, py, 'sesc_topdown', tileIdx).setDepth(0);
          this.mapGroup.add(tileSprite);

          // Copas de árvores comuns (13) e Ipês Amarelos (39)
          if (rawTile === -39 || tileIdx === 12) {
            const canopyFrame = rawTile === -39 ? 39 : 13;
            const canopy = this.add.image(px, py - 16, 'sesc_topdown', canopyFrame).setDepth(py + 22);
            this.mapGroup.add(canopy);
          }
        }

        // Água com física e ondas animadas na Piscina (funciona com ou sem arte dedicada!)
        if (mapData.id === 'piscina_sesc' && tileIdx === 24) {
          this.waterTiles.push({ x: px, y: py });
          if ((r + c) % 3 === 0) {
            const wave = this.add.rectangle(px, py, 8, 2, PALETTE.WHITE, 0.28).setDepth(1);
            this.tweens.add({
              targets: wave,
              x: px + 4,
              alpha: 0.06,
              yoyo: true,
              repeat: -1,
              duration: 950 + ((r * 7 + c * 13) % 400),
              ease: 'Sine.easeInOut',
            });
            this.mapGroup.add(wave);
          }
        }

        if (SOLID_TILES.has(tileIdx)) {
          const wallZone = this.add.zone(px, py, TILE_SIZE, TILE_SIZE);
          this.wallBodies.add(wallZone);
          if (wallZone.body) {
            wallZone.body.setSize(TILE_SIZE, TILE_SIZE);
            wallZone.body.updateFromGameObject();
          }
          if (isBridgePos) {
            this.bridgeEntries.push({ zone: wallZone, tileSprite });
          }
        }
      }
    }
    this.wallBodies.refresh();

    // Fenda roxa decorativa no centro do Pátio após início do Cap. 1
    if (mapData.id === 'sesc_patio_central' && flags.prologueCompleted && !flags.chapter1Complete) {
      const aura = this.add.circle(272, 176, 26, PALETTE.NEON_VIOLET, 0.28).setDepth(2);
      aura.setStrokeStyle(1, PALETTE.BRIGHT_PURPLE, 0.85);
      this.mapGroup.add(aura);
    }

    // Partículas sutis de ambiente + Iluminação atmosférica estilo GBA (Minish Cap / Golden Sun)
    if (mapData.isExterior) {
      const sunTint = flags.prologueCompleted ? PALETTE.BRIGHT_PURPLE : PALETTE.BRIGHT_GOLD;
      const atmo = this.add
        .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, sunTint, flags.prologueCompleted ? 0.08 : 0.05)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(9500);
      this.mapGroup.add(atmo);

      // Raios de sol diagonais sutis
      const rayGfx = this.add.graphics().setScrollFactor(0).setDepth(9501);
      rayGfx.fillStyle(flags.prologueCompleted ? PALETTE.NEON_VIOLET : PALETTE.CREAM, 0.05);
      rayGfx.fillTriangle(40, 0, 110, 0, 20, GAME_HEIGHT);
      rayGfx.fillTriangle(210, 0, 290, 0, 160, GAME_HEIGHT);
      this.mapGroup.add(rayGfx);

      const pColor = flags.prologueCompleted ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_GOLD;
      for (let i = 0; i < 12; i += 1) {
        const px = Phaser.Math.Between(24, Math.max(48, worldW - 24));
        const py = Phaser.Math.Between(24, Math.max(48, worldH - 24));
        const leaf = this.add.rectangle(px, py, 2, 2, pColor, 0.6).setDepth(9000);
        this.tweens.add({
          targets: leaf,
          x: px + Phaser.Math.Between(-18, 18),
          y: py + Phaser.Math.Between(14, 34),
          alpha: 0.1,
          yoyo: true,
          repeat: -1,
          duration: Phaser.Math.Between(2200, 3800),
          ease: 'Sine.easeInOut',
        });
        this.mapGroup.add(leaf);
      }
    }

    // Placas informativas
    (mapData.signs || []).forEach((s) => {
      const signSpr = this.add.sprite(s.x, s.y, 'props_objects', 4).setDepth(s.y);
      const txt = UIBuilder.createText(this, s.x, s.y - 16, s.text, {
        color: PALETTE.CREAM,
        originX: 0.5,
        depth: s.y + 5,
        scrollFactor: 1,
      });
      this.mapGroup.add(signSpr);
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    // Proteção anti-stuck: garante que o jogador nunca spawne dentro de parede/telhado (mesmo em saves antigos!)
    const spawnCol = Math.floor(spawnX / TILE_SIZE);
    const spawnRow = Math.floor(spawnY / TILE_SIZE);
    const spawnTile = mapData.grid[spawnRow]?.[spawnCol];
    if (spawnTile === undefined || SOLID_TILES.has(spawnTile)) {
      if (mapData.id === 'sesc_patio_central') {
        spawnX = 240;
        spawnY = 210;
      } else {
        outer: for (let r = 2; r < rows - 2; r += 1) {
          for (let c = 2; c < cols - 2; c += 1) {
            if (!SOLID_TILES.has(mapData.grid[r][c])) {
              spawnX = c * TILE_SIZE + 8;
              spawnY = r * TILE_SIZE + 8;
              break outer;
            }
          }
        }
      }
    }

    // Cria ou reposiciona Marcelo Lima
    if (!this.player) {
      this.player = new PlayerTopDown(this, spawnX, spawnY, this.heroData, {
        hp: this.saveState.hp,
        maxHp: this.saveState.maxHp,
        ink: this.saveState.ink ?? 100,
        maxInk: this.saveState.maxInk ?? 100,
        ultimate: this.saveState.ultimate ?? 0,
        potions: this.saveState.potions ?? 2,
        isotonicos: this.saveState.isotonicos ?? 1,
        salgados: this.saveState.salgados ?? 1,
        cafes: this.saveState.cafes ?? 1,
        equipment: this.saveState.equipment || {},
        combatUnlocked: Boolean(flags.prologueCompleted),
        facing,
      });
      this.playerCollider = this.physics.add.collider(this.player.sprite, this.wallBodies);
    } else {
      this.player.isPerformingAction = false;
      this.player.sprite.setPosition(spawnX, spawnY);
      this.player.sprite.body.setVelocity(0, 0);
      this.player.setDirection(facing);
      this.player.playAction('idle', true);
      this.player.combatUnlocked = Boolean(flags.prologueCompleted);
    }

    this.cameras.main.startFollow(this.player.sprite, true, 0.16, 0.16);
    this.rebuildMapEntitiesOnly();

    this.saveState.areaId = mapData.id;
    this.saveState.facing = facing;
    this.saveState.position = { x: spawnX, y: spawnY };

    if (!isInitialLoad) {
      SaveSystem.persist(this.saveState);
    }

    AudioSystem.playMusic(this, flags.prologueCompleted ? 'corrupted' : 'calm');
    this.refreshHud();
    this.updateBottomPrompt();

    if (!skipEntryEvents) {
      if (!isInitialLoad) {
        Cap1QuestController.checkMapEntryEvents(this, mapData.id);
      } else if (flags.ato1SkirmishDone) {
        Cap1QuestController.checkMapEntryEvents(this, mapData.id);
      }
    }
  }

  clearDynamicEntities() {
    this.npcs.forEach((n) => {
      n.sprite?.destroy?.();
      n.badge?.destroy?.();
      n.nameTxt?.destroy?.();
    });
    this.npcs = [];

    this.interactables.forEach((it) => {
      it.sprite?.destroy?.();
      it.glow?.destroy?.();
    });
    this.interactables = [];
  }

  rebuildMapEntitiesOnly() {
    if (!this.currentMap) return;
    this.clearDynamicEntities();

    const mapData = this.currentMap;
    const flags = this.saveState.flags || {};

    // 1. Interativos base do mapa
    (mapData.interactables || []).forEach((item) => {
      if (item.requiresFlag && !flags[item.requiresFlag]) return;
      if (item.id === 'nota_grimorio' && flags.notaGrimorioColetada) return;
      if (item.id === 'ponte_rascunho' && (flags.ponteDesenhada || !flags.ato1SkirmishDone)) return;
      if ((item.type === 'potion' || item.type === 'salgado' || item.type === 'cafe') && flags.collectedItems?.includes(item.id)) return;

      this.spawnInteractableProp(item);
    });

    // 2. Interativos dinâmicos do Capítulo 1 (Ato II Biblioteca & Ato III Secundárias)
    if (flags.ato1SkirmishDone) {
      if (mapData.id === 'sesc_norte_jardim') {
        if (!flags.paginasArranhadas?.includes('patio_norte')) {
          this.spawnInteractableProp({
            id: 'pagina_patio_norte',
            type: 'scratched_page',
            pageId: 'patio_norte',
            frame: 14,
            x: 116,
            y: 174,
            prompt: '[E] Página Arranhada',
          });
        }
        if (!flags.orbesMemoria?.includes('orbe_2')) {
          this.spawnInteractableProp({
            id: 'orbe_2',
            type: 'memory_orb',
            orbId: 'orbe_2',
            frame: 6,
            x: 354,
            y: 176,
            prompt: '[E] Orbe de Memória',
          });
        }
      }

      if (mapData.id === 'cantina' && !flags.paginasArranhadas?.includes('cantina')) {
        this.spawnInteractableProp({
          id: 'pagina_cantina',
          type: 'scratched_page',
          pageId: 'cantina',
          frame: 14,
          x: 144,
          y: 168,
          prompt: '[E] Página Arranhada',
        });
      }

      if (mapData.id === 'vestiario') {
        if (!flags.paginasArranhadas?.includes('vestiario')) {
          this.spawnInteractableProp({
            id: 'pagina_vestiario',
            type: 'scratched_page',
            pageId: 'vestiario',
            frame: 14,
            x: 204,
            y: 168,
            prompt: '[E] Página Arranhada',
          });
        }
        if (!flags.orbesMemoria?.includes('orbe_1')) {
          this.spawnInteractableProp({
            id: 'orbe_1',
            type: 'memory_orb',
            orbId: 'orbe_1',
            frame: 6,
            x: 84,
            y: 168,
            prompt: '[E] Orbe de Memória',
          });
        }
      }

      if (mapData.id === 'biblioteca') {
        if (flags.alvesResgatado && !flags.andreyResgatado) {
          const bibPages = [
            { id: 'bib_pag_1', x: 68, y: 96 },
            { id: 'bib_pag_2', x: 316, y: 96 },
            { id: 'bib_pag_3', x: 294, y: 210 },
          ];
          bibPages.forEach((bp) => {
            if (!flags.bibliotecaPaginas?.includes(bp.id)) {
              this.spawnInteractableProp({
                id: bp.id,
                type: 'bib_page',
                frame: 14,
                x: bp.x,
                y: bp.y,
                prompt: '[E] Página da Biblioteca',
              });
            }
          });
        }

        if (!flags.orbesMemoria?.includes('orbe_3')) {
          this.spawnInteractableProp({
            id: 'orbe_3',
            type: 'memory_orb',
            orbId: 'orbe_3',
            frame: 6,
            x: 64,
            y: 212,
            prompt: '[E] Orbe de Memória',
          });
        }
      }

      // 6 Fendas de Lore do Sesc (Expandem a duração e a história do Multiverso!)
      const loreRiftsByMap = {
        teatro_sesc: { id: 'lore_teatro', x: 192, y: 120, label: 'Fenda do Teatro' },
        piscina_sesc: { id: 'lore_piscina', x: 208, y: 210, label: 'Fenda da Piscina' },
        horta_sesc: { id: 'lore_horta', x: 192, y: 120, label: 'Fenda da Horta' },
        terraco_sesc: { id: 'lore_terraco', x: 192, y: 120, label: 'Fenda do Terraço' },
        atelie_artes: { id: 'lore_atelie', x: 160, y: 112, label: 'Fenda do Ateliê' },
        bloco_c_galeria: { id: 'lore_bloco_c', x: 420, y: 96, label: 'Fenda do Bloco C' },
      };
      const rift = loreRiftsByMap[mapData.id];
      if (rift && !(flags.loreRiftsClosed || []).includes(rift.id)) {
        this.spawnInteractableProp({
          id: rift.id,
          type: 'lore_rift',
          riftId: rift.id,
          frame: 6,
          x: rift.x,
          y: rift.y,
          prompt: `[E] ${rift.label}`,
        });
      }
    }

    // 3. NPCs da Trama Principal
    if (!flags.prologueCompleted) {
      if (mapData.id === 'sesc_norte_jardim') {
        this.spawnStoryNpc('vitor_norte', 'Marcelo Vitor', 'npc_marcelo_vitor', 106, 84, !flags.talkedVitor);
        this.spawnStoryNpc('alves_jardim', 'Marcelo Alves', 'npc_marcelo_alves', 222, 96, !flags.talkedAlves);
      } else if (mapData.id === 'area_coberta') {
        this.spawnStoryNpc('andrey_coberta', 'Andrey', 'npc_andrey', 206, 98, !flags.talkedAndrey);
      } else if (mapData.id === 'quadra_sesc') {
        this.spawnStoryNpc('quadra_amigos', 'Vitor', 'npc_vitor', 230, 128, !flags.talkedQuadra);
        this.spawnDecorativeNpc('npc_marcos', 248, 156);
        this.spawnDecorativeNpc('npc_felipe', 190, 142);
      }
    } else {
      if (mapData.id === 'corredores_bloco_a' && flags.ato1SkirmishDone) {
        this.spawnStoryNpc('alves_corredor', 'Marcelo Alves', 'npc_marcelo_alves', 324, 116, !flags.alvesResgatado);
      }
      if (mapData.id === 'biblioteca' && flags.alvesResgatado && !flags.andreyResgatado) {
        this.spawnDecorativeNpc('npc_andrey', 192, 126);
      }
      if (mapData.id === 'quadra_sesc' && flags.quadraTimeDone && !flags.chapter1Complete) {
        this.spawnStoryNpc('felipe_parry_quest', 'Felipe', 'npc_felipe', 160, 140, !flags.escudoPerfeitoDone);
      }
      if (mapData.id === 'sesc_patio_central' && flags.quadraTimeDone && !flags.chapter1Complete) {
        this.spawnStoryNpc('final_boss_trigger', 'Batalha Final', 'npc_vitor', 272, 200, true);
      }
    }

    // 4. NPCs Aleatórios do Sesc (Campus vivo!)
    const randomList = RANDOM_NPCS_BY_MAP[mapData.id] || [];
    randomList.forEach((npcCfg) => {
      if (npcCfg.onlyInPrologue && flags.prologueCompleted) return;
      if (npcCfg.onlyInChapter1 && !flags.ato1SkirmishDone) return;
      this.spawnRandomNpc(npcCfg);
    });
  }

  spawnInteractableProp(item) {
    const frame = item.type === 'crystal' ? 5 : (item.frame ?? 0);
    const sprite = this.add.sprite(item.x, item.y, 'props_objects', frame).setDepth(item.y);
    if (item.type === 'crystal') {
      sprite.setTint(PALETTE.CYAN);
    } else if (item.type === 'memory_orb') {
      sprite.setTint(PALETTE.NEON_VIOLET);
    }

    let glow = null;
    if (item.type === 'crystal' || item.type === 'memory_orb' || item.type === 'scratched_page' || item.type === 'bib_page' || item.type === 'bridge') {
      glow = this.add
        .circle(item.x, item.y, 10, item.type === 'memory_orb' ? PALETTE.NEON_VIOLET : PALETTE.CYAN, 0.22)
        .setDepth(item.y - 1);
      this.tweens.add({
        targets: [sprite, glow],
        y: '-=2',
        yoyo: true,
        repeat: -1,
        duration: 850,
      });
    }

    this.interactables.push({ ...item, sprite, glow });
  }

  /**
   * Garante que nenhum NPC spawne em cima de telhados, paredes, mesas, bancos ou estantes.
   */
  findSafeWalkablePos(x, y) {
    const grid = this.currentMap?.grid;
    if (!grid) return { x, y };
    const rows = grid.length;
    const cols = grid[0].length;
    const isWalkable = (c, r) => {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
      const raw = grid[r][c];
      const tid = raw === -39 ? 12 : raw;
      return !SOLID_TILES.has(tid);
    };

    const startCol = Math.max(0, Math.min(cols - 1, Math.floor(x / TILE_SIZE)));
    const startRow = Math.max(0, Math.min(rows - 1, Math.floor(y / TILE_SIZE)));
    if (isWalkable(startCol, startRow)) return { x, y };

    for (let radius = 1; radius <= 12; radius += 1) {
      for (let dr = -radius; dr <= radius; dr += 1) {
        for (let dc = -radius; dc <= radius; dc += 1) {
          if (Math.abs(dr) !== radius && Math.abs(dc) !== radius) continue;
          const nc = startCol + dc;
          const nr = startRow + dr;
          if (isWalkable(nc, nr)) {
            return { x: nc * TILE_SIZE + TILE_SIZE / 2, y: nr * TILE_SIZE + TILE_SIZE / 2 };
          }
        }
      }
    }
    return { x, y };
  }

  spawnStoryNpc(id, name, spriteKey, x, y, showBadge = false) {
    const safe = this.findSafeWalkablePos(x, y);
    x = safe.x;
    y = safe.y;
    const sprite = this.add.sprite(x, y, spriteKey, 0).setOrigin(0.5, 0.85).setDepth(y);
    if (this.anims.exists(`${spriteKey}_down_idle`)) {
      sprite.play(`${spriteKey}_down_idle`);
    }

    let badge = null;
    if (showBadge) {
      badge = this.add.sprite(x, y - 34, 'props_objects', 7).setDepth(y + 10);
      this.tweens.add({
        targets: badge,
        y: badge.y - 3,
        yoyo: true,
        repeat: -1,
        duration: 500,
      });
    }

    this.npcs.push({ id, name, kind: 'story', sprite, badge, lines: null });
  }

  spawnDecorativeNpc(spriteKey, x, y) {
    const safe = this.findSafeWalkablePos(x, y);
    x = safe.x;
    y = safe.y;
    const sprite = this.add.sprite(x, y, spriteKey, 0).setOrigin(0.5, 0.85).setDepth(y);
    if (this.anims.exists(`${spriteKey}_down_idle`)) {
      sprite.play(`${spriteKey}_down_idle`);
    }
    this.npcs.push({ id: `deco_${spriteKey}_${x}`, name: '', kind: 'deco', sprite });
  }

  spawnRandomNpc(cfg) {
    const safe = this.findSafeWalkablePos(cfg.x, cfg.y);
    const startFrame = (cfg.variant || 0) * 4;
    const sprite = this.add.sprite(safe.x, safe.y, 'npc_random', startFrame).setOrigin(0.5, 0.85).setDepth(safe.y);
    const idleAnim = `npc_random_${cfg.variant || 0}_down`;
    if (this.anims.exists(idleAnim)) sprite.play(idleAnim);

    const safePatrol = (cfg.patrol || []).map((pt) => this.findSafeWalkablePos(pt.x, pt.y));

    this.npcs.push({
      id: cfg.id,
      name: cfg.name,
      kind: 'random',
      variant: cfg.variant || 0,
      sprite,
      lines: cfg.lines,
      patrol: safePatrol,
      patrolIdx: 0,
      waitUntil: 0,
    });
  }

  updatePatrollingNpcs(time, delta) {
    const dt = delta / 1000;
    this.npcs.forEach((n) => {
      if (n.kind !== 'random' || !n.patrol || n.patrol.length < 2 || !n.sprite?.active) return;
      n.sprite.setDepth(n.sprite.y);

      if (time < n.waitUntil) return;

      const target = n.patrol[n.patrolIdx];
      const dx = target.x - n.sprite.x;
      const dy = target.y - n.sprite.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 3) {
        n.patrolIdx = (n.patrolIdx + 1) % n.patrol.length;
        n.waitUntil = time + 1100;
        const downAnim = `npc_random_${n.variant}_down`;
        if (this.anims.exists(downAnim)) n.sprite.play(downAnim, true);
        return;
      }

      const speed = 28;
      n.sprite.x += (dx / dist) * speed * dt;
      n.sprite.y += (dy / dist) * speed * dt;

      if (Math.abs(dx) >= Math.abs(dy)) {
        n.sprite.setFlipX(dx < 0);
        const sideAnim = `npc_random_${n.variant}_side`;
        if (this.anims.exists(sideAnim)) n.sprite.play(sideAnim, true);
      } else {
        n.sprite.setFlipX(false);
        const downAnim = `npc_random_${n.variant}_down`;
        if (this.anims.exists(downAnim)) n.sprite.play(downAnim, true);
      }
    });
  }

  // ===========================================================================
  // INTERAÇÕES & GATILHOS
  // ===========================================================================
  findNearestInteractTarget() {
    if (!this.player?.sprite) return null;
    const px = this.player.sprite.x;
    const py = this.player.sprite.y - 6;

    let best = null;
    let bestDist = 34;

    this.npcs.forEach((npc) => {
      if (npc.kind === 'deco' || !npc.sprite?.active) return;
      const d = Phaser.Math.Distance.Between(px, py, npc.sprite.x, npc.sprite.y - 8);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'npc', ref: npc };
      }
    });

    this.interactables.forEach((item) => {
      if (!item.sprite?.active) return;
      const d = Phaser.Math.Distance.Between(px, py, item.x, item.y);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'item', ref: item };
      }
    });

    return best;
  }

  async handleInteract() {
    if (
      this.isInteracting ||
      DialogSystem.isOpen ||
      DialogSystem.isRecentlyClosed(this) ||
      CutsceneSystem.isPlaying ||
      this.inMinigame ||
      this.isTransitioning
    ) {
      return;
    }

    const target = this.findNearestInteractTarget();
    if (!target) return;

    this.isInteracting = true;
    GamepadSystem.consumeAction('confirm');
    this.clearStickyNote();
    this.player.sprite.body.setVelocity(0, 0);
    this.player.playAction('idle');

    try {
      if (target.kind === 'npc') {
        const npc = target.ref;
        if (npc.kind === 'story') {
          await Cap1QuestController.handleStoryNpcInteract(this, npc.id);
        } else if (npc.lines) {
          await DialogSystem.show(this, npc.lines);
        }
        this.refreshHud();
        this.rebuildMapEntitiesOnly();
        return;
      }

      const item = target.ref;
      const flags = this.saveState.flags;

      if (item.type === 'humor') {
        await DialogSystem.show(this, HUMOR_OBJECTS[item.dialogKey] || []);
      } else if (item.type === 'shop') {
        this.openCantinaShop();
      } else if (item.type === 'note') {
        await DialogSystem.show(this, HUMOR_OBJECTS[item.dialogKey] || HUMOR_OBJECTS.nota_grimorio);
        flags.notaGrimorioColetada = true;
        SaveSystem.persist(this.saveState);
        AudioSystem.playPage(this);
        this.rebuildMapEntitiesOnly();
      } else if (item.type === 'potion') {
        this.player.potions += 1;
        this.saveState.potions = this.player.potions;
        flags.collectedItems = [...(flags.collectedItems || []), item.id];
        SaveSystem.persist(this.saveState);
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, '+1 Poção de Cura! (Use no Menu)', PALETTE.LIME, 48);
        this.rebuildMapEntitiesOnly();
      } else if (item.type === 'salgado') {
        this.player.salgados += 1;
        this.saveState.salgados = this.player.salgados;
        flags.collectedItems = [...(flags.collectedItems || []), item.id];
        SaveSystem.persist(this.saveState);
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, '+1 Salgado do Sesc! (Use no Menu)', PALETTE.BRIGHT_GOLD, 48);
        this.rebuildMapEntitiesOnly();
      } else if (item.type === 'cafe') {
        this.player.cafes += 1;
        this.saveState.cafes = this.player.cafes;
        flags.collectedItems = [...(flags.collectedItems || []), item.id];
        SaveSystem.persist(this.saveState);
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, '+1 Café Preto! (Use no Menu)', PALETTE.ORANGE, 48);
        this.rebuildMapEntitiesOnly();
      } else if (item.type === 'crystal') {
        this.player.hp = this.player.maxHp;
        this.player.ink = this.player.maxInk;
        this.saveCurrentProgress();
      } else if (item.type === 'bridge') {
        if (!flags.blocoAWaveDone) {
          AudioSystem.playCancel(this);
          UIBuilder.showToast(this, 'Derrote os monstros do corredor antes!', PALETTE.ORANGE, 48);
        } else {
          this.bridgeEntries.forEach(({ zone, tileSprite }) => {
            tileSprite.setFrame(37);
            this.wallBodies.remove(zone, true, true);
          });
          this.bridgeEntries = [];
          flags.ponteDesenhada = true;
          SaveSystem.persist(this.saveState);
          AudioSystem.playPage(this);
          this.cameras.main.flash(200, 92, 225, 230);
          UIBuilder.showToast(this, 'Ponte de Rascunho criada! Atravesse!', PALETTE.CYAN, 48);
          this.rebuildMapEntitiesOnly();
        }
      } else if (item.type === 'scratched_page') {
        await Cap1QuestController.collectScratchedPage(this, item.pageId, { x: item.x, y: item.y });
      } else if (item.type === 'memory_orb') {
        await Cap1QuestController.runMemoryOrbChallenge(this, item.orbId, { x: item.x, y: item.y });
      } else if (item.type === 'lore_rift') {
        await Cap1QuestController.runLoreRiftEncounter(this, item.riftId, { x: item.x, y: item.y });
      } else if (item.type === 'bib_page') {
        const bibPages = flags.bibliotecaPaginas || [];
        if (!bibPages.includes(item.id)) {
          bibPages.push(item.id);
          flags.bibliotecaPaginas = bibPages;
          AudioSystem.playPage(this);
          if (bibPages.length >= 3) {
            this.player.potions += 1;
            this.saveState.potions = this.player.potions;
            UIBuilder.showToast(this, '3/3 Páginas recuperadas! +1 Poção!', PALETTE.BRIGHT_GOLD, 48);
          } else {
            UIBuilder.showToast(this, `Página da Biblioteca (${bibPages.length}/3)`, PALETTE.CYAN, 48);
          }
          SaveSystem.persist(this.saveState);
          this.rebuildMapEntitiesOnly();
        }
      }
      this.refreshHud();
    } finally {
      this.isInteracting = false;
      this.inputCooldownUntil = (this.time?.now || 0) + 160;
      GamepadSystem.consumeAction('confirm');
    }
  }

  checkEntranceOverlap() {
    if (this.isTransitioning || !this.entrances.length) return;
    if (this.time.now < (this.entranceCooldownUntil || 0)) return;
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    const flags = this.saveState.flags || {};

    for (let i = 0; i < this.entrances.length; i += 1) {
      const ent = this.entrances[i];
      if (px >= ent.x && px <= ent.x + ent.w && py >= ent.y && py <= ent.y + ent.h) {
        if (this.inBattle) {
          if (this.time.now - this.lastBlockToastAt > 2000) {
            this.lastBlockToastAt = this.time.now;
            UIBuilder.showToast(this, 'Vença o combate antes de sair!', PALETTE.BRIGHT_RED, 48);
          }
          return;
        }
        if (ent.requiresChapter1 && !flags.ato1SkirmishDone) {
          if (this.time.now - this.lastBlockToastAt > 2000) {
            this.lastBlockToastAt = this.time.now;
            UIBuilder.showToast(this, 'Bloco A fechado durante o Prólogo!', PALETTE.ORANGE, 48);
          }
          return;
        }
        this.transitionToEntrance(ent);
        return;
      }
    }
  }

  transitionToEntrance(ent) {
    this.isTransitioning = true;
    this.clearStickyNote();
    this.player.sprite.body.setVelocity(0, 0);
    AudioSystem.playDoor(this);

    this.cameras.main.fadeOut(130, 15, 14, 23);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (!this.sys.isActive()) return;
      this.loadMap(ent.targetMap, ent.targetX, ent.targetY, ent.targetFacing || 'down', false, true);
      this.cameras.main.fadeIn(140, 15, 14, 23);
      this.cameras.main.once('camerafadeincomplete', () => {
        this.isTransitioning = false;
        this.entranceCooldownUntil = this.time.now + 450;
        Cap1QuestController.checkMapEntryEvents(this, ent.targetMap);
      });
    });
  }

  // ===========================================================================
  // GERENCIAMENTO DE ENCONTROS, PROJÉTEIS & CHEFE EM 3 FASES
  // ===========================================================================
  startEncounter(cfg) {
    this.enemies.forEach((e) => e.destroy?.());
    this.allies.forEach((a) => a.destroy?.());
    this.projectiles.forEach((p) => p.sprite?.destroy?.());

    this.enemies = cfg.enemies || [];
    this.allies = cfg.allies || [];
    this.projectiles = [];

    this.enemies.forEach((enemy) => {
      if (enemy?.sprite) {
        this.physics.add.collider(enemy.sprite, this.wallBodies);
      }
    });

    this.activeEncounter = {
      id: cfg.id,
      label: cfg.label || 'Combate',
      timerSeconds: cfg.timerSeconds || 0,
      timerLeft: cfg.timerSeconds || 0,
      pendingTransition: false,
      triadRefs: null,
      bossRef: null,
      onEnemyKilled: cfg.onEnemyKilled || null,
      onVictory: cfg.onVictory || null,
    };

    this.inBattle = true;
    this.player.combatUnlocked = true;
    this.refreshHud();
    this.updateBottomPrompt();
  }

  spawnEnemyProjectile(x, y, vx, vy, damage, owner) {
    const sprite = this.add
      .sprite(x, y, 'props_objects', 6)
      .setScale(0.9)
      .setTint(PALETTE.BRIGHT_RED)
      .setDepth(8000);

    const proj = {
      active: true,
      reflected: false,
      x,
      y,
      vx,
      vy,
      damage,
      owner,
      sprite,
      setTint: (color) => sprite.setTint(color),
    };
    this.projectiles.push(proj);
  }

  updateProjectiles(delta) {
    const dt = delta / 1000;
    const worldBounds = this.physics.world.bounds;

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.active) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.sprite.setPosition(p.x, p.y);

      if (p.x < 0 || p.y < 0 || p.x > worldBounds.width || p.y > worldBounds.height) {
        p.active = false;
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
        continue;
      }

      if (!p.reflected && this.player?.sprite?.active) {
        const dist = Phaser.Math.Distance.Between(p.x, p.y, this.player.sprite.x, this.player.sprite.y - 6);
        if (dist <= 15) {
          if (this.player.isShieldActive() && this.player.isParryWindow()) {
            p.reflected = true;
            p.vx *= -1.65;
            p.vy *= -1.65;
            p.setTint(PALETTE.CYAN);
            this.player.triggerParryFeedback(this.enemies);
            this.refreshHud();
          } else {
            this.player.takeDamage(p.damage, true, p.owner, this.enemies);
            p.active = false;
            p.sprite.destroy();
            this.projectiles.splice(i, 1);
            this.refreshHud();
          }
        }
      } else if (p.reflected) {
        for (let j = 0; j < this.enemies.length; j += 1) {
          const enemy = this.enemies[j];
          if (!enemy?.alive || enemy.state === 'hidden_in_triad') continue;
          const dist = Phaser.Math.Distance.Between(p.x, p.y, enemy.sprite.x, enemy.sprite.y - 6);
          if (dist <= 18) {
            enemy.takeDamage(p.damage * 2, p.vx, p.vy, 160, true, true);
            p.active = false;
            p.sprite.destroy();
            this.projectiles.splice(i, 1);
            break;
          }
        }
      }
    }
  }

  onSkirmishThresholdReached(boss) {
    Cap1QuestController.handleSkirmishSplit(this, boss);
  }

  triggerBossPhase2(boss) {
    Cap1QuestController.triggerBossPhase2(this, boss);
  }

  triggerBossPhase3(boss) {
    Cap1QuestController.triggerBossPhase3(this, boss);
  }

  async onEnemyDefeated(enemy) {
    // Recompensa de moedas por vilão derrotado!
    if (enemy && enemy.damage > 0) {
      const reward = enemy.isFinalBoss ? 60 : 12;
      this.saveState.coins = (this.saveState.coins ?? 25) + reward;
      SaveSystem.persist(this.saveState);
      this.player?.showFloatingTag(`+${reward} MOEDAS`, PALETTE.BRIGHT_GOLD);
    }

    const enc = this.activeEncounter;
    if (!enc) return;

    if (enc.onEnemyKilled) {
      enc.pendingTransition = true;
      await enc.onEnemyKilled(enemy);
      if (this.activeEncounter === enc) {
        enc.pendingTransition = false;
      }
    }
    if (
      enc.triadRefs &&
      enc.triadRefs.every((e) => !e.alive)
    ) {
      const boss = enc.bossRef;
      enc.pendingTransition = true;
      enc.triadRefs = null;
      await Cap1QuestController.triggerBossPhase3(this, boss);
    }
  }

  async finishActiveEncounter(isFailure = false) {
    const enc = this.activeEncounter;
    this.activeEncounter = null;
    this.inBattle = false;

    this.enemies.forEach((e) => e.destroy?.());
    this.enemies = [];
    this.allies.forEach((a) => a.destroy?.());
    this.allies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];

    if (isFailure) {
      AudioSystem.playCancel(this);
      AudioSystem.playMusic(this, 'corrupted');
      UIBuilder.showToast(this, 'Tempo esgotado! Tente o Orbe de novo!', PALETTE.ORANGE, 48);
      this.refreshHud();
      this.updateBottomPrompt();
      return;
    }

    this.refreshHud();
    this.updateBottomPrompt();
    if (enc?.onVictory) {
      await enc.onVictory();
    }
    this.refreshHud();
  }

  showGameOverRetryOverlay() {
    if (this.endOverlayObjects.length > 0) return;

    this.inBattle = false;
    this.activeEncounter = null;
    this.alvesDefenseTriggered = false;
    this.enemies.forEach((e) => e.destroy?.());
    this.enemies = [];
    this.allies.forEach((a) => a.destroy?.());
    this.allies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];

    AudioSystem.playCancel(this);
    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.78)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11600)
      .setInteractive();

    const panel = UIBuilder.drawPanel(this, centerX() - 116, 62, 232, 114, {
      borderColor: PALETTE.BRIGHT_RED,
      depth: 11601,
    });

    const t1 = UIBuilder.createText(this, centerX(), 74, 'MARCELO LIMA CAIU!', {
      color: PALETTE.BRIGHT_RED,
      originX: 0.5,
      depth: 11603,
    });
    const t2 = UIBuilder.createText(this, centerX(), 92, 'A tinta escura venceu desta vez...', {
      color: PALETTE.CREAM,
      originX: 0.5,
      depth: 11603,
    });

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'retry', label: 'TENTAR NOVAMENTE', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 76,
        startY: 116,
        spacingY: 22,
        hitWidth: 160,
        depth: 11605,
        onSelect: (opt) => {
          this.endOverlayObjects.forEach((o) => o?.destroy?.());
          this.endOverlayObjects = [];
          if (opt.id === 'retry') {
            this.player.hp = this.player.maxHp;
            this.player.ink = this.player.maxInk;
            this.saveState.hp = this.player.hp;
            this.saveState.ink = this.player.ink;
            this.loadMap(this.currentMap.id, this.saveState.position.x, this.saveState.position.y, this.player.facing, true);
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );

    this.endOverlayObjects = [backdrop, panel, t1, t2, menu];
  }

  showChapterCompleteOverlay() {
    if (this.endOverlayObjects.length > 0) return;

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.74)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11500)
      .setInteractive();

    const panel = UIBuilder.drawPanel(this, centerX() - 134, 46, 268, 148, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: 11501,
    });

    const t1 = UIBuilder.createText(this, centerX(), 56, 'CAPÍTULO 1 CONCLUÍDO!', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11503,
    });
    const t2 = UIBuilder.createText(this, centerX(), 72, 'O Fragmento — Sesc Unido', {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 11503,
    });
    const t3 = UIBuilder.createText(this, centerX(), 88, 'Novas fendas surgem no Bloco B...', {
      color: PALETTE.CREAM,
      originX: 0.5,
      depth: 11503,
    });

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'cap2', label: 'IR PARA CAP. 2 — O GRIMÓRIO', enabled: true },
        { id: 'explore', label: 'CONTINUAR EXPLORANDO', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: 60,
        startY: 110,
        spacingY: 22,
        hitWidth: 204,
        depth: 11505,
        onSelect: (opt) => {
          this.endOverlayObjects.forEach((o) => o?.destroy?.());
          this.endOverlayObjects = [];
          if (opt.id === 'cap2') {
            SaveSystem.startChapter2FromCurrent();
            this.scene.start('Cap2GrimorioScene', { fromChapter1: true });
          } else if (opt.id === 'explore') {
            this.rebuildMapEntitiesOnly();
            this.refreshHud();
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );

    this.endOverlayObjects = [backdrop, panel, t1, t2, t3, menu];
  }

  // ===========================================================================
  // LOOP PRINCIPAL (60 FPS)
  // ===========================================================================
  update(time, delta) {
    if (this.inMinigame) {
      return;
    }

    if (this.isPaused || this.isTransitioning || DialogSystem.isOpen || CutsceneSystem.isPlaying) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      if (GamepadSystem.justPressed('start') && !DialogSystem.isOpen && !CutsceneSystem.isPlaying && this.isPaused) {
        this.closePauseMenu();
      }
      return;
    }

    if (this.endOverlayObjects.length > 0) return;

    if (GamepadSystem.justPressed('start')) {
      this.openPauseMenu();
      return;
    }

    if (
      !this.isInteracting &&
      !DialogSystem.isOpen &&
      !DialogSystem.isRecentlyClosed(this) &&
      time >= this.inputCooldownUntil &&
      !this.inBattle &&
      GamepadSystem.justPressed('confirm')
    ) {
      this.handleInteract();
      return;
    }

    this.elapsedSessionMs += delta;

    // Atualiza jogador e combate
    this.player.update(time, this.keys, this.enemies, this.projectiles, () => this.refreshHud());

    // Física da água na Piscina (resistência, leve submersão e ondinhas dinâmicas!)
    if (this.waterTiles.length > 0 && this.player?.sprite?.body) {
      const px = this.player.sprite.x;
      const py = this.player.sprite.y;
      const inWater = this.waterTiles.some((wt) => Math.abs(px - wt.x) < 10 && Math.abs(py - wt.y) < 10);
      if (inWater) {
        const b = this.player.sprite.body;
        b.setVelocity(b.velocity.x * 0.62, b.velocity.y * 0.62);
        this.player.sprite.setTint(0x88ddff);
        const moving = Math.hypot(b.velocity.x, b.velocity.y) > 8;
        if ((moving || !this.wasInWater) && time >= this.nextRippleAt) {
          this.nextRippleAt = time + (moving ? 220 : 450);
          const ripple = this.add.circle(px, py + 2, 4, PALETTE.CYAN, 0).setDepth(py - 2);
          ripple.setStrokeStyle(1, PALETTE.WHITE, 0.75);
          this.tweens.add({
            targets: ripple,
            scale: 2.8,
            alpha: 0,
            duration: 420,
            onComplete: () => ripple.destroy(),
          });
        }
        this.wasInWater = true;
      } else if (this.wasInWater) {
        this.player.sprite.clearTint();
        this.wasInWater = false;
      }
    }

    if (this.player.hp <= 0) {
      this.showGameOverRetryOverlay();
      return;
    }

    // NPCs aleatórios patrulhando
    this.updatePatrollingNpcs(time, delta);

    // Gatilho automático da barricada do Alves após cruzar Ponte de Rascunho no Bloco A
    const f = this.saveState.flags || {};
    if (
      this.currentMap?.id === 'corredores_bloco_a' &&
      f.ato1SkirmishDone &&
      f.ponteDesenhada &&
      !f.alvesResgatado &&
      !this.alvesDefenseTriggered &&
      !this.inBattle &&
      this.player.sprite.x >= 256
    ) {
      this.alvesDefenseTriggered = true;
      this.player.sprite.body.setVelocity(0, 0);
      Cap1QuestController.startAlvesBarricadeDefense(this);
      return;
    }

    // Encontro ativo: aliados, inimigos, projéteis, temporizador e vitória
    if (this.inBattle) {
      this.allies.forEach((ally) => ally.update(time, delta, this.enemies));
      this.enemies.forEach((enemy) => enemy.update(time, this.player, this.enemies));
      this.updateProjectiles(delta);

      if (this.activeEncounter?.timerSeconds > 0) {
        const prevSec = Math.ceil(this.activeEncounter.timerLeft);
        this.activeEncounter.timerLeft -= delta / 1000;
        const curSec = Math.ceil(this.activeEncounter.timerLeft);
        if (curSec !== prevSec) this.refreshHud();

        if (this.activeEncounter.timerLeft <= 0) {
          const isAlvesDefense = this.activeEncounter.id === 'alves_60s_defense';
          this.finishActiveEncounter(!isAlvesDefense);
          return;
        }
      }

      if (this.inBattle && !DialogSystem.isOpen && !CutsceneSystem.isPlaying && !this.activeEncounter?.pendingTransition) {
        const aliveEnemies = this.enemies.filter((e) => e.alive && e.state !== 'hidden_in_triad');
        if (aliveEnemies.length === 0 && !this.activeEncounter?.triadRefs) {
          this.finishActiveEncounter(false);
          return;
        }
      }
    }

    this.checkEntranceOverlap();
    this.updateBottomPrompt();
  }

  // ===========================================================================
  // SALVAMENTO & MENU DE PAUSA
  // ===========================================================================
  saveCurrentProgress() {
    const extraSec = Math.floor(this.elapsedSessionMs / 1000);
    this.elapsedSessionMs %= 1000;

    this.saveState = SaveSystem.save({
      areaId: this.currentMap.id,
      facing: this.player.facing,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      ink: this.player.ink,
      maxInk: this.player.maxInk,
      ultimate: this.player.ultimate,
      potions: this.player.potions,
      isotonicos: this.player.isotonicos,
      salgados: this.player.salgados,
      cafes: this.player.cafes,
      position: this.player.getPosition(),
      equipment: this.saveState.equipment,
      flags: this.saveState.flags,
      playTimeSeconds: (this.saveState.playTimeSeconds || 0) + extraSec,
    });

    AudioSystem.playSave(this);
    this.refreshHud();
    UIBuilder.showToast(this, 'Progresso salvo em localStorage!', PALETTE.BRIGHT_GOLD, 48);
  }

  openPauseMenu() {
    this.isPaused = true;
    if (this.player) this.player.isPerformingAction = false;
    AudioSystem.playConfirm(this);

    const d = 11500;
    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.72)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d)
      .setInteractive();

    // Painel principal RPG centralizado em 16:9 com Status (HP, Tinta, Imaginação) + Itens + Ações
    const ox = Math.round((GAME_WIDTH - 288) / 2) - 16;
    const panel = UIBuilder.drawPanel(this, 16 + ox, 12, 288, 216, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: d + 1,
    });

    const title = UIBuilder.createText(this, centerX(), 20, 'MENU — MARCELO LIMA', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 3,
    });

    // Barras de Status no Menu (HP, Tinta, Imaginação)
    const statusGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    const hpLbl = UIBuilder.createText(this, 28 + ox, 34, 'HP', { color: PALETTE.BRIGHT_GREEN, depth: d + 3 });
    const hpVal = UIBuilder.createText(this, 146 + ox, 34, '', { color: PALETTE.WHITE, depth: d + 3 });
    const tnLbl = UIBuilder.createText(this, 28 + ox, 46, 'TN', { color: PALETTE.CYAN, depth: d + 3 });
    const tnVal = UIBuilder.createText(this, 146 + ox, 46, '', { color: PALETTE.CYAN, depth: d + 3 });
    const imLbl = UIBuilder.createText(this, 28 + ox, 58, 'IM', { color: PALETTE.BRIGHT_GOLD, depth: d + 3 });
    const imVal = UIBuilder.createText(this, 146 + ox, 58, '', { color: PALETTE.BRIGHT_GOLD, depth: d + 3 });

    const eq = this.saveState?.equipment || {};
    const badges = [];
    if (eq.luckyD20) badges.push('D20');
    if (eq.medalSesc) badges.push('Med');
    if (eq.tercoAlves) badges.push('Ter');
    if (eq.olhoMestre) badges.push('Olho');
    if (eq.lancaPerfurante) badges.push('Lan');
    if (eq.contraAtaqueTinta) badges.push('Par');
    const eqTxt = UIBuilder.createText(
      this,
      292 + ox,
      34,
      badges.length ? `EQ: ${badges.join(' ')}` : 'EQ: Nenhum',
      { color: PALETTE.LIME, originX: 1, depth: d + 3 }
    );
    const coinsTxt = UIBuilder.createText(
      this,
      292 + ox,
      48,
      `MOEDAS: ${this.saveState.coins ?? 25}`,
      { color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 3 }
    );

    const drawStatusBars = () => {
      statusGfx.clear();
      UIBuilder.drawBar(statusGfx, 46 + ox, 35, 94, 6, this.player.hp / Math.max(1, this.player.maxHp), PALETTE.BRIGHT_GREEN);
      UIBuilder.drawBar(statusGfx, 46 + ox, 47, 94, 5, this.player.ink / Math.max(1, this.player.maxInk), PALETTE.CYAN);
      UIBuilder.drawBar(statusGfx, 46 + ox, 59, 94, 5, this.player.ultimate / 100, PALETTE.BRIGHT_GOLD);
      hpVal.setText(`${this.player.hp}/${this.player.maxHp}`);
      tnVal.setText(`${this.player.ink}/${this.player.maxInk}`);
      imVal.setText(`${Math.round(this.player.ultimate)}%`);
    };
    drawStatusBars();

    const buildMenuItems = () => [
      { id: 'use_potion', label: `POÇÃO (+55 HP)`, tag: `x${this.player.potions}`, enabled: this.player.potions > 0 },
      { id: 'use_iso', label: `ISOTÔNICO (+50%HP/TN)`, tag: `x${this.player.isotonicos}`, enabled: this.player.isotonicos > 0 },
      { id: 'use_salgado', label: `SALGADO (+40HP +25TN)`, tag: `x${this.player.salgados}`, enabled: this.player.salgados > 0 },
      { id: 'use_cafe', label: `CAFÉ (+60TN +25%IM)`, tag: `x${this.player.cafes}`, enabled: this.player.cafes > 0 },
      { id: 'map', label: 'VER MAPA DO SESC', enabled: true },
      { id: 'resume', label: 'CONTINUAR', enabled: true },
      { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
      { id: 'controls', label: 'CONTROLES', enabled: true },
      { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
    ];

    const menu = UIBuilder.createMenu(this, buildMenuItems(), {
      startX: 40 + ox,
      startY: 72,
      spacingY: 16,
      hitWidth: 248,
      depth: d + 5,
      onSelect: (opt) => this.handlePauseOption(opt.id),
    });

    this.pauseModalObjects = [backdrop, panel, title, statusGfx, hpLbl, hpVal, tnLbl, tnVal, imLbl, imVal, eqTxt, coinsTxt, menu];
  }

  openCantinaShop() {
    this.isPaused = true;
    AudioSystem.playConfirm(this);

    const d = 11500;
    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.74)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d)
      .setInteractive();

    const panel = UIBuilder.drawPanel(this, centerX() - 138, 34, 276, 172, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: d + 1,
    });

    const coins = this.saveState.coins ?? 25;
    const title = UIBuilder.createText(this, centerX(), 44, 'CANTINA DA TIA SANDRA', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 3,
    });
    const coinLbl = UIBuilder.createText(this, centerX(), 58, `SUAS MOEDAS: ${coins}`, {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: d + 3,
    });

    const items = [
      { id: 'buy_salgado', label: 'SALGADO (+40HP +25TN)', tag: '15$', cost: 15, enabled: coins >= 15 },
      { id: 'buy_cafe', label: 'CAFÉ PRETO (+60TN +IM)', tag: '15$', cost: 15, enabled: coins >= 15 },
      { id: 'buy_potion', label: 'POÇÃO DE CURA (+55HP)', tag: '20$', cost: 20, enabled: coins >= 20 },
      { id: 'buy_iso', label: 'ISOTÔNICO (+50%HP/TN)', tag: '30$', cost: 30, enabled: coins >= 30 },
      { id: 'close', label: 'SAIR DA CANTINA', enabled: true },
    ];

    const menu = UIBuilder.createMenu(this, items, {
      startX: centerX() - 114,
      startY: 78,
      spacingY: 22,
      hitWidth: 234,
      depth: d + 5,
      onSelect: (opt) => {
        if (opt.id === 'close') {
          this.closePauseMenu();
          return;
        }
        const curCoins = this.saveState.coins ?? 25;
        if (curCoins < opt.cost) {
          AudioSystem.playCancel(this);
          UIBuilder.showToast(this, 'Moedas insuficientes!', PALETTE.BRIGHT_RED, 20);
          return;
        }
        this.saveState.coins = curCoins - opt.cost;
        if (opt.id === 'buy_salgado') {
          this.player.salgados += 1;
          this.saveState.salgados = this.player.salgados;
        } else if (opt.id === 'buy_cafe') {
          this.player.cafes += 1;
          this.saveState.cafes = this.player.cafes;
        } else if (opt.id === 'buy_potion') {
          this.player.potions += 1;
          this.saveState.potions = this.player.potions;
        } else if (opt.id === 'buy_iso') {
          this.player.isotonicos += 1;
          this.saveState.isotonicos = this.player.isotonicos;
        }
        SaveSystem.persist(this.saveState);
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, 'Comprado! Use pelo Menu [Esc]!', PALETTE.LIME, 20);
        this.closePauseMenu();
        this.openCantinaShop();
      },
    });

    this.pauseModalObjects = [backdrop, panel, title, coinLbl, menu];
  }

  openCampusMapOverlay() {
    this.isPaused = true;
    AudioSystem.playConfirm(this);

    const d = 11500;
    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0b0e38, 0.96).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setInteractive();
    const panel = UIBuilder.drawPanel(this, 8, 6, GAME_WIDTH - 16, GAME_HEIGHT - 12, {
      borderColor: PALETTE.BRIGHT_GOLD,
      topColor: 0x10144a,
      bottomColor: 0x0b0e38,
      alpha: 0.98,
      depth: d + 1,
    });
    const title = UIBuilder.createText(this, centerX(), 12, 'MAPA DO SESC — VISÃO GERAL', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 5,
    });

    const gfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    const curId = this.currentMap?.id || 'sesc_patio_central';

    // 1. Continente Sesc estilo Overworld SNES (baseado na referência: costa dourada, florestas, núcleo de fenda, canal azul e ilha leste!)
    const drawIsland = (cx, cy, rx, ry) => {
      // Espuma do mar
      gfx.fillStyle(PALETTE.CYAN, 0.35);
      gfx.fillEllipse(cx, cy, rx * 2 + 8, ry * 2 + 8);
      // Costa de areia dourada
      gfx.fillStyle(0xd8bd68, 1);
      gfx.fillEllipse(cx, cy, rx * 2, ry * 2);
    };

    // Massa principal do continente Sesc
    drawIsland(126, 78, 56, 36);   // Noroeste: Pátio Norte, Capela, Horta
    drawIsland(108, 146, 52, 34);  // Sudoeste: Área Coberta, Cantina, Ateliê
    drawIsland(216, 118, 66, 46);  // Centro: Pátio Central & Piscina
    drawIsland(308, 76, 52, 34);   // Nordeste: Bloco A, Biblioteca, Terraço
    drawIsland(320, 148, 54, 34);  // Sudeste: Quadra, Teatro
    drawIsland(388, 56, 22, 18);   // Ilha isolada a nordeste: Bloco C (25 Salas)

    // Florestas verdes (Jardins, Horta, Ateliê)
    gfx.fillStyle(PALETTE.DARK_GREEN, 1);
    gfx.fillEllipse(112, 74, 72, 42);
    gfx.fillEllipse(98, 152, 62, 32);
    gfx.fillEllipse(312, 72, 62, 32);
    gfx.fillStyle(PALETTE.MID_GREEN, 1);
    gfx.fillEllipse(116, 70, 54, 30);
    gfx.fillEllipse(100, 148, 44, 22);
    gfx.fillEllipse(316, 148, 52, 24);

    // Núcleo Central (Pátio Central — vulcânico/fenda no Cap. 1 ou dourado no Prólogo!)
    const isCorrupted = Boolean(this.saveState?.flags?.prologueCompleted);
    gfx.fillStyle(isCorrupted ? 0xc92c1c : PALETTE.GOLD, 0.92);
    gfx.fillEllipse(216, 114, 72, 42);

    // Piscina oval suave ao sul do Pátio (sem retângulo azul sobrepondo texto!)
    gfx.fillStyle(PALETTE.HERO_BLUE, 0.95);
    gfx.fillEllipse(196, 152, 34, 14);
    gfx.fillStyle(PALETTE.CYAN, 0.75);
    gfx.fillEllipse(196, 152, 24, 8);

    // Montanhas / Prédios (triângulos marrom/dourado estilo SNES)
    const drawPeak = (px, py) => {
      gfx.fillStyle(0x6e4318, 1);
      gfx.fillTriangle(px - 8, py + 5, px, py - 7, px + 8, py + 5);
      gfx.fillStyle(0xb57b2a, 1);
      gfx.fillTriangle(px - 3, py + 5, px, py - 7, px + 6, py + 5);
    };
    [
      [176, 84], [190, 88], [244, 86], [260, 80], [282, 92],
      [256, 134], [274, 140], [160, 108], [306, 62], [388, 52],
    ].forEach(([px, py]) => drawPeak(px, py));

    // Ponte ligando continente à Ilha do Bloco C
    gfx.lineStyle(2, 0xd8bd68, 1);
    gfx.lineBetween(352, 72, 372, 62);

    // 2. Pins de localização limpos (sem sobreposição!)
    const pins = [
      { id: 'capela_patio', label: 'Capela', x: 112, y: 52 },
      { id: 'sesc_norte_jardim', label: 'Jardim', x: 96, y: 80 },
      { id: 'horta_sesc', label: 'Horta', x: 148, y: 74 },
      { id: 'cantina', label: 'Cantina', x: 76, y: 132 },
      { id: 'area_coberta', label: 'Coberta', x: 126, y: 134 },
      { id: 'atelie_artes', label: 'Ateliê', x: 96, y: 162 },
      { id: 'sesc_patio_central', label: 'PATIO', x: 216, y: 112 },
      { id: 'piscina_sesc', label: 'Piscina', x: 186, y: 156 },
      { id: 'corredores_bloco_a', label: 'Bloco A', x: 266, y: 102 },
      { id: 'biblioteca', label: 'Biblio', x: 308, y: 78 },
      { id: 'terraco_sesc', label: 'Terraço', x: 316, y: 52 },
      { id: 'quadra_sesc', label: 'Quadra', x: 326, y: 136 },
      { id: 'teatro_sesc', label: 'Teatro', x: 322, y: 164 },
      { id: 'bloco_c_galeria', label: 'Bloco C', x: 386, y: 76 },
    ];

    const objs = [backdrop, panel, title, gfx];
    pins.forEach((p) => {
      const isHere = p.id === curId
        || (p.id === 'corredores_bloco_a' && (curId === 'sala_aula_1' || curId === 'sala_aula_2'))
        || (p.id === 'quadra_sesc' && curId === 'vestiario')
        || (p.id === 'bloco_c_galeria' && !pins.some((x) => x.id === curId) && curId !== 'sala_aula_1' && curId !== 'sala_aula_2' && curId !== 'vestiario');

      // Ponto no mapa
      const dot = this.add.circle(p.x, p.y - 6, isHere ? 4 : 2.5, isHere ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE, 1)
        .setScrollFactor(0)
        .setDepth(d + 5);
      if (isHere) {
        dot.setStrokeStyle(1, PALETTE.BRIGHT_RED, 1);
        this.tweens.add({ targets: dot, scale: 1.5, yoyo: true, repeat: -1, duration: 360 });
      }
      const lbl = UIBuilder.createText(this, p.x, p.y, p.label, {
        color: isHere ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE,
        originX: 0.5,
        depth: d + 5,
      });
      objs.push(dot, lbl);
    });

    const locTxt = UIBuilder.createText(this, centerX(), 192, `VOCÊ ESTÁ EM: ${this.currentMap?.title || 'Sesc'}`, {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: d + 5,
    });
    const closeMenu = UIBuilder.createMenu(this, [{ id: 'back', label: 'FECHAR MAPA [ESC]', enabled: true }], {
      startX: centerX() - 56,
      startY: 208,
      spacingY: 16,
      hitWidth: 130,
      depth: d + 6,
      onSelect: () => {
        this.closePauseMenu();
        this.openPauseMenu();
      },
    });
    objs.push(locTxt, closeMenu);
    this.pauseModalObjects = objs;
  }

  closePauseMenu() {
    this.pauseModalObjects.forEach((o) => o?.destroy?.());
    this.pauseModalObjects = [];
    this.isPaused = false;
  }

  handlePauseOption(optionId) {
    if (optionId === 'use_potion') {
      if (this.player.usePotion()) {
        this.saveState.potions = this.player.potions;
        this.saveState.hp = this.player.hp;
        SaveSystem.persist(this.saveState);
        this.closePauseMenu();
        this.openPauseMenu();
      }
      return;
    }
    if (optionId === 'use_iso') {
      if (this.player.useIsotonico()) {
        this.saveState.isotonicos = this.player.isotonicos;
        this.saveState.hp = this.player.hp;
        this.saveState.ink = this.player.ink;
        SaveSystem.persist(this.saveState);
        this.closePauseMenu();
        this.openPauseMenu();
      }
      return;
    }
    if (optionId === 'use_salgado') {
      if (this.player.useSalgado()) {
        this.saveState.salgados = this.player.salgados;
        this.saveState.hp = this.player.hp;
        this.saveState.ink = this.player.ink;
        SaveSystem.persist(this.saveState);
        this.closePauseMenu();
        this.openPauseMenu();
      }
      return;
    }
    if (optionId === 'use_cafe') {
      if (this.player.useCafe()) {
        this.saveState.cafes = this.player.cafes;
        this.saveState.ink = this.player.ink;
        this.saveState.ultimate = this.player.ultimate;
        SaveSystem.persist(this.saveState);
        this.closePauseMenu();
        this.openPauseMenu();
      }
      return;
    }

    switch (optionId) {
      case 'map':
        this.closePauseMenu();
        this.openCampusMapOverlay();
        break;
      case 'resume':
        this.closePauseMenu();
        break;
      case 'save':
        this.saveCurrentProgress();
        this.closePauseMenu();
        break;
      case 'controls':
        this.saveCurrentProgress();
        this.closePauseMenu();
        this.scene.start('ControlsScene', { returnTo: 'SescExploreScene' });
        break;
      case 'title':
        this.closePauseMenu();
        this.scene.start('TitleScene');
        break;
      default:
        break;
    }
  }
}
