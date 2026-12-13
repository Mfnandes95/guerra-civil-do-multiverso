/**
 * Ep3WorldState & SquadRosterUpdater:
 * Gerencia o estado persistente do EPISÓDIO 3 — O ESPELHO DO ARANHAVERSO:
 * - Progressão de Prólogo, Capítulo 1 (Furtividade), Capítulo 2 (Torre) e Capítulo 3 (Gauntlet).
 * - 6 Missões Secundárias (3 no Cap. 1 + 3 no Cap. 2).
 * - Resultados dos 7 Duelos 1v1 do Gauntlet (vitória/derrota -> afinidade das variantes).
 * - SquadRosterUpdater: Ao final do Episódio 3, remove Boleto (SACRIFICED) e
 *   recruta as 7 Variantes Espelho, totalizando 14 guerreiros ativos para o Episódio 4.
 */

import { SaveSystem } from './SaveSystem.js';

export const EP3_VARIANT_DEFS = [
  { id: 'lima_aranha', name: 'Lima-Aranha', mirrorOf: 'lima', role: 'Mobilidade / Teias' },
  { id: 'mv_armadura', name: 'Mv-Armadura', mirrorOf: 'mv', role: 'Tanque Blindado / Laser' },
  { id: 'marya_energia', name: 'Marya-Energia', mirrorOf: 'marya', role: 'Voltagem / Área' },
  { id: 'alves_espada', name: 'Alves-Espada', mirrorOf: 'alves', role: 'Espadachim Templário' },
  { id: 'acerola_manopla', name: 'Acerola-Manopla', mirrorOf: 'acerola', role: 'Força Sísmica' },
  { id: 'jason_holograma', name: 'Jason-Holograma', mirrorOf: 'jason', role: 'Furtividade / Clones' },
  { id: 'andrey_livro', name: 'Andrey-Livro', mirrorOf: 'andrey', role: 'Gravidade / Arcano' },
];

export const SquadRosterUpdater = {
  /**
   * Atualiza o elenco ao final do Episódio 3 conforme Seção 4 do GDD:
   * - Remove Boleto da party ativa (status = SACRIFICED).
   * - Adiciona as 7 Variantes Recrutadas (total = 7 originais + 7 variantes = 14 guerreiros).
   */
  applyEndOfEpisode3(saveState, duelResults = []) {
    if (!saveState) return null;

    const ep3 = saveState.ep3 || {};
    ep3.boletoStatus = 'SACRIFICED';

    const recruitedVariants = EP3_VARIANT_DEFS.map((vDef, idx) => {
      const res = duelResults[idx];
      const won = Boolean(res?.won);
      return {
        ...vDef,
        recruited: true,
        duelWon: won,
        affinity: won ? 100 : 55, // Derrota reduz afinidade final do aliado
      };
    });

    ep3.recruitedVariants = recruitedVariants;
    ep3.activeWarriorsCount = 14; // 7 heróis originais sobreviventes + 7 variantes recrutadas
    ep3.ep3Complete = true;
    SaveSystem.markEpisodeComplete(3);

    saveState.ep3 = ep3;
    saveState.squadRoster = {
      originalHeroes: ['lima', 'acerola', 'jason', 'marya', 'alves', 'andrey', 'mv'],
      sacrificed: [{ id: 'boleto', name: 'Boleto', status: 'SACRIFICED' }],
      recruitedVariants,
      totalActiveWarriors: 14,
    };

    SaveSystem.persist(saveState);
    return saveState.squadRoster;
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
    const defaults = {
      prologoConcluido: false,
      becoIntroSeen: false,
      monitorNoticiasSeen: false,
      // Missões Secundárias Cap. 1
      sideMapaRedeDone: false,
      sideSuprimentosDone: false,
      sideRastroDone: false,
      // Capítulo 2
      torreEntradaSeen: false,
      portaMagneticaAberta: false,
      sideArquivoVariantesDone: false,
      sideSabotagemDone: false,
      labMiniBossDefeated: false, // Missão Secundária 4 ("A Chave de Acesso")
      chaveAcessoColetada: false,
      // Capítulo 3 — Gauntlet
      gauntletIntroSeen: false,
      gauntletStarted: false,
      currentDuelIndex: 0,
      duelResults: [], // Array<{ duelIndex, heroId, bossId, won, affinity }>
      gauntletCompleted: false,
      // Final / SquadRosterUpdater
      boletoStatus: 'ACTIVE', // 'ACTIVE' -> 'SACRIFICED'
      recruitedVariants: [],
      activeWarriorsCount: 8,
      ep3Complete: false,
      // Estatísticas furtivas
      stealthTakedowns: 0,
      vigiaHintsSeen: [],
    };
    Object.entries(defaults).forEach(([k, v]) => {
      if (this.data[k] === undefined) {
        this.data[k] = Array.isArray(v) ? [...v] : v;
      }
    });
  }

  markVigiaHintSeen(key) {
    if (!this.data.vigiaHintsSeen.includes(key)) {
      this.data.vigiaHintsSeen.push(key);
    }
  }

  hasSeenVigiaHint(key) {
    return this.data.vigiaHintsSeen.includes(key);
  }

  recordDuelResult(duelIndex, heroId, bossId, won) {
    const affinity = won ? 100 : 55;
    const existingIdx = this.data.duelResults.findIndex((r) => r.duelIndex === duelIndex);
    const entry = { duelIndex, heroId, bossId, won: Boolean(won), affinity };
    if (existingIdx >= 0) {
      this.data.duelResults[existingIdx] = entry;
    } else {
      this.data.duelResults.push(entry);
    }
    this.data.currentDuelIndex = duelIndex + 1;
    SaveSystem.persist(this.saveState);
    return entry;
  }

  getDuelsWonCount() {
    return (this.data.duelResults || []).filter((r) => r.won).length;
  }

  getSideQuestsDoneCount() {
    return [
      this.data.sideMapaRedeDone,
      this.data.sideSuprimentosDone,
      this.data.sideRastroDone,
      this.data.labMiniBossDefeated,
      this.data.sideSabotagemDone,
      this.data.sideArquivoVariantesDone,
    ].filter(Boolean).length;
  }

  getObjectiveSummary() {
    if (!this.data.becoIntroSeen) {
      return 'Prólogo: Atravessando a malha dimensional...';
    }
    if (!this.data.monitorNoticiasSeen) {
      return 'Cap. 1: Cruze o Beco de Néon furtivamente e alcance os Telhados!';
    }
    if (!this.data.torreEntradaSeen) {
      return 'Cap. 1: Explore os Telhados (3 Missões Sec.) e entre na Torre do Arquiteto (Leste).';
    }
    if (!this.data.portaMagneticaAberta) {
      return 'Cap. 2: Use Jason [3]+[E] para distrair guardas e Andrey [6]+[E] no Terminal Magnético!';
    }
    if (!this.data.labMiniBossDefeated) {
      return 'Cap. 2: Entre no Laboratório Central (Leste) e derrote Aranha-2099 e Aranha-Punk!';
    }
    if (!this.data.gauntletStarted) {
      return 'Cap. 2: Pegue o Elevador Central no Laboratório rumo à Praça dos Espelhos!';
    }
    if (!this.data.gauntletCompleted) {
      return `Cap. 3: Gauntlet de Espelhos — Duelo ${Math.min(7, this.data.currentDuelIndex + 1)}/7!`;
    }
    return 'Episódio 3 concluído! 14 Guerreiros prontos para Santina!';
  }
}
