/**
 * DiceMinigame: Minigame de RPG "Dados Táticos" com Andrey na Área Coberta.
 * 3 turnos contra "Sombras de Tinta" com rolagem de D20 animada na tela.
 * Vitória concede o item "Dado de 20 Lados da Sorte" (+10% de chance de crítico).
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { AudioSystem } from './AudioSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

export const DiceMinigame = {
  run(scene) {
    return new Promise((resolve) => {
      scene.inMinigame = true;
      scene.player?.sprite?.body?.setVelocity?.(0, 0);
      let turn = 1;
      const maxTurns = 3;
      let enemyHp = 36;
      let playerHp = 30;
      let defending = false;
      let busy = false;
      const objs = [];

      const backdrop = scene.add
        .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.8)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(11800)
        .setInteractive();
      objs.push(backdrop);

      const ox = Math.round((GAME_WIDTH - 320) / 2);
      const panel = UIBuilder.drawPanel(scene, 24 + ox, 18, 272, 204, {
        borderColor: PALETTE.CYAN,
        depth: 11801,
      });
      objs.push(panel);

      objs.push(
        UIBuilder.createText(scene, centerX(), 28, 'RPG DE MESA: SOMBRAS DE TINTA', {
          color: PALETTE.BRIGHT_GOLD,
          originX: 0.5,
          depth: 11803,
        })
      );

      const turnTxt = UIBuilder.createText(scene, centerX(), 42, 'TURNO 1 / 3', {
        color: PALETTE.CYAN,
        originX: 0.5,
        depth: 11803,
      });
      objs.push(turnTxt);

      // Visores de HP e Dado D20
      const enemySprite = scene.add
        .sprite(92 + ox, 86, 'enemy_eco_tinta', 0)
        .setScale(1.4)
        .setScrollFactor(0)
        .setDepth(11804);
      objs.push(enemySprite);

      const barsGfx = scene.add.graphics().setScrollFactor(0).setDepth(11803);
      objs.push(barsGfx);

      const enemyHpTxt = UIBuilder.createText(scene, 92 + ox, 114, 'Sombra HP: 36', {
        color: PALETTE.BRIGHT_RED,
        originX: 0.5,
        depth: 11804,
      });
      const playerHpTxt = UIBuilder.createText(scene, 226 + ox, 114, 'Lima HP: 30', {
        color: PALETTE.LIME,
        originX: 0.5,
        depth: 11804,
      });
      objs.push(enemyHpTxt, playerHpTxt);

      // Caixa do D20 animado
      const diceBox = UIBuilder.drawPanel(scene, 198 + ox, 62, 56, 44, {
        borderColor: PALETTE.BRIGHT_GOLD,
        depth: 11802,
      });
      objs.push(diceBox);

      const d20Txt = UIBuilder.createText(scene, 226 + ox, 74, 'D20', {
        size: 16,
        color: PALETTE.BRIGHT_GOLD,
        originX: 0.5,
        depth: 11804,
      });
      objs.push(d20Txt);

      const logTxt = UIBuilder.createText(scene, centerX(), 130, 'Escolha sua ação nos dados!', {
        color: PALETTE.WHITE,
        originX: 0.5,
        depth: 11804,
      });
      objs.push(logTxt);

      const refreshBars = () => {
        barsGfx.clear();
        UIBuilder.drawBar(barsGfx, 48 + ox, 106, 88, 6, enemyHp / 36, PALETTE.BRIGHT_RED);
        UIBuilder.drawBar(barsGfx, 182 + ox, 106, 88, 6, playerHp / 30, PALETTE.BRIGHT_GREEN);
        enemyHpTxt.setText(`Sombra HP: ${Math.max(0, enemyHp)}`);
        playerHpTxt.setText(`Lima HP: ${Math.max(0, playerHp)}`);
        turnTxt.setText(`TURNO ${Math.min(turn, maxTurns)} / ${maxTurns}`);
      };
      refreshBars();

      let menu = null;
      const cleanup = (won) => {
        menu?.destroy();
        objs.forEach((o) => o?.destroy?.());
        scene.inMinigame = false;
        resolve({ won });
      };

      const rollD20 = () =>
        new Promise((res) => {
          AudioSystem.playDice(scene);
          let ticks = 0;
          const ev = scene.time.addEvent({
            delay: 55,
            repeat: 7,
            callback: () => {
              ticks += 1;
              const tmp = Phaser.Math.Between(1, 20);
              d20Txt.setText(String(tmp)).setTint(PALETTE.WHITE);
              if (ticks >= 8) {
                const finalRoll = Phaser.Math.Between(7, 20);
                d20Txt
                  .setText(String(finalRoll))
                  .setTint(finalRoll >= 16 ? PALETTE.BRIGHT_GOLD : PALETTE.CYAN);
                res(finalRoll);
              }
            },
          });
          objs.push(ev);
        });

      const handleAction = async (actionId) => {
        if (busy) return;
        busy = true;
        menu.setActive(false);
        defending = false;

        const roll = await rollD20();
        if (actionId === 'attack') {
          const dmg = roll >= 16 ? 18 : roll >= 10 ? 13 : 9;
          enemyHp = Math.max(0, enemyHp - dmg);
          logTxt.setText(`D20=${roll}! Corte causou ${dmg} de dano!`).setTint(PALETTE.BRIGHT_GOLD);
          AudioSystem.playSlash(scene);
        } else if (actionId === 'defend') {
          defending = true;
          const counter = roll >= 12 ? 9 : 5;
          enemyHp = Math.max(0, enemyHp - counter);
          logTxt.setText(`D20=${roll}! Guarda + ${counter} contra-dano!`).setTint(PALETTE.CYAN);
          AudioSystem.playParry(scene);
        } else {
          const dmg = roll >= 13 ? 21 : 14;
          enemyHp = Math.max(0, enemyHp - dmg);
          logTxt.setText(`D20=${roll}! Traço Arcano: ${dmg} dano!`).setTint(PALETTE.LIME);
          AudioSystem.playHeavy(scene);
        }

        refreshBars();
        await new Promise((r) => scene.time.delayedCall(650, r));

        if (enemyHp <= 0) {
          logTxt.setText('Vitória! Ganhou Dado 20 Lados da Sorte!').setTint(PALETTE.LIME);
          AudioSystem.playSave(scene);
          await new Promise((r) => scene.time.delayedCall(1000, r));
          cleanup(true);
          return;
        }

        // Turno da Sombra de Tinta
        const eDmg = defending ? 3 : 8;
        playerHp = Math.max(0, playerHp - eDmg);
        logTxt.setText(`Sombra atacou! (-${eDmg} HP)`).setTint(PALETTE.BRIGHT_RED);
        AudioSystem.playHit(scene);
        refreshBars();
        await new Promise((r) => scene.time.delayedCall(620, r));

        turn += 1;
        if (turn > maxTurns || playerHp <= 0) {
          logTxt.setText('Fim dos 3 turnos! Andrey recolhe os dados.').setTint(PALETTE.ORANGE);
          await new Promise((r) => scene.time.delayedCall(900, r));
          cleanup(false);
          return;
        }

        refreshBars();
        logTxt.setText('Sua vez! Escolha a ação:').setTint(PALETTE.WHITE);
        menu.setActive(true);
        busy = false;
      };

      menu = UIBuilder.createMenu(
        scene,
        [
          { id: 'attack', label: 'ATACAR (Espada)', enabled: true },
          { id: 'defend', label: 'DEFENDER (Contra)', enabled: true },
          { id: 'skill', label: 'USAR HABILIDADE', enabled: true },
        ],
        {
          startX: 94 + ox,
          startY: 152,
          spacingY: 18,
          hitWidth: 148,
          depth: 11808,
          onSelect: (opt) => handleAction(opt.id),
        }
      );
    });
  },
};
