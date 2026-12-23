/**
 * NPCBehaviorSystem: Sistema avançado de comportamento e IA leve para NPCs 2D Top-Down:
 *
 *  1. Máquina de Estados Finitos (FSM):
 *     - IDLE: parado observando com pausas aleatórias dessincronizadas
 *     - PATROL: caminhando suavemente entre waypoints de interesse
 *     - SOCIALIZE: conversando com outro NPC próximo (balões de ambient chatter)
 *     - INTERACTING: falando com o jogador (trava movimento, encara jogador, pausa chatter)
 *  2. Reação de Proximidade e Olhar Dinâmico:
 *     - Vira suavemente para encarar o jogador dentro do raio de percepção (75px)
 *     - Exibe indicador visual discreto (balão `...`) quando o jogador está perto e olhando para o NPC
 *  3. Navegação Inteligente & Desvio de Obstáculos:
 *     - Detecta jogador ou outro NPC bloqueando o trajeto; após > 0.8s bloqueado, tenta desvio lateral
 *       validado em piso caminhável ou alterna para IDLE em vez de patinar no lugar
 *  4. Interação Ambiental (Ambient Chatter):
 *     - Balões periódicos (`...`, `!`, `♪`, `?`) entre pares de NPCs próximos
 *  5. Diálogos Contextuais por Progresso / Repetição:
 *     - Suporta `invadedLines`, `firstLines`, `repeatLines` e `lines` padrão
 */

import { computeEntityDepth, syncEntityDepth } from '../rendering/RenderLayers.js';
import { PALETTE } from '../data/palette.js';

export const NPC_STATES = Object.freeze({
  IDLE: 'IDLE',
  PATROL: 'PATROL',
  SOCIALIZE: 'SOCIALIZE',
  INTERACTING: 'INTERACTING',
});

const PERCEPTION_RADIUS = 75;
const INTERACT_HINT_RADIUS = 56;
const SOCIAL_RADIUS = 54;
const BLOCK_THRESHOLD_MS = 800;
const CHATTER_ICONS = ['...', '!', '♪', '?'];

export class NPCBehaviorSystem {
  constructor(scene) {
    this.scene = scene;
    this.talkedCounts = new Map(); // id -> número de conversas na sessão
  }

  /** Inicializa metadados de FSM em um NPC recém-spawnado. */
  attach(npc, cfg = {}) {
    if (!npc) return npc;
    const hasPatrol = npc.kind === 'random' && Array.isArray(npc.patrol) && npc.patrol.length >= 2;
    const now = this.scene.time?.now || 0;
    const jitter = 600 + Math.floor(Math.random() * 2400);

    npc.ai = {
      state: hasPatrol ? NPC_STATES.PATROL : NPC_STATES.IDLE,
      stateUntil: now + jitter,
      facing: 'down',
      blockedMs: 0,
      sidestepTarget: null,
      socialPartner: null,
      nextChatterAt: now + 2200 + Math.floor(Math.random() * 4500),
      nextSocialCooldownAt: now + 3000 + Math.floor(Math.random() * 4000),
      hintBubble: null,
      chatterBubble: null,
      firstLines: cfg.firstLines || null,
      repeatLines: cfg.repeatLines || null,
      invadedLines: cfg.invadedLines || null,
    };
    return npc;
  }

  /** Destrói balões auxiliares de um NPC (chamado em clearDynamicEntities). */
  cleanupNpc(npc) {
    if (!npc?.ai) return;
    this.destroyBubble(npc.ai.hintBubble);
    this.destroyBubble(npc.ai.chatterBubble);
    npc.ai.hintBubble = null;
    npc.ai.chatterBubble = null;
    npc.ai.socialPartner = null;
  }

  destroyBubble(b) {
    if (!b) return;
    this.scene.tweens?.killTweensOf?.(b.container);
    b.container?.destroy?.();
  }

  /** Cria um mini-balão flutuante 16/32-bit acima da cabeça do NPC. */
  createBubble(x, y, text, color = '#ffffff', bgColor = 0x0d1222) {
    const container = this.scene.add.container(x, y).setDepth(computeEntityDepth(y + 40, 0, 20));
    const w = Math.max(16, text.length * 5 + 8);
    const bg = this.scene.add.rectangle(0, 0, w, 12, bgColor, 0.88).setStrokeStyle(1, 0x94a3b8, 0.75);
    const tail = this.scene.add.triangle(0, 8, -3, -2, 3, -2, 0, 3, bgColor, 0.88);
    const lbl = this.scene.add.text(0, -1, text, {
      font: 'bold 7px monospace',
      fill: color,
      align: 'center',
    }).setOrigin(0.5);
    container.add([tail, bg, lbl]);
    this.scene.tweens.add({
      targets: container,
      y: y - 3,
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    return { container, baseY: y };
  }

  /** Atualiza a direção visual (facing + animação) de um NPC para encarar (tx, ty). */
  faceToward(npc, tx, ty, walking = false) {
    const spr = npc.sprite;
    if (!spr?.active) return;
    const dx = tx - spr.x;
    const dy = ty - spr.y;
    let dir = 'down';
    if (Math.abs(dx) > Math.abs(dy)) {
      dir = dx < 0 ? 'left' : 'right';
    } else {
      dir = dy < 0 ? 'up' : 'down';
    }
    if (npc.ai) npc.ai.facing = dir;

    if (npc.kind === 'random') {
      const v = npc.variant || 0;
      if (dir === 'left' || dir === 'right') {
        spr.setFlipX(dir === 'left');
        const anim = `npc_random_${v}_side`;
        if (this.scene.anims.exists(anim)) {
          if (walking) spr.play(anim, true);
          else {
            spr.anims.stop();
            spr.setFrame(v * 4 + 2);
          }
        }
      } else {
        spr.setFlipX(false);
        const anim = `npc_random_${v}_down`;
        if (this.scene.anims.exists(anim)) {
          if (walking) spr.play(anim, true);
          else {
            spr.anims.stop();
            spr.setFrame(v * 4);
          }
        }
      }
      return;
    }

    // Story NPCs (32-bit hero/story sheets com 4 direções)
    const key = spr.texture?.key;
    if (!key) return;
    const side = dir === 'left' || dir === 'right';
    spr.setFlipX(dir === 'left');
    const animKey = `${key}_${side ? 'side' : dir}_${walking ? 'walk' : 'idle'}`;
    if (this.scene.anims.exists(animKey) && spr.anims?.currentAnim?.key !== animKey) {
      spr.play(animKey, true);
    }
  }

  /** Verifica se o jogador está olhando aproximadamente na direção do NPC. */
  isPlayerFacingNpc(player, npc) {
    if (!player?.sprite?.active || !npc?.sprite?.active) return false;
    const dx = npc.sprite.x - player.sprite.x;
    const dy = npc.sprite.y - player.sprite.y;
    const f = player.facing || 'down';
    if (f === 'left') return dx < 8 && Math.abs(dy) < 42;
    if (f === 'right') return dx > -8 && Math.abs(dy) < 42;
    if (f === 'up') return dy < 8 && Math.abs(dx) < 42;
    return dy > -8 && Math.abs(dx) < 42;
  }

  /** Entra no estado INTERACTING (pausa chatter e encara o jogador). */
  beginInteraction(npc) {
    if (!npc?.ai) return;
    npc.ai.state = NPC_STATES.INTERACTING;
    if (npc.ai.socialPartner?.ai) {
      npc.ai.socialPartner.ai.socialPartner = null;
      npc.ai.socialPartner.ai.state = NPC_STATES.IDLE;
    }
    npc.ai.socialPartner = null;
    this.destroyBubble(npc.ai.chatterBubble);
    npc.ai.chatterBubble = null;
    this.destroyBubble(npc.ai.hintBubble);
    npc.ai.hintBubble = null;
    if (this.scene.player?.sprite) {
      this.faceToward(npc, this.scene.player.sprite.x, this.scene.player.sprite.y, false);
    }
  }

  /** Sai do estado INTERACTING voltando suavemente para IDLE/PATROL. */
  endInteraction(npc) {
    if (!npc?.ai) return;
    const now = this.scene.time?.now || 0;
    npc.ai.state = NPC_STATES.IDLE;
    npc.ai.stateUntil = now + 900 + Math.floor(Math.random() * 1400);
    npc.ai.blockedMs = 0;
    npc.ai.sidestepTarget = null;
  }

  /**
   * Resolve diálogos contextuais por estado/progresso:
   *  1. Durante invasão (`prologueCompleted && !chapter1Complete`): usa `invadedLines` se existir
   *  2. Primeira conversa: `firstLines` ou `lines`
   *  3. Conversas repetidas: `repeatLines` (se existir) ou fallback contextual curto
   */
  resolveDialogue(npc, saveState) {
    const ai = npc.ai || {};
    const flags = saveState?.flags || {};
    const isInvaded = Boolean(flags.prologueCompleted && !flags.chapter1Complete);
    const prevCount = this.talkedCounts.get(npc.id) || 0;
    this.talkedCounts.set(npc.id, prevCount + 1);

    if (isInvaded && Array.isArray(ai.invadedLines) && ai.invadedLines.length > 0) {
      return ai.invadedLines;
    }
    if (prevCount === 0 && Array.isArray(ai.firstLines) && ai.firstLines.length > 0) {
      return ai.firstLines;
    }
    if (prevCount > 0 && Array.isArray(ai.repeatLines) && ai.repeatLines.length > 0) {
      return ai.repeatLines;
    }
    return npc.lines || [];
  }

  /** Checa se o ponto (nx, ny) está bloqueado pelo jogador ou por outro NPC. */
  isBlockedByActor(npc, nx, ny, npcs, player) {
    if (player?.sprite?.active) {
      if (Phaser.Math.Distance.Between(nx, ny, player.sprite.x, player.sprite.y) < 18) return true;
    }
    for (let i = 0; i < npcs.length; i += 1) {
      const other = npcs[i];
      if (other === npc || !other.sprite?.active) continue;
      if (Phaser.Math.Distance.Between(nx, ny, other.sprite.x, other.sprite.y) < 17) return true;
    }
    return false;
  }

  /** Loop principal de atualização por frame de todos os NPCs da cena. */
  update(time, delta, npcs, player, dialogOpen = false) {
    if (!Array.isArray(npcs) || npcs.length === 0) return;
    const dt = Math.min(0.05, (delta || 16) / 1000);
    const pSpr = player?.sprite;

    for (let i = 0; i < npcs.length; i += 1) {
      const npc = npcs[i];
      if (!npc?.sprite?.active) continue;
      if (!npc.ai) this.attach(npc);
      const ai = npc.ai;

      // Sincroniza Y-sorting e sombra no chão
      syncEntityDepth(npc.sprite);
      if (npc.shadow?.active) {
        npc.shadow.setPosition(npc.sprite.x, npc.sprite.y + 1);
        npc.shadow.setDepth(computeEntityDepth(npc.sprite.y, 0, -2));
      }

      // Atualiza posição de balões ativos
      const bubbleY = npc.sprite.y - 38;
      if (ai.hintBubble?.container?.active) {
        ai.hintBubble.container.x = npc.sprite.x;
        ai.hintBubble.container.setDepth(computeEntityDepth(npc.sprite.y, 0, 22));
      }
      if (ai.chatterBubble?.container?.active) {
        ai.chatterBubble.container.x = npc.sprite.x;
        ai.chatterBubble.container.setDepth(computeEntityDepth(npc.sprite.y, 0, 21));
      }

      if (ai.state === NPC_STATES.INTERACTING || dialogOpen) {
        if (ai.hintBubble) {
          this.destroyBubble(ai.hintBubble);
          ai.hintBubble = null;
        }
        continue;
      }

      // 1) Reação de proximidade & indicador discreto de interação
      const distPlayer = pSpr?.active ? Phaser.Math.Distance.Between(npc.sprite.x, npc.sprite.y, pSpr.x, pSpr.y) : 999;
      const canInteract = npc.kind !== 'deco' && distPlayer <= INTERACT_HINT_RADIUS && this.isPlayerFacingNpc(player, npc);

      if (canInteract && !ai.hintBubble && !npc.badge) {
        ai.hintBubble = this.createBubble(npc.sprite.x, bubbleY, '...', '#5ce1e6', 0x091020);
      } else if ((!canInteract || npc.badge) && ai.hintBubble) {
        this.destroyBubble(ai.hintBubble);
        ai.hintBubble = null;
      }

      // Olhar dinâmico: se o jogador está no raio de percepção e o NPC não está patrulhando longe, vira para encarar
      if (distPlayer <= PERCEPTION_RADIUS && ai.state !== NPC_STATES.PATROL && pSpr?.active) {
        this.faceToward(npc, pSpr.x, pSpr.y, false);
      }

      // NPCs de história / decorativos ficam em IDLE reativo (olham pro jogador + chatter ocasional)
      if (npc.kind !== 'random') continue;

      // 2) Máquina de Estados Finitos para NPCs aleatórios
      if (ai.state === NPC_STATES.IDLE) {
        if (distPlayer > PERCEPTION_RADIUS && time >= ai.nextSocialCooldownAt) {
          // Procura outro NPC próximo para socializar
          const partner = npcs.find((o) =>
            o !== npc &&
            o.kind === 'random' &&
            o.sprite?.active &&
            o.ai &&
            o.ai.state === NPC_STATES.IDLE &&
            Phaser.Math.Distance.Between(npc.sprite.x, npc.sprite.y, o.sprite.x, o.sprite.y) <= SOCIAL_RADIUS
          );
          if (partner) {
            const dur = 2600 + Math.floor(Math.random() * 2200);
            ai.state = NPC_STATES.SOCIALIZE;
            ai.socialPartner = partner;
            ai.stateUntil = time + dur;
            partner.ai.state = NPC_STATES.SOCIALIZE;
            partner.ai.socialPartner = npc;
            partner.ai.stateUntil = time + dur;
            this.faceToward(npc, partner.sprite.x, partner.sprite.y, false);
            this.faceToward(partner, npc.sprite.x, npc.sprite.y, false);
            this.triggerChatter(npc, bubbleY);
            continue;
          }
        }

        // Ambient chatter solitário ocasional
        if (time >= ai.nextChatterAt && !ai.chatterBubble && !ai.hintBubble) {
          this.triggerChatter(npc, bubbleY);
          ai.nextChatterAt = time + 5500 + Math.floor(Math.random() * 6000);
        }

        // Transição IDLE -> PATROL com tempo aleatório
        if (time >= ai.stateUntil && Array.isArray(npc.patrol) && npc.patrol.length >= 2) {
          ai.state = NPC_STATES.PATROL;
          ai.blockedMs = 0;
          ai.sidestepTarget = null;
        }
      } else if (ai.state === NPC_STATES.SOCIALIZE) {
        if (time >= ai.stateUntil || !ai.socialPartner?.sprite?.active) {
          ai.socialPartner = null;
          ai.state = NPC_STATES.IDLE;
          ai.stateUntil = time + 1200 + Math.floor(Math.random() * 2000);
          ai.nextSocialCooldownAt = time + 6000 + Math.floor(Math.random() * 5000);
        } else if (time >= ai.nextChatterAt && !ai.chatterBubble && !ai.hintBubble) {
          this.triggerChatter(npc, bubbleY);
          ai.nextChatterAt = time + 1800 + Math.floor(Math.random() * 1600);
        }
      } else if (ai.state === NPC_STATES.PATROL) {
        if (!npc.patrol || npc.patrol.length < 2) {
          ai.state = NPC_STATES.IDLE;
          continue;
        }
        const target = ai.sidestepTarget || npc.patrol[npc.patrolIdx || 0];
        const dx = target.x - npc.sprite.x;
        const dy = target.y - npc.sprite.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 3) {
          if (ai.sidestepTarget) {
            ai.sidestepTarget = null;
            ai.blockedMs = 0;
          } else {
            npc.patrolIdx = ((npc.patrolIdx || 0) + 1) % npc.patrol.length;
            ai.state = NPC_STATES.IDLE;
            ai.stateUntil = time + 1100 + Math.floor(Math.random() * 2400);
            this.faceToward(npc, npc.sprite.x, npc.sprite.y + 10, false);
          }
          continue;
        }

        const speed = 28;
        const stepX = (dx / dist) * speed * dt;
        const stepY = (dy / dist) * speed * dt;
        const nextX = npc.sprite.x + stepX;
        const nextY = npc.sprite.y + stepY;

        if (this.isBlockedByActor(npc, nextX, nextY, npcs, player)) {
          ai.blockedMs += delta;
          this.faceToward(npc, nextX, nextY, false);

          if (ai.blockedMs >= BLOCK_THRESHOLD_MS) {
            // Tenta desvio lateral perpendicular leve (20px) validado em piso caminhável
            const perpX = -dy / dist;
            const perpY = dx / dist;
            const sideSign = Math.random() < 0.5 ? 1 : -1;
            const candX = npc.sprite.x + perpX * 22 * sideSign;
            const candY = npc.sprite.y + perpY * 22 * sideSign;
            const safe = this.scene.findSafeWalkablePos ? this.scene.findSafeWalkablePos(candX, candY) : { x: candX, y: candY };
            if (!ai.sidestepTarget && Phaser.Math.Distance.Between(safe.x, safe.y, candX, candY) < 12 && !this.isBlockedByActor(npc, safe.x, safe.y, npcs, player)) {
              ai.sidestepTarget = safe;
              ai.blockedMs = 0;
            } else {
              // Se não houver espaço livre, alterna suavemente para IDLE sem patinar no lugar
              ai.sidestepTarget = null;
              ai.blockedMs = 0;
              ai.state = NPC_STATES.IDLE;
              ai.stateUntil = time + 1500 + Math.floor(Math.random() * 1800);
            }
          }
          continue;
        }

        ai.blockedMs = 0;
        npc.sprite.x = nextX;
        npc.sprite.y = nextY;
        this.faceToward(npc, target.x, target.y, true);
      }
    }
  }

  triggerChatter(npc, y) {
    if (!npc?.ai || npc.ai.chatterBubble) return;
    const icon = CHATTER_ICONS[Math.floor(Math.random() * CHATTER_ICONS.length)];
    const col = icon === '!' ? '#f6e05e' : icon === '♪' ? '#86efac' : '#e2e8f0';
    const bubble = this.createBubble(npc.sprite.x, y, icon, col, 0x111827);
    npc.ai.chatterBubble = bubble;
    this.scene.time.delayedCall(1500, () => {
      if (npc.ai?.chatterBubble === bubble) {
        this.destroyBubble(bubble);
        npc.ai.chatterBubble = null;
      }
    });
  }
}
