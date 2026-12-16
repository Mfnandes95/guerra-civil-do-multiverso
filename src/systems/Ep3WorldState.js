/**
 * Ep3WorldState & SquadRosterUpdater:
 * Gerencia o estado persistente do EPISÓDIO 3 — A FROTA DO ARQUITETO (Versão 2.7 — Renascimento):
 * - Variáveis Globais Oficiais:
 *     STATE_MV_AMMO = 1
 *     mv_betrayal_triggered (false -> true na Cena 10/12)
 *     party_elemental_forge (false -> true na Cena 08 — Forja de Lipe)
 *     jason_hologram_power  (false -> true na Cena 14 — Renascimento Holográfico)
 *     sector_acrelandia_erased (false -> true na Cena 15 — Apagamento de Acrelândia)
 *     NEXT_LOCATION = "Cânion das Teias"
 * - Mantém compatibilidade com SquadRosterUpdater e flags legadas.
 */

import { SaveSystem } from './SaveSystem.js';

export const EP3_VARIANT_DEFS = [
  { id: 'lima_aranha', name: 'Dz-Aranha', mirrorOf: 'lima', role: 'Mobilidade / Teias' },
  { id: 'mv_armadura', name: 'Mv-Armadura', mirrorOf: 'mv', role: 'Tanque Blindado / Laser' },
  { id: 'marya_energia', name: 'Marya-Energia', mirrorOf: 'marya', role: 'Voltagem / Área' },
  { id: 'alves_espada', name: 'Alves-Espada', mirrorOf: 'alves', role: 'Espadachim Templário' },
  { id: 'acerola_manopla', name: 'Acerola-Manopla', mirrorOf: 'acerola', role: 'Força Sísmica' },
  { id: 'jason_holograma', name: 'Jason-Holograma', mirrorOf: 'jason', role: 'Furtividade / Clones' },
  { id: 'andrey_livro', name: 'Andrey-Livro', mirrorOf: 'andrey', role: 'Gravidade / Arcano' },
];

export const SquadRosterUpdater = {
  /**
   * Consolida o elenco oficial ao fim do Episódio 3 (v2.7 — Renascimento):
   * - 6 sobreviventes com Forja Elemental + Jason Renascido (Construtos Holográficos).
   * - Mv marcado como traidor/antagonista (mv_betrayal_triggered = true).
   * - Boleto vivo nos pós-créditos rumo ao Cânion das Teias.
   */
  applyEndOfEpisode3V27(saveState) {
    if (!saveState) return null;
    const ep3 = saveState.ep3 || {};
    ep3.mv_betrayal_triggered = true;
    ep3.party_elemental_forge = true;
    ep3.jason_hologram_power = true;
    ep3.sector_acrelandia_erased = true;
    ep3.NEXT_LOCATION = 'Cânion das Teias';
    ep3.activeWarriorsCount = 6;
    ep3.boletoStatus = 'SURVIVED_POSTCREDITS';
    ep3.ep3Complete = true;

    saveState.ep3 = ep3;
    saveState.STATE_MV_AMMO = ep3.STATE_MV_AMMO ?? 1;
    saveState.mv_betrayal_triggered = true;
    saveState.party_elemental_forge = true;
    saveState.jason_hologram_power = true;
    saveState.sector_acrelandia_erased = true;
    saveState.NEXT_LOCATION = 'Cânion das Teias';
    saveState.squadRoster = {
      originalHeroes: ['lima', 'acerola', 'jason', 'marya', 'alves', 'andrey'],
      betrayed: [{ id: 'mv', name: 'Mv', status: 'ANTAGONIST' }],
      postCreditsAllies: [
        { id: 'boleto', name: 'Boleto', status: 'ALIVE_CANION' },
        { id: 'lipe', name: 'Lipe, o Mago', status: 'NEXT_PLAYABLE' },
      ],
      totalActiveWarriors: 6,
    };

    SaveSystem.markEpisodeComplete(3);
    SaveSystem.persist(saveState);
    return saveState.squadRoster;
  },

  /** Alias legado mantido por compatibilidade. */
  applyEndOfEpisode3(saveState) {
    return this.applyEndOfEpisode3V27(saveState);
  },
};

export class Ep3WorldState {
  constructor(saveState) {
    this.saveState = saveState;
    if (!this.saveState.ep3) {
      this.saveState.ep3 = {};
    }
    this.data = this.saveState.ep3;
    this.ensureDefaults();
  }

  ensureDefaults() {
    const inheritedAmmo =
      typeof this.saveState?.STATE_MV_AMMO === 'number' && this.saveState.STATE_MV_AMMO >= 1
        ? this.saveState.STATE_MV_AMMO
        : 1;
    const defaults = {
      // Variáveis Globais Oficiais v2.7
      STATE_MV_AMMO: inheritedAmmo,
      mv_betrayal_triggered: false,
      party_elemental_forge: false,
      jason_hologram_power: false,
      sector_acrelandia_erased: false,
      NEXT_LOCATION: 'Fronteira de Acrelândia',

      // Progressão das 20 Cenas (A Frota do Arquiteto)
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

      // Compatibilidade legada
      prologoConcluido: false,
      boletoStatus: 'MISSING',
      activeWarriorsCount: 7,
      vigiaHintsSeen: [],
    };
    Object.entries(defaults).forEach(([k, v]) => {
      if (this.data[k] === undefined) {
        this.data[k] = Array.isArray(v) ? [...v] : v;
      }
    });
  }

  syncGlobalsToSave() {
    this.saveState.STATE_MV_AMMO = this.data.STATE_MV_AMMO ?? 1;
    this.saveState.mv_betrayal_triggered = Boolean(this.data.mv_betrayal_triggered);
    this.saveState.party_elemental_forge = Boolean(this.data.party_elemental_forge);
    this.saveState.jason_hologram_power = Boolean(this.data.jason_hologram_power);
    this.saveState.sector_acrelandia_erased = Boolean(this.data.sector_acrelandia_erased);
    this.saveState.NEXT_LOCATION = this.data.NEXT_LOCATION || 'Fronteira de Acrelândia';
  }

  activateElementalForge() {
    this.data.party_elemental_forge = true;
    this.data.cena08ForjaDone = true;
    this.syncGlobalsToSave();
  }

  triggerMvBetrayal() {
    this.data.mv_betrayal_triggered = true;
    this.data.activeWarriorsCount = 6;
    this.syncGlobalsToSave();
  }

  activateJasonHologramPower() {
    this.data.jason_hologram_power = true;
    this.data.cena14RenascimentoDone = true;
    this.syncGlobalsToSave();
  }

  markAcrelandiaErased() {
    this.data.sector_acrelandia_erased = true;
    this.data.cena15PonteFugaDone = true;
    this.data.NEXT_LOCATION = 'Cânion das Teias';
    this.syncGlobalsToSave();
  }

  markVigiaHintSeen(key) {
    if (!this.data.vigiaHintsSeen.includes(key)) {
      this.data.vigiaHintsSeen.push(key);
    }
  }

  hasSeenVigiaHint(key) {
    return this.data.vigiaHintsSeen.includes(key);
  }

  getObjectiveSummary() {
    if (!this.data.cena01_02AberturaDone) return 'Abertura: Estrada de Fronteira de Acrelândia';
    if (!this.data.cena03BombardeioDone) return 'Cap. 1 (Cena 03): Sobreviva 45s ao Bombardeio Orbital!';
    if (!this.data.cena05CorridaDone) return 'Cap. 1 (Cena 05): Avance a Leste pela Avenida em Colapso!';
    if (!this.data.cena06PortoDefesaDone) return 'Cap. 1 (Cena 06): Defenda Lima no Porto Dimensional!';
    if (!this.data.cena08ForjaDone) return 'Cap. 2 (Cena 08): Fale com Lipe para a Forja Elemental!';
    if (!this.data.cena12DueloMvDone) return 'Cap. 3 (Cena 12): Acerola vs. Mv — ataque na recarga!';
    if (!this.data.cena14RenascimentoDone) return 'Cap. 3 (Cena 14): O Ritual de Fogo e Vortex de Lipe...';
    if (!this.data.cena15PonteFugaDone) return 'Clímax (Cena 15): Projete a Ponte Holográfica de Jason!';
    return 'Episódio 3 concluído — Chegada ao Cânion das Teias!';
  }
}
