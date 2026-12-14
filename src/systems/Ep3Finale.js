import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { AudioSystem } from './AudioSystem.js';
import { letterbox, label, titleCard, wait } from './Cinema.js';

const HEROES = ['marcelo_lima', 'hero_acerola', 'hero_jason', 'hero_marya', 'hero_alves', 'hero_andrey', 'hero_mv'];
const VARIANTS = ['lima_aranha', 'acerola_manopla', 'jason_holograma', 'marya_energia', 'alves_espada', 'andrey_livro', 'mv_armadura'];

function createStage(scene, color) {
  const objs = [];
  const add = (o, depth = 11010) => { objs.push(o.setScrollFactor(0).setDepth(depth)); return o; };
  add(scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, color).setOrigin(0, 0), 11000);
  const off = letterbox(scene, 11050);
  const destroy = () => { objs.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); }); off(); };
  return { add, destroy };
}

/** Cena 14: aliança, cerco, sacrifício do Boleto. */
export async function playRecruitAndSacrifice(scene, lines) {
  const stage = createStage(scene, 0x0b061a);
  const { add } = stage;
  [150, 110, 70].forEach((r) => add(scene.add.ellipse(160, 128, r * 2, r * 0.6).setStrokeStyle(1, 0x5ce1e6, 0.3), 11001));
  const heroes = HEROES.map((k, i) => add(scene.add.sprite(34 + i * 40, 134, k, 0), 11012));
  const variants = VARIANTS.map((k, i) => add(scene.add.sprite(46 + i * 40, 48, `ep3_boss_${k}`).setAlpha(0)));

  scene.tweens.add({ targets: variants, alpha: 1, duration: 500, delay: scene.tweens.stagger(110) });
  await scene.playScript(lines.slice(0, 1));
  scene.tweens.add({ targets: variants, y: 116, duration: 900, ease: 'Sine.inOut' });
  await scene.playScript(lines.slice(1, 4));

  // Cerco das Aranhas: olhos vermelhos acendem em volta
  AudioSystem.playExplosion(scene);
  scene.cameras.main.shake(500, 0.012);
  const eyes = [];
  for (let i = 0; i < 22; i += 1) {
    const x = 14 + ((i * 67) % 292);
    const y = 30 + ((i * 29) % 62);
    [0, 6].forEach((dx) => eyes.push(add(scene.add.rectangle(x + dx, y, 3, 2, 0xff3355).setAlpha(0), 11005)));
  }
  scene.tweens.add({ targets: eyes, alpha: 1, duration: 160, delay: scene.tweens.stagger(30) });
  const portal = [34, 24, 14].map((r, i) => add(scene.add.ellipse(282, 100, r, r * 1.6)
    .setStrokeStyle(3, i % 2 ? 0xd080ff : 0x5ce1e6).setScale(0)));
  scene.tweens.add({ targets: portal, scale: 1.3, duration: 600, ease: 'Back.out' });
  scene.tweens.add({ targets: portal, alpha: 0.5, duration: 260, yoyo: true, repeat: -1, delay: 620 });
  await scene.playScript(lines.slice(4, 5));

  // Boleto estica os braços e vira a barreira
  const boleto = add(scene.add.sprite(-12, 92, 'hero_boleto', 0).setScale(1.5), 11020);
  scene.tweens.add({ targets: boleto, x: 72, duration: 420 });
  await wait(scene, 450);
  const arms = [-1, 1].map((side) => add(scene.add.rectangle(72, 92, 100, 5, 0x9dff57).setOrigin(side < 0 ? 1 : 0, 0.5).setScale(0, 1), 11018));
  AudioSystem.playHeavy(scene);
  scene.tweens.add({ targets: arms, scaleX: 1, duration: 380, ease: 'Back.out' });
  await scene.playScript(lines.slice(5, 7));

  [...heroes, ...variants].forEach((s, i) => scene.tweens.add({
    targets: s, x: 282, y: 100, alpha: 0, scale: 0.3, duration: 520, delay: (i % 7) * 140,
  }));
  await wait(scene, 1500);
  await scene.playScript(lines.slice(7, 8));

  AudioSystem.stopMusic?.(scene);
  scene.tweens.add({ targets: portal, scale: 0, duration: 500 });
  scene.tweens.add({ targets: eyes, x: 72, y: 92, duration: 1100, ease: 'Cubic.in' });
  await wait(scene, 1150);
  scene.cameras.main.flash(700, 255, 255, 255);
  [...eyes, ...arms].forEach((o) => o.setVisible(false));
  scene.tweens.add({ targets: boleto, alpha: 0, y: 72, duration: 1600 });
  await wait(scene, 1900);
  await scene.playScript(lines.slice(8));
  await titleCard(scene, 'BOLETO', 'Ficou para trás para os outros passarem.', 0x9dff57);
  stage.destroy();
}

/** Pós-créditos: o observatório do Arquiteto. */
export async function playArchitectPostCredits(scene, lines) {
  await titleCard(scene, 'CENA PÓS-CRÉDITOS', 'Observatório do Arquiteto', 0xd080ff);
  const stage = createStage(scene, 0x07040f);
  const { add } = stage;
  const screens = [];
  for (let i = 0; i < 12; i += 1) {
    const s = add(scene.add.rectangle(46 + (i % 6) * 46, 46 + Math.floor(i / 6) * 34, 38, 26, 0x14304a).setStrokeStyle(1, 0x5ce1e6));
    screens.push(s);
    scene.tweens.add({ targets: s, alpha: 0.55, duration: 300 + i * 70, yoyo: true, repeat: -1 });
  }
  const figure = (x, body, eye) => [
    add(scene.add.triangle(x, 130, 0, 70, 24, 0, 48, 70, body), 11020),
    add(scene.add.circle(x, 98, 11, body), 11021),
    add(scene.add.rectangle(x - 4, 98, 4, 2, eye), 11022),
    add(scene.add.rectangle(x + 4, 98, 4, 2, eye), 11022),
  ];
  figure(160, 0x2a1b45, 0xd080ff);
  await wait(scene, 900);

  // As telas estilhaçam (no lugar da antiga legenda em texto)
  AudioSystem.playExplosion(scene);
  scene.cameras.main.shake(400, 0.015);
  screens.forEach((s, i) => {
    scene.tweens.killTweensOf(s);
    s.setVisible(false);
    for (let n = 0; n < 4; n += 1) {
      const shard = add(scene.add.triangle(s.x + n * 9 - 14, s.y, 0, 0, 10, 3, 3, 11, 0x5ce1e6, 0.85), 11015);
      scene.tweens.add({ targets: shard, y: 200, angle: 90 + n * 70, alpha: 0, duration: 900 + ((i + n) % 5) * 130, ease: 'Quad.in' });
    }
  });
  await wait(scene, 900);

  const rest = lines.filter((l) => l.speaker !== 'Sistema');
  const split = rest.findIndex((l) => /Medeiros/.test(l.speaker));
  await scene.playScript(rest.slice(0, split - 1));
  const medeiros = figure(262, 0x4a1020, 0xff3355);
  medeiros.forEach((o) => o.setAlpha(0));
  scene.tweens.add({ targets: medeiros, alpha: 1, duration: 900 });
  await wait(scene, 950);
  await scene.playScript(rest.slice(split - 1));
  await titleCard(scene, 'EPISÓDIO 4', 'A Guerra Civil em Santina');
  stage.destroy();
}
