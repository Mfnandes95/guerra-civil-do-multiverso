/**
 * AcrelandiaRenderer: Renderizador Pixel-Art 16-bit dedicado para a cidade de
 * Acrelândia (Episódio 2), inspirado na arquitetura de praça brasileira
 * pós-incursão: Prefeitura com bandeira do Brasil, Fonte Central com estátua,
 * Mercado com barracas, Hospital com ambulância, Estação, Igreja Velha,
 * Avenida Comercial, palmeiras, carros abandonados, sacos de areia e crateras.
 */

import { SescPatioRenderer } from './SescPatioRenderer.js';
import { AUX_KEYS, ensureSharedAuxTextures, stampLiveBattleDamage } from './SescArtKit.js';

export const AcrelandiaRenderer = {
  /**
   * Renderiza a camada visual detalhada para os mapas urbanos de Acrelândia.
   * Quando `options.hasCustomBg` é true, preserva a arte ilustrada dedicada
   * (Depth 0) e adiciona apenas iluminação dinâmica, efeitos atmosféricos e
   * sobreposições narrativas (como a Zona de Guerra na Praça).
   * Retorna um array de objetos Phaser para serem adicionados ao mapGroup.
   */
  decorateMap(scene, mapId, worldW, worldH, options = {}) {
    const { hasCustomBg = false, scale = 1 } = options;
    const objs = [];
    const addGfx = (depth = 1) => {
      const g = scene.add.graphics().setDepth(depth);
      objs.push(g);
      return g;
    };

    if (hasCustomBg) {
      this.drawCustomBgDynamicOverlays(scene, addGfx, objs, mapId, worldW, worldH, scale);
      this.drawAtmosphereGrading(scene, addGfx, objs, mapId, worldW, worldH, { hasCustomBg: true });
      return objs;
    }

    if (mapId === 'ep2_sesc_patio') {
      this.drawSescPatioColapso(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_praca_central') {
      this.drawPracaCentral(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_praca_guerra') {
      this.drawPracaCentral(scene, addGfx, objs, worldW, worldH);
      this.drawWarZoneOverlay(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_mercado') {
      this.drawMercadoSubterraneo(scene, addGfx, objs, worldW, worldH);
    } else if (
      mapId === 'ep2_bairro_norte' ||
      mapId === 'ep2_hospital' ||
      mapId === 'ep2_avenida_sul'
    ) {
      this.drawUrbanDistrictOverlay(scene, addGfx, objs, mapId, worldW, worldH);
    } else if (mapId === 'ep2_poco_caverna') {
      this.drawPocoCaverna(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_casa_lima') {
      this.drawCasaLimaInterior(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_igreja_abrigo') {
      this.drawIgrejaAbrigo(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_prefeitura_saguao') {
      this.drawPrefeituraSaguao(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_prefeitura_porao') {
      this.drawPrefeituraPorao(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_prefeitura_galeria') {
      this.drawPrefeituraGaleria(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_prefeitura_sala') {
      this.drawPrefeituraSala(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_delegacia') {
      this.drawDelegacia(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_estacao_onibus') {
      this.drawEstacaoOnibus(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_subestacao') {
      this.drawSubestacao(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_escola_velha') {
      this.drawEscolaVelha(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_esgoto_mercado') {
      this.drawEsgotoMercado(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_torre_forja') {
      this.drawTorreForja(scene, addGfx, objs, worldW, worldH);
    }

    // Camada unificadora de direção de imagem (vinheta/gradeamento de cinzas, forja ou subterrâneo)
    this.drawAtmosphereGrading(scene, addGfx, objs, mapId, worldW, worldH);

    return objs;
  },

  drawPracaCentral(scene, addGfx, objs, W, H) {
    // 1. CHÃO BASE: Grama, calçadas, asfalto e praça de pedra (depth 1)
    const g = addGfx(1);

    // Base terrosa/calçada empoeirada (paleta Cinzas e Estática)
    g.fillStyle(0xa89b88, 1);
    g.fillRect(0, 0, W, H);

    // Gramados ressecados nos 4 cantos (estilo praça sob cinzas)
    g.fillStyle(0x556842, 1);
    g.fillRect(14, 14, 108, 46);   // Noroeste
    g.fillRect(246, 14, 72, 46);   // Nordeste
    g.fillRect(14, 144, 102, 48);  // Sudoeste
    g.fillRect(248, 144, 120, 50); // Sudeste (Igreja Velha)
    // Detalhes de grama seca / poeira
    g.fillStyle(0x6b7c50, 1);
    [
      [22, 22, 34, 14], [74, 34, 30, 14],
      [256, 22, 42, 16], [26, 152, 46, 16],
      [256, 154, 48, 20],
    ].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));

    // Ruas de asfalto (Oeste, Leste, Sul)
    g.fillStyle(0x4e5258, 1);
    g.fillRect(0, 74, 114, 44);    // Rua Oeste (< Mercado)
    g.fillRect(268, 74, 116, 44);  // Rua Leste (Hospital / Estação >)
    g.fillRect(140, 152, 92, 56);  // Avenida Comercial Sul
    g.fillRect(144, 0, 80, 44);    // Acesso Norte / Prefeitura

    // Faixas de pedestres (branco desgastado)
    g.fillStyle(0xd8d8d0, 0.85);
    for (let i = 0; i < 4; i += 1) {
      g.fillRect(306, 78 + i * 9, 14, 5); // Faixa Leste
      g.fillRect(148 + i * 19, 174, 11, 14); // Faixa Sul
    }

    // Praça Central pavimentada em mosaico de pedra
    g.fillStyle(0x9a9892, 1);
    g.fillRect(114, 52, 154, 102);
    for (let px = 116; px < 264; px += 12) {
      for (let py = 54; py < 150; py += 12) {
        const alt = ((px + py) / 12) % 2 === 0;
        g.fillStyle(alt ? 0xa7a196 : 0x8d8e8a, 1);
        g.fillRect(px, py, 11, 11);
      }
    }
    // Borda da praça
    g.lineStyle(2, 0x6e6a62, 1);
    g.strokeRect(114, 52, 154, 102);

    // Manchas de terra / rachaduras pós-incursão
    g.fillStyle(0x9a6d4e, 0.85);
    [
      [78, 34, 24, 14], [126, 112, 18, 12], [234, 128, 22, 14],
      [158, 158, 26, 10], [274, 48, 20, 12], [90, 134, 18, 10],
    ].forEach(([x, y, w, h]) => g.fillEllipse(x, y, w, h));

    // Crateras de impacto no asfalto/praça
    [
      [134, 72, 14, 9], [198, 128, 15, 9], [182, 192, 14, 8], [186, 52, 10, 6],
    ].forEach(([cx, cy, rx, ry]) => {
      g.fillStyle(0x3a2b22, 1);
      g.fillEllipse(cx, cy, rx, ry);
      g.fillStyle(0x1f1714, 1);
      g.fillEllipse(cx, cy, rx * 0.6, ry * 0.6);
    });

    // 2. ESTRUTURAS & PONTOS DE REFERÊNCIA (depth 2 — abaixo dos sprites, acima do chão)
    const b = addGfx(2);

    // --- PREFEITURA (Norte centro) ---
    this.drawPrefeitura(b, 146, 2);

    // --- MERCADO (Oeste: barracas com toldos listrados) ---
    this.drawMarketStall(b, 48, 70, 0xc93b2b, 0xf2c94c);
    this.drawMarketStall(b, 80, 70, 0xd96b27, 0xf5e6c8);
    this.drawMarketStall(b, 44, 102, 0xc93b2b, 0xf2c94c);
    this.drawMarketStall(b, 74, 102, 0xb83227, 0xe8d5b7);

    // --- HOSPITAL & ESTAÇÃO (Leste) ---
    this.drawHospitalAndStation(b, 316, 14);
    this.drawVehicle(b, 294, 52, 'samu');

    // --- IGREJA VELHA (Sudeste) ---
    this.drawIgrejaVelha(b, 316, 132);

    // --- FACHADAS COMERCIAIS (Sul) ---
    this.drawCommercialStorefront(b, 10, 174, 46, 32, 0xb85c38, 0xe8c589);
    this.drawCommercialStorefront(b, 62, 172, 68, 34, 0xd4c3a3, 0x3b8c5c);

    // --- FONTE CENTRAL COM ESTÁTUA (Centro da praça: 184, 100) ---
    this.drawCentralFountain(b, 184, 100);

    // --- PROPS DE GUERRA & CIDADE ---
    // Sacos de areia
    this.drawSandbags(b, 110, 56, 28);
    this.drawSandbags(b, 240, 56, 26);
    this.drawSandbags(b, 118, 148, 28);
    this.drawSandbags(b, 294, 92, 16);

    // Bancos de praça
    this.drawBench(b, 136, 54);
    this.drawBench(b, 212, 54);
    this.drawBench(b, 132, 136);
    this.drawBench(b, 214, 136);

    // Veículos detalhados inspirados na folha de referência
    this.drawVehicle(b, 218, 60, 'queimado');
    this.drawVehicle(b, 94, 136, 'viatura_pm');
    this.drawVehicle(b, 224, 134, 'picape_destruida');
    this.drawVehicle(b, 186, 178, 'abandonado');

    // Barreiras de trânsito na Avenida Sul
    this.drawRoadBarrier(b, 152, 170);
    this.drawRoadBarrier(b, 172, 170);

    // Palmeiras tropicais
    [
      [56, 36], [268, 36], [64, 164], [262, 136], [292, 176],
    ].forEach(([px, py]) => this.drawPalmTree(b, px, py));

    // Postes de luz e fios elétricos sutis
    const wires = addGfx(6000);
    wires.lineStyle(1, 0x26282e, 0.45);
    wires.lineBetween(36, 52, 116, 62);
    wires.lineBetween(262, 62, 312, 54);
    wires.lineBetween(126, 166, 242, 166);

    // Poço dos Desejos (boca de pedra + brilho antigo azulado em 104, 148)
    b.fillStyle(0x4a5058, 1);
    b.fillCircle(104, 148, 10);
    b.fillStyle(0x162436, 1);
    b.fillCircle(104, 148, 7);
    const wellGlow = scene.add.circle(104, 148, 5, 0x48bfe3, 0.45).setDepth(3);
    scene.tweens.add({ targets: wellGlow, alpha: 0.16, scale: 1.2, duration: 1100, yoyo: true, repeat: -1 });
    objs.push(wellGlow);

    // Telão Holográfico de Medeiros em (184, 128) com estática/interferência
    b.fillStyle(0x282c34, 1);
    b.fillRect(172, 122, 24, 10);
    b.lineStyle(1, 0x5ce1e6, 0.85);
    b.strokeRect(172, 122, 24, 10);
    const holoScreen = scene.add.rectangle(184, 116, 26, 12, 0x38bdf8, 0.24).setDepth(510);
    holoScreen.setStrokeStyle(1, 0xf43f5e, 0.65);
    scene.tweens.add({
      targets: holoScreen,
      alpha: 0.48,
      yoyo: true,
      repeat: -1,
      duration: 240,
    });
    objs.push(holoScreen);

    // Pequenas fogueiras animadas com halo quente de iluminação
    [
      [142, 42], [108, 124], [126, 144],
    ].forEach(([fx, fy]) => {
      const halo = scene.add.circle(fx, fy, 16, 0xff7b24, 0.16).setDepth(490);
      const fire = scene.add.circle(fx, fy, 4, 0xff9a36, 0.88).setDepth(500);
      scene.tweens.add({
        targets: [fire, halo],
        scale: 1.35,
        alpha: 0.42,
        yoyo: true,
        repeat: -1,
        duration: 320 + ((fx * 7) % 180),
      });
      objs.push(halo, fire);
    });
  },

  drawPrefeitura(g, x, y) {
    // Corpo principal neoclássico parcialmente engolido pelo Templo-Pirâmide da Forja
    g.fillStyle(0xc8bea8, 1);
    g.fillRect(x, y + 10, 76, 32);
    // Placas metálicas escuras da Forja avançando sobre as laterais
    g.fillStyle(0x2d2438, 0.92);
    g.fillRect(x - 2, y + 10, 14, 32);
    g.fillRect(x + 64, y + 10, 14, 32);
    // Telhado triangular + estrutura metálica piramidal
    g.fillStyle(0x6e3f2f, 1);
    g.fillRect(x - 4, y + 2, 84, 10);
    g.fillStyle(0x231b2c, 1);
    g.fillRect(x + 48, y + 2, 24, 9);
    // Frontão central com condutos da Forja
    g.fillStyle(0xd8ceba, 1);
    g.fillTriangle(x + 14, y + 12, x + 38, y, x + 62, y + 12);
    g.lineStyle(1, 0xf97316, 0.85);
    g.lineBetween(x + 2, y + 12, x + 2, y + 40);
    g.lineBetween(x + 74, y + 12, x + 74, y + 40);
    // Colunas
    g.fillStyle(0xe2dac8, 1);
    for (let i = 0; i < 4; i += 1) {
      g.fillRect(x + 12 + i * 16, y + 14, 5, 22);
    }
    // Porta central escura com brilho de fornalha
    g.fillStyle(0x201826, 1);
    g.fillRect(x + 32, y + 24, 12, 16);
    g.fillStyle(0xc084fc, 0.45);
    g.fillRect(x + 34, y + 26, 8, 12);
    // Escadaria
    g.fillStyle(0x9e9482, 1);
    g.fillRect(x + 24, y + 40, 28, 6);
    // Bandeira do Brasil desgastada ao lado
    g.fillStyle(0x6e7378, 1);
    g.fillRect(x + 82, y + 8, 2, 32);
    g.fillStyle(0x2d7f46, 1);
    g.fillRect(x + 84, y + 9, 14, 9);
    g.fillStyle(0xdfb92a, 1);
    g.fillTriangle(x + 85, y + 13.5, x + 91, y + 10, x + 97, y + 13.5);
    g.fillTriangle(x + 85, y + 13.5, x + 91, y + 17, x + 97, y + 13.5);
    g.fillStyle(0x234a84, 1);
    g.fillCircle(x + 91, y + 13.5, 2.2);
  },

  drawCentralFountain(g, cx, cy) {
    // Sombra externa
    g.fillStyle(0x282a30, 0.48);
    g.fillEllipse(cx, cy + 4, 48, 34);
    // Borda de pedra rachada por cinzas
    g.fillStyle(0x888d94, 1);
    g.fillEllipse(cx, cy, 44, 30);
    // Água turva cinza-azulada pós-incursão
    g.fillStyle(0x3a647a, 1);
    g.fillEllipse(cx, cy, 34, 22);
    g.fillStyle(0x6c9eb5, 0.45);
    g.fillEllipse(cx - 4, cy - 2, 14, 7);
    // Pedestal + Estátua imponente de Medeiros com emblema da Forja
    g.fillStyle(0x464a56, 1);
    g.fillRect(cx - 6, cy - 15, 12, 15);
    g.fillStyle(0xd946ef, 0.75);
    g.fillRect(cx - 3, cy - 10, 6, 3);
    g.fillStyle(0x9ca3af, 1);
    g.fillCircle(cx, cy - 18, 4.5);
  },

  drawMarketStall(g, x, y, c1, c2) {
    g.fillStyle(0x5c3c24, 1);
    g.fillRect(x, y + 10, 24, 8);
    // Toldo listrado
    for (let i = 0; i < 4; i += 1) {
      g.fillStyle(i % 2 === 0 ? c1 : c2, 1);
      g.fillRect(x - 1 + i * 6.5, y, 6.5, 11);
    }
    // Frutas / caixotes
    g.fillStyle(0xe8a838, 1);
    g.fillRect(x + 2, y + 12, 6, 4);
    g.fillStyle(0x63a844, 1);
    g.fillRect(x + 12, y + 12, 8, 4);
  },

  drawHospitalAndStation(g, x, y) {
    // Prédio do Hospital
    g.fillStyle(0xd8dcd8, 1);
    g.fillRect(x, y, 66, 44);
    g.fillStyle(0x5c646b, 1);
    g.fillRect(x, y, 66, 6);
    // Dano no canto superior esquerdo
    g.fillStyle(0x2a2422, 1);
    g.fillRect(x + 4, y + 6, 16, 12);
    // Cruz vermelha
    g.fillStyle(0xd93829, 1);
    g.fillRect(x + 36, y + 14, 10, 4);
    g.fillRect(x + 39, y + 11, 4, 10);
    // Porta
    g.fillStyle(0x3a4046, 1);
    g.fillRect(x + 34, y + 30, 14, 14);

    // Estação / Ponto coberto abaixo
    g.fillStyle(0x7c8a96, 1);
    g.fillRect(x + 8, y + 76, 56, 10);
    g.fillStyle(0x4b535c, 1);
    g.fillRect(x + 12, y + 86, 3, 12);
    g.fillRect(x + 56, y + 86, 3, 12);
  },

  /**
   * Desenha veículos top-down detalhados baseados na folha de referência:
   * 'popular', 'abandonado', 'queimado', 'fortificado', 'picape_trabalho',
   * 'picape_militar', 'picape_destruida', 'viatura_pm', 'samu',
   * 'jipe_tatico', 'micro_onibus', 'caminhao_bau', 'capotado'.
   */
  drawVehicle(g, x, y, type = 'abandonado') {
    const isLong = type === 'micro_onibus' || type === 'caminhao_bau';
    const w = isLong ? 40 : 28;
    const h = isLong ? 16 : 14;

    // Sombra projetada no asfalto
    g.fillStyle(0x16181c, 0.42);
    g.fillRoundedRect(x + 1, y + 2, w, h, 3);

    // Rodas (exceto capotado que desenha chassi próprio)
    if (type !== 'capotado') {
      g.fillStyle(0x1b1d20, 1);
      g.fillRect(x + 4, y - 1, 5, 2);
      g.fillRect(x + w - 9, y - 1, 5, 2);
      g.fillRect(x + 4, y + h - 1, 5, 2);
      g.fillRect(x + w - 9, y + h - 1, 5, 2);
    }

    if (type === 'samu') {
      // Ambulância SAMU 192 (branca com faixa laranja/vermelha e giroflex)
      g.fillStyle(0xeef1f4, 1);
      g.fillRoundedRect(x, y, w, h, 3);
      g.fillStyle(0xe85a2a, 1);
      g.fillRect(x + 2, y + 1, w - 4, 2);
      g.fillRect(x + 2, y + h - 3, w - 4, 2);
      // Para-brisa dianteiro (esquerda)
      g.fillStyle(0x3a4a58, 1);
      g.fillRect(x + 4, y + 3, 5, h - 6);
      // Teto branco com detalhes vermelhos e giroflex
      g.fillStyle(0xffffff, 1);
      g.fillRect(x + 10, y + 3, 15, h - 6);
      g.fillStyle(0xd93829, 1);
      g.fillRect(x + 12, y + 5, 2, 4);
      g.fillRect(x + 19, y + 4, 4, 2);
      g.fillRect(x + 20, y + 3, 2, 4);
      // Giroflex vermelho/azul
      g.fillStyle(0xff3b30, 1);
      g.fillRect(x + 9, y + 4, 2, 3);
      g.fillStyle(0x2e86de, 1);
      g.fillRect(x + 9, y + 7, 2, 3);
      return;
    }

    if (type === 'viatura_pm') {
      // Viatura PM (preta/prata/azul com giroflex e vidro trincado)
      g.fillStyle(0x2c3440, 1);
      g.fillRoundedRect(x, y, w, h, 3);
      // Teto branco PM1
      g.fillStyle(0xd8dde3, 1);
      g.fillRect(x + 9, y + 2, 12, h - 4);
      // Para-brisa trincado
      g.fillStyle(0x4b5c6b, 1);
      g.fillRect(x + 5, y + 3, 4, h - 6);
      g.fillStyle(0xa8c6db, 0.7);
      g.fillRect(x + 6, y + 5, 2, 2);
      // Giroflex azul/branco/azul
      g.fillStyle(0x2e86de, 1);
      g.fillRect(x + 12, y + 3, 2, 3);
      g.fillStyle(0xff3b30, 1);
      g.fillRect(x + 12, y + 8, 2, 3);
      // Faróis
      g.fillStyle(0xf5e6a8, 1);
      g.fillRect(x, y + 2, 1, 3);
      g.fillRect(x, y + h - 5, 1, 3);
      return;
    }

    if (type === 'picape_trabalho' || type === 'picape_militar' || type === 'picape_destruida') {
      const bodyCol = type === 'picape_trabalho' ? 0xe6e1d5 : type === 'picape_militar' ? 0x5c6b43 : 0x7c4b32;
      const bedCol = type === 'picape_trabalho' ? 0x45494e : type === 'picape_militar' ? 0x3b442d : 0x2b1e18;
      g.fillStyle(bodyCol, 1);
      g.fillRoundedRect(x, y, w, h, 2);
      // Cabine (metade esquerda)
      g.fillStyle(0x2f3840, 1);
      g.fillRect(x + 6, y + 2, 4, h - 4);
      // Caçamba (metade direita)
      g.fillStyle(bedCol, 1);
      g.fillRect(x + 14, y + 2, 12, h - 4);
      if (type === 'picape_trabalho') {
        g.fillStyle(0xb8864b, 1);
        g.fillRect(x + 15, y + 3, 4, 4); // Caixote
        g.fillStyle(0xd93829, 1);
        g.fillRect(x + 21, y + 3, 3, 3); // Galão vermelho
      } else if (type === 'picape_militar') {
        // Manchas camufladas + metralhadora
        g.fillStyle(0x3a4729, 1);
        g.fillRect(x + 2, y + 2, 4, 4);
        g.fillRect(x + 9, y + 7, 4, 4);
        g.fillStyle(0xb89f72, 1);
        g.fillRect(x + 20, y + 3, 5, 3); // Sacos de areia
        g.fillStyle(0x222528, 1);
        g.fillRect(x + 14, y + 6, 8, 2); // Metralhadora montada
      } else {
        // Ferrugem e buracos
        g.fillStyle(0x1a120f, 1);
        g.fillRect(x + 17, y + 4, 5, 4);
      }
      return;
    }

    if (type === 'jipe_tatico') {
      g.fillStyle(0x5a6345, 1);
      g.fillRoundedRect(x, y, w, h, 2);
      g.fillStyle(0x464f36, 1);
      g.fillRect(x + 8, y + 2, 13, h - 4);
      // Estepe no teto
      g.fillStyle(0x222524, 1);
      g.fillCircle(x + 15, y + 7, 3.5);
      // Sacos de areia atrás
      g.fillStyle(0xb89f72, 1);
      g.fillRect(x + 22, y + 3, 4, h - 6);
      return;
    }

    if (type === 'fortificado') {
      g.fillStyle(0x7c766c, 1);
      g.fillRoundedRect(x, y, w, h, 2);
      // Espinhos dianteiros
      g.fillStyle(0xb8bec4, 1);
      g.fillTriangle(x, y + 2, x - 3, y + 3, x, y + 5);
      g.fillTriangle(x, y + 8, x - 3, y + 10, x, y + 12);
      // Sacos de areia no teto + grade
      g.fillStyle(0xb89f72, 1);
      g.fillRect(x + 12, y + 3, 8, h - 6);
      g.lineStyle(1, 0x2e3136, 1);
      g.strokeRect(x + 8, y + 2, 14, h - 4);
      return;
    }

    if (type === 'micro_onibus') {
      g.fillStyle(0xdad8d0, 1);
      g.fillRoundedRect(x, y, w, h, 3);
      // Faixa azul e amarela lateral
      g.fillStyle(0x2f6fa3, 1);
      g.fillRect(x + 10, y + h - 3, 24, 2);
      g.fillStyle(0xe8b938, 1);
      g.fillRect(x + 2, y + h - 3, 8, 2);
      // Para-brisa e ar-condicionado no teto
      g.fillStyle(0x3a4a58, 1);
      g.fillRect(x + 2, y + 2, 5, h - 4);
      g.fillStyle(0xb8b5ac, 1);
      g.fillRect(x + 14, y + 4, 8, h - 8);
      // Tábuas de barricada no teto
      g.fillStyle(0x8c5e34, 1);
      g.fillRect(x + 8, y + 3, 5, 2);
      g.fillRect(x + 26, y + 10, 6, 2);
      return;
    }

    if (type === 'caminhao_bau') {
      // Cabine bege
      g.fillStyle(0xd4ccb8, 1);
      g.fillRoundedRect(x, y + 1, 11, h - 2, 2);
      g.fillStyle(0x3a4a58, 1);
      g.fillRect(x + 2, y + 3, 3, h - 6);
      // Baú metálico enferrujado
      g.fillStyle(0xa8a49c, 1);
      g.fillRect(x + 11, y, 25, h);
      g.fillStyle(0x7c4b32, 0.55);
      g.fillRect(x + 16, y + 2, 8, 5);
      g.fillRect(x + 26, y + 9, 7, 5);
      // Portas traseiras abertas
      g.fillStyle(0x8a867e, 1);
      g.fillRect(x + 36, y - 2, 4, 6);
      g.fillRect(x + 36, y + h - 4, 4, 6);
      return;
    }

    if (type === 'capotado') {
      // Carcaça virada de cabeça para baixo mostrando chassi e rodas
      g.fillStyle(0x6b4734, 1);
      g.fillRoundedRect(x, y, w, h, 3);
      g.fillStyle(0x362b26, 1);
      g.fillRect(x + 4, y + 3, w - 8, h - 6);
      g.lineStyle(1, 0x1c1816, 1);
      g.lineBetween(x + 4, y + 7, x + w - 4, y + 7);
      g.fillStyle(0x1b1d20, 1);
      g.fillCircle(x + 6, y + 2, 2.5);
      g.fillCircle(x + w - 6, y + 2, 2.5);
      g.fillCircle(x + 6, y + h - 2, 2.5);
      g.fillCircle(x + w - 6, y + h - 2, 2.5);
      return;
    }

    // Padrão: 'popular', 'abandonado', 'queimado'
    const baseCol = type === 'popular' ? 0xdce2e8 : type === 'abandonado' ? 0xb5443a : 0x5c4234;
    const roofCol = type === 'popular' ? 0xeef2f5 : type === 'abandonado' ? 0x9c362e : 0x3a2b24;
    g.fillStyle(baseCol, 1);
    g.fillRoundedRect(x, y, w, h, 3);
    // Para-brisa e vidro traseiro
    g.fillStyle(type === 'queimado' ? 0x1e1916 : 0x344452, 1);
    g.fillRect(x + 6, y + 2, 4, h - 4);
    g.fillRect(x + 19, y + 3, 3, h - 6);
    // Teto
    g.fillStyle(roofCol, 1);
    g.fillRect(x + 10, y + 2, 9, h - 4);
    if (type === 'popular') {
      g.fillStyle(0x3b6e9c, 1);
      g.fillRect(x + 2, y + h - 2, w - 4, 1);
    } else if (type === 'abandonado') {
      // Porta entreaberta
      g.fillStyle(0x8c2e26, 1);
      g.fillRect(x + 11, y + h, 7, 2);
    } else if (type === 'queimado') {
      // Manchas carbonizadas
      g.fillStyle(0x1f1916, 0.8);
      g.fillCircle(x + 7, y + 5, 3);
      g.fillCircle(x + 16, y + 8, 4);
    }
    // Lanternas
    g.fillStyle(0xf5e6a8, 0.9);
    g.fillRect(x, y + 2, 1, 3);
    g.fillRect(x, y + h - 5, 1, 3);
    g.fillStyle(0xd93829, 0.9);
    g.fillRect(x + w - 1, y + 2, 1, 3);
    g.fillRect(x + w - 1, y + h - 5, 1, 3);
  },

  drawIgrejaVelha(g, x, y) {
    // Corpo colonial
    g.fillStyle(0xdfd3be, 1);
    g.fillRect(x, y + 16, 58, 42);
    // Telhado cerâmico com buraco
    g.fillStyle(0x8c4a32, 1);
    g.fillRect(x + 14, y + 14, 44, 14);
    g.fillStyle(0x2a1f1c, 1);
    g.fillRect(x + 34, y + 16, 12, 9);
    // Torre do sino
    g.fillStyle(0xe8dec9, 1);
    g.fillRect(x, y + 2, 18, 36);
    g.fillStyle(0x3a322e, 1);
    g.fillRect(x + 5, y + 10, 8, 10);
    // Cruz no topo
    g.fillStyle(0x7c6a52, 1);
    g.fillRect(x + 8, y - 5, 2, 8);
    g.fillRect(x + 5, y - 3, 8, 2);
    // Porta em arco
    g.fillStyle(0x4a2f20, 1);
    g.fillRect(x + 22, y + 38, 12, 20);
  },

  drawCommercialStorefront(g, x, y, w, h, wallColor, awningColor) {
    g.fillStyle(wallColor, 1);
    g.fillRect(x, y, w, h);
    g.fillStyle(awningColor, 1);
    g.fillRect(x + 4, y + 12, w - 8, 7);
    g.fillStyle(0x30343a, 1);
    g.fillRect(x + 8, y + 20, 12, 12);
  },

  drawSandbags(g, x, y, w) {
    g.fillStyle(0xb89f72, 1);
    for (let i = 0; i < w; i += 7) {
      g.fillEllipse(x + i, y, 7, 4);
      g.fillEllipse(x + i + 3, y + 3, 7, 4);
    }
  },

  drawBench(g, x, y) {
    g.fillStyle(0x7a4e2d, 1);
    g.fillRect(x, y, 22, 6);
    g.fillStyle(0x3b2a1e, 1);
    g.fillRect(x + 2, y + 6, 2, 3);
    g.fillRect(x + 18, y + 6, 2, 3);
  },

  drawRoadBarrier(g, x, y) {
    g.fillStyle(0xe86c2c, 1);
    g.fillRect(x, y, 14, 5);
    g.fillStyle(0xf2f2f0, 1);
    g.fillRect(x + 3, y, 3, 5);
    g.fillRect(x + 9, y, 3, 5);
  },

  drawPalmTree(g, x, y) {
    // Sombra
    g.fillStyle(0x283a22, 0.35);
    g.fillEllipse(x, y + 10, 18, 8);
    // Tronco
    g.fillStyle(0x7c5534, 1);
    g.fillRect(x - 2, y - 4, 4, 14);
    // Folhas tropicais
    g.fillStyle(0x3a7a34, 1);
    g.fillEllipse(x - 8, y - 6, 12, 5);
    g.fillEllipse(x + 8, y - 6, 12, 5);
    g.fillEllipse(x, y - 11, 10, 6);
    g.fillStyle(0x5ba346, 1);
    g.fillEllipse(x - 5, y - 8, 8, 3);
    g.fillEllipse(x + 5, y - 8, 8, 3);
  },

  // =========================================================================
  // CAPÍTULO 2 — MERCADO NEGRO SUBTERRÂNEO (CELA, ALCOVA DO GRIMÓRIO & TELHADO)
  // =========================================================================
  drawMercadoSubterraneo(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Concreto úmido subterrâneo
    g.fillStyle(0x1d202b, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    g.lineStyle(1, 0x2c3244, 0.75);
    for (let x = 32; x < W - 16; x += 24) g.lineBetween(x, 16, x, H - 16);
    for (let y = 32; y < H - 16; y += 24) g.lineBetween(16, y, W - 16, y);

    // Corredor de drenagem central e cabos improvisados
    g.fillStyle(0x141720, 0.85);
    g.fillRect(164, 22, 40, H - 44);
    g.lineStyle(1.5, 0xf59e0b, 0.35);
    g.lineBetween(40, 96, 340, 96);

    // --- NOROESTE: CELA DA RESISTÊNCIA (BOLETO em 84, 64 + TRANCA MAGNÉTICA em 138, 64) ---
    g.fillStyle(0x141926, 1);
    g.fillRect(54, 44, 84, 44);
    g.lineStyle(2, 0x5ce1e6, 0.75);
    g.strokeRect(54, 44, 84, 44);
    g.lineStyle(1.5, 0x64748b, 0.85);
    for (let bx = 66; bx <= 126; bx += 12) g.lineBetween(bx, 44, bx, 88);
    const lockGlow = scene.add.circle(138, 64, 12, 0x38bdf8, 0.24).setDepth(2);
    scene.tweens.add({ targets: lockGlow, alpha: 0.45, scale: 1.2, duration: 680, yoyo: true, repeat: -1 });
    objs.push(lockGlow);

    // --- BARRACAS IMPROVISADAS DE CONTRABANDO (luz âmbar de gambiarra) ---
    this.drawMarketStall(g, 196, 78, 0x7c3a2d, 0x4b5563);
    this.drawMarketStall(g, 294, 108, 0x365947, 0x4b5563);
    const marketLight = scene.add.circle(210, 94, 34, 0xf59e0b, 0.14).setDepth(2);
    objs.push(marketLight);

    // --- SUDOESTE: ALCOVA DO GRIMÓRIO (frio e fumaça roxa em 74, 152) ---
    g.fillStyle(0x130b1f, 1);
    g.fillRoundedRect(34, 124, 88, 52, 6);
    g.lineStyle(1.5, 0x9333ea, 0.7);
    g.strokeRoundedRect(34, 124, 88, 52, 6);
    g.lineStyle(1, 0xc084fc, 0.55);
    g.strokeCircle(74, 152, 18);
    const grimAura = scene.add.circle(74, 152, 24, 0x9333ea, 0.28).setDepth(2);
    scene.tweens.add({
      targets: grimAura,
      scale: 1.32,
      alpha: 0.12,
      duration: 920,
      yoyo: true,
      repeat: -1,
    });
    objs.push(grimAura);

    // --- NORDESTE: ACESSO AO TELHADO (escada metálica + luz quente da cidade em chamas em 268, 54) ---
    g.fillStyle(0x374151, 1);
    g.fillRect(256, 38, 24, 30);
    g.lineStyle(2, 0x9ca3af, 0.9);
    g.lineBetween(260, 40, 260, 66);
    g.lineBetween(276, 40, 276, 66);
    for (let ry = 44; ry <= 62; ry += 6) g.lineBetween(260, ry, 276, ry);
    const roofShaft = scene.add.ellipse(268, 52, 34, 22, 0xff9248, 0.22).setDepth(2);
    objs.push(roofShaft);
  },

  drawUrbanDistrictOverlay(scene, addGfx, objs, mapId, W, H) {
    const g = addGfx(1);
    // Asfalto central + calçadas laterais desgastadas por cinzas
    g.fillStyle(0x464950, 0.52);
    g.fillRect(24, 64, W - 48, 72);
    g.fillStyle(0xc8c4b8, 0.42);
    for (let x = 40; x < W - 40; x += 28) {
      g.fillRect(x, 98, 14, 3);
    }
    // Manchas de fuligem e rachaduras urbanas
    g.fillStyle(0x262120, 0.35);
    g.fillEllipse(112, 84, 26, 12);
    g.fillEllipse(264, 118, 22, 10);

    // Detalhes temáticos por bairro
    if (mapId === 'ep2_hospital') {
      this.drawVehicle(g, 72, 60, 'samu');
      this.drawVehicle(g, 146, 116, 'jipe_tatico');
      this.drawSandbags(g, 244, 72, 24);
      // Luz clínica fria piscando perto da farmácia/capacitor
      const medGlow = scene.add.circle(184, 64, 22, 0x38bdf8, 0.16).setDepth(2);
      scene.tweens.add({ targets: medGlow, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
      objs.push(medGlow);
    } else if (mapId === 'ep2_avenida_sul') {
      this.drawVehicle(g, 74, 72, 'micro_onibus');
      this.drawVehicle(g, 248, 114, 'capotado');
      this.drawVehicle(g, 164, 116, 'fortificado');
      this.drawRoadBarrier(g, 168, 74);
      // Cabos de transmissão da torre de Medeiros
      g.lineStyle(1.5, 0xf43f5e, 0.45);
      g.lineBetween(184, 126, 84, 52);
      g.lineBetween(184, 126, 286, 52);
    } else if (mapId === 'ep2_bairro_norte') {
      this.drawPalmTree(g, 64, 58);
      this.drawPalmTree(g, 312, 58);
      this.drawVehicle(g, 256, 122, 'picape_militar');
      this.drawVehicle(g, 92, 124, 'popular');
      // A rachadura icônica no muro da Casa da Variante do Lima
      g.lineStyle(2, 0x1e1b24, 0.9);
      g.beginPath();
      g.moveTo(46, 60);
      g.lineTo(54, 68);
      g.lineTo(50, 76);
      g.lineTo(58, 82);
      g.strokePath();
    }
  },

  // =========================================================================
  // PRÓLOGO — PÁTIO DO SESC EM COLAPSO (USA O CENÁRIO PROCEDURAL SescPatioRenderer DO EP. 1)
  // =========================================================================
  drawSescPatioColapso(scene, addGfx, objs, W, H) {
    const texKey = scene.textures.exists('bg_sesc_patio')
      ? 'bg_sesc_patio'
      : SescPatioRenderer.ensureGroundTexture(scene, true);
    {
      const bg = scene.add
        .image(0, 0, texKey)
        .setOrigin(0, 0)
        .setDisplaySize(W, H)
        .setTint(0xb588d8)
        .setDepth(1);
      objs.push(bg);
    }
    const g = addGfx(2);
    // Vinheta roxa de colapso dimensional
    g.fillStyle(0x1b082e, 0.36);
    g.fillRect(0, 0, W, H);
    // Rachaduras luminosas no chão do pátio
    const cracks = [
      [[48, 168], [86, 144], [122, 156], [156, 134]],
      [[230, 164], [268, 140], [312, 150], [344, 122]],
      [[96, 88], [134, 72], [160, 84]],
      [[220, 84], [262, 68], [302, 86]],
    ];
    cracks.forEach((pts) => {
      g.lineStyle(4, 0x8b2cf5, 0.55);
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i += 1) g.lineTo(pts[i][0], pts[i][1]);
      g.strokePath();
      g.lineStyle(1.5, 0xe8a8ff, 0.95);
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i += 1) g.lineTo(pts[i][0], pts[i][1]);
      g.strokePath();
    });
    // Destroços do piso da cantina flutuando para o céu
    [[64, 54, 12, 8], [308, 62, 14, 9], [116, 40, 10, 6], [268, 42, 11, 7]].forEach(([dx, dy, dw, dh], i) => {
      const slab = scene.add.rectangle(dx, dy, dw, dh, 0x5c4a6b, 0.92).setDepth(4);
      slab.setStrokeStyle(1, 0xd49eff, 0.85);
      scene.tweens.add({
        targets: slab,
        y: dy - 16 - i * 3,
        angle: i % 2 === 0 ? 12 : -12,
        duration: 1400 + i * 240,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      objs.push(slab);
    });
  },

  // =========================================================================
  // CAPÍTULO 3 — SOBREPOSIÇÃO DE ZONA DE GUERRA NA PRAÇA CENTRAL
  // =========================================================================
  drawWarZoneOverlay(scene, addGfx, objs, W, H, s = 1) {
    const g = addGfx(3);
    g.fillStyle(0x4a0c16, 0.34);
    g.fillRect(0, 0, W, H);
    // Crateras fumegantes e energia vermelha das fendas
    [[86, 62], [296, 62], [86, 152], [296, 152]].forEach(([cx, cy]) => {
      g.fillStyle(0x2a0e12, 0.9);
      g.fillEllipse(cx * s, cy * s, 24 * s, 14 * s);
      g.lineStyle(1.5, 0xff4455, 0.75);
      g.strokeEllipse(cx * s, cy * s, 24 * s, 14 * s);
    });
    // Brilho dourado/azul no pedestal do Coreto
    const coretoGlow = scene.add.circle(184 * s, 104 * s, 24 * s, 0x5ce1e6, 0.18).setDepth(4);
    scene.tweens.add({ targets: coretoGlow, alpha: 0.36, scale: 1.15, duration: 900, yoyo: true, repeat: -1 });
    objs.push(coretoGlow);
  },

  // =========================================================================
  // POÇO DOS DESEJOS — CAVERNA SUBTERRÂNEA
  // =========================================================================
  drawPocoCaverna(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x162038, 1);
    g.fillRect(0, 0, W, H);
    // Piso rochoso
    g.fillStyle(0x283654, 1);
    g.fillRoundedRect(20, 24, W - 40, H - 44, 10);
    g.lineStyle(2, 0x45608a, 1);
    g.strokeRoundedRect(20, 24, W - 40, H - 44, 10);
    // Lago subterrâneo cristalino
    g.fillStyle(0x1e6091, 0.85);
    g.fillEllipse(192, 92, 130, 56);
    g.fillStyle(0x48bfe3, 0.35);
    g.fillEllipse(192, 92, 96, 36);
    // Ilha da inscrição antiga no centro
    g.fillStyle(0x3a4d6e, 1);
    g.fillEllipse(192, 96, 56, 30);
    g.lineStyle(1.5, 0x72efdd, 0.9);
    g.strokeEllipse(192, 96, 56, 30);
    // Feixe de luz vindo da abertura do poço
    const shaft = scene.add.ellipse(192, 46, 54, 26, 0xa8e6ff, 0.2).setDepth(3);
    objs.push(shaft);
  },

  // =========================================================================
  // CASA DA FAMÍLIA DO DZ (VARIANTE) — INTERIOR 16-BIT
  // =========================================================================
  drawCasaLimaInterior(_scene, addGfx, _objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x12101a, 1);
    g.fillRect(0, 0, W, H);
    // Assoalho de madeira quente
    g.fillStyle(0x5c4033, 1);
    g.fillRect(24, 22, W - 48, H - 44);
    g.lineStyle(1, 0x432c22, 0.7);
    for (let y = 26; y < H - 24; y += 10) {
      g.lineBetween(24, y, W - 24, y);
    }
    // Tapete azul-índigo no centro do quarto
    g.fillStyle(0x274060, 1);
    g.fillRect(112, 54, 160, 62);
    g.lineStyle(2, 0xd4a373, 0.9);
    g.strokeRect(114, 56, 156, 58);
    // Escrivaninha de desenho ao norte (com o Caderno cinzento e rasgado da Variante)
    g.fillStyle(0x704c34, 1);
    g.fillRect(156, 36, 72, 18);
    g.fillStyle(0xadb5bd, 1);
    g.fillRect(184, 39, 16, 10); // Caderno cinzento
    g.lineStyle(1, 0x343a40, 0.9);
    g.lineBetween(186, 40, 198, 48); // Rasgo na capa
    // Cama à esquerda e estante à direita
    g.fillStyle(0x3a527c, 1);
    g.fillRect(42, 36, 38, 46);
    g.fillStyle(0xd5d8dc, 1);
    g.fillRect(45, 39, 32, 12);
    g.fillStyle(0x5c3c22, 1);
    g.fillRect(306, 36, 38, 22);
    // Eco sombrio da fenda no canto do quarto
    g.fillStyle(0x240046, 0.32);
    g.fillEllipse(318, 94, 42, 24);
    // Feixes de luz poeirenta da janela
    g.fillStyle(0xc4d4ec, 0.14);
    g.fillRect(120, 22, 26, 74);
    g.fillRect(240, 22, 26, 74);
  },

  // =========================================================================
  // CAPELA EM RUÍNAS — ALVES VS. DEMÔNIO DA DÚVIDA (CENA 04)
  // =========================================================================
  drawIgrejaAbrigo(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x141016, 1);
    g.fillRect(0, 0, W, H);
    // Piso de pedra rachada da capela em ruínas
    g.fillStyle(0x7c756c, 1);
    g.fillRect(24, 22, W - 48, H - 44);
    // Rachaduras estruturais no chão
    g.lineStyle(1.5, 0x2a2320, 0.8);
    g.lineBetween(40, 42, 92, 68);
    g.lineBetween(92, 68, 128, 110);
    g.lineBetween(272, 36, 328, 78);
    g.lineBetween(250, 118, 314, 134);
    // Tapete vermelho desgastado até o altar
    g.fillStyle(0x882428, 1);
    g.fillRect(172, 34, 40, H - 60);
    g.lineStyle(1, 0xd8b47c, 0.75);
    g.strokeRect(174, 36, 36, H - 64);
    // Bancos de madeira (alguns tombados/quebrados pelo desabamento)
    g.fillStyle(0x5e3b18, 1);
    g.fillRect(54, 66, 68, 13);
    g.fillRect(266, 98, 68, 13);
    // Bancos quebrados/inclinados
    g.fillRect(52, 100, 36, 11);
    g.fillRect(96, 106, 26, 10);
    g.fillRect(268, 62, 42, 11);
    // Escombros de tijolos e cacos de vitral colorido perto das paredes
    g.fillStyle(0x4b443e, 1);
    [[38, 34, 14, 10], [326, 34, 16, 12], [44, 126, 16, 9], [318, 122, 14, 10]].forEach(([rx, ry, rw, rh]) => {
      g.fillRect(rx, ry, rw, rh);
    });
    [[34, 78, 0x38bdf8], [38, 86, 0xfbbf24], [340, 74, 0xf43f5e], [336, 84, 0xa855f7]].forEach(([vx, vy, vc]) => {
      g.fillStyle(vc, 0.7);
      g.fillRect(vx, vy, 4, 4);
    });
    // Altar dourado com luz quente de velas resistindo à sombra
    g.fillStyle(0xe8d6aa, 1);
    g.fillRect(156, 30, 72, 16);
    const altarLight = scene.add.circle(192, 46, 48, 0xffd166, 0.22).setDepth(2);
    scene.tweens.add({ targets: altarLight, alpha: 0.34, scale: 1.08, duration: 1200, yoyo: true, repeat: -1 });
    objs.push(altarLight);
    // Feixes diagonais de luz poeirenta entrando pelo teto partido
    const shaft = addGfx(3);
    shaft.fillStyle(0xf5e2b8, 0.11);
    shaft.fillTriangle(122, 22, 158, 22, 112, 116);
    shaft.fillTriangle(226, 22, 264, 22, 286, 122);
  },

  // =========================================================================
  // TEMPLO-PIRÂMIDE — ÁTRIO (ANTIGA PREFEITURA ENGOLIDA PELA FORJA)
  // =========================================================================
  drawPrefeituraSaguao(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Base: mármore antigo da prefeitura parcialmente substituído por ferro escuro da Forja
    for (let x = 16; x < W - 16; x += 16) {
      for (let y = 16; y < H - 16; y += 16) {
        const isMetalEdge = x < 96 || x > W - 112 || y < 48;
        const alt = ((x + y) / 16) % 2 === 0;
        if (isMetalEdge) {
          g.fillStyle(alt ? 0x262234 : 0x1e1a29, 1);
        } else {
          g.fillStyle(alt ? 0x7e7a88 : 0x696574, 1);
        }
        g.fillRect(x, y, 16, 16);
      }
    }
    // Tapete imperial escuro em cruz com moldura metálica
    g.fillStyle(0x631728, 0.92);
    g.fillRect(152, 16, 64, H - 32);
    g.fillRect(16, 66, W - 32, 28);
    g.lineStyle(1.5, 0xd4a346, 0.8);
    g.strokeRect(154, 18, 60, H - 36);
    // Condutos duplos (laranja-forja + roxo-Arquiteto) ligando Gerador Oeste, Gerador Leste e Antecâmara
    g.lineStyle(3, 0xf97316, 0.72);
    g.lineBetween(184, 16, 184, 76);
    g.lineBetween(184, 76, W - 20, 76);
    g.lineBetween(184, 76, 20, 76);
    g.lineStyle(1.5, 0xc084fc, 0.9);
    g.lineBetween(184, 16, 184, 82);
    g.lineBetween(184, 82, W - 20, 82);
    g.lineBetween(184, 82, 20, 82);
    // Braseiros laterais na entrada norte
    [[132, 34], [236, 34]].forEach(([bx, by]) => {
      const brazier = scene.add.circle(bx, by, 14, 0xff6b24, 0.25).setDepth(2);
      scene.tweens.add({ targets: brazier, alpha: 0.42, scale: 1.2, duration: 560, yoyo: true, repeat: -1 });
      objs.push(brazier);
    });
  },

  // =========================================================================
  // TEMPLO-PIRÂMIDE — ALA LESTE (GERADOR DA FORJA LESTE)
  // =========================================================================
  drawPrefeituraPorao(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Piso industrial de ferro escuro
    g.fillStyle(0x1b1926, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    g.lineStyle(1, 0x332d46, 0.8);
    for (let x = 16; x < W - 16; x += 24) g.lineBetween(x, 16, x, H - 16);
    for (let y = 16; y < H - 16; y += 24) g.lineBetween(16, y, W - 16, y);

    // Canaletas de escória/plasma incandescente nas bordas norte e sul
    g.fillStyle(0x7f1d1d, 0.85);
    g.fillRect(48, 22, W - 96, 12);
    g.fillRect(48, H - 34, W - 96, 12);
    g.fillStyle(0xf97316, 0.72);
    g.fillRect(54, 25, W - 108, 6);
    g.fillRect(54, H - 31, W - 108, 6);

    // Cabos grossos convergindo para o Gerador da Forja Leste em (296, 74)
    g.lineStyle(3, 0xf97316, 0.85);
    g.lineBetween(24, 70, 296, 70);
    g.lineStyle(2, 0xd946ef, 0.85);
    g.lineBetween(24, 78, 296, 78);

    // Plataforma do Gerador Leste
    g.fillStyle(0x2c243b, 1);
    g.fillCircle(296, 74, 26);
    g.lineStyle(2, 0xf97316, 0.9);
    g.strokeCircle(296, 74, 26);
    const coreGlow = scene.add.circle(296, 74, 22, 0xff6b24, 0.30).setDepth(2);
    scene.tweens.add({ targets: coreGlow, alpha: 0.14, scale: 1.32, duration: 540, yoyo: true, repeat: -1 });
    objs.push(coreGlow);
  },

  // =========================================================================
  // TEMPLO-PIRÂMIDE — ALA OESTE (GERADOR DA FORJA OESTE)
  // =========================================================================
  drawPrefeituraGaleria(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Piso piramidal escuro de aço e pedra
    g.fillStyle(0x1f192b, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    g.lineStyle(1, 0x3a2f4d, 0.75);
    for (let x = 16; x < W - 16; x += 24) g.lineBetween(x, 16, x, H - 16);
    for (let y = 16; y < H - 16; y += 24) g.lineBetween(16, y, W - 16, y);

    // Resquícios de antigos quadros/molduras douradas quebrados no canto (memória da prefeitura)
    g.fillStyle(0x6b5228, 0.7);
    g.fillRect(210, 22, 26, 12);
    g.fillRect(270, 24, 22, 10);

    // Canaletas de energia roxa/laranja convergindo para o Gerador Oeste em (76, 74)
    g.lineStyle(3, 0xa855f7, 0.85);
    g.lineBetween(76, 70, W - 24, 70);
    g.lineStyle(2, 0xf97316, 0.85);
    g.lineBetween(76, 78, W - 24, 78);

    // Plataforma do Gerador Oeste
    g.fillStyle(0x2a1f3d, 1);
    g.fillCircle(76, 74, 26);
    g.lineStyle(2, 0xc084fc, 0.92);
    g.strokeCircle(76, 74, 26);
    const coreGlow = scene.add.circle(76, 74, 22, 0xc084fc, 0.30).setDepth(2);
    scene.tweens.add({ targets: coreGlow, alpha: 0.14, scale: 1.32, duration: 580, yoyo: true, repeat: -1 });
    objs.push(coreGlow);
  },

  // =========================================================================
  // TEMPLO-PIRÂMIDE — SALÃO DO TRONO DE MEDEIROS & FENDA DO SESC
  // =========================================================================
  drawPrefeituraSala(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Arena colossal de obsidiana e ferro da Forja
    g.fillStyle(0x1a1322, 1);
    g.fillRect(16, 16, W - 32, H - 32);

    // Grades de fornalha laterais com magma/plasma pulsando por baixo
    g.fillStyle(0x7f1d1d, 0.9);
    g.fillRect(26, 28, 30, H - 56);
    g.fillRect(W - 56, 28, 30, H - 56);
    g.fillStyle(0xf97316, 0.72);
    g.fillRect(32, 32, 18, H - 64);
    g.fillRect(W - 50, 32, 18, H - 64);
    g.lineStyle(2, 0x261d2e, 0.9);
    for (let gy = 36; gy < H - 32; gy += 12) {
      g.lineBetween(26, gy, 56, gy);
      g.lineBetween(W - 56, gy, W - 26, gy);
    }

    // Tapete imperial escuro com geometria da Forja no centro
    g.fillStyle(0x4a162d, 0.92);
    g.fillRect(96, 44, 192, 92);
    g.lineStyle(2, 0xe9a94a, 0.85);
    g.strokeRect(98, 46, 188, 88);
    g.lineStyle(1, 0xc084fc, 0.45);
    g.strokeCircle(192, 90, 34);

    // Trono industrial de Medeiros ao norte
    g.fillStyle(0x2d2438, 1);
    g.fillRect(148, 22, 88, 22);
    g.lineStyle(2, 0xf97316, 0.85);
    g.strokeRect(148, 22, 88, 22);
    g.fillStyle(0x4a3b5c, 1);
    g.fillRect(178, 18, 28, 20);

    // A Fenda do Sesc (vazio violeta pulsando logo atrás do trono)
    const rift = scene.add.ellipse(192, 22, 48, 12, 0x9333ea, 0.55).setDepth(2);
    rift.setStrokeStyle(1.5, 0xe8a8ff, 0.85);
    scene.tweens.add({ targets: rift, scaleX: 1.18, alpha: 0.85, duration: 760, yoyo: true, repeat: -1 });
    objs.push(rift);

    // Braseiros de plasma ladeando o trono
    [[118, 34], [266, 34]].forEach(([bx, by]) => {
      const glow = scene.add.circle(bx, by, 18, 0xff6b24, 0.30).setDepth(2);
      scene.tweens.add({ targets: glow, scale: 1.32, alpha: 0.14, duration: 480, yoyo: true, repeat: -1 });
      objs.push(glow);
    });
  },

  // =========================================================================
  // DELEGACIA DE ACRELÂNDIA — RECEPÇÃO & ARSENAL TÁTICO
  // =========================================================================
  drawDelegacia(_scene, addGfx, _objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x2b3648, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    // Piso cerâmico azul-acinzentado
    for (let x = 20; x < W - 20; x += 16) {
      for (let y = 20; y < H - 20; y += 16) {
        const alt = ((x + y) / 16) % 2 === 0;
        g.fillStyle(alt ? 0x3b4a62 : 0x313e52, 1);
        g.fillRect(x, y, 15, 15);
      }
    }
    // Balcão de atendimento e armários de coletes no norte
    g.fillStyle(0x5c422c, 1);
    g.fillRect(132, 34, 120, 16);
    g.fillStyle(0x1f2937, 1);
    g.fillRect(34, 24, 68, 22);
    g.fillRect(W - 102, 24, 68, 22);
    // Grades de cela nas laterais
    g.lineStyle(2, 0x94a3b8, 0.85);
    for (let gx = 42; gx <= 94; gx += 10) g.lineBetween(gx, 24, gx, 46);
    for (let gx = W - 94; gx <= W - 42; gx += 10) g.lineBetween(gx, 24, gx, 46);
  },

  // =========================================================================
  // RODOVIÁRIA / ESTAÇÃO DE ÔNIBUS — PLATAFORMA DE REFUGIADOS
  // =========================================================================
  drawEstacaoOnibus(_scene, addGfx, _objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x464a52, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    // Plataforma central elevada de embarque
    g.fillStyle(0x9a9488, 1);
    g.fillRect(16, 46, W - 32, 56);
    // Faixas amarelas de segurança
    g.fillStyle(0xf5c842, 0.9);
    g.fillRect(16, 46, W - 32, 4);
    g.fillRect(16, 98, W - 32, 4);
    // Micro-ônibus da resistência estacionado
    this.drawVehicle(g, 256, 26, 'micro_onibus');
    this.drawVehicle(g, 112, 124, 'abandonado');
    // Bancos de espera
    this.drawBench(g, 92, 68);
    this.drawBench(g, 184, 68);
  },

  // =========================================================================
  // SUBESTAÇÃO ELÉTRICA — TRANSFORMADORES DE ALTA TENSÃO
  // =========================================================================
  drawSubestacao(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x28303b, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    // Grade metálica industrial
    g.lineStyle(1, 0x475569, 0.7);
    for (let x = 24; x < W - 16; x += 20) g.lineBetween(x, 16, x, H - 16);
    for (let y = 24; y < H - 16; y += 20) g.lineBetween(16, y, W - 16, y);
    // Cabos de alta tensão brilhando em ciano
    g.lineStyle(2, 0x38bdf8, 0.75);
    g.lineBetween(78, 44, 298, 74);
    g.lineBetween(78, 112, 298, 74);
    g.lineBetween(214, 44, 298, 74);
    g.lineBetween(214, 112, 298, 74);
    // Transformadores pulsantes
    [[78, 44], [78, 112], [214, 44], [214, 112]].forEach(([tx, ty]) => {
      const spark = scene.add.circle(tx, ty, 8, 0x38bdf8, 0.28).setDepth(2);
      scene.tweens.add({ targets: spark, scale: 1.4, alpha: 0.08, duration: 500, yoyo: true, repeat: -1 });
      objs.push(spark);
    });
  },

  // =========================================================================
  // ESCOLA ABANDONADA DE ACRELÂNDIA — ECOS DO SESC
  // =========================================================================
  drawEscolaVelha(_scene, addGfx, _objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0xc8bfa8, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    for (let x = 16; x < W - 16; x += 16) {
      for (let y = 16; y < H - 16; y += 16) {
        const alt = ((x + y) / 16) % 2 === 0;
        g.fillStyle(alt ? 0xd2cab6 : 0xbcb39d, 1);
        g.fillRect(x, y, 16, 16);
      }
    }
    // Lousa verde escolar na parede oeste/norte
    g.fillStyle(0x1f5c3a, 1);
    g.fillRect(58, 20, 84, 16);
    g.lineStyle(2, 0x7c4a26, 1);
    g.strokeRect(58, 20, 84, 16);
    // Carteiras escolares alinhadas (algumas tortas pelo abandono)
    g.fillStyle(0x825834, 1);
    [[96, 86], [158, 84], [214, 88], [94, 116], [156, 112], [220, 115]].forEach(([dx, dy]) => {
      g.fillRect(dx, dy, 24, 12);
    });
    // Feixes de poeira nostálgica e aura suave de memória no centro
    g.fillStyle(0xe8dcf8, 0.10);
    g.fillRect(112, 20, 28, 96);
    g.fillRect(228, 20, 24, 88);
    g.fillStyle(0xa855f7, 0.14);
    g.fillCircle(176, 84, 48);
  },

  // =========================================================================
  // TÚNEIS DE CONTRABANDO / ESGOTO DO MERCADO NEGRO
  // =========================================================================
  drawEsgotoMercado(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x232c33, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    // Canais de água escura verde-azulada
    g.fillStyle(0x164e63, 0.92);
    g.fillRect(62, 46, 68, 34);
    g.fillRect(190, 46, 68, 34);
    g.lineStyle(1.5, 0x38bdf8, 0.45);
    g.strokeRect(62, 46, 68, 34);
    g.strokeRect(190, 46, 68, 34);
    // Acampamento do Armeiro ao sul com lanterna quente
    g.fillStyle(0x5c3c24, 1);
    g.fillRect(148, 102, 72, 22);
    const lantern = scene.add.circle(184, 112, 28, 0xfbbf24, 0.18).setDepth(2);
    scene.tweens.add({ targets: lantern, alpha: 0.30, duration: 640, yoyo: true, repeat: -1 });
    objs.push(lantern);
  },

  // =========================================================================
  // ANTECÂMARA DA FORJA — CORREDOR VULCÂNICO ANTES DO TRONO DE MEDEIROS
  // =========================================================================
  drawTorreForja(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x1c1221, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    // Trilhos de magma/plasma lateral
    g.fillStyle(0x991b1b, 0.85);
    g.fillRect(28, 22, 24, H - 44);
    g.fillRect(W - 52, 22, 24, H - 44);
    g.fillStyle(0xf97316, 0.72);
    g.fillRect(34, 24, 12, H - 48);
    g.fillRect(W - 46, 24, 12, H - 48);
    // Passarela central blindada até o Trono
    g.fillStyle(0x3b2c44, 1);
    g.fillRect(140, 16, 104, H - 32);
    g.lineStyle(2, 0xc084fc, 0.85);
    g.strokeRect(140, 16, 104, H - 32);
    // Fornalhas pulsantes
    [[40, 52], [40, 110], [W - 40, 52], [W - 40, 110]].forEach(([fx, fy]) => {
      const glow = scene.add.circle(fx, fy, 16, 0xff6b24, 0.30).setDepth(2);
      scene.tweens.add({ targets: glow, scale: 1.35, alpha: 0.12, duration: 520, yoyo: true, repeat: -1 });
      objs.push(glow);
    });
  },

  // =========================================================================
  // CAMADA DINÂMICA SOBRE CENÁRIOS ILUSTRADOS (ILUMINAÇÃO, BRILHOS E GUERRA)
  // =========================================================================
  drawCustomBgDynamicOverlays(scene, addGfx, objs, mapId, W, H, s = 1) {
    const addPulseGlow = (x, y, radius, color, baseAlpha = 0.22, targetAlpha = 0.08, scale = 1.18, duration = 900, depth = 5, rawCoords = false) => {
      const px = rawCoords ? x : Math.round(x * s);
      const py = rawCoords ? y : Math.round(y * s);
      const r = Math.round(radius * s);
      const c = scene.add.circle(px, py, r, color, baseAlpha).setDepth(depth);
      scene.tweens.add({ targets: c, alpha: targetAlpha, scale, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      objs.push(c);
      return c;
    };

    if (mapId === 'ep2_sesc_patio') {
      // Pulso dimensional roxo sobre as fendas do pátio em colapso
      addPulseGlow(W * 0.5, H * 0.72, 48, 0xb566ff, 0.22, 0.08, 1.16, 820, 5, true);
      addPulseGlow(W * 0.24, H * 0.12, 34, 0xc084fc, 0.16, 0.05, 1.2, 640, 5, true);
      addPulseGlow(W * 0.72, H * 0.12, 34, 0xc084fc, 0.16, 0.05, 1.2, 720, 5, true);
    } else if (mapId === 'ep2_praca_central') {
      // Cintilação sutil do telão holográfico de Medeiros, fogueiras e poço
      addPulseGlow(92, 44, 24, 0x38bdf8, 0.18, 0.06, 1.12, 360);
      addPulseGlow(140, 44, 12, 0xff7b24, 0.20, 0.08, 1.22, 340);
      addPulseGlow(110, 114, 10, 0xff7b24, 0.18, 0.07, 1.20, 390);
      addPulseGlow(108, 148, 11, 0x48bfe3, 0.20, 0.06, 1.18, 1100);
    } else if (mapId === 'ep2_praca_guerra') {
      // Sobreposição de Zona de Guerra (véu carmesim + crateras de fenda + núcleo)
      this.drawWarZoneOverlay(scene, addGfx, objs, W, H, s);
    } else if (mapId === 'ep2_mercado') {
      // Pulso elétrico ciano na jaula holográfica, console de hack e aura roxa da Alcova do Grimório
      addPulseGlow(224, 106, 36, 0x38bdf8, 0.18, 0.06, 1.08, 720);
      addPulseGlow(268, 138, 12, 0x5ce1e6, 0.26, 0.08, 1.22, 560);
      addPulseGlow(68, 164, 22, 0x9333ea, 0.26, 0.10, 1.24, 920);
    } else if (mapId === 'ep2_igreja_abrigo') {
      // Luz quente de velas no altar da Capela em Ruínas
      addPulseGlow(192, 82, 34, 0xffd166, 0.20, 0.09, 1.10, 1250);
    } else if (mapId === 'ep2_poco_caverna') {
      // Brilho místico ciano na pedra rúnica antiga e facho de luz do poço
      addPulseGlow(192, 106, 28, 0x72efdd, 0.24, 0.09, 1.16, 1050);
      addPulseGlow(192, 38, 36, 0xa8e6ff, 0.14, 0.06, 1.08, 1500);
    } else if (mapId === 'ep2_prefeitura_saguao') {
      // Braseiros e dutos de plasma da Forja pulsando no Átrio
      addPulseGlow(162, 68, 16, 0xff7b24, 0.22, 0.10, 1.18, 460);
      addPulseGlow(222, 68, 16, 0xff7b24, 0.22, 0.10, 1.18, 520);
      addPulseGlow(124, 130, 18, 0xc084fc, 0.14, 0.05, 1.15, 760);
      addPulseGlow(260, 130, 18, 0xc084fc, 0.14, 0.05, 1.15, 760);
    } else if (mapId === 'ep2_prefeitura_galeria') {
      // Núcleo violeta do Gerador da Forja Oeste
      addPulseGlow(126, 112, 32, 0xc084fc, 0.24, 0.09, 1.16, 580);
    } else if (mapId === 'ep2_prefeitura_porao') {
      // Núcleo incandescente laranja-carmesim do Gerador da Forja Leste
      addPulseGlow(258, 112, 32, 0xff6b24, 0.24, 0.09, 1.16, 540);
    } else if (mapId === 'ep2_torre_forja') {
      // Portão rúnico do chefe e calor das fornalhas laterais
      addPulseGlow(192, 42, 26, 0xc084fc, 0.22, 0.08, 1.14, 720);
      addPulseGlow(56, 132, 24, 0xff6b24, 0.18, 0.07, 1.20, 560);
      addPulseGlow(328, 132, 24, 0xff6b24, 0.18, 0.07, 1.20, 600);
    } else if (mapId === 'ep2_prefeitura_sala') {
      // Fenda dimensional do Sesc pulsando atrás do Trono vazio + 4 braseiros espectrais
      addPulseGlow(192, 46, 38, 0xa855f7, 0.26, 0.10, 1.16, 740);
      [[120, 100], [264, 100], [90, 152], [294, 152]].forEach(([bx, by], i) => {
        addPulseGlow(bx, by, 14, 0x818cf8, 0.20, 0.08, 1.18, 440 + i * 70);
      });
    } else if (mapId === 'ep2_hospital') {
      // Cruz luminosa da farmácia e giroflex da ambulância SAMU
      addPulseGlow(24, 46, 16, 0x38bdf8, 0.20, 0.08, 1.12, 820);
      addPulseGlow(222, 74, 12, 0xff3b30, 0.22, 0.04, 1.25, 380);
    } else if (mapId === 'ep2_subestacao') {
      // Faíscas de alta tensão nos 4 transformadores
      [[94, 86], [76, 148], [290, 86], [308, 148]].forEach(([tx, ty], i) => {
        addPulseGlow(tx, ty, 16, 0x38bdf8, 0.20, 0.06, 1.24, 440 + i * 65);
      });
    } else if (mapId === 'ep2_escola_velha') {
      // Respiração suave do vórtice de memórias roxo no centro da sala
      addPulseGlow(222, 104, 34, 0xc084fc, 0.18, 0.06, 1.12, 1100);
    } else if (mapId === 'ep2_esgoto_mercado') {
      // Lamparina quente sobre a bancada do Armeiro da Resistência
      addPulseGlow(210, 118, 24, 0xfbbf24, 0.22, 0.10, 1.14, 620);
    }

    // =========================================================================
    // CAMADAS VIVAS DE IMERSÃO (Partículas, feixes volumétricos, faíscas e reatividade)
    // =========================================================================
    ensureSharedAuxTextures(scene);
    const addEmitter = (x, y, key, cfg, depth = 4400) => {
      const em = scene.add.particles(x, y, key, cfg).setDepth(depth);
      objs.push(em);
      return em;
    };

    if (mapId === 'ep2_praca_central' || mapId === 'ep2_praca_guerra') {
      // Brasas e fumaça subindo dos carros/fogueiras em chamas
      [[140, 44], [110, 114]].forEach(([fx, fy]) => {
        addEmitter(Math.round(fx * s), Math.round(fy * s), AUX_KEYS.MOTE, {
          lifespan: { min: 1100, max: 2200 },
          speedX: { min: -8, max: 8 },
          speedY: { min: -26, max: -10 },
          scale: { start: 1.0, end: 2.2 },
          alpha: { start: 0.75, end: 0 },
          frequency: 260,
          blendMode: 'ADD',
          tint: [0xff7b24, 0xfbbf24, 0xef4444],
        });
      });
    } else if (mapId === 'ep2_igreja_abrigo' || mapId === 'ep2_poco_caverna') {
      // Feixes volumétricos diagonais de luz entrando pelo teto/boca do poço
      const shafts = scene.add.graphics().setDepth(4380);
      shafts.setBlendMode(Phaser.BlendModes.ADD);
      const col = mapId === 'ep2_poco_caverna' ? 0x72efdd : 0xffe8a3;
      [[W * 0.36, 0], [W * 0.56, 0]].forEach(([sx]) => {
        shafts.fillStyle(col, 0.08);
        shafts.fillPoints([
          { x: sx, y: 0 }, { x: sx + 38, y: 0 }, { x: sx + 96, y: H * 0.72 }, { x: sx + 42, y: H * 0.72 },
        ], true);
      });
      objs.push(shafts);
      addEmitter(0, 0, AUX_KEYS.MOTE, {
        x: { min: W * 0.25, max: W * 0.78 },
        y: { min: 10, max: H * 0.75 },
        lifespan: 4200,
        speedX: { min: -3, max: 3 },
        speedY: { min: -7, max: -2 },
        scale: { start: 0.7, end: 1.4 },
        alpha: { values: [0, 0.75, 0] },
        frequency: 360,
        blendMode: 'ADD',
        tint: col,
      });
    } else if (mapId === 'ep2_subestacao' || mapId === 'ep2_mercado') {
      const spots = mapId === 'ep2_subestacao'
        ? [[94, 86], [290, 86], [76, 148], [308, 148]]
        : [[224, 106], [268, 138]];
      spots.forEach(([tx, ty]) => {
        addEmitter(Math.round(tx * s), Math.round(ty * s), AUX_KEYS.SPARK, {
          lifespan: { min: 200, max: 420 },
          speed: { min: 20, max: 58 },
          angle: { min: 0, max: 360 },
          scale: { start: 1.15, end: 0 },
          alpha: { start: 1, end: 0 },
          frequency: 1100,
          quantity: 4,
          blendMode: 'ADD',
          tint: 0x38bdf8,
        });
      });
    } else if (mapId === 'ep2_prefeitura_sala' || mapId === 'ep2_torre_forja' || mapId === 'ep2_prefeitura_saguao') {
      // Brasas da forja subindo + energia violeta no Salão do Trono
      addEmitter(0, 0, AUX_KEYS.MOTE, {
        x: { min: 24, max: W - 24 },
        y: { min: H * 0.35, max: H - 10 },
        lifespan: 3400,
        speedX: { min: -6, max: 6 },
        speedY: { min: -28, max: -12 },
        scale: { start: 0.9, end: 1.6 },
        alpha: { values: [0, 0.85, 0] },
        frequency: 220,
        blendMode: 'ADD',
        tint: mapId === 'ep2_prefeitura_sala' ? [0xc084fc, 0xff6b24, 0x818cf8] : [0xff6b24, 0xfbbf24],
      });
    } else if (mapId === 'ep2_prefeitura_porao' || mapId === 'ep2_prefeitura_galeria') {
      // Reatividade ao roteiro: se o gerador já foi destruído, solta faíscas de curto-circuito!
      const isEast = mapId === 'ep2_prefeitura_porao';
      const destroyed = isEast ? Boolean(scene.ep2?.genEastDestroyed) : Boolean(scene.ep2?.genWestDestroyed);
      if (destroyed) {
        const gx = Math.round((isEast ? 258 : 126) * s);
        const gy = Math.round(112 * s);
        stampLiveBattleDamage(scene, { add: (o) => objs.push(o) }, gx, gy + 12, 'crater');
        addEmitter(gx, gy, AUX_KEYS.SPARK, {
          lifespan: { min: 240, max: 460 },
          speed: { min: 22, max: 66 },
          angle: { min: 190, max: 350 },
          gravityY: 90,
          scale: { start: 1.2, end: 0 },
          frequency: 650,
          quantity: 5,
          blendMode: 'ADD',
          tint: [0xff6b24, 0x38bdf8, 0xffffff],
        });
      }
    }
  },

  // =========================================================================
  // DIREÇÃO DE IMAGEM UNIFICADA — GRADEAMENTO, VINHETA E ESTÁTICA POR SETOR
  // =========================================================================
  drawAtmosphereGrading(_scene, addGfx, _objs, mapId, W, H, options = {}) {
    const { hasCustomBg = false } = options;
    const g = addGfx(4200);
    const isForge = [
      'ep2_prefeitura_saguao',
      'ep2_prefeitura_porao',
      'ep2_prefeitura_galeria',
      'ep2_torre_forja',
      'ep2_prefeitura_sala',
    ].includes(mapId);
    const isUnderground = [
      'ep2_mercado',
      'ep2_esgoto_mercado',
      'ep2_poco_caverna',
    ].includes(mapId);
    const isUrban = [
      'ep2_praca_central',
      'ep2_bairro_norte',
      'ep2_avenida_sul',
      'ep2_estacao_onibus',
    ].includes(mapId);

    // Véu tonal sutil (mais leve nos cenários ilustrados para preservar a paleta original)
    const tintScale = hasCustomBg ? 0.35 : 1.0;
    if (isUrban) {
      // Calor seco + cinza quente de Acrelândia
      g.fillStyle(0x4a3828, 0.11 * tintScale);
      g.fillRect(0, 0, W, H);
    } else if (isForge) {
      // Calor de fornalha + opressão industrial do Templo-Pirâmide
      g.fillStyle(0x2c0e1c, 0.14 * tintScale);
      g.fillRect(0, 0, W, H);
    } else if (isUnderground) {
      // Sombra fria de subsolo
      g.fillStyle(0x0b101d, 0.16 * tintScale);
      g.fillRect(0, 0, W, H);
    }

    // Vinheta de borda sutil (moldura cinematográfica 16-bit)
    g.fillStyle(0x09080e, hasCustomBg ? 0.08 : 0.16);
    g.fillRect(0, 0, W, 10);
    g.fillRect(0, H - 10, W, 10);
    g.fillRect(0, 10, 8, H - 20);
    g.fillRect(W - 8, 10, 8, H - 20);

    // Linhas sutis de estática nas áreas sob domínio direto do sinal de Medeiros
    if (mapId === 'ep2_praca_central' || mapId === 'ep2_avenida_sul' || mapId === 'ep2_praca_guerra') {
      g.fillStyle(0xc8e4ff, hasCustomBg ? 0.025 : 0.04);
      for (let sy = 16; sy < H - 16; sy += 20) {
        g.fillRect(10, sy, W - 20, 1);
      }
    }
  },
};
