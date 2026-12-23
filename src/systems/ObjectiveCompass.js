/**
 * ObjectiveCompass: Bússola / marcador discreto na borda da tela apontando para a saída
 * (ou alvo local) que leva ao próximo objetivo da história, usando busca em largura (BFS)
 * automática no grafo de mapas (funciona no Sesc Ep. 1 e em Acrelândia Ep. 2).
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { DEPTH_LAYERS } from '../rendering/RenderLayers.js';

/** Encontra o próximo mapa imediato no menor caminho de `startId` até `goalId`. */
function findFirstHop(maps, startId, goalId) {
  if (!maps || !startId || !goalId || startId === goalId) return null;
  const visited = new Set([startId]);
  const queue = [{ id: startId, firstHop: null }];

  while (queue.length > 0) {
    const { id, firstHop } = queue.shift();
    const def = maps[id];
    if (!def?.entrances) continue;
    for (let i = 0; i < def.entrances.length; i += 1) {
      const nextId = def.entrances[i].targetMap;
      if (!nextId || visited.has(nextId)) continue;
      const hop = firstHop || nextId;
      if (nextId === goalId) return hop;
      visited.add(nextId);
      queue.push({ id: nextId, firstHop: hop });
    }
  }
  return null;
}

export class ObjectiveCompass {
  constructor(scene) {
    this.scene = scene;
    const d = DEPTH_LAYERS.HUD - 10;

    this.container = scene.add.container(GAME_WIDTH / 2, 40)
      .setScrollFactor(0)
      .setDepth(d)
      .setVisible(false);

    // Fundo discreto em pílula escura + seta dourada direcional
    this.arrowGfx = scene.add.graphics();
    this.arrowGfx.fillStyle(PALETTE.BRIGHT_GOLD, 0.96);
    this.arrowGfx.lineStyle(1, 0x0b0e1a, 0.95);
    this.arrowGfx.beginPath();
    this.arrowGfx.moveTo(8, 0);
    this.arrowGfx.lineTo(-5, -5);
    this.arrowGfx.lineTo(-2, 0);
    this.arrowGfx.lineTo(-5, 5);
    this.arrowGfx.closePath();
    this.arrowGfx.fillPath();
    this.arrowGfx.strokePath();

    this.labelBg = scene.add.rectangle(0, 12, 64, 11, 0x070a14, 0.82)
      .setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 0.55);

    this.labelTxt = scene.add.text(0, 12, '', {
      font: 'bold 7px monospace',
      fill: '#ffe14d',
      align: 'center',
    }).setOrigin(0.5);

    this.container.add([this.labelBg, this.labelTxt, this.arrowGfx]);

    this.pulseTime = 0;
  }

  /**
   * Atualiza posição e rotação da bússola a cada frame.
   * @param {object} opts
   *   - hidden: boolean (esconde durante cutscenes, diálogos, batalhas, pausas)
   *   - maps: dicionário de mapas (SESC_MAPS ou EP2_MAPS)
   *   - currentMapId: string
   *   - entrances: array de entradas já em coordenadas de mundo da cena atual
   *   - targetMapId: string (mapa do próximo objetivo)
   *   - targetLabel: string (texto curto, ex: 'FIGUEIRA', 'CAPELA')
   *   - localTarget: { x, y } opcional quando o objetivo está no mapa atual
   */
  update(delta, opts = {}) {
    const {
      hidden = false,
      maps,
      currentMapId,
      entrances = [],
      targetMapId,
      targetLabel = '',
      localTarget = null,
    } = opts;

    if (hidden || !targetMapId || !currentMapId) {
      this.container.setVisible(false);
      return;
    }

    let worldTarget = null;
    if (currentMapId === targetMapId) {
      if (!localTarget) {
        this.container.setVisible(false);
        return;
      }
      worldTarget = localTarget;
    } else {
      const hop = findFirstHop(maps, currentMapId, targetMapId);
      if (!hop) {
        this.container.setVisible(false);
        return;
      }
      const ent = entrances.find((e) => e.targetMap === hop);
      if (!ent) {
        this.container.setVisible(false);
        return;
      }
      worldTarget = { x: ent.x + ent.w / 2, y: ent.y + ent.h / 2 };
    }

    const cam = this.scene.cameras?.main;
    if (!cam) return;

    const sx = worldTarget.x - cam.scrollX;
    const sy = worldTarget.y - cam.scrollY;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Se o alvo local já está bem visível perto do centro, oculta para não poluir
    if (currentMapId === targetMapId && sx > 36 && sx < GAME_WIDTH - 36 && sy > 44 && sy < GAME_HEIGHT - 36) {
      this.container.setVisible(false);
      return;
    }

    const ang = Math.atan2(sy - cy, sx - cx);
    const marginX = 28;
    const minY = 38; // abaixo da barra de HUD superior
    const maxY = GAME_HEIGHT - 30; // acima do prompt inferior

    let px = Phaser.Math.Clamp(sx, marginX, GAME_WIDTH - marginX);
    let py = Phaser.Math.Clamp(sy, minY, maxY);

    // Se o alvo está fora da tela, projeta exatamente na borda da viewport
    if (sx < marginX || sx > GAME_WIDTH - marginX || sy < minY || sy > maxY) {
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      const tx = dx > 0 ? (GAME_WIDTH - marginX - cx) / dx : dx < 0 ? (marginX - cx) / dx : 9999;
      const ty = dy > 0 ? (maxY - cy) / dy : dy < 0 ? (minY - cy) / dy : 9999;
      const t = Math.min(Math.abs(tx), Math.abs(ty));
      px = Phaser.Math.Clamp(cx + dx * t, marginX, GAME_WIDTH - marginX);
      py = Phaser.Math.Clamp(cy + dy * t, minY, maxY);
    }

    this.pulseTime += (delta || 16) / 1000;
    const pulse = Math.sin(this.pulseTime * 5.2) * 2.2;

    this.container.setVisible(true);
    this.container.setPosition(px + Math.cos(ang) * pulse, py + Math.sin(ang) * pulse);
    this.arrowGfx.setRotation(ang);

    const lbl = targetLabel.toUpperCase().slice(0, 14);
    if (this.labelTxt.text !== lbl) {
      this.labelTxt.setText(lbl);
      this.labelBg.setSize(Math.max(40, lbl.length * 5 + 10), 11);
    }
    // Posiciona o rótulo abaixo ou acima da seta conforme a borda
    const lblY = py > maxY - 14 ? -12 : 12;
    this.labelBg.setPosition(0, lblY);
    this.labelTxt.setPosition(0, lblY);
  }

  destroy() {
    this.container?.destroy?.();
  }
}
