/**
 * CharacterSelectScene: Tela de seleção de personagem 16-bit SNES remodelada
 * em carrossel horizontal de cards (mantendo as skins originais dos personagens).
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { CHARACTERS } from '../data/characters.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';
import { Ep1SpriteGenerator } from '../systems/Ep1SpriteGenerator.js';

const VISIBLE_SLOTS = 5;
const CARD_W = 68;
const CARD_H = 152;
const CARD_GAP = 8;

export class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CharacterSelectScene' });
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    Ep1SpriteGenerator.ensureAll(this);

    this.selectedIndex = 0;
    this.scrollOffset = 0;

    // 1. Fundo azul-noturno estrelado com nuvens sutis + moldura metálica
    this.drawNightBackdrop();

    // 2. Barra superior e banner dourado ornamentado
    const save = SaveSystem.load();
    const money = save?.money ?? 0;
    const capNum = save?.activeChapter ?? 1;
    UIBuilder.createText(this, 14, 7, `Dinheiro: ${money} • Cap. ${capNum}`, {
      color: PALETTE.WHITE,
      depth: 10,
    });
    UIBuilder.createText(this, GAME_WIDTH - 14, 7, 'Cap. 1 - Explore!', {
      color: PALETTE.WHITE,
      originX: 1,
      depth: 10,
    });

    this.drawTitleBanner();

    // 3. Setas laterais do carrossel (< e >)
    this.leftArrow = UIBuilder.createText(this, 13, 120, '<', {
      size: 16,
      color: PALETTE.LIGHT_SILVER,
      originX: 0.5,
      originY: 0.5,
      depth: 14,
    });
    this.rightArrow = UIBuilder.createText(this, GAME_WIDTH - 13, 120, '>', {
      size: 16,
      color: PALETTE.LIGHT_SILVER,
      originX: 0.5,
      originY: 0.5,
      depth: 14,
    });

    const leftZone = this.add.zone(2, 92, 22, 56).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(16);
    const rightZone = this.add.zone(GAME_WIDTH - 24, 92, 22, 56).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(16);
    leftZone.on('pointerdown', () => this.moveSelection(-1));
    rightZone.on('pointerdown', () => this.moveSelection(1));

    // 4. Container dos 5 cards visíveis
    this.cardsGroup = this.add.group();
    this.cardSlots = [];
    this.renderCards();

    // 5. Rodapé de controles
    UIBuilder.createText(this, centerX(), 225, 'Enter/Z: Escolher Personagem  •  Esc/X: Voltar', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 12,
    });

    // 6. Controles de teclado
    const onKeyDown = (event) => {
      switch (event.code) {
        case 'ArrowLeft':
        case 'KeyA':
        case 'ArrowUp':
        case 'KeyW':
          this.moveSelection(-1);
          break;
        case 'ArrowRight':
        case 'KeyD':
        case 'ArrowDown':
        case 'KeyS':
          this.moveSelection(1);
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

    this.canAcceptPadAt = this.time.now + 160;
    this.input.keyboard.on('keydown', onKeyDown);
    this.events.once('shutdown', () => {
      this.input?.keyboard?.off('keydown', onKeyDown);
    });
  }

  drawNightBackdrop() {
    const bg = this.add.graphics().setDepth(0);
    bg.fillGradientStyle(0x0c162b, 0x0c162b, 0x1a3057, 0x1a3057, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Estrelas sutis no céu noturno
    this.stars = [];
    for (let i = 0; i < 36; i += 1) {
      const sx = Phaser.Math.Between(12, GAME_WIDTH - 12);
      const sy = Phaser.Math.Between(24, GAME_HEIGHT - 24);
      const star = this.add
        .rectangle(sx, sy, 1, 1, 0xcbe2ff, Phaser.Math.FloatBetween(0.25, 0.85))
        .setDepth(1);
      this.stars.push(star);
    }

    // Nuvens noturnas suaves
    bg.fillStyle(0x223b66, 0.45);
    bg.fillRoundedRect(340, 42, 46, 10, 4);
    bg.fillRoundedRect(396, 82, 34, 14, 5);
    bg.fillRoundedRect(-8, 66, 36, 12, 5);

    // Moldura metálica externa estilo SNES/GBA
    const frame = this.add.graphics().setDepth(4);
    // Barra superior metálica
    frame.fillStyle(0x4c5b73, 1);
    frame.fillRect(0, 0, GAME_WIDTH, 22);
    frame.fillStyle(0x7385a1, 1);
    frame.fillRect(0, 0, GAME_WIDTH, 2);
    frame.fillStyle(0x283242, 1);
    frame.fillRect(0, 21, GAME_WIDTH, 2);

    // Bordas laterais metálicas
    frame.fillStyle(0x4c5b73, 1);
    frame.fillRect(0, 22, 6, GAME_HEIGHT - 22);
    frame.fillRect(GAME_WIDTH - 6, 22, 6, GAME_HEIGHT - 22);
    frame.fillStyle(0x7385a1, 1);
    frame.fillRect(5, 22, 1, GAME_HEIGHT - 22);
    frame.fillRect(GAME_WIDTH - 6, 22, 1, GAME_HEIGHT - 22);
  }

  drawTitleBanner() {
    const bw = 224;
    const bh = 24;
    const bx = Math.round(centerX() - bw / 2);
    const by = 8;

    const gfx = this.add.graphics().setDepth(8);
    // Sombra
    gfx.fillStyle(0x090f1c, 0.65);
    gfx.fillRect(bx + 2, by + 3, bw, bh);
    // Fundo azul-marinho escuro
    gfx.fillStyle(0x162442, 1);
    gfx.fillRect(bx, by, bw, bh);
    // Borda dourada dupla ornamentada
    gfx.lineStyle(2, 0xe8a82e, 1);
    gfx.strokeRect(bx, by, bw, bh);
    gfx.lineStyle(1, 0xffe478, 1);
    gfx.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
    // Pontas douradas laterais
    gfx.fillStyle(0xffd24d, 1);
    gfx.fillRect(bx - 5, by + 6, 5, 12);
    gfx.fillRect(bx + bw, by + 6, 5, 12);
    gfx.fillRect(bx - 8, by + 9, 3, 6);
    gfx.fillRect(bx + bw + 5, by + 9, 3, 6);

    UIBuilder.createText(this, centerX(), by + 8, 'SELEÇÃO DE PERSONAGEM — ATO 1', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 10,
    });
  }

  moveSelection(delta) {
    const next = (this.selectedIndex + delta + CHARACTERS.length) % CHARACTERS.length;
    this.setSelection(next, true);
  }

  setSelection(idx, playSound = true) {
    this.selectedIndex = idx;
    if (playSound) AudioSystem.playCursor(this);

    // Ajusta o carrossel para manter o card selecionado visível
    if (this.selectedIndex < this.scrollOffset) {
      this.scrollOffset = this.selectedIndex;
    } else if (this.selectedIndex >= this.scrollOffset + VISIBLE_SLOTS) {
      this.scrollOffset = this.selectedIndex - VISIBLE_SLOTS + 1;
    }

    this.renderCards();
  }

  renderCards() {
    this.cardsGroup.clear(true, true);
    this.cardSlots = [];

    const totalW = VISIBLE_SLOTS * CARD_W + (VISIBLE_SLOTS - 1) * CARD_GAP;
    const startX = Math.round(centerX() - totalW / 2);
    const cardY = 48;

    for (let slot = 0; slot < VISIBLE_SLOTS; slot += 1) {
      const charIdx = this.scrollOffset + slot;
      const char = CHARACTERS[charIdx];
      if (!char) continue;

      const cx = startX + slot * (CARD_W + CARD_GAP);
      const isSelected = charIdx === this.selectedIndex;
      const unlocked = SaveSystem.isCharacterUnlocked(char.id);

      const gfx = this.add.graphics().setDepth(isSelected ? 9 : 6);
      this.cardsGroup.add(gfx);

      // Brilho dourado externo no card selecionado
      if (isSelected) {
        gfx.fillStyle(0xffd954, 0.24);
        gfx.fillRoundedRect(cx - 4, cardY - 4, CARD_W + 8, CARD_H + 8, 4);
      }

      // Fundo interno do card
      if (unlocked) {
        // Céu claro + chão estilo Sesc/quadra/rua
        const skyTop = char.id === 'marcelo_lima' ? 0x8cc9eb : char.id === 'marcelo_vitor' ? 0xa3c9e8 : 0x9ab8d9;
        const ground = char.id === 'marcelo_lima' ? 0xd8c39e : char.id === 'marcelo_vitor' ? 0xc9d1db : 0xb8c2cc;
        gfx.fillStyle(skyTop, 1);
        gfx.fillRect(cx + 3, cardY + 3, CARD_W - 6, CARD_H - 44);
        gfx.fillStyle(ground, 1);
        gfx.fillRect(cx + 3, cardY + 84, CARD_W - 6, 32);
        // Silhueta arquitetônica suave ao fundo
        gfx.fillStyle(0x7a8ca3, 0.35);
        gfx.fillRect(cx + 6, cardY + 40, 22, 44);
        gfx.fillRect(cx + 38, cardY + 50, 22, 34);
      } else {
        // Fundo sombrio roxo-ardósia para personagens bloqueados
        gfx.fillGradientStyle(0x2a233d, 0x2a233d, 0x181326, 0x181326, 1);
        gfx.fillRect(cx + 3, cardY + 3, CARD_W - 6, CARD_H - 6);
        // Silhueta escura de personagem + interrogação
        gfx.fillStyle(0x0f0c18, 0.9);
        gfx.fillCircle(cx + CARD_W / 2, cardY + 56, 12);
        gfx.fillRoundedRect(cx + CARD_W / 2 - 14, cardY + 68, 28, 36, 4);
        // Correntes cruzadas em X
        gfx.lineStyle(2, 0x5c6678, 1);
        gfx.lineBetween(cx + 4, cardY + 58, cx + CARD_W - 4, cardY + 94);
        gfx.lineBetween(cx + CARD_W - 4, cardY + 58, cx + 4, cardY + 94);
        // Cadeado prateado no centro
        gfx.fillStyle(0x9ca7bd, 1);
        gfx.fillRect(cx + CARD_W / 2 - 7, cardY + 72, 14, 12);
        gfx.lineStyle(2, 0xbec8db, 1);
        gfx.strokeCircle(cx + CARD_W / 2, cardY + 71, 5);
        gfx.fillStyle(0x1b202b, 1);
        gfx.fillRect(cx + CARD_W / 2 - 1, cardY + 76, 2, 4);
      }

      // Moldura do card (dourada se selecionado, prateada se desbloqueado, escura se bloqueado)
      const borderOuter = isSelected ? 0xffd24d : unlocked ? 0x9aaec7 : 0x535e73;
      const borderInner = isSelected ? 0xfff3b0 : unlocked ? 0xcfdbe8 : 0x373f4f;
      gfx.lineStyle(2, borderOuter, 1);
      gfx.strokeRect(cx, cardY, CARD_W, CARD_H);
      gfx.lineStyle(1, borderInner, 1);
      gfx.strokeRect(cx + 2, cardY + 2, CARD_W - 4, CARD_H - 4);

      // Pílula de status no topo do card
      const pillW = CARD_W - 10;
      const pillX = cx + 5;
      const pillY = cardY - 4;
      gfx.fillStyle(0x1f293b, 1);
      gfx.fillRect(pillX, pillY, pillW, 13);
      gfx.lineStyle(1, borderOuter, 1);
      gfx.strokeRect(pillX, pillY, pillW, 13);

      const shortCap = char.unlockChapter.split(' — ')[0];
      const topTag = UIBuilder.createText(
        this,
        cx + CARD_W / 2,
        pillY + 3,
        unlocked ? 'DISPONÍVEL' : shortCap,
        {
          color: unlocked ? PALETTE.LIME : 0xff6b7a,
          originX: 0.5,
          depth: isSelected ? 12 : 9,
        }
      );
      this.cardsGroup.add(topTag.main);
      if (topTag.shadow) this.cardsGroup.add(topTag.shadow);

      // Sprite original do personagem (mantendo exatamente as skins existentes!)
      if (unlocked && char.spriteKey && this.textures.exists(char.spriteKey)) {
        const spr = this.add
          .sprite(cx + CARD_W / 2, cardY + 88, char.spriteKey, 0)
          .setOrigin(0.5, 0.85)
          .setScale(2.1)
          .setDepth(isSelected ? 11 : 8);
        if (this.anims.exists(`${char.spriteKey}_idle`)) {
          spr.play(`${char.spriteKey}_idle`);
        } else if (this.anims.exists(`${char.spriteKey}_down_idle`)) {
          spr.play(`${char.spriteKey}_down_idle`);
        }
        this.cardsGroup.add(spr);
      } else if (!unlocked) {
        const qMark = UIBuilder.createText(this, cx + CARD_W / 2, cardY + 49, '?', {
          size: 16,
          color: 0x707d94,
          originX: 0.5,
          depth: 9,
        });
        this.cardsGroup.add(qMark.main);
        if (qMark.shadow) this.cardsGroup.add(qMark.shadow);
      }

      // Placa inferior de nome, título e status
      const plateY = cardY + CARD_H - 36;
      gfx.fillStyle(isSelected ? 0x3b2a12 : 0x1e283b, 0.96);
      gfx.fillRect(cx + 3, plateY, CARD_W - 6, 33);
      gfx.lineStyle(1, borderOuter, 0.9);
      gfx.strokeRect(cx + 3, plateY, CARD_W - 6, 33);

      const nameTxt = UIBuilder.createText(this, cx + CARD_W / 2, plateY + 4, char.shortName || char.name, {
        color: unlocked ? (isSelected ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE) : PALETTE.LIGHT_SILVER,
        originX: 0.5,
        depth: isSelected ? 12 : 9,
      });
      this.cardsGroup.add(nameTxt.main);
      if (nameTxt.shadow) this.cardsGroup.add(nameTxt.shadow);

      const subTextStr = unlocked
        ? isSelected
          ? `HP:${char.stats.hp} ATQ:${char.stats.atk}`
          : char.title.slice(0, 11)
        : 'BLOQUEADO';

      const subTxt = UIBuilder.createText(this, cx + CARD_W / 2, plateY + 18, subTextStr, {
        color: unlocked ? (isSelected ? PALETTE.CREAM : PALETTE.CYAN) : PALETTE.BRIGHT_RED,
        originX: 0.5,
        depth: isSelected ? 12 : 9,
      });
      this.cardsGroup.add(subTxt.main);
      if (subTxt.shadow) this.cardsGroup.add(subTxt.shadow);

      // Zona clicável do card
      const zone = this.add
        .zone(cx, cardY, CARD_W, CARD_H)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: true })
        .setDepth(15);

      zone.on('pointerover', () => {
        if (this.selectedIndex !== charIdx) {
          this.setSelection(charIdx, true);
        }
      });
      zone.on('pointerdown', () => {
        if (this.selectedIndex !== charIdx) {
          this.setSelection(charIdx, true);
        } else {
          this.confirmSelection();
        }
      });
      this.cardsGroup.add(zone);
      this.cardSlots.push({ charIdx, char, unlocked });
    }
  }

  update(time) {
    if (GamepadSystem.justNavigated('left', time) || GamepadSystem.justNavigated('up', time)) {
      this.moveSelection(-1);
    } else if (GamepadSystem.justNavigated('right', time) || GamepadSystem.justNavigated('down', time)) {
      this.moveSelection(1);
    } else if (time >= this.canAcceptPadAt && GamepadSystem.justPressed('confirm')) {
      this.confirmSelection();
    } else if (time >= this.canAcceptPadAt && GamepadSystem.justPressed('cancel')) {
      AudioSystem.playCancel(this);
      this.scene.start('TitleScene');
    }
  }

  confirmSelection() {
    const char = CHARACTERS[this.selectedIndex];
    const unlocked = SaveSystem.isCharacterUnlocked(char.id);
    if (!unlocked) {
      AudioSystem.playCancel(this);
      UIBuilder.showToast(this, `Desbloqueia no ${char.unlockChapter}!`, PALETTE.ORANGE, 206);
      return;
    }

    AudioSystem.playConfirm(this);
    const st = SaveSystem.load() || SaveSystem.createNewSave('marcelo_lima');
    for (let i = 1; i <= 7; i += 1) {
      SaveSystem.unlockEp1Character(i);
    }
    if (SaveSystem.isVigiaUnlocked()) {
      SaveSystem.unlockEp1Character(8);
    }
    const active = SaveSystem.getActiveState();
    active.activeChapter = 1;
    active.activeCharNum = char.numId || 1;
    active.selectedCharacterId = char.id;
    active.areaId = 'sesc_patio_central';
    active.position = { x: 248, y: 222 };
    active.flags.prologueOpeningSeen = true;
    active.flags.prologueCompleted = true;
    active.flags.cena6SkirmishDone = true;
    active.flags.ponteDesenhada = true;
    SaveSystem.persist(active);

    this.cameras.main.flash(220, 92, 225, 230);
    this.time.delayedCall(260, () => {
      this.scene.start('SescExploreScene', { fromContinue: true });
    });
  }
}
