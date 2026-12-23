/**
 * PartyManager: Gerenciamento completo do Esquadrão de 8 Personagens do Episódio 2
 * ("Acrelândia: Cinzas e Estática").
 *
 * - Teclas [1] a [8] (ou [Q] para ciclar) alternam instantaneamente o personagem ativo.
 * - Barra de Energia da Equipe (0..100):
 *     [T] Sinergia de Dupla (consome 50% da energia)
 *     [R] Ultimate Coletiva (consome 100% da energia)
 * - Upgrades do Episódio 2:
 *     - Upgrade de Defesa para Acerola (Mercado Municipal)
 *     - Upgrade Elétrico para Marya (Hospital Regional)
 *     - Desbloqueio de Boleto [8] + Sinergia "Elasticidade Caótica" (Prefeitura — Porão)
 */

import { PALETTE } from '../data/palette.js';
import { BaseCharacter } from '../entities/BaseCharacter.js';
import { Ep1SpriteGenerator, EP1_PORTRAITS } from './Ep1SpriteGenerator.js';

export const JASON_HOLO_VISUAL_PALETTE = {
  isHolo: true,
  skin: '#bae6fd',
  skinHi: '#e0f2fe',
  skinShade: '#7dd3fc',
  hair: '#0369a1',
  hairHi: '#38bdf8',
  hairStyle: 'spiky',
  eyeColor: '#ffffff',
  shirt: '#0284c7',
  shirtHi: '#38bdf8',
  shirtShade: '#0c4a6e',
  collar: '#7dd3fc',
  jacketStripe: '#e0f2fe',
  belt: '#38bdf8',
  pants: '#075985',
  pantsShade: '#0c4a6e',
  shoes: '#38bdf8',
  shoeTrim: '#ffffff',
  accent: '#7dd3fc',
  weaponType: 'hologram_shield',
  personalityType: 'athlete',
};

export const BOLETO_VISUAL_PALETTE = {
  skin: '#e8b58a',
  skinHi: '#ffd3ad',
  skinShade: '#c28d63',
  hair: '#241b16',
  hairHi: '#4f3c31',
  hairStyle: 'spiky',
  eyeColor: '#2db84d',
  shirt: '#2db84d',
  shirtHi: '#59e077',
  shirtShade: '#1c7a32',
  collar: '#98ff66',
  jacketStripe: '#98ff66',
  belt: '#1c283d',
  pants: '#26344a',
  pantsShade: '#182233',
  shoes: '#e6c229',
  shoeTrim: '#ffffff',
  accent: '#98ff66',
  weaponType: 'elastic_rubber',
  personalityType: 'athlete',
};

export const EP2_PARTY_DEFS = [
  {
    slot: 1,
    id: 'lima',
    name: 'Marcelo Lima',
    shortName: 'Lima',
    role: 'Protagonista / Equilibrado',
    weapon: 'Caderno Espiral & Caneta Metálica',
    specialName: 'Escudo de Papel (Parry)',
    passiveDesc: 'Guardião da Caneta: Parry reflete projéteis',
    spriteKey: 'marcelo_lima',
    portraitFrame: EP1_PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    maxHp: 145,
    atk: 17,
    defMult: 0.92,
    spd: 118,
    runSpd: 162,
    range: 34,
    unlockedByDefault: true,
  },
  {
    slot: 2,
    id: 'acerola',
    name: 'Acerola',
    shortName: 'Acerola',
    role: 'TI / Suporte Técnico & Tanque',
    weapon: 'Manopla v2.0 & Caneleiras de Hóquei',
    specialName: 'Bloqueio & Hack de TI',
    passiveDesc: 'Hackeia trancas magnéticas; alta resistência frontal',
    spriteKey: 'hero_acerola',
    portraitFrame: EP1_PORTRAITS.ACEROLA,
    color: PALETTE.ORANGE,
    maxHp: 210,
    atk: 21,
    defMult: 0.68,
    spd: 104,
    runSpd: 144,
    range: 34,
    unlockedByDefault: true,
  },
  {
    slot: 3,
    id: 'jason',
    name: 'Jason Krueger',
    shortName: 'Jason K.',
    role: 'Tanque / Provocação / Linha de Frente',
    weapon: 'Luvas de Boxe com Chapas de Chumbo',
    specialName: 'Provocação & Impacto',
    passiveDesc: 'Aguenta pancada na linha de frente e protege o grupo',
    spriteKey: 'hero_jason',
    portraitFrame: EP1_PORTRAITS.JASON,
    color: PALETTE.BRIGHT_GREEN,
    maxHp: 175,
    atk: 19,
    defMult: 0.84,
    spd: 118,
    runSpd: 162,
    range: 38,
    unlockedByDefault: true,
  },
  {
    slot: 4,
    id: 'marya',
    name: 'Marya',
    shortName: 'Marya',
    role: 'Controle de Área / Alta Tensão',
    weapon: 'Chicote Trançado de Alta Tensão',
    specialName: 'Descarga Voltaica (2.5s)',
    passiveDesc: 'Paralisa Bots de Medeiros em área com choque elétrico',
    spriteKey: 'hero_marya',
    portraitFrame: EP1_PORTRAITS.MARYA,
    color: 0x66f0ff,
    maxHp: 135,
    atk: 17,
    defMult: 0.96,
    spd: 136,
    runSpd: 184,
    range: 46,
    unlockedByDefault: true,
  },
  {
    slot: 5,
    id: 'alves',
    name: 'Seminarista Alves',
    shortName: 'Sem. Alves',
    role: 'Suporte / Fé & Postura',
    weapon: 'Terço de Madeira & Correntes Douradas',
    specialName: 'Oração de Firmeza',
    passiveDesc: 'Cura o esquadrão, sustenta postura e ergue escudo',
    spriteKey: 'hero_alves',
    portraitFrame: EP1_PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    maxHp: 170,
    atk: 16,
    defMult: 0.80,
    spd: 110,
    runSpd: 150,
    range: 36,
    unlockedByDefault: true,
  },
  {
    slot: 6,
    id: 'andrey',
    name: 'Andrey',
    shortName: 'Andrey',
    role: 'Defesa Jurídica / Contra-Ataque',
    weapon: 'Martelo de Juiz & Código Constitucional',
    specialName: 'Barreira Jurídica (Reflete)',
    passiveDesc: 'Reflete projéteis de Medeiros e reduz defesa inimiga',
    spriteKey: 'hero_andrey',
    portraitFrame: EP1_PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    maxHp: 130,
    atk: 18,
    defMult: 0.96,
    spd: 116,
    runSpd: 158,
    range: 42,
    unlockedByDefault: true,
  },
  {
    slot: 7,
    id: 'mv',
    name: 'Mv',
    shortName: 'Mv',
    role: 'Atirador / Piloto / Pacto do Grimório',
    weapon: 'Canhão de Sucata (+ Grimório na Cena 07)',
    specialName: 'Canhão / Pacto Demoníaco',
    passiveDesc: 'Memória fotográfica; libera Pacto Demoníaco na Cena 07',
    spriteKey: 'hero_mv',
    portraitFrame: EP1_PORTRAITS.MV,
    color: PALETTE.BRIGHT_PURPLE,
    maxHp: 140,
    atk: 22,
    defMult: 0.98,
    spd: 120,
    runSpd: 162,
    range: 44,
    unlockedByDefault: true,
  },
  {
    slot: 8,
    id: 'boleto',
    name: 'Boleto',
    shortName: 'Boleto',
    role: 'Alcance / Utilidade',
    weapon: 'Poderes de Elasticidade',
    specialName: 'Escudo de Borracha',
    passiveDesc: 'Reflete plasma; ataques puxam inimigos e cristais',
    spriteKey: 'hero_boleto',
    portraitFrame: EP1_PORTRAITS.ALUNO,
    color: PALETTE.LIME,
    maxHp: 155,
    atk: 18,
    defMult: 0.88,
    spd: 124,
    runSpd: 168,
    range: 64,
    unlockedByDefault: false,
  },
];

/** Tempo até um herói caído poder voltar sozinho (com 25% do HP). */
export const DOWN_REVIVE_MS = 30000;

export class PartyManager {
  constructor(opts = {}) {
    this.activeIndex = 0; // Começa com [1] Marcelo Lima
    this.boletoUnlocked = Boolean(opts.boletoUnlocked);
    this.acerolaDefenseUpgrade = Boolean(opts.acerolaUpgrade);
    this.maryaElectricUpgrade = Boolean(opts.maryaUpgrade);
    this.limaCasaUpgrade = Boolean(opts.limaUpgrade);
    this.alvesFaithUpgrade = Boolean(opts.alvesFaithUpgrade);
    this.jasonAndreyUpgrade = Boolean(opts.jasonAndreyUpgrade);
    this.delegaciaVestUpgrade = false;
    this.estacaoSpeedUpgrade = false;
    this.subestacaoPowerUpgrade = false;
    this.escolaMemoryUpgrade = false;
    this.esgotoArsenalUpgrade = false;
    this.elementalForgeActive = false;
    this.mvBetrayed = false;
    this.jasonHologramPower = false;
    this.mvGrimoirePact = Boolean(opts.mvGrimoirePact);

    this.teamEnergy = Math.max(0, Math.min(100, opts.teamEnergy ?? 0));
    this.potions = Math.max(0, Math.min(10, opts.potions ?? 3));

    // Estado individual de cada um dos 8 membros
    this.members = EP2_PARTY_DEFS.map((def) => ({
      ...def,
      unlocked: def.unlockedByDefault || (def.id === 'boleto' && this.boletoUnlocked),
      hp: def.maxHp,
      holyCharge: false,
      jasonForm: 'Espada', // Espada | Martelo | Lança
      jasonBuff: null,
    }));

    // Reaplica os upgrades já conquistados em missões secundárias
    if (this.acerolaDefenseUpgrade) {
      const ac = this.getMemberById('acerola');
      ac.maxHp = 250;
      ac.hp = 250;
    }
    if (this.limaCasaUpgrade) {
      const lm = this.getMemberById('lima');
      lm.maxHp = 170;
      lm.hp = 170;
      lm.atk = Math.max(lm.atk, 21);
    }
    if (this.jasonAndreyUpgrade) {
      const js = this.getMemberById('jason');
      const an = this.getMemberById('andrey');
      js.maxHp = 205;
      js.hp = 205;
      js.atk = Math.max(js.atk, 24);
      an.atk = Math.max(an.atk, 23);
    }
    if (opts.delegaciaUpgrade) this.applyDelegaciaVestUpgrade();
    if (opts.estacaoUpgrade) this.applyEstacaoSpeedUpgrade();
    if (opts.subestacaoUpgrade) this.applySubestacaoPowerUpgrade();
    if (opts.escolaUpgrade) this.applyEscolaMemoryUpgrade();
    if (opts.esgotoUpgrade) this.applyEsgotoArsenalUpgrade();
    if (opts.elementalForge) this.applyLipeElementalForge();
    if (opts.mvBetrayed) this.triggerMvBetrayal();
    if (opts.jasonHologramPower) this.unlockJasonHologramPower();
    if (opts.lipePlayable) this.enableLipePlayable();

    this.restore(opts.savedState);
  }

  /**
   * Episódio 3 — Cânion das Teias (Cena 02):
   * Lipe, o Mago assume oficialmente o slot [7] jogável (no lugar de Mv traidor)!
   */
  enableLipePlayable() {
    this.lipePlayable = true;
    const slot7 = this.members[6];
    if (!slot7) return;
    Object.assign(slot7, {
      slot: 7,
      id: 'lipe',
      name: 'Lipe, o Mago',
      shortName: 'Lipe',
      role: 'Mago Elemental / Fogo & Vortex',
      weapon: 'Cajado de Fogo & Vortex',
      specialName: 'Passo Dimensional & Vortex',
      passiveDesc: 'Rajadas de fogo à distância e teleporte com vórtice',
      spriteKey: 'npc_lipe',
      portraitFrame: EP1_PORTRAITS.LIPE,
      color: PALETTE.NEON_VIOLET,
      maxHp: 180,
      hp: 180,
      atk: 26,
      defMult: 0.88,
      spd: 122,
      runSpd: 168,
      range: 46,
      unlocked: true,
    });
  }

  /** Estado do esquadrão que vai para o save: HP de cada herói e quem está ativo. */
  serialize() {
    return {
      activeId: this.getActiveMember().id,
      hp: Object.fromEntries(this.members.map((m) => [m.id, m.hp])),
    };
  }

  restore(saved) {
    if (!saved) return;
    this.members.forEach((m) => {
      const hp = saved.hp?.[m.id];
      if (typeof hp !== 'number') return;
      m.hp = Math.max(0, Math.min(m.maxHp, hp));
      if (m.hp <= 0) m.downedAt = Date.now();
    });
    const idx = this.members.findIndex((m) => m.id === saved.activeId);
    if (idx >= 0 && this.members[idx].unlocked) this.activeIndex = idx;
  }

  /** Próximo herói desbloqueado e de pé (para a tecla Q). */
  getNextAliveIndex() {
    const total = this.members.length;
    for (let step = 1; step < total; step += 1) {
      const idx = (this.activeIndex + step) % total;
      if (this.members[idx].unlocked && this.members[idx].hp > 0) return idx;
    }
    return this.activeIndex;
  }

  static ensureSprites(scene) {
    Ep1SpriteGenerator.ensureAll(scene);
    BaseCharacter.ensureAnimations(scene, 'marcelo_lima');
    Ep1SpriteGenerator.ensureHeroSheet(scene, 'hero_boleto', BOLETO_VISUAL_PALETTE);
    Ep1SpriteGenerator.ensureHeroAnimations(scene, 'hero_boleto');
    Ep1SpriteGenerator.ensureHeroSheet(scene, 'hero_jason_holo', JASON_HOLO_VISUAL_PALETTE);
    Ep1SpriteGenerator.ensureHeroAnimations(scene, 'hero_jason_holo');
  }

  getUnlockedCount() {
    return this.boletoUnlocked ? 8 : 7;
  }

  getActiveMember() {
    return this.members[this.activeIndex] || this.members[0];
  }

  getMemberById(id) {
    return this.members.find((m) => m.id === id) || null;
  }

  unlockBoleto() {
    this.boletoUnlocked = true;
    const b = this.getMemberById('boleto');
    if (b) {
      b.unlocked = true;
      b.hp = b.maxHp;
    }
  }

  unlockMvGrimoirePact() {
    this.mvGrimoirePact = true;
    const mv = this.getMemberById('mv');
    if (mv) {
      mv.weapon = 'Canhão de Sucata & Grimório (Pacto Demoníaco)';
      mv.specialName = 'Pacto Demoníaco';
      mv.atk = Math.max(mv.atk, 26);
    }
  }

  applyAcerolaDefenseUpgrade() {
    this.acerolaDefenseUpgrade = true;
    const ac = this.getMemberById('acerola');
    if (ac) {
      ac.maxHp = 250;
      if (ac.hp > 0) ac.hp = Math.min(ac.maxHp, ac.hp + 40);
    }
  }

  applyMaryaElectricUpgrade() {
    this.maryaElectricUpgrade = true;
  }

  applyLimaCasaUpgrade() {
    this.limaCasaUpgrade = true;
    const lm = this.getMemberById('lima');
    if (lm) {
      lm.maxHp = 170;
      if (lm.hp > 0) lm.hp = Math.min(lm.maxHp, lm.hp + 25);
      lm.atk = Math.max(lm.atk, 21);
    }
  }

  applyAlvesFaithUpgrade() {
    this.alvesFaithUpgrade = true;
  }

  applyJasonAndreyEliteUpgrade() {
    this.jasonAndreyUpgrade = true;
    const js = this.getMemberById('jason');
    if (js) {
      js.maxHp = Math.max(js.maxHp, 205);
      if (js.hp > 0) js.hp = Math.min(js.maxHp, js.hp + 30);
      js.atk = Math.max(js.atk, 24);
    }
    const an = this.getMemberById('andrey');
    if (an) {
      an.atk = Math.max(an.atk, 23);
    }
  }

  applyDelegaciaVestUpgrade() {
    if (this.delegaciaVestUpgrade) return;
    this.delegaciaVestUpgrade = true;
    this.members.forEach((m) => {
      m.maxHp += 20;
      if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + 20);
    });
  }

  applyEstacaoSpeedUpgrade() {
    if (this.estacaoSpeedUpgrade) return;
    this.estacaoSpeedUpgrade = true;
    this.members.forEach((m) => {
      m.spd += 15;
      m.runSpd += 18;
    });
  }

  applySubestacaoPowerUpgrade() {
    if (this.subestacaoPowerUpgrade) return;
    this.subestacaoPowerUpgrade = true;
    ['mv', 'marya'].forEach((id) => {
      const m = this.getMemberById(id);
      if (m) m.atk += 4;
    });
  }

  applyEscolaMemoryUpgrade() {
    if (this.escolaMemoryUpgrade) return;
    this.escolaMemoryUpgrade = true;
    ['lima', 'alves'].forEach((id) => {
      const m = this.getMemberById(id);
      if (m) m.atk += 3;
    });
  }

  applyEsgotoArsenalUpgrade() {
    if (this.esgotoArsenalUpgrade) return;
    this.esgotoArsenalUpgrade = true;
    this.members.forEach((m) => {
      m.atk += 3;
    });
  }

  /**
   * Episódio 3 (Cena 08) — A Forja Elemental de Lipe, o Mago:
   * Infunde Fogo e Vortex nas armas dos 6 heróis (Mv já carrega o Grimório e não é tocado).
   */
  applyLipeElementalForge() {
    if (this.elementalForgeActive) return;
    this.elementalForgeActive = true;
    const upgrades = {
      lima: { weapon: 'Caderno & Lápis Flamejantes', specialName: 'Traço de Fogo (Parry)', atk: 5, hp: 20 },
      acerola: { weapon: 'Manopla Flamejante & Bastão de Vortex', specialName: 'Combo Fogo & Vortex', atk: 6, hp: 30 },
      andrey: { weapon: 'Código & Martelo Flamejantes', specialName: 'Barreira Jurídica Flamejante', atk: 5, hp: 20 },
      alves: { weapon: 'Lâmina & Escudo de Vortex', specialName: 'Escudo de Vortex (Parry)', atk: 5, hp: 25 },
      marya: { weapon: 'Chicote com Fios de Fogo', specialName: 'Descarga Ígnea em Área', atk: 6, hp: 20 },
      jason: { weapon: 'Escudo de Vortex', specialName: 'Escudo de Vortex', atk: 4, hp: 25, defScale: 0.88 },
    };
    Object.entries(upgrades).forEach(([id, up]) => {
      const m = this.getMemberById(id);
      if (!m) return;
      m.weapon = up.weapon;
      m.specialName = up.specialName;
      m.atk += up.atk;
      m.maxHp += up.hp;
      m.hp = m.maxHp;
      if (up.defScale) m.defMult = Number((m.defMult * up.defScale).toFixed(2));
    });
  }

  /**
   * Episódio 3 (Cena 10/12) — Traição de Mv:
   * Remove Mv da party jogável e impede troca para o slot [7].
   */
  triggerMvBetrayal() {
    this.mvBetrayed = true;
    const mv = this.getMemberById('mv');
    if (mv) {
      mv.unlocked = false;
      mv.hp = 0;
    }
    if (this.getActiveMember()?.id === 'mv') {
      const fallback = this.members.findIndex((m) => m.unlocked && m.hp > 0);
      this.activeIndex = fallback >= 0 ? fallback : 0;
    }
  }

  /**
   * Episódio 3 (Cena 14) — Renascimento de Jason (Poderes Holográficos):
   * Lipe ressuscita Jason com Fogo e Vortex -> Construtos de Luz Sólida!
   */
  unlockJasonHologramPower() {
    if (this.jasonHologramPower) return;
    this.jasonHologramPower = true;
    const jason = this.getMemberById('jason');
    if (!jason) return;
    jason.unlocked = true;
    jason.spriteKey = 'hero_jason_holo';
    jason.role = 'Renascido / Construtos Holográficos';
    jason.weapon = 'Construtos Holográficos (Luz Sólida)';
    jason.specialName = 'Escudo & Lâmina Holográfica';
    jason.passiveDesc = 'Materializa armas, escudos e pontes de luz sólida por convicção';
    jason.color = 0x38bdf8;
    jason.maxHp += 40;
    jason.hp = jason.maxHp;
    jason.atk += 8;
    jason.defMult = Number((jason.defMult * 0.80).toFixed(2));
  }

  switchToIndex(index, { force = false } = {}) {
    if (index < 0 || index >= this.members.length) return { ok: false, reason: 'locked' };
    if (index === this.activeIndex) return { ok: false, reason: 'same' };
    const target = this.members[index];
    if (!target.unlocked) return { ok: false, reason: 'locked' };
    if (target.hp <= 0) {
      const waitMs = DOWN_REVIVE_MS - (Date.now() - (target.downedAt ?? Date.now()));
      // force: trocas exigidas pela história nunca podem travar o progresso
      if (!force && waitMs > 0) {
        return { ok: false, reason: 'down', member: target, secondsLeft: Math.ceil(waitMs / 1000) };
      }
      target.hp = Math.round(target.maxHp * 0.25);
    }
    this.activeIndex = index;
    return { ok: true, member: target };
  }

  cycleNext() {
    const next = (this.activeIndex + 1) % this.getUnlockedCount();
    return this.switchToIndex(next);
  }

  getEffectiveDefenseMultiplier(member = this.getActiveMember()) {
    let mult = member.defMult;
    if (member.id === 'acerola' && this.acerolaDefenseUpgrade) {
      mult *= 0.72;
    }
    return mult;
  }

  getEffectiveAtk(member = this.getActiveMember()) {
    let atk = member.atk;
    if (member.id === 'marya' && this.maryaElectricUpgrade) {
      atk = Math.round(atk * 1.35);
    }
    if (member.id === 'jason' && member.jasonForm === 'Martelo') {
      atk = Math.round(atk * 1.2);
    }
    return atk;
  }

  addEnergy(amount) {
    this.teamEnergy = Math.min(100, this.teamEnergy + amount);
    return this.teamEnergy;
  }

  canUseSynergy() {
    return this.teamEnergy >= 50;
  }

  consumeSynergy() {
    if (!this.canUseSynergy()) return false;
    this.teamEnergy = Math.max(0, this.teamEnergy - 50);
    return true;
  }

  canUseUltimate() {
    return this.teamEnergy >= 100;
  }

  consumeUltimate() {
    if (!this.canUseUltimate()) return false;
    this.teamEnergy = 0;
    return true;
  }

  /**
   * Usa 1 Poção de Cura: restaura 50% do HP máximo do personagem ativo
   * e 25% do HP máximo dos aliados em reserva.
   */
  usePotion() {
    const active = this.getActiveMember();
    if (this.potions <= 0) return { ok: false, reason: 'empty' };
    const anyHurt = this.members.some((m) => m.unlocked && m.hp < m.maxHp);
    if (!anyHurt) return { ok: false, reason: 'full' };

    this.potions -= 1;
    const activeHeal = Math.round(active.maxHp * 0.5);
    active.hp = Math.min(active.maxHp, active.hp + activeHeal);
    this.members.forEach((m) => {
      if (m.unlocked && m.id !== active.id) {
        m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * 0.25));
      }
    });
    return { ok: true, healed: activeHeal };
  }

  /**
   * Cura todo o esquadrão (ex: Golpe da Graça de Alves ou Abrigo da Igreja).
   */
  healSquadPercent(pct = 0.25) {
    let totalHealed = 0;
    this.members.forEach((m) => {
      if (!m.unlocked || m.hp <= 0) return;
      const before = m.hp;
      m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * pct));
      totalHealed += m.hp - before;
    });
    return totalHealed;
  }

  fullHealSquad() {
    this.members.forEach((m) => {
      if (m.unlocked) m.hp = m.maxHp;
    });
  }

  /**
   * Seleciona um aliado de reserva para acompanhar o jogador em campo (IA tática).
   */
  getTacticalAllyMember() {
    const active = this.getActiveMember();
    if (this.boletoUnlocked && active.id === 'acerola') return this.getMemberById('boleto');
    if (this.boletoUnlocked && active.id === 'boleto') return this.getMemberById('acerola');
    const nextIdx = (this.activeIndex + 1) % this.getUnlockedCount();
    return this.members[nextIdx];
  }

  /**
   * Mutação Aleatória de Jason Krueger [V]: alterna forma e retorna efeito tático.
   */
  mutateJasonWeapon() {
    const jason = this.getMemberById('jason');
    if (!jason) return { form: 'Espada', effect: 'crit', label: 'HOLO-ESPADA (CRÍTICO!)' };
    const forms = [
      { form: 'Espada', effect: 'crit', label: 'ESPADA HOLOGRÁFICA (CRÍTICO!)' },
      { form: 'Martelo', effect: 'stun', label: 'MARTELO HOLOGRÁFICO (ATORDOA!)' },
      { form: 'Lança', effect: 'knockback', label: 'LANÇA HOLOGRÁFICA (EMPURRÃO!)' },
    ];
    const choices = forms.filter((f) => f.form !== jason.jasonForm);
    const picked = choices[Math.floor(Math.random() * choices.length)] || forms[0];
    jason.jasonForm = picked.form;
    jason.jasonBuff = picked.effect;
    return picked;
  }
}
