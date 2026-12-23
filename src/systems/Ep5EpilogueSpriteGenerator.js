/**
 * Ep5EpilogueSpriteGenerator: Sprites 32-bit Sel-Out (32x40) exclusivos dos 4 Portais
 * do LegoVerso no Episódio 5 (Cenas 15–21):
 * - Portal 1 (Anos 50): ep5_acerola_50s, ep5_ashe_50s
 * - Portal 2 (Capela nas Estrelas): ep5_alves_ermitao (barbudo e cabeludo)
 * - Portal 3 (Advocacia / Porto / Esquadrão Jurídico): ep5_andrey_adv, ep5_marco_adv,
 *   ep5_marya_porto, ep5_marya_tatico, ep5_mae_marya
 * - Portal 4 (Os Senadores do Espaço — inspiração Star Wars + Guardiões da Galáxia):
 *   ep5_dz_senador (Dragão 32-bit!), ep5_boleto_senador, ep5_jason_senador
 */

import { Character32BitRenderer } from './Character32BitRenderer.js';

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export const Ep5EpilogueSpriteGenerator = {
  ensureAll(scene) {
    const mk = (key, cfg, overlayFn = null) =>
      Character32BitRenderer.generateSingle32BitSprite(scene, key, cfg, overlayFn);

    // PORTAL 1 — ACEROLA ANOS 50 (Fedora + Sobretudo/Suspensórios + Gravata Borboleta)
    mk('ep5_acerola_50s', {
      skin: '#e0a980', skinHi: '#f5c7a3', skinShade: '#b07a52',
      hair: '#261812', hairHi: '#4f3224', hairStyle: 'short', eyeColor: '#1e293b',
      glasses: true, hat: '#6b4c35',
      shirt: '#d6c3a5', shirtHi: '#ede0cc', shirtShade: '#a69274', collar: '#f8fafc',
      pants: '#475569', pantsShade: '#1e293b', shoes: '#1c1917', shoeTrim: '#78350f',
    }, (c) => {
      px(c, 14, 17, 4, 2, '#b91c1c'); // gravata borboleta
      px(c, 13, 19, 1, 6, '#78350f'); // suspensório esq
      px(c, 18, 19, 1, 6, '#78350f'); // suspensório dir
    });

    // PORTAL 1 — ASHE ANOS 50 (Vestido vintage azul-petróleo + laço)
    mk('ep5_ashe_50s', {
      skin: '#f2c4a2', skinHi: '#ffe0c7', skinShade: '#c4916c',
      hair: '#78350f', hairHi: '#b45309', hairStyle: 'long', eyeColor: '#0f766e',
      shirt: '#0d9488', shirtHi: '#2dd4bf', shirtShade: '#115e59', collar: '#fef3c7',
      pants: '#0f766e', pantsShade: '#134e4a', shoes: '#78350f', shoeTrim: '#fef3c7',
    }, (c) => {
      px(c, 12, 4, 3, 2, '#f43f5e'); // laço vintage no cabelo
    });

    // PORTAL 2 — ALVES ERMITÃO (Barba longa + manto branco/dourado da Capela nas Estrelas)
    mk('ep5_alves_ermitao', {
      skin: '#d99e73', skinHi: '#f0bb93', skinShade: '#a86e46',
      hair: '#44403c', hairHi: '#78716c', hairStyle: 'long', eyeColor: '#fbbf24',
      shirt: '#f1f5f9', shirtHi: '#ffffff', shirtShade: '#94a3b8', collar: '#fbbf24',
      pants: '#cbd5e1', pantsShade: '#64748b', shoes: '#57361c', shoeTrim: '#fbbf24',
    }, (c) => {
      // Barba longa de ermitão + cajado estelar
      px(c, 13, 13, 6, 4, '#57534e');
      px(c, 14, 14, 4, 2, '#78716c');
      px(c, 25, 10, 2, 20, '#78350f');
      px(c, 24, 8, 4, 3, '#fbbf24');
    });

    // PORTAL 3 — ANDREY ADVOGADO (Terno azul-marinho + gravata bordô + pasta)
    mk('ep5_andrey_adv', {
      skin: '#f2c199', skinHi: '#ffdcbe', skinShade: '#c98f65',
      hair: '#2c1e16', hairHi: '#52382a', hairStyle: 'short', eyeColor: '#1e3a5f',
      glasses: true,
      shirt: '#1e293b', shirtHi: '#334155', shirtShade: '#0f172a', collar: '#f8fafc',
      pants: '#1e293b', pantsShade: '#0f172a', shoes: '#1c1917', shoeTrim: '#94a3b8',
    }, (c) => {
      px(c, 15, 17, 2, 6, '#991b1b'); // gravata
      px(c, 23, 23, 5, 4, '#78350f'); // pasta executiva
    });

    // PORTAL 3 — MARCO ADVOGADO (Terno grafite + gravata azul)
    mk('ep5_marco_adv', {
      skin: '#e0a980', skinHi: '#f5c7a3', skinShade: '#b07a52',
      hair: '#1c1917', hairHi: '#44403c', hairStyle: 'short', eyeColor: '#1e293b',
      shirt: '#334155', shirtHi: '#475569', shirtShade: '#1e293b', collar: '#ffffff',
      pants: '#1e293b', pantsShade: '#0f172a', shoes: '#111827', shoeTrim: '#cbd5e1',
    }, (c) => {
      px(c, 15, 17, 2, 6, '#2563eb');
    });

    // PORTAL 3 — MARYA NO PORTO (Casaco de viagem + mochila)
    mk('ep5_marya_porto', {
      skin: '#e8b38a', skinHi: '#fad0ae', skinShade: '#bc8157',
      hair: '#2b1b47', hairHi: '#6d28d9', hairStyle: 'long', eyeColor: '#38bdf8',
      shirt: '#3b82f6', shirtHi: '#60a5fa', shirtShade: '#1d4ed8', collar: '#fef3c7',
      pants: '#334155', pantsShade: '#1e293b', shoes: '#3b2416', shoeTrim: '#f59e0b',
    });

    // PORTAL 3 — MARYA TÁTICO (Uniforme tático do Esquadrão Jurídico)
    mk('ep5_marya_tatico', {
      skin: '#e8b38a', skinHi: '#fad0ae', skinShade: '#bc8157',
      hair: '#2b1b47', hairHi: '#6d28d9', hairStyle: 'long', eyeColor: '#38bdf8',
      shirt: '#1e1b4b', shirtHi: '#3730a3', shirtShade: '#0f0d29', collar: '#38bdf8',
      pants: '#0f172a', pantsShade: '#020617', shoes: '#111827', shoeTrim: '#38bdf8',
    }, (c) => {
      px(c, 13, 18, 2, 2, '#fbbf24'); // distintivo
    });

    // PORTAL 3 — MÃE DA MARYA (Vestido acolhedor vinho/creme)
    mk('ep5_mae_marya', {
      skin: '#e0a980', skinHi: '#f5c7a3', skinShade: '#b07a52',
      hair: '#3f2a22', hairHi: '#6b4a3d', hairStyle: 'long', eyeColor: '#4c1d95',
      shirt: '#881337', shirtHi: '#be123c', shirtShade: '#4c0519', collar: '#fef3c7',
      pants: '#881337', pantsShade: '#4c0519', shoes: '#3b2416', shoeTrim: '#fde68a',
    });

    // PORTAL 4 — DZ / MARCELO LIMA SENADOR (DRAGÃO 32-BIT com túnica/terno de Senador Galáctico!)
    mk('ep5_dz_senador', {
      isDragon: true,
      skin: '#8fa3b8', skinHi: '#b8cbe0', skinShade: '#5d6e82',
      hair: '#3a4a5e', hairHi: '#627894', eyeColor: '#38bdf8',
      shirt: '#4c1d95', shirtHi: '#7c3aed', shirtShade: '#2e1065', collar: '#fbbf24',
      pants: '#1e1b4b', pantsShade: '#0f0d29', shoes: '#1e1b4b', shoeTrim: '#fbbf24',
      accent: '#fbbf24',
    }, (c) => {
      // Faixa dourada de Senador Galáctico cruzando o peito
      px(c, 12, 17, 2, 2, '#fbbf24');
      px(c, 14, 19, 3, 2, '#fde047');
      px(c, 17, 21, 2, 2, '#fbbf24');
    });

    // PORTAL 4 — BOLETO SENADOR (Túnica esmeralda/dourada de Senador do Espaço)
    mk('ep5_boleto_senador', {
      skin: '#d99e73', skinHi: '#f0bb93', skinShade: '#a86e46',
      hair: '#1c1917', hairHi: '#44403c', hairStyle: 'short', eyeColor: '#10b981',
      shirt: '#065f46', shirtHi: '#10b981', shirtShade: '#064e3b', collar: '#fbbf24',
      pants: '#1e293b', pantsShade: '#0f172a', shoes: '#1c1917', shoeTrim: '#fbbf24',
    }, (c) => {
      px(c, 14, 18, 4, 2, '#fbbf24');
    });

    // PORTAL 4 — JASON SENADOR (Túnica azul-ciano/dourada de Senador do Espaço)
    mk('ep5_jason_senador', {
      skin: '#c68b59', skinHi: '#e0a978', skinShade: '#966238',
      hair: '#1c1917', hairHi: '#3f3f46', hairStyle: 'short', eyeColor: '#38bdf8',
      shirt: '#0369a1', shirtHi: '#38bdf8', shirtShade: '#0c4a6e', collar: '#fbbf24',
      pants: '#1e293b', pantsShade: '#0f172a', shoes: '#0f172a', shoeTrim: '#fbbf24',
    }, (c) => {
      px(c, 14, 18, 4, 2, '#fbbf24');
    });
  },
};
