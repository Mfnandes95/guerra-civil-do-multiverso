/**
 * Ep2AcrelandiaScene: Cena completa do EPISÓDIO 2 — ACRELÂNDIA: CINZAS E ESTÁTICA.
 *
 * Arquitetura modularizada:
 * - PartyManager: 8 heróis jogáveis ([1] Lima .. [8] Boleto), sinergia [T] e ultimate [R]
 * - AcrelandiaWorldState: Zonas, Civis em FROZEN_STASIS (0/25), Cristais (0/3), Docs (0/4), Poções (máx. 10)
 * - BossAI_GeneralVex & MiniBoss_Prefeito: Máquinas de estado de chefes
 * - DialogueAndWatcherSystem: Diálogos 16-bit + Narrador persistente ("O Vigia")
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP2_MAPS, TILE_SIZE_EP2, EP2_SOLID_TILES } from '../data/maps/ep2Maps.js';
import {
  EP2_PROLOGO_FUGA,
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
import { DialogSystem } from '../systems/DialogSystem.js';
import { DialogueAndWatcherSystem } from '../systems/DialogueAndWatcherSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { PartyManager } from '../systems/PartyManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';

export class Ep2AcrelandiaScene extends Phaser.Scene {
  constructor() {
    super('Ep2AcrelandiaScene');
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);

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
      savedActiveHp: this.saveState.hp,
    });

    this.watcher = new DialogueAndWatcherSystem(this, this.worldState);

    this.inBattle = false;
    this.isPaused = false;
    this.isInteracting = false;
    this.inCutscene = false;
    this.battleTag = null;
    this.timerEndAt = 0;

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
      esc: K.ESC, p: K.P,
    });
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard.on('keydown-P', () => this.togglePause());
  }

  createHud() {
    const d = 9500;
    this.hudBg = this.add.rectangle(0, 0, GAME_WIDTH, 26, PALETTE.DARK_NAVY, 0.90)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudHero = UIBuilder.createText(this, 6, 3, '[1] M. Lima [1-7]', {
      color: PALETTE.CYAN, depth: d + 1,
    }).setScrollFactor(0);
    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 1);
    this.hudStats = UIBuilder.createText(this, 6, 14, 'HP 145/145  EN 0%  POT[H]:3', {
      color: PALETTE.WHITE, depth: d + 1,
    }).setScrollFactor(0);
    this.hudQuest = UIBuilder.createText(this, GAME_WIDTH - 6, 3, 'CIVIS 0/25 • CRIS 0/3 • DOC 0/4', {
      color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 1,
    }).setScrollFactor(0);
    this.hudArea = UIBuilder.createText(this, GAME_WIDTH - 6, 14, '', {
      color: PALETTE.CYAN, originX: 1, depth: d + 1,
    }).setScrollFactor(0);

    this.promptBg = this.add.rectangle(centerX(), GAME_HEIGHT - 12, GAME_WIDTH - 14, 16, PALETTE.DARK_NAVY, 0.90)
      .setScrollFactor(0).setDepth(d).setVisible(false);
    this.promptText = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 16, '', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 1,
    }).setScrollFactor(0).setVisible(false);
  }

  refreshHud() {
    if (!this.player) return;
    const h = this.player.getActiveHero();
    const maxRoster = this.party.getUnlockedCount();
    this.hudHero.setText(`[${h.slot}] ${h.shortName} [1-${maxRoster}]`).setTint(h.color);
    this.hudStats.setText(
      `HP ${h.hp}/${h.maxHp}  EN ${Math.floor(this.party.teamEnergy)}%  POT[H]:${this.party.potions}`
    );
    this.hudQuest.setText(
      `CIVIS ${this.worldState.getCivilsCount()}/25 • CRIS ${this.worldState.getCrystalsCount()}/3 • DOC ${this.worldState.getDocumentsCount()}/4`
    );

    this.hudBarsGfx.clear();
    UIBuilder.drawBar(this.hudBarsGfx, 126, 4, 52, 4, h.hp / Math.max(1, h.maxHp), PALETTE.LIME);
    UIBuilder.drawBar(
      this.hudBarsGfx,
      126,
      10,
      52,
      3,
      this.party.teamEnergy / 100,
      this.party.teamEnergy >= 100 ? PALETTE.BRIGHT_GOLD : this.party.teamEnergy >= 50 ? PALETTE.CYAN : PALETTE.BRIGHT_PURPLE
    );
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
    this.cameras.main.setBounds(0, 0, worldW, worldH);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const tile = def.grid[r][c];
        const x = c * TILE_SIZE_EP2;
        const y = r * TILE_SIZE_EP2;
        const spr = this.add.sprite(x, y, 'sesc_topdown', tile).setOrigin(0, 0).setDepth(0);
        if (def.tint) spr.setTint(def.tint);
        this.mapGroup.add(spr);

        if (EP2_SOLID_TILES.has(tile)) {
          const wall = this.wallBodies.create(x + 8, y + 8, null);
          wall.setSize(TILE_SIZE_EP2, TILE_SIZE_EP2).setVisible(false).refreshBody();
        }
      }
    }

    const cityObjs = AcrelandiaRenderer.decorateMap(this, mapId, worldW, worldH);
    cityObjs.forEach((o) => this.mapGroup.add(o));

    // Atmosfera específica de cada zona
    if (mapId === 'ep2_sesc_patio') {
      this.spawnAtmosphereAsh(0xc070ff, 26);
    } else if (mapId === 'ep2_praca_guerra') {
      this.spawnAtmosphereAsh(0xff4455, 28);
      // 3 Fendas abertas no céu vermelho-sangue
      [96, 184, 272].forEach((rx) => {
        const rift = this.add.ellipse(rx, 24, 32, 12, PALETTE.BRIGHT_RED, 0.72).setDepth(5200);
        rift.setStrokeStyle(2, PALETTE.BRIGHT_PURPLE, 1);
        this.tweens.add({ targets: rift, scaleX: 1.25, alpha: 0.95, duration: 600, yoyo: true, repeat: -1 });
        this.mapGroup.add(rift);
      });
    } else if (mapId === 'ep2_praca_central') {
      this.spawnAtmosphereAsh(0xa8c4e0, 12);
    }

    (def.signs || []).forEach((s) => {
      const txt = UIBuilder.createText(this, s.x, s.y, s.text, {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 5000, scrollFactor: 1,
      });
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    this.entrances = def.entrances || [];

    (def.interactables || []).forEach((item) => {
      if (item.type === 'civil' && this.worldState.getCivilState(item.id) === 'FREED') return;
      if (item.type === 'cap3_trigger' && (!this.ep2.cofreDone || this.ep2.ep2Complete)) return;

      let spr;
      if (item.type === 'civil') {
        spr = this.add.sprite(item.x, item.y, 'npc_random', 0).setOrigin(0.5, 0.85).setTint(0x66ccff).setDepth(item.y);
        const aura = this.add.circle(item.x, item.y - 8, 12, PALETTE.CYAN, 0.28).setDepth(item.y + 1);
        this.mapGroup.add(aura);
        item._aura = aura;
      } else if (item.type === 'boleto_rescue' && !this.ep2.boletoFreed) {
        spr = this.add.sprite(item.x, item.y, 'hero_boleto', 0).setScale(0.85).setOrigin(0.5, 0.85).setDepth(item.y);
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
    this.hudArea.setText(def.title);
    this.refreshHud();

    this.triggerMapEntryEvents(mapId);
  }

  async playScript(lines) {
    this.inCutscene = true;
    await this.watcher.playDialogue(lines);
    this.inCutscene = false;
  }

  async runPrologueCollapseCutscene() {
    this.inCutscene = true;
    // Tremor constante durante o colapso do Sesc
    const shakeEv = this.time.addEvent({
      delay: 320,
      loop: true,
      callback: () => this.cameras.main.shake(220, 0.0055),
    });

    await this.watcher.triggerWatcher('ep2_prologo_abertura');
    await this.watcher.playDialogue(EP2_PROLOGO_FUGA);

    // Efeito visual: Andrey (azul) + Mv (roxo) estabilizando a fenda azul-escura
    const rift = this.add.ellipse(184, 52, 16, 42, 0x1e40af, 0.92).setDepth(8500);
    rift.setStrokeStyle(3, PALETTE.CYAN, 1);
    const beams = this.add.graphics().setDepth(8490);
    beams.lineStyle(3, PALETTE.SKY_HORIZON, 0.95);
    beams.lineBetween(130, 118, 184, 52);
    beams.lineStyle(3, PALETTE.BRIGHT_PURPLE, 0.95);
    beams.lineBetween(238, 118, 184, 52);
    AudioSystem.playUltimate(this);

    this.tweens.add({ targets: rift, scaleX: 2.2, scaleY: 1.5, duration: 750 });
    await new Promise((r) => this.time.delayedCall(900, r));
    shakeEv.remove();
    beams.destroy();
    rift.destroy();

    this.cameras.main.flash(420, 100, 180, 255);
    this.ep2.prologoConcluido = true;
    this.player.combatUnlocked = true;
    this.inCutscene = false;

    this.loadMap('ep2_praca_central', 184, 152, 'up');
  }

  async triggerMapEntryEvents(mapId) {
    if (mapId === 'ep2_sesc_patio' && !this.ep2.prologoConcluido) {
      await this.runPrologueCollapseCutscene();
    } else if (mapId === 'ep2_praca_central' && !this.ep2.pracaIntroSeen) {
      this.ep2.pracaIntroSeen = true;
      this.player.combatUnlocked = true;
      await this.playScript(EP2_CAP1_PRACA_INTRO);
      await this.watcher.triggerWatcher('ep2_bots_estase');
      // Combate tutorial contra 6 Bots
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
      this.spawnWave('poco_wave', [
        new Rastejador_Estatica(this, 100, 96),
        new Rastejador_Estatica(this, 276, 96),
        new Rastejador_Estatica(this, 192, 60),
      ]);
    } else if (mapId === 'ep2_mercado' && !this.ep2.mercadoIntroSeen) {
      this.ep2.mercadoIntroSeen = true;
      await this.playScript(EP2_MERCADO_INTRO);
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
      this.spawnWave('hospital_wave', [
        new Bot_Medeiros_Batedor(this, 116, 62),
        new Bot_Medeiros_Atirador(this, 256, 62),
        new Bot_Medeiros_Blindado(this, 184, 118),
      ]);
    } else if (mapId === 'ep2_prefeitura_saguao' && !this.ep2.prefeituraSaguaoSeen) {
      this.ep2.prefeituraSaguaoSeen = true;
      await this.playScript(EP2_CAP2_SAGUAO);
      this.spawnWave('prefeitura_bots', [
        new Bot_Medeiros_Blindado(this, 132, 78),
        new Bot_Medeiros_Blindado(this, 244, 78),
        new Bot_Medeiros_Atirador(this, 184, 44),
      ]);
    } else if (mapId === 'ep2_prefeitura_sala' && !this.ep2.prefeitoDefeated) {
      await this.playScript(EP2_CAP2_SALA_PREFEITO_INTRO);
      await this.watcher.triggerWatcher('ep2_prefeito_dica');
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

  /**
   * Permite que habilidades especiais [V] de Andrey (hack) e Marya (carga elétrica)
   * interajam diretamente com o puzzle cooperativo da cela de Boleto.
   */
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
      await this.playScript(EP2_CAP2_BOLETO_LIVRE);
      await this.watcher.triggerWatcher('ep2_boleto_unlock');
      const cellNpc = this.interactables.find((i) => i.type === 'boleto_rescue');
      if (cellNpc?.sprite?.active) cellNpc.sprite.destroy();
      this.refreshHud();
    }
  }

  async onWaveCleared(tag) {
    this.inBattle = false;
    this.battleTag = null;
    this.worldState.markSectorCleared(tag, 1);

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
      this.cameras.main.flash(480, 255, 45, 65);
      await this.playScript(EP2_CAP3_VEX_COLAPSO);
      await this.playScript(EP2_POS_CREDITOS_SANTINA);
      await this.watcher.triggerWatcher('ep2_encerramento');
      this.syncSaveState();
      SaveSystem.persist(this.saveState);
      this.showEpisodeCompleteOverlay();
    }
    this.refreshHud();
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
    // Mecânica de Estase: Civis e objetos de setor SÓ podem ser libertados após eliminar os inimigos do setor!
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
            this.player.switchHero(0); // Alterna para [1] Marcelo Lima
          }
          this.ep2.limaRopeDrawn = true;
          await this.playScript(EP2_POCO_CORDA);
        }
        AudioSystem.playDoor(this);
        this.loadMap('ep2_poco_caverna', 184, 48, 'down');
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

      case 'cofre_prefeito':
        if (!this.ep2.cofreDone) {
          await this.openPrefeitoSafePrompt();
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
        AudioSystem.playDoor(this);
        this.loadMap('ep2_praca_guerra', 184, 152, 'up');
        break;

      case 'ativar_escudo':
        if (!this.ep2.escudoAtivado && !this.inBattle) {
          this.ep2.escudoAtivado = true;
          this.cameras.main.flash(320, 80, 180, 255);
          // Cúpula visual protetora ao redor do Coreto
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
    this.party.addEnergy(50); // Incentiva uso imediato da sinergia [T] Elasticidade Caótica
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
    const choice = await DialogSystem.choose(
      this,
      {
        speaker: 'Cofre do Prefeito',
        text: 'Digite a combinação do cofre (Dica na Galeria Oeste: fundação de Acrelândia):',
        color: PALETTE.BRIGHT_GOLD,
        portraitSheet: 'portraits_ep1',
        portrait: 10,
      },
      [
        { id: 'wrong1', label: '07-13-9' },
        { id: 'correct', label: '13-7-1' },
        { id: 'wrong2', label: '19-9-1' },
      ]
    );
    this.inCutscene = false;

    if (choice === 'correct') {
      this.ep2.cofreDone = true;
      this.worldState.collectDocument('d2');
      this.worldState.collectDocument('d3');
      AudioSystem.playConfirm(this);
      await this.playScript(EP2_CAP2_COFRE_PREFEITO);
      this.refreshHud();
    } else {
      AudioSystem.playCancel(this);
      UIBuilder.showToast(this, 'Código incorreto! Confira os quadros na Galeria Oeste (13-7-1).', PALETTE.BRIGHT_RED, 48);
    }
  }

  syncSaveState() {
    const active = this.player.getActiveHero();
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
    const d = 9800;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.88).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 140, 38, 280, 162, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 1 });
    panel.setScrollFactor?.(0);
    const t1 = UIBuilder.createText(this, centerX(), 52, 'FIM DO EPISÓDIO 2', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 68, 'ACRELÂNDIA: CINZAS E ESTÁTICA', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 88, `Civis Resgatados: ${this.worldState.getCivilsCount()}/25`, { color: PALETTE.WHITE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 102, `Cristais: ${this.worldState.getCrystalsCount()}/3  •  Docs: ${this.worldState.getDocumentsCount()}/4`, { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 118, 'O SESC VIROU CINZAS. OS 8 HERÓIS PARTEM PARA SANTINA.', { color: PALETTE.ORANGE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t6 = UIBuilder.createText(this, centerX(), 134, 'NO EPISÓDIO 3: A QUEDA DE SANTINA', { color: PALETTE.BRIGHT_RED, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [{ id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true }],
      { startX: centerX() - 62, startY: 162, spacingY: 18, hitWidth: 124, depth: d + 3, onSelect: () => this.scene.start('TitleScene') }
    );
    this.endOverlayObjects = [bg, panel, t1, t2, t3, t4, t5, t6, menu];
  }

  togglePause() {
    if (this.inCutscene || this.watcher.isBusy() || this.endOverlayObjects.length > 0) return;
    if (this.isPaused) {
      this.pauseObjects.forEach((o) => o?.destroy?.());
      this.pauseObjects = [];
      this.isPaused = false;
      return;
    }
    this.isPaused = true;
    const d = 9700;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.74).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 120, 34, 240, 170, { borderColor: PALETTE.CYAN, depth: d + 1 });
    panel.setScrollFactor?.(0);
    const title = UIBuilder.createText(this, centerX(), 44, 'EPISÓDIO 2 — PAUSA', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const objTxt = UIBuilder.createText(this, centerX(), 58, this.worldState.getObjectiveSummary(), {
      color: 0xdbeeff, originX: 0.5, depth: d + 2,
    }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'resume', label: 'CONTINUAR', enabled: true },
        { id: 'potion', label: 'POÇÃO DE CURA (+50% HP)', tag: `x${this.party.potions}`, enabled: this.party.potions > 0 },
        { id: 'journal', label: 'DIÁRIO DO ARQUITETO', tag: `${this.worldState.getDocumentsCount()}/4`, enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 102, startY: 78, spacingY: 22, hitWidth: 204, depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'potion') {
            this.player.usePotion();
            this.togglePause();
          } else if (opt.id === 'journal') {
            this.showDocumentsJournal();
          } else if (opt.id === 'save') {
            this.syncSaveState();
            SaveSystem.persist(this.saveState);
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Episódio 2 salvo!', PALETTE.LIME, 48);
            this.togglePause();
          } else if (opt.id === 'title') {
            this.scene.start('TitleScene');
          } else {
            this.togglePause();
          }
        },
      }
    );
    this.pauseObjects = [bg, panel, title, objTxt, menu];
  }

  update(time, delta) {
    const dtSec = delta / 1000;

    // Atualiza partículas de cinzas mesmo durante cutscenes
    this.ashParticles.forEach((p) => {
      p.x += p._vx * dtSec;
      p.y += p._vy * dtSec;
      if (p.y > GAME_HEIGHT) { p.y = 24; p.x = Phaser.Math.Between(0, GAME_WIDTH); }
      if (p.x < 0) p.x = GAME_WIDTH;
    });

    if (this.isPaused || this.inCutscene || this.watcher.isBusy() || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    // Reagrupamento se todos os heróis caírem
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

    // Cronômetro de 60s da Fase 2 (Transmissores)
    if (this.battleTag === 'cap3_transmissores' && this.timerEndAt > 0 && time >= this.timerEndAt) {
      UIBuilder.showToast(this, 'Tempo esgotado! Reiniciando ataque aos 4 Transmissores (60s)!', PALETTE.BRIGHT_RED, 52);
      this.enemies.forEach((e) => { e.hpBarGfx?.destroy?.(); e.sprite?.destroy?.(); });
      this.enemies = [];
      this.startTransmittersPhase();
    }

    // Atualizar projéteis (inimigos + aliados + refletidos)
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

    // Transições de mapa
    if (!this.inBattle) {
      const hitDoor = this.entrances.find((d) =>
        this.player.sprite.x >= d.x && this.player.sprite.x <= d.x + d.w &&
        this.player.sprite.y >= d.y && this.player.sprite.y <= d.y + d.h
      );
      if (hitDoor) {
        AudioSystem.playDoor(this);
        this.loadMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
        return;
      }
    }

    // Prompt de interação [E / Enter] ou cronômetro dos Transmissores
    const near = this.findNearestInteract();
    if (near) {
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
    if (interact && near && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      this.isInteracting = true;
      this.handleInteract(near).finally(() => { this.isInteracting = false; });
    }
  }
}
