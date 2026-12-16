/**
 * DialogueAndWatcherSystem: Fila de diálogos 16-bit + Narrador Persistente ("O Vigia")
 * para o Episódio 2 — Acrelândia: Cinzas e Estática.
 *
 * - Enriquece automaticamente cada linha de diálogo com o retrato pixel-art correto
 *   (`portraits_ep1`) e cor temática de cada personagem.
 * - Registra gatilhos automáticos de instrução e narração de O Vigia (pausados ou
 *   não-bloqueantes) para: Abertura, Bots & Estase, Poço/Corda do Dz,
 *   Recrutamento de Boleto, Mini-Chefe Prefeito Corrompido, Fases do General Vex
 *   e Encerramento do Episódio 2.
 */

import { PALETTE, GAME_WIDTH } from '../data/palette.js';
import { DialogSystem } from './DialogSystem.js';
import { EP1_PORTRAITS, Ep1SpriteGenerator } from './Ep1SpriteGenerator.js';
import { VIGIA_TUTORIALS, VigiaSystem } from './VigiaSystem.js';

const SPEAKER_PROFILES = {
  'Marcelo Lima': { portrait: EP1_PORTRAITS.LIMA, color: PALETTE.CYAN },
  'Dz': { portrait: EP1_PORTRAITS.LIMA, color: PALETTE.CYAN, display: 'Marcelo Lima' },
  'DZ': { portrait: EP1_PORTRAITS.LIMA, color: PALETTE.CYAN, display: 'Marcelo Lima' },
  'Acerola': { portrait: EP1_PORTRAITS.ACEROLA, color: PALETTE.ORANGE },
  'ACEROLA': { portrait: EP1_PORTRAITS.ACEROLA, color: PALETTE.ORANGE, display: 'Acerola' },
  'Jason Krueger': { portrait: EP1_PORTRAITS.JASON, color: PALETTE.BRIGHT_GREEN },
  'Jason': { portrait: EP1_PORTRAITS.JASON, color: PALETTE.BRIGHT_GREEN, display: 'Jason Krueger' },
  'JASON': { portrait: EP1_PORTRAITS.JASON, color: PALETTE.BRIGHT_GREEN, display: 'Jason Krueger' },
  'Marya': { portrait: EP1_PORTRAITS.MARYA, color: 0x66f0ff },
  'MARYA': { portrait: EP1_PORTRAITS.MARYA, color: 0x66f0ff, display: 'Marya' },
  'Seminarista Alves': { portrait: EP1_PORTRAITS.ALVES, color: PALETTE.BRIGHT_GOLD },
  'Alves': { portrait: EP1_PORTRAITS.ALVES, color: PALETTE.BRIGHT_GOLD, display: 'Seminarista Alves' },
  'ALVES': { portrait: EP1_PORTRAITS.ALVES, color: PALETTE.BRIGHT_GOLD, display: 'Seminarista Alves' },
  'Andrey': { portrait: EP1_PORTRAITS.ANDREY, color: PALETTE.SKY_HORIZON },
  'ANDREY': { portrait: EP1_PORTRAITS.ANDREY, color: PALETTE.SKY_HORIZON, display: 'Andrey' },
  'Mv': { portrait: EP1_PORTRAITS.MV, color: PALETTE.BRIGHT_PURPLE },
  'MV': { portrait: EP1_PORTRAITS.MV, color: PALETTE.BRIGHT_PURPLE, display: 'Mv' },
  'Boleto': { portrait: EP1_PORTRAITS.BOLETO, color: PALETTE.BRIGHT_GOLD },
  'BOLETO': { portrait: EP1_PORTRAITS.BOLETO, color: PALETTE.BRIGHT_GOLD, display: 'Boleto' },
  'Lipe': { portrait: EP1_PORTRAITS.LIPE, color: PALETTE.NEON_VIOLET, display: 'Lipe, o Mago' },
  'Lipe, o Mago': { portrait: EP1_PORTRAITS.LIPE, color: PALETTE.NEON_VIOLET },
  'O Vigia': { portrait: EP1_PORTRAITS.VIGIA, color: 0xdbeeff },
  'O VIGIA': { portrait: EP1_PORTRAITS.VIGIA, color: 0xdbeeff, display: 'O Vigia' },
  'Narrador': { portrait: EP1_PORTRAITS.VIGIA, color: 0xdbeeff, display: 'O Vigia' },
  'O Arquiteto': { portrait: EP1_PORTRAITS.ARQUITETO, color: PALETTE.BRIGHT_PURPLE },
  'Medeiros': { portrait: EP1_PORTRAITS.MEDEIROS, color: PALETTE.CYAN },
  'Medeiros (Holograma)': { portrait: EP1_PORTRAITS.MEDEIROS, color: PALETTE.BRIGHT_RED },
  'Voz do Grimório': { portrait: EP1_PORTRAITS.ARQUITETO, color: PALETTE.NEON_VIOLET },
  'Demônio da Dúvida': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED },
  'General Vex': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED },
  'GENERAL VEX': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED, display: 'General Vex' },
  'Supremo Tirano Medeiros': { portrait: EP1_PORTRAITS.MEDEIROS, color: PALETTE.BRIGHT_RED },
  'Bot de Medeiros': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED },
  'Seu Joaquim': { portrait: EP1_PORTRAITS.ALUNO, color: PALETTE.BRIGHT_GOLD },
  'Professora Clara': { portrait: EP1_PORTRAITS.ALUNO, color: PALETTE.CYAN },
  'Diário da Variante': { portrait: EP1_PORTRAITS.LIMA, color: 0x99bbdd },
  'Sistema': { portrait: EP1_PORTRAITS.SISTEMA, color: PALETTE.BRIGHT_GOLD },
  // Episódio 3 — O Espelho do Aranhaverso
  'Âncora Holográfica': { portrait: EP1_PORTRAITS.SISTEMA, color: PALETTE.CYAN },
  'Aranha-2099': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED },
  'Aranha-Punk': { portrait: EP1_PORTRAITS.FRAGMENTO, color: 0xff4da6 },
  'Dz-Aranha': { portrait: EP1_PORTRAITS.LIMA, color: PALETTE.BRIGHT_RED },
  'Mv-Armadura': { portrait: EP1_PORTRAITS.MV, color: PALETTE.NEON_VIOLET },
  'Marya-Energia': { portrait: EP1_PORTRAITS.MARYA, color: 0x66f0ff },
  'Alves-Espada': { portrait: EP1_PORTRAITS.ALVES, color: PALETTE.BRIGHT_GOLD },
  'Acerola-Manopla': { portrait: EP1_PORTRAITS.ACEROLA, color: PALETTE.ORANGE },
  'Jason-Holograma': { portrait: EP1_PORTRAITS.JASON, color: PALETTE.LIME },
  'Andrey-Livro': { portrait: EP1_PORTRAITS.ANDREY, color: PALETTE.SKY_HORIZON },
  // Epílogo LegoVerso (Episódio 5)
  'Ashe': { portrait: EP1_PORTRAITS.ALUNO, color: 0xffb3c6 },
  'Dr. Marco': { portrait: EP1_PORTRAITS.ALUNO, color: PALETTE.LIME },
  'Mãe da Marya': { portrait: EP1_PORTRAITS.ALUNO, color: 0x66f0ff },
};

export const EP2_VIGIA_PRESETS = {
  ep2_prologo_abertura: {
    title: 'O VIGIA — EPISÓDIO 2',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Continuar',
    lines: [
      'Acrelândia em Caos. Nenhum deles me ouve, apenas você. Observe cada passo que derem sobre as cinzas.',
    ],
  },
  ep2_furtividade_praca: {
    title: 'O VIGIA — FURTIVIDADE NA PRAÇA',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'KeyC', 'ControlLeft'],
    hint: '[E] Cruzar a Praça',
    lines: [
      'Bots de Medeiros varrem a praça com cones vermelhos de vigilância.\nSegure [Ctrl] ou [C] para agachar e evitar detecção até a Capela em Ruínas (leste). Se for visto, derrube os 2 drones.',
    ],
  },
  ep2_mercado_boleto: {
    title: 'O VIGIA — MERCADO NEGRO',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Entendido',
    lines: [
      'Boleto está trancado na cela magnética do subsolo. Derrube os 2 guardas da ala leste ou troque para Acerola [2] e hackeie a trava perto da cela.',
    ],
  },
  ep2_medeiros_forja: {
    title: 'O VIGIA — MEDEIROS, TIRANO DA FORJA',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Iniciar Batalha',
    lines: [
      'Fase 1 (100%-50%): Use Andrey [6] com Barreira Jurídica [V] para refletir projéteis e Alves [5] para manter cura e postura.',
      'Fase 2 (50%-0%): Quando a forja entrar em sobrecarga, acione o Pacto Demoníaco + Canhão de Sucata de Mv [7] ([R]) para romper a armadura!',
    ],
  },
  ep2_medeiros_fase2: {
    title: 'O VIGIA — SOBRECARGA DA FORJA!',
    pauseAction: false,
    acceptKeys: ['KeyR', 'KeyE', 'Enter'],
    hint: '[R] Pacto + Canhão de Mv!',
    lines: [
      'A armadura de Medeiros está em sobrecarga! Pressione [R] para combinar o Pacto Demoníaco com um disparo do Canhão de Sucata de Mv!',
    ],
  },
  ep2_bots_estase: {
    title: 'O VIGIA — BOTS DE MEDEIROS',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter', 'KeyZ', 'KeyX', 'KeyV'],
    hint: '[E] Continuar',
    lines: [
      'Alterne entre os sete estudantes com [1-7] ou [Q]. [Z] Combo • [X] Pesado • [C] Esquiva • [V] Especial • [R] Habilidade Coletiva.',
    ],
  },
  ep2_encerramento: {
    title: 'O VIGIA — RUMO AO CÂNION DAS TEIAS',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Fechar',
    lines: [
      'Com luto e perda, eles seguem adiante. Enquanto houver alguém para desenhar, o Multiverso continua vivo.',
    ],
  },
};

// Registra os presets do Episódio 2 no VigiaSystem global
Object.assign(VIGIA_TUTORIALS, EP2_VIGIA_PRESETS);

export class DialogueAndWatcherSystem {
  constructor(scene, worldState) {
    this.scene = scene;
    this.worldState = worldState;
    this.watcherBadge = null;
  }

  /**
   * Componente persistente no canto superior direito mostrando o retrato pixel-art
   * de O Vigia (clicável para rever o objetivo atual).
   */
  createPersistentWatcherWidget(onClickObjective) {
    Ep1SpriteGenerator.ensurePortraits(this.scene);
    const d = 9550;
    const x = GAME_WIDTH - 16;
    const y = 39;

    const frame = this.scene.add.graphics().setScrollFactor(0).setDepth(d);
    frame.fillStyle(0x0b122b, 0.92);
    frame.fillRect(x - 12, y - 12, 24, 24);
    frame.lineStyle(1, 0xdbeeff, 0.95);
    frame.strokeRect(x - 12, y - 12, 24, 24);

    const portrait = this.scene.add
      .sprite(x, y, 'portraits_ep1', EP1_PORTRAITS.VIGIA)
      .setScale(0.65)
      .setScrollFactor(0)
      .setDepth(d + 1);

    const zone = this.scene.add
      .zone(x - 12, y - 12, 24, 24)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d + 2)
      .setInteractive({ useHandCursor: true });

    zone.on('pointerdown', () => {
      if (typeof onClickObjective === 'function') onClickObjective();
    });

    this.watcherBadge = { frame, portrait, zone };
    return this.watcherBadge;
  }

  formatPages(lines) {
    Ep1SpriteGenerator.ensurePortraits(this.scene);
    return (lines || []).map((line) => {
      const profile = SPEAKER_PROFILES[line.speaker] || {
        portrait: EP1_PORTRAITS.SISTEMA,
        color: PALETTE.BRIGHT_GOLD,
      };
      return {
        speaker: profile.display || line.speaker,
        text: line.text,
        color: line.color ?? profile.color,
        portrait: line.portrait ?? profile.portrait,
        portraitSheet: line.portraitSheet || 'portraits_ep1',
      };
    });
  }

  async playDialogue(lines) {
    if (!lines || lines.length === 0) return;
    const formatted = this.formatPages(lines);
    await DialogSystem.show(this.scene, formatted);
  }

  async triggerWatcher(hintId, opts = {}) {
    const force = Boolean(opts.force);
    if (!force && this.worldState?.hasSeenVigiaHint(hintId)) {
      return;
    }
    this.worldState?.markVigiaHintSeen(hintId);
    await VigiaSystem.triggerTutorial(this.scene, hintId, opts);
  }

  isBusy() {
    return Boolean(DialogSystem.isOpen || VigiaSystem.isPausedModal);
  }
}
