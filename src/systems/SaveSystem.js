/**
 * Sistema de salvamento persistente usando localStorage.
 * Gerencia criação, migração automática, leitura, atualização e limpeza
 * de todo o progresso do Prólogo ("O Último Dia no Sesc") e Capítulo 1 ("O Fragmento").
 */

import { getCharacterById } from '../data/characters.js';

const SAVE_STORAGE_KEY = 'gcm_ato1_save_v1';

function defaultFlags() {
  return {
    prologueComicSeen: false,
    talkedVitor: false,
    notaGrimorioColetada: false,
    talkedAlves: false,
    talkedAndrey: false,
    playedDiceMinigame: false,
    talkedQuadra: false,
    playedSoccerMinigame: false,
    prologueCompleted: false,

    // Capítulo 1 — Atos I, II, III, IV
    ato1SkirmishDone: false,
    blocoAWaveDone: false,
    ponteDesenhada: false,
    alvesResgatado: false,
    bibliotecaPaginas: [],
    bibliotecaSentinelasDone: false,
    andreyResgatado: false,
    quadraTimeDone: false,

    // Missões secundárias (Ato III)
    paginasArranhadas: [],
    escudoPerfeitoDone: false,
    orbesMemoria: [],

    // Itens coletados e finais
    collectedItems: [],
    inspectedObjects: [],
    chapter1Complete: false,
  };
}

function defaultEquipment() {
  return {
    luckyD20: false,
    medalSesc: false,
    tercoAlves: false,
    olhoMestre: false,
    lancaPerfurante: false,
    contraAtaqueTinta: false,
  };
}

function defaultCap2Flags() {
  return {
    c2_introSeen: false,
    c2_doorUnlocked: false,
    c2_pactAwakened: false,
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
    prologoCena1Seen: false,
    entradaSescSeen: false,
    portalAberto: false,
    pracaIntroSeen: false,
    pracaBotsDone: false,
    donaMartaFreed: false,
    pocoIntroSeen: false,
    pocoDone: false,
    mercadoIntroSeen: false,
    mercadoDone: false,
    casaLimaPortaoSeen: false,
    casaLimaDone: false,
    estacaoArconteDone: false,
    hospitalPotionsTaken: false,
    avenidaProfessoraDone: false,
    prefeituraSaguaoSeen: false,
    prefeituraBotsDone: false,
    boletoFreed: false,
    galeriaDone: false,
    prefeitoDefeated: false,
    cofreDone: false,
    cap3Started: false,
    escudoAtivado: false,
    transmissoresDone: false,
    vexDefeated: false,
    ep2Complete: false,
    civisResgatados: [],
    cristais: [],
    documentos: [],
  };
}

class SaveSystemClass {
  constructor() {
    this.activeState = null;
  }

  hasSave() {
    return this.load() !== null;
  }

  createNewSave(characterId = 'marcelo_lima') {
    const hero = getCharacterById(characterId);
    const nowIso = new Date().toISOString();

    const isCap2 = hero.id === 'marcelo_vitor';

    const newState = {
      version: 4,
      part: 4,
      activeChapter: isCap2 ? 2 : 1,
      chapter: isCap2 ? 2 : 0,
      chapterName: isCap2 ? 'Cap. 2 — O Grimório' : 'Prólogo — O Último Dia',
      areaId: isCap2 ? 'bloco_b_corredor' : 'sesc_patio_central',
      facing: isCap2 ? 'right' : 'down',
      selectedCharacterId: hero.id,
      unlockedCharacters: ['marcelo_lima', 'marcelo_vitor'],
      hp: hero.stats.hp,
      maxHp: hero.stats.hp,
      ink: 100,
      maxInk: 100,
      ultimate: 0,
      potions: 2,
      isotonicos: 1,
      salgados: 1,
      cafes: 1,
      coins: 25,
      difficulty: 'normal',
      freeRoamChapters: [],
      position: isCap2 ? { x: 48, y: 112 } : { x: 240, y: 238 },
      playTimeSeconds: 0,
      saveCount: 1,
      equipment: defaultEquipment(),
      flags: defaultFlags(),
      cap2: defaultCap2Flags(),
      cap3: defaultCap3Flags(),
      ep2: defaultEp2Flags(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    this.activeState = newState;
    this.persist(newState);
    return newState;
  }

  startChapter2FromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const hero = getCharacterById('marcelo_vitor');
    const unlocked = Array.from(new Set([...(base.unlockedCharacters || []), 'marcelo_lima', 'marcelo_vitor']));
    const nextState = {
      ...base,
      version: 4,
      part: 4,
      activeChapter: 2,
      chapter: 2,
      chapterName: 'Cap. 2 — O Grimório',
      areaId: 'bloco_b_corredor',
      facing: 'right',
      selectedCharacterId: 'marcelo_vitor',
      unlockedCharacters: unlocked,
      hp: hero.stats.hp,
      maxHp: hero.stats.hp,
      ultimate: 0,
      position: { x: 48, y: 112 },
      cap2: defaultCap2Flags(),
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  startChapter3FromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_alves');
    const hero = getCharacterById('marcelo_alves');
    const unlocked = Array.from(new Set([...(base.unlockedCharacters || []), 'marcelo_lima', 'marcelo_vitor', 'marcelo_alves']));
    const nextState = {
      ...base,
      version: 4,
      part: 4,
      activeChapter: 3,
      chapter: 3,
      chapterName: 'Cap. 3 — A Fé do Seminarista',
      areaId: 'corredor_vitrais',
      facing: 'right',
      selectedCharacterId: 'marcelo_alves',
      unlockedCharacters: unlocked,
      hp: hero.stats.hp,
      maxHp: hero.stats.hp,
      ultimate: 0,
      position: { x: 46, y: 84 },
      cap3: defaultCap3Flags(),
      updatedAt: new Date().toISOString(),
    };
    this.activeState = nextState;
    this.persist(nextState);
    return nextState;
  }

  startEpisode2FromCurrent() {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const unlocked = Array.from(new Set([...(base.unlockedCharacters || []), 'marcelo_lima', 'marcelo_vitor', 'marcelo_alves', 'marcos']));
    const nextState = {
      ...base,
      version: 4,
      part: 5,
      activeChapter: 4,
      chapter: 4,
      chapterName: 'Ep. 2 — Acrelândia',
      areaId: 'ep2_sesc_patio',
      facing: 'up',
      selectedCharacterId: 'marcos',
      unlockedCharacters: unlocked,
      hp: 160,
      maxHp: 160,
      potions: 4,
      ultimate: 0,
      position: { x: 184, y: 140 },
      ep2: defaultEp2Flags(),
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
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof parsed.selectedCharacterId !== 'string' ||
        !Array.isArray(parsed.unlockedCharacters)
      ) {
        return null;
      }

      if (!parsed.version || parsed.version < 3) {
        parsed.version = 4;
        parsed.part = 4;
        parsed.activeChapter = 1;
        parsed.areaId = 'sesc_patio_central';
        parsed.position = { x: 240, y: 238 };
        parsed.facing = 'down';
        parsed.ink = parsed.ink ?? 100;
        parsed.maxInk = parsed.maxInk ?? 100;
        parsed.isotonicos = parsed.isotonicos ?? 0;
        parsed.equipment = { ...defaultEquipment(), ...(parsed.equipment || {}) };
        parsed.flags = { ...defaultFlags(), ...(parsed.flags || {}) };
        parsed.cap2 = { ...defaultCap2Flags(), ...(parsed.cap2 || {}) };
        this.persist(parsed);
      } else {
        parsed.version = 4;
        parsed.activeChapter = parsed.activeChapter || (parsed.selectedCharacterId === 'marcelo_vitor' ? 2 : 1);
        parsed.unlockedCharacters = Array.from(new Set([...(parsed.unlockedCharacters || []), 'marcelo_lima', 'marcelo_vitor']));
        parsed.equipment = { ...defaultEquipment(), ...(parsed.equipment || {}) };
        parsed.flags = { ...defaultFlags(), ...(parsed.flags || {}) };
        parsed.cap2 = { ...defaultCap2Flags(), ...(parsed.cap2 || {}) };
        parsed.cap3 = { ...defaultCap3Flags(), ...(parsed.cap3 || {}) };
        parsed.ep2 = { ...defaultEp2Flags(), ...(parsed.ep2 || {}) };
      }

      this.activeState = parsed;
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  save(updates = {}) {
    const base = this.activeState || this.load() || this.createNewSave('marcelo_lima');
    const merged = {
      ...base,
      ...updates,
      version: 4,
      part: 4,
      position: {
        ...(base.position || { x: 240, y: 238 }),
        ...(updates.position || {}),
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
      cap2: {
        ...defaultCap2Flags(),
        ...(base.cap2 || {}),
        ...(updates.cap2 || {}),
      },
      cap3: {
        ...defaultCap3Flags(),
        ...(base.cap3 || {}),
        ...(updates.cap3 || {}),
      },
      saveCount: (base.saveCount || 0) + 1,
      updatedAt: new Date().toISOString(),
    };

    this.activeState = merged;
    this.persist(merged);
    return merged;
  }

  persist(state) {
    try {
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
      // Ignora erro em ambiente sem storage
    }
  }

  getActiveState() {
    return this.activeState;
  }

  getDifficulty() {
    const st = this.activeState || this.load();
    return st?.difficulty || window.localStorage.getItem('gcm_difficulty') || 'normal';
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

  setActiveState(state) {
    this.activeState = state;
  }

  isCharacterUnlocked(charId) {
    if (charId === 'marcelo_lima' || charId === 'marcelo_vitor' || charId === 'marcelo_alves') return true;
    const state = this.activeState;
    if (state && Array.isArray(state.unlockedCharacters)) {
      return state.unlockedCharacters.includes(charId);
    }
    return false;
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
