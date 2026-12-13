/**
 * Sistema de salvamento persistente usando localStorage.
 * Gerencia o progresso completo do Episódio 1 ("O Último Dia no Sesc"),
 * os 7 personagens jogáveis (+ O Vigia no New Game+ via vigia_unlocked / good_ending),
 * e mantém compatibilidade com o Episódio 2 ("Acrelândia").
 */

import { EP1_CHARACTERS, getCharacterById } from '../data/characters.js';

const SAVE_STORAGE_KEY = 'gcm_ep1_save_v5';
const GLOBAL_META_KEY = 'gcm_global_meta_v1';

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
    // Prólogo — O Último Dia
    prologueOpeningSeen: false,      // Cena 1 & Cena 2
    talkedMv: false,                 // Cena 3 — Encontro 1 (Mv)
    notaRasgadaColetada: false,      // Item Coletável #1 ("O ARQUITETO NÃO VEM DE FORA...")
    talkedAlves: false,              // Cena 3 — Encontro 2 (Seminarista Alves)
    talkedAndrey: false,             // Cena 3 — Encontro 3 (Andrey)
    playedDiceMinigame: false,
    talkedQuadra: false,             // Cena 3 — Encontro 4 (Acerola, Jason Krueger e Marya)
    playedSoccerMinigame: false,
    prologueCompleted: false,        // Cena 4 & Cena 5 concluídas

    // Capítulo 1 — Ato I & Ato II (Despertar das Armas 1..7)
    cena6SkirmishDone: false,        // Cena 6: Lima desperta Caderno & enfrenta O Fragmento
    acerolaUnlocked: false,          // Cena 7: Depósito de Materiais [2]
    jasonUnlocked: false,            // Cena 8: Quadra Coberta [3]
    maryaUnlocked: false,            // Cena 9: Laboratório de Informática [4]
    alvesUnlocked: false,            // Cena 10: Capela do Sesc [5]
    andreyUnlocked: false,           // Cena 11: Biblioteca [6]
    mvUnlocked: false,               // Cena 11: Biblioteca / Corredor Norte [7]

    // Capítulo 1 — Ato III (Missões Secundárias 1, 2 e 3)
    paginasCaderno: [],              // Missão Sec. 1: 3 páginas rasgadas -> Lança de Grafite + 2 Poções
    missao1CadernoDone: false,
    missao2ResenhaDone: false,       // Missão Sec. 2: Treino de Combo na Quadra -> Golpe da Graça +20% cura
    orbesMemoria: [],                // Missão Sec. 3: 3 orbes em 45s -> +25% Barra de Energia/Ultimate
    missao3MemoriaDone: false,

    // Capítulo 1 — Ato IV & Pós-Créditos
    bossDefeated: false,             // Cena 12
    chapter1Complete: false,         // Cena 13 + Cena Pós-Créditos

    // Coletáveis extras pelo campus
    collectedItems: [],
    loreRiftsClosed: [],
  };
}

function defaultEquipment() {
  return {
    dadoSorte: false,          // +5% Crítico (Encontro 3 — Andrey)
    lancaGrafite: false,       // Evolução do [X] de Lima (Missão Secundária 1)
    resenhaAbencoada: false,   // +20% Cura no Golpe da Graça de Alves (Missão Secundária 2)
    memoriaEstabilizada: false,// +25% Barra de Energia/Ultimate da equipe (Missão Secundária 3)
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
}

function defaultEp3Flags() {
  return {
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
    boletoStatus: 'ACTIVE',
    recruitedVariants: [],
    activeWarriorsCount: 8,
    ep3Complete: false,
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
    };

    if (isNewGamePlus) {
      // No New Game+, Lima e O Vigia já podem ser alternados imediatamente após o Prólogo ou já têm armas divinas disponíveis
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
    const nextState = {
      ...base,
      version: 5,
      part: 5,
      activeChapter: 4,
      chapter: 4,
      chapterName: 'Ep. 2 — Acrelândia: Cinzas e Estática',
      areaId: 'ep2_sesc_patio',
      facing: 'up',
      selectedCharacterId: 'marcelo_lima',
      hp: 145,
      maxHp: 145,
      potions: 3,
      ultimate: 0,
      position: { x: 184, y: 140 },
      ep2: defaultEp2Flags(),
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  startEpisode3FromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const nextState = {
      ...base,
      version: 5,
      part: 6,
      activeChapter: 5,
      chapter: 5,
      chapterName: 'Ep. 3 — O Espelho do Aranhaverso',
      areaId: 'ep3_beco_neon',
      facing: 'right',
      selectedCharacterId: 'marcelo_lima',
      hp: 145,
      maxHp: 145,
      potions: 4,
      ultimate: 25,
      position: { x: 52, y: 132 },
      ep3: defaultEp3Flags(),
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
