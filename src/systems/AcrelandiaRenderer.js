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

    if (mapId === 'ep2_sesc_patio') {
      this.drawSescPatioColapso(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_praca_central') {
      this.drawPracaCentral(scene, addGfx, objs, worldW, worldH);
    } else if (mapId === 'ep2_praca_guerra') {
      this.drawPracaCentral(scene, addGfx, objs, worldW, worldH);
      this.drawWarZoneOverlay(scene, addGfx, objs, worldW, worldH);
    } else if (
      mapId === 'ep2_bairro_norte' ||
      mapId === 'ep2_mercado' ||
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

  drawUrbanDistrictOverlay(scene, addGfx, _objs, mapId, W, H) {
    const g = addGfx(1);
    // Asfalto central + calçadas laterais para manter coerência visual em toda Acrelândia
    g.fillStyle(0x4e5258, 0.45);
    g.fillRect(24, 64, W - 48, 72);
    g.fillStyle(0xd8d8d0, 0.5);
    for (let x = 40; x < W - 40; x += 28) {
      g.fillRect(x, 98, 14, 3);
    }
    // Detalhes temáticos por bairro (com os novos modelos de veículos!)
    if (mapId === 'ep2_mercado') {
      this.drawMarketStall(g, 56, 48, 0xc93b2b, 0xf2c94c);
      this.drawMarketStall(g, 112, 48, 0xd96b27, 0xf5e6c8);
      this.drawMarketStall(g, 240, 48, 0x3b8c5c, 0xf2c94c);
      this.drawVehicle(g, 168, 118, 'picape_trabalho');
      this.drawVehicle(g, 276, 112, 'caminhao_bau');
    } else if (mapId === 'ep2_hospital') {
      this.drawVehicle(g, 72, 60, 'samu');
      this.drawVehicle(g, 146, 116, 'jipe_tatico');
      this.drawSandbags(g, 244, 72, 24);
    } else if (mapId === 'ep2_avenida_sul') {
      this.drawVehicle(g, 74, 72, 'micro_onibus');
      this.drawVehicle(g, 248, 114, 'capotado');
      this.drawVehicle(g, 164, 116, 'fortificado');
      this.drawRoadBarrier(g, 168, 74);
    } else if (mapId === 'ep2_bairro_norte') {
      this.drawPalmTree(g, 64, 58);
      this.drawPalmTree(g, 312, 58);
      this.drawVehicle(g, 256, 122, 'picape_militar');
      this.drawVehicle(g, 92, 124, 'popular');
    }
  },

  // =========================================================================
  // PRÓLOGO — PÁTIO DO SESC EM COLAPSO (USA A ARTE REAL bg_sesc_patio DO EP. 1!)
  // =========================================================================
  drawSescPatioColapso(scene, addGfx, objs, W, H) {
    if (scene.textures.exists('bg_sesc_patio')) {
      const bg = scene.add
        .image(0, 0, 'bg_sesc_patio')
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
  drawWarZoneOverlay(scene, addGfx, objs, W, H) {
    const g = addGfx(3);
    g.fillStyle(0x4a0c16, 0.34);
    g.fillRect(0, 0, W, H);
    // Crateras fumegantes e energia vermelha das fendas
    [[86, 62], [296, 62], [86, 152], [296, 152]].forEach(([cx, cy]) => {
      g.fillStyle(0x2a0e12, 0.9);
      g.fillEllipse(cx, cy, 24, 14);
      g.lineStyle(1.5, 0xff4455, 0.75);
      g.strokeEllipse(cx, cy, 24, 14);
    });
    // Brilho dourado/azul no pedestal do Coreto
    const coretoGlow = scene.add.circle(184, 104, 24, 0x5ce1e6, 0.18).setDepth(4);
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
    // Escrivaninha de desenho ao norte (com o Diário da Variante)
    g.fillStyle(0x7f5539, 1);
    g.fillRect(156, 36, 72, 18);
    g.fillStyle(0xedf2f4, 1);
    g.fillRect(184, 39, 16, 10); // Caderno/Diário
    // Cama à esquerda e estante à direita
    g.fillStyle(0x3a5a98, 1);
    g.fillRect(42, 36, 38, 46);
    g.fillStyle(0xe5e5e5, 1);
    g.fillRect(45, 39, 32, 12);
    g.fillStyle(0x6b4423, 1);
    g.fillRect(306, 36, 38, 22);
    // Feixes de luz poeirenta da janela
    g.fillStyle(0xa8c6ff, 0.14);
    g.fillRect(120, 22, 26, 74);
    g.fillRect(240, 22, 26, 74);
  },

  // =========================================================================
  // IGREJA VELHA — ABRIGO DOS SOBREVIVENTES
  // =========================================================================
  drawIgrejaAbrigo(_scene, addGfx, _objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x161218, 1);
    g.fillRect(0, 0, W, H);
    // Piso de pedra clara da capela
    g.fillStyle(0x8d867c, 1);
    g.fillRect(24, 22, W - 48, H - 44);
    // Tapete vermelho central até o altar
    g.fillStyle(0x9e2a2b, 1);
    g.fillRect(172, 34, 40, H - 60);
    g.lineStyle(1, 0xf2cc8f, 0.9);
    g.strokeRect(174, 36, 36, H - 64);
    // Bancos de madeira
    g.fillStyle(0x6f4518, 1);
    [[54, 66], [54, 98], [266, 66], [266, 98]].forEach(([bx, by]) => {
      g.fillRect(bx, by, 68, 14);
    });
    // Altar dourado e luz quente de velas
    g.fillStyle(0xf4e4ba, 1);
    g.fillRect(156, 30, 72, 16);
    g.fillStyle(0xffd166, 0.25);
    g.fillCircle(192, 46, 46);
  },

  // =========================================================================
  // PREFEITURA — SAGUÃO PRINCIPAL
  // =========================================================================
  drawPrefeituraSaguao(_scene, addGfx, _objs, W, H) {
    const g = addGfx(1);
    // Mármore xadrez 16-bit
    for (let x = 16; x < W - 16; x += 16) {
      for (let y = 16; y < H - 16; y += 16) {
        const alt = ((x + y) / 16) % 2 === 0;
        g.fillStyle(alt ? 0xc8cedb : 0xaeb6c7, 1);
        g.fillRect(x, y, 16, 16);
      }
    }
    // Tapete solene vermelho em cruz
    g.fillStyle(0x8c1d2c, 0.92);
    g.fillRect(152, 16, 64, H - 32);
    g.fillRect(16, 66, W - 32, 28);
    g.lineStyle(1.5, 0xe9c46a, 0.9);
    g.strokeRect(154, 18, 60, H - 36);
    // Cabos roxos de corrupção do Arquiteto serpenteando pelo piso
    g.lineStyle(2, 0xb5179e, 0.78);
    g.lineBetween(184, 16, 184, 80);
    g.lineBetween(184, 80, W - 20, 80);
    g.lineBetween(184, 80, 20, 80);
  },

  // =========================================================================
  // PREFEITURA — SUBSOLO / CELA ENERGÉTICA DE BOLETO
  // =========================================================================
  drawPrefeituraPorao(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x1f2433, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    g.lineStyle(1, 0x333c54, 0.8);
    for (let x = 16; x < W - 16; x += 24) g.lineBetween(x, 16, x, H - 16);
    for (let y = 16; y < H - 16; y += 24) g.lineBetween(16, y, W - 16, y);

    // Área da cela energética ao redor de Boleto
    g.fillStyle(0x121724, 1);
    g.fillRect(198, 42, 76, 64);
    g.lineStyle(2, 0x5ce1e6, 0.85);
    g.strokeRect(198, 42, 76, 64);
    // Barras de laser ciano
    for (let ly = 48; ly <= 100; ly += 10) {
      g.lineStyle(1.5, 0x66f0ff, 0.7);
      g.lineBetween(198, ly, 274, ly);
    }
    // Cabos ligando os puzzles de Andrey (topo) e Marya (baixo) à cela
    g.lineStyle(2, 0x4cc9f0, 0.9);
    g.lineBetween(176, 46, 198, 58);
    g.lineStyle(2, 0xf72585, 0.9);
    g.lineBetween(176, 106, 198, 92);

    const pulse = scene.add.rectangle(236, 74, 72, 60, 0x5ce1e6, 0.14).setDepth(2);
    scene.tweens.add({ targets: pulse, alpha: 0.28, duration: 750, yoyo: true, repeat: -1 });
    objs.push(pulse);
  },

  // =========================================================================
  // PREFEITURA — GALERIA OESTE (QUADROS HISTÓRICOS & SÍMBOLO OCULTO)
  // =========================================================================
  drawPrefeituraGaleria(_scene, addGfx, _objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x4a3428, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    // Tapete roxo-dourado de galeria
    g.fillStyle(0x4a1c5c, 0.92);
    g.fillRect(36, 48, W - 72, 48);
    g.lineStyle(2, 0xf2cc8f, 0.9);
    g.strokeRect(38, 50, W - 76, 44);
    // Quadros históricos emoldurados em ouro na parede norte
    [68, 148, 228].forEach((qx) => {
      g.fillStyle(0xd4a33b, 1);
      g.fillRect(qx - 16, 18, 32, 18);
      g.fillStyle(0x283654, 1);
      g.fillRect(qx - 13, 21, 26, 12);
    });
    // Símbolo geométrico oculto brilhando à esquerda
    g.lineStyle(2, 0xd080ff, 0.95);
    g.strokeCircle(64, 74, 14);
    g.lineBetween(54, 74, 74, 74);
    g.lineBetween(64, 64, 64, 84);
  },

  // =========================================================================
  // PREFEITURA — SALA DO PREFEITO (ARENA DO MINI-CHEFE + COFRE 13-7-1)
  // =========================================================================
  drawPrefeituraSala(_scene, addGfx, _objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x3a2a3f, 1);
    g.fillRect(16, 16, W - 32, H - 32);
    // Tapete presidencial no centro
    g.fillStyle(0x6b1d3a, 0.9);
    g.fillRect(96, 44, 192, 92);
    g.lineStyle(2, 0xe9c46a, 0.9);
    g.strokeRect(98, 46, 188, 88);
    // Mesa do Prefeito e Cofre ao norte
    g.fillStyle(0x5c3721, 1);
    g.fillRect(148, 28, 72, 18);
    g.fillStyle(0x6c757d, 1);
    g.fillRect(174, 24, 20, 14);
    g.lineStyle(1, 0xffd166, 1);
    g.strokeRect(174, 24, 20, 14);
    // Pedestais dos 3 cristais de controle na parede norte
    [58, 184, 310].forEach((cx) => {
      g.fillStyle(0x240046, 1);
      g.fillCircle(cx, 32, 11);
      g.lineStyle(1.5, 0xc77dff, 0.85);
      g.strokeCircle(cx, 32, 11);
    });
  },
};
