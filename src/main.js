/**
 * Ponto de entrada de "Guerra Civil do Multiverso" — Demo SNES (Phaser 3).
 * Configura resolução nativa 320x240 (4:3), filtro pixelArt: true,
 * suporte a controles Xbox 360 e registro de cenas (Top-Down Action RPG).
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from './data/palette.js';
import { GamepadSystem } from './systems/GamepadSystem.js';
import { InputDevice } from './systems/InputDevice.js';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { CharacterSelectScene } from './scenes/CharacterSelectScene.js';
import { ControlsScene } from './scenes/ControlsScene.js';
import { SescExploreScene } from './scenes/SescExploreScene.js';
import { Cap2GrimorioScene } from './scenes/Cap2GrimorioScene.js';
import { Cap3FeScene } from './scenes/Cap3FeScene.js';
import { Ep2AcrelandiaScene } from './scenes/Ep2AcrelandiaScene.js';
import { Ep3AranhaversoScene } from './scenes/Ep3AranhaversoScene.js';
import { Ep3CanionTeiasScene } from './scenes/Ep3CanionTeiasScene.js';
import { Ep4SantinaScene } from './scenes/Ep4SantinaScene.js';
import { Ep5UltimoDiaScene } from './scenes/Ep5UltimoDiaScene.js';
import { DlcAceAsheEp1Scene } from './scenes/DlcAceAsheEp1Scene.js';

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game-container',
  backgroundColor: PALETTE.BLACK,
  pixelArt: true,
  antialias: false,
  antialiasGL: false,
  roundPixels: true,
  render: {
    pixelArt: true,
    antialias: false,
    antialiasGL: false,
    roundPixels: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: false,
  },
  input: {
    activePointers: 4,
  },
  fps: {
    target: 60,
    smoothStep: true,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    autoRound: true,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [
    BootScene,
    TitleScene,
    CharacterSelectScene,
    ControlsScene,
    SescExploreScene,
    Cap2GrimorioScene,
    Cap3FeScene,
    Ep2AcrelandiaScene,
    Ep3AranhaversoScene,
    Ep3CanionTeiasScene,
    Ep4SantinaScene,
    Ep5UltimoDiaScene,
    DlcAceAsheEp1Scene,
  ],
};

window.addEventListener('load', () => {
  const game = new Phaser.Game(config);
  GamepadSystem.attachToGame(game);
  InputDevice.attach(game);
  window.__GCM_GAME__ = game;

  // Pausa/retoma áudio WebAudio quando o app Android vai para segundo plano
  document.addEventListener('visibilitychange', () => {
    const ctx = game.sound?.context;
    if (!ctx) return;
    if (document.hidden) {
      if (ctx.state === 'running') ctx.suspend().catch(() => {});
    } else if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  });
});
