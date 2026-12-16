/**
 * Ep3CanionWorldState: Gerenciador de Estado Canônico do EPISÓDIO 3 — CÂNION DAS TEIAS (v2.0).
 * Controla: Lipe [7] jogável, retorno de Boleto [8], 3 Pilares, 4 Missões Secundárias,
 * Coroa de 7 Pontas, Queda das Máscaras (variants_unmasked) e transição para o Episódio 4 (Santina).
 */

export function createDefaultEp3CanionState() {
  return {
    NEXT_LOCATION: 'Cânion das Teias',
    party_elemental_forge: true,
    jason_hologram_power: true,
    mv_betrayal_triggered: true,
    lipe_playable: false,
    boleto_reunited: false,
    variants_unmasked: false,
    crown_seven_points: false,

    // Marcos narrativos (21 cenas)
    cena01_02AberturaDone: false,
    cena03ViadutoIntroDone: false,
    cena04SentinelaTeiasDone: false,
    cena05BoletoRefugioDone: false,
    cena06FogueiraDone: false,
    pilarNorteDone: false,
    pilarOesteDone: false,
    pilarLesteDone: false,
    mvCutscenePilar1Done: false,
    mvCutscenePilar2Done: false,
    cena10_11ComandanteMvDone: false,
    pracaVanguardaCleared: false,
    rampaPinaculoCleared: false,
    cena12SubidaPinaculoDone: false,
    cena13CoroaSetePontasDone: false,
    cena14_21FinalDone: false,
    ep3CanionComplete: false,

    // 4 Missões Secundárias Opcionais
    sideGatoStarted: false,
    sideGatoDone: false,
    sideFolhasFound: {}, // { f1: true, f2: true, f3: true }
    sideFolhasDone: false,
    sideEcoDone: false,
    sideConviccaoDone: false,

    seenVigiaHints: {},
    partyState: null,
  };
}

export class Ep3CanionWorldState {
  constructor(saveState) {
    this.saveState = saveState;
    if (!this.saveState.ep3Canion) {
      this.saveState.ep3Canion = createDefaultEp3CanionState();
    } else {
      this.saveState.ep3Canion = { ...createDefaultEp3CanionState(), ...this.saveState.ep3Canion };
    }
    this.data = this.saveState.ep3Canion;
  }

  hasSeenVigiaHint(id) {
    return Boolean(this.data.seenVigiaHints?.[id]);
  }

  markVigiaHintSeen(id) {
    if (!this.data.seenVigiaHints) this.data.seenVigiaHints = {};
    this.data.seenVigiaHints[id] = true;
  }

  getPilarsDone() {
    return (
      (this.data.pilarNorteDone ? 1 : 0) +
      (this.data.pilarOesteDone ? 1 : 0) +
      (this.data.pilarLesteDone ? 1 : 0)
    );
  }

  getFolhasCount() {
    return Object.keys(this.data.sideFolhasFound || {}).filter((k) => this.data.sideFolhasFound[k]).length;
  }

  getSideQuestsDone() {
    return (
      (this.data.sideGatoDone ? 1 : 0) +
      (this.data.sideFolhasDone ? 1 : 0) +
      (this.data.sideEcoDone ? 1 : 0) +
      (this.data.sideConviccaoDone ? 1 : 0)
    );
  }

  getObjectiveSummary() {
    if (!this.data.cena01_02AberturaDone) return 'Sobreviva aos batedores com Lipe [7] no Mirante';
    if (!this.data.cena04SentinelaTeiasDone) return 'Cruze o Viaduto Suspenso (Norte do Mirante)';
    if (!this.data.cena05BoletoRefugioDone) return 'Fale com Boleto na Fenda do Refúgio';
    if (!this.data.cena06FogueiraDone) return 'Converse na Fogueira do Refúgio [E]';
    const pil = this.getPilarsDone();
    if (pil < 3) return `Derrube os 3 Pilares do Medo (${pil}/3 — Norte, Oeste, Leste)`;
    if (!this.data.cena10_11ComandanteMvDone) return 'Encare Mv na saída Norte da Fenda do Refúgio';
    if (!this.data.cena14_21FinalDone) return 'Suba ao Pináculo das Teias e enfrente Mv!';
    return 'Cânion salvo! Rumo à Cidadela de Santina (Ep. 4)';
  }
}
