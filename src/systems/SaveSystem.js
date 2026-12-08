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

    const newState = {
      version: 3,
      part: 3,
      chapter: 0,
      chapterName: 'Prólogo — O Último Dia',
      areaId: 'sesc_patio_central',
      facing: 'down',
      selectedCharacterId: hero.id,
      unlockedCharacters: ['marcelo_lima'],
      hp: hero.stats.hp,
      maxHp: hero.stats.hp,
      ink: 100,
      maxInk: 100,
      ultimate: 0,
      potions: 2,
      isotonicos: 0,
      position: { x: 240, y: 238 },
      playTimeSeconds: 0,
      saveCount: 1,
      equipment: defaultEquipment(),
      flags: defaultFlags(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    this.activeState = newState;
    this.persist(newState);
    return newState;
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

      // Migra saves v1/v2 anteriores para a estrutura expandida v3 do Prólogo + Cap. 1
      if (!parsed.version || parsed.version < 3) {
        parsed.version = 3;
        parsed.part = 3;
        parsed.areaId = 'sesc_patio_central';
        parsed.position = { x: 240, y: 238 };
        parsed.facing = 'down';
        parsed.ink = parsed.ink ?? 100;
        parsed.maxInk = parsed.maxInk ?? 100;
        parsed.isotonicos = parsed.isotonicos ?? 0;
        parsed.equipment = { ...defaultEquipment(), ...(parsed.equipment || {}) };
        parsed.flags = { ...defaultFlags(), ...(parsed.flags || {}) };
        this.persist(parsed);
      } else {
        parsed.equipment = { ...defaultEquipment(), ...(parsed.equipment || {}) };
        parsed.flags = { ...defaultFlags(), ...(parsed.flags || {}) };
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
      version: 3,
      part: 3,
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

  setActiveState(state) {
    this.activeState = state;
  }

  isCharacterUnlocked(charId) {
    const state = this.activeState;
    if (state && Array.isArray(state.unlockedCharacters)) {
      return state.unlockedCharacters.includes(charId);
    }
    return charId === 'marcelo_lima';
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
