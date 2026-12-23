/**
 * TitleScene: Tela de título 16-bit SNES remodelada de "Guerra Civil do Multiverso".
 * Cenário pixel art do Sesc ao entardecer com logo dourada metálica, menu limpo
 * com cursor triangular brilhante e rodapé clássico 16-bit.
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';
import { Ep1SpriteGenerator } from '../systems/Ep1SpriteGenerator.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    AudioSystem.playMusic(this, 'title');

    // 1. Fundo pixel art 16-bit do Sesc ao entardecer
    this.bgImage = this.add
      .image(0, 0, 'bg_title_sesc')
      .setOrigin(0, 0)
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setDepth(0);

    // 2. Brilho sutil nos postes de luz do Sesc e partículas quentes do entardecer
    this.createSunsetAtmosphere();

    // 3. Logo metálica dourada "GUERRA CIVIL DO MULTIVERSO"
    this.createMetallicLogo();

    // 4. Menu principal limpo com leve véu escuro atrás para contraste perfeito
    const existingSave = SaveSystem.load();
    const hasSave = Boolean(existingSave);

    this.menuBackdrop = this.add
      .rectangle(centerX(), 153, 154, 106, 0x0b0816, 0.54)
      .setStrokeStyle(1, 0xd080ff, 0.28)
      .setDepth(8);

    this.menuItems = [
      { id: 'new_game', label: 'NOVO JOGO', enabled: true },
      { id: 'continue', label: 'CONTINUAR', enabled: hasSave },
      { id: 'dlc_ace_ashe', label: 'DLC: ACE & ASHE', enabled: true },
      { id: 'controls', label: 'CONTROLES', enabled: true },
      { id: 'options', label: 'OPÇÕES', enabled: true },
      { id: 'exit', label: 'SAIR', enabled: true },
    ];

    this.mainMenu = this.createTitleMenu(this.menuItems, {
      startX: Math.round(centerX() - 56),
      startY: 108,
      spacingY: 16,
      initialIndex: 0,
      onSelect: (item, allowed) => this.handleMenuSelect(item, allowed),
    });

    // 5. Rodapé clássico 16-bit — Assinatura RESENHEX
    this.footerLine1 = this.createOutlinedText(
      centerX(),
      213,
      '© 2026 RESENHEX • PRESS START',
      { size: 8, color: 0xffe8a8, originX: 0.5, depth: 12 }
    );
    this.footerLine2 = this.createOutlinedText(
      centerX(),
      225,
      'RESENHEX',
      { size: 8, color: 0xffd57a, originX: 0.5, depth: 12 }
    );

    this.modalOverlayObjects = [];
    this.isModalOpen = false;
    this.isPoweredOff = false;

    GamepadSystem.onConnectionChange = (connected, label) => {
      if (!this.sys?.isActive()) return;
      if (connected) {
        UIBuilder.showToast(this, `Controle ${label} conectado!`, PALETTE.LIME, 198);
      }
    };
    this.events.once('shutdown', () => {
      GamepadSystem.onConnectionChange = null;
    });
  }

  /**
   * Cria brilho suave nos postes de luz do pátio e poeira dourada flutuante.
   */
  createSunsetAtmosphere() {
    Ep1SpriteGenerator.ensureParallaxTextures(this);

    // Nuvens alaranjadas e roxas passando em parallax lento (Cena 1 GDD)
    this.sunsetCloudsFar = this.add
      .tileSprite(0, 8, GAME_WIDTH, 54, 'ep1_clouds_sunset')
      .setOrigin(0, 0)
      .setAlpha(0.32)
      .setDepth(1.5);
    this.sunsetCloudsNear = this.add
      .tileSprite(0, 22, GAME_WIDTH, 48, 'ep1_clouds_sunset')
      .setOrigin(0, 0)
      .setTint(0xd080ff)
      .setAlpha(0.18)
      .setDepth(1.8);

    // Postes de luz do cenário começam a piscar e acender
    const lamps = [
      { x: 92, y: 126, r: 9, dur: 950 },
      { x: 368, y: 137, r: 8, dur: 1200 },
    ];
    lamps.forEach((lamp, idx) => {
      const glow = this.add
        .circle(lamp.x, lamp.y, lamp.r, 0xffe07d, 0.05)
        .setDepth(2)
        .setBlendMode(Phaser.BlendModes.ADD);
      // Piscada inicial ao acender
      this.time.delayedCall(250 + idx * 320, () => {
        if (!glow.active) return;
        glow.setAlpha(0.45);
        this.time.delayedCall(90, () => glow.active && glow.setAlpha(0.08));
        this.time.delayedCall(210, () => {
          if (!glow.active) return;
          glow.setAlpha(0.36);
          this.tweens.add({
            targets: glow,
            alpha: { from: 0.16, to: 0.42 },
            scale: { from: 0.9, to: 1.18 },
            duration: lamp.dur,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        });
      });
    });

    // Acorde chiptune épico e nostálgico ao revelar a logo
    this.time.delayedCall(180, () => AudioSystem.playSave(this));

    // Partículas sutis do entardecer + faíscas dimensionais (ciano/violeta) subindo no ar
    this.sunsetMotes = [];
    for (let i = 0; i < 18; i++) {
      const isRiftSpark = i % 3 === 0;
      const mote = this.add
        .rectangle(
          Phaser.Math.Between(10, GAME_WIDTH - 10),
          Phaser.Math.Between(14, 185),
          isRiftSpark ? 2 : 1,
          isRiftSpark ? 2 : 1,
          isRiftSpark ? (i % 6 === 0 ? 0x5ce1e6 : 0xd080ff) : (i % 2 === 0 ? 0xfff0b0 : 0xffb36b),
          Phaser.Math.FloatBetween(0.32, 0.78)
        )
        .setDepth(2.5);
      mote.vx = Phaser.Math.FloatBetween(0.04, 0.14);
      mote.vy = isRiftSpark ? Phaser.Math.FloatBetween(-0.14, -0.05) : Phaser.Math.FloatBetween(-0.04, 0.04);
      this.sunsetMotes.push(mote);
    }
  }

  /**
   * Gera a logo metálica dourada em estilo 16-bit com contorno escuro e brilho quente.
   */
  createMetallicLogo() {
    const texKey = 'title_logo_gold_v2';
    if (!this.textures.exists(texKey)) {
      const canvasTex = this.textures.createCanvas(texKey, 400, 96);
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, 400, 96);

      const drawGoldLine = (text, y, fontSize) => {
        ctx.save();
        ctx.font = `900 ${fontSize}px "Arial Black", "Impact", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const cx = 200;

        // 1. Brilho dourado externo (glow)
        ctx.shadowColor = 'rgba(255, 206, 84, 0.85)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#381906';
        ctx.lineJoin = 'round';
        ctx.strokeText(text, cx, y);

        // 2. Sombra 3D extrudada (profundidade metálica)
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#1f0c04';
        ctx.fillText(text, cx, y + 3);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#240e04';
        ctx.strokeText(text, cx, y + 2);

        // 3. Contorno escuro nítido
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#2e1406';
        ctx.strokeText(text, cx, y);

        // 4. Preenchimento gradiente dourado metálico (estilo 16-bit)
        const grad = ctx.createLinearGradient(0, y - fontSize * 0.5, 0, y + fontSize * 0.5);
        grad.addColorStop(0.0, '#fffce0');
        grad.addColorStop(0.18, '#ffe678');
        grad.addColorStop(0.45, '#d4881e');
        grad.addColorStop(0.55, '#8a470c');
        grad.addColorStop(0.72, '#f5b83d');
        grad.addColorStop(0.88, '#fff0a6');
        grad.addColorStop(1.0, '#7a3c09');

        ctx.fillStyle = grad;
        ctx.fillText(text, cx, y);

        // 5. Realce interno fino na borda superior
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255, 250, 215, 0.55)';
        ctx.strokeText(text, cx, y - 0.5);

        ctx.restore();
      };

      drawGoldLine('GUERRA CIVIL', 30, 31);
      drawGoldLine('DO MULTIVERSO', 65, 31);

      canvasTex.refresh();
    }

    this.logoSprite = this.add
      .image(centerX(), 56, texKey)
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    // Flutuação muito sutil na logo
    this.tweens.add({
      targets: this.logoSprite,
      y: 54.5,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /**
   * Cria textura do cursor triangular dourado brilhante (▶) da referência.
   */
  ensureCursorTexture() {
    const key = 'title_cursor_tri';
    if (this.textures.exists(key)) return key;

    const tex = this.textures.createCanvas(key, 14, 16);
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, 14, 16);

    ctx.save();
    ctx.shadowColor = 'rgba(255, 224, 120, 0.9)';
    ctx.shadowBlur = 4;

    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.lineTo(11, 8);
    ctx.lineTo(2, 14);
    ctx.closePath();

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2b1306';
    ctx.stroke();

    const grad = ctx.createLinearGradient(2, 2, 11, 14);
    grad.addColorStop(0, '#fffce6');
    grad.addColorStop(0.5, '#ffe066');
    grad.addColorStop(1, '#d98a1e');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    tex.refresh();
    return key;
  }

  /**
   * Cria texto bitmap 16-bit com contorno escuro completo (4 direções + sombra)
   * para máxima legibilidade diretamente sobre o pôr do sol.
   */
  createOutlinedText(x, y, content, options = {}) {
    const {
      size = 8,
      color = 0xfff3c4,
      originX = 0,
      originY = 0,
      depth = 12,
    } = options;

    const offsets = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
      [1, 1],
    ];

    const outlines = offsets.map(([ox, oy]) =>
      this.add
        .bitmapText(x + ox, y + oy, 'snes', content, size)
        .setOrigin(originX, originY)
        .setTint(0x1f0d05)
        .setDepth(depth)
    );

    const main = this.add
      .bitmapText(x, y, 'snes', content, size)
      .setOrigin(originX, originY)
      .setTint(color)
      .setDepth(depth + 0.1);

    return {
      main,
      outlines,
      setTint(c) {
        main.setTint(c);
        return this;
      },
      setAlpha(a) {
        main.setAlpha(a);
        outlines.forEach((o) => o.setAlpha(a));
        return this;
      },
      destroy() {
        main.destroy();
        outlines.forEach((o) => o.destroy());
      },
    };
  }

  /**
   * Cria o menu principal limpo da tela de título com cursor triangular dourado.
   */
  createTitleMenu(items, options = {}) {
    const {
      startX = 160,
      startY = 112,
      spacingY = 17,
      initialIndex = 0,
      onSelect = () => {},
    } = options;

    let selectedIndex = Math.max(0, Math.min(items.length - 1, initialIndex));
    const cursorKey = this.ensureCursorTexture();

    const cursor = this.add
      .image(startX - 15, startY + selectedIndex * spacingY + 6, cursorKey)
      .setOrigin(0.5, 0.5)
      .setDepth(14);

    const cursorTween = this.tweens.add({
      targets: cursor,
      x: startX - 12,
      duration: 360,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const rendered = items.map((item, idx) => {
      const y = startY + idx * spacingY;
      const enabled = item.enabled !== false;
      const labelObj = this.createOutlinedText(startX, y, item.label, {
        size: 12,
        color: enabled ? 0xfff0b8 : 0x9a8978,
        depth: 12,
      });

      const zone = this.add
        .zone(startX - 20, y - 2, 136, spacingY)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: true })
        .setDepth(15);

      zone.on('pointerover', () => {
        if (!active) return;
        if (selectedIndex !== idx) setFocus(idx, true);
      });

      zone.on('pointerdown', () => {
        if (!active) return;
        setFocus(idx, false);
        triggerSelect();
      });

      return { item, labelObj, zone, y };
    });

    const refreshVisuals = () => {
      rendered.forEach(({ item, labelObj, y }, idx) => {
        const enabled = item.enabled !== false;
        const isSelected = idx === selectedIndex;
        if (!enabled) {
          labelObj.setTint(isSelected ? 0xc4b199 : 0x8f7e6e);
          labelObj.setAlpha(0.8);
        } else if (isSelected) {
          labelObj.setTint(0xfffce0);
          labelObj.setAlpha(1);
        } else {
          labelObj.setTint(0xffdf80);
          labelObj.setAlpha(0.95);
        }
        if (isSelected) {
          cursor.y = y + 6;
        }
      });
    };

    const setFocus = (newIdx, playSound = true) => {
      selectedIndex = (newIdx + items.length) % items.length;
      if (playSound) AudioSystem.playCursor(this);
      refreshVisuals();
    };

    const move = (delta) => {
      setFocus((selectedIndex + delta + items.length) % items.length, true);
    };

    const triggerSelect = () => {
      const current = items[selectedIndex];
      if (!current) return;
      GamepadSystem.consumeAction('confirm');
      canAcceptAt = (this.time?.now || 0) + 180;
      if (current.enabled === false) {
        AudioSystem.playCancel(this);
        onSelect(current, false);
        return;
      }
      AudioSystem.playConfirm(this);
      onSelect(current, true);
    };

    refreshVisuals();

    let active = true;
    let canAcceptAt = (this.time?.now || 0) + 160;

    const onKeyDown = (event) => {
      if (!active) return;
      const code = event.code;
      if (code === 'ArrowUp' || code === 'KeyW') {
        move(-1);
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        move(1);
      } else if (
        (this.time?.now || 0) >= canAcceptAt &&
        (code === 'Enter' || code === 'KeyZ' || code === 'KeyE' || code === 'Space')
      ) {
        event.stopPropagation?.();
        event.stopImmediatePropagation?.();
        triggerSelect();
      }
    };

    const onPadUpdate = (time) => {
      if (!active) return;
      const now = time || performance.now();
      if (GamepadSystem.justNavigated('up', now)) {
        move(-1);
      } else if (GamepadSystem.justNavigated('down', now)) {
        move(1);
      } else if (
        (this.time?.now || 0) >= canAcceptAt &&
        GamepadSystem.justPressed('confirm')
      ) {
        triggerSelect();
      }
    };

    this.input.keyboard.on('keydown', onKeyDown);
    this.events.on('update', onPadUpdate);

    const controller = {
      setActive(val) {
        active = val;
        cursor.setVisible(val);
        if (val) {
          canAcceptAt = (this.time?.now || 0) + 160;
        }
      },
      setItemEnabled(id, enabled) {
        const entry = rendered.find((r) => r.item.id === id);
        if (!entry) return;
        entry.item.enabled = enabled;
        refreshVisuals();
      },
      destroy: () => {
        active = false;
        this.input?.keyboard?.off('keydown', onKeyDown);
        this.events?.off('update', onPadUpdate);
        cursorTween.stop();
        cursor.destroy();
        rendered.forEach((r) => {
          r.labelObj.destroy();
          r.zone.destroy();
        });
      },
    };

    this.events.once('shutdown', () => controller.destroy());
    return controller;
  }

  update(_time, delta) {
    const dt = delta / 1000;

    if (this.sunsetCloudsFar) this.sunsetCloudsFar.tilePositionX += 5.5 * dt;
    if (this.sunsetCloudsNear) this.sunsetCloudsNear.tilePositionX += 9.2 * dt;

    if (this.sunsetMotes) {
      this.sunsetMotes.forEach((m) => {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.x > GAME_WIDTH + 4) m.x = -4;
        if (m.y < 12) m.y = 175;
        if (m.y > 178) m.y = 14;
      });
    }

    if (this.isModalOpen && GamepadSystem.justPressed('cancel')) {
      AudioSystem.playCancel(this);
      this.closeModal();
    } else if (this.isPoweredOff && GamepadSystem.justPressed('confirm')) {
      this.scene.restart();
    }
  }

  handleMenuSelect(item, allowed) {
    if (this.isModalOpen) return;

    if (!allowed) {
      UIBuilder.showToast(this, 'Nenhum progresso salvo ainda!', PALETTE.BRIGHT_RED, 198);
      return;
    }

    switch (item.id) {
      case 'new_game':
        this.openNewGameModal();
        break;
      case 'continue': {
        const loaded = SaveSystem.load();
        if (!loaded) {
          UIBuilder.showToast(this, 'Save não encontrado!', PALETTE.BRIGHT_RED, 198);
          this.mainMenu.setItemEnabled('continue', false);
          return;
        }
        SaveSystem.setActiveState(loaded);
        if (loaded.activeChapter === 8) {
          this.scene.start('Ep5UltimoDiaScene', { fromContinue: true });
        } else if (loaded.activeChapter === 7) {
          this.scene.start('Ep4SantinaScene', { fromContinue: true });
        } else if (loaded.activeChapter === 6) {
          this.scene.start('Ep3CanionTeiasScene', { fromContinue: true });
        } else if (loaded.activeChapter === 5) {
          this.scene.start('Ep3AranhaversoScene', { fromContinue: true });
        } else if (loaded.activeChapter === 4) {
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
      case 'dlc_ace_ashe':
        this.scene.start('DlcAceAsheEp1Scene', { startScene: 1 });
        break;
      case 'controls':
        this.scene.start('ControlsScene', { returnTo: 'TitleScene' });
        break;
      case 'options':
        this.openOptionsModal();
        break;
      case 'exit':
        this.openExitModal();
        break;
      default:
        break;
    }
  }

  openNewGameModal() {
    this.isModalOpen = true;
    this.mainMenu.setActive(false);

    const existingSave = SaveSystem.load();
    const vigiaUnlocked = SaveSystem.isVigiaUnlocked();
    const ep2Unlocked = SaveSystem.isEpisodeUnlocked(2);
    const ep3Unlocked = SaveSystem.isEpisodeUnlocked(3);
    const hasFreeRoam = Boolean(
      vigiaUnlocked ||
        ep2Unlocked ||
        existingSave?.freeRoamChapters?.length ||
        existingSave?.flags?.chapter1Complete ||
        existingSave?.cap2?.c2_chapter2Complete ||
        existingSave?.cap3?.c3_complete
    );

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.74)
      .setOrigin(0, 0)
      .setDepth(50)
      .setInteractive();

    const mw = 324;
    const mx = Math.round(centerX() - mw / 2);
    const panel = UIBuilder.drawPanel(this, mx, 18, mw, 198, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: 52,
    });

    const title = UIBuilder.createText(this, centerX(), 26, 'INICIAR JORNADA', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 54,
    });

    const ep4Unlocked = Boolean(
      ep3Unlocked ||
      existingSave?.ep3Canion?.ep3CanionComplete ||
      SaveSystem.isEpisodeComplete?.(3)
    );
    const ep5Unlocked = Boolean(
      ep4Unlocked ||
      existingSave?.ep4Santina?.ep4SantinaComplete ||
      SaveSystem.isEpisodeComplete?.(4)
    );

    const modalMenu = UIBuilder.createMenu(
      this,
      [
        { id: 'ep1', label: 'EP. 1 — O ÚLTIMO DIA NO SESC', enabled: true },
        { id: 'ep2', label: 'EP. 2 — ACRELÂNDIA', tag: ep2Unlocked ? 'ABERTO' : 'BLOQ.', enabled: ep2Unlocked },
        { id: 'ep3_canion', label: 'EP. 3 — CÂNION DAS TEIAS', tag: ep3Unlocked ? 'ABERTO' : 'BLOQ.', enabled: ep3Unlocked },
        { id: 'ep4_santina', label: 'EP. 4 — GUERRA CIVIL EM SANTINA', tag: ep4Unlocked ? 'ABERTO' : 'BLOQ.', enabled: ep4Unlocked },
        { id: 'ep5_final', label: 'EP. 5 — O ÚLTIMO DIA DO MULTIVERSO', tag: ep5Unlocked ? 'FINAL' : 'BLOQ.', enabled: ep5Unlocked },
        { id: 'ng_plus', label: 'NEW GAME+ (O VIGIA)', tag: vigiaUnlocked ? 'DIVINO' : 'FINAL BOM', enabled: vigiaUnlocked },
        { id: 'chars', label: 'GALERIA DE HERÓIS / LIVRE', tag: hasFreeRoam ? 'ABERTO' : 'BLOQ.', enabled: hasFreeRoam },
        { id: 'back', label: 'VOLTAR', enabled: true },
      ],
      {
        startX: mx + 14,
        startY: 44,
        spacingY: 18,
        hitWidth: mw - 24,
        depth: 56,
        onSelect: (opt, _idx, allowed) => {
          if (!allowed) {
            let msg = 'Conclua o Episódio 1 para liberar o Modo Livre!';
            if (opt.id === 'ep2') {
              msg = 'Conclua o Episódio 1 para liberar o Episódio 2!';
            } else if (opt.id === 'ep3_canion') {
              msg = 'Conclua o Episódio 2 para liberar o Episódio 3!';
            } else if (opt.id === 'ep4_santina') {
              msg = 'Conclua o Episódio 3 para liberar o Episódio 4!';
            } else if (opt.id === 'ep5_final') {
              msg = 'Conclua o Episódio 4 para liberar o Grande Final!';
            } else if (opt.id === 'ng_plus') {
              msg = 'Zere com o Final Bom (3/3 Missões) p/ desbloquear O Vigia!';
            }
            UIBuilder.showToast(this, msg, PALETTE.BRIGHT_RED, 198);
            return;
          }
          if (opt.id === 'back') {
            this.closeModal();
          } else if (opt.id === 'ep1') {
            SaveSystem.createNewSave('marcelo_lima', { newGamePlus: false });
            this.cameras.main.fadeOut(280, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
              this.scene.start('SescExploreScene', { fromNewGame: true });
            });
          } else if (opt.id === 'ng_plus') {
            SaveSystem.createNewSave('marcelo_lima', { newGamePlus: true });
            this.cameras.main.fadeOut(280, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
              this.scene.start('SescExploreScene', { fromNewGame: true });
            });
          } else if (opt.id === 'ep2') {
            SaveSystem.startEpisode2FromCurrent();
            this.scene.start('Ep2AcrelandiaScene');
          } else if (opt.id === 'ep3_canion') {
            SaveSystem.startEpisode3CanionFromCurrent();
            this.scene.start('Ep3CanionTeiasScene');
          } else if (opt.id === 'ep4_santina') {
            SaveSystem.startEpisode4SantinaFromCurrent();
            this.scene.start('Ep4SantinaScene');
          } else if (opt.id === 'ep5_final') {
            SaveSystem.startEpisode5FinalFromCurrent();
            this.scene.start('Ep5UltimoDiaScene');
          } else if (opt.id === 'chars') {
            this.closeModal();
            this.scene.start('CharacterSelectScene', { mode: 'free_roam' });
          }
        },
      }
    );

    this.modalOverlayObjects = [backdrop, panel, title, modalMenu];
  }

  openOptionsModal() {
    this.isModalOpen = true;
    this.mainMenu.setActive(false);

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.72)
      .setOrigin(0, 0)
      .setDepth(50)
      .setInteractive();

    const mw = 236;
    const mx = Math.round(centerX() - mw / 2);
    const panel = UIBuilder.drawPanel(this, mx, 70, mw, 98, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: 52,
    });

    const title = UIBuilder.createText(this, centerX(), 80, 'OPÇÕES', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 54,
    });

    const optMenu = UIBuilder.createMenu(
      this,
      [
        { id: 'difficulty', label: 'DIFICULDADE', tag: SaveSystem.getDifficultyLabel(), enabled: true },
        { id: 'audio', label: 'ÁUDIO', tag: AudioSystem.isMuted() ? 'MUDO' : 'SOM ON', enabled: true },
        { id: 'back', label: 'VOLTAR', enabled: true },
      ],
      {
        startX: mx + 22,
        startY: 100,
        spacingY: 19,
        hitWidth: mw - 36,
        depth: 56,
        onSelect: (opt) => {
          if (opt.id === 'difficulty') {
            SaveSystem.cycleDifficulty();
            const label = SaveSystem.getDifficultyLabel();
            optMenu.setItemEnabled('difficulty', true, label);
            UIBuilder.showToast(this, `Dificuldade: ${label}!`, PALETTE.BRIGHT_GOLD, 198);
          } else if (opt.id === 'audio') {
            const muted = AudioSystem.toggleMute(this);
            optMenu.setItemEnabled('audio', true, muted ? 'MUDO' : 'SOM ON');
            UIBuilder.showToast(this, muted ? 'Áudio desativado (Mudo)' : 'Áudio ativado!', PALETTE.CYAN, 198);
          } else {
            this.closeModal();
          }
        },
      }
    );

    this.modalOverlayObjects = [backdrop, panel, title, optMenu];
  }

  openExitModal() {
    this.isModalOpen = true;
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

    const t1 = UIBuilder.createText(this, centerX(), 84, 'SAIR DO JOGO?', {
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
          if (opt.id === 'back') this.closeModal();
          else this.showPowerOffScreen();
        },
      }
    );

    this.modalOverlayObjects = [backdrop, panel, t1, t2, exitMenu];
  }

  closeModal() {
    this.modalOverlayObjects.forEach((obj) => obj?.destroy?.());
    this.modalOverlayObjects = [];
    this.isModalOpen = false;
    this.mainMenu.setActive(true);
  }

  showPowerOffScreen() {
    this.closeModal();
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
      this.input.keyboard.off('keydown-E', onPowerKey);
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
    this.input.keyboard.once('keydown-E', onPowerKey);
    this.input.keyboard.once('keydown-SPACE', onPowerKey);
    cover.setInteractive().once('pointerdown', restartTitle);
  }

  openFreeRoamModal() {
    if (this.isModalOpen) return;
    this.isModalOpen = true;
    this.mainMenu.setActive(false);

    const st = SaveSystem.load() || SaveSystem.createNewSave('marcelo_lima');
    const freeList = Array.isArray(st.freeRoamChapters) ? st.freeRoamChapters : [];
    const cap1Open = freeList.includes(1) || Boolean(st.flags?.chapter1Complete);
    const cap2Open = freeList.includes(2) || Boolean(st.cap2?.c2_chapter2Complete);
    const cap3Open = freeList.includes(3) || Boolean(st.cap3?.c3_complete);

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.72)
      .setOrigin(0, 0)
      .setDepth(50)
      .setInteractive();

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
            this.closeModal();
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

    this.modalOverlayObjects = [backdrop, panel, title, modalMenu];
  }
}
