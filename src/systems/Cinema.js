import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';

export const wait = (scene, ms) => new Promise((r) => scene.time.delayedCall(ms, r));

/** Barras de cinema unificadas (evita duplicação quando aninhadas). Devolve a função que as remove. */
export function letterbox(scene, depth = 11000) {
  if (!scene.__cinema) {
    scene.setHudVisible?.(false);
    const bars = [-22, GAME_HEIGHT].map((y) => scene.add.rectangle(0, y, GAME_WIDTH, 22, 0x000000)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(depth));
    scene.tweens.add({ targets: bars[0], y: 0, duration: 240, ease: 'Sine.out' });
    scene.tweens.add({ targets: bars[1], y: GAME_HEIGHT - 22, duration: 240, ease: 'Sine.out' });
    scene.__cinema = { count: 0, bars };
    const state = scene.__cinema;
    scene.events.once('shutdown', () => { if (scene.__cinema === state) scene.__cinema = null; });
  }
  const state = scene.__cinema;
  state.count += 1;
  return () => {
    if (scene.__cinema !== state) return;
    state.count -= 1;
    if (state.count > 0) return;
    scene.__cinema = null;
    return new Promise((resolve) => {
      if (!scene.tweens || !state.bars[0]?.active) {
        state.bars.forEach((b) => b?.destroy?.());
        scene.setHudVisible?.(true);
        resolve();
        return;
      }
      scene.tweens.add({ targets: state.bars[0], y: -22, duration: 200 });
      scene.tweens.add({
        targets: state.bars[1],
        y: GAME_HEIGHT,
        duration: 200,
        onComplete: () => {
          state.bars.forEach((b) => b?.destroy?.());
          scene.setHudVisible?.(true);
          resolve();
        },
      });
    });
  };
}

/** Aplica a moldura de cinema a cada cutscene listada. */
export function wrapCutscenes(target, names) {
  names.forEach((name) => {
    const original = target[name];
    if (!original) return;
    target[name] = async function cinematic(...args) {
      const off = letterbox(args[0]?.add ? args[0] : this);
      try {
        return await original.apply(this, args);
      } finally {
        off();
      }
    };
  });
}

export function label(scene, y, text, color, depth) {
  return scene.add.bitmapText(GAME_WIDTH / 2, y, 'snes', text, 8)
    .setOrigin(0.5).setTint(color).setScrollFactor(0).setDepth(depth);
}

/** Cartela em tela preta, com entrada e saída suaves. */
export async function titleCard(scene, title, subtitle = '', color = 0xffd24d) {
  const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000)
    .setOrigin(0, 0).setScrollFactor(0).setDepth(11500);
  const objs = [bg, label(scene, 108, title, color, 11501), label(scene, 126, subtitle, 0xc8cde0, 11501)];
  objs.forEach((o) => o.setAlpha(0));
  scene.tweens.add({ targets: objs, alpha: 1, duration: 450 });
  await wait(scene, 2200);
  scene.tweens.add({ targets: objs, alpha: 0, duration: 450 });
  await wait(scene, 480);
  objs.forEach((o) => o.destroy());
}
