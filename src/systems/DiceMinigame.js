/**
 * DiceMinigame: Minigame rápido de D20 com Andrey na Mesa de Jogos (Área Coberta).
 * Andrey narra uma cena absurda onde um goblin rouba um ônibus circular!
 * Recompensa: Item "Dado da Sorte" (+5% de chance de crítico).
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
      let busHp = 34;
      let playerHp = 30;
      let defending = false;
      let busy = false;
      const objs = [];

      const backdrop = scene.add
        .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.82)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(11800)
        .setInteractive();
      objs.push(backdrop);

      const ox = Math.round((GAME_WIDTH - 320) / 2);
      const panel = UIBuilder.drawPanel(scene, 16 + ox, 16, 288, 208, {
        borderColor: PALETTE.CYAN,
        depth: 11801,
      });
      objs.push(panel);

      objs.push(
        UIBuilder.createText(scene, centerX(), 25, 'CAMPANHA DO ANDREY: O GOBLIN DO ÔNIBUS!', {
          color: PALETTE.BRIGHT_GOLD,
          originX: 0.5,
          depth: 11803,
        })
      );

      const narrationTxt = UIBuilder.createText(
        scene,
        centerX(),
        39,
        'Andrey: "Um goblin de boné roubou o ônibus 402!"',
        {
          color: PALETTE.SKY_HORIZON,
          originX: 0.5,
          depth: 11803,
        }
      );
      objs.push(narrationTxt);

      const turnTxt = UIBuilder.createText(scene, centerX(), 52, 'RODADA 1 / 3', {
        color: PALETTE.CYAN,
        originX: 0.5,
        depth: 11803,
      });
      objs.push(turnTxt);

      // Goblin Motorista & Ônibus 16-bit
      const busGfx = scene.add.graphics().setScrollFactor(0).setDepth(11804);
      busGfx.fillStyle(0xe6a119, 1);
      busGfx.fillRect(58 + ox, 72, 62, 26);
      busGfx.fillStyle(0x8be9fd, 1);
      busGfx.fillRect(64 + ox, 76, 14, 10);
      busGfx.fillRect(82 + ox, 76, 14, 10);
      busGfx.fillRect(100 + ox, 76, 16, 10);
      busGfx.fillStyle(0x5ec248, 1);
      busGfx.fillRect(104 + ox, 78, 8, 8); // Goblin no volante!
      busGfx.fillStyle(0x181a33, 1);
      busGfx.fillCircle(72 + ox, 98, 5);
      busGfx.fillCircle(106 + ox, 98, 5);
      objs.push(busGfx);

      const barsGfx = scene.add.graphics().setScrollFactor(0).setDepth(11803);
      objs.push(barsGfx);

      const enemyHpTxt = UIBuilder.createText(scene, 90 + ox, 114, 'Goblin Bus: 34', {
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

      const diceBox = UIBuilder.drawPanel(scene, 198 + ox, 62, 56, 42, {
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

      const logTxt = UIBuilder.createText(scene, centerX(), 130, 'Role o D20 para parar o ônibus roubado!', {
        color: PALETTE.WHITE,
        originX: 0.5,
        depth: 11804,
      });
      objs.push(logTxt);

      const refreshBars = () => {
        barsGfx.clear();
        UIBuilder.drawBar(barsGfx, 46 + ox, 106, 88, 6, busHp / 34, PALETTE.BRIGHT_RED);
        UIBuilder.drawBar(barsGfx, 182 + ox, 106, 88, 6, playerHp / 30, PALETTE.BRIGHT_GREEN);
        enemyHpTxt.setText(`Goblin Bus: ${Math.max(0, busHp)}`);
        playerHpTxt.setText(`Lima HP: ${Math.max(0, playerHp)}`);
        turnTxt.setText(`RODADA ${Math.min(turn, maxTurns)} / ${maxTurns}`);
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
            delay: 50,
            repeat: 7,
            callback: () => {
              ticks += 1;
              d20Txt.setText(String(Phaser.Math.Between(1, 20))).setTint(PALETTE.WHITE);
              if (ticks >= 8) {
                const finalRoll = Phaser.Math.Between(9, 20);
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
        if (actionId === 'tire') {
          const dmg = roll >= 16 ? 19 : 14;
          busHp = Math.max(0, busHp - dmg);
          narrationTxt.setText('Andrey: "Você desenhou uma lombada gigante!"');
          logTxt.setText(`D20=${roll}! O ônibus derrapou (-${dmg} HP)!`).setTint(PALETTE.BRIGHT_GOLD);
          AudioSystem.playSlash(scene);
        } else if (actionId === 'cord') {
          const dmg = roll >= 14 ? 22 : 16;
          busHp = Math.max(0, busHp - dmg);
          narrationTxt.setText('Andrey: "Você puxou a cordinha da parada!"');
          logTxt.setText(`D20=${roll}! Crítico moral no Goblin (-${dmg} HP)!`).setTint(PALETTE.LIME);
          AudioSystem.playHeavy(scene);
        } else {
          defending = true;
          const counter = 12;
          busHp = Math.max(0, busHp - counter);
          narrationTxt.setText('Andrey: "Você mostrou o cartão estudantil!"');
          logTxt.setText(`D20=${roll}! Goblin confuso na catraca (-${counter} HP)!`).setTint(PALETTE.CYAN);
          AudioSystem.playParry(scene);
        }

        refreshBars();
        await new Promise((r) => scene.time.delayedCall(700, r));

        if (busHp <= 0) {
          narrationTxt.setText('Andrey: "O Goblin estacionou e pediu desculpas!"');
          logTxt.setText('Vitória! Ganhou o Dado da Sorte (+5% Crítico)!').setTint(PALETTE.LIME);
          AudioSystem.playSave(scene);
          await new Promise((r) => scene.time.delayedCall(1100, r));
          cleanup(true);
          return;
        }

        const eDmg = defending ? 3 : 7;
        playerHp = Math.max(0, playerHp - eDmg);
        narrationTxt.setText('Andrey: "O Goblin deu cavalo-de-pau na rotatória!"');
        logTxt.setText(`Buzinaço arcano! (-${eDmg} HP)`).setTint(PALETTE.BRIGHT_RED);
        AudioSystem.playHit(scene);
        refreshBars();
        await new Promise((r) => scene.time.delayedCall(650, r));

        turn += 1;
        if (turn > maxTurns || playerHp <= 0) {
          narrationTxt.setText('Andrey: "A probabilidade do caos é linda!"');
          logTxt.setText('Toma o Dado da Sorte (+5% Crítico) pela sessão!').setTint(PALETTE.BRIGHT_GOLD);
          AudioSystem.playSave(scene);
          await new Promise((r) => scene.time.delayedCall(1000, r));
          cleanup(true);
          return;
        }

        refreshBars();
        logTxt.setText('Sua vez! Escolha sua ação no RPG:').setTint(PALETTE.WHITE);
        menu.setActive(true);
        busy = false;
      };

      menu = UIBuilder.createMenu(
        scene,
        [
          { id: 'cord', label: 'PUXAR CORDINHA DO PONTO', enabled: true },
          { id: 'tire', label: 'DESENHAR LOMBADA ARCANA', enabled: true },
          { id: 'card', label: 'MOSTRAR CARTEIRINHA SESC', enabled: true },
        ],
        {
          startX: 66 + ox,
          startY: 150,
          spacingY: 18,
          hitWidth: 196,
          depth: 11808,
          onSelect: (opt) => handleAction(opt.id),
        }
      );
    });
  },
};
