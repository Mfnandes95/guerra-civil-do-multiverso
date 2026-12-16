/**
 * VigiaSystem: Sistema de Narração e Tutorial Onisciente ("O VIGIA").
 * Implementa TriggerVigiaTutorial(scene, id_dica, customOpts):
 * - Exibe um banner cósmico prateado no canto superior direito (ou painel centralizado com pausa suave)
 *   com o retrato 16-bit de O Vigia cercado por brilho estelar.
 * - Fecha somente quando o jogador pressiona [E] / [Enter] ou executa o comando solicitado.
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { AudioSystem } from './AudioSystem.js';
import { AUDIO_EVENTS } from './MultiverseAudioManager.js';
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
    title: 'O VIGIA — CAMADA EXTERNA',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
    hint: '[E] ou Mover p/ seguir',
    lines: [
      'Cinco nós amarram este lugar antes que o céu perca a cor. Nenhum deles me ouve — só você.',
      'Encontre os cinco pontos pelo Sesc (Figueira no Norte, Quadra, Biblioteca, Capela e Banco Curvo) antes de se reunir na Praça Central.',
    ],
  },
  dica_mv: {
    title: 'O VIGIA — CANHÃO DE SUCATA',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Confirmar',
    lines: [
      'Mv enxerga cada milímetro que o resto esquece. O canhão improvisado tem apenas 1 carga pronta. Guarde esse tiro para quando o concreto falar.',
    ],
  },
  tutorial_combate: {
    title: 'O VIGIA — COMBATE CONTRA O FRAGMENTO',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'KeyZ', 'KeyX', 'KeyC', 'KeyV'],
    hint: '[E] ou [Z/X/C/V] p/ lutar',
    lines: [
      'O céu partiu. Nenhum deles me escuta, mas você guia a mão de todos. Troque entre os 7 com [1-7] ou [Q].\n- Z: Combo leve | X: Pesado\n- C: Esquiva | V: Parry / Especial',
    ],
  },
  fragmento_fase2_taunt: {
    title: 'O VIGIA — QUEBRE O TRANSE!',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit1', 'KeyV'],
    hint: '[1] ou [E] Provocação de Jason',
    lines: [
      'A criatura imitou a voz da casa de Marya! Ela congelou em transe.\nAtive a Provocação de Jason Krueger agora para puxar o impacto e quebrar a linha!',
    ],
  },
  fragmento_fase3_sinergia: {
    title: 'O VIGIA — SINERGIA OBRIGATÓRIA',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'KeyR'],
    hint: '[R] ou [E] Executar Sinergia!',
    lines: [
      'O Fragmento está carregando uma purga em área! Pressione [R] para encadear:\n1) Barreira Jurídica (Andrey)\n2) Correntes do Terço (Alves)\n3) Tiro à queima-roupa (Mv — gasta 1 munição).',
    ],
  },
  dica_armario_subsolo: {
    title: 'O VIGIA — MENOS DE DEZ MINUTOS',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Continuar',
    lines: [
      'O Mago não vai lutar esta batalha por eles. Siga para o Vestiário (Subsolo pela Quadra) para reunir o grupo e depois vasculhe o Depósito/Armário no Bloco A.',
    ],
  },
  dica_medeiros: {
    title: 'O VIGIA — BATALHA TÁTICA POR DUPLAS',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit1', 'Digit2', 'Digit3'],
    hint: '[E] Enfrentar Medeiros',
    lines: [
      'Medeiros protege a coroa de 6 pontas com Soldados do Vazio. Em cada fase, derrube a escolta e dispare a Sinergia da dupla:\n- Fase 1 [1]: Acerola + Jason\n- Fase 2 [2]: Marya + Mv (3→2 munições)\n- Fase 3 [3]: Andrey + Alves',
    ],
  },
  unlock_acerola: {
    title: 'O VIGIA — ACEROLA [TECLA 2]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit2'],
    hint: '[E] ou [2] Alternar',
    lines: [
      'Acerola fala direto com a sua tela, mas continua surdo à minha voz. Use [X] para curto-circuito em área e [V] para segurar pancadas na manopla.',
    ],
  },
  unlock_jason: {
    title: 'O VIGIA — JASON KRUEGER [TECLA 3]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit3'],
    hint: '[E] ou [3] Alternar',
    lines: [
      'Jason Krueger segura a linha de frente mesmo de nariz quebrado. Use [V] para provocar inimigos e proteger quem estiver vulnerável.',
    ],
  },
  unlock_marya: {
    title: 'O VIGIA — MARYA [TECLA 4]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit4'],
    hint: '[E] ou [4] Alternar',
    lines: [
      'Marya transforma fios de festa junina em chicote de alta tensão. Use [X] para paralisar alvos e desfazer ilusões.',
    ],
  },
  unlock_alves: {
    title: 'O VIGIA — SEMINARISTA ALVES [TECLA 5]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit5'],
    hint: '[E] ou [5] Alternar',
    lines: [
      'Seminarista Alves sustenta o grupo com calma e correntes douradas. Use [V] para curar a turma e erguer escudo sagrado.',
    ],
  },
  unlock_andrey: {
    title: 'O VIGIA — ANDREY [TECLA 6]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit6'],
    hint: '[E] ou [6] Alternar',
    lines: [
      'Andrey transforma processo civil em escudo e aço. Use [V] (Nulidade Absoluta) para derrubar a defesa do alvo em 30%.',
    ],
  },
  unlock_mv: {
    title: 'O VIGIA — MV [TECLA 7]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit7'],
    hint: '[E] ou [7] Alternar',
    lines: [
      'Mv (Memes) carrega o Canhão de Sucata e uma memória que não perde um milímetro. Cada disparo real conta no contador de munição.',
    ],
  },
  dica_chefe: {
    title: 'O VIGIA — O CONCRETO SE ERGUE',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'],
    hint: '[E] Iniciar Batalha',
    lines: [
      'O Fragmento esmaga o campo society. Alterne entre os sete com [1-7], quebre o transe na Fase 2 com Jason e prepare a Sinergia final na Fase 3.',
    ],
  },
  comando_final_ult: {
    title: 'O VIGIA — AGORA!',
    pauseAction: false,
    acceptKeys: ['KeyR', 'KeyE', 'Enter', 'Space'],
    hint: 'Pressione [R] Sinergia!',
    lines: [
      'A brecha abriu. Pressione [R] agora para disparar a Sinergia coletiva!',
    ],
  },
  ng_plus_vigia: {
    title: 'O VIGIA — 8º PERSONAGEM (NEW GAME+)',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter', 'Digit8'],
    hint: '[8] Jogar com O Vigia',
    lines: [
      'As linhas do tempo se dobraram. Pressione [8] em combate para assumir diretamente a forma de O Vigia.',
    ],
  },
};

class VigiaSystemClass {
  constructor() {
    this.isActive = false;
    this.isPausedModal = false;
    this._activeCleanup = null;
  }

  dismissActive() {
    if (this._activeCleanup) {
      this._activeCleanup(true);
    }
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
      scene.game?.events?.emit(AUDIO_EVENTS.CHRONICLER_TUTORIAL, { ativo: true, fator: 0.4 });
      AudioSystem.playConfirm(scene);

      const d = 12200;

      let shade = null;
      if (pauseAction) {
        shade = scene.add
          .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x070a1a, 0.55)
          .setOrigin(0, 0)
          .setScrollFactor(0)
          .setDepth(d - 1)
          .setInteractive({ useHandCursor: true });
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

      const onShutdown = () => cleanup(true);

      const cleanup = (silent = false) => {
        if (closed) return;
        closed = true;
        if (!silent) AudioSystem.playCursor(scene);
        scene.input?.keyboard?.off('keydown', onKeyDown);
        scene.events?.off('update', onPadUpdate);
        scene.events?.off('shutdown', onShutdown);
        objs.forEach((o) => o?.destroy?.());
        this.isActive = false;
        this.isPausedModal = false;
        this._activeCleanup = null;
        scene.game?.events?.emit(AUDIO_EVENTS.CHRONICLER_TUTORIAL_ENDED);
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
        const baseAccepted = cfg.acceptKeys || ['KeyE', 'Enter'];
        const accepted = pauseAction
          ? Array.from(new Set([...baseAccepted, 'KeyE', 'Enter', 'Space', 'KeyZ', 'Escape']))
          : baseAccepted;
        if (accepted.includes(event.code)) {
          if (pauseAction) {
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
        if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light') || (pauseAction && GamepadSystem.justPressed('cancel'))) {
          if (pauseAction) GamepadSystem.consumeAction('confirm');
          advanceOrClose(false);
        }
      };

      zone.on('pointerdown', () => advanceOrClose(false));
      if (shade) shade.on('pointerdown', () => advanceOrClose(false));
      scene.input.keyboard.on('keydown', onKeyDown);
      scene.events.on('update', onPadUpdate);
      scene.events.once('shutdown', onShutdown);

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
