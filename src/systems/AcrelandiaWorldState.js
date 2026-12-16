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
  ACRELANDIA_ESGOTO: 'ep2_esgoto_mercado',
  ACRELANDIA_CASA_LIMA: 'ep2_casa_lima',
  ACRELANDIA_BAIRRO_NORTE: 'ep2_bairro_norte',
  ACRELANDIA_DELEGACIA: 'ep2_delegacia',
  ACRELANDIA_HOSPITAL: 'ep2_hospital',
  ACRELANDIA_ESTACAO: 'ep2_estacao_onibus',
  ACRELANDIA_AVENIDA_SUL: 'ep2_avenida_sul',
  ACRELANDIA_SUBESTACAO: 'ep2_subestacao',
  ACRELANDIA_ESCOLA: 'ep2_escola_velha',
  ACRELANDIA_IGREJA: 'ep2_igreja_abrigo',
  ACRELANDIA_PREFEITURA_SAGUAO: 'ep2_prefeitura_saguao',
  ACRELANDIA_PREFEITURA_PORAO: 'ep2_prefeitura_porao',
  ACRELANDIA_PREFEITURA_GALERIA: 'ep2_prefeitura_galeria',
  ACRELANDIA_TORRE_FORJA: 'ep2_torre_forja',
  ACRELANDIA_PREFEITURA_SALA: 'ep2_prefeitura_sala',
  ACRELANDIA_PRACA_GUERRA: 'ep2_praca_guerra',
};

export const ARCHITECT_DOCUMENTS = {
  d1: {
    id: 'd1',
    num: 1,
    title: 'Doc. 1 — Protocolo de Colheita',
    location: 'Casa da Variante do Dz (Bairro Norte)',
    body:
      'FASE 1: ESTASE TEMPORAL. Congelar os habitantes mantém a assinatura vital ativa sem gerar resistência. ' +
      'A variante local do Dz mostrou imunidade parcial e foi arquivada como rascunho descartado.',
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
    const inheritedAmmo =
      typeof this.saveState?.STATE_MV_AMMO === 'number' && this.saveState.STATE_MV_AMMO >= 0
        ? this.saveState.STATE_MV_AMMO
        : 2;
    const defaults = {
      // Variáveis oficiais do Roteiro v2.4 (Ep. 2: Acrelândia em Caos)
      STATE_MV_AMMO: inheritedAmmo,
      mv_grimoire_pact: false,
      mv_corruption_seed: 0,
      boleto_ally_active: false,
      medeiros_boss_defeated: false,
      NEXT_LOCATION: 'Acrelândia',

      // Fluxo das 17 cenas (v2.4) + Expansão Cerco ao Templo + 5 Missões Secundárias
      cena01PracaAberturaDone: false,
      cena02BecoLutoDone: false,
      cena03TelaoSeen: false,
      cena04CapelaAlvesDone: false,
      cena05LipePracaDone: false,
      cena06MercadoBoletoDone: false,
      cena07GrimorioMvDone: false,
      cena07PactAmbushDone: false,
      cena08ResistenciaDone: false,
      cena09TelhadoCustoDone: false,
      bairroNorteCleared: false,
      atrioTemploCleared: false,
      geradorOesteDone: false,
      geradorLesteDone: false,
      antecamaraCleared: false,
      pactoNotado1Done: false,
      pactoNotado2Done: false,
      pactoNotado3Done: false,
      cena10MedeirosDone: false,
      cena11FendaSescDone: false,
      cena12DescansoDone: false,
      cena13FugaSacrificioDone: false,
      cena14EstradaFinalDone: false,

      // 10 Missões Secundárias de Acrelândia
      sideCasaLimaDone: false,
      sideHospitalDone: false,
      sideAvenidaSulDone: false,
      sidePocoDone: false,
      sideArenaEliteDone: false,
      sideDelegaciaDone: false,
      sideEstacaoDone: false,
      sideSubestacaoDone: false,
      sideEscolaDone: false,
      sideEsgotoDone: false,

      prologoConcluido: true,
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

  syncGlobalsToSave() {
    this.saveState.STATE_MV_AMMO = this.data.STATE_MV_AMMO;
    this.saveState.mv_grimoire_pact = Boolean(this.data.mv_grimoire_pact);
    this.saveState.mv_corruption_seed = Number(this.data.mv_corruption_seed || 0);
    this.saveState.boleto_ally_active = Boolean(this.data.boleto_ally_active);
    this.saveState.medeiros_boss_defeated = Boolean(this.data.medeiros_boss_defeated);
    this.saveState.NEXT_LOCATION = this.data.NEXT_LOCATION || 'Acrelândia';
  }

  setMvAmmo(val) {
    this.data.STATE_MV_AMMO = Math.max(0, Math.floor(Number(val) || 0));
    this.syncGlobalsToSave();
    return this.data.STATE_MV_AMMO;
  }

  activateGrimoirePact() {
    this.data.mv_grimoire_pact = true;
    this.data.mv_corruption_seed = Math.max(1, Number(this.data.mv_corruption_seed || 0));
    this.syncGlobalsToSave();
  }

  setCorruptionSeed(val) {
    this.data.mv_corruption_seed = Math.max(0, Math.min(2, Math.floor(Number(val) || 0)));
    this.syncGlobalsToSave();
  }

  setBoletoAllyActive(active) {
    this.data.boleto_ally_active = Boolean(active);
    this.syncGlobalsToSave();
  }

  markMedeirosDefeated() {
    this.data.medeiros_boss_defeated = true;
    this.data.cena10MedeirosDone = true;
    this.syncGlobalsToSave();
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

  getGeneratorsDone() {
    return (this.data.geradorOesteDone ? 1 : 0) + (this.data.geradorLesteDone ? 1 : 0);
  }

  getSideQuestsDone() {
    return [
      this.data.sideCasaLimaDone,
      this.data.sideHospitalDone,
      this.data.sideAvenidaSulDone,
      this.data.sidePocoDone,
      this.data.sideArenaEliteDone,
      this.data.sideDelegaciaDone,
      this.data.sideEstacaoDone,
      this.data.sideSubestacaoDone,
      this.data.sideEscolaDone,
      this.data.sideEsgotoDone,
    ].filter(Boolean).length;
  }

  // ===== Resumo para HUD / Menu (Episódio 2 v2.4 Super Expandido — 17 Cenas + 10 Side Quests) =====
  getObjectiveSummary() {
    if (!this.data.cena02BecoLutoDone) return 'Abertura: Praça do Caos e Beco Escuro';
    if (!this.data.cena04CapelaAlvesDone) return 'Cap. 1: Cruze a Praça até a Capela em Ruínas (Leste)';
    if (!this.data.cena05LipePracaDone) return 'Cap. 1: Volte à Praça Central (Estátua de Medeiros)';
    if (!this.data.cena06MercadoBoletoDone) return 'Cap. 2: Desça ao Mercado Negro (Oeste) e liberte Boleto';
    if (!this.data.cena07GrimorioMvDone) return 'Cap. 2: Alcova do Mercado Negro — O Grimório de Mv';
    if (!this.data.cena08ResistenciaDone) return 'Cap. 2: Fale com Boleto no Esconderijo da Resistência';
    if (!this.data.cena09TelhadoCustoDone) return 'Cap. 3: Suba ao Telhado do Mercado Negro';
    if (!this.data.bairroNorteCleared) return 'Cap. 3: Invada o Bairro Norte (Norte da Praça)';
    if (!this.data.atrioTemploCleared) return 'Cap. 3: Entre no Átrio do Templo-Pirâmide (Norte)';
    if (this.getGeneratorsDone() < 2) {
      return `Cap. 3: Destrua os 2 Geradores da Forja (${this.getGeneratorsDone()}/2 — Oeste/Leste)`;
    }
    if (!this.data.antecamaraCleared) return 'Cap. 3: Antecâmara da Forja (Norte do Átrio) — Guardião!';
    if (!this.data.medeiros_boss_defeated) return 'Cap. 3: Salão do Trono (Norte) — Medeiros (1850 HP)!';
    if (!this.data.cena13FugaSacrificioDone) return 'Clímax: Escape do Templo-Pirâmide em colapso!';
    return 'Ep. 2 Concluído — Próximo destino: Cânion das Teias!';
  }
}
