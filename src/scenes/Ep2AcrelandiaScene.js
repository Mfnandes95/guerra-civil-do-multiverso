/**
 * Ep2AcrelandiaScene: Cena completa do EPISÓDIO 2 — ACRELÂNDIA: A CIDADE PARADA NO TEMPO.
 * Contém:
 * - Prólogo: Sesc em Ruínas + Entrada Principal do Colégio Sesc (Portaria & Fenda Dimensional)
 * - Capítulo 1: Praça Central, Igreja Velha (Abrigo), Poço dos Desejos, Mercado Municipal,
 *   Bairro Norte + Casa de Marcelo Lima, Hospital Regional + Estação (Arconte de Ferro), Avenida Sul.
 * - Capítulo 2: Prefeitura (Saguão, Porão/Resgate de Boleto, Galeria Oeste, Sala do Prefeito + Cofre).
 * - Capítulo 3: Batalha pela Cidade (Escudo, Transmissores 60s, Duelo General Vex 3 Etapas),
 *   Destruição do Universo Sesc e Cena Pós-Créditos (O Trono de Santina).
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP2_MAPS, TILE_SIZE_EP2, EP2_SOLID_TILES } from '../data/maps/ep2Maps.js';
import {
  EP2_PROLOGO_CENA1,
  EP2_PROLOGO_ENTRADA_SESC,
  EP2_PROLOGO_CENA2,
  EP2_CAP1_PRACA_INTRO,
  EP2_CAP1_DONA_MARTA,
  EP2_IGREJA_ABRIGO,
  EP2_POCO_INTRO,
  EP2_POCO_INSCRICAO,
  EP2_MERCADO_INTRO,
  EP2_MERCADO_FIM,
  EP2_CASA_LIMA_PORTAO,
  EP2_CASA_LIMA_DIARIO,
  EP2_ESTACAO_INTRO,
  EP2_ESTACAO_ARCONTE_FIM,
  EP2_AVENIDA_SUL_PROFESSORA,
  EP2_CAP2_SAGUAO,
  EP2_CAP2_PORAO_BOLETO,
  EP2_CAP2_BOLETO_LIVRE,
  EP2_CAP2_GALERIA_SIMBOLO,
  EP2_CAP2_SALA_PREFEITO_INTRO,
  EP2_CAP2_PREFEITO_LIVRE,
  EP2_CAP2_COFRE_PREFEITO,
  EP2_CAP3_VEX_INTRO,
  EP2_CAP3_ESCUDO_ATIVO,
  EP2_CAP3_VEX_DUELO_INTRO,
  EP2_CAP3_VEX_DERROTA,
  EP2_FINAL_DESTRUICAO_SESC,
  EP2_POS_CREDITOS_SANTINA,
} from '../data/scriptEp2.js';
import { PlayerEp2 } from '../entities/PlayerEp2.js';
import {
  BotBatedorEnemy,
  BotAtiradorEnemy,
  BotBlindadoEnemy,
  RastejadorEstaticaEnemy,
  ArconteFerroBoss,
  PrefeitoCorrompidoBoss,
  TransmissorFugaTarget,
  GeneralVexBoss,
} from '../entities/Ep2Enemies.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AcrelandiaRenderer } from '../systems/AcrelandiaRenderer.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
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
    this.ep2 = this.saveState.ep2;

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
    this.pauseObjects = [];
    this.endOverlayObjects = [];

    this.setupKeys();
    this.createHud();

    const startMap = EP2_MAPS[this.saveState.areaId] ? this.saveState.areaId : 'ep2_sesc_patio';
    const spawnX = this.saveState.position?.x || 184;
    const spawnY = this.saveState.position?.y || 140;

    this.player = new PlayerEp2(this, spawnX, spawnY, {
      hp: this.saveState.hp || 160,
      maxHp: 160,
      potions: this.saveState.potions ?? 4,
      boletoUnlocked: Boolean(this.ep2.boletoFreed),
      felipeArmor: Boolean(this.ep2.mercadoDone),
      marcosOverload: Boolean(this.ep2.estacaoArconteDone),
      amuletoVisao: Boolean(this.ep2.galeriaDone),
      combatUnlocked: Boolean(this.ep2.portalAberto),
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
      w: K.W, a: K.A, s: K.S, d: K.D,
      z: K.Z, x: K.X, c: K.C, r: K.R, space: K.SPACE,
      e: K.E, enter: K.ENTER, q: K.Q, h: K.H,
      n1: K.ONE, n2: K.TWO, n3: K.THREE, n4: K.FOUR, n5: K.FIVE, n6: K.SIX, n7: K.SEVEN,
      esc: K.ESC, p: K.P,
    });
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard.on('keydown-P', () => this.togglePause());
  }

  createHud() {
    const d = 9500;
    this.hudBg = this.add.rectangle(0, 0, GAME_WIDTH, 26, PALETTE.DARK_NAVY, 0.88).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudHero = UIBuilder.createText(this, 6, 3, 'Marcos [1-6/Q]', { color: PALETTE.BRIGHT_GREEN, depth: d + 1 }).setScrollFactor(0);
    this.hudHpGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 1);
    this.hudStats = UIBuilder.createText(this, 6, 14, 'HP 160/160  POT[H]:4', { color: PALETTE.WHITE, depth: d + 1 }).setScrollFactor(0);
    this.hudQuest = UIBuilder.createText(this, GAME_WIDTH - 6, 3, 'CIVIS 0/25 • CRIS 0/3 • DOC 0/4', {
      color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 1,
    }).setScrollFactor(0);
    this.hudArea = UIBuilder.createText(this, GAME_WIDTH - 6, 14, '', {
      color: PALETTE.CYAN, originX: 1, depth: d + 1,
    }).setScrollFactor(0);

    this.promptBg = this.add.rectangle(centerX(), GAME_HEIGHT - 12, GAME_WIDTH - 16, 16, PALETTE.DARK_NAVY, 0.88)
      .setScrollFactor(0).setDepth(d).setVisible(false);
    this.promptText = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 16, '', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 1,
    }).setScrollFactor(0).setVisible(false);
  }

  refreshHud() {
    if (!this.player) return;
    const h = this.player.getActiveHero();
    const maxRoster = this.player.getUnlockedCount();
    this.hudHero.setText(`${h.name} [1-${maxRoster}/Q]`).setTint(h.color);
    this.hudStats.setText(`HP ${this.player.hp}/${this.player.maxHp}  ULT ${Math.floor(this.player.ultimate)}%  POT[H]:${this.player.potions}`);
    const civCount = this.ep2.civisResgatados.length;
    const crisCount = this.ep2.cristais.length;
    const docCount = this.ep2.documentos.length;
    this.hudQuest.setText(`CIVIS ${civCount}/25 • CRIS ${crisCount}/3 • DOC ${docCount}/4`);

    this.hudHpGfx.clear();
    UIBuilder.drawBar(this.hudHpGfx, 118, 5, 58, 5, this.player.hp / this.player.maxHp, PALETTE.LIME);
  }

  clearMap() {
    this.mapGroup.clear(true, true);
    this.wallBodies.clear(true, true);
    this.enemies.forEach((e) => { e.hpBarGfx?.destroy?.(); e.sprite?.destroy?.(); });
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.interactables = [];
    this.entrances = [];
    this.inBattle = false;
    this.battleTag = null;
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

    // Camada visual pixel-art detalhada da cidade de Acrelândia
    const cityObjs = AcrelandiaRenderer.decorateMap(this, mapId, worldW, worldH);
    cityObjs.forEach((o) => this.mapGroup.add(o));

    (def.signs || []).forEach((s) => {
      const txt = UIBuilder.createText(this, s.x, s.y, s.text, {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 5000, scrollFactor: 1,
      });
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    this.entrances = def.entrances || [];

    (def.interactables || []).forEach((item) => {
      if (item.type === 'civil' && this.ep2.civisResgatados.includes(item.id)) return;
      if (item.type === 'cap3_trigger' && (!this.ep2.cofreDone || this.ep2.ep2Complete)) return;

      let spr;
      if (item.type === 'civil') {
        spr = this.add.sprite(item.x, item.y, 'npc_random', 0).setOrigin(0.5, 0.85).setTint(0x66ccff).setDepth(item.y);
        const aura = this.add.circle(item.x, item.y - 8, 12, PALETTE.CYAN, 0.25).setDepth(item.y + 1);
        this.mapGroup.add(aura);
        item._aura = aura;
      } else {
        spr = this.add.sprite(item.x, item.y, 'props_objects', item.frame ?? 6).setOrigin(0.5, 0.5).setDepth(item.y);
      }
      this.mapGroup.add(spr);
      this.interactables.push({ ...item, sprite: spr });
    });

    this.player.sprite.setPosition(spawnX, spawnY);
    this.player.setDirection(facing);
    this.hudArea.setText(def.title);
    this.refreshHud();

    this.triggerMapEntryEvents(mapId);
  }

  async playScript(lines) {
    this.inCutscene = true;
    await DialogSystem.show(this, lines);
    this.inCutscene = false;
  }

  async triggerMapEntryEvents(mapId) {
    if (mapId === 'ep2_sesc_patio' && !this.ep2.prologoCena1Seen) {
      this.ep2.prologoCena1Seen = true;
      await this.playScript(EP2_PROLOGO_CENA1);
    } else if (mapId === 'ep2_sesc_entrada' && !this.ep2.entradaSescSeen) {
      this.ep2.entradaSescSeen = true;
      await this.playScript(EP2_PROLOGO_ENTRADA_SESC);
    } else if (mapId === 'ep2_praca_central' && !this.ep2.pracaIntroSeen) {
      this.ep2.pracaIntroSeen = true;
      this.player.combatUnlocked = true;
      await this.playScript(EP2_CAP1_PRACA_INTRO);
      this.spawnWave('praca_bots', [
        new BotBatedorEnemy(this, 100, 96),
        new BotBatedorEnemy(this, 268, 96),
        new BotAtiradorEnemy(this, 184, 52),
      ]);
    } else if (mapId === 'ep2_poco_caverna' && !this.ep2.pocoIntroSeen) {
      this.ep2.pocoIntroSeen = true;
      await this.playScript(EP2_POCO_INTRO);
      this.spawnWave('poco_wave', [
        new RastejadorEstaticaEnemy(this, 100, 96),
        new RastejadorEstaticaEnemy(this, 276, 96),
        new RastejadorEstaticaEnemy(this, 192, 60),
      ]);
    } else if (mapId === 'ep2_mercado' && !this.ep2.mercadoIntroSeen) {
      this.ep2.mercadoIntroSeen = true;
      await this.playScript(EP2_MERCADO_INTRO);
      this.spawnWave('mercado_wave', [
        new BotAtiradorEnemy(this, 110, 64),
        new BotAtiradorEnemy(this, 230, 130),
        new BotBatedorEnemy(this, 160, 100),
      ]);
    } else if (mapId === 'ep2_bairro_norte' && !this.ep2.casaLimaPortaoSeen) {
      this.ep2.casaLimaPortaoSeen = true;
      await this.playScript(EP2_CASA_LIMA_PORTAO);
    } else if (mapId === 'ep2_estacao' && !this.ep2.estacaoArconteDone) {
      await this.playScript(EP2_ESTACAO_INTRO);
      this.spawnWave('estacao_arconte', [
        new ArconteFerroBoss(this, 260, 84),
        new BotBatedorEnemy(this, 210, 52),
      ]);
    } else if (mapId === 'ep2_prefeitura_saguao' && !this.ep2.prefeituraSaguaoSeen) {
      this.ep2.prefeituraSaguaoSeen = true;
      await this.playScript(EP2_CAP2_SAGUAO);
      this.spawnWave('prefeitura_bots', [
        new BotBlindadoEnemy(this, 140, 80),
        new BotBlindadoEnemy(this, 236, 80),
      ]);
    } else if (mapId === 'ep2_prefeitura_sala' && !this.ep2.prefeitoDefeated) {
      await this.playScript(EP2_CAP2_SALA_PREFEITO_INTRO);
      this.spawnWave('prefeito_boss', [
        new PrefeitoCorrompidoBoss(this, 184, 68),
      ]);
    } else if (mapId === 'ep2_praca_guerra' && !this.ep2.cap3Started) {
      this.ep2.cap3Started = true;
      await this.playScript(EP2_CAP3_VEX_INTRO);
      this.spawnWave('cap3_onda1', [
        new BotBatedorEnemy(this, 88, 72),
        new BotAtiradorEnemy(this, 288, 72),
        new BotBlindadoEnemy(this, 184, 152),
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
    const m1 = new RastejadorEstaticaEnemy(this, 84, 104);
    const m2 = new RastejadorEstaticaEnemy(this, 292, 104);
    this.physics.add.collider(m1.sprite, this.wallBodies);
    this.physics.add.collider(m2.sprite, this.wallBodies);
    this.enemies.push(m1, m2);
    this.inBattle = true;
  }

  async onWaveCleared(tag) {
    this.inBattle = false;
    this.battleTag = null;
    if (tag === 'praca_bots') {
      this.ep2.pracaBotsDone = true;
      UIBuilder.showToast(this, 'Setor limpo! Use [E] nos Civis Congelados!', PALETTE.CYAN, 48);
    } else if (tag === 'estacao_arconte') {
      this.ep2.estacaoArconteDone = true;
      this.player.marcosOverload = true;
      await this.playScript(EP2_ESTACAO_ARCONTE_FIM);
    } else if (tag === 'prefeitura_bots') {
      this.ep2.prefeituraBotsDone = true;
      UIBuilder.showToast(this, 'Desça ao Porão (Direita) para achar o prisioneiro!', PALETTE.BRIGHT_GOLD, 48);
    } else if (tag === 'prefeito_boss') {
      this.ep2.prefeitoDefeated = true;
      await this.playScript(EP2_CAP2_PREFEITO_LIVRE);
    } else if (tag === 'cap3_onda1') {
      UIBuilder.showToast(this, 'Vá ao Coreto [E] para ativar o Escudo de Acrelândia!', PALETTE.BRIGHT_GOLD, 48);
    } else if (tag === 'cap3_transmissores') {
      this.timerEndAt = 0;
      this.ep2.transmissoresDone = true;
      await this.playScript(EP2_CAP3_VEX_DUELO_INTRO);
      this.spawnWave('cap3_vex_boss', [
        new GeneralVexBoss(this, 184, 66),
      ]);
    } else if (tag === 'cap3_vex_boss') {
      this.ep2.vexDefeated = true;
      this.ep2.ep2Complete = true;
      await this.playScript(EP2_CAP3_VEX_DERROTA);
      await this.playScript(EP2_FINAL_DESTRUICAO_SESC);
      await this.playScript(EP2_POS_CREDITOS_SANTINA);
      SaveSystem.persist(this.saveState);
      this.showEpisodeCompleteOverlay();
    }
    this.refreshHud();
  }

  findNearestInteract() {
    let best = null;
    let bestDist = 30;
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
    if (this.inBattle && item.type !== 'civil' && item.type !== 'ativar_escudo') {
      UIBuilder.showToast(this, 'Derrote os inimigos primeiro!', PALETTE.BRIGHT_RED, 48);
      return;
    }

    switch (item.type) {
      case 'lore':
        await this.playScript([{ speaker: 'Inspeção', text: item.text }]);
        break;

      case 'prologo_portal':
        if (!this.ep2.portalAberto) {
          this.ep2.portalAberto = true;
          this.player.combatUnlocked = true;
          await this.playScript(EP2_PROLOGO_CENA2);
        }
        AudioSystem.playDoor(this);
        this.loadMap('ep2_praca_central', 184, 152, 'up');
        break;

      case 'civil':
        if (!this.ep2.civisResgatados.includes(item.id)) {
          this.ep2.civisResgatados.push(item.id);
          AudioSystem.playConfirm(this);
          item.sprite.destroy();
          item._aura?.destroy?.();
          UIBuilder.showToast(this, `Civil libertado! (${this.ep2.civisResgatados.length}/25)`, PALETTE.CYAN, 48);
          if (item.isMarta && !this.ep2.donaMartaFreed) {
            this.ep2.donaMartaFreed = true;
            await this.playScript(EP2_CAP1_DONA_MARTA);
          }
          this.refreshHud();
        }
        break;

      case 'heal_shelter':
        this.player.hp = this.player.maxHp;
        AudioSystem.playPotion(this);
        await this.playScript(EP2_IGREJA_ABRIGO);
        this.refreshHud();
        break;

      case 'poco_entrada':
        AudioSystem.playDoor(this);
        this.loadMap('ep2_poco_caverna', 184, 48, 'down');
        break;

      case 'cristal_1':
        if (!this.ep2.pocoDone) {
          this.ep2.pocoDone = true;
          if (!this.ep2.cristais.includes('c1')) this.ep2.cristais.push('c1');
          this.player.potions += 1;
          await this.playScript(EP2_POCO_INSCRICAO);
          this.refreshHud();
        }
        break;

      case 'mercado_reward':
        if (!this.ep2.mercadoDone) {
          this.ep2.mercadoDone = true;
          this.player.potions += 3;
          this.player.felipeArmor = true;
          await this.playScript(EP2_MERCADO_FIM);
          this.refreshHud();
        }
        break;

      case 'lima_diario':
        if (!this.ep2.casaLimaDone) {
          this.ep2.casaLimaDone = true;
          if (!this.ep2.documentos.includes('d1')) this.ep2.documentos.push('d1');
          await this.playScript(EP2_CASA_LIMA_DIARIO);
          this.refreshHud();
        }
        break;

      case 'hospital_potions':
        if (!this.ep2.estacaoArconteDone) {
          UIBuilder.showToast(this, 'Destrua o gerador na Estação Ferroviária (Leste) primeiro!', PALETTE.BRIGHT_RED, 48);
        } else if (!this.ep2.hospitalPotionsTaken) {
          this.ep2.hospitalPotionsTaken = true;
          this.player.potions += 3;
          AudioSystem.playPotion(this);
          UIBuilder.showToast(this, '+3 Poções de Cura na Farmácia!', PALETTE.LIME, 48);
          this.refreshHud();
        }
        break;

      case 'professora_quest':
        if (!this.ep2.avenidaProfessoraDone) {
          this.ep2.avenidaProfessoraDone = true;
          if (!this.ep2.cristais.includes('c3')) this.ep2.cristais.push('c3');
          if (!this.ep2.documentos.includes('d4')) this.ep2.documentos.push('d4');
          await this.playScript(EP2_AVENIDA_SUL_PROFESSORA);
          this.refreshHud();
        }
        break;

      case 'boleto_rescue':
        if (!this.ep2.boletoFreed) {
          await this.playScript(EP2_CAP2_PORAO_BOLETO);
          this.ep2.boletoFreed = true;
          this.player.boletoUnlocked = true;
          await this.playScript(EP2_CAP2_BOLETO_LIVRE);
          this.refreshHud();
        }
        break;

      case 'galeria_cristal2':
        if (!this.ep2.galeriaDone) {
          this.ep2.galeriaDone = true;
          if (!this.ep2.cristais.includes('c2')) this.ep2.cristais.push('c2');
          this.player.amuletoVisao = true;
          await this.playScript(EP2_CAP2_GALERIA_SIMBOLO);
          this.refreshHud();
        }
        break;

      case 'cofre_prefeito':
        if (!this.ep2.cofreDone) {
          this.ep2.cofreDone = true;
          if (!this.ep2.documentos.includes('d2')) this.ep2.documentos.push('d2');
          if (!this.ep2.documentos.includes('d3')) this.ep2.documentos.push('d3');
          await this.playScript(EP2_CAP2_COFRE_PREFEITO);
          this.refreshHud();
        }
        break;

      case 'cap3_trigger':
        AudioSystem.playDoor(this);
        this.loadMap('ep2_praca_guerra', 184, 152, 'up');
        break;

      case 'ativar_escudo':
        if (!this.ep2.escudoAtivado && !this.inBattle) {
          this.ep2.escudoAtivado = true;
          this.cameras.main.flash(300, 80, 180, 255);
          await this.playScript(EP2_CAP3_ESCUDO_ATIVO);
          this.timerEndAt = this.time.now + 60000;
          this.spawnWave('cap3_transmissores', [
            new TransmissorFugaTarget(this, 60, 52),
            new TransmissorFugaTarget(this, 316, 52),
            new TransmissorFugaTarget(this, 60, 160),
            new TransmissorFugaTarget(this, 316, 160),
          ]);
        }
        break;

      default:
        break;
    }
  }

  showEpisodeCompleteOverlay() {
    if ((this.ep2.cristais?.length || 0) >= 3 || (this.ep2.civisResgatados?.length || 0) >= 10) {
      SaveSystem.unlockGoodEndingAndVigia?.();
    }
    const d = 9800;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.86).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 134, 42, 268, 154, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 1 });
    panel.setScrollFactor?.(0);
    const t1 = UIBuilder.createText(this, centerX(), 56, 'FIM DO EPISÓDIO 2', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 74, 'ACRELÂNDIA SALVA — SESC DESTRUÍDO', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 94, `Civis Resgatados: ${this.ep2.civisResgatados.length}/25`, { color: PALETTE.WHITE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 108, `Cristais: ${this.ep2.cristais.length}/3  •  Docs: ${this.ep2.documentos.length}/4`, { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 128, 'NO EPISÓDIO 3: A QUEDA DE SANTINA', { color: PALETTE.BRIGHT_RED, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [{ id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true }],
      { startX: centerX() - 62, startY: 156, spacingY: 18, hitWidth: 124, depth: d + 3, onSelect: () => this.scene.start('TitleScene') }
    );
    this.endOverlayObjects = [bg, panel, t1, t2, t3, t4, t5, menu];
  }

  togglePause() {
    if (this.inCutscene || DialogSystem.isOpen || this.endOverlayObjects.length > 0) return;
    if (this.isPaused) {
      this.pauseObjects.forEach((o) => o?.destroy?.());
      this.pauseObjects = [];
      this.isPaused = false;
      return;
    }
    this.isPaused = true;
    const d = 9700;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.72).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 108, 46, 216, 146, { borderColor: PALETTE.CYAN, depth: d + 1 });
    panel.setScrollFactor?.(0);
    const title = UIBuilder.createText(this, centerX(), 56, 'EPISÓDIO 2 — PAUSA', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'resume', label: 'CONTINUAR', enabled: true },
        { id: 'potion', label: 'USAR POÇÃO (+70 HP)', tag: `x${this.player.potions}`, enabled: this.player.potions > 0 },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 88, startY: 82, spacingY: 22, hitWidth: 176, depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'potion') {
            this.player.usePotion();
            this.togglePause();
          } else if (opt.id === 'save') {
            this.saveState.hp = this.player.hp;
            this.saveState.potions = this.player.potions;
            this.saveState.position = { x: Math.round(this.player.sprite.x), y: Math.round(this.player.sprite.y) };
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
    this.pauseObjects = [bg, panel, title, menu];
  }

  update(time, delta) {
    if (this.isPaused || this.inCutscene || DialogSystem.isOpen || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    if (this.player.hp <= 0) {
      this.player.hp = this.player.maxHp;
      UIBuilder.showToast(this, 'O grupo se reagrupa e continua lutando!', PALETTE.BRIGHT_GOLD, 48);
      this.refreshHud();
    }

    const activeEnemies = this.enemies.filter((e) => e.alive);
    this.player.update(time, this.keys, activeEnemies, this.projectiles);
    activeEnemies.forEach((e) => e.update(time, this.player));

    if (this.inBattle && activeEnemies.length === 0 && this.battleTag) {
      this.onWaveCleared(this.battleTag);
    }

    // Atualizar projéteis de plasma
    const dtSec = delta / 1000;
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.sprite?.active || time - p.bornAt > 2600) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }
      p.sprite.x += p.vx * dtSec;
      p.sprite.y += p.vy * dtSec;

      if (!p.reflected && Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.sprite.x, this.player.sprite.y - 6) <= 14) {
        this.player.takeDamage(p.damage);
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      } else if (p.reflected) {
        const hit = activeEnemies.find((e) => Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.sprite.x, e.sprite.y - 6) <= 22);
        if (hit) {
          hit.takeDamage(p.damage * 2, 0, 0, 100, true, 'heavy_break');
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

    // Interação [E / Enter]
    const near = this.findNearestInteract();
    if (near) {
      this.promptBg.setVisible(true);
      this.promptText.setText(near.prompt).setVisible(true);
    } else if (this.timerEndAt > time) {
      const secs = Math.ceil((this.timerEndAt - time) / 1000);
      this.promptBg.setVisible(true);
      this.promptText.setText(`DESTRUA OS TRANSMISSORES: ${secs}s!`).setVisible(true);
    } else {
      this.promptBg.setVisible(false);
      this.promptText.setVisible(false);
    }

    const interact = Phaser.Input.Keyboard.JustDown(this.keys.e) || Phaser.Input.Keyboard.JustDown(this.keys.enter) || GamepadSystem.justPressed('confirm');
    if (interact && near && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      this.isInteracting = true;
      this.handleInteract(near).finally(() => { this.isInteracting = false; });
    }
  }
}
