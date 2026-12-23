/**
 * DlcAceAsheEp1Scene.js — Episódio 1 Completo da DLC "Guerra Civil no Multiverso: Ace e Ashe"
 * Estética: Cuphead Anos 60 (Technicolor / Rubber Hose / Película 35mm / Iris Wipe / Parry Rosa)
 *
 * Contém todas as 8 Cenas e 11 Gameplays do Roteiro Oficial (Versão 3.5):
 * - Cena 1: A Queda na Fazenda (GP 1) + Dança Rítmica na Cozinha (GP 2)
 * - Cena 2: Cerca (GP 3A) + Avenida Central 1960 (GP 3B) + Balcão do Seu Antônio (GP 3C)
 * - Cena 3: Patrulha nos Telhados (GP 4) + Combate no Beco & Donato (GP 5) + Fuga dos Flashes (GP 6)
 * - Cena 4: Na Ponta dos Pés à Luz do Abajur (GP 7)
 * - Cena 5: A Promessa Quebrada — Saída Silenciosa (GP 8)
 * - Cena 6: Teatro Veludo — Vigas (GP 9) + Chefe Giuseppe Fase 1 Solo & Fase 2 Dupla Ace+Ashe (GP 10)
 * - Cena 7: A Queda da Máscara — Interceptação em Câmera Lenta (GP 11) + Capa de Jornal Giratória
 * - Cena 8: Estação de Controle — O Alerta Laranja (Lipe & O Vigia)
 */

import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import {
  CUP_PALETTE,
  ensureCupheadSprites,
  ensureCupheadBackgrounds,
  attachFilmOverlay,
  applyIdleBounce,
  irisWipe,
  showTitleCard,
  showSpinningNewspaper,
  showVintageDialog,
  VintageAudio,
} from '../systems/CupheadStyleRenderer.js';
import * as SCRIPT from '../data/scriptDlcAceAsheEp1.js';

export class DlcAceAsheEp1Scene extends Phaser.Scene {
  constructor() {
    super({ key: 'DlcAceAsheEp1Scene' });
  }

  init(data) {
    this.startSceneIdx = Number.isInteger(data?.startScene) ? data.startScene : 1;
  }

  create() {
    AudioSystem.stopMusic(this, 100);
    ensureCupheadSprites(this);
    ensureCupheadBackgrounds(this);

    this.stageGroup = [];
    this.activeLoop = null;
    this.isPaused = false;
    this.pauseObjs = [];

    this.keys = this.input.keyboard.addKeys({
      up: 'W',
      down: 'S',
      left: 'A',
      right: 'D',
      arrowUp: 'UP',
      arrowDown: 'DOWN',
      arrowLeft: 'LEFT',
      arrowRight: 'RIGHT',
      interact: 'E',
      enter: 'ENTER',
      attack: 'Z',
      space: 'SPACE',
      dash: 'SHIFT',
      parry: 'X',
      synergy: 'C',
      esc: 'ESC',
    });

    // Película 35mm contínua (grain 12fps + riscos + vinheta + flicker)
    this.filmOverlay = attachFilmOverlay(this);

    // HUD Vintage Superior (faixa creme + objetivo + cartas de vida)
    this.createVintageHud();

    this.input.keyboard.on('keydown-ESC', () => this.togglePauseMenu());

    this.events.once('shutdown', () => {
      VintageAudio.stop();
      this.filmOverlay?.destroy?.();
      this.clearStage();
    });

    // Inicia o fluxo do Episódio 1
    this.runEpisodeFlow(this.startSceneIdx);
  }

  createVintageHud() {
    const d = 12500;
    this.hudBar = this.add.rectangle(GAME_WIDTH / 2, 12, GAME_WIDTH - 12, 18, 0xf7ebd2, 0.94)
      .setStrokeStyle(2, CUP_PALETTE.INK_HEX, 1).setScrollFactor(0).setDepth(d);
    this.hudObjText = this.add.text(14, 12, 'ACE & ASHE — EPISÓDIO 1 (1960)', {
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold', color: '#1c120c',
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(d + 1);
    this.hudRightText = this.add.text(GAME_WIDTH - 14, 12, '[ESC] Cenas', {
      fontFamily: 'Georgia, serif', fontSize: '8px', fontStyle: 'bold', color: '#a62626',
    }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(d + 1);

    this.promptBg = this.add.rectangle(GAME_WIDTH / 2, 224, 240, 18, 0x1c120c, 0.88)
      .setStrokeStyle(1.5, 0xf7ebd2, 1).setScrollFactor(0).setDepth(d).setVisible(false);
    this.promptTxt = this.add.text(GAME_WIDTH / 2, 224, '', {
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold', color: '#f7ebd2',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 1).setVisible(false);
  }

  setObjective(text, rightText = '[ESC] Cenas') {
    this.hudObjText?.setText(text);
    this.hudRightText?.setText(rightText);
  }

  setPrompt(text) {
    if (!text) {
      this.promptBg?.setVisible(false);
      this.promptTxt?.setVisible(false);
    } else {
      this.promptBg?.setVisible(true);
      this.promptTxt?.setText(text).setVisible(true);
    }
  }

  addObj(obj, depth = 10) {
    if (obj?.setDepth) obj.setDepth(depth);
    this.stageGroup.push(obj);
    return obj;
  }

  clearStage() {
    this.activeLoop = null;
    this.setPrompt(null);
    this.stageGroup.forEach((o) => {
      this.tweens?.killTweensOf?.(o);
      o?.destroy?.();
    });
    this.stageGroup = [];
  }

  getMoveInput() {
    let dx = 0;
    let dy = 0;
    if (this.keys.left.isDown || this.keys.arrowLeft.isDown) dx -= 1;
    if (this.keys.right.isDown || this.keys.arrowRight.isDown) dx += 1;
    if (this.keys.up.isDown || this.keys.arrowUp.isDown) dy -= 1;
    if (this.keys.down.isDown || this.keys.arrowDown.isDown) dy += 1;
    return { dx, dy };
  }

  justPressedConfirm() {
    return (
      Phaser.Input.Keyboard.JustDown(this.keys.interact) ||
      Phaser.Input.Keyboard.JustDown(this.keys.enter) ||
      Phaser.Input.Keyboard.JustDown(this.keys.space) ||
      GamepadSystem.justPressed('confirm')
    );
  }

  justPressedAttack() {
    return (
      Phaser.Input.Keyboard.JustDown(this.keys.attack) ||
      Phaser.Input.Keyboard.JustDown(this.keys.space) ||
      GamepadSystem.justPressed('attack')
    );
  }

  justPressedParry() {
    return (
      Phaser.Input.Keyboard.JustDown(this.keys.parry) ||
      Phaser.Input.Keyboard.JustDown(this.keys.dash) ||
      GamepadSystem.justPressed('special')
    );
  }

  update(time, delta) {
    if (this.isPaused) return;
    if (this.activeLoop) {
      this.activeLoop(time, delta / 1000);
    }
  }

  showToast(msg, color = '#a62626') {
    const bg = this.add.rectangle(GAME_WIDTH / 2, 34, Math.min(380, msg.length * 6 + 24), 18, 0xf7ebd2, 0.96)
      .setStrokeStyle(2, CUP_PALETTE.INK_HEX, 1).setScrollFactor(0).setDepth(13200);
    const tx = this.add.text(GAME_WIDTH / 2, 34, msg, {
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold', color,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(13201);
    this.time.delayedCall(2100, () => {
      bg.destroy();
      tx.destroy();
    });
  }

  // ===========================================================================
  // ORQUESTRADOR DO EPISÓDIO 1 (CENAS 1 A 8)
  // ===========================================================================
  async runEpisodeFlow(fromScene = 1) {
    const scenes = [
      () => this.playCena1QuedaEJantar(),
      () => this.playCena2DiasDeSol(),
      () => this.playCena3VigilanteAnonimo(),
      () => this.playCena4LuzDoAbajur(),
      () => this.playCena5PromessaQuebrada(),
      () => this.playCena6TeatroVeludo(),
      () => this.playCena7QuedaDaMascara(),
      () => this.playCena8AlertaLaranja(),
    ];

    if (fromScene === 1) {
      VintageAudio.playMood('ballad');
      await showTitleCard(
        this,
        'GUERRA CIVIL NO MULTIVERSO — DLC ESPECIAL',
        'ACE & ASHE\nEPISÓDIO 1: O IMPÉRIO DE GIUSEPPE',
        'Roteiro por Marcos Fernandes • LegoVerso, 1960',
        2400
      );
    }

    for (let i = Math.max(0, fromScene - 1); i < scenes.length; i++) {
      if (!this.sys?.isActive?.()) return;
      await scenes[i]();
    }

    if (this.sys?.isActive?.()) {
      this.showEpisodeCompleteOverlay();
    }
  }

  // ===========================================================================
  // CENA 1 — A QUEDA E O JANTAR (GAMEPLAY 1 + GAMEPLAY 2)
  // ===========================================================================
  async playCena1QuedaEJantar() {
    this.clearStage();
    VintageAudio.playMood('sunny');
    await showTitleCard(this, 'CENA 1', 'A QUEDA E O JANTAR', 'Fazenda da Estrada Norte — Fim de Tarde, 1960', 1400);

    this.addObj(this.add.image(0, 0, 'bg_cup_fazenda_tarde').setOrigin(0, 0), 0);

    // Pás do moinho girando
    const blades = this.addObj(this.add.graphics(), 4);
    blades.setPosition(70, 62);
    blades.lineStyle(3, CUP_PALETTE.INK_HEX, 1);
    blades.lineBetween(-24, 0, 24, 0);
    blades.lineBetween(0, -24, 0, 24);
    this.tweens.add({ targets: blades, angle: 360, duration: 5200, repeat: -1 });

    // Flores esmagadas, Baú na varanda e Porta da Cozinha
    const flowers = this.addObj(this.add.circle(118, 178, 8, 0xffdf78, 0.9).setStrokeStyle(1.5, CUP_PALETTE.INK_HEX), 5);
    const bau = this.addObj(this.add.sprite(268, 144, 'cup_bau_manopla'), 6);
    const doorZone = { x: 324, y: 138 };

    // Portal rasga o ar e cospe Ace no gramado!
    const portal = this.addObj(this.add.ellipse(118, 108, 12, 42, 0x5ce1e6, 0.9).setStrokeStyle(2, 0xd080ff), 8);
    const ace = this.addObj(this.add.sprite(118, 112, 'cup_ace_manopla').setScale(0.85), 10);
    await new Promise((res) => {
      this.tweens.add({
        targets: ace,
        y: 174,
        angle: 360,
        duration: 480,
        ease: 'Bounce.easeOut',
        onComplete: () => {
          ace.setAngle(0);
          portal.destroy();
          res();
        },
      });
    });
    applyIdleBounce(this, ace, 320, 0.05);
    await showVintageDialog(this, SCRIPT.CENA1_QUEDA);

    // GAMEPLAY 1 — Exploração do quintal
    let hasManopla = true;
    this.setObjective('CENA 1: Guarde a Manopla no baú da varanda e entre na cozinha');

    await new Promise((resolve) => {
      let busy = false;
      this.activeLoop = (_t, dt) => {
        if (busy) return;
        const { dx, dy } = this.getMoveInput();
        ace.x = Phaser.Math.Clamp(ace.x + dx * 95 * dt, 26, 396);
        ace.y = Phaser.Math.Clamp(ace.y + dy * 80 * dt, 136, 212);
        if (dx !== 0) ace.setFlipX(dx < 0);

        const distBau = Phaser.Math.Distance.Between(ace.x, ace.y, bau.x, bau.y);
        const distDoor = Phaser.Math.Distance.Between(ace.x, ace.y, doorZone.x, doorZone.y);
        const distFlw = Phaser.Math.Distance.Between(ace.x, ace.y, flowers.x, flowers.y);
        const distMill = Phaser.Math.Distance.Between(ace.x, ace.y, 70, 138);

        if (distBau < 34 && hasManopla) {
          this.setPrompt('[E] Trancar a Manopla no Baú');
          if (this.justPressedConfirm()) {
            busy = true;
            hasManopla = false;
            ace.setTexture('cup_ace_casual');
            VintageAudio.playParry();
            showVintageDialog(this, SCRIPT.CENA1_BAU_MANOPLA).then(() => {
              this.setObjective('CENA 1: Entre pela porta da cozinha');
              busy = false;
            });
          }
        } else if (distDoor < 34) {
          this.setPrompt('[E] Abrir porta da cozinha');
          if (this.justPressedConfirm()) {
            busy = true;
            if (hasManopla) {
              showVintageDialog(this, SCRIPT.CENA1_PORTA_COM_MANOPLA).then(() => { busy = false; });
            } else {
              this.activeLoop = null;
              this.setPrompt(null);
              resolve();
            }
          }
        } else if (distFlw < 26) {
          this.setPrompt('[E] Examinar flores plásticas');
          if (this.justPressedConfirm()) {
            busy = true;
            showVintageDialog(this, SCRIPT.CENA1_FLORES).then(() => { busy = false; });
          }
        } else if (distMill < 34) {
          this.setPrompt('[E] Olhar o moinho');
          if (this.justPressedConfirm()) {
            busy = true;
            showVintageDialog(this, SCRIPT.CENA1_MOINHO).then(() => { busy = false; });
          }
        } else {
          this.setPrompt(null);
        }
      };
    });

    // Transição Iris Wipe para a Cozinha!
    await irisWipe(this, 'close', 360);
    this.clearStage();
    VintageAudio.playMood('ballad');
    this.addObj(this.add.image(0, 0, 'bg_cup_cozinha').setOrigin(0, 0), 0);

    const ashe = this.addObj(this.add.sprite(116, 152, 'cup_ashe_farm').setScale(0.95), 10);
    const aceIn = this.addObj(this.add.sprite(336, 160, 'cup_ace_casual').setScale(0.95).setFlipX(true), 10);
    applyIdleBounce(this, ashe, 380, 0.04);
    applyIdleBounce(this, aceIn, 380, 0.04);
    await irisWipe(this, 'open', 360);

    await showVintageDialog(this, SCRIPT.CENA1_COZINHA_ENTRADA);

    // GAMEPLAY 2 — Dança na Cozinha (Minigame Rítmico Suave de 8 passos)
    this.tweens.add({ targets: ashe, x: 196, y: 170, duration: 420 });
    this.tweens.add({ targets: aceIn, x: 230, y: 170, duration: 420 });
    await this.playDanceRhythmMinigame(aceIn, ashe);
    await showVintageDialog(this, SCRIPT.CENA1_POS_DANCA);
    await irisWipe(this, 'close', 380);
  }

  playDanceRhythmMinigame(ace, ashe) {
    this.setObjective('DANÇA NA COZINHA: Pressione as setas / WASD no ritmo!', 'Sem Game Over');
    return new Promise((resolve) => {
      const steps = [
        { dir: 'LEFT', label: '← / A', key: 'left', alt: 'arrowLeft' },
        { dir: 'RIGHT', label: '→ / D', key: 'right', alt: 'arrowRight' },
        { dir: 'UP', label: '↑ / W', key: 'up', alt: 'arrowUp' },
        { dir: 'DOWN', label: '↓ / S', key: 'down', alt: 'arrowDown' },
        { dir: 'LEFT', label: '← / A', key: 'left', alt: 'arrowLeft' },
        { dir: 'UP', label: '↑ / W', key: 'up', alt: 'arrowUp' },
        { dir: 'RIGHT', label: '→ / D', key: 'right', alt: 'arrowRight' },
        { dir: 'DOWN', label: '↓ / S', key: 'down', alt: 'arrowDown' },
      ];
      let idx = 0;
      const box = this.addObj(this.add.rectangle(GAME_WIDTH / 2, 62, 236, 44, 0xf7ebd2, 0.95)
        .setStrokeStyle(3, CUP_PALETTE.INK_HEX), 120);
      const label = this.addObj(this.add.text(GAME_WIDTH / 2, 54, '', {
        fontFamily: '"Arial Black", sans-serif', fontSize: '14px', color: '#a62626',
      }).setOrigin(0.5), 121);
      const prog = this.addObj(this.add.text(GAME_WIDTH / 2, 72, '', {
        fontFamily: 'Georgia, serif', fontSize: '9px', color: '#1c120c',
      }).setOrigin(0.5), 121);

      let timer = 0;
      const showStep = () => {
        if (idx >= steps.length) {
          this.activeLoop = null;
          [box, label, prog].forEach((o) => o.destroy());
          resolve();
          return;
        }
        timer = 2.4;
        label.setText(`PASSO ${idx + 1}/${steps.length}:  ${steps[idx].label}`);
        prog.setText('Acompanhe a balada no rádio...');
      };
      showStep();

      this.activeLoop = (_t, dt) => {
        timer -= dt;
        const cur = steps[idx];
        if (!cur) return;

        const pressedCorrect =
          Phaser.Input.Keyboard.JustDown(this.keys[cur.key]) ||
          Phaser.Input.Keyboard.JustDown(this.keys[cur.alt]);
        const pressedAnyWrong =
          !pressedCorrect &&
          (Phaser.Input.Keyboard.JustDown(this.keys.left) ||
            Phaser.Input.Keyboard.JustDown(this.keys.right) ||
            Phaser.Input.Keyboard.JustDown(this.keys.up) ||
            Phaser.Input.Keyboard.JustDown(this.keys.down) ||
            Phaser.Input.Keyboard.JustDown(this.keys.arrowLeft) ||
            Phaser.Input.Keyboard.JustDown(this.keys.arrowRight) ||
            Phaser.Input.Keyboard.JustDown(this.keys.arrowUp) ||
            Phaser.Input.Keyboard.JustDown(this.keys.arrowDown));

        if (pressedCorrect) {
          VintageAudio.playParry();
          this.tweens.add({ targets: ashe, angle: 360, duration: 360, onComplete: () => ashe.setAngle(0) });
          this.showToast('Ashe: "Olha só quem andou treinando!"', '#2a7b88');
          idx += 1;
          showStep();
        } else if (pressedAnyWrong || timer <= 0) {
          VintageAudio.playHit();
          this.tweens.add({ targets: ace, x: ace.x + 6, yoyo: true, duration: 90 });
          this.showToast('Ace: "Pisei no pé dela por culpa tua, jogador!"', '#a62626');
          idx += 1;
          showStep();
        }
      };
    });
  }

  // ===========================================================================
  // CENA 2 — DIAS DE SOL NA ESTRADA NORTE (GAMEPLAY 3A, 3B, 3C)
  // ===========================================================================
  async playCena2DiasDeSol() {
    this.clearStage();
    VintageAudio.playMood('sunny');
    await showTitleCard(this, 'CENA 2', 'DIAS DE SOL NA ESTRADA NORTE', 'Fazenda & Avenida Central — Dias Depois', 1400);

    // 3A — Consertar a Cerca (Minigame Tátil)
    this.addObj(this.add.image(0, 0, 'bg_cup_fazenda_tarde').setOrigin(0, 0), 0);
    const ace = this.addObj(this.add.sprite(96, 184, 'cup_ace_casual').setScale(0.9), 10);
    const ashe = this.addObj(this.add.sprite(136, 184, 'cup_ashe_farm').setScale(0.9).setFlipX(true), 10);
    applyIdleBounce(this, ace, 300, 0.05);
    applyIdleBounce(this, ashe, 300, 0.05);
    await irisWipe(this, 'open', 320);

    await showVintageDialog(this, SCRIPT.CENA2_CERCA_INTRO);
    await this.playFenceHammerMinigame();
    await showVintageDialog(this, SCRIPT.CENA2_CERCA_FIM);

    // 3B — Exploração Livre na Avenida Central (1960)
    await irisWipe(this, 'close', 320);
    this.clearStage();
    this.addObj(this.add.image(0, 0, 'bg_cup_avenida_dia').setOrigin(0, 0), 0);

    const aceAv = this.addObj(this.add.sprite(56, 162, 'cup_ace_casual').setScale(0.85), 10);
    const asheAv = this.addObj(this.add.sprite(34, 164, 'cup_ashe_farm').setScale(0.85), 9);
    const jornaleiro = this.addObj(this.add.sprite(52, 134, 'cup_seu_antonio').setScale(0.75), 6);
    const policial = this.addObj(this.add.sprite(372, 136, 'cup_policial').setScale(0.75), 6);
    applyIdleBounce(this, aceAv, 310, 0.04);
    applyIdleBounce(this, asheAv, 310, 0.04);
    applyIdleBounce(this, jornaleiro, 420, 0.03);
    applyIdleBounce(this, policial, 460, 0.03);
    await irisWipe(this, 'open', 320);

    this.setObjective('AVENIDA 1960: Explore a rua e entre na Lanchonete do Seu Antônio');
    const jukeboxMoods = ['sunny', 'ballad', 'bigband'];
    let jukeIdx = 0;

    await new Promise((resolve) => {
      let busy = false;
      this.activeLoop = (_t, dt) => {
        if (busy) return;
        const { dx, dy } = this.getMoveInput();
        aceAv.x = Phaser.Math.Clamp(aceAv.x + dx * 95 * dt, 24, 402);
        aceAv.y = Phaser.Math.Clamp(aceAv.y + dy * 70 * dt, 134, 184);
        if (dx !== 0) aceAv.setFlipX(dx < 0);
        // Ashe caminha de mãos dadas logo ao lado!
        asheAv.x += (aceAv.x - (aceAv.flipX ? -22 : 22) - asheAv.x) * Math.min(1, dt * 6);
        asheAv.y += (aceAv.y - asheAv.y) * Math.min(1, dt * 6);
        asheAv.setFlipX(aceAv.flipX);

        if (Phaser.Math.Distance.Between(aceAv.x, aceAv.y, 52, 140) < 30) {
          this.setPrompt('[E] Conversar com o Jornaleiro');
          if (this.justPressedConfirm()) {
            busy = true;
            showVintageDialog(this, SCRIPT.CENA2_JORNALEIRO).then(() => { busy = false; });
          }
        } else if (Phaser.Math.Distance.Between(aceAv.x, aceAv.y, 160, 136) < 28) {
          this.setPrompt('[E] Trocar música na Jukebox');
          if (this.justPressedConfirm()) {
            jukeIdx = (jukeIdx + 1) % jukeboxMoods.length;
            VintageAudio.playMood(jukeboxMoods[jukeIdx]);
            this.showToast(`Jukebox tocando vinil: ${jukeboxMoods[jukeIdx].toUpperCase()}!`, '#2a7b88');
          }
        } else if (Phaser.Math.Distance.Between(aceAv.x, aceAv.y, 372, 140) < 34) {
          this.setPrompt('[E] Observar policiais na esquina');
          if (this.justPressedConfirm()) {
            busy = true;
            showVintageDialog(this, SCRIPT.CENA2_POLICIAIS).then(() => { busy = false; });
          }
        } else if (Phaser.Math.Distance.Between(aceAv.x, aceAv.y, 272, 136) < 36) {
          this.setPrompt('[E] Entrar na Lanchonete do Seu Antônio');
          if (this.justPressedConfirm()) {
            this.activeLoop = null;
            this.setPrompt(null);
            resolve();
          }
        } else {
          this.setPrompt(null);
        }
      };
    });

    // 3C — Balcão do Seu Antônio (Escolha do Milk-Shake + Entrada da Máfia)
    await irisWipe(this, 'close', 320);
    this.clearStage();
    this.addObj(this.add.image(0, 0, 'bg_cup_lanchonete').setOrigin(0, 0), 0);
    const ant = this.addObj(this.add.sprite(213, 98, 'cup_seu_antonio').setScale(0.95), 8);
    const aceB = this.addObj(this.add.sprite(168, 152, 'cup_ace_casual').setScale(0.95), 10);
    const asheB = this.addObj(this.add.sprite(256, 152, 'cup_ashe_farm').setScale(0.95).setFlipX(true), 10);
    applyIdleBounce(this, ant, 350, 0.04);
    applyIdleBounce(this, aceB, 350, 0.04);
    applyIdleBounce(this, asheB, 350, 0.04);
    await irisWipe(this, 'open', 320);

    const flavor = await this.showChoiceMenu('ESCOLHA O MILK-SHAKE PARA DIVIDIR COM ASHE:', [
      { id: 'morango', label: '1. MORANGO' },
      { id: 'chocolate', label: '2. CHOCOLATE' },
      { id: 'baunilha', label: '3. BAUNILHA' },
    ]);
    await showVintageDialog(this, [
      { speaker: 'Ashe', portrait: 'cup_ashe_farm', text: SCRIPT.CENA2_LANCHONETE_SABORES[flavor].reply },
    ]);

    // Mafiosos entram pela porta!
    const maf1 = this.addObj(this.add.sprite(56, 148, 'cup_mafioso').setScale(0.9), 11);
    const maf2 = this.addObj(this.add.sprite(92, 152, 'cup_mafioso').setScale(0.9), 11);
    applyIdleBounce(this, maf1, 400, 0.03);
    applyIdleBounce(this, maf2, 400, 0.03);
    VintageAudio.playMood('noir');
    await showVintageDialog(this, SCRIPT.CENA2_LANCHONETE_MAFIA);
    await irisWipe(this, 'close', 360);
  }

  playFenceHammerMinigame() {
    this.setObjective('CONSERTANDO A CERCA: Aperte [E / ESPAÇO] na zona verde! (0/3)');
    return new Promise((resolve) => {
      let nails = 0;
      const barBg = this.addObj(this.add.rectangle(GAME_WIDTH / 2, 62, 220, 22, 0xf7ebd2, 1)
        .setStrokeStyle(3, CUP_PALETTE.INK_HEX), 120);
      const sweet = this.addObj(this.add.rectangle(GAME_WIDTH / 2, 62, 46, 18, 0x58783e, 0.85), 121);
      const needle = this.addObj(this.add.rectangle(GAME_WIDTH / 2 - 90, 62, 6, 26, 0xa62626, 1)
        .setStrokeStyle(1.5, CUP_PALETTE.INK_HEX), 122);
      let dir = 1;

      this.activeLoop = (_t, dt) => {
        needle.x += dir * 210 * dt;
        if (needle.x > GAME_WIDTH / 2 + 100) dir = -1;
        if (needle.x < GAME_WIDTH / 2 - 100) dir = 1;

        if (this.justPressedConfirm()) {
          if (Math.abs(needle.x - sweet.x) <= 26) {
            nails += 1;
            VintageAudio.playParry();
            this.cameras.main.shake(90, 0.008);
            this.setObjective(`CONSERTANDO A CERCA: Pregos firmes (${nails}/3)`);
            if (nails >= 3) {
              this.activeLoop = null;
              [barBg, sweet, needle].forEach((o) => o.destroy());
              resolve();
            }
          } else {
            VintageAudio.playHit();
            this.showToast('Ashe: "Mais força, campeão — o vento derruba isso aí!"', '#a62626');
          }
        }
      };
    });
  }

  showChoiceMenu(title, options) {
    return new Promise((resolve) => {
      const d = 13100;
      const bg = this.add.rectangle(GAME_WIDTH / 2, 120, 290, 118, 0xf7ebd2, 0.98)
        .setStrokeStyle(3, CUP_PALETTE.INK_HEX).setScrollFactor(0).setDepth(d);
      const hdr = this.add.text(GAME_WIDTH / 2, 78, title, {
        fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold', color: '#a62626',
      }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 1);

      let sel = 0;
      const rows = options.map((opt, idx) =>
        this.add.text(GAME_WIDTH / 2, 102 + idx * 22, opt.label, {
          fontFamily: 'Georgia, serif', fontSize: '11px', fontStyle: 'bold', color: '#1c120c',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 1).setInteractive({ useHandCursor: true })
          .on('pointerdown', () => finish(opt.id))
      );

      const refresh = () => {
        rows.forEach((r, i) => {
          r.setColor(i === sel ? '#a62626' : '#1c120c');
          r.setText((i === sel ? '▶ ' : '   ') + options[i].label);
        });
      };
      refresh();

      const onKey = (ev) => {
        if (ev.code === 'ArrowUp' || ev.code === 'KeyW') {
          sel = (sel - 1 + options.length) % options.length;
          refresh();
        } else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') {
          sel = (sel + 1) % options.length;
          refresh();
        } else if (['Enter', 'KeyE', 'Space'].includes(ev.code)) {
          finish(options[sel].id);
        }
      };

      const finish = (id) => {
        this.input.keyboard?.off('keydown', onKey);
        [bg, hdr, ...rows].forEach((o) => o.destroy());
        resolve(id);
      };
      this.input.keyboard?.on('keydown', onKey);
    });
  }

  // ===========================================================================
  // CENA 3 — O VIGILANTE ANÔNIMO (GAMEPLAY 4, 5 E 6)
  // ===========================================================================
  async playCena3VigilanteAnonimo() {
    this.clearStage();
    VintageAudio.playMood('noir');
    await showTitleCard(this, 'CENA 3', 'O VIGILANTE ANÔNIMO', 'Telhados & Beco da Lanchonete — Noite Chuvosa', 1400);

    // GAMEPLAY 4 — Patrulha nos Telhados (Furtividade Curta)
    this.addObj(this.add.image(0, 0, 'bg_cup_telhados_noite').setOrigin(0, 0), 0);
    const ace = this.addObj(this.add.sprite(34, 172, 'cup_ace_vigilante').setScale(0.82), 10);
    applyIdleBounce(this, ace, 320, 0.04);

    // Cones de luz dos postes/policiais oscilando
    const cones = [
      this.addObj(this.add.circle(135, 168, 28, 0xffe58f, 0.28).setStrokeStyle(1.5, 0xffe58f), 4),
      this.addObj(this.add.circle(255, 182, 30, 0xffe58f, 0.28).setStrokeStyle(1.5, 0xffe58f), 4),
    ];
    const exitMark = this.addObj(this.add.rectangle(392, 174, 24, 34, 0x5ce1e6, 0.35).setStrokeStyle(2, 0x5ce1e6), 5);
    await irisWipe(this, 'open', 320);

    await showVintageDialog(this, SCRIPT.CENA3_TELHADOS_INTRO);
    this.setObjective('PATRULHA NOS TELHADOS: Desvie dos cones de luz até o beco (→)');

    await new Promise((resolve) => {
      let t = 0;
      this.activeLoop = (_time, dt) => {
        t += dt;
        cones[0].y = 168 + Math.sin(t * 2.1) * 30;
        cones[1].y = 176 + Math.cos(t * 2.4) * 32;
        const { dx, dy } = this.getMoveInput();
        ace.x = Phaser.Math.Clamp(ace.x + dx * 105 * dt, 22, 404);
        ace.y = Phaser.Math.Clamp(ace.y + dy * 88 * dt, 134, 214);
        if (dx !== 0) ace.setFlipX(dx < 0);

        for (const c of cones) {
          if (Phaser.Math.Distance.Between(ace.x, ace.y, c.x, c.y) < 28) {
            VintageAudio.playHit();
            this.showToast('Luz policial! Voltando para a sombra...', '#a62626');
            ace.setPosition(34, 172);
          }
        }
        if (Phaser.Math.Distance.Between(ace.x, ace.y, exitMark.x, exitMark.y) < 28) {
          this.activeLoop = null;
          resolve();
        }
      };
    });

    // GAMEPLAY 5 — Combate no Beco (Ação Tática sem Manopla + Parry Rosa no Donato!)
    await irisWipe(this, 'close', 280);
    this.clearStage();
    this.addObj(this.add.image(0, 0, 'bg_cup_telhados_noite').setOrigin(0, 0), 0);
    this.addObj(this.add.sprite(52, 152, 'cup_seu_antonio').setScale(0.78), 6);
    const aceF = this.addObj(this.add.sprite(108, 176, 'cup_ace_vigilante').setScale(0.88), 10);
    const donato = this.addObj(this.add.sprite(336, 176, 'cup_donato').setScale(0.95).setFlipX(true), 10);
    const cap1 = this.addObj(this.add.sprite(262, 150, 'cup_mafioso').setScale(0.84), 9);
    const cap2 = this.addObj(this.add.sprite(268, 200, 'cup_mafioso').setScale(0.84), 9);
    const crate = this.addObj(this.add.sprite(178, 154, 'cup_crate'), 7);
    applyIdleBounce(this, aceF, 260, 0.05);
    applyIdleBounce(this, donato, 260, 0.05);
    await irisWipe(this, 'open', 280);

    await showVintageDialog(this, SCRIPT.CENA3_BECO_INTRO);
    VintageAudio.playMood('bigband');
    await this.playAlleyCombat(aceF, donato, [cap1, cap2], crate);

    VintageAudio.playMood('noir');
    await showVintageDialog(this, SCRIPT.CENA3_BECO_POS);

    // GAMEPLAY 6 — Fuga dos Flashes (20 segundos!)
    await this.playFlashEscapeMinigame();
    await irisWipe(this, 'close', 320);
  }

  playAlleyCombat(ace, donato, minions, crate) {
    this.setObjective('BECO: [Z/Espaço] Soco  •  [X/Shift] Parry Rosa  •  [E] Caixa', 'HP Ace: 5/5');
    return new Promise((resolve) => {
      let aceHp = 5;
      let invuln = 0;
      let atkCd = 0;
      let crateAvailable = true;
      const enemies = [
        ...minions.map((s) => ({ s, hp: 3, maxHp: 3, isBoss: false, atkTimer: 1.5, pinkTelegraph: false })),
        { s: donato, hp: 7, maxHp: 7, isBoss: true, atkTimer: 2.2, pinkTelegraph: false },
      ];

      const bossBarBg = this.addObj(this.add.rectangle(GAME_WIDTH / 2, 224, 200, 10, 0x1c120c, 0.9), 120);
      const bossBar = this.addObj(this.add.rectangle(GAME_WIDTH / 2 - 98, 224, 196, 6, 0xa62626, 1).setOrigin(0, 0.5), 121);

      this.activeLoop = (_t, dt) => {
        invuln = Math.max(0, invuln - dt);
        atkCd = Math.max(0, atkCd - dt);

        const { dx, dy } = this.getMoveInput();
        ace.x = Phaser.Math.Clamp(ace.x + dx * 125 * dt, 26, 400);
        ace.y = Phaser.Math.Clamp(ace.y + dy * 98 * dt, 134, 212);
        if (dx !== 0) ace.setFlipX(dx < 0);

        // Arremessar caixa de refrigerante
        if (crateAvailable && Phaser.Math.Distance.Between(ace.x, ace.y, crate.x, crate.y) < 30 && Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
          crateAvailable = false;
          crate.setVisible(false);
          VintageAudio.playParry();
          enemies.forEach((e) => {
            if (e.hp > 0) {
              e.hp = Math.max(0, e.hp - 2);
              e.s.setTint(0xff52a8);
              this.time.delayedCall(160, () => e.s.active && e.s.clearTint());
            }
          });
          this.showToast('Caixa de refrigerante na cabeça da máfia!', '#2a7b88');
        }

        // Ataque corpo a corpo do Ace
        if (atkCd <= 0 && this.justPressedAttack()) {
          atkCd = 0.28;
          const punch = this.add.circle(ace.x + (ace.flipX ? -22 : 22), ace.y, 12, 0xfff5dc, 0.7);
          this.time.delayedCall(110, () => punch.destroy());
          enemies.forEach((e) => {
            if (e.hp > 0 && Phaser.Math.Distance.Between(punch.x, punch.y, e.s.x, e.s.y) < 34) {
              e.hp -= 1;
              VintageAudio.playHit();
              e.s.setTint(0xffdf78);
              this.time.delayedCall(120, () => e.s.active && e.s.clearTint());
            }
          });
        }

        // Parry Rosa (Cuphead style!) contra estocada do Donato
        if (this.justPressedParry()) {
          const boss = enemies.find((e) => e.isBoss && e.hp > 0);
          if (boss && boss.pinkTelegraph && Phaser.Math.Distance.Between(ace.x, ace.y, boss.s.x, boss.s.y) < 62) {
            boss.pinkTelegraph = false;
            boss.s.clearTint();
            boss.hp = Math.max(0, boss.hp - 2);
            VintageAudio.playParry();
            this.cameras.main.flash(120, 255, 82, 168);
            this.showToast('PARRY! Contra-ataque perfeito no Donato!', '#ff52a8');
          }
        }

        // IA dos inimigos
        let aliveCount = 0;
        enemies.forEach((e) => {
          if (e.hp <= 0) {
            e.s.setVisible(false);
            return;
          }
          aliveCount += 1;
          const dist = Phaser.Math.Distance.Between(e.s.x, e.s.y, ace.x, ace.y);
          const spd = e.isBoss ? 52 : 42;
          if (dist > 26) {
            e.s.x += ((ace.x - e.s.x) / dist) * spd * dt;
            e.s.y += ((ace.y - e.s.y) / dist) * spd * dt;
            e.s.setFlipX(ace.x < e.s.x);
          }
          e.atkTimer -= dt;
          if (e.isBoss && e.atkTimer < 0.65 && !e.pinkTelegraph) {
            e.pinkTelegraph = true;
            e.s.setTint(CUP_PALETTE.PINK_PARRY_HEX);
            this.showToast('BRILHO ROSA! Aperte [X/Shift] para Parry!', '#ff52a8');
          }
          if (e.atkTimer <= 0) {
            e.atkTimer = e.isBoss ? 2.6 : 2.1;
            e.pinkTelegraph = false;
            e.s.clearTint();
            if (dist < 38 && invuln <= 0) {
              aceHp = Math.max(1, aceHp - 1);
              invuln = 0.9;
              VintageAudio.playHit();
              this.cameras.main.shake(120, 0.012);
              this.hudRightText.setText(`HP Ace: ${aceHp}/5`);
            }
          }
        });

        const boss = enemies.find((e) => e.isBoss);
        bossBar.width = Math.max(0, (boss.hp / boss.maxHp) * 196);

        if (aliveCount === 0) {
          this.activeLoop = null;
          bossBarBg.destroy();
          bossBar.destroy();
          resolve();
        }
      };
    });
  }

  playFlashEscapeMinigame() {
    this.clearStage();
    this.addObj(this.add.image(0, 0, 'bg_cup_telhados_noite').setOrigin(0, 0), 0);
    const ace = this.addObj(this.add.sprite(74, 174, 'cup_ace_vigilante').setScale(0.84), 10);
    applyIdleBounce(this, ace, 200, 0.06);

    return new Promise((resolve) => {
      let timeLeft = 14; // Ágil e empolgante!
      let spawnCd = 0.6;
      const flashes = [];

      this.activeLoop = (_t, dt) => {
        timeLeft -= dt;
        this.setObjective('FUGA DOS FLASHES: Desvie das câmeras e viaturas!', `${Math.max(0, timeLeft).toFixed(1)}s`);
        const { dx, dy } = this.getMoveInput();
        ace.x = Phaser.Math.Clamp(ace.x + dx * 135 * dt, 24, 398);
        ace.y = Phaser.Math.Clamp(ace.y + dy * 115 * dt, 134, 214);

        spawnCd -= dt;
        if (spawnCd <= 0) {
          spawnCd = 0.75;
          const fy = Phaser.Math.Between(140, 210);
          const f = this.addObj(this.add.circle(440, fy, 16, 0xfff8c4, 0.55).setStrokeStyle(2, 0xffffff), 9);
          flashes.push(f);
        }

        for (let i = flashes.length - 1; i >= 0; i--) {
          const f = flashes[i];
          f.x -= 175 * dt;
          if (Phaser.Math.Distance.Between(f.x, f.y, ace.x, ace.y) < 24) {
            VintageAudio.playFlash();
            this.cameras.main.flash(140, 255, 255, 230);
            this.showToast('Ace: "Borrada! Essa não serve nem pra última página!"', '#a62626');
            f.destroy();
            flashes.splice(i, 1);
          } else if (f.x < -20) {
            f.destroy();
            flashes.splice(i, 1);
          }
        }

        if (timeLeft <= 0) {
          this.activeLoop = null;
          resolve();
        }
      };
    });
  }

  // ===========================================================================
  // CENA 4 — SEGREDOS À LUZ DO ABAJUR (GAMEPLAY 7 — NA PONTA DOS PÉS)
  // ===========================================================================
  async playCena4LuzDoAbajur() {
    this.clearStage();
    VintageAudio.playMood('ballad');
    await showTitleCard(this, 'CENA 4', 'SEGREDOS À LUZ DO ABAJUR', 'Cozinha da Fazenda — Madrugada', 1350);

    const bg = this.addObj(this.add.image(0, 0, 'bg_cup_cozinha_abajur').setOrigin(0, 0), 0);
    const ace = this.addObj(this.add.sprite(366, 178, 'cup_ace_casual').setScale(0.9).setFlipX(true), 10);
    applyIdleBounce(this, ace, 460, 0.03);

    // Tábuas soltas discretamente marcadas no piso
    const creaks = [
      this.addObj(this.add.rectangle(280, 176, 30, 14, 0xd99b26, 0.25).setStrokeStyle(1, 0xf7ebd2, 0.4), 3),
      this.addObj(this.add.rectangle(196, 194, 30, 14, 0xd99b26, 0.25).setStrokeStyle(1, 0xf7ebd2, 0.4), 3),
    ];
    const sink = { x: 82, y: 152 };
    await irisWipe(this, 'open', 320);

    this.setObjective('NA PONTA DOS PÉS: Chegue à pia sem pisar nas tábuas soltas');
    await new Promise((resolve) => {
      let creaked = false;
      this.activeLoop = (_t, dt) => {
        const { dx, dy } = this.getMoveInput();
        ace.x = Phaser.Math.Clamp(ace.x + dx * 64 * dt, 44, 390);
        ace.y = Phaser.Math.Clamp(ace.y + dy * 58 * dt, 144, 212);
        if (dx !== 0) ace.setFlipX(dx < 0);

        creaks.forEach((c) => {
          if (!creaked && Phaser.Math.Distance.Between(ace.x, ace.y, c.x, c.y) < 18) {
            creaked = true;
            VintageAudio.playHit();
            this.showToast('*CREEEAK!* Uma tábua rangeu no escuro...', '#a62626');
          }
        });

        if (Phaser.Math.Distance.Between(ace.x, ace.y, sink.x, sink.y) < 34) {
          this.setPrompt('[E] Abrir a torneira para lavar o corte');
          if (this.justPressedConfirm()) {
            this.activeLoop = null;
            this.setPrompt(null);
            resolve();
          }
        } else {
          this.setPrompt(null);
        }
      };
    });

    // Virada narrativa: a luz acende subitamente! Ashe já estava esperando!
    this.cameras.main.flash(220, 255, 240, 190);
    bg.setTexture('bg_cup_cozinha');
    const ashe = this.addObj(this.add.sprite(322, 168, 'cup_ashe_farm').setScale(0.92).setFlipX(true), 10);
    applyIdleBounce(this, ashe, 380, 0.03);
    await showVintageDialog(this, SCRIPT.CENA4_ABAJUR_DIALOGO);
    await irisWipe(this, 'close', 360);
  }

  // ===========================================================================
  // CENA 5 — A PROMESSA QUEBRADA (GAMEPLAY 8 — SAÍDA SILENCIOSA)
  // ===========================================================================
  async playCena5PromessaQuebrada() {
    this.clearStage();
    VintageAudio.playMood('noir');
    await showTitleCard(this, 'CENA 5', 'A PROMESSA QUEBRADA', 'Quarto & Varanda — Noite Seguinte (Madrugada)', 1400);

    this.addObj(this.add.image(0, 0, 'bg_cup_quarto_varanda').setOrigin(0, 0), 0);
    const asheSleep = this.addObj(this.add.sprite(66, 152, 'cup_ashe_farm').setScale(0.72).setAngle(-90), 6);
    const ace = this.addObj(this.add.sprite(134, 168, 'cup_ace_casual').setScale(0.86), 10);
    const chair = this.addObj(this.add.rectangle(232, 148, 22, 22, 0x3b2a20, 1).setStrokeStyle(1.5, 0xf7ebd2), 5);
    const dagger = this.addObj(this.add.circle(384, 162, 6, 0xe62e3d, 1).setStrokeStyle(1.5, 0xffffff), 8);
    applyIdleBounce(this, ace, 440, 0.03);
    await irisWipe(this, 'open', 320);

    let readTicket = false;
    let tucked = false;
    this.setObjective('MADRUGADA: Verifique a rosa cravada na porteira (→)');

    await new Promise((resolve) => {
      let busy = false;
      this.activeLoop = (_t, dt) => {
        if (busy) return;
        const { dx, dy } = this.getMoveInput();
        ace.x = Phaser.Math.Clamp(ace.x + dx * 72 * dt, 34, 396);
        ace.y = Phaser.Math.Clamp(ace.y + dy * 64 * dt, 134, 210);
        if (dx !== 0) ace.setFlipX(dx < 0);

        if (!tucked && Phaser.Math.Distance.Between(ace.x, ace.y, asheSleep.x + 28, asheSleep.y + 10) < 34) {
          this.setPrompt('[E] Ajeitar o cobertor sobre Ashe (opcional)');
          if (this.justPressedConfirm()) {
            busy = true;
            tucked = true;
            showVintageDialog(this, SCRIPT.CENA5_COBERTOR).then(() => { busy = false; });
          }
        } else if (!readTicket && Phaser.Math.Distance.Between(ace.x, ace.y, dagger.x, dagger.y) < 34) {
          this.setPrompt('[E] Arrancar a adaga e ler o ingresso de veludo');
          if (this.justPressedConfirm()) {
            busy = true;
            readTicket = true;
            dagger.setVisible(false);
            showVintageDialog(this, SCRIPT.CENA5_INGRESSO).then(() => {
              this.setObjective('VOLTE À VARANDA: Vista o sobretudo na cadeira e quebre a promessa');
              busy = false;
            });
          }
        } else if (readTicket && Phaser.Math.Distance.Between(ace.x, ace.y, chair.x, chair.y) < 34) {
          this.setPrompt('[E] Vestir o sobretudo e deixar o ingresso na mesa');
          if (this.justPressedConfirm()) {
            busy = true;
            ace.setTexture('cup_ace_vigilante');
            this.activeLoop = null;
            this.setPrompt(null);
            showVintageDialog(this, SCRIPT.CENA5_PARTIDA).then(resolve);
          }
        } else {
          this.setPrompt(null);
        }
      };
    });

    await irisWipe(this, 'close', 380);
  }

  // ===========================================================================
  // CENA 6 — O ESPETÁCULO NO TEATRO VELUDO (GAMEPLAY 9 + CHEFE GIUSEPPE GP 10)
  // ===========================================================================
  async playCena6TeatroVeludo() {
    this.clearStage();
    VintageAudio.playMood('noir');
    await showTitleCard(this, 'CENA 6', 'O ESPETÁCULO NO TEATRO VELUDO', 'Q.G. de Giuseppe — Luz, Câmera... Porrada!', 1500);

    // GAMEPLAY 9 — Descida pelas Vigas (Cortar 2 cordas de contrapeso)
    this.addObj(this.add.image(0, 0, 'bg_cup_teatro_veludo').setOrigin(0, 0), 0);
    const beam = this.addObj(this.add.rectangle(GAME_WIDTH / 2, 76, 360, 10, 0x3b3532, 1).setStrokeStyle(2, CUP_PALETTE.INK_HEX), 5);
    const rope1 = this.addObj(this.add.rectangle(148, 76, 8, 42, 0xd99b26, 1).setStrokeStyle(1.5, CUP_PALETTE.INK_HEX), 6);
    const rope2 = this.addObj(this.add.rectangle(292, 76, 8, 42, 0xd99b26, 1).setStrokeStyle(1.5, CUP_PALETTE.INK_HEX), 6);
    const ace = this.addObj(this.add.sprite(66, 62, 'cup_ace_vigilante').setScale(0.75), 10);
    await irisWipe(this, 'open', 320);

    this.setObjective('VIGAS DO TEATRO: Corte as duas cordas de contrapeso [E] (0/2)');
    let cut1 = false;
    let cut2 = false;
    await new Promise((resolve) => {
      this.activeLoop = (_t, dt) => {
        const { dx } = this.getMoveInput();
        ace.x = Phaser.Math.Clamp(ace.x + dx * 100 * dt, 48, 378);
        if (dx !== 0) ace.setFlipX(dx < 0);

        if (!cut1 && Math.abs(ace.x - rope1.x) < 22) {
          this.setPrompt('[E] Cortar corda de contrapeso 1');
          if (this.justPressedConfirm()) {
            cut1 = true;
            rope1.setVisible(false);
            VintageAudio.playParry();
            this.setObjective(`VIGAS DO TEATRO: Cordas cortadas (${(cut1 ? 1 : 0) + (cut2 ? 1 : 0)}/2)`);
          }
        } else if (!cut2 && Math.abs(ace.x - rope2.x) < 22) {
          this.setPrompt('[E] Cortar corda de contrapeso 2');
          if (this.justPressedConfirm()) {
            cut2 = true;
            rope2.setVisible(false);
            VintageAudio.playParry();
            this.setObjective(`VIGAS DO TEATRO: Cordas cortadas (${(cut1 ? 1 : 0) + (cut2 ? 1 : 0)}/2)`);
          }
        } else {
          this.setPrompt(null);
        }

        if (cut1 && cut2) {
          this.activeLoop = null;
          this.setPrompt(null);
          beam.destroy();
          resolve();
        }
      };
    });

    // Ace pousa no palco — Holofotes acendem — GIUSEPPE aparece!
    await new Promise((res) => {
      this.tweens.add({ targets: ace, x: 112, y: 176, scale: 0.9, duration: 480, ease: 'Cubic.easeOut', onComplete: res });
    });
    const giuseppe = this.addObj(this.add.sprite(312, 168, 'cup_giuseppe').setScale(1.0), 10);
    applyIdleBounce(this, ace, 260, 0.05);
    applyIdleBounce(this, giuseppe, 240, 0.06);

    await showVintageDialog(this, SCRIPT.CENA6_GIUSEPPE_INTRO);

    // GAMEPLAY 10 — Chefe Giuseppe (Fase 1 Solo -> 50% Ashe entra -> Fase 2 Dupla!)
    VintageAudio.playMood('bigband');
    await this.playGiuseppeBossBattle(ace, giuseppe);
    await irisWipe(this, 'close', 320);
  }

  playGiuseppeBossBattle(ace, giuseppe) {
    return new Promise((resolve) => {
      let bossHp = 18;
      const bossMax = 18;
      let aceHp = 6;
      let phase = 1;
      let invuln = 0;
      let atkCd = 0;
      let synergyCd = 0;
      let bossTimer = 1.6;
      let bossShield = false;
      let pausedForPhase2 = false;
      let asheSprite = null;

      const projectiles = [];
      const traps = [];

      const barBg = this.addObj(this.add.rectangle(GAME_WIDTH / 2, 224, 240, 12, 0x1c120c, 0.94)
        .setStrokeStyle(2, 0xf7ebd2), 120);
      const barFill = this.addObj(this.add.rectangle(GAME_WIDTH / 2 - 118, 224, 236, 8, 0xa62626, 1)
        .setOrigin(0, 0.5), 121);
      const barLbl = this.addObj(this.add.text(GAME_WIDTH / 2, 212, 'GIUSEPPE — O REI DO TEATRO VELUDO', {
        fontFamily: 'Georgia, serif', fontSize: '8px', fontStyle: 'bold', color: '#ffe58f',
      }).setOrigin(0.5), 122);

      this.setObjective('FASE 1: [Z/Espaço] Soco  •  [X/Shift] Parry Rosa', `HP Ace: ${aceHp}/6`);

      this.activeLoop = (_t, dt) => {
        if (pausedForPhase2) return;
        invuln = Math.max(0, invuln - dt);
        atkCd = Math.max(0, atkCd - dt);
        synergyCd = Math.max(0, synergyCd - dt);

        const { dx, dy } = this.getMoveInput();
        ace.x = Phaser.Math.Clamp(ace.x + dx * 135 * dt, 34, 392);
        ace.y = Phaser.Math.Clamp(ace.y + dy * 105 * dt, 136, 206);
        if (dx !== 0) ace.setFlipX(dx < 0);

        // Ataque do Ace
        if (atkCd <= 0 && this.justPressedAttack()) {
          atkCd = 0.26;
          const punch = this.add.circle(ace.x + (ace.flipX ? -24 : 24), ace.y, 13, 0xfff5dc, 0.75);
          this.time.delayedCall(100, () => punch.destroy());
          if (Phaser.Math.Distance.Between(punch.x, punch.y, giuseppe.x, giuseppe.y) < 44) {
            if (bossShield) {
              this.showToast('Cajado bloqueando! Aperte [C] para Ashe quebrar a guarda!', '#ff52a8');
            } else {
              bossHp = Math.max(0, bossHp - 1);
              VintageAudio.playHit();
              giuseppe.setTint(0xffe58f);
              this.time.delayedCall(100, () => giuseppe.active && giuseppe.clearTint());
            }
          }
        }

        // Sinergia de Casal (Fase 2 — [C] / [E])
        if (phase === 2 && synergyCd <= 0 && (Phaser.Input.Keyboard.JustDown(this.keys.synergy) || Phaser.Input.Keyboard.JustDown(this.keys.interact))) {
          synergyCd = 2.5;
          bossShield = false;
          VintageAudio.playParry();
          const beam = this.add.line(0, 0, asheSprite.x, asheSprite.y - 4, giuseppe.x, giuseppe.y, 0xffe58f, 1)
            .setLineWidth(3).setOrigin(0, 0).setDepth(15);
          this.time.delayedCall(150, () => beam.destroy());
          bossHp = Math.max(0, bossHp - 2);
          giuseppe.setTint(0xff52a8);
          this.time.delayedCall(180, () => giuseppe.active && giuseppe.clearTint());
          this.showToast('SINERGIA DE CASAL! Disparo de cobertura da Ashe!', '#2a7b88');
        }

        // Parry Rosa nos projéteis rosa do Giuseppe!
        if (this.justPressedParry()) {
          for (let i = projectiles.length - 1; i >= 0; i--) {
            const p = projectiles[i];
            if (p.isPink && Phaser.Math.Distance.Between(ace.x, ace.y, p.spr.x, p.spr.y) < 38) {
              VintageAudio.playParry();
              this.cameras.main.flash(100, 255, 82, 168);
              bossHp = Math.max(0, bossHp - 2);
              p.spr.destroy();
              projectiles.splice(i, 1);
              this.showToast('PARRY ROSA! Devolveu o golpe no Giuseppe!', '#ff52a8');
            }
          }
        }

        // Transição 50% — Ashe entra atirando do camarote!
        if (phase === 1 && bossHp <= bossMax / 2) {
          pausedForPhase2 = true;
          phase = 2;
          projectiles.forEach((p) => p.spr.destroy());
          projectiles.length = 0;
          traps.forEach((t) => t.spr.destroy());
          traps.length = 0;

          this.cameras.main.flash(260, 255, 240, 180);
          VintageAudio.playParry();
          asheSprite = this.addObj(this.add.sprite(213, 52, 'cup_ashe_action').setScale(0.85), 11);
          this.tweens.add({
            targets: asheSprite,
            x: 72,
            y: 176,
            duration: 520,
            ease: 'Bounce.easeOut',
            onComplete: () => {
              applyIdleBounce(this, asheSprite, 250, 0.05);
              showVintageDialog(this, SCRIPT.CENA6_ASHE_ENTRADA).then(() => {
                this.setObjective('FASE 2: [C/E] Sinergia da Ashe (quebra guarda!) • [Z] Soco', `HP Ace: ${aceHp}/6`);
                pausedForPhase2 = false;
              });
            },
          });
          return;
        }

        // Padrão de ataques do Giuseppe
        bossTimer -= dt;
        if (bossTimer <= 0) {
          bossTimer = phase === 1 ? 1.55 : 1.25;
          const roll = Math.random();
          if (phase === 2 && roll < 0.35) {
            bossShield = true;
            giuseppe.setTint(0x9ca7c2);
            this.showToast('Giuseppe ergueu o cajado! Use [C/E] Sinergia da Ashe!', '#a62626');
          } else if (roll < 0.72) {
            // Dispara projétil (alterna normal e ROSA parryável!)
            const isPink = Math.random() < 0.5;
            const ang = Phaser.Math.Angle.Between(giuseppe.x, giuseppe.y, ace.x, ace.y);
            const spr = this.addObj(
              this.add.circle(giuseppe.x, giuseppe.y, isPink ? 9 : 7, isPink ? CUP_PALETTE.PINK_PARRY_HEX : 0xffe58f, 1)
                .setStrokeStyle(2, CUP_PALETTE.INK_HEX),
              12
            );
            projectiles.push({ spr, vx: Math.cos(ang) * 140, vy: Math.sin(ang) * 140, isPink });
          } else {
            // Alçapão no palco!
            const tx = Phaser.Math.Clamp(ace.x + Phaser.Math.Between(-24, 24), 50, 376);
            const ty = Phaser.Math.Clamp(ace.y, 146, 202);
            const spr = this.addObj(this.add.rectangle(tx, ty, 38, 16, 0xa62626, 0.45).setStrokeStyle(2, 0xffe58f), 4);
            traps.push({ spr, life: 1.4 });
          }
        }

        // Atualiza projéteis e alçapões
        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          p.spr.x += p.vx * dt;
          p.spr.y += p.vy * dt;
          if (invuln <= 0 && Phaser.Math.Distance.Between(p.spr.x, p.spr.y, ace.x, ace.y) < 18) {
            aceHp = Math.max(1, aceHp - 1);
            invuln = 0.85;
            VintageAudio.playHit();
            this.cameras.main.shake(100, 0.01);
            this.hudRightText.setText(`HP Ace: ${aceHp}/6`);
            p.spr.destroy();
            projectiles.splice(i, 1);
          } else if (p.spr.x < -20 || p.spr.x > GAME_WIDTH + 20 || p.spr.y < 100 || p.spr.y > GAME_HEIGHT + 20) {
            p.spr.destroy();
            projectiles.splice(i, 1);
          }
        }
        for (let i = traps.length - 1; i >= 0; i--) {
          traps[i].life -= dt;
          if (traps[i].life <= 0) {
            traps[i].spr.destroy();
            traps.splice(i, 1);
          }
        }

        barFill.width = Math.max(0, (bossHp / bossMax) * 236);
        if (bossHp <= 0) {
          this.activeLoop = null;
          projectiles.forEach((p) => p.spr.destroy());
          traps.forEach((t) => t.spr.destroy());
          [barBg, barFill, barLbl].forEach((o) => o.destroy());
          this.cameras.main.flash(350, 255, 220, 140);
          this.cameras.main.shake(300, 0.02);
          resolve();
        }
      };
    });
  }

  // ===========================================================================
  // CENA 7 — A QUEDA DA MÁSCARA (GAMEPLAY 11 — CÂMERA LENTA + JORNAL GIRATÓRIO)
  // ===========================================================================
  async playCena7QuedaDaMascara() {
    this.clearStage();
    VintageAudio.playMood('bigband');
    await showTitleCard(this, 'CENA 7', 'A QUEDA DA MÁSCARA', 'Avenida Principal — Explosão no Teatro Veludo', 1350);

    this.addObj(this.add.image(0, 0, 'bg_cup_telhados_noite').setOrigin(0, 0), 0);
    const ace = this.addObj(this.add.sprite(94, 178, 'cup_ace_vigilante').setScale(0.92), 10);
    const ashe = this.addObj(this.add.sprite(42, 182, 'cup_ashe_action').setScale(0.86), 9);
    const giu = this.addObj(this.add.sprite(312, 178, 'cup_giuseppe').setScale(0.95).setFlipX(true), 10);
    const fot = this.addObj(this.add.sprite(374, 152, 'cup_fotografo').setScale(0.82).setFlipX(true), 8);
    applyIdleBounce(this, ace, 260, 0.05);
    applyIdleBounce(this, ashe, 260, 0.05);
    await irisWipe(this, 'open', 300);

    await showVintageDialog(this, SCRIPT.CENA7_AVENIDA_PRE);

    // GAMEPLAY 11 — Interceptação em Câmera Lenta
    this.setObjective('CÂMERA LENTA! Aperte [E / ESPAÇO] quando o anel alinhar!');
    await new Promise((resolve) => {
      const ring = this.addObj(this.add.circle(giu.x, giu.y - 10, 48, 0x000000, 0).setStrokeStyle(3, 0xff52a8), 120);
      const target = this.addObj(this.add.circle(giu.x, giu.y - 10, 16, 0x000000, 0).setStrokeStyle(2, 0xffe58f), 119);
      let r = 48;
      this.activeLoop = (_t, dt) => {
        r -= 24 * dt;
        if (r < 10) r = 48;
        ring.setRadius(r);
        if (this.justPressedConfirm() || this.justPressedParry() || this.justPressedAttack()) {
          this.activeLoop = null;
          ring.destroy();
          target.destroy();
          resolve();
        }
      };
    });

    // Gancho final + explosão no alto arranca o cachecol e o chapéu!
    await new Promise((res) => {
      this.tweens.add({ targets: ace, x: giu.x - 36, duration: 240, ease: 'Cubic.easeOut', onComplete: res });
    });
    VintageAudio.playHit();
    this.cameras.main.flash(480, 255, 255, 255);
    this.cameras.main.shake(420, 0.028);
    giu.setAngle(90).setY(196);
    ace.setTexture('cup_ace_casual'); // Rosto totalmente descoberto!
    fot.setVisible(true);

    VintageAudio.stop();
    await new Promise((r) => this.time.delayedCall(900, r));
    // Chuva de flashes!
    for (let i = 0; i < 3; i++) {
      VintageAudio.playFlash();
      this.cameras.main.flash(140, 255, 255, 240);
      await new Promise((r) => this.time.delayedCall(260, r));
    }

    await showVintageDialog(this, SCRIPT.CENA7_QUEDA_MASCARA);

    // Capa giratória de jornal estilo Cuphead / Anos 60!
    VintageAudio.playMood('sunny');
    await showSpinningNewspaper(
      this,
      'ACE DERRUBA GIUSEPPE!',
      '"O herói misterioso revela o rosto na Avenida Central — nasce a Acemania!"'
    );
    await irisWipe(this, 'close', 380);
  }

  // ===========================================================================
  // CENA 8 — O ALERTA LARANJA (ESTAÇÃO DE CONTROLE — ESQUELETO DO ARQUITETO)
  // ===========================================================================
  async playCena8AlertaLaranja() {
    this.clearStage();
    VintageAudio.playMood('alert');
    await showTitleCard(this, 'CENA 8 — GANCHO', 'O ALERTA LARANJA', 'Estação de Controle (Esqueleto do Arquiteto)', 1400);

    this.addObj(this.add.image(0, 0, 'bg_cup_estacao_controle').setOrigin(0, 0), 0);
    const lipe = this.addObj(this.add.sprite(148, 168, 'cup_lipe').setScale(0.95), 10);
    const vigia = this.addObj(this.add.sprite(284, 162, 'cup_vigia').setScale(1.05).setFlipX(true), 10);
    applyIdleBounce(this, lipe, 380, 0.03);
    applyIdleBounce(this, vigia, 520, 0.025);
    await irisWipe(this, 'open', 360);

    this.setObjective('ESTAÇÃO DE CONTROLE: Monitorando LegoVerso 1960');
    await showVintageDialog(this, SCRIPT.CENA8_ESTACAO_CONTROLE);
    await irisWipe(this, 'close', 420);
  }

  // ===========================================================================
  // MENU DE PAUSA COM SELETOR DE CENAS & TELA FINAL DO EPISÓDIO 1
  // ===========================================================================
  togglePauseMenu() {
    if (this.isPaused) {
      this.pauseObjs.forEach((o) => o.destroy());
      this.pauseObjs = [];
      this.isPaused = false;
      return;
    }
    this.isPaused = true;
    const d = 14200;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x140d09, 0.84)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d).setInteractive();
    const card = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 336, 198, 0xf7ebd2, 1)
      .setStrokeStyle(3, CUP_PALETTE.INK_HEX).setScrollFactor(0).setDepth(d + 1);
    const title = this.add.text(GAME_WIDTH / 2, 34, 'PAUSA — SELETOR DE CENAS (EP. 1)', {
      fontFamily: 'Georgia, serif', fontSize: '10px', fontStyle: 'bold', color: '#a62626',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2);

    this.pauseObjs = [bg, card, title];

    const labels = [
      '1. A Queda e o Jantar',
      '2. Dias de Sol (1960)',
      '3. O Vigilante Anônimo',
      '4. Luz do Abajur',
      '5. A Promessa Quebrada',
      '6. Teatro Veludo (Giuseppe)',
      '7. A Queda da Máscara',
      '8. Alerta Laranja (Vigia)',
    ];
    labels.forEach((lbl, idx) => {
      const col = idx < 4 ? GAME_WIDTH / 2 - 80 : GAME_WIDTH / 2 + 80;
      const row = 64 + (idx % 4) * 26;
      const btn = this.add.text(col, row, lbl, {
        fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold', color: '#1c120c',
      }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          this.togglePauseMenu();
          this.scene.restart({ startScene: idx + 1 });
        });
      this.pauseObjs.push(btn);
    });

    const btnResume = this.add.text(GAME_WIDTH / 2 - 74, 192, '[ESC] CONTINUAR', {
      fontFamily: 'Georgia, serif', fontSize: '10px', fontStyle: 'bold', color: '#2a7b88',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.togglePauseMenu());
    const btnTitle = this.add.text(GAME_WIDTH / 2 + 74, 192, 'VOLTAR AO TÍTULO', {
      fontFamily: 'Georgia, serif', fontSize: '10px', fontStyle: 'bold', color: '#a62626',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        VintageAudio.stop();
        this.scene.start('TitleScene');
      });
    this.pauseObjs.push(btnResume, btnTitle);
  }

  showEpisodeCompleteOverlay() {
    this.clearStage();
    VintageAudio.playMood('ballad');
    const d = 13800;
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x1c120c, 0.96).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 366, 178, 0xf7ebd2, 1)
      .setStrokeStyle(4, 0xd99b26).setScrollFactor(0).setDepth(d + 1);
    this.add.text(GAME_WIDTH / 2, 58, 'FIM DO EPISÓDIO 1', {
      fontFamily: '"Arial Black", serif', fontSize: '16px', color: '#a62626',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2);
    this.add.text(GAME_WIDTH / 2, 92, 'ACE & ASHE — O IMPÉRIO DE GIUSEPPE', {
      fontFamily: 'Georgia, serif', fontSize: '11px', fontStyle: 'bold', color: '#1c120c',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2);
    this.add.text(GAME_WIDTH / 2, 126, 'Continua no Episódio 2:\n"A Febre dos Anos 60 e a Dívida do Tempo"', {
      fontFamily: 'Georgia, serif', fontSize: '10px', fontStyle: 'italic', color: '#5c3a1e', align: 'center',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2);

    this.add.text(GAME_WIDTH / 2 - 76, 178, '▶ REJOGAR EP. 1', {
      fontFamily: 'Georgia, serif', fontSize: '10px', fontStyle: 'bold', color: '#2a7b88',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.restart({ startScene: 1 }));

    this.add.text(GAME_WIDTH / 2 + 76, 178, '▶ MENU PRINCIPAL', {
      fontFamily: 'Georgia, serif', fontSize: '10px', fontStyle: 'bold', color: '#a62626',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 2).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        VintageAudio.stop();
        this.scene.start('TitleScene');
      });
  }
}
