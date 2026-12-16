/**
 * Ep4SantinaWorldState: Gerenciador de Estado Canônico do EPISÓDIO 4 — A GUERRA CIVIL EM SANTINA (v2.0).
 * Controla as 3 Frentes da Guerra Civil, Execução de Medeiros por Mv, Ambição de Mv (Senhor do Multiverso),
 * Revelação da Anomalia Dz, Protocolo Ômega e transição direta para o Episódio 5 (Sesc Convergente).
 */

export function createDefaultEp4SantinaState() {
  return {
    NEXT_LOCATION: 'Cidadela de Santina',
    crown_seven_points_complete: true,
    variants_allied: true,
    medeiros_killed_by_mv: false,
    mv_lord_ambition_revealed: false,
    dz_origin_revealed: false,
    omega_convergence_started: false,

    // Marcos narrativos (20 cenas)
    cena01_02PortoesDone: false,
    cena03DistritoDone: false,
    centralBloqueioDone: false,
    cena04CutsceneParalelaDone: false,
    cena05ReatoresIntroDone: false,
    reatoresNucleos: {}, // { n1: true, n2: true, n3: true }
    reatoresLesteDone: false,
    cena06PonteEcoDone: false,
    cena07_10CatacumbasMvDone: false,
    cena11PalacioEscadariaDone: false,
    cena12_20TronoFinalDone: false,
    ep4SantinaComplete: false,

    seenVigiaHints: {},
    partyState: null,
  };
}

export class Ep4SantinaWorldState {
  constructor(saveState) {
    this.saveState = saveState;
    if (!this.saveState.ep4Santina) {
      this.saveState.ep4Santina = createDefaultEp4SantinaState();
    } else {
      this.saveState.ep4Santina = { ...createDefaultEp4SantinaState(), ...this.saveState.ep4Santina };
    }
    this.data = this.saveState.ep4Santina;
  }

  hasSeenVigiaHint(id) {
    return Boolean(this.data.seenVigiaHints?.[id]);
  }

  markVigiaHintSeen(id) {
    if (!this.data.seenVigiaHints) this.data.seenVigiaHints = {};
    this.data.seenVigiaHints[id] = true;
  }

  getNucleosDone() {
    return Object.keys(this.data.reatoresNucleos || {}).filter((k) => this.data.reatoresNucleos[k]).length;
  }

  getObjectiveSummary() {
    if (!this.data.cena01_02PortoesDone) return 'Abra caminho nos Portões de Ferro de Santina';
    if (!this.data.centralBloqueioDone) return 'Desative a Central de Bloqueio no Distrito Central';
    if (!this.data.reatoresLesteDone) return `Destrua os 3 Núcleos dos Reatores Leste (${this.getNucleosDone()}/3)`;
    if (!this.data.cena07_10CatacumbasMvDone) return 'Desça às Catacumbas de Santina (Norte do Distrito)';
    if (!this.data.cena11PalacioEscadariaDone) return 'Suba a Escadaria do Palácio atrás de Mv!';
    if (!this.data.cena12_20TronoFinalDone) return 'Confronte O Arquiteto e Mv na Sala do Trono!';
    return 'Protocolo Ômega ativo! Rumo ao Episódio 5 (O Sesc Convergente)!';
  }
}
