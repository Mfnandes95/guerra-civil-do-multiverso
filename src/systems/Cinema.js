import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';

export const wait = (scene, ms) => new Promise((r) => scene.time.delayedCall(ms, r));

/** Barras de cinema + fade de entrada. Devolve a função que as remove. */
export function letterbox(scene, depth = 10500) {
  if (!scene.__cinema) {
    const bars = [-24, GAME_HEIGHT].map((y) => scene.add.rectangle(0, y, GAME_WIDTH, 24, 0x000000)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(depth));
    scene.tweens.add({ targets: bars[0], y: 0, duration: 280, ease: 'Sine.out' });
    scene.tweens.add({ targets: bars[1], y: GAME_HEIGHT - 24, duration: 280, ease: 'Sine.out' });
    scene.cameras.main.fadeIn(280, 0, 0, 0);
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
    state.bars.forEach((b) => b.destroy());
    scene.__cinema = null;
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
