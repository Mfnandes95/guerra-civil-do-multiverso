/**
 * Sistema de salvamento persistente usando localStorage.
 * Gerencia o progresso completo do Episódio 1 ("O Último Dia no Sesc"),
 * os 7 personagens jogáveis (+ O Vigia no New Game+ via vigia_unlocked / good_ending),
 * e mantém compatibilidade com o Episódio 2 ("Acrelândia").
 */

import { EP1_CHARACTERS, getCharacterById } from '../data/characters.js';

const SAVE_STORAGE_KEY = 'gcm_ep1_save_v5';
const GLOBAL_META_KEY = 'gcm_global_meta_v1';

// Liberação temporária de todas as fases, episódios (Ep. 1–5), New Game+ (O Vigia),
// Galeria/Modo Livre e personagens. Altere para `false` para restaurar a progressão normal.
export const TEMPORARY_UNLOCK_ALL = true;

function loadGlobalMeta() {
  try {
    const raw = window.localStorage.getItem(GLOBAL_META_KEY);
    if (!raw) {
      return {
        vigia_unlocked: false,
        good_ending: false,
        ep1_complete: false,
        ep2_complete: false,
        ep3_complete: false,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      vigia_unlocked: Boolean(parsed?.vigia_unlocked),
      good_ending: Boolean(parsed?.good_ending),
      ep1_complete: Boolean(parsed?.ep1_complete),
      ep2_complete: Boolean(parsed?.ep2_complete),
      ep3_complete: Boolean(parsed?.ep3_complete),
    };
  } catch (_e) {
    return {
      vigia_unlocked: false,
      good_ending: false,
      ep1_complete: false,
      ep2_complete: false,
      ep3_complete: false,
    };
  }
}

function saveGlobalMeta(partialMeta) {
  try {
    const merged = { ...loadGlobalMeta(), ...(partialMeta || {}) };
    window.localStorage.setItem(GLOBAL_META_KEY, JSON.stringify(merged));
    return merged;
  } catch (_e) {
    // Ignora ambiente sem storage
    return loadGlobalMeta();
  }
}

function defaultPartyState(vigiaUnlocked = false, isNewGamePlus = false) {
  const party = {};
  EP1_CHARACTERS.forEach((ch) => {
    const isVigia = ch.numId === 8;
    const unlockedAtStart = isVigia && vigiaUnlocked && isNewGamePlus;
    party[ch.numId] = {
      numId: ch.numId,
      id: ch.id,
      name: ch.name,
      unlocked: unlockedAtStart,
      has_weapon: unlockedAtStart,
      combat_enabled: unlockedAtStart,
      weapon: unlockedAtStart ? ch.weapon : 'Desarmado (Estudante)',
      hp: ch.stats.hp,
      maxHp: ch.stats.hp,
      energy: ch.stats.energy ?? 100,
      maxEnergy: ch.stats.energy ?? 100,
    };
  });
  return party;
}

function defaultFlags() {
  return {
    // === ROTEIRO OFICIAL EPISÓDIO 1 (v2.4 — 23 CENAS) ===
    // Estados Globais Oficiais
    STATE_MV_AMMO: 1,                // Começa em 1 -> 0 (Cena 11) -> 3 (Cena 14) -> 2 (Cena 17)
    hub_quests_done: 0,              // 0..5 (calculado por hubQuestsCompleted.length sem duplicação)
    hubQuestsCompleted: [],          // ['mv_cat', 'quadra_penalties', 'biblioteca_clarice', 'capela_alves', 'patio_marya']
    sesc_integrity_bar: 100,         // Cena 18: 100 -> 65 -> 30 -> 0

    // Abertura & Capítulo 1 — A Turma (Cenas 01–09)
    prologueOpeningSeen: false,      // Cenas 01 & 02 (Dimensão do Vigia + Estacionamento)
    questMvCatDone: false,           // Cena 04: Figueira — Mv & Gato Siamês (STATE_MV_AMMO = 1)
    questQuadraPenaltyDone: false,   // Cena 05: Campo Society — Acerola & Jason (QTE Pênaltis)
    questClariceDone: false,         // Cena 06: Biblioteca — Andrey & Dona Clarice (Debate Jurídico)
    questAlvesDone: false,           // Cena 07: Capela — Seminarista Alves (Vade retro, quá-quá)
    questMaryaDone: false,           // Cena 08: Banco Curvo — Marya (CASA / BR-364)
    escadariaReunidaDone: false,     // Cena 09: Grande Escadaria + Boleto (7ª Ponta)

    // Capítulo 2 — O Fim do Semestre (Cenas 10–12)
    skySplitDone: false,             // Cena 10: O Céu se Parte + O Arquiteto
    fragmentoDefeated: false,        // Cena 11: Chefe O Fragmento (3 Fases -> STATE_MV_AMMO = 0)
    lipeIntroDone: false,            // Cena 12: Lipe, o Mago (35 anos, não jogável)

    // Capítulo 3 — A Primeira Incursão (Cenas 13–17)
    subsoloReuniaoDone: false,       // Cena 13: Subsolo/Vestiário (Mesa Ping-Pong + 7ª Ponta)
    armarioUpgradesDone: false,      // Cena 14: Armário/Almoxarifado (5 upgrades -> STATE_MV_AMMO = 3)
    corredorVigiaSeen: false,        // Cena 15: Corredor — Acerola atravessa O Vigia sem vê-lo
    medeirosDefeated: false,         // Cenas 16 & 17: Medeiros & Soldados (STATE_MV_AMMO = 2)

    // Clímax, Conclusão & Pós-Créditos (Cenas 18–23)
    fugaSescDone: false,             // Cena 18: Fuga do Sesc (sesc_integrity_bar -> 0)
    pracaCaosDone: false,            // Cena 19: Acrelândia, Praça do Caos + Desenho Rasurado

    // === COMPATIBILIDADE COM FLAGS LEGADAS ===
    talkedMv: false,
    notaRasgadaColetada: false,
    talkedAlves: false,
    talkedAndrey: false,
    playedDiceMinigame: false,
    talkedQuadra: false,
    playedSoccerMinigame: false,
    prologueCompleted: false,
    cena6SkirmishDone: false,
    acerolaUnlocked: false,
    jasonUnlocked: false,
    maryaUnlocked: false,
    alvesUnlocked: false,
    andreyUnlocked: false,
    mvUnlocked: false,
    paginasCaderno: [],
    missao1CadernoDone: false,
    missao2ResenhaDone: false,
    orbesMemoria: [],
    missao3MemoriaDone: false,
    bossDefeated: false,
    chapter1Complete: false,
    collectedItems: [],
    loreRiftsClosed: [],
  };
}

function defaultEquipment() {
  return {
    dadoSorte: false,
    lancaGrafite: false,
    resenhaAbencoada: false,
    memoriaEstabilizada: false,
    // Upgrades oficiais da Cena 14 (Armário / Almoxarifado)
    jasonLeadGloves: false,      // Luvas de boxe com chapas de chumbo
    acerolaArmorV2: false,       // Manopla v2.0 + Caneleiras de hóquei (+40% armadura)
    andreyJudgeGavel: false,     // Martelo de juiz cerimonial em madeira de lei/aço-carbono
    maryaHighVoltageWhip: false, // Chicote trançado de alta tensão
    mvBrassAmmoBox: false,       // Caixa de latão (STATE_MV_AMMO = 3)
  };
}

function defaultCap2Flags() {
  return {
    c2_introSeen: false,
    c2_doorUnlocked: false,
    c2_pactAwakened: false,
    c2_etherealUnlocked: false,
    c2_lousaClueRead: false,
    c2_lousaSeq: [],
    c2_lousaPuzzleDone: false,
    c2_setor1WavesDone: false,
    c2_pagina1: false,
    c2_labIntroSeen: false,
    c2_mirrors: [1, 2, 1], // 0 = alinhado horizontalmente com o cofre!
    c2_vaultOpened: false,
    c2_pagina2: false,
    c2_bloodThirst: false,
    c2_pagina3: false,
    c2_reflexoDefeated: false,
    c2_drainUnlocked: false,
    c2_sideLockers: [],
    c2_sideReactors: [],
    c2_sideDossiers: [],
    c2_elixirs: 2,
    c2_tonicos: 1,
    c2_collectedItems: [],
    c2_maxHpBonus: 0,
    c2_atkBonusPct: 0,
    c2_sacrificedMemory: null, // 'memoria_1' | 'memoria_2' | 'memoria_3'
    c2_guardiaoDefeated: false,
    c2_chapter2Complete: false,
  };
}

function defaultCap3Flags() {
  return {
    c3_demonioDefeated: false,
    c3_rosarioContas: [],
    c3_rosarioDone: false,
    c3_part2Started: false,
    c3_caliceBonus: false,
    c3_aurisdeteDefeated: false,
    c3_interrogatorioDone: false,
    c3_collectedItems: [],
    c3_complete: false,
  };
}

function defaultEp2Flags() {
  return {
    // === ROTEIRO OFICIAL EPISÓDIO 2: ACRELÂNDIA EM CAOS (v2.4 — 17 CENAS) ===
    STATE_MV_AMMO: 2,               // Herdado do Ep. 1 (2 -> 1 na Cena 10 contra Medeiros)
    mv_grimoire_pact: false,        // Ativado na Cena 07 (desbloqueia Pacto Demoníaco)
    mv_corruption_seed: 0,          // 0 -> 1 (Cena 07) -> 2 (Cena 09) para o Ep. 3
    boleto_ally_active: false,      // true (Cena 06) -> false (Cena 13 sacrifício)
    medeiros_boss_defeated: false,  // true na Cena 10
    NEXT_LOCATION: 'Acrelândia',    // Salvo como "Cânion das Teias" ao concluir Ep. 2

    // Progressão linear das 17 Cenas (v2.4)
    cena01PracaAberturaDone: false,
    cena02BecoLutoDone: false,
    cena03TelaoSeen: false,
    cena04CapelaAlvesDone: false,
    cena05LipePracaDone: false,
    cena06MercadoBoletoDone: false,
    cena07GrimorioMvDone: false,
    cena08ResistenciaDone: false,
    cena09TelhadoCustoDone: false,
    cena10MedeirosDone: false,
    cena11FendaSescDone: false,
    cena12DescansoDone: false,
    cena13FugaSacrificioDone: false,
    cena14EstradaFinalDone: false,
    ep2Complete: false,

    // Compatibilidade preservada com flags anteriores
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
    staticCharges: 0,
    potionsCollected: 0,
    civisResgatados: [],
    cristais: [],
    documentos: [],
    clearedSectors: [],
    vigiaHintsSeen: [],
  };
}

function defaultEp3Flags() {
  return {
    // === VARIÁVEIS GLOBAIS OFICIAIS DO EPISÓDIO 3 (v2.7 — RENASCIMENTO) ===
    STATE_MV_AMMO: 1,
    mv_betrayal_triggered: false,
    party_elemental_forge: false,
    jason_hologram_power: false,
    sector_acrelandia_erased: false,
    NEXT_LOCATION: 'Fronteira de Acrelândia',

    // Progressão das 20 Cenas (A Frota do Arquiteto v2.7)
    cena01_02AberturaDone: false,
    cena03BombardeioDone: false,
    cena04PassarelaMvDone: false,
    cena05CorridaDone: false,
    cena06PortoDefesaDone: false,
    cena07LipeDone: false,
    cena08ForjaDone: false,
    cena09PortalDone: false,
    cena10_11TraicaoDone: false,
    cena12DueloMvDone: false,
    cena13LutoDone: false,
    cena14RenascimentoDone: false,
    cena15PonteFugaDone: false,
    cena16_20FinalDone: false,
    ep3Complete: false,

    // Compatibilidade com flags legadas
    prologoConcluido: false,
    becoIntroSeen: false,
    monitorNoticiasSeen: false,
    sideMapaRedeDone: false,
    sideSuprimentosDone: false,
    sideRastroDone: false,
    torreEntradaSeen: false,
    portaMagneticaAberta: false,
    sideArquivoVariantesDone: false,
    sideSabotagemDone: false,
    labMiniBossDefeated: false,
    chaveAcessoColetada: false,
    gauntletIntroSeen: false,
    gauntletStarted: false,
    currentDuelIndex: 0,
    duelResults: [],
    gauntletCompleted: false,
    boletoStatus: 'MISSING',
    recruitedVariants: [],
    activeWarriorsCount: 7,
    stealthTakedowns: 0,
    vigiaHintsSeen: [],
  };
}

class SaveSystemClass {
  constructor() {
    this.activeState = null;
  }

  hasSave() {
    return this.load() !== null;
  }

  getGlobalMeta() {
    return loadGlobalMeta();
  }

  isVigiaUnlocked() {
    if (TEMPORARY_UNLOCK_ALL) return true;
    const meta = loadGlobalMeta();
    return Boolean(meta.vigia_unlocked || this.activeState?.vigia_unlocked);
  }

  /**
   * Marca a conclusão permanente de um episódio (progressão linear: Ep.1 -> Ep.2 -> Ep.3).
   */
  markEpisodeComplete(epNum) {
    const updates = {};
    if (epNum >= 1) updates.ep1_complete = true;
    if (epNum >= 2) updates.ep2_complete = true;
    if (epNum >= 3) updates.ep3_complete = true;
    return saveGlobalMeta(updates);
  }

  /**
   * Verifica se um episódio está desbloqueado na campanha linear:
   * - Ep. 1: sempre aberto
   * - Ep. 2: liberado após concluir o Episódio 1
   * - Ep. 3: liberado após concluir o Episódio 2
   */
  isEpisodeUnlocked(epNum) {
    if (TEMPORARY_UNLOCK_ALL) return true;
    if (epNum <= 1) return true;
    const meta = loadGlobalMeta();
    const st = this.activeState || this.load();
    if (epNum === 2) {
      return Boolean(
        meta.ep1_complete ||
        st?.flags?.chapter1Complete ||
        st?.cap3?.c3_complete ||
        (st?.activeChapter ?? 0) >= 4
      );
    }
    if (epNum === 3) {
      return Boolean(
        meta.ep2_complete ||
        st?.ep2?.ep2Complete ||
        (st?.activeChapter ?? 0) >= 5
      );
    }
    return false;
  }

  /**
   * Marca Final Bom da campanha completa (good_ending = true -> vigia_unlocked = true),
   * desbloqueando O Vigia como 8º personagem jogável no New Game+ com atributos divinos.
   */
  unlockGoodEndingAndVigia() {
    const meta = saveGlobalMeta({ vigia_unlocked: true, good_ending: true });
    if (this.activeState) {
      this.activeState.good_ending = true;
      this.activeState.vigia_unlocked = true;
      this.persist(this.activeState);
    }
    return meta;
  }

  createNewSave(characterId = 'marcelo_lima', options = {}) {
    const meta = loadGlobalMeta();
    const isNewGamePlus = Boolean(options.newGamePlus && meta.vigia_unlocked);
    const vigiaUnlocked = Boolean(meta.vigia_unlocked);
    const hero = getCharacterById(characterId);
    const nowIso = new Date().toISOString();

    const party = defaultPartyState(vigiaUnlocked, isNewGamePlus);

    const newState = {
      version: 5,
      part: 1,
      activeChapter: 1,
      chapter: 0,
      chapterName: 'Prólogo — O Último Dia no Sesc',
      areaId: 'sesc_patio_central',
      facing: 'down',
      selectedCharacterId: hero.id,
      activeCharNum: 1,
      combat_enabled: isNewGamePlus,
      has_weapon: isNewGamePlus,
      newGamePlus: isNewGamePlus,
      good_ending: Boolean(meta.good_ending),
      vigia_unlocked: vigiaUnlocked,
      unlockedCharacters: isNewGamePlus ? ['marcelo_lima', 'vigia'] : ['marcelo_lima'],
      party,
      hp: hero.stats.hp,
      maxHp: hero.stats.hp,
      ink: 100,
      maxInk: 100,
      ultimate: 0,
      maxUltimate: 100,
      potions: 2,
      isotonicos: 0,
      salgados: 1,
      cafes: 1,
      coins: 25,
      difficulty: this.getDifficulty(),
      freeRoamChapters: [],
      position: { x: 248, y: 222 },
      playTimeSeconds: 0,
      saveCount: 1,
      equipment: defaultEquipment(),
      flags: defaultFlags(),
      cap2: defaultCap2Flags(),
      cap3: defaultCap3Flags(),
      ep2: defaultEp2Flags(),
      ep3: defaultEp3Flags(),
      createdAt: nowIso,
      updatedAt: nowIso,
      STATE_MV_AMMO: 1,
      hub_quests_done: 0,
      sesc_integrity_bar: 100,
    };

    if (isNewGamePlus) {
      // No New Game+, Dz e O Vigia já podem ser alternados imediatamente após o Prólogo ou já têm armas divinas disponíveis
      newState.party[1].unlocked = true;
      newState.party[1].has_weapon = true;
      newState.party[1].combat_enabled = true;
      newState.party[1].weapon = EP1_CHARACTERS[0].weapon;
    }

    this.activeState = newState;
    this.persist(newState);
    return newState;
  }

  /**
   * UnlockCharacter(char_id): Desbloqueia personagem (1 a 8) durante o Capítulo 1
   * e equipa sua arma inicial conforme a seção 4 do GDD.
   */
  unlockEp1Character(charNumOrId) {
    const st = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const def = typeof charNumOrId === 'number'
      ? EP1_CHARACTERS.find((c) => c.numId === charNumOrId)
      : EP1_CHARACTERS.find((c) => c.id === charNumOrId);
    if (!def) return st;

    if (!st.party) {
      st.party = defaultPartyState(st.vigia_unlocked, st.newGamePlus);
    }

    const bonusMult = st.equipment?.memoriaEstabilizada ? 1.25 : 1.0;
    const maxEnergy = Math.round((def.stats.energy ?? 100) * bonusMult);

    st.party[def.numId] = {
      numId: def.numId,
      id: def.id,
      name: def.name,
      unlocked: true,
      has_weapon: true,
      combat_enabled: true,
      weapon: def.weapon,
      hp: def.stats.hp,
      maxHp: def.stats.hp,
      energy: maxEnergy,
      maxEnergy,
    };

    st.combat_enabled = true;
    st.has_weapon = true;
    st.unlockedCharacters = Array.from(new Set([...(st.unlockedCharacters || []), def.id]));
    this.activeState = st;
    this.persist(st);
    return st;
  }

  /**
   * Garante consistência da variável global STATE_MV_AMMO:
   * 1 (início / Cena 04) -> 0 (Cena 11 Fragmento) -> 3 (Cena 14 Armário) -> 2 (Cena 17 Medeiros).
   */
  setMvAmmo(value) {
    const st = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const clean = Math.max(0, Math.floor(Number(value) || 0));
    st.STATE_MV_AMMO = clean;
    if (!st.flags) st.flags = defaultFlags();
    st.flags.STATE_MV_AMMO = clean;
    this.activeState = st;
    this.persist(st);
    return clean;
  }

  getMvAmmo() {
    const st = this.activeState || this.load();
    if (!st) return 1;
    if (typeof st.STATE_MV_AMMO === 'number') return st.STATE_MV_AMMO;
    if (typeof st.flags?.STATE_MV_AMMO === 'number') return st.flags.STATE_MV_AMMO;
    return 1;
  }

  /**
   * Registra uma das 5 missões do Hub do Capítulo 1 sem risco de contagem duplicada
   * ou pulo de contador (corrige bug += 2 / += 3 / += 4).
   */
  markHubQuestDone(questId) {
    const VALID_HUB_QUESTS = [
      'mv_cat',
      'quadra_penalties',
      'biblioteca_clarice',
      'capela_alves',
      'patio_marya',
    ];
    if (!VALID_HUB_QUESTS.includes(questId)) return this.getHubQuestsDone();
    const st = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    if (!st.flags) st.flags = defaultFlags();
    const list = Array.isArray(st.flags.hubQuestsCompleted) ? st.flags.hubQuestsCompleted : [];
    if (!list.includes(questId)) {
      list.push(questId);
    }
    st.flags.hubQuestsCompleted = list;
    st.flags.hub_quests_done = list.length;
    st.hub_quests_done = list.length;
    this.activeState = st;
    this.persist(st);
    return list.length;
  }

  getHubQuestsDone() {
    const st = this.activeState || this.load();
    if (!st?.flags) return 0;
    const list = Array.isArray(st.flags.hubQuestsCompleted) ? st.flags.hubQuestsCompleted : [];
    return list.length;
  }

  /**
   * Atualiza a barra de integridade estrutural do Sesc durante a Fuga (Cena 18: 100 -> 65 -> 30 -> 0).
   */
  setSescIntegrity(val) {
    const st = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const clamped = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
    st.sesc_integrity_bar = clamped;
    if (!st.flags) st.flags = defaultFlags();
    st.flags.sesc_integrity_bar = clamped;
    this.activeState = st;
    this.persist(st);
    return clamped;
  }

  /**
   * Aplica todos os 5 upgrades da Cena 14 (Armário / Almoxarifado) e eleva STATE_MV_AMMO para 3.
   */
  applyArmarioUpgrades(playerRef = null) {
    const st = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    if (!st.equipment) st.equipment = defaultEquipment();
    st.equipment.jasonLeadGloves = true;
    st.equipment.acerolaArmorV2 = true;
    st.equipment.andreyJudgeGavel = true;
    st.equipment.maryaHighVoltageWhip = true;
    st.equipment.mvBrassAmmoBox = true;

    // +40% de armadura/HP para Acerola (slot 2)
    if (st.party?.[2]) {
      st.party[2].maxHp = Math.max(st.party[2].maxHp, 224);
      st.party[2].hp = st.party[2].maxHp;
      st.party[2].weapon = 'Manopla v2.0 + Caneleiras de Hóquei (+40% Armadura)';
    }
    if (st.party?.[3]) st.party[3].weapon = 'Luvas de Boxe com Chapas de Chumbo';
    if (st.party?.[4]) st.party[4].weapon = 'Chicote Trançado de Alta Tensão';
    if (st.party?.[6]) st.party[6].weapon = 'Martelo de Juiz Cerimonial (Aço-Carbono)';
    if (st.party?.[7]) st.party[7].weapon = 'Canhão de Sucata + Caixa de Latão (3 Munições)';

    if (playerRef?.party) {
      [2, 3, 4, 6, 7].forEach((n) => {
        if (playerRef.party[n] && st.party?.[n]) {
          playerRef.party[n].maxHp = st.party[n].maxHp;
          playerRef.party[n].hp = st.party[n].maxHp;
          playerRef.party[n].weapon = st.party[n].weapon;
        }
      });
      playerRef.equipment = { ...(playerRef.equipment || {}), ...st.equipment };
    }

    st.flags.armarioUpgradesDone = true;
    this.activeState = st;
    this.setMvAmmo(3);
    return st;
  }

  startChapter2FromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const hero = getCharacterById('marcelo_vitor');
    const nextState = {
      ...base,
      activeChapter: 2,
      chapter: 2,
      chapterName: 'Cap. 2 — O Grimório',
      areaId: 'bloco_b_corredor',
      facing: 'right',
      selectedCharacterId: 'marcelo_vitor',
      hp: hero.stats.hp,
      maxHp: hero.stats.hp,
      position: { x: 48, y: 112 },
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  startChapter3FromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const hero = getCharacterById('marcelo_alves');
    const nextState = {
      ...base,
      activeChapter: 3,
      chapter: 3,
      chapterName: 'Cap. 3 — A Fé do Seminarista',
      areaId: 'corredor_vitrais',
      facing: 'right',
      selectedCharacterId: 'marcelo_alves',
      hp: hero.stats.hp,
      maxHp: hero.stats.hp,
      position: { x: 46, y: 84 },
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  startEpisode2FromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const inheritedAmmo = typeof base.STATE_MV_AMMO === 'number' && base.STATE_MV_AMMO > 0 ? base.STATE_MV_AMMO : 2;
    const ep2Init = defaultEp2Flags();
    ep2Init.STATE_MV_AMMO = inheritedAmmo;

    const nextState = {
      ...base,
      version: 5,
      part: 5,
      activeChapter: 4,
      chapter: 4,
      chapterName: 'Ep. 2 — Acrelândia em Caos',
      areaId: 'ep2_praca_central',
      facing: 'up',
      selectedCharacterId: 'marcelo_lima',
      hp: 145,
      maxHp: 145,
      potions: 3,
      ultimate: 0,
      STATE_MV_AMMO: inheritedAmmo,
      mv_grimoire_pact: false,
      mv_corruption_seed: 0,
      boleto_ally_active: false,
      medeiros_boss_defeated: false,
      NEXT_LOCATION: 'Acrelândia',
      position: { x: 184, y: 150 },
      ep2: ep2Init,
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  startEpisode3FromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const ep3Init = defaultEp3Flags();
    ep3Init.STATE_MV_AMMO = typeof base.STATE_MV_AMMO === 'number' ? Math.max(1, base.STATE_MV_AMMO) : 1;
    const nextState = {
      ...base,
      version: 5,
      part: 6,
      activeChapter: 5,
      chapter: 5,
      chapterName: 'Ep. 3 — A Frota do Arquiteto',
      areaId: 'ep3_fronteira_estrada',
      facing: 'right',
      selectedCharacterId: 'marcelo_lima',
      hp: 155,
      maxHp: 155,
      potions: Math.max(4, base.potions ?? 4),
      ultimate: 25,
      STATE_MV_AMMO: ep3Init.STATE_MV_AMMO,
      mv_betrayal_triggered: false,
      party_elemental_forge: false,
      jason_hologram_power: false,
      sector_acrelandia_erased: false,
      NEXT_LOCATION: 'Fronteira de Acrelândia',
      position: { x: 56, y: 120 },
      ep3: ep3Init,
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  /**
   * Inicia o Episódio 3 — Cânion das Teias (v2.0 — 21 Cenas Canônicas) herdando
   * o estado consolidado do Episódio 2 Completo (Forja Elemental, Jason Holográfico, Traição de Mv).
   */
  startEpisode3CanionFromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const nextState = {
      ...base,
      version: 5,
      part: 7,
      activeChapter: 6,
      chapter: 6,
      chapterName: 'Ep. 3 — Cânion das Teias',
      areaId: 'ep3c_mirante_teias',
      facing: 'up',
      selectedCharacterId: 'marcelo_lima',
      hp: 175,
      maxHp: 175,
      potions: Math.max(5, base.potions ?? 5),
      ultimate: 35,
      party_elemental_forge: true,
      jason_hologram_power: true,
      mv_betrayal_triggered: true,
      NEXT_LOCATION: 'Cânion das Teias',
      position: { x: 192, y: 170 },
      ep3Canion: null,
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  /**
   * Inicia o Episódio 4 — A Guerra Civil em Santina (v2.0 — 20 Cenas Canônicas) herdando
   * o estado consolidado do Episódio 3 (Coroa de 7 Pontas, 6 Variantes Aliadas, Lipe [7] + Boleto [8]).
   */
  startEpisode4SantinaFromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const nextState = {
      ...base,
      version: 5,
      part: 8,
      activeChapter: 7,
      chapter: 7,
      chapterName: 'Ep. 4 — Guerra Civil em Santina',
      areaId: 'ep4_portoes_santina',
      facing: 'up',
      selectedCharacterId: 'marcelo_lima',
      hp: 190,
      maxHp: 190,
      potions: Math.max(6, base.potions ?? 6),
      ultimate: 50,
      party_elemental_forge: true,
      jason_hologram_power: true,
      mv_betrayal_triggered: true,
      NEXT_LOCATION: 'Cidadela de Santina',
      position: { x: 192, y: 176 },
      ep4Santina: null,
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  /**
   * Inicia o Episódio 5 — O Último Dia do Multiverso (v3.0 — Grande Final em 22 Cenas).
   */
  startEpisode5FinalFromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const nextState = {
      ...base,
      version: 5,
      part: 9,
      activeChapter: 8,
      chapter: 8,
      chapterName: 'Ep. 5 — O Último Dia do Multiverso',
      areaId: 'ep5_sesc_catraca',
      facing: 'up',
      selectedCharacterId: 'marcelo_lima',
      hp: 210,
      maxHp: 210,
      potions: Math.max(8, base.potions ?? 8),
      ultimate: 60,
      party_elemental_forge: true,
      jason_hologram_power: true,
      mv_betrayal_triggered: true,
      NEXT_LOCATION: 'Sesc Convergente',
      position: { x: 192, y: 170 },
      ep5Final: null,
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  load() {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;

      const meta = loadGlobalMeta();
      parsed.version = 5;
      parsed.vigia_unlocked = Boolean(parsed.vigia_unlocked || meta.vigia_unlocked);
      parsed.good_ending = Boolean(parsed.good_ending || meta.good_ending);
      parsed.party = {
        ...defaultPartyState(parsed.vigia_unlocked, parsed.newGamePlus),
        ...(parsed.party || {}),
      };
      parsed.equipment = { ...defaultEquipment(), ...(parsed.equipment || {}) };
      parsed.flags = { ...defaultFlags(), ...(parsed.flags || {}) };
      const doneList = Array.isArray(parsed.flags.hubQuestsCompleted)
        ? Array.from(new Set(parsed.flags.hubQuestsCompleted))
        : [];
      parsed.flags.hubQuestsCompleted = doneList;
      parsed.flags.hub_quests_done = doneList.length;
      parsed.hub_quests_done = doneList.length;
      if (typeof parsed.STATE_MV_AMMO !== 'number') {
        parsed.STATE_MV_AMMO = typeof parsed.flags.STATE_MV_AMMO === 'number' ? parsed.flags.STATE_MV_AMMO : 1;
      }
      parsed.flags.STATE_MV_AMMO = parsed.STATE_MV_AMMO;
      if (typeof parsed.sesc_integrity_bar !== 'number') {
        parsed.sesc_integrity_bar = typeof parsed.flags.sesc_integrity_bar === 'number' ? parsed.flags.sesc_integrity_bar : 100;
      }
      parsed.flags.sesc_integrity_bar = parsed.sesc_integrity_bar;
      parsed.cap2 = { ...defaultCap2Flags(), ...(parsed.cap2 || {}) };
      parsed.cap3 = { ...defaultCap3Flags(), ...(parsed.cap3 || {}) };
      parsed.ep2 = { ...defaultEp2Flags(), ...(parsed.ep2 || {}) };
      parsed.ep3 = { ...defaultEp3Flags(), ...(parsed.ep3 || {}) };

      this.activeState = parsed;
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  save(updates = {}) {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const meta = loadGlobalMeta();
    const merged = {
      ...base,
      ...updates,
      version: 5,
      vigia_unlocked: Boolean(updates.vigia_unlocked ?? base.vigia_unlocked ?? meta.vigia_unlocked),
      good_ending: Boolean(updates.good_ending ?? base.good_ending ?? meta.good_ending),
      position: {
        ...(base.position || { x: 248, y: 222 }),
        ...(updates.position || {}),
      },
      party: {
        ...(base.party || defaultPartyState()),
        ...(updates.party || {}),
      },
      equipment: {
        ...defaultEquipment(),
        ...(base.equipment || {}),
        ...(updates.equipment || {}),
      },
      flags: {
        ...defaultFlags(),
        ...(base.flags || {}),
        ...(updates.flags || {}),
      },
      saveCount: (base.saveCount || 0) + 1,
      updatedAt: new Date().toISOString(),
    };

    if (merged.good_ending && !merged.vigia_unlocked) {
      merged.vigia_unlocked = true;
      saveGlobalMeta({ vigia_unlocked: true, good_ending: true });
    }

    this.activeState = merged;
    this.persist(merged);
    return merged;
  }

  persist(state) {
    try {
      const metaUpdates = {};
      if (state?.good_ending) {
        state.vigia_unlocked = true;
        metaUpdates.vigia_unlocked = true;
        metaUpdates.good_ending = true;
      }
      if (state?.flags?.chapter1Complete || state?.cap3?.c3_complete) {
        metaUpdates.ep1_complete = true;
      }
      if (state?.ep2?.ep2Complete) {
        metaUpdates.ep1_complete = true;
        metaUpdates.ep2_complete = true;
      }
      if (state?.ep3?.ep3Complete) {
        metaUpdates.ep1_complete = true;
        metaUpdates.ep2_complete = true;
        metaUpdates.ep3_complete = true;
      }
      if (Object.keys(metaUpdates).length > 0) {
        saveGlobalMeta(metaUpdates);
      }
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_err) {
      return false;
    }
  }

  deleteSave() {
    this.activeState = null;
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch (_err) {
      // Ignora
    }
  }

  getActiveState() {
    return this.activeState;
  }

  setActiveState(state) {
    this.activeState = state;
  }

  getDifficulty() {
    try {
      return this.activeState?.difficulty || window.localStorage.getItem('gcm_difficulty') || 'normal';
    } catch (_e) {
      return 'normal';
    }
  }

  setDifficulty(diff) {
    const valid = ['facil', 'normal', 'dificil'].includes(diff) ? diff : 'normal';
    try { window.localStorage.setItem('gcm_difficulty', valid); } catch (_e) {}
    if (this.activeState) {
      this.activeState.difficulty = valid;
      this.persist(this.activeState);
    }
    return valid;
  }

  cycleDifficulty() {
    const order = ['facil', 'normal', 'dificil'];
    const cur = this.getDifficulty();
    const next = order[(order.indexOf(cur) + 1) % order.length];
    return this.setDifficulty(next);
  }

  getDifficultyLabel() {
    const d = this.getDifficulty();
    if (d === 'facil') return 'FÁCIL';
    if (d === 'dificil') return 'DIFÍCIL';
    return 'NORMAL';
  }

  getDifficultyMultipliers() {
    const d = this.getDifficulty();
    if (d === 'facil') return { enemyHp: 0.72, enemyDmg: 0.70 };
    if (d === 'dificil') return { enemyHp: 1.45, enemyDmg: 1.40 };
    return { enemyHp: 1.0, enemyDmg: 1.0 };
  }

  unlockFreeRoam(chapterNum) {
    const st = this.activeState || this.load();
    if (!st) return;
    st.freeRoamChapters = Array.from(new Set([...(st.freeRoamChapters || []), chapterNum]));
    this.persist(st);
  }

  isCharacterUnlocked(charId) {
    if (TEMPORARY_UNLOCK_ALL) return true;
    if (charId === 'marcelo_lima') return true;
    if (charId === 'vigia') return this.isVigiaUnlocked();
    const st = this.activeState || this.load();
    if (!st) return false;
    if (st.flags?.chapter1Complete) return true;
    if (Array.isArray(st.unlockedCharacters) && st.unlockedCharacters.includes(charId)) return true;
    const found = Object.values(st.party || {}).find((p) => p.id === charId);
    return Boolean(found?.unlocked);
  }

  formatPlayTime(totalSeconds = 0) {
    const sec = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  formatTimestamp(isoString) {
    if (!isoString) return '--/-- --:--';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '--/-- --:--';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${dd}/${mm} ${hh}:${mi}`;
  }
}

export const SaveSystem = new SaveSystemClass();

if (typeof window !== 'undefined') {
  window.UnlockCharacter = (charId) => SaveSystem.unlockEp1Character(charId);
}
