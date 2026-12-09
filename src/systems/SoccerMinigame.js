/**
 * SoccerMinigame: Minigame de Futebol Expandido na Quadra Poliesportiva.
 * Partida de 90 segundos (2 tempos de 45s), começando 1x1.
 * Controles: Mover, Passe [Z/XBox X], Chute Carregado [X/Y], Carrinho/Desarme [C/B].
 * Vitória concede Isotônico Energético e Medalha de Honra do Sesc (+5 Defesa).
 */

import { PALETTE, GAME_WIDTH } from '../data/palette.js';
import { AudioSystem } from './AudioSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

const COURT = { minX: 44, maxX: 372, minY: 74, maxY: 214, goalTop: 94, goalBot: 178 };

export const SoccerMinigame = {
  run(scene, player, keys) {
    return new Promise((resolve) => {
      scene.inMinigame = true;
      scene.setHudVisible?.(false);
      AudioSystem.playWhistle(scene);

      let scoreHome = 1;
      let scoreAway = 1;
      let remainingMs = 30000;
      let halfSwitched = false;
      let resetLockUntil = scene.time.now + 700;
      let oppKickCooldownUntil = 0;

      // Placar estilo SNES no topo
      const hudPanel = UIBuilder.drawPanel(scene, centerX() - 118, 4, 236, 30, {
        borderColor: PALETTE.BRIGHT_GOLD,
        depth: 11000,
      });
      const scoreTxt = UIBuilder.createText(scene, centerX(), 9, '', {
        color: PALETTE.WHITE,
        originX: 0.5,
        depth: 11002,
      });
      const clockTxt = UIBuilder.createText(scene, centerX(), 20, '', {
        color: PALETTE.BRIGHT_GOLD,
        originX: 0.5,
        depth: 11002,
      });
      const tipPanel = UIBuilder.drawPanel(scene, centerX() - 146, 220, 292, 16, {
        borderColor: PALETTE.CYAN,
        depth: 11000,
      });
      const tipTxt = UIBuilder.createText(
        scene,
        centerX(),
        224,
        'Z/XBox X:Passe  X/Y:Chute  C/B:Desarme',
        { color: PALETTE.CREAM, originX: 0.5, depth: 11002 }
      );

      // Posicionar Marcelo Lima no centro da quadra
      player.sprite.setPosition(170, 140);
      player.sprite.body.setVelocity(0, 0);

      // Bola física
      const ball = scene.physics.add
        .sprite(208, 140, 'props_objects', 12)
        .setDepth(140)
        .setCollideWorldBounds(true);
      ball.body.setCircle(5, 3, 3);
      ball.body.setBounce(0.75, 0.75);
      ball.body.setDrag(110, 110);
      ball.body.setMaxSpeed(280);

      // Companheiros: Felipe (gol esq), Vitor (ataque), Marcos (meio)
      const felipe = scene.add.sprite(52, 136, 'npc_felipe', 8).setOrigin(0.5, 0.85);
      const vitor = scene.add.sprite(252, 108, 'npc_vitor', 8).setOrigin(0.5, 0.85);
      const marcos = scene.add.sprite(198, 176, 'npc_marcos', 8).setOrigin(0.5, 0.85);

      // Adversários do outro horário
      const oppGk = scene.add.sprite(362, 136, 'npc_random', 2).setOrigin(0.5, 0.85).setFlipX(true);
      const opp1 = scene.add.sprite(248, 148, 'npc_random', 6).setOrigin(0.5, 0.85).setFlipX(true);
      const opp2 = scene.add.sprite(296, 112, 'npc_random', 10).setOrigin(0.5, 0.85).setFlipX(true);

      const allRunners = [felipe, vitor, marcos, oppGk, opp1, opp2];
      let dashUntil = 0;
      let dashDir = { x: 1, y: 0 };

      const refreshScore = () => {
        const secs = Math.max(0, Math.ceil(remainingMs / 1000));
        scoreTxt.setText(`SESC ${scoreHome} x ${scoreAway} OUTROS`);
        clockTxt.setText(`TEMPO  ${secs}s`);
      };
      refreshScore();

      const resetKickoff = () => {
        ball.setPosition(208, 140);
        ball.body.setVelocity(0, 0);
        player.sprite.setPosition(170, 140);
        vitor.setPosition(240, 108);
        marcos.setPosition(190, 176);
        opp1.setPosition(250, 148);
        opp2.setPosition(296, 112);
        resetLockUntil = scene.time.now + 750;
      };

      const kickBall = (vx, vy) => {
        ball.body.setVelocity(vx, vy);
        AudioSystem.playDodge(scene);
      };

      const finishMatch = () => {
        scene.events.off('update', onUpdate);
        ball.destroy();
        allRunners.forEach((s) => s.destroy());
        hudPanel.destroy();
        scoreTxt.destroy();
        clockTxt.destroy();
        tipPanel.destroy();
        tipTxt.destroy();
        AudioSystem.playWhistle(scene);
        scene.inMinigame = false;
        scene.setHudVisible?.(true);
        resolve({ won: scoreHome > scoreAway, scoreHome, scoreAway });
      };

      const onUpdate = (time, delta) => {
        if (scene.isPaused) return;
        remainingMs -= delta;
        if (!halfSwitched && remainingMs <= 15000) {
          halfSwitched = true;
          AudioSystem.playWhistle(scene);
          UIBuilder.showToast(scene, '15s RESTANTES! Vai pra cima!', PALETTE.BRIGHT_GOLD, 44);
        }

        if (remainingMs <= 0) {
          finishMatch();
          return;
        }
        refreshScore();

        // Movimento do jogador na quadra
        let vx = 0;
        let vy = 0;
        if (keys.left.isDown || keys.a.isDown) vx -= 1;
        if (keys.right.isDown || keys.d.isDown) vx += 1;
        if (keys.up.isDown || keys.w.isDown) vy -= 1;
        if (keys.down.isDown || keys.s.isDown) vy += 1;
        if (vx === 0 && vy === 0) {
          const pv = GamepadSystem.getMoveVector();
          vx = pv.x;
          vy = pv.y;
        }

        if (time < dashUntil) {
          player.sprite.body.setVelocity(dashDir.x * 230, dashDir.y * 230);
        } else if (vx !== 0 || vy !== 0) {
          const len = Math.hypot(vx, vy);
          player.sprite.body.setVelocity((vx / len) * 140, (vy / len) * 140);
          if (Math.abs(vx) > Math.abs(vy)) player.setDirection(vx < 0 ? 'left' : 'right');
          else player.setDirection(vy < 0 ? 'up' : 'down');
          player.playAction('walk');
        } else {
          player.sprite.body.setVelocity(0, 0);
          player.playAction('idle');
        }
        player.sprite.setDepth(player.sprite.y);

        // Limitar bola dentro da quadra (exceto na boca dos gols)
        if (ball.y < COURT.minY) {
          ball.y = COURT.minY;
          ball.body.velocity.y *= -0.8;
        } else if (ball.y > COURT.maxY) {
          ball.y = COURT.maxY;
          ball.body.velocity.y *= -0.8;
        }

        const inGoalY = ball.y >= COURT.goalTop && ball.y <= COURT.goalBot;
        if (ball.x < COURT.minX && !inGoalY) {
          ball.x = COURT.minX;
          ball.body.velocity.x *= -0.8;
        } else if (ball.x > COURT.maxX && !inGoalY) {
          ball.x = COURT.maxX;
          ball.body.velocity.x *= -0.8;
        }

        // Checar gol!
        if (time > resetLockUntil) {
          if (ball.x >= COURT.maxX + 4 && inGoalY) {
            scoreHome += 1;
            AudioSystem.playConfirm(scene);
            scene.cameras.main.flash(180, 92, 225, 230);
            UIBuilder.showToast(scene, 'GOOOOL DO SESC!', PALETTE.LIME, 44);
            resetKickoff();
            return;
          }
          if (ball.x <= COURT.minX - 4 && inGoalY) {
            scoreAway += 1;
            AudioSystem.playCancel(scene);
            UIBuilder.showToast(scene, 'Gol do outro horário!', PALETTE.BRIGHT_RED, 44);
            resetKickoff();
            return;
          }
        }

        // Condução natural ao encostar na bola (controle suave e preciso)
        const distPlayerBall = Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y - 4, ball.x, ball.y);
        if (distPlayerBall < 19 && time > resetLockUntil) {
          const pushX = (ball.x - player.sprite.x) * 5.2 + player.sprite.body.velocity.x * 1.05;
          const pushY = (ball.y - (player.sprite.y - 4)) * 5.2 + player.sprite.body.velocity.y * 1.05;
          ball.body.setVelocity(pushX, pushY);
        }

        // Botões do futebol: Z Passe, X Chute Carregado, C Desarme
        if (Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('light')) {
          if (distPlayerBall < 32) {
            const target = vitor.x > marcos.x ? vitor : marcos;
            const ang = Phaser.Math.Angle.Between(ball.x, ball.y, target.x, target.y);
            kickBall(Math.cos(ang) * 215, Math.sin(ang) * 215);
          }
        } else if (Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) {
          if (distPlayerBall < 36) {
            // Mira inteligente no canto oposto ao goleiro adversário!
            const aimY = oppGk.y > 136 ? 108 : 164;
            const ang = Phaser.Math.Angle.Between(ball.x, ball.y, 378, aimY);
            kickBall(Math.cos(ang) * 310, Math.sin(ang) * 310);
            GamepadSystem.rumble(0.4, 80);
          }
        } else if (Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel')) {
          if (time > dashUntil + 200) {
            dashUntil = time + 170;
            const len = Math.hypot(vx, vy);
            if (len > 0) dashDir = { x: vx / len, y: vy / len };
            else dashDir = player.getFacingVector();
            AudioSystem.playDodge(scene);
            if (distPlayerBall < 30) {
              kickBall(dashDir.x * 195, dashDir.y * 195);
            }
          }
        }

        // IA simples para Felipe (goleiro), Vitor/Marcos e Adversários
        const dtSec = delta / 1000;
        const moveToward = (sp, tx, ty, spd) => {
          const d = Phaser.Math.Distance.Between(sp.x, sp.y, tx, ty);
          if (d > 2) {
            sp.x += ((tx - sp.x) / d) * spd * dtSec;
            sp.y += ((ty - sp.y) / d) * spd * dtSec;
            sp.setFlipX(tx < sp.x);
          }
          sp.setDepth(sp.y);
        };

        // Goleiros acompanham Y da bola (Felipe muito mais seguro; goleiro rival mais vulnerável)
        moveToward(felipe, 54, Phaser.Math.Clamp(ball.y, COURT.goalTop + 6, COURT.goalBot - 6), 128);
        moveToward(oppGk, 362, Phaser.Math.Clamp(ball.y, COURT.goalTop + 10, COURT.goalBot - 10), 50);

        if (Phaser.Math.Distance.Between(felipe.x, felipe.y, ball.x, ball.y) < 22) {
          kickBall(230, Phaser.Math.Between(-65, 65));
        }
        if (Phaser.Math.Distance.Between(oppGk.x, oppGk.y, ball.x, ball.y) < 12) {
          kickBall(-145, Phaser.Math.Between(-60, 60));
        }

        // Vitor e Marcos apoiam ataque
        moveToward(vitor, Math.min(344, Math.max(175, ball.x + 32)), Math.max(85, ball.y - 22), 86);
        moveToward(marcos, Math.min(320, Math.max(130, ball.x - 10)), Math.min(200, ball.y + 24), 80);
        if (Phaser.Math.Distance.Between(vitor.x, vitor.y, ball.x, ball.y) < 17 && time > resetLockUntil) {
          const aimY = oppGk.y > 136 ? 108 : 164;
          const ang = Phaser.Math.Angle.Between(ball.x, ball.y, 378, aimY);
          kickBall(Math.cos(ang) * 255, Math.sin(ang) * 255);
        }

        // Adversários perseguem a bola com menos pressão e chutes mais fracos
        moveToward(opp1, ball.x + 12, ball.y, 48);
        moveToward(opp2, Math.max(210, ball.x + 42), Phaser.Math.Clamp(ball.y + 18, 84, 200), 44);
        [opp1, opp2].forEach((opp) => {
          if (
            Phaser.Math.Distance.Between(opp.x, opp.y, ball.x, ball.y) < 13 &&
            time > resetLockUntil &&
            time > oppKickCooldownUntil
          ) {
            oppKickCooldownUntil = time + 650;
            const ang = Phaser.Math.Angle.Between(ball.x, ball.y, 40, Phaser.Math.Between(104, 168));
            kickBall(Math.cos(ang) * 125, Math.sin(ang) * 125);
          }
        });

        ball.setDepth(ball.y);
      };

      scene.events.on('update', onUpdate);
      scene.events.once('shutdown', () => {
        scene.events.off('update', onUpdate);
      });
    });
  },
};
