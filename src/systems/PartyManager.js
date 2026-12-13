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
    name: 'Dz',
    shortName: 'Dz',
    role: 'Protagonista / Equilibrado',
    weapon: 'Caderno de Desenhos (Espada, Lança e Escudo de Grafite)',
    specialName: 'Escudo de Papel (Parry)',
    passiveDesc: 'Desenha pontes e cordas de grafite [E]',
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
    role: 'Tanque / Bruiser Caótico',
    weapon: 'Manopla de Papelão Reforçado & Pedaço de Pau',
    specialName: 'Bloqueio Improvisado',
    passiveDesc: 'Dano pesado [X] +55% contra armaduras; alta resistência',
    spriteKey: 'hero_acerola',
    portraitFrame: EP1_PORTRAITS.ACEROLA,
    color: PALETTE.ORANGE,
    maxHp: 190,
    atk: 21,
    defMult: 0.72,
    spd: 102,
    runSpd: 142,
    range: 34,
    unlockedByDefault: true,
  },
  {
    slot: 3,
    id: 'jason',
    name: 'Jason Krueger',
    shortName: 'Jason K.',
    role: 'Coringa / Imprevisível',
    weapon: 'Projetor de Hologramas Sólidos',
    specialName: 'Mutação Aleatória',
    passiveDesc: 'Alterna Espada, Martelo e Lança com efeitos aleatórios',
    spriteKey: 'hero_jason',
    portraitFrame: EP1_PORTRAITS.JASON,
    color: PALETTE.BRIGHT_GREEN,
    maxHp: 155,
    atk: 18,
    defMult: 0.90,
    spd: 120,
    runSpd: 164,
    range: 38,
    unlockedByDefault: true,
  },
  {
    slot: 4,
    id: 'marya',
    name: 'Marya',
    shortName: 'Marya',
    role: 'Controle de Área / Velocidade',
    weapon: 'Chicote com Lâminas Elétricas',
    specialName: 'Descarga Voltaica (2.5s)',
    passiveDesc: 'Paralisa inimigos em área e derrete Criaturas das Fendas',
    spriteKey: 'hero_marya',
    portraitFrame: EP1_PORTRAITS.MARYA,
    color: 0x66f0ff,
    maxHp: 130,
    atk: 16,
    defMult: 0.98,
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
    role: 'Suporte / Paladino',
    weapon: 'Espada da Luz Templária & Escudo da Cruz Dourada',
    specialName: 'Golpe da Graça',
    passiveDesc: 'Cura o esquadrão, ergue escudo e carrega dano sagrado',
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
    role: 'Mago Tático / Atirador',
    weapon: 'Livro de Magias & Pistola de Fogo',
    specialName: 'Argumentação Lógica',
    passiveDesc: 'Projétil rúnico reduz defesa mágica e hackeia terminais',
    spriteKey: 'hero_andrey',
    portraitFrame: EP1_PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    maxHp: 125,
    atk: 18,
    defMult: 1.0,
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
    role: 'DPS à Distância / Sombrio',
    weapon: 'Pistola de Raios Laser & Grimório Sombrio',
    specialName: 'Disparo Perfurante Laser',
    passiveDesc: 'Feixe laser atravessa múltiplos inimigos em linha reta',
    spriteKey: 'hero_mv',
    portraitFrame: EP1_PORTRAITS.MV,
    color: PALETTE.BRIGHT_PURPLE,
    maxHp: 135,
    atk: 22,
    defMult: 1.02,
    spd: 118,
    runSpd: 160,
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
    this.activeIndex = 0; // Começa com [1] Dz
    this.boletoUnlocked = Boolean(opts.boletoUnlocked);
    this.acerolaDefenseUpgrade = Boolean(opts.acerolaUpgrade);
    this.maryaElectricUpgrade = Boolean(opts.maryaUpgrade);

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

    // Reaplica os upgrades já conquistados (o da Marya é calculado em getEffectiveAtk)
    if (this.acerolaDefenseUpgrade) {
      const ac = this.getMemberById('acerola');
      ac.maxHp = 220;
      ac.hp = 220;
    }

    this.restore(opts.savedState);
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
    const max = this.getUnlockedCount();
    for (let step = 1; step < max; step += 1) {
      const idx = (this.activeIndex + step) % max;
      if (this.members[idx].hp > 0) return idx;
    }
    return this.activeIndex;
  }

  static ensureSprites(scene) {
    Ep1SpriteGenerator.ensureAll(scene);
    BaseCharacter.ensureAnimations(scene, 'marcelo_lima');
    Ep1SpriteGenerator.ensureHeroSheet(scene, 'hero_boleto', BOLETO_VISUAL_PALETTE);
    Ep1SpriteGenerator.ensureHeroAnimations(scene, 'hero_boleto');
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

  applyAcerolaDefenseUpgrade() {
    this.acerolaDefenseUpgrade = true;
    const ac = this.getMemberById('acerola');
    if (ac) {
      ac.maxHp = 220;
      if (ac.hp > 0) ac.hp = Math.min(ac.maxHp, ac.hp + 40);
    }
  }

  applyMaryaElectricUpgrade() {
    this.maryaElectricUpgrade = true;
  }

  switchToIndex(index, { force = false } = {}) {
    const max = this.getUnlockedCount();
    if (index < 0 || index >= max) return { ok: false, reason: 'locked' };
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
      atk = Math.round(atk * 1.28);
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
