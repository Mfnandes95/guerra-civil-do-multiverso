/**
 * TitleScene: Tela de título 16-bit SNES de "Guerra Civil do Multiverso" (Cena 1).
 * Sesc ao entardecer com nuvens alaranjadas/roxas em parallax, postes piscando e
 * menu completo: Novo Jogo, Continuar, Controles, Opções, Sair.
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { getCharacterById } from '../data/characters.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    AudioSystem.playMusic(this, 'title');

    // 1. Céu ao entardecer com nuvens alaranjadas e roxas em parallax
    this.skyLayer = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg_sky')
      .setOrigin(0, 0)
      .setTint(0xf59b7e)
      .setDepth(0);

    // 2. Prédio principal do Sesc e árvores ao entardecer
    this.midLayer = this.add
      .tileSprite(0, 96, GAME_WIDTH, 120, 'bg_sesc_mid')
      .setOrigin(0, 0)
      .setTint(0xd8c2e8)
      .setDepth(1);

    // 3. Chão do pátio Sesc
    for (let x = 0; x <= GAME_WIDTH + 16; x += 16) {
      this.add.sprite(x, 208, 'sesc_tiles', 0).setOrigin(0, 0).setDepth(2);
      this.add.sprite(x, 224, 'sesc_tiles', 2).setOrigin(0, 0).setDepth(2);
    }

    // Postes de luz simétricos em 16:9
    [64, GAME_WIDTH - 64].forEach((lx, idx) => {
      const pole = this.add.graphics().setDepth(3);
      pole.fillStyle(PALETTE.DARK_SLATE, 1);
      pole.fillRect(lx - 1, 178, 2, 30);
      pole.fillStyle(PALETTE.BRIGHT_GOLD, 1);
      pole.fillRect(lx - 3, 174, 6, 4);

      const glow = this.add
        .circle(lx, 176, 10, PALETTE.BRIGHT_GOLD, 0.25)
        .setDepth(3.5);
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.1, to: 0.55 },
        scale: { from: 0.85, to: 1.2 },
        duration: 550 + idx * 140,
        yoyo: true,
        repeat: -1,
      });
    });

    // Heróis no pátio em 16:9 (Lima à esquerda, Alves à direita)
    this.previewHero = this.add
      .sprite(36, 210, 'marcelo_lima', 0)
      .setOrigin(0.5, 1)
      .setDepth(4);
    this.previewHero.play('marcelo_lima_idle');

    const rightHero = this.add
      .sprite(GAME_WIDTH - 36, 210, 'npc_marcelo_alves', 0)
      .setOrigin(0.5, 1)
      .setDepth(4);
    if (this.anims.exists('npc_marcelo_alves_down_idle')) {
      rightHero.play('npc_marcelo_alves_down_idle');
    }

    // Logo metálica e pixelada centralizada em 16:9
    const bannerW = 300;
    const bannerX = Math.round(centerX() - bannerW / 2);
    const banner = this.add.graphics().setDepth(5);
    banner.fillStyle(PALETTE.DARK_PURPLE, 0.84);
    banner.fillRect(bannerX, 6, bannerW, 56);
    banner.lineStyle(1, PALETTE.BRIGHT_GOLD, 0.95);
    banner.strokeRect(bannerX, 6, bannerW, 56);

    UIBuilder.createText(this, centerX(), 12, 'GUERRA CIVIL', {
      size: 16,
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 8,
    });
    UIBuilder.createText(this, centerX(), 29, 'DO MULTIVERSO', {
      size: 16,
      color: PALETTE.WHITE,
      originX: 0.5,
      depth: 8,
    });

    const existingSave = SaveSystem.load();
    const hasSave = Boolean(existingSave);

    const ribbonW = 216;
    const ribbonX = Math.round(centerX() - ribbonW / 2);
    const ribbon = this.add.graphics().setDepth(7);
    ribbon.fillStyle(PALETTE.MID_PURPLE, 0.96);
    ribbon.fillRect(ribbonX, 48, ribbonW, 13);
    ribbon.lineStyle(1, PALETTE.CYAN, 1);
    ribbon.strokeRect(ribbonX, 48, ribbonW, 13);
    UIBuilder.createText(
      this,
      centerX(),
      51,
      existingSave?.activeChapter === 4
        ? 'EPISÓDIO 2 — ACRELÂNDIA'
        : existingSave?.activeChapter === 3
        ? 'CAPÍTULO 3 — A FÉ DO SEMINARISTA'
        : existingSave?.activeChapter === 2
        ? 'CAPÍTULO 2 — O GRIMÓRIO'
        : 'EPISÓDIOS 1 & 2 — SESC / ACRELÂNDIA',
      {
        color: PALETTE.CYAN,
        originX: 0.5,
        depth: 9,
      }
    );

    // Menu principal centralizado em 16:9 (com Dificuldade e Modo Livre)
    const menuPanelW = 226;
    const menuPanelX = Math.round(centerX() - menuPanelW / 2);
    const hasFreeRoam = Boolean(existingSave?.freeRoamChapters?.length || existingSave?.flags?.chapter1Complete || existingSave?.cap2?.c2_chapter2Complete || existingSave?.cap3?.c3_complete);

    UIBuilder.drawPanel(this, menuPanelX, 68, menuPanelW, 112, {
      borderColor: PALETTE.WHITE,
      depth: 10,
    });

    this.mainMenu = UIBuilder.createMenu(
      this,
      [
        { id: 'new_game', label: 'NOVO JOGO (EP. 1)', enabled: true },
        { id: 'episode_2', label: 'EPISÓDIO 2: ACRELÂNDIA', tag: 'NOVO', enabled: true },
        { id: 'continue', label: 'CONTINUAR', tag: hasSave ? 'SALVO' : 'VAZIO', enabled: hasSave },
        { id: 'free_roam', label: 'MODO LIVRE', tag: hasFreeRoam ? 'ABERTO' : 'BLOQ.', enabled: hasFreeRoam },
        { id: 'difficulty', label: 'DIFICULDADE', tag: SaveSystem.getDifficultyLabel(), enabled: true },
        { id: 'controls', label: 'CONTROLES', enabled: true },
        { id: 'options', label: 'ÁUDIO', tag: AudioSystem.isMuted() ? 'MUDO' : 'SOM ON', enabled: true },
        { id: 'exit', label: 'SAIR', enabled: true },
      ],
      {
        startX: menuPanelX + 24,
        startY: 72,
        spacingY: 13,
        hitWidth: menuPanelW - 34,
        depth: 12,
        initialIndex: hasSave ? 1 : 0,
        onSelect: (item, _idx, allowed) => this.handleMenuSelect(item, allowed),
      }
    );

    if (existingSave) {
      const hero = getCharacterById(existingSave.selectedCharacterId);
      const saveTime = SaveSystem.formatTimestamp(existingSave.updatedAt);
      const cardW = 300;
      const cardX = Math.round(centerX() - cardW / 2);
      UIBuilder.drawPanel(this, cardX, 184, cardW, 28, {
        borderColor: PALETTE.CYAN,
        depth: 10,
      });
      this.add.sprite(cardX + 13, 198, 'ui_icons', 2).setDepth(12);
      UIBuilder.createText(this, cardX + 25, 189, `${hero.name} • ${existingSave.chapterName}`, {
        color: PALETTE.BRIGHT_GOLD,
        depth: 12,
      });
      UIBuilder.createText(
        this,
        cardX + 25,
        200,
        `Salvo: ${saveTime} • Tempo ${SaveSystem.formatPlayTime(existingSave.playTimeSeconds)}`,
        { color: PALETTE.LIGHT_SILVER, depth: 12 }
      );
    } else {
      UIBuilder.createText(this, centerX(), 182, 'PRÓLOGO & CAPÍTULO 1 — SESC', {
        color: PALETTE.CREAM,
        originX: 0.5,
        depth: 12,
      });
    }

    this.footerHint = UIBuilder.createText(
      this,
      centerX(),
      228,
      GamepadSystem.isConnected()
        ? `${GamepadSystem.getPadLabel()}: A Aceitar • B Voltar • M Som`
        : 'Enter/Z: Confirmar  •  M: Som',
      { color: PALETTE.WHITE, originX: 0.5, depth: 12 }
    );

    this.exitOverlayObjects = [];
    this.isExitModalOpen = false;
    this.isPoweredOff = false;

    GamepadSystem.onConnectionChange = (connected, label) => {
      if (!this.sys?.isActive()) return;
      if (connected) {
        this.footerHint.setText(`${label}: A Aceitar • B Voltar • M Som`).setTint(PALETTE.LIME);
        UIBuilder.showToast(this, `Controle ${label} conectado!`, PALETTE.LIME, 198);
      } else {
        this.footerHint.setText('Enter/Z: Confirmar  •  M: Som').setTint(PALETTE.WHITE);
      }
    };
    this.events.once('shutdown', () => {
      GamepadSystem.onConnectionChange = null;
    });
  }

  update(_time, delta) {
    const dt = delta / 16.6667;
    this.skyLayer.tilePositionX += 0.14 * dt;
    this.midLayer.tilePositionX += 0.35 * dt;

    if (this.isExitModalOpen && GamepadSystem.justPressed('cancel')) {
      AudioSystem.playCancel(this);
      this.closeExitModal();
    } else if (this.isPoweredOff && GamepadSystem.justPressed('confirm')) {
      this.scene.restart();
    }
  }

  handleMenuSelect(item, allowed) {
    if (this.isExitModalOpen) return;

    if (!allowed) {
      UIBuilder.showToast(this, 'Nenhum progresso salvo ainda!', PALETTE.BRIGHT_RED, 198);
      return;
    }

    switch (item.id) {
      case 'new_game':
        this.scene.start('CharacterSelectScene', { mode: 'new' });
        break;
      case 'episode_2':
        SaveSystem.startEpisode2FromCurrent();
        this.scene.start('Ep2AcrelandiaScene');
        break;
      case 'continue': {
        const loaded = SaveSystem.load();
        if (!loaded) {
          UIBuilder.showToast(this, 'Save não encontrado!', PALETTE.BRIGHT_RED, 198);
          this.mainMenu.setItemEnabled('continue', false, 'VAZIO');
          return;
        }
        SaveSystem.setActiveState(loaded);
        if (loaded.activeChapter === 4) {
          this.scene.start('Ep2AcrelandiaScene', { fromContinue: true });
        } else if (loaded.activeChapter === 3 || loaded.selectedCharacterId === 'marcelo_alves') {
          this.scene.start('Cap3FeScene', { fromContinue: true });
        } else if (loaded.activeChapter === 2 || loaded.selectedCharacterId === 'marcelo_vitor') {
          this.scene.start('Cap2GrimorioScene', { fromContinue: true });
        } else {
          this.scene.start('SescExploreScene', { fromContinue: true });
        }
        break;
      }
      case 'free_roam': {
        this.openFreeRoamModal();
        break;
      }
      case 'difficulty': {
        SaveSystem.cycleDifficulty();
        const label = SaveSystem.getDifficultyLabel();
        this.mainMenu.setItemEnabled('difficulty', true, label);
        UIBuilder.showToast(this, `Dificuldade: ${label}!`, PALETTE.BRIGHT_GOLD, 198);
        break;
      }
      case 'controls':
        this.scene.start('ControlsScene', { returnTo: 'TitleScene' });
        break;
      case 'options': {
        const muted = AudioSystem.toggleMute(this);
        this.mainMenu.setItemEnabled('options', true, muted ? 'MUDO' : 'SOM ON');
        UIBuilder.showToast(this, muted ? 'Áudio desativado (Mudo)' : 'Áudio ativado!', PALETTE.CYAN, 198);
        break;
      }
      case 'exit':
        this.openExitModal();
        break;
      default:
        break;
    }
  }

  openExitModal() {
    this.isExitModalOpen = true;
    this.mainMenu.setActive(false);

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.72)
      .setOrigin(0, 0)
      .setDepth(50)
      .setInteractive();

    const panel = UIBuilder.drawPanel(this, centerX() - 118, 74, 236, 94, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: 52,
    });

    const t1 = UIBuilder.createText(this, centerX(), 84, 'SAIR DA DEMO?', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 54,
    });
    const t2 = UIBuilder.createText(this, centerX(), 100, 'Obrigado por jogar Guerra Civil!', {
      color: PALETTE.WHITE,
      originX: 0.5,
      depth: 54,
    });

    const exitMenu = UIBuilder.createMenu(
      this,
      [
        { id: 'back', label: 'VOLTAR AO TÍTULO', enabled: true },
        { id: 'quit', label: 'ENCERRAR SESSÃO', enabled: true },
      ],
      {
        startX: centerX() - 60,
        startY: 122,
        spacingY: 18,
        hitWidth: 140,
        depth: 55,
        onSelect: (opt) => {
          if (opt.id === 'back') this.closeExitModal();
          else this.showPowerOffScreen();
        },
      }
    );

    this.exitOverlayObjects = [backdrop, panel, t1, t2, exitMenu];
  }

  closeExitModal() {
    this.exitOverlayObjects.forEach((obj) => obj?.destroy?.());
    this.exitOverlayObjects = [];
    this.isExitModalOpen = false;
    this.mainMenu.setActive(true);
  }

  showPowerOffScreen() {
    this.closeExitModal();
    this.mainMenu.setActive(false);
    this.isPoweredOff = true;

    try {
      window.close();
    } catch (_err) {
      // Navegadores bloqueiam fechamento de abas normais
    }

    const cover = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.96)
      .setOrigin(0, 0)
      .setDepth(90);

    const msg1 = UIBuilder.createText(this, centerX(), 94, 'ATÉ LOGO, HERÓI!', {
      size: 16,
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 92,
    });
    const msg2 = UIBuilder.createText(this, centerX(), 124, 'Pode fechar esta aba com segurança.', {
      color: PALETTE.WHITE,
      originX: 0.5,
      depth: 92,
    });
    const msg3 = UIBuilder.createText(this, centerX(), 146, 'Enter / Z / A / Clique para voltar', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 92,
    });

    const restartTitle = () => {
      this.input.keyboard.off('keydown-ENTER', onPowerKey);
      this.input.keyboard.off('keydown-Z', onPowerKey);
      this.input.keyboard.off('keydown-SPACE', onPowerKey);
      cover.destroy();
      msg1.destroy();
      msg2.destroy();
      msg3.destroy();
      this.scene.restart();
    };
    const onPowerKey = () => restartTitle();
    this.input.keyboard.once('keydown-ENTER', onPowerKey);
    this.input.keyboard.once('keydown-Z', onPowerKey);
    this.input.keyboard.once('keydown-SPACE', onPowerKey);
    cover.setInteractive().once('pointerdown', restartTitle);
  }

  openFreeRoamModal() {
    if (this.isExitModalOpen) return;
    this.isExitModalOpen = true;
    this.mainMenu.setEnabled(false);

    const st = SaveSystem.load() || SaveSystem.createNewSave('marcelo_lima');
    const freeList = Array.isArray(st.freeRoamChapters) ? st.freeRoamChapters : [];
    const cap1Open = freeList.includes(1) || Boolean(st.flags?.chapter1Complete);
    const cap2Open = freeList.includes(2) || Boolean(st.cap2?.c2_chapter2Complete);
    const cap3Open = freeList.includes(3) || Boolean(st.cap3?.c3_complete);

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.72)
      .setOrigin(0, 0)
      .setDepth(50);

    const mw = 252;
    const mx = Math.round(centerX() - mw / 2);
    const panel = UIBuilder.drawPanel(this, mx, 54, mw, 126, {
      borderColor: PALETTE.CYAN,
      depth: 52,
    });

    const title = UIBuilder.createText(this, centerX(), 64, 'MUNDO ABERTO — CAPÍTULOS', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 54,
    });

    const modalMenu = UIBuilder.createMenu(
      this,
      [
        { id: 'cap1', label: 'CAP. 1 — SESC COMPLETO', tag: cap1Open ? 'LIVRE' : 'BLOQ.', enabled: cap1Open },
        { id: 'cap2', label: 'CAP. 2 — BLOCO B', tag: cap2Open ? 'LIVRE' : 'BLOQ.', enabled: cap2Open },
        { id: 'cap3', label: 'CAP. 3 — INCURSÃO SESC', tag: cap3Open ? 'LIVRE' : 'BLOQ.', enabled: cap3Open },
        { id: 'back', label: 'VOLTAR', enabled: true },
      ],
      {
        startX: mx + 22,
        startY: 84,
        spacingY: 20,
        hitWidth: mw - 36,
        depth: 56,
        onSelect: (opt, _idx, allowed) => {
          if (!allowed) {
            UIBuilder.showToast(this, 'Conclua este capítulo para liberar!', PALETTE.BRIGHT_RED, 198);
            return;
          }
          if (opt.id === 'back') {
            this.closeExitModal();
            return;
          }
          this.cameras.main.fadeOut(350, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            if (opt.id === 'cap1') {
              st.activeChapter = 1;
              st.areaId = 'sesc_patio_central';
              st.position = { x: 240, y: 210 };
              st.facing = 'down';
              st.flags.prologueCompleted = true;
              st.flags.ato1SkirmishDone = true;
              st.flags.ponteDesenhada = true;
              st.flags.chapter1Complete = true;
              SaveSystem.setActiveState(st);
              this.scene.start('SescExploreScene', { fromContinue: true, freeRoam: true });
            } else if (opt.id === 'cap2') {
              st.activeChapter = 2;
              st.areaId = 'bloco_b_corredor';
              st.position = { x: 48, y: 112 };
              st.facing = 'right';
              st.selectedCharacterId = 'marcelo_vitor';
              SaveSystem.setActiveState(st);
              this.scene.start('Cap2GrimorioScene', { fromContinue: true, freeRoam: true });
            } else if (opt.id === 'cap3') {
              st.activeChapter = 3;
              st.areaId = 'patio_incursao';
              st.position = { x: 224, y: 224 };
              st.facing = 'up';
              st.selectedCharacterId = 'marcelo_alves';
              st.cap3.c3_part2Started = true;
              SaveSystem.setActiveState(st);
              this.scene.start('Cap3FeScene', { fromContinue: true, freeRoam: true, part: 2 });
            }
          });
        },
      }
    );

    this.exitOverlayObjects = [backdrop, panel, title, modalMenu];
  }
}
