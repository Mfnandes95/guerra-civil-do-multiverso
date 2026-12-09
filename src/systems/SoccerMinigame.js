/**
 * SoccerMinigame: Minigame de Futebol de 60 segundos na Quadra Poliesportiva (Cena 3 — Encontro 4).
 * - Controles: Andar (WASD/Setas), Passar [Z], Chutar [X], Desarme/Sprint [C].
 * - Acerola erra quase todos os passes mas derruba os cones com força!
 * - Jason Krueger comemora até cobrança de lateral!
 * - Marya assiste da arquibancada de fones de ouvido.
 * - Recompensa: 1x Isotônico Energético.
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from './AudioSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';
import { Ep1SpriteGenerator } from './Ep1SpriteGenerator.js';

const COURT = { minX: 44, maxX: 372, minY: 74, maxY: 214, goalTop: 96, goalBot: 178 };

export const SoccerMinigame = {
  run(scene, player, keys) {
    return new Promise((resolve) => {
      Ep1SpriteGenerator.ensureAll(scene);
      scene.inMinigame = true;
      scene.setHudVisible?.(false);
      AudioSystem.playWhistle(scene);

      let scoreHome = 0;
      let scoreAway = 0;
      let remainingMs = 60000; // 60 segundos exatos conforme o GDD/Roteiro
      let resetLockUntil = scene.time.now + 650;
      let oppKickCooldownUntil = 0;
      let nextAcerolaChaosAt = scene.time.now + 2400;
      let nextJasonCheerAt = scene.time.now + 4200;

      const hudPanel = UIBuilder.drawPanel(scene, centerX() - 126, 4, 252, 30, {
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
      const tipPanel = UIBuilder.drawPanel(scene, centerX() - 156, 220, 312, 16, {
        borderColor: PALETTE.CYAN,
        depth: 11000,
      });
      const tipTxt = UIBuilder.createText(
        scene,
        centerX(),
        224,
        'WASD:Andar  Z:Passar  X:Chutar  C:Arrancada  [ESC:Encerrar]',
        { color: PALETTE.CREAM, originX: 0.5, depth: 11002 }
      );

      player.sprite.setPosition(168, 144);
      player.sprite.body.setVelocity(0, 0);

      // Bola física
      const ball = scene.physics.add
        .sprite(208, 144, 'props_objects', 12)
        .setDepth(145)
        .setCollideWorldBounds(true);
      ball.body.setCircle(5, 3, 3);
      ball.body.setBounce(0.78, 0.78);
      ball.body.setDrag(105, 105);
      ball.body.setMaxSpeed(290);

      // Cones laranjas na quadra para o Acerola derrubar na bicuda!
      const cones = [
        { x: 116, y: 84 },
        { x: 208, y: 82 },
        { x: 298, y: 84 },
        { x: 146, y: 204 },
        { x: 268, y: 204 },
      ].map((pt) => {
        const g = scene.add.graphics().setDepth(pt.y);
        g.fillStyle(PALETTE.ORANGE, 1);
        g.fillTriangle(0, -10, -5, 2, 5, 2);
        g.lineStyle(1, PALETTE.WHITE, 0.9);
        g.lineBetween(-3, -3, 3, -3);
        g.setPosition(pt.x, pt.y);
        g.fallen = false;
        return g;
      });

      // Amigos na quadra: Acerola (caótico), Jason Krueger (empolgado) e Marya (na arquibancada de fones)
      const acerola = scene.add.sprite(198, 108, 'hero_acerola', 0).setOrigin(0.5, 0.85);
      const jason = scene.add.sprite(224, 180, 'hero_jason', 0).setOrigin(0.5, 0.85);
      const marya = scene.add.sprite(208, 64, 'hero_marya', 0).setOrigin(0.5, 0.85).setDepth(64);

      // Adversários
      const oppGk = scene.add.sprite(360, 142, 'npc_random', 2).setOrigin(0.5, 0.85).setFlipX(true);
      const opp1 = scene.add.sprite(264, 134, 'npc_random', 6).setOrigin(0.5, 0.85).setFlipX(true);
      const opp2 = scene.add.sprite(302, 166, 'npc_random', 10).setOrigin(0.5, 0.85).setFlipX(true);

      const allSprites = [acerola, jason, marya, oppGk, opp1, opp2, ...cones];
      let dashUntil = 0;
      let dashDir = { x: 1, y: 0 };

      const popShout = (spr, text, color) => {
        if (!spr?.active) return;
        const lbl = UIBuilder.createText(scene, spr.x, spr.y - 28, text, {
          color,
          originX: 0.5,
          depth: 10900,
          scrollFactor: 1,
        });
        scene.tweens.add({
          targets: [lbl.main, lbl.shadow].filter(Boolean),
          y: '-=12',
          alpha: 0,
          duration: 850,
          onComplete: () => lbl.destroy(),
        });
      };

      const refreshScore = () => {
        const secs = Math.max(0, Math.ceil(remainingMs / 1000));
        scoreTxt.setText(`ESQUADRÃO LIMA ${scoreHome} x ${scoreAway} TURMA B`);
        clockTxt.setText(`PELADA NO SESC — ${secs}s`);
      };
      refreshScore();

      const resetKickoff = () => {
        ball.setPosition(208, 144);
        ball.body.setVelocity(0, 0);
        player.sprite.setPosition(168, 144);
        acerola.setPosition(200, 108);
        jason.setPosition(216, 182);
        opp1.setPosition(264, 134);
        opp2.setPosition(302, 166);
        resetLockUntil = scene.time.now + 650;
      };

      let finished = false;
      const finishMatch = () => {
        if (finished) return;
        finished = true;
        scene.events.off('update', onUpdate);
        scene.input?.keyboard?.off('keydown-ESC', onEsc);
        ball.destroy();
        allSprites.forEach((s) => s?.destroy?.());
        hudPanel.destroy();
        scoreTxt.destroy();
        clockTxt.destroy();
        tipPanel.destroy();
        tipTxt.destroy();
        AudioSystem.playWhistle(scene);
        scene.inMinigame = false;
        scene.setHudVisible?.(true);
        resolve({ won: scoreHome >= scoreAway, scoreHome, scoreAway });
      };

      const onEsc = () => finishMatch();
      scene.input.keyboard.on('keydown-ESC', onEsc);

      const onUpdate = (time, delta) => {
        if (!scene.sys.isActive() || finished) return;
        const dt = delta / 1000;

        remainingMs -= delta;
        refreshScore();
        if (remainingMs <= 0) {
          finishMatch();
          return;
        }

        // Movimento de Marcelo Lima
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

        if ((Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel')) && time > dashUntil + 300) {
          dashUntil = time + 200;
          const f = player.getFacingVector();
          dashDir = vx !== 0 || vy !== 0 ? { x: vx, y: vy } : { x: f.x, y: f.y };
          AudioSystem.playDodge(scene);
        }

        if (time < dashUntil) {
          const l = Math.max(1, Math.hypot(dashDir.x, dashDir.y));
          player.sprite.body.setVelocity((dashDir.x / l) * 215, (dashDir.y / l) * 215);
        } else if (vx !== 0 || vy !== 0) {
          const l = Math.hypot(vx, vy);
          player.sprite.body.setVelocity((vx / l) * 124, (vy / l) * 124);
          player.setDirection(Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down'));
          player.playAction('walk');
        } else {
          player.sprite.body.setVelocity(0, 0);
          player.playAction('idle');
        }

        player.sprite.x = Phaser.Math.Clamp(player.sprite.x, COURT.minX, COURT.maxX);
        player.sprite.y = Phaser.Math.Clamp(player.sprite.y, COURT.minY, COURT.maxY);
        player.sprite.setDepth(player.sprite.y);

        // Lateral! Jason Krueger comemora até cobrança de lateral!
        if (ball.y <= COURT.minY + 3 || ball.y >= COURT.maxY - 3) {
          ball.y = Phaser.Math.Clamp(ball.y, COURT.minY + 6, COURT.maxY - 6);
          ball.body.setVelocityY(-ball.body.velocity.y * 0.75);
          if (time >= nextJasonCheerAt) {
            nextJasonCheerAt = time + 2800;
            popShout(jason, 'LATERAL NOSSO! VAMO!!', PALETTE.BRIGHT_GREEN);
          }
        }
        if (ball.x < COURT.minX) {
          ball.x = COURT.minX + 4;
          ball.body.setVelocityX(Math.abs(ball.body.velocity.x) * 0.7);
        }
        if (ball.x > COURT.maxX) {
          ball.x = COURT.maxX - 4;
          ball.body.setVelocityX(-Math.abs(ball.body.velocity.x) * 0.7);
        }

        // Condução, Passe [Z] e Chute [X] do jogador
        const pDist = Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y - 4, ball.x, ball.y);
        if (pDist < 18 && time > resetLockUntil) {
          const f = player.getFacingVector();
          if (Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) {
            const ang = Phaser.Math.Angle.Between(ball.x, ball.y, COURT.maxX, 138 + Phaser.Math.Between(-20, 20));
            ball.body.setVelocity(Math.cos(ang) * 265, Math.sin(ang) * 265);
            AudioSystem.playHeavy(scene);
          } else if (Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('light')) {
            const mate = Math.hypot(jason.x - player.sprite.x, jason.y - player.sprite.y) < 120 ? jason : acerola;
            const ang = Phaser.Math.Angle.Between(ball.x, ball.y, mate.x, mate.y);
            ball.body.setVelocity(Math.cos(ang) * 195, Math.sin(ang) * 195);
            AudioSystem.playDodge(scene);
          } else if (pDist < 13) {
            ball.body.setVelocity(f.x * 135, f.y * 135);
          }
        }

        // IA do Acerola: corre atrás da bola, erra quase todos os passes e derruba os cones com força!
        const acDist = Phaser.Math.Distance.Between(acerola.x, acerola.y, ball.x, ball.y);
        if (acDist > 14) {
          const ang = Phaser.Math.Angle.Between(acerola.x, acerola.y, ball.x, ball.y - 12);
          acerola.x = Phaser.Math.Clamp(acerola.x + Math.cos(ang) * 76 * dt, COURT.minX + 12, COURT.maxX - 16);
          acerola.y = Phaser.Math.Clamp(acerola.y + Math.sin(ang) * 76 * dt, COURT.minY, COURT.maxY);
          acerola.setFlipX(Math.cos(ang) < 0);
        } else if (time >= nextAcerolaChaosAt && time > resetLockUntil) {
          nextAcerolaChaosAt = time + 2600;
          // Passe torto / bicuda aleatória do Acerola!
          const wildAngle = Phaser.Math.FloatBetween(-1.35, 1.35);
          ball.body.setVelocity(Math.cos(wildAngle) * 230, Math.sin(wildAngle) * 230);
          AudioSystem.playHeavy(scene);
          popShout(acerola, 'PASSE TÁTICO!!', PALETTE.ORANGE);
        }
        acerola.setDepth(acerola.y);

        // Acerola (ou a bola chutada por ele) derruba os cones com força!
        cones.forEach((cone) => {
          if (cone.fallen) return;
          const dAc = Phaser.Math.Distance.Between(acerola.x, acerola.y, cone.x, cone.y);
          const dBall = Phaser.Math.Distance.Between(ball.x, ball.y, cone.x, cone.y);
          if (dAc < 16 || (dBall < 14 && ball.body.speed > 130)) {
            cone.fallen = true;
            AudioSystem.playHit(scene);
            popShout(acerola, 'SAI DA FRENTE, CONE!', PALETTE.ORANGE);
            scene.tweens.add({
              targets: cone,
              angle: 85,
              x: cone.x + Phaser.Math.Between(-18, 18),
              y: cone.y + Phaser.Math.Between(-10, 10),
              duration: 240,
            });
          }
        });

        // IA do Jason Krueger: apoia o ataque e comemora!
        const jaTargetX = Phaser.Math.Clamp(ball.x + 22, COURT.minX + 30, COURT.maxX - 30);
        const jaTargetY = Phaser.Math.Clamp(ball.y + 26, COURT.minY + 14, COURT.maxY - 14);
        jason.x += Math.sign(jaTargetX - jason.x) * 68 * dt;
        jason.y += Math.sign(jaTargetY - jason.y) * 68 * dt;
        jason.setDepth(jason.y);
        if (Phaser.Math.Distance.Between(jason.x, jason.y, ball.x, ball.y) < 14 && time > resetLockUntil) {
          const ang = Phaser.Math.Angle.Between(ball.x, ball.y, COURT.maxX, 138);
          ball.body.setVelocity(Math.cos(ang) * 215, Math.sin(ang) * 215);
          popShout(jason, 'OLHA O GOL!', PALETTE.BRIGHT_GREEN);
        }

        // Goleiro e defensores adversários
        oppGk.y = Phaser.Math.Clamp(oppGk.y + Math.sign(ball.y - oppGk.y) * 62 * dt, COURT.goalTop, COURT.goalBot);
        oppGk.setDepth(oppGk.y);
        if (Phaser.Math.Distance.Between(oppGk.x, oppGk.y, ball.x, ball.y) < 14 && ball.x > 344) {
          ball.body.setVelocity(-170, Phaser.Math.Between(-90, 90));
          AudioSystem.playParry(scene);
        }

        [opp1, opp2].forEach((op, idx) => {
          const tx = idx === 0 ? ball.x + 8 : Math.max(220, ball.x + 24);
          const ty = idx === 0 ? ball.y : (ball.y + 140) / 2;
          const ang = Phaser.Math.Angle.Between(op.x, op.y, tx, ty);
          op.x = Phaser.Math.Clamp(op.x + Math.cos(ang) * 62 * dt, COURT.minX + 20, COURT.maxX - 18);
          op.y = Phaser.Math.Clamp(op.y + Math.sin(ang) * 62 * dt, COURT.minY + 8, COURT.maxY - 8);
          op.setDepth(op.y);
          if (time > oppKickCooldownUntil && Phaser.Math.Distance.Between(op.x, op.y, ball.x, ball.y) < 13) {
            oppKickCooldownUntil = time + 950;
            const shotAng = Phaser.Math.Angle.Between(ball.x, ball.y, COURT.minX, 138);
            ball.body.setVelocity(Math.cos(shotAng) * 175, Math.sin(shotAng) * 175);
          }
        });

        // Checagem de Gols
        if (time > resetLockUntil && ball.y >= COURT.goalTop && ball.y <= COURT.goalBot) {
          if (ball.x >= COURT.maxX - 8) {
            scoreHome += 1;
            AudioSystem.playConfirm(scene);
            scene.cameras.main.flash(180, 92, 225, 230);
            popShout(jason, 'GOLAÇOOO!! RECEBA!', PALETTE.BRIGHT_GOLD);
            resetKickoff();
          } else if (ball.x <= COURT.minX + 8) {
            scoreAway += 1;
            AudioSystem.playHit(scene);
            popShout(marya, 'Que defesa horrível, Acerola...', 0x66f0ff);
            resetKickoff();
          }
        }
      };

      scene.events.on('update', onUpdate);
    });
  },
};
