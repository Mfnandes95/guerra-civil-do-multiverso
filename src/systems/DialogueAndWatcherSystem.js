/**
 * DialogueAndWatcherSystem: Fila de diálogos 16-bit + Narrador Persistente ("O Vigia")
 * para o Episódio 2 — Acrelândia: Cinzas e Estática.
 *
 * - Enriquece automaticamente cada linha de diálogo com o retrato pixel-art correto
 *   (`portraits_ep1`) e cor temática de cada personagem.
 * - Registra gatilhos automáticos de instrução e narração de O Vigia (pausados ou
 *   não-bloqueantes) para: Abertura, Bots & Estase, Poço/Corda de Lima,
 *   Recrutamento de Boleto, Mini-Chefe Prefeito Corrompido, Fases do General Vex
 *   e Encerramento do Episódio 2.
 */

import { PALETTE, GAME_WIDTH } from '../data/palette.js';
import { DialogSystem } from './DialogSystem.js';
import { EP1_PORTRAITS, Ep1SpriteGenerator } from './Ep1SpriteGenerator.js';
import { VIGIA_TUTORIALS, VigiaSystem } from './VigiaSystem.js';

const SPEAKER_PROFILES = {
  'Marcelo Lima': { portrait: EP1_PORTRAITS.LIMA, color: PALETTE.CYAN },
  'LIMA': { portrait: EP1_PORTRAITS.LIMA, color: PALETTE.CYAN, display: 'Marcelo Lima' },
  'Acerola': { portrait: EP1_PORTRAITS.ACEROLA, color: PALETTE.ORANGE },
  'ACEROLA': { portrait: EP1_PORTRAITS.ACEROLA, color: PALETTE.ORANGE, display: 'Acerola' },
  'Jason Krueger': { portrait: EP1_PORTRAITS.JASON, color: PALETTE.BRIGHT_GREEN },
  'JASON': { portrait: EP1_PORTRAITS.JASON, color: PALETTE.BRIGHT_GREEN, display: 'Jason Krueger' },
  'Marya': { portrait: EP1_PORTRAITS.MARYA, color: 0x66f0ff },
  'MARYA': { portrait: EP1_PORTRAITS.MARYA, color: 0x66f0ff, display: 'Marya' },
  'Seminarista Alves': { portrait: EP1_PORTRAITS.ALVES, color: PALETTE.BRIGHT_GOLD },
  'ALVES': { portrait: EP1_PORTRAITS.ALVES, color: PALETTE.BRIGHT_GOLD, display: 'Seminarista Alves' },
  'Andrey': { portrait: EP1_PORTRAITS.ANDREY, color: PALETTE.SKY_HORIZON },
  'ANDREY': { portrait: EP1_PORTRAITS.ANDREY, color: PALETTE.SKY_HORIZON, display: 'Andrey' },
  'Mv': { portrait: EP1_PORTRAITS.MV, color: PALETTE.BRIGHT_PURPLE },
  'MV': { portrait: EP1_PORTRAITS.MV, color: PALETTE.BRIGHT_PURPLE, display: 'Mv' },
  'Boleto': { portrait: EP1_PORTRAITS.ALUNO, color: PALETTE.LIME },
  'BOLETO': { portrait: EP1_PORTRAITS.ALUNO, color: PALETTE.LIME, display: 'Boleto' },
  'O Vigia': { portrait: EP1_PORTRAITS.VIGIA, color: 0xdbeeff },
  'Narrador': { portrait: EP1_PORTRAITS.VIGIA, color: 0xdbeeff, display: 'O Vigia' },
  'O Arquiteto': { portrait: EP1_PORTRAITS.ARQUITETO, color: PALETTE.BRIGHT_PURPLE },
  'General Vex': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED },
  'GENERAL VEX': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED, display: 'General Vex' },
  'Supremo Tirano Medeiros': { portrait: EP1_PORTRAITS.MV, color: PALETTE.BRIGHT_RED },
  'Bot de Medeiros': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED },
  'Seu Joaquim': { portrait: EP1_PORTRAITS.ALUNO, color: PALETTE.BRIGHT_GOLD },
  'Professora Clara': { portrait: EP1_PORTRAITS.ALUNO, color: PALETTE.CYAN },
  'Diário da Variante': { portrait: EP1_PORTRAITS.LIMA, color: 0x99bbdd },
  'Sistema': { portrait: EP1_PORTRAITS.SISTEMA, color: PALETTE.BRIGHT_GOLD },
  // Episódio 3 — O Espelho do Aranhaverso
  'Âncora Holográfica': { portrait: EP1_PORTRAITS.SISTEMA, color: PALETTE.CYAN },
  'Aranha-2099': { portrait: EP1_PORTRAITS.FRAGMENTO, color: PALETTE.BRIGHT_RED },
  'Aranha-Punk': { portrait: EP1_PORTRAITS.FRAGMENTO, color: 0xff4da6 },
  'Lima-Aranha': { portrait: EP1_PORTRAITS.LIMA, color: PALETTE.BRIGHT_RED },
  'Mv-Armadura': { portrait: EP1_PORTRAITS.MV, color: PALETTE.NEON_VIOLET },
  'Marya-Energia': { portrait: EP1_PORTRAITS.MARYA, color: 0x66f0ff },
  'Alves-Espada': { portrait: EP1_PORTRAITS.ALVES, color: PALETTE.BRIGHT_GOLD },
  'Acerola-Manopla': { portrait: EP1_PORTRAITS.ACEROLA, color: PALETTE.ORANGE },
  'Jason-Holograma': { portrait: EP1_PORTRAITS.JASON, color: PALETTE.LIME },
  'Andrey-Livro': { portrait: EP1_PORTRAITS.ANDREY, color: PALETTE.SKY_HORIZON },
};

export const EP2_VIGIA_PRESETS = {
  ep2_prologo_abertura: {
    title: 'O VIGIA — EPISÓDIO 2',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Continuar',
    lines: [
      'Episódio 2: Acrelândia — Cinzas e Estática. O Santuário do Sesc colapsa. Uma única fenda sustenta o destino dos sete sobreviventes.',
    ],
  },
  ep2_bots_estase: {
    title: 'O VIGIA — BOTS & ESTASE',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'KeyZ', 'KeyX', 'KeyV'],
    hint: '[E] ou [Z/X/V] p/ lutar',
    lines: [
      'Bots de Medeiros patrulham a praça e os moradores estão presos em ESTASE (FROZEN_STASIS).',
      'Elimine TODOS os inimigos do setor para coletar Cargas de Estática automaticamente. Só então use [E] para libertar os 25 Civis!\nComandos: [Z] Combo 3-hits • [X] Pesado • [C] Esquiva • [V] Especial • [T] Sinergia (50%) • [R] Ultimate (100%) • [1-7] Trocar.',
    ],
  },
  ep2_poco_corda: {
    title: 'O VIGIA — PASSIVA DE LIMA',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter', 'Digit1'],
    hint: '[E] Desenhar Corda',
    lines: [
      'Fendas e abismos não detêm o desenhista! Com Marcelo Lima [1], interaja [E] na borda do Poço dos Desejos para desenhar uma corda de grafite.',
    ],
  },
  ep2_boleto_puzzle: {
    title: 'O VIGIA — CELA ENERGÉTICA',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter', 'Digit6', 'Digit4'],
    hint: '[6] Andrey + [4] Marya',
    lines: [
      'Esta cela exige trabalho em equipe: use Andrey [6] ([V] ou [E]) para hackear o painel eletrônico e Marya [4] ([V] ou [E]) para absorver a sobrecarga elétrica!',
    ],
  },
  ep2_boleto_unlock: {
    title: 'O VIGIA — BOLETO [TECLA 8]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit8', 'KeyT'],
    hint: '[E] ou [8] Jogar c/ Boleto',
    lines: [
      'Boleto juntou-se ao esquadrão! Pressione [8] para usar seus poderes de elasticidade: [Z] puxa inimigos e cristais distantes; [V] Escudo de Borracha reflete plasma!',
      'SINERGIA DESBLOQUEADA: Pressione [T] (50% energia) para ativar "Elasticidade Caótica" (Boleto lança Acerola como projétil humano devastador)!',
    ],
  },
  ep2_prefeito_dica: {
    title: 'O VIGIA — PREFEITO CORROMPIDO',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Digit8', 'Digit5'],
    hint: '[E] Iniciar Combate',
    lines: [
      'O Prefeito está sendo controlado por fios roxos ligados a 3 Cristais na parede! Não o mate!',
      '1) Use Boleto [8] ([Z] ou [E]) para puxar e quebrar os 3 Cristais da parede.\n2) Quando ele ficar vulnerável, use Seminarista Alves [5] + [V] (Golpe da Graça) para purificá-lo!',
    ],
  },
  ep2_transmissores_dica: {
    title: 'O VIGIA — PORTAL DE FUGA (60s)',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter', 'KeyT'],
    hint: 'Use [T] Elasticidade Caótica!',
    lines: [
      'Você tem 60 segundos para destruir os 4 Transmissores antes que enviem dados a Medeiros! Use a sinergia Acerola + Boleto [T] para varrer a praça!',
    ],
  },
  ep2_vex_fases: {
    title: 'O VIGIA — GENERAL VEX',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Enfrentar Vex',
    lines: [
      'General Vex domina três táticas:\n• 100%-65% HP: Investidas rápidas — use Parry [V] de Lima [1] ou Boleto [8]!\n• 65%-30% HP: Invoca Criaturas das Fendas — paralise-as com Marya [4]+[V]!',
      '• 30%-0% HP: Tornado de Plasma — carregue a barra da equipe e finalize Vex com a Ultimate Coletiva [R]!',
    ],
  },
  ep2_vex_ult_finish: {
    title: 'O VIGIA — GOLPE FINAL!',
    pauseAction: false,
    acceptKeys: ['KeyR', 'KeyE', 'Enter'],
    hint: 'PRESSIONE [R] ULTIMATE!',
    lines: [
      'A guarda de General Vex cedeu! A energia dos 8 guerreiros está no auge — pressione [R] agora para a Ultimate Coletiva!',
    ],
  },
  ep2_encerramento: {
    title: 'O VIGIA — CINZAS DO SESC',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Fechar',
    lines: [
      'Acrelândia respira sob a cúpula, mas o lar dos oito heróis virou poeira cósmica. A guerra agora segue para o coração de Santina.',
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
