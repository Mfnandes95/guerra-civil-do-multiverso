/**
 * AcrelandiaRenderer: Renderizador Pixel-Art 16-bit dedicado para a cidade de
 * Acrelândia (Episódio 2), inspirado na arquitetura de praça brasileira
 * pós-incursão: Prefeitura com bandeira do Brasil, Fonte Central com estátua,
 * Mercado com barracas, Hospital com ambulância, Estação, Igreja Velha,
 * Avenida Comercial, palmeiras, carros abandonados, sacos de areia e crateras.
 */

export const AcrelandiaRenderer = {
  /**
   * Renderiza a camada visual detalhada para os mapas urbanos de Acrelândia.
   * Retorna um array de objetos Phaser para serem adicionados ao mapGroup.
   */
  decorateMap(scene, mapId, worldW, worldH) {
    const objs = [];
    const addGfx = (depth = 1) => {
      const g = scene.add.graphics().setDepth(depth);
      objs.push(g);
      return g;
    };

    if (mapId === 'ep2_praca_central') {
      this.drawPracaCentral(scene, addGfx, objs, worldW, worldH);
    } else if (
      mapId === 'ep2_bairro_norte' ||
      mapId === 'ep2_mercado' ||
      mapId === 'ep2_hospital' ||
      mapId === 'ep2_avenida_sul'
    ) {
      this.drawUrbanDistrictOverlay(scene, addGfx, objs, mapId, worldW, worldH);
    }

    return objs;
  },

  drawPracaCentral(scene, addGfx, objs, W, H) {
    // 1. CHÃO BASE: Grama, calçadas, asfalto e praça de pedra (depth 1)
    const g = addGfx(1);

    // Base terrosa/calçada
    g.fillStyle(0xb5a48e, 1);
    g.fillRect(0, 0, W, H);

    // Gramados nos 4 cantos (estilo praça)
    g.fillStyle(0x4e7b3f, 1);
    g.fillRect(14, 14, 108, 46);   // Noroeste
    g.fillRect(246, 14, 72, 46);   // Nordeste
    g.fillRect(14, 144, 102, 48);  // Sudoeste
    g.fillRect(248, 144, 120, 50); // Sudeste (Igreja Velha)
    // Detalhes de grama mais clara
    g.fillStyle(0x63944b, 1);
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
    this.drawAmbulance(b, 304, 52);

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

    // Carros abandonados
    this.drawAbandonedCar(b, 224, 62, 0x8c7a6b);
    this.drawAbandonedCar(b, 100, 138, 0x6b7c8c);
    this.drawAbandonedCar(b, 226, 138, 0x8c5c42);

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

    // Pequenas fogueiras animadas (fumaça/chama)
    [
      [142, 42], [108, 124], [126, 144],
    ].forEach(([fx, fy]) => {
      const fire = scene.add.circle(fx, fy, 4, 0xff8c24, 0.85).setDepth(500);
      scene.tweens.add({
        targets: fire,
        scale: 1.45,
        alpha: 0.45,
        yoyo: true,
        repeat: -1,
        duration: 320 + ((fx * 7) % 180),
      });
      objs.push(fire);
    });
  },

  drawPrefeitura(g, x, y) {
    // Corpo principal neoclássico
    g.fillStyle(0xd9ceb8, 1);
    g.fillRect(x, y + 10, 76, 32);
    // Telhado triangular + danos escuros
    g.fillStyle(0x7c4632, 1);
    g.fillRect(x - 4, y + 2, 84, 10);
    g.fillStyle(0x2b2320, 1);
    g.fillRect(x + 52, y + 3, 14, 7);
    // Frontão central
    g.fillStyle(0xe5dbc6, 1);
    g.fillTriangle(x + 14, y + 12, x + 38, y, x + 62, y + 12);
    // Colunas
    g.fillStyle(0xf0e8d8, 1);
    for (let i = 0; i < 4; i += 1) {
      g.fillRect(x + 12 + i * 16, y + 14, 5, 22);
    }
    // Porta central escura
    g.fillStyle(0x2a2422, 1);
    g.fillRect(x + 32, y + 24, 12, 16);
    // Escadaria
    g.fillStyle(0xb5aa96, 1);
    g.fillRect(x + 24, y + 40, 28, 6);
    // Bandeira do Brasil ao lado
    g.fillStyle(0x6e7378, 1);
    g.fillRect(x + 82, y + 8, 2, 32);
    g.fillStyle(0x279b48, 1);
    g.fillRect(x + 84, y + 9, 14, 9);
    g.fillStyle(0xf7d117, 1);
    g.fillTriangle(x + 85, y + 13.5, x + 91, y + 10, x + 97, y + 13.5);
    g.fillTriangle(x + 85, y + 13.5, x + 91, y + 17, x + 97, y + 13.5);
    g.fillStyle(0x1f4e99, 1);
    g.fillCircle(x + 91, y + 13.5, 2.2);
  },

  drawCentralFountain(g, cx, cy) {
    // Sombra externa
    g.fillStyle(0x3a3d42, 0.4);
    g.fillEllipse(cx, cy + 4, 48, 34);
    // Borda de pedra
    g.fillStyle(0x9ca3ab, 1);
    g.fillEllipse(cx, cy, 44, 30);
    // Água azul
    g.fillStyle(0x4aa3d6, 1);
    g.fillEllipse(cx, cy, 34, 22);
    g.fillStyle(0x88d4f7, 0.7);
    g.fillEllipse(cx - 4, cy - 2, 14, 7);
    // Pedestal + estátua central
    g.fillStyle(0xbec4cc, 1);
    g.fillRect(cx - 5, cy - 14, 10, 14);
    g.fillStyle(0xd8dde3, 1);
    g.fillCircle(cx, cy - 17, 4);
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

  drawAmbulance(g, x, y) {
    g.fillStyle(0xf2f4f5, 1);
    g.fillRect(x, y, 24, 13);
    g.fillStyle(0xd93829, 1);
    g.fillRect(x + 2, y + 6, 18, 2);
    g.fillRect(x + 7, y + 3, 2, 6);
    g.fillRect(x + 5, y + 5, 6, 2);
    g.fillStyle(0x3b82b8, 1);
    g.fillRect(x + 18, y + 2, 5, 6);
    g.fillStyle(0x222222, 1);
    g.fillCircle(x + 5, y + 13, 2.5);
    g.fillCircle(x + 19, y + 13, 2.5);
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

  drawAbandonedCar(g, x, y, color) {
    g.fillStyle(color, 1);
    g.fillRect(x, y, 24, 12);
    g.fillStyle(0x2e353d, 1);
    g.fillRect(x + 5, y + 2, 12, 5);
    g.fillStyle(0x1c1c1c, 1);
    g.fillCircle(x + 5, y + 12, 2.5);
    g.fillCircle(x + 19, y + 12, 2.5);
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

  drawUrbanDistrictOverlay(scene, addGfx, _objs, mapId, W, H) {
    const g = addGfx(1);
    // Asfalto central + calçadas laterais para manter coerência visual em toda Acrelândia
    g.fillStyle(0x4e5258, 0.45);
    g.fillRect(24, 64, W - 48, 72);
    g.fillStyle(0xd8d8d0, 0.5);
    for (let x = 40; x < W - 40; x += 28) {
      g.fillRect(x, 98, 14, 3);
    }
    // Detalhes temáticos por bairro
    if (mapId === 'ep2_mercado') {
      this.drawMarketStall(g, 56, 48, 0xc93b2b, 0xf2c94c);
      this.drawMarketStall(g, 112, 48, 0xd96b27, 0xf5e6c8);
      this.drawMarketStall(g, 240, 48, 0x3b8c5c, 0xf2c94c);
    } else if (mapId === 'ep2_hospital') {
      this.drawAmbulance(g, 76, 62);
      this.drawSandbags(g, 244, 72, 24);
    } else if (mapId === 'ep2_avenida_sul') {
      this.drawAbandonedCar(g, 82, 76, 0x6b7c8c);
      this.drawAbandonedCar(g, 256, 118, 0x8c5c42);
      this.drawRoadBarrier(g, 168, 74);
    } else if (mapId === 'ep2_bairro_norte') {
      this.drawPalmTree(g, 64, 58);
      this.drawPalmTree(g, 312, 58);
      this.drawAbandonedCar(g, 260, 128, 0x8c7a6b);
    }
  },
};
