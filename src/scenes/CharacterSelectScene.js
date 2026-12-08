/**
 * CharacterSelectScene: Menu de seleção de personagem estilo SNES RPG.
 * Exibe os 7 heróis do Ato 1, mantendo apenas Marcelo Lima desbloqueado
 * na Parte 1 e os demais exibidos com cadeado e capítulo de desbloqueio.
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { CHARACTERS } from '../data/characters.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';

export class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CharacterSelectScene' });
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);

    // Fundo parallax suave
    this.skyLayer = this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg_sky').setOrigin(0, 0);
    const bgOverlay = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.DARK_NAVY, 0.58).setOrigin(0, 0);
    this._bgOverlay = bgOverlay;

    // Cabeçalho
    UIBuilder.drawPanel(this, 10, 6, 300, 22, { borderColor: PALETTE.BRIGHT_GOLD, depth: 5 });
    UIBuilder.createText(this, centerX(), 13, 'SELEÇÃO DE PERSONAGEM — ATO 1', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 7,
    });

    // Painel esquerdo: Lista dos 7 personagens
    UIBuilder.drawPanel(this, 10, 32, 122, 184, { borderColor: PALETTE.WHITE, depth: 5 });

    // Painel direito: Ficha detalhada do personagem em foco
    UIBuilder.drawPanel(this, 138, 32, 172, 184, { borderColor: PALETTE.CYAN, depth: 5 });

    this.selectedIndex = 0;

    // Cursor do menu
    const oxInit = Math.round((GAME_WIDTH - 320) / 2);
    this.cursor = this.add.sprite(17 + oxInit, 46, 'ui_icons', 0).setDepth(12);
    this.tweens.add({
      targets: this.cursor,
      x: 20 + oxInit,
      duration: 360,
      yoyo: true,
      repeat: -1,
    });

    // Renderizar os 7 slots
    this.rowObjects = CHARACTERS.map((char, idx) => {
      const y = 42 + idx * 24;
      const unlocked = SaveSystem.isCharacterUnlocked(char.id);

      const iconFrame = unlocked ? 4 : 1; // Estrela para desbloqueado, cadeado para bloqueado
      const icon = this.add.sprite(30, y + 4, 'ui_icons', iconFrame).setScale(0.75).setDepth(9);

      const label = UIBuilder.createText(this, 40, y, char.name, {
        color: unlocked ? PALETTE.WHITE : PALETTE.MID_SLATE,
        depth: 9,
      });

      const shortCap = char.unlockChapter.split(' — ')[0];
      const subTag = UIBuilder.createText(
        this,
        40,
        y + 9,
        unlocked ? 'DISPONÍVEL' : shortCap,
        {
          color: unlocked ? PALETTE.LIME : PALETTE.DARK_SLATE,
          depth: 9,
        }
      );

      const zone = this.add
        .zone(14, y - 2, 114, 22)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: true })
        .setDepth(14);

      zone.on('pointerover', () => {
        if (this.selectedIndex !== idx) {
          this.setSelection(idx, true);
        }
      });

      zone.on('pointerdown', () => {
        this.setSelection(idx, false);
        this.confirmSelection();
      });

      return { char, unlocked, icon, label, subTag, y };
    });

    // Elementos do painel direito (ficha)
    const portraitBox = this.add.graphics().setDepth(7);
    portraitBox.fillStyle(PALETTE.DARK_NAVY, 1);
    portraitBox.fillRect(146, 40, 40, 40);
    portraitBox.lineStyle(1, PALETTE.WHITE, 1);
    portraitBox.strokeRect(146, 40, 40, 40);

    this.heroPreviewSprite = this.add.sprite(166, 60, 'marcelo_lima', 0).setDepth(9);
    this.lockedPortrait = this.add.image(166, 60, 'portrait_locked').setDepth(9);

    this.detailName = UIBuilder.createText(this, 192, 41, '', { color: PALETTE.BRIGHT_GOLD, depth: 9 });
    this.detailTitle = UIBuilder.createText(this, 192, 53, '', { color: PALETTE.CYAN, depth: 9 });
    this.detailStatus = UIBuilder.createText(this, 192, 66, '', { color: PALETTE.LIME, depth: 9 });

    this.detailWeapon = UIBuilder.createText(this, 146, 86, '', { color: PALETTE.CREAM, depth: 9 });

    // Barras de atributos (HP, ATQ, DEF, VEL)
    this.barsGfx = this.add.graphics().setDepth(9);
    this.statLabels = ['HP', 'ATQ', 'DEF', 'VEL'].map((lbl, i) =>
      UIBuilder.createText(this, 146, 100 + i * 11, lbl, { color: PALETTE.LIGHT_SILVER, depth: 9 })
    );
    this.statValues = [0, 1, 2, 3].map((i) =>
      UIBuilder.createText(this, 254, 100 + i * 11, '', { color: PALETTE.WHITE, depth: 9 })
    );

    UIBuilder.createText(this, 146, 147, 'HABILIDADES:', { color: PALETTE.BRIGHT_GOLD, depth: 9 });
    this.abilityLines = [0, 1, 2, 3].map((i) =>
      UIBuilder.createText(this, 146, 159 + i * 11, '', { color: PALETTE.WHITE, depth: 9 })
    );

    this.unlockNote = UIBuilder.createText(this, 146, 203, '', {
      color: PALETTE.BRIGHT_RED,
      depth: 9,
    });

    // Dica inferior
    UIBuilder.createText(
      this,
      centerX(),
      224,
      'Enter/Z: Iniciar  •  Esc/X: Voltar',
      { color: PALETTE.WHITE, originX: 0.5, depth: 9 }
    );

    this.setSelection(0, false);

    // Controles de teclado
    const onKeyDown = (event) => {
      switch (event.code) {
        case 'ArrowUp':
        case 'KeyW':
          this.setSelection((this.selectedIndex - 1 + CHARACTERS.length) % CHARACTERS.length, true);
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.setSelection((this.selectedIndex + 1) % CHARACTERS.length, true);
          break;
        case 'Enter':
        case 'KeyZ':
        case 'Space':
          this.confirmSelection();
          break;
        case 'Escape':
        case 'KeyX':
          AudioSystem.playCancel(this);
          this.scene.start('TitleScene');
          break;
        default:
          break;
      }
    };

    // Centraliza toda a interface de 320px na tela widescreen 16:9
    const ox = Math.round((GAME_WIDTH - 320) / 2);
    this.children.list.forEach((child) => {
      if (child === this.skyLayer || child === this._bgOverlay || child === this.cursor) return;
      if (child.originX === 0.5 && Math.abs(child.x - centerX()) <= 2) return;
      child.x += ox;
    });

    this.canAcceptPadAt = this.time.now + 160;
    this.input.keyboard.on('keydown', onKeyDown);
    this.events.once('shutdown', () => {
      this.input?.keyboard?.off('keydown', onKeyDown);
    });
  }

  update(time, delta) {
    this.skyLayer.tilePositionX += 0.1 * (delta / 16.6667);

    if (GamepadSystem.justNavigated('up', time)) {
      this.setSelection((this.selectedIndex - 1 + CHARACTERS.length) % CHARACTERS.length, true);
    } else if (GamepadSystem.justNavigated('down', time)) {
      this.setSelection((this.selectedIndex + 1) % CHARACTERS.length, true);
    } else if (time >= this.canAcceptPadAt && GamepadSystem.justPressed('confirm')) {
      this.confirmSelection();
    } else if (time >= this.canAcceptPadAt && GamepadSystem.justPressed('cancel')) {
      AudioSystem.playCancel(this);
      this.scene.start('TitleScene');
    }
  }

  setSelection(idx, playSound = true) {
    this.selectedIndex = idx;
    if (playSound) AudioSystem.playCursor(this);

    this.rowObjects.forEach((row, rIdx) => {
      const focused = rIdx === idx;
      if (focused) {
        this.cursor.y = row.y + 4;
        row.label.setTint(row.unlocked ? PALETTE.BRIGHT_GOLD : PALETTE.ORANGE);
      } else {
        row.label.setTint(row.unlocked ? PALETTE.WHITE : PALETTE.MID_SLATE);
      }
    });

    const entry = this.rowObjects[idx];
    const char = entry.char;
    const unlocked = entry.unlocked;

    this.detailName.setText(char.name);
    this.detailTitle.setText(char.title);

    if (unlocked) {
      this.detailStatus.setText('DESBLOQUEADO').setTint(PALETTE.LIME);
      this.heroPreviewSprite.setVisible(true);
      this.heroPreviewSprite.play(`${char.spriteKey}_idle`, true);
      this.lockedPortrait.setVisible(false);
      this.detailWeapon.setText(`Arma: ${char.weapon}`).setTint(PALETTE.CREAM);
      this.unlockNote
        .setText(char.id === 'marcelo_vitor' ? 'Cap. 2 — O Grimório!' : 'Pronto para o Ato 1!')
        .setTint(char.id === 'marcelo_vitor' ? PALETTE.NEON_VIOLET : PALETTE.CYAN);
    } else {
      this.detailStatus.setText('BLOQUEADO').setTint(PALETTE.BRIGHT_RED);
      this.heroPreviewSprite.setVisible(false);
      this.lockedPortrait.setVisible(true);
      this.detailWeapon.setText(`Lib: ${char.unlockChapter}`).setTint(PALETTE.LIGHT_SILVER);
      this.unlockNote.setText('Desbloqueia na história!').setTint(PALETTE.ORANGE);
    }

    // Atualizar barras de atributos
    this.barsGfx.clear();
    const statList = [
      { val: char.stats.hp, max: 160, color: PALETTE.BRIGHT_GREEN },
      { val: char.stats.atk, max: 20, color: PALETTE.BRIGHT_RED },
      { val: char.stats.def, max: 20, color: PALETTE.HERO_BLUE_LIGHT },
      { val: char.stats.spd, max: 20, color: PALETTE.BRIGHT_GOLD },
    ];

    statList.forEach((st, i) => {
      const by = 101 + i * 11;
      UIBuilder.drawBar(this.barsGfx, 174, by, 74, 6, st.val / st.max, unlocked ? st.color : PALETTE.MID_SLATE);
      this.statValues[i].setText(String(st.val));
    });

    // Atualizar lista de habilidades
    this.abilityLines.forEach((line, i) => {
      const ab = char.abilities[i];
      if (ab) {
        line.setText(`• ${ab}`);
        line.setTint(unlocked ? PALETTE.WHITE : PALETTE.MID_SLATE);
      } else {
        line.setText('');
      }
    });
  }

  confirmSelection() {
    const entry = this.rowObjects[this.selectedIndex];
    if (!entry.unlocked) {
      AudioSystem.playCancel(this);
      UIBuilder.showToast(this, `Desbloqueia no ${entry.char.unlockChapter}!`, PALETTE.ORANGE, 12);
      return;
    }

    AudioSystem.playConfirm(this);
    SaveSystem.createNewSave(entry.char.id);

    // Pequena animação antes de iniciar
    if (this.anims.exists(`${entry.char.spriteKey}_attack`)) {
      this.heroPreviewSprite.play(`${entry.char.spriteKey}_attack`);
    }
    this.cameras.main.flash(220, 92, 225, 230);

    this.time.delayedCall(260, () => {
      if (entry.char.id === 'marcelo_alves') {
        this.scene.start('Cap3FeScene', { fromNewGame: true, part: 1 });
      } else if (entry.char.id === 'marcelo_vitor') {
        this.scene.start('Cap2GrimorioScene', { fromNewGame: true });
      } else {
        this.scene.start('SescExploreScene', { fromNewGame: true });
      }
    });
  }
}
