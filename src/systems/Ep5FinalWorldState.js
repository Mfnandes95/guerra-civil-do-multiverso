/**
 * Ep5FinalWorldState: Gerenciador de Estado Canônico do EPISÓDIO 5 — O ÚLTIMO DIA DO MULTIVERSO (v3.0).
 */

export function createDefaultEp5FinalState() {
  return {
    NEXT_LOCATION: 'Sesc Convergente',
    cena01_02AberturaDone: false,
    selo1QuadraDone: false,
    selo2BibliotecaDone: false,
    selo3FigueiraDone: false,
    quadraCleared: false,
    bibliotecaCleared: false,
    figueiraCleared: false,
    arquitetoSupremoDefeated: false,
    mvAdminDefeated: false,
    legoversoCreated: false,
    ep5FinalComplete: false,
    seenVigiaHints: {},
    partyState: null,
  };
}

export class Ep5FinalWorldState {
  constructor(saveState) {
    this.saveState = saveState;
    if (!this.saveState.ep5Final) {
      this.saveState.ep5Final = createDefaultEp5FinalState();
    } else {
      this.saveState.ep5Final = { ...createDefaultEp5FinalState(), ...this.saveState.ep5Final };
    }
    this.data = this.saveState.ep5Final;
  }

  hasSeenVigiaHint(id) {
    return Boolean(this.data.seenVigiaHints?.[id]);
  }

  markVigiaHintSeen(id) {
    if (!this.data.seenVigiaHints) this.data.seenVigiaHints = {};
    this.data.seenVigiaHints[id] = true;
  }

  getSelosDone() {
    return (
      (this.data.selo1QuadraDone ? 1 : 0) +
      (this.data.selo2BibliotecaDone ? 1 : 0) +
      (this.data.selo3FigueiraDone ? 1 : 0)
    );
  }

  getObjectiveSummary() {
    const s = this.getSelosDone();
    if (s < 3) return `Quebre os 3 Selos da Memória no Sesc Convergente (${s}/3)`;
    if (!this.data.arquitetoSupremoDefeated) return 'Suba ao Pátio Central (Norte) para enfrentar O Arquiteto Supremo!';
    if (!this.data.mvAdminDefeated) return 'Enfrente Mv, Administrador Central do Multiverso (6 Fases)!';
    return 'LegoVerso criado! O Último Dia do Multiverso concluído!';
  }
}
