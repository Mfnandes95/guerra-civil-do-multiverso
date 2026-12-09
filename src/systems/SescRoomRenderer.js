/**
 * SescRoomRenderer: Renderizador 16-bit SNES dedicado para cada uma das 25 salas
 * da Galeria Bloco C do Sesc, mantendo o padrão estético quente de tijolo/creme/madeira
 * dos demais cenários remodelados do Episódio 1.
 */

const ROOM_IDS = new Set([
  'sala_musica',
  'sala_danca',
  'academia_sesc',
  'enfermaria_sesc',
  'secretaria_sesc',
  'diretoria_sesc',
  'sala_professores',
  'lab_informatica',
  'lab_robotica',
  'lab_quimica',
  'sala_jogos',
  'brinquedoteca',
  'auditorio_sesc',
  'sala_cinema',
  'galeria_arte',
  'cafeteria_sesc',
  'livraria_sesc',
  'sala_estudos_1',
  'sala_estudos_2',
  'sala_aula_103',
  'sala_aula_104',
  'sala_aula_105',
  'deposito_esportes',
  'deposito_materiais',
  'lab_bloco_a',
  'estufa_horta',
  'praca_convivencia',
]);

export const SescRoomRenderer = {
  isCustomRoom(mapId) {
    return ROOM_IDS.has(mapId);
  },

  /**
   * Renderiza a Galeria Bloco C (928x192) em pixel art 1:1 nativo (ZERO esticamento),
   * no mesmo padrão visual nítido do Bloco A, com cada móvel alinhado ao grid físico.
   */
  ensureBlocoCGaleriaTexture(scene, mapData) {
    const key = 'room_bg_bloco_c_galeria_16bit';
    if (scene.textures.exists(key)) return key;

    const rows = mapData.grid.length;
    const cols = mapData.grid[0].length;
    const w = cols * 16;
    const h = rows * 16;
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;

    // 1. Fundo externo escuro (moldura igual ao Bloco A)
    ctx.fillStyle = '#1b1f26';
    ctx.fillRect(0, 0, w, h);

    // 2. Paredes creme-bege com faixa azul Sesc e sombra
    this.box(ctx, 12, 12, w - 24, h - 24, '#e5dcc8', '#261e18');
    ctx.fillStyle = '#c9baa0';
    ctx.fillRect(13, 13, w - 26, 20);
    ctx.fillStyle = '#6b8ead';
    ctx.fillRect(13, 27, w - 26, 5);
    ctx.fillStyle = '#6b8ead';
    ctx.fillRect(13, h - 22, w - 26, 6);

    // 3. Piso cerâmico creme quadriculado 16x16 nítido (1:1 igual Bloco A)
    for (let r = 2; r < rows - 2; r += 1) {
      for (let c = 1; c < cols - 1; c += 1) {
        const px = c * 16;
        const py = r * 16;
        const alt = (r + c) % 2 === 0;
        ctx.fillStyle = alt ? '#e8dfc9' : '#dfd4bc';
        ctx.fillRect(px, py, 16, 16);
        ctx.strokeStyle = 'rgba(110, 95, 75, 0.18)';
        ctx.strokeRect(px + 0.5, py + 0.5, 15, 15);
      }
    }

    // 4. Vestíbulo azul de entrada à esquerda (alinhado com a passagem P)
    ctx.fillStyle = '#9ec0d9';
    ctx.fillRect(0, 80, 48, 32);
    ctx.strokeStyle = '#3c5a73';
    ctx.strokeRect(0.5, 80.5, 47, 31);

    // 5. Feixes de luz solar suaves vindo das janelas superiores
    for (let gx = 48; gx < w - 48; gx += 64) {
      this.box(ctx, gx + 4, 13, 24, 6, '#bfe6f5', '#4a3d30');
      ctx.fillStyle = 'rgba(255, 248, 210, 0.13)';
      ctx.fillRect(gx, 32, 32, 26);
    }

    // 6. Portas duplas de madeira com vidro alinhadas 1:1 às entradas reais
    let roomNum = 1;
    (mapData.entrances || []).forEach((ent) => {
      if (ent.targetMap === 'sesc_patio_central') return;
      const isTop = ent.y < 60;
      const dx = ent.x + 6;
      const dy = isTop ? 16 : h - 32;
      this.box(ctx, dx, dy, 28, 16, '#6b4728', '#2b180e');
      ctx.fillStyle = '#a87645';
      ctx.fillRect(dx + 2, dy + 2, 11, 12);
      ctx.fillRect(dx + 15, dy + 2, 11, 12);
      ctx.fillStyle = '#b9d8e8';
      ctx.fillRect(dx + 4, dy + 4, 7, 5);
      ctx.fillRect(dx + 17, dy + 4, 7, 5);

      // Plaquinha numérica 01..25 limpa
      const numStr = String(roomNum).padStart(2, '0');
      const py = isTop ? 34 : h - 42;
      this.box(ctx, dx + 6, py, 16, 9, '#f5ecd4', '#5e4226');
      ctx.fillStyle = '#2b180e';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(numStr, dx + 14, py + 7);
      roomNum += 1;
    });

    // 7. Mobília central 1:1 exatamente onde estão os tiles sólidos (B, L, M, b)
    for (let r = 3; r < rows - 3; r += 1) {
      for (let c = 1; c < cols - 1; c += 1) {
        const tid = mapData.grid[r][c];
        const px = c * 16;
        const py = r * 16;
        if (tid === 14) {
          // Banco de madeira (B)
          this.shadow(ctx, px + 1, py + 4, 14, 11, 0.22);
          this.box(ctx, px, py + 2, 16, 11, '#a87240', '#3b2412');
          ctx.fillStyle = '#c48d56';
          ctx.fillRect(px + 1, py + 3, 14, 4);
        } else if (tid === 35) {
          // Armário escolar metálico (L)
          this.shadow(ctx, px + 1, py + 2, 15, 14, 0.22);
          this.box(ctx, px, py, 16, 15, '#7f93a8', '#2c3947');
          ctx.fillStyle = '#52657a';
          ctx.fillRect(px + 3, py + 3, 10, 2);
          ctx.fillRect(px + 12, py + 8, 2, 3);
        } else if (tid === 29) {
          // Vitrine / mural / bebedouro (M)
          this.shadow(ctx, px + 1, py + 3, 14, 12, 0.22);
          this.box(ctx, px, py + 1, 16, 13, '#8c6038', '#2b180e');
          this.box(ctx, px + 2, py + 2, 12, 7, '#bce3f2', '#4a6b7a');
        } else if (tid === 4) {
          // Vaso de planta / lixeira reciclável (b)
          this.drawPlant(ctx, px + 1, py + 1);
        }
      }
    }

    tex.refresh();
    return key;
  },

  ensureRoomTexture(scene, mapId) {
    const key = `room_bg_${mapId}`;
    if (scene.textures.exists(key)) return key;

    const tex = scene.textures.createCanvas(key, 320, 240);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;

    this.drawRoom(ctx, mapId);
    tex.refresh();
    return key;
  },

  // Utilitários de desenho 16-bit com contorno escuro
  box(ctx, x, y, w, h, fill, stroke = '#2b2018') {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    }
  },

  shadow(ctx, x, y, w, h, alpha = 0.22) {
    ctx.fillStyle = `rgba(20, 14, 10, ${alpha})`;
    ctx.fillRect(x, y, w, h);
  },

  drawBaseShell(ctx, opts = {}) {
    const {
      wallColor = '#dfd3bc',
      wallShade = '#c9baa0',
      trimColor = '#7d5a3c',
      floorA = '#e3d8c1',
      floorB = '#d8ccb2',
      floorStyle = 'tile', // 'tile' | 'wood' | 'dark' | 'grass' | 'rubber' | 'mint'
      hasWindows = true,
    } = opts;

    // Fundo externo escuro
    ctx.fillStyle = '#1b1f26';
    ctx.fillRect(0, 0, 320, 240);

    // Moldura externa de paredes (16px margem)
    this.box(ctx, 16, 16, 288, 192, wallColor, '#261e18');

    // Parede superior (y = 16..52)
    ctx.fillStyle = wallColor;
    ctx.fillRect(17, 17, 286, 35);
    ctx.fillStyle = wallShade;
    ctx.fillRect(17, 45, 286, 6);
    ctx.fillStyle = trimColor;
    ctx.fillRect(17, 50, 286, 3);

    // Piso interno (x = 24..296, y = 53..200)
    const fx = 24;
    const fy = 53;
    const fw = 272;
    const fh = 147;

    if (floorStyle === 'wood') {
      for (let y = fy; y < fy + fh; y += 8) {
        ctx.fillStyle = ((y / 8) % 2 === 0) ? '#c99762' : '#bc8954';
        ctx.fillRect(fx, y, fw, 8);
        ctx.fillStyle = 'rgba(60,35,15,0.18)';
        ctx.fillRect(fx, y + 7, fw, 1);
      }
    } else if (floorStyle === 'dark') {
      ctx.fillStyle = '#2c2633';
      ctx.fillRect(fx, fy, fw, fh);
      for (let x = fx; x < fx + fw; x += 16) {
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(x, fy, 1, fh);
      }
    } else if (floorStyle === 'rubber') {
      ctx.fillStyle = '#3f4754';
      ctx.fillRect(fx, fy, fw, fh);
      for (let x = fx; x < fx + fw; x += 16) {
        for (let y = fy; y < fy + fh; y += 16) {
          ctx.fillStyle = ((x / 16 + y / 16) % 2 === 0) ? '#46505e' : '#3d4552';
          ctx.fillRect(x, y, 16, 16);
        }
      }
    } else if (floorStyle === 'grass') {
      ctx.fillStyle = '#6da84e';
      ctx.fillRect(fx, fy, fw, fh);
      for (let x = fx + 8; x < fx + fw - 8; x += 18) {
        for (let y = fy + 8; y < fy + fh - 8; y += 18) {
          ctx.fillStyle = '#5c9440';
          ctx.fillRect(x, y, 3, 2);
        }
      }
    } else {
      const cA = floorStyle === 'mint' ? '#e6f2ee' : floorA;
      const cB = floorStyle === 'mint' ? '#d7e8e2' : floorB;
      for (let x = fx; x < fx + fw; x += 16) {
        for (let y = fy; y < fy + fh; y += 16) {
          ctx.fillStyle = ((Math.floor(x / 16) + Math.floor(y / 16)) % 2 === 0) ? cA : cB;
          ctx.fillRect(x, y, 16, 16);
          ctx.strokeStyle = 'rgba(80,70,55,0.14)';
          ctx.strokeRect(x + 0.5, y + 0.5, 15, 15);
        }
      }
    }

    // Sombra superior da parede no piso
    this.shadow(ctx, fx, fy, fw, 6, 0.16);

    // Paredes laterais internas
    this.box(ctx, 16, 16, 8, 192, wallShade, '#261e18');
    this.box(ctx, 296, 16, 8, 192, wallShade, '#261e18');
    this.box(ctx, 16, 200, 128, 8, wallShade, '#261e18');
    this.box(ctx, 176, 200, 128, 8, wallShade, '#261e18');

    // Saída sul com portas duplas de madeira + tapete (estilo Bloco A)
    ctx.fillStyle = '#d4c6ab';
    ctx.fillRect(142, 196, 36, 24);
    this.box(ctx, 142, 198, 17, 10, '#9e6c3f', '#3b2412');
    this.box(ctx, 161, 198, 17, 10, '#9e6c3f', '#3b2412');
    ctx.fillStyle = '#b9d8e8';
    ctx.fillRect(145, 200, 11, 4);
    ctx.fillRect(164, 200, 11, 4);
    this.box(ctx, 146, 186, 28, 10, '#7d4a2d', '#3b2412');

    // Relógio de parede 16-bit no canto superior direito (padrão Bloco A)
    this.box(ctx, 274, 22, 12, 12, '#f5f2e8', '#3b2d22');
    ctx.fillStyle = '#2b2018';
    ctx.fillRect(279, 25, 2, 4);
    ctx.fillRect(279, 28, 4, 1);

    // Janelas iluminadas na parede esquerda + feixes diagonais de luz solar (estilo Bloco A)
    if (hasWindows) {
      [74, 122].forEach((wy) => {
        this.box(ctx, 17, wy, 6, 32, '#9fd8f0', '#4a3d30');
        ctx.fillStyle = 'rgba(255, 248, 210, 0.14)';
        ctx.beginPath();
        ctx.moveTo(24, wy + 2);
        ctx.lineTo(66, wy + 12);
        ctx.lineTo(66, wy + 40);
        ctx.lineTo(24, wy + 30);
        ctx.closePath();
        ctx.fill();
      });
    }
  },

  drawDesk(ctx, x, y, w = 28, h = 16, topColor = '#b8834b') {
    this.shadow(ctx, x + 2, y + 3, w, h, 0.25);
    this.box(ctx, x, y, w, h, topColor);
    ctx.fillStyle = '#8a5d32';
    ctx.fillRect(x + 1, y + h - 4, w - 2, 3);
  },

  drawChair(ctx, x, y, color = '#8f5d34') {
    this.box(ctx, x, y, 10, 8, color);
  },

  drawBookshelf(ctx, x, y, w = 44, h = 24) {
    this.shadow(ctx, x + 2, y + 3, w, h, 0.25);
    this.box(ctx, x, y, w, h, '#6e4726');
    const bookColors = ['#c9423a', '#3b73b8', '#4d9c53', '#d9a438', '#8c4fa6'];
    for (let row = 0; row < 2; row += 1) {
      const sy = y + 3 + row * 10;
      ctx.fillStyle = '#4a2e17';
      ctx.fillRect(x + 3, sy, w - 6, 7);
      for (let bx = x + 4; bx < x + w - 7; bx += 4) {
        ctx.fillStyle = bookColors[(bx + row) % bookColors.length];
        ctx.fillRect(bx, sy + 1, 3, 6);
      }
    }
  },

  drawPlant(ctx, x, y) {
    this.shadow(ctx, x + 1, y + 10, 12, 5, 0.22);
    this.box(ctx, x + 2, y + 7, 10, 7, '#a85a38');
    this.box(ctx, x, y, 14, 9, '#448f3e', '#21471e');
    ctx.fillStyle = '#6ec25a';
    ctx.fillRect(x + 3, y + 2, 8, 4);
  },

  drawRoom(ctx, mapId) {
    switch (mapId) {
      case 'sala_musica': {
        this.drawBaseShell(ctx, { floorStyle: 'wood' });
        // Painéis acústicos na parede
        for (let x = 44; x <= 252; x += 26) {
          this.box(ctx, x, 22, 18, 18, '#4e5669', '#2b303b');
        }
        // Piano de cauda à esquerda
        this.shadow(ctx, 44, 78, 54, 42, 0.28);
        this.box(ctx, 42, 74, 54, 38, '#232329');
        this.box(ctx, 46, 104, 46, 7, '#f5f5f5', '#232329');
        for (let kx = 49; kx < 90; kx += 5) {
          ctx.fillStyle = '#1a1a1f';
          ctx.fillRect(kx, 104, 2, 4);
        }
        // Bateria à direita
        this.box(ctx, 212, 82, 22, 16, '#c73a3a');
        this.box(ctx, 200, 76, 12, 12, '#e8c454');
        this.box(ctx, 234, 76, 12, 12, '#e8c454');
        this.box(ctx, 216, 98, 14, 10, '#e3e3e3');
        // Violões e estantes de partitura
        [130, 164, 198].forEach((x) => {
          this.box(ctx, x, 136, 14, 10, '#2e2b29');
          ctx.fillStyle = '#f5f0dc';
          ctx.fillRect(x + 2, 138, 10, 6);
        });
        this.drawPlant(ctx, 274, 58);
        break;
      }

      case 'sala_danca': {
        this.drawBaseShell(ctx, { floorStyle: 'wood', wallColor: '#e8e2d8' });
        // Espelho panorâmico na parede norte
        this.box(ctx, 36, 20, 248, 26, '#bfe6f5', '#5a6e7a');
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(46, 24, 30, 18);
        ctx.fillRect(140, 24, 42, 18);
        ctx.fillRect(230, 24, 28, 18);
        // Barra de balé de madeira
        ctx.fillStyle = '#a66d3b';
        ctx.fillRect(36, 42, 248, 3);
        // Caixas de som nos cantos
        this.box(ctx, 30, 56, 16, 22, '#2a2d36');
        this.box(ctx, 274, 56, 16, 22, '#2a2d36');
        // Holofotes suaves no piso
        ctx.fillStyle = 'rgba(255, 245, 190, 0.16)';
        ctx.beginPath();
        ctx.arc(110, 126, 36, 0, Math.PI * 2);
        ctx.arc(210, 126, 36, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'academia_sesc': {
        this.drawBaseShell(ctx, { floorStyle: 'rubber', wallColor: '#d0d7e0' });
        // Espelho superior
        this.box(ctx, 56, 20, 208, 24, '#b8dfee', '#4b5a69');
        // Esteiras à esquerda
        [44, 78, 112].forEach((x) => {
          this.box(ctx, x, 68, 24, 44, '#262a33');
          this.box(ctx, x + 3, 78, 18, 30, '#4f5766');
          this.box(ctx, x + 2, 68, 20, 8, '#3f7ec2');
        });
        // Banco de supino + halteres à direita
        this.box(ctx, 206, 76, 46, 14, '#c43b3b');
        ctx.fillStyle = '#d4dce6';
        ctx.fillRect(196, 81, 66, 3);
        this.box(ctx, 194, 76, 6, 13, '#222');
        this.box(ctx, 258, 76, 6, 13, '#222');
        // Colchonetes
        this.box(ctx, 50, 146, 52, 24, '#3d7ec7');
        this.box(ctx, 214, 146, 52, 24, '#47a362');
        break;
      }

      case 'enfermaria_sesc': {
        this.drawBaseShell(ctx, { floorStyle: 'mint', wallColor: '#edf5f2' });
        // Cruz vermelha na parede
        this.box(ctx, 146, 22, 28, 22, '#ffffff', '#7a8f88');
        ctx.fillStyle = '#d93636';
        ctx.fillRect(157, 26, 6, 14);
        ctx.fillRect(153, 30, 14, 6);
        // Macas / leitos
        [44, 100].forEach((x) => {
          this.box(ctx, x, 70, 36, 58, '#f7faf9', '#5a6e6a');
          this.box(ctx, x + 4, 74, 28, 12, '#cde6f2', '#7a9aa8');
          this.box(ctx, x + 2, 94, 32, 30, '#8cc7b8', '#4f8577');
        });
        // Armário de remédios & mesa médica à direita
        this.box(ctx, 224, 58, 56, 20, '#ffffff', '#637873');
        this.drawDesk(ctx, 214, 114, 58, 24, '#e3ebe8');
        this.drawChair(ctx, 238, 142, '#4a7f9c');
        break;
      }

      case 'secretaria_sesc': {
        this.drawBaseShell(ctx, { floorStyle: 'tile' });
        // Balcão de atendimento central
        this.drawDesk(ctx, 64, 78, 192, 22, '#a87749');
        // Computadores no balcão
        [86, 150, 214].forEach((x) => {
          this.box(ctx, x, 80, 18, 12, '#2d3542');
          ctx.fillStyle = '#6ec6f0';
          ctx.fillRect(x + 2, 82, 14, 8);
        });
        // Arquivos metálicos ao fundo
        [44, 72, 224, 252].forEach((x) => this.box(ctx, x, 54, 20, 16, '#7f8c99'));
        // Cadeiras de espera
        [52, 76, 100, 210, 234, 258].forEach((x) => this.drawChair(ctx, x, 146, '#3d6ea8'));
        this.drawPlant(ctx, 30, 168);
        this.drawPlant(ctx, 276, 168);
        break;
      }

      case 'diretoria_sesc': {
        this.drawBaseShell(ctx, { floorStyle: 'wood', wallColor: '#d9c7ad' });
        // Tapete bordô
        this.box(ctx, 76, 78, 168, 92, '#7d2834', '#d4a64a');
        // Mesa executiva
        this.drawDesk(ctx, 108, 86, 104, 28, '#6e4222');
        this.drawChair(ctx, 154, 72, '#2b2421');
        // Estantes de livros
        this.drawBookshelf(ctx, 36, 54, 54, 22);
        this.drawBookshelf(ctx, 230, 54, 54, 22);
        // Quadro/diplomas na parede
        this.box(ctx, 134, 22, 52, 20, '#f2e8cf', '#7d5a3c');
        this.drawPlant(ctx, 34, 166);
        this.drawPlant(ctx, 272, 166);
        break;
      }

      case 'sala_professores': {
        this.drawBaseShell(ctx, { floorStyle: 'tile' });
        // Mesa longa de reuniões
        this.drawDesk(ctx, 88, 92, 144, 44, '#ad7a48');
        [100, 134, 168, 202].forEach((x) => {
          this.drawChair(ctx, x, 80, '#594132');
          this.drawChair(ctx, x, 140, '#594132');
        });
        // Cantinho do café à esquerda
        this.drawDesk(ctx, 34, 56, 44, 18, '#8a5d32');
        this.box(ctx, 42, 58, 12, 12, '#333');
        // Mural na parede
        this.box(ctx, 118, 22, 84, 22, '#c9975b', '#5e3d1e');
        // Sofá à direita
        this.box(ctx, 252, 84, 34, 62, '#3c6e8f');
        break;
      }

      case 'lab_bloco_a':
      case 'lab_informatica': {
        this.drawBaseShell(ctx, { floorStyle: 'tile', wallColor: '#d8dee6' });
        // Rack de servidores & bancada de manutenção (Cena 9 — Marya)
        this.box(ctx, 34, 54, 34, 24, '#232a36', '#11161f');
        ctx.fillStyle = '#5ce1e6';
        ctx.fillRect(40, 60, 6, 3);
        ctx.fillRect(52, 60, 6, 3);
        this.box(ctx, 108, 20, 104, 24, '#f5f8fa', '#47525e');
        // Cabos elétricos desencapados no piso
        ctx.strokeStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(68, 74); ctx.lineTo(148, 104); ctx.lineTo(204, 98);
        ctx.stroke();
        ctx.fillStyle = '#66f0ff';
        ctx.fillRect(147, 103, 4, 3);
        ctx.fillRect(202, 97, 4, 3);
        // Fileiras de PCs
        [72, 122].forEach((rowY) => {
          [44, 108, 174, 238].forEach((x) => {
            this.drawDesk(ctx, x, rowY, 44, 22, '#8b96a3');
            this.box(ctx, x + 5, rowY + 3, 14, 10, '#232a36');
            ctx.fillStyle = '#5ee0f5';
            ctx.fillRect(x + 7, rowY + 5, 10, 6);
            this.box(ctx, x + 24, rowY + 3, 14, 10, '#232a36');
            ctx.fillStyle = '#5ee0f5';
            ctx.fillRect(x + 26, rowY + 5, 10, 6);
            this.drawChair(ctx, x + 8, rowY + 25, '#3b4859');
            this.drawChair(ctx, x + 26, rowY + 25, '#3b4859');
          });
        });
        break;
      }

      case 'lab_robotica': {
        this.drawBaseShell(ctx, { floorStyle: 'rubber', wallColor: '#d4dbe3' });
        // Painel de ferramentas
        this.box(ctx, 64, 20, 192, 24, '#5a6573', '#2a3038');
        // Bancadas de robótica
        [48, 184].forEach((x) => {
          this.drawDesk(ctx, x, 72, 88, 32, '#8a6b48');
          this.box(ctx, x + 12, 78, 18, 14, '#369c65');
          this.box(ctx, x + 48, 76, 20, 18, '#d98a2b');
        });
        // Arena de testes de robôs no centro inferior
        this.box(ctx, 96, 128, 128, 52, '#2d3745', '#f0c43c');
        this.box(ctx, 148, 146, 22, 16, '#c74646');
        break;
      }

      case 'lab_quimica': {
        this.drawBaseShell(ctx, { floorStyle: 'mint', wallColor: '#e4edea' });
        // Tabela periódica na parede
        this.box(ctx, 92, 20, 136, 24, '#f5f2e6', '#4a5753');
        // Bancadas com frascos coloridos
        [74, 132].forEach((ry) => {
          [48, 184].forEach((x) => {
            this.drawDesk(ctx, x, ry, 88, 26, '#39424a');
            ctx.fillStyle = '#52e078';
            ctx.fillRect(x + 12, ry + 6, 6, 10);
            ctx.fillStyle = '#e0527c';
            ctx.fillRect(x + 26, ry + 6, 6, 10);
            ctx.fillStyle = '#52b8e0';
            ctx.fillRect(x + 40, ry + 6, 6, 10);
            ctx.fillStyle = '#f2d04e';
            ctx.fillRect(x + 58, ry + 6, 6, 10);
          });
        });
        break;
      }

      case 'sala_jogos': {
        this.drawBaseShell(ctx, { floorStyle: 'tile', floorA: '#d4dbe8', floorB: '#c2cce0' });
        // Mesa de ping-pong à esquerda
        this.box(ctx, 44, 76, 92, 52, '#2669a8', '#f5f5f5');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(89, 76, 2, 52);
        // Mesa de pebolim à direita
        this.box(ctx, 186, 78, 84, 46, '#2f8a4c', '#5e3d1e');
        // Fliperamas na parede norte
        [52, 84, 212, 244].forEach((x) => {
          this.box(ctx, x, 46, 22, 22, '#5a3280');
          ctx.fillStyle = '#5ce1e6';
          ctx.fillRect(x + 4, 50, 14, 10);
        });
        // Pufes coloridos
        this.box(ctx, 56, 152, 22, 18, '#e04f4f');
        this.box(ctx, 236, 152, 22, 18, '#f0b83c');
        break;
      }

      case 'brinquedoteca': {
        this.drawBaseShell(ctx, { floorStyle: 'wood', wallColor: '#f5ebd6' });
        // Tapetes coloridos de EVA
        this.box(ctx, 44, 72, 104, 104, '#59a6e8', '#336da1');
        this.box(ctx, 172, 72, 104, 104, '#f2c94c', '#b89124');
        // Baús de brinquedos e blocos
        this.box(ctx, 56, 84, 34, 18, '#e05a5a');
        this.box(ctx, 196, 84, 34, 18, '#58b867');
        this.box(ctx, 84, 134, 14, 14, '#e05a5a');
        this.box(ctx, 102, 140, 14, 14, '#f2c94c');
        this.box(ctx, 206, 136, 28, 16, '#9b59b6');
        break;
      }

      case 'auditorio_sesc': {
        this.drawBaseShell(ctx, { floorStyle: 'dark', wallColor: '#45353a', hasWindows: false });
        // Palco elevado de madeira com cortinas vermelhas
        this.box(ctx, 36, 48, 248, 42, '#9e6b3f', '#3b2412');
        this.box(ctx, 36, 48, 24, 42, '#9e2632');
        this.box(ctx, 260, 48, 24, 42, '#9e2632');
        // Púlpito central
        this.box(ctx, 150, 62, 20, 14, '#5e3c20');
        // Fileiras de poltronas vermelhas
        [112, 138, 164].forEach((ry) => {
          for (let x = 44; x <= 116; x += 18) this.box(ctx, x, ry, 14, 14, '#a62936');
          for (let x = 186; x <= 258; x += 18) this.box(ctx, x, ry, 14, 14, '#a62936');
        });
        break;
      }

      case 'sala_cinema': {
        this.drawBaseShell(ctx, { floorStyle: 'dark', wallColor: '#24202b', hasWindows: false });
        // Telão de cinema iluminado
        this.box(ctx, 48, 20, 224, 36, '#dceeff', '#18151f');
        ctx.fillStyle = 'rgba(180, 220, 255, 0.08)';
        ctx.fillRect(48, 56, 224, 60);
        // Poltronas de cinema
        [98, 126, 154].forEach((ry) => {
          for (let x = 46; x <= 118; x += 18) this.box(ctx, x, ry, 14, 16, '#96222e');
          for (let x = 184; x <= 256; x += 18) this.box(ctx, x, ry, 14, 16, '#96222e');
        });
        break;
      }

      case 'galeria_arte': {
        this.drawBaseShell(ctx, { floorStyle: 'wood', wallColor: '#f2f0eb' });
        // Quadros coloridos na parede norte
        const frames = ['#d94e4e', '#4e8cd9', '#e6b83c', '#58b368'];
        [44, 108, 172, 236].forEach((x, idx) => {
          this.box(ctx, x, 20, 40, 24, '#7d5a3c');
          ctx.fillStyle = frames[idx];
          ctx.fillRect(x + 4, 24, 32, 16);
        });
        // Pedestais com esculturas
        [72, 150, 228].forEach((x) => {
          this.box(ctx, x, 92, 20, 24, '#e3e0d8', '#6b665c');
          this.box(ctx, x + 4, 82, 12, 12, '#d9b54a');
        });
        // Bancos de galeria
        this.box(ctx, 84, 152, 52, 14, '#6e4726');
        this.box(ctx, 184, 152, 52, 14, '#6e4726');
        break;
      }

      case 'cafeteria_sesc': {
        this.drawBaseShell(ctx, { floorStyle: 'wood', wallColor: '#e6d5bc' });
        // Balcão de café e vitrine
        this.drawDesk(ctx, 44, 62, 156, 22, '#6e4726');
        this.box(ctx, 136, 64, 52, 14, '#b8e2f2', '#4a3520');
        // Lousa de cardápio
        this.box(ctx, 72, 20, 96, 24, '#2a332d', '#7d5a3c');
        // Mesinhas redondas de café
        [72, 160, 248].forEach((x) => {
          this.box(ctx, x - 14, 122, 28, 24, '#b57f4a');
          this.drawChair(ctx, x - 26, 128, '#5e3d1e');
          this.drawChair(ctx, x + 16, 128, '#5e3d1e');
        });
        this.drawPlant(ctx, 272, 58);
        break;
      }

      case 'livraria_sesc': {
        this.drawBaseShell(ctx, { floorStyle: 'wood', wallColor: '#dfd0b8' });
        // Estantes altas ao fundo
        this.drawBookshelf(ctx, 36, 52, 72, 24);
        this.drawBookshelf(ctx, 124, 52, 72, 24);
        this.drawBookshelf(ctx, 212, 52, 72, 24);
        // Tapete e mesas expositoras
        this.box(ctx, 64, 96, 192, 72, '#8c333b', '#d4a64a');
        this.drawDesk(ctx, 84, 114, 56, 28, '#8f5d34');
        this.drawDesk(ctx, 180, 114, 56, 28, '#8f5d34');
        break;
      }

      case 'sala_estudos_1':
      case 'sala_estudos_2': {
        this.drawBaseShell(ctx, { floorStyle: 'wood' });
        this.drawBookshelf(ctx, 40, 52, 64, 22);
        this.drawBookshelf(ctx, 216, 52, 64, 22);
        // Cabines / mesas de estudo com luminárias verdes
        [92, 142].forEach((ry) => {
          [48, 128, 208].forEach((x) => {
            this.drawDesk(ctx, x, ry, 58, 24, '#ad7a48');
            this.box(ctx, x + 6, ry + 4, 10, 6, '#389950');
            this.drawChair(ctx, x + 24, ry + 26, '#5e3d1e');
          });
        });
        break;
      }

      case 'sala_aula_103':
      case 'sala_aula_104':
      case 'sala_aula_105': {
        this.drawBaseShell(ctx, { floorStyle: 'tile' });
        // Lousa verde ou branca
        const boardColor = mapId === 'sala_aula_104' ? '#f2f5f7' : '#2f5e42';
        this.box(ctx, 84, 20, 152, 24, boardColor, '#7d5a3c');
        // Mesa do professor
        this.drawDesk(ctx, 48, 60, 48, 18, '#9e6b3f');
        // Carteiras dos alunos
        [96, 134, 168].forEach((ry) => {
          [48, 104, 168, 224].forEach((x) => {
            this.drawDesk(ctx, x, ry, 36, 16, '#bf8c56');
            this.drawChair(ctx, x + 13, ry + 18, '#7a5230');
          });
        });
        break;
      }

      case 'deposito_materiais': {
        this.drawBaseShell(ctx, { floorStyle: 'rubber', wallColor: '#cfd6de' });
        // Prateleiras de Educação Física & Artes
        this.box(ctx, 36, 54, 96, 22, '#7b8794');
        this.box(ctx, 188, 54, 96, 22, '#7b8794');
        // Pilhas de caixas de papelão grosso + fita adesiva industrial (Cena 7 — Acerola)
        this.box(ctx, 46, 94, 28, 24, '#c99355', '#6e471b');
        this.box(ctx, 56, 84, 22, 18, '#d9a466', '#6e471b');
        this.box(ctx, 234, 96, 30, 24, '#c99355', '#6e471b');
        ctx.fillStyle = '#9ca7b8';
        ctx.fillRect(82, 106, 10, 8); // Fita adesiva industrial
        // Bastões e pedaços de pau de madeira de lei
        ctx.fillStyle = '#6e4219';
        ctx.fillRect(198, 102, 28, 5);
        ctx.fillRect(202, 110, 26, 5);
        // Latas de tinta coloridas espalhadas
        ctx.fillStyle = '#e04f4f'; ctx.fillRect(54, 150, 9, 10);
        ctx.fillStyle = '#3b82f6'; ctx.fillRect(68, 154, 9, 10);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(242, 150, 9, 10);
        break;
      }

      case 'deposito_esportes': {
        this.drawBaseShell(ctx, { floorStyle: 'rubber', wallColor: '#cfd6de' });
        // Prateleiras metálicas com bolas e cones
        this.box(ctx, 36, 54, 104, 22, '#7b8794');
        this.box(ctx, 180, 54, 104, 22, '#7b8794');
        // Bolas coloridas
        ctx.fillStyle = '#e07a2b';
        [48, 66, 84, 102].forEach((x) => ctx.fillRect(x, 60, 10, 10));
        ctx.fillStyle = '#f2f2f2';
        [192, 210, 228].forEach((x) => ctx.fillRect(x, 60, 10, 10));
        // Cones e colchonetes
        [52, 74, 96].forEach((x) => this.box(ctx, x, 118, 12, 12, '#f07824'));
        this.box(ctx, 188, 112, 72, 42, '#3d7ec7');
        break;
      }

      case 'estufa_horta': {
        this.drawBaseShell(ctx, { floorStyle: 'grass', wallColor: '#b7dce8', trimColor: '#5c826e' });
        // Caminho de pedra central
        ctx.fillStyle = '#d4cbb8';
        ctx.fillRect(142, 54, 36, 146);
        // Canteiros de plantação elevados
        [42, 194].forEach((x) => {
          [66, 126].forEach((y) => {
            this.box(ctx, x, y, 84, 44, '#6e4726');
            ctx.fillStyle = '#4d321c';
            ctx.fillRect(x + 4, y + 4, 76, 36);
            for (let px = x + 10; px < x + 74; px += 14) {
              ctx.fillStyle = '#5ec248';
              ctx.fillRect(px, y + 10, 8, 8);
              ctx.fillStyle = '#e04f4f';
              ctx.fillRect(px + 2, y + 24, 6, 6);
            }
          });
        });
        break;
      }

      case 'praca_convivencia':
      default: {
        this.drawBaseShell(ctx, { floorStyle: 'tile', floorA: '#ddd3be', floorB: '#cfc4ad' });
        // Fonte pequena no centro
        this.box(ctx, 136, 98, 48, 36, '#9ca7b8', '#4a5361');
        this.box(ctx, 142, 104, 36, 24, '#5cc6e8', '#3c8eb0');
        // Bancos e plantas
        this.drawDesk(ctx, 48, 80, 44, 14, '#9e6b3f');
        this.drawDesk(ctx, 228, 80, 44, 14, '#9e6b3f');
        this.drawDesk(ctx, 48, 148, 44, 14, '#9e6b3f');
        this.drawDesk(ctx, 228, 148, 44, 14, '#9e6b3f');
        this.drawPlant(ctx, 34, 58);
        this.drawPlant(ctx, 272, 58);
        this.drawPlant(ctx, 34, 168);
        this.drawPlant(ctx, 272, 168);
        break;
      }
    }
  },
};
