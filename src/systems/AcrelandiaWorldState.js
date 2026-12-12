/**
 * AcrelandiaWorldState: Gerenciador de Estado do Mundo do Episódio 2
 * ("Acrelândia: Cinzas e Estática").
 *
 * Controla:
 * - Zonas exploráveis (Prólogo + 6 Zonas Principais + Sub-zonas de Acrelândia)
 * - Mecânica de Estase (FROZEN_STASIS) e contador de Civis libertados (0/25)
 * - Cargas de Estática coletadas ao limpar inimigos do setor
 * - Cristais do Escudo (0/3) obrigatórios para a cúpula no Capítulo 3
 * - Documentos do Arquiteto (0/4) com registro de lore para o menu de diário
 * - Poções de Cura coletáveis (máx. 10 no episódio; restauram 50% HP)
 * - Missões Secundárias 1 a 9 e upgrades de personagens (Acerola, Marya)
 */

export const EP2_ZONES = {
  SESC_PATIO_DESTRUIDO: 'ep2_sesc_patio',
  ACRELANDIA_PRACA: 'ep2_praca_central',
  ACRELANDIA_POCO: 'ep2_poco_caverna',
  ACRELANDIA_MERCADO: 'ep2_mercado',
  ACRELANDIA_CASA_LIMA: 'ep2_casa_lima',
  ACRELANDIA_BAIRRO_NORTE: 'ep2_bairro_norte',
  ACRELANDIA_HOSPITAL: 'ep2_hospital',
  ACRELANDIA_AVENIDA_SUL: 'ep2_avenida_sul',
  ACRELANDIA_IGREJA: 'ep2_igreja_abrigo',
  ACRELANDIA_PREFEITURA_SAGUAO: 'ep2_prefeitura_saguao',
  ACRELANDIA_PREFEITURA_PORAO: 'ep2_prefeitura_porao',
  ACRELANDIA_PREFEITURA_GALERIA: 'ep2_prefeitura_galeria',
  ACRELANDIA_PREFEITURA_SALA: 'ep2_prefeitura_sala',
  ACRELANDIA_PRACA_GUERRA: 'ep2_praca_guerra',
};

export const ARCHITECT_DOCUMENTS = {
  d1: {
    id: 'd1',
    num: 1,
    title: 'Doc. 1 — Protocolo de Colheita',
    location: 'Casa da Variante de Lima (Bairro Norte)',
    body:
      'FASE 1: ESTASE TEMPORAL. Congelar os habitantes mantém a assinatura vital ativa sem gerar resistência. ' +
      'A variante local de Marcelo Lima mostrou imunidade parcial e foi arquivada como rascunho descartado.',
  },
  d2: {
    id: 'd2',
    num: 2,
    title: 'Doc. 2 — Projeto Acrelândia',
    location: 'Cofre do Prefeito (Código 13-7-1)',
    body:
      'Usar Acrelândia como bateria dimensional para estabilizar a ponte entre o Sesc e Santina. ' +
      'Os quatro transmissores da praça drenam o campo de estase diretamente para o trono de Medeiros.',
  },
  d3: {
    id: 'd3',
    num: 3,
    title: 'Doc. 3 — A Distração Perfeita',
    location: 'Cofre do Prefeito (Código 13-7-1)',
    body:
      'Enquanto os sete sobreviventes do Sesc lutam para salvar civis em Acrelândia, a âncora do universo ' +
      'deles permanece desprotegida. Assim que a carga atingir 100%, detonar o Sesc por dentro.',
  },
  d4: {
    id: 'd4',
    num: 4,
    title: 'Doc. 4 — O Supremo Tirano',
    location: 'Avenida Sul / Praça da Torre',
    body:
      'Medeiros não é um conquistador comum: é a variante mais velha e cicatrizada de Mv que aceitou o ' +
      'pacto integral. Se os sobreviventes cruzarem para Santina, a Guarda Suprema estará pronta.',
  },
};

export const MAX_EP2_CIVILS = 25;
export const MAX_EP2_CRYSTALS = 3;
export const MAX_EP2_DOCUMENTS = 4;
export const MAX_EP2_POTIONS_COLLECTIBLE = 10;

export class AcrelandiaWorldState {
  constructor(saveState) {
    this.saveState = saveState;
    if (!this.saveState.ep2) {
      this.saveState.ep2 = {};
    }
    this.data = this.saveState.ep2;
    this.ensureDefaults();
  }

  ensureDefaults() {
    const defaults = {
      prologoConcluido: false,
      pracaIntroSeen: false,
      pracaBotsDone: false,
      seuJoaquimFreed: false,
      limaRopeDrawn: false,
      pocoIntroSeen: false,
      pocoWaveDone: false,
      pocoDone: false,
      mercadoIntroSeen: false,
      mercadoWaveDone: false,
      mercadoDone: false,
      acerolaUpgrade: false,
      casaLimaPortaoSeen: false,
      casaLimaDone: false,
      hospitalIntroSeen: false,
      hospitalWaveDone: false,
      hospitalPotionsTaken: false,
      maryaUpgrade: false,
      avenidaWaveDone: false,
      avenidaProfessoraDone: false,
      prefeituraSaguaoSeen: false,
      prefeituraBotsDone: false,
      boletoPuzzleAndrey: false,
      boletoPuzzleMarya: false,
      boletoFreed: false,
      galeriaDone: false,
      cofreCodigoEncontrado: false,
      prefeitoDefeated: false,
      cofreDone: false,
      cap3Started: false,
      cap3Onda1Done: false,
      escudoAtivado: false,
      transmissoresDone: false,
      vexDefeated: false,
      ep2Complete: false,
      staticCharges: 0,
      potionsCollected: 0,
      civisResgatados: [],
      cristais: [],
      documentos: [],
      clearedSectors: [],
      vigiaHintsSeen: [],
    };

    Object.entries(defaults).forEach(([k, v]) => {
      if (this.data[k] === undefined) {
        this.data[k] = Array.isArray(v) ? [...v] : v;
      }
    });
  }

  // ===== Zonas & Setores =====
  markSectorCleared(sectorKey, staticChargeReward = 1) {
    if (!this.data.clearedSectors.includes(sectorKey)) {
      this.data.clearedSectors.push(sectorKey);
    }
    this.data.staticCharges = (this.data.staticCharges || 0) + staticChargeReward;
  }

  isSectorCleared(sectorKey) {
    return this.data.clearedSectors.includes(sectorKey);
  }

  // ===== Mecânica de Estase (FROZEN_STASIS -> FREED) =====
  getCivilState(civilId) {
    return this.data.civisResgatados.includes(civilId) ? 'FREED' : 'FROZEN_STASIS';
  }

  freeCivil(civilId) {
    if (this.data.civisResgatados.includes(civilId)) return false;
    this.data.civisResgatados.push(civilId);
    return true;
  }

  getCivilsCount() {
    return this.data.civisResgatados.length;
  }

  // ===== Cristais do Escudo (0/3) =====
  collectCrystal(crystalId) {
    if (this.data.cristais.includes(crystalId)) return false;
    this.data.cristais.push(crystalId);
    return true;
  }

  getCrystalsCount() {
    return this.data.cristais.length;
  }

  hasAllCrystals() {
    return this.data.cristais.length >= MAX_EP2_CRYSTALS;
  }

  // ===== Documentos do Arquiteto (0/4) =====
  collectDocument(docId) {
    if (this.data.documentos.includes(docId)) return false;
    this.data.documentos.push(docId);
    return true;
  }

  getDocumentsCount() {
    return this.data.documentos.length;
  }

  getUnlockedDocuments() {
    return this.data.documentos
      .map((id) => ARCHITECT_DOCUMENTS[id])
      .filter(Boolean)
      .sort((a, b) => a.num - b.num);
  }

  // ===== Poções de Cura (máx. 10 coletáveis) =====
  grantPotions(amount, partyManager) {
    const remainingCap = Math.max(0, MAX_EP2_POTIONS_COLLECTIBLE - (this.data.potionsCollected || 0));
    const granted = Math.min(amount, remainingCap);
    if (granted > 0) {
      this.data.potionsCollected = (this.data.potionsCollected || 0) + granted;
      if (partyManager) {
        partyManager.potions = Math.min(MAX_EP2_POTIONS_COLLECTIBLE, partyManager.potions + granted);
      }
    }
    return granted;
  }

  // ===== O Vigia (deduplicação de dicas) =====
  hasSeenVigiaHint(hintId) {
    return this.data.vigiaHintsSeen.includes(hintId);
  }

  markVigiaHintSeen(hintId) {
    if (!this.data.vigiaHintsSeen.includes(hintId)) {
      this.data.vigiaHintsSeen.push(hintId);
    }
  }

  // ===== Resumo para HUD / Menu =====
  getObjectiveSummary() {
    if (!this.data.prologoConcluido) return 'Prólogo: Fuga do Colapso do Sesc';
    if (!this.data.pracaBotsDone) return 'Cap. 1: Elimine os 6 Bots na Praça Central';
    if (!this.data.boletoFreed) return 'Cap. 2: Invada a Prefeitura e liberte Boleto no Subsolo';
    if (!this.data.prefeitoDefeated) return 'Cap. 2: Purifique o Prefeito Corrompido';
    if (!this.data.cofreCodigoEncontrado) return 'Cap. 2: Ache o papel c/ o código do cofre (Galeria Oeste)';
    if (!this.data.cofreDone) return 'Cap. 2: Abra o Cofre do Prefeito (13-7-1)';
    if (!this.hasAllCrystals()) {
      return `Reúna os Cristais do Escudo (${this.getCrystalsCount()}/3) e volte ao Coreto`;
    }
    if (!this.data.cap3Started) return 'Cap. 3: Ative o Coreto na Praça Central';
    if (!this.data.escudoAtivado) return 'Cap. 3: Instale os 3 Cristais no Coreto';
    if (!this.data.transmissoresDone) return 'Cap. 3: Destrua os 4 Transmissores (60s)!';
    if (!this.data.vexDefeated) return 'Cap. 3: Derrote o General Vex!';
    return 'Episódio 2 Concluído — Rumo a Santina!';
  }
}
