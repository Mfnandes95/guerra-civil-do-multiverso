/**
 * VigiaSystem: Sistema de Narração e Tutorial Onisciente ("O VIGIA").
 * Implementa TriggerVigiaTutorial(scene, id_dica, customOpts):
 * - Exibe um banner cósmico prateado no canto superior direito (ou painel centralizado com pausa suave)
 *   com o retrato 16-bit de O Vigia cercado por brilho estelar.
 * - Fecha somente quando o jogador pressiona [E] / [Enter] ou executa o comando solicitado.
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { AudioSystem } from './AudioSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';
import { EP1_PORTRAITS, Ep1SpriteGenerator } from './Ep1SpriteGenerator.js';

function wrapLines(text, maxChars = 34) {
  const rawLines = String(text || '').split('\n');
  const out = [];
  rawLines.forEach((raw) => {
    const words = raw.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push('');
      return;
    }
    let cur = '';
    words.forEach((w) => {
      const next = cur ? `${cur} ${w}` : w;
      if (next.length <= maxChars) cur = next;
      else {
        if (cur) out.push(cur);
        cur = w;
      }
    });
    if (cur) out.push(cur);
  });
  return out;
}

export const VIGIA_TUTORIALS = {
  intro_exploracao: {
    title: 'O VIGIA — TUTORIAL',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
    hint: '[E] ou Mover p/ fechar',
    lines: [
      'Este é Marcelo Lima. Criativo, observador e o coração deste grupo. No momento, ele é apenas um estudante comum com um lápis na mão.',
      'Use as setas ou WASD para caminhar pelo Sesc. Segure Shift para correr e pressione E ou Enter para interagir. Vá falar com seus amigos — aproveite a paz enquanto ela dura.',
    ],
  },
  dica_mv: {
    title: 'O VIGIA — DICA',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Confirmar',
    lines: [
      'Mv. Narcisista, ambicioso e perigosamente fascinado pelo desconhecido. Observe o papel que ele deixou cair — pequenos detalhes revelam grandes verdades.',
    ],
  },
  tutorial_combate: {
    title: 'O VIGIA — TUTORIAL DE COMBATE',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'KeyZ', 'KeyX', 'KeyC', 'KeyV'],
    hint: '[E] ou [Z/X/C/V] p/ lutar',
    lines: [
      'Preste atenção, viajante. A imaginação de Lima tornou-se sua lâmina. Domine os fundamentos:\n- Z: Combo leve (3 golpes)\n- X: Golpe pesado (quebra guarda)\n- C: Esquiva (0.25s invencível)\n- V: Escudo de Papel (Parry 0.2s)',
    ],
  },
  unlock_acerola: {
    title: 'O VIGIA — ACEROLA [TECLA 2]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit2'],
    hint: '[E] ou [2] Alternar',
    lines: [
      'Acerola juntou-se ao grupo! (Pressione 2 para alternar). Embora seja péssimo em jogos e um perigo no volante, sua força bruta e criatividade transformam sucata em armas letais.',
      'Use X para esmagar inimigos com o Pedaço de Pau e V para bloquear 80% do dano com a Manopla de Papelão! (Passiva: 15% Crítico Triplo)',
    ],
  },
  unlock_jason: {
    title: 'O VIGIA — JASON KRUEGER [TECLA 3]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit3'],
    hint: '[E] ou [3] Alternar',
    lines: [
      'Jason Krueger juntou-se ao grupo! (Pressione 3 para alternar). Seu otimismo esconde uma força absurda.',
      'Seus Hologramas Sólidos mudam de forma no combo [Z] (Espada -> Lança -> Martelo), [X] lança Disco Ricocheteante e [V] cria um Clone Holográfico por 4s!',
    ],
  },
  unlock_marya: {
    title: 'O VIGIA — MARYA [TECLA 4]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit4'],
    hint: '[E] ou [4] Alternar',
    lines: [
      'Marya juntou-se ao grupo! (Pressione 4 para alternar). Quieta e letal, Marya controla campos elétricos.',
      'Use seu Chicote com Lâminas [Z] à média distância, [X] para paralisar inimigos por 2s com choques em cadeia e [V] para criar um Campo Estático!',
    ],
  },
  unlock_alves: {
    title: 'O VIGIA — SEMINARISTA ALVES [TECLA 5]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit5'],
    hint: '[E] ou [5] Alternar',
    lines: [
      'Seminarista Alves juntou-se ao grupo! (Pressione 5 para alternar). Use a Espada da Luz Templária e o Escudo da Cruz Dourada para segurar a linha de frente.',
      'Ative Golpe da Graça [V] para curar 25% do HP do time com uma resenha motivadora, erguer escudo e carregar 250% de dano no próximo golpe!',
    ],
  },
  unlock_andrey: {
    title: 'O VIGIA — ANDREY [TECLA 6]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit6'],
    hint: '[E] ou [6] Alternar',
    lines: [
      'Andrey juntou-se ao grupo! (Pressione 6 para alternar). Ele combina 8 disparos rápidos da Pistola de Fogo [Z] com Bola de Fogo/Raio Arcano do Livro de Magias [X].',
      'Use Argumentação Lógica [V] para analisar o inimigo e reduzir sua defesa em 30% por 8 segundos!',
    ],
  },
  unlock_mv: {
    title: 'O VIGIA — MV [TECLA 7]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit7'],
    hint: '[E] ou [7] Alternar',
    lines: [
      'Mv juntou-se ao grupo! (Pressione 7 para alternar). Narcisista e letal, Mv dispara lasers perfurantes [Z], Plasma Carregado [X] e Passo Sombrio [V] (+20% dano com HP > 80%). Todos os sete heróis estão reunidos!',
    ],
  },
  dica_chefe: {
    title: 'O VIGIA — DICA DE CHEFE',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'],
    hint: '[E] Iniciar Batalha',
    lines: [
      'Chegou a hora do teste final deste capítulo. Alterne entre os sete personagens [1-7]:\n- Acerola e Alves: quebram guarda frontal.\n- Andrey, Marya e Mv: ataque à distância e paralisia.\n- Jason: gera caos e Lima finaliza com combos!',
    ],
  },
  comando_final_ult: {
    title: 'O VIGIA — COMANDO FINAL',
    pauseAction: false,
    acceptKeys: ['KeyR', 'KeyE', 'Enter', 'Space'],
    hint: 'Pressione [R] Ultimate!',
    lines: [
      'A união deles despertou a centelha máxima! Pressione R para liberar a Ultimate de Marcelo Lima!',
    ],
  },
  ng_plus_vigia: {
    title: 'O VIGIA — 8º PERSONAGEM (NEW GAME+)',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter', 'Digit8'],
    hint: '[8] Jogar com O Vigia',
    lines: [
      'O Final Bom ecoou pelas linhas do tempo. Pressione [8] a qualquer momento em combate para assumir a forma divina de O Vigia!',
    ],
  },
};

class VigiaSystemClass {
  constructor() {
    this.isActive = false;
    this.isPausedModal = false;
    this._activeCleanup = null;
  }

  /**
   * Dispara TriggerVigiaTutorial(id_dica).
   * Se pauseAction == true, aguarda o jogador fechar antes de resolver a Promise.
   * Se pauseAction == false, exibe o banner no canto superior direito sem travar o movimento,
   * resolvendo imediatamente (ou quando fechado se waitForClose: true).
   */
  triggerTutorial(scene, idDica, overrideOpts = {}) {
    const preset = VIGIA_TUTORIALS[idDica];
    if (!preset || !scene?.sys?.isActive()) return Promise.resolve();

    Ep1SpriteGenerator.ensurePortraits(scene);

    if (this._activeCleanup) {
      this._activeCleanup(true);
    }

    const cfg = { ...preset, ...overrideOpts };
    const pauseAction = Boolean(cfg.pauseAction);

    return new Promise((resolve) => {
      let pageIndex = 0;
      const pages = cfg.lines || [''];
      const objs = [];

      this.isActive = true;
      this.isPausedModal = pauseAction;
      AudioSystem.playConfirm(scene);

      const d = 12200;

      if (pauseAction) {
        const shade = scene.add
          .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x070a1a, 0.55)
          .setOrigin(0, 0)
          .setScrollFactor(0)
          .setDepth(d - 1);
        objs.push(shade);
      }

      // Banner no canto superior direito (ou largo no topo direito quando pausado)
      const panelW = pauseAction ? 292 : 244;
      const panelH = pauseAction ? 96 : 74;
      const panelX = GAME_WIDTH - panelW - 6;
      const panelY = pauseAction ? 28 : 26;

      // Brilho prateado cósmico de O Vigia
      const silverGlow = scene.add
        .rectangle(panelX - 2, panelY - 2, panelW + 4, panelH + 4, 0xcbe4ff, 0.22)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(d);
      scene.tweens.add({
        targets: silverGlow,
        alpha: { from: 0.12, to: 0.34 },
        duration: 750,
        yoyo: true,
        repeat: -1,
      });
      objs.push(silverGlow);

      const panel = UIBuilder.drawPanel(scene, panelX, panelY, panelW, panelH, {
        borderColor: 0xdbeeff,
        topColor: 0x16224a,
        bottomColor: 0x0b1026,
        depth: d + 1,
      });
      objs.push(panel);

      // Moldura prateada do retrato de O Vigia
      const portFrame = scene.add.graphics().setScrollFactor(0).setDepth(d + 2);
      portFrame.fillStyle(0x090d1f, 1);
      portFrame.fillRect(panelX + 6, panelY + 16, 34, 34);
      portFrame.lineStyle(1, 0xdbeeff, 1);
      portFrame.strokeRect(panelX + 6, panelY + 16, 34, 34);
      objs.push(portFrame);

      const portrait = scene.add
        .sprite(panelX + 23, panelY + 33, 'portraits_ep1', EP1_PORTRAITS.VIGIA)
        .setScrollFactor(0)
        .setDepth(d + 3);
      objs.push(portrait);

      const titleTxt = UIBuilder.createText(scene, panelX + 8, panelY + 4, cfg.title, {
        color: 0xdbeeff,
        depth: d + 3,
      });
      objs.push(titleTxt);

      const maxChars = pauseAction ? 39 : 31;
      const bodyTxt = UIBuilder.createText(scene, panelX + 45, panelY + 17, '', {
        color: PALETTE.WHITE,
        depth: d + 3,
      });
      bodyTxt.main.setLineSpacing(2);
      if (bodyTxt.shadow) bodyTxt.shadow.setLineSpacing(2);
      objs.push(bodyTxt);

      const hintTxt = UIBuilder.createText(
        scene,
        panelX + panelW - 6,
        panelY + panelH - 12,
        cfg.hint || '[E] Fechar',
        {
          color: PALETTE.BRIGHT_GOLD,
          originX: 1,
          depth: d + 4,
        }
      );
      objs.push(hintTxt);

      const zone = scene.add
        .zone(panelX, panelY, panelW, panelH)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(d + 8)
        .setInteractive({ useHandCursor: true });
      objs.push(zone);

      const renderCurrent = () => {
        const wrapped = wrapLines(pages[pageIndex], maxChars).slice(0, pauseAction ? 5 : 4).join('\n');
        bodyTxt.setText(wrapped);
        if (pages.length > 1) {
          hintTxt.setText(pageIndex < pages.length - 1 ? `[E] Próx. (${pageIndex + 1}/${pages.length})` : (cfg.hint || '[E] Fechar'));
        }
      };
      renderCurrent();

      const canCloseAt = (scene.time?.now || 0) + 180;
      let closed = false;

      const cleanup = (silent = false) => {
        if (closed) return;
        closed = true;
        if (!silent) AudioSystem.playCursor(scene);
        scene.input?.keyboard?.off('keydown', onKeyDown);
        scene.events?.off('update', onPadUpdate);
        objs.forEach((o) => o?.destroy?.());
        this.isActive = false;
        this.isPausedModal = false;
        this._activeCleanup = null;
        if (pauseAction || cfg.waitForClose) resolve();
      };
      this._activeCleanup = cleanup;

      const advanceOrClose = (usedActionKey = false) => {
        if (closed || (scene.time?.now || 0) < canCloseAt) return;
        if (!usedActionKey && pageIndex < pages.length - 1) {
          pageIndex += 1;
          AudioSystem.playCursor(scene);
          renderCurrent();
          return;
        }
        cleanup(false);
      };

      const onKeyDown = (event) => {
        if (closed || (scene.time?.now || 0) < canCloseAt) return;
        const accepted = cfg.acceptKeys || ['KeyE', 'Enter'];
        if (accepted.includes(event.code)) {
          if (pauseAction && (event.code === 'KeyE' || event.code === 'Enter')) {
            event.stopPropagation?.();
            event.stopImmediatePropagation?.();
            advanceOrClose(false);
          } else {
            advanceOrClose(event.code !== 'KeyE' && event.code !== 'Enter');
          }
        }
      };

      const onPadUpdate = () => {
        if (closed || (scene.time?.now || 0) < canCloseAt) return;
        if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light')) {
          if (pauseAction) GamepadSystem.consumeAction('confirm');
          advanceOrClose(false);
        }
      };

      zone.on('pointerdown', () => advanceOrClose(false));
      scene.input.keyboard.on('keydown', onKeyDown);
      scene.events.on('update', onPadUpdate);
      scene.events.once('shutdown', () => cleanup(true));

      if (!pauseAction && !cfg.waitForClose) {
        resolve();
      }
    });
  }
}

export const VigiaSystem = new VigiaSystemClass();

export function TriggerVigiaTutorial(scene, idDica, opts) {
  return VigiaSystem.triggerTutorial(scene, idDica, opts);
}

if (typeof window !== 'undefined') {
  window.TriggerVigiaTutorial = TriggerVigiaTutorial;
}
