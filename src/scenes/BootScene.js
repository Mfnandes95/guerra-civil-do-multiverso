/**
 * BootScene: carrega todos os assets 16-bit (fonte bitmap, spritesheets Top-Down,
 * retratos, inimigos, chefe, Dragaozinho, tileset expandido e efeitos sonoros).
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { BaseCharacter } from '../entities/BaseCharacter.js';
import { enforcePixelArtFilters, ensureExtrudedTileset } from '../rendering/TilesetExtruder.js';
import { AUDIO_ASSET_KEYS, MultiverseAudioManager } from '../systems/MultiverseAudioManager.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    this.cameras.main.setBackgroundColor(PALETTE.BLACK);

    const barW = 160;
    const barH = 10;
    const bx = Math.round((GAME_WIDTH - barW) / 2);
    const by = Math.round((GAME_HEIGHT - barH) / 2);

    const frame = this.add.graphics();
    frame.lineStyle(1, PALETTE.WHITE, 1);
    frame.strokeRect(bx, by, barW, barH);

    const fill = this.add.graphics();
    this.load.on('progress', (ratio) => {
      fill.clear();
      fill.fillStyle(PALETTE.CYAN, 1);
      fill.fillRect(bx + 2, by + 2, Math.round((barW - 4) * ratio), barH - 4);
    });

    this.load.bitmapFont('snes', '../assets/fonts/snes_font.png', '../assets/fonts/snes_font.xml');

    // Herói jogável e NPCs 32x32
    this.load.spritesheet('marcelo_lima', '../assets/sprites/marcelo_lima.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('marcelo_vitor', '../assets/sprites/marcelo_vitor.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('marcelo_vitor_pacto', '../assets/sprites/marcelo_vitor_pacto.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('reflexo_sombrio', '../assets/sprites/reflexo_sombrio.png', { frameWidth: 32, frameHeight: 32 });
    [
      'npc_marcelo_vitor',
      'npc_marcelo_alves',
      'npc_andrey',
      'npc_vitor',
      'npc_marcos',
      'npc_felipe',
      'npc_random',
    ].forEach((key) => {
      this.load.spritesheet(key, `../assets/sprites/${key}.png`, { frameWidth: 32, frameHeight: 32 });
    });

    // Inimigos, Chefe 48x48, Dragaozinho 64x32, Retratos & Efeitos (Cap 1 + Cap 2)
    [
      'enemy_fragmento',
      'enemy_eco_tinta',
      'enemy_rascunho',
      'enemy_sentinela',
      'enemy_sussurro',
      'enemy_espectro',
      'enemy_papel_cortante',
    ].forEach((key) => {
      this.load.spritesheet(key, `../assets/sprites/${key}.png`, { frameWidth: 32, frameHeight: 32 });
    });
    this.load.spritesheet('boss_fragmento', '../assets/sprites/boss_fragmento.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('boss_guardiao', '../assets/sprites/boss_guardiao.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('arquiteto_vision', '../assets/sprites/arquiteto_vision.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('dragon_ult', '../assets/sprites/dragon_ult.png', { frameWidth: 64, frameHeight: 32 });
    this.load.spritesheet('portraits', '../assets/sprites/portraits.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('portraits_cap2', '../assets/sprites/portraits_cap2.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('combat_fx', '../assets/sprites/combat_fx.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('cap2_fx', '../assets/sprites/cap2_fx.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('props_objects', '../assets/sprites/props_objects.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('cap2_props', '../assets/sprites/cap2_props.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('ui_icons', '../assets/sprites/ui_icons.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('portrait_locked', '../assets/sprites/portrait_locked.png');

    // Tilesets e camadas parallax
    this.load.image('bg_title_sesc', '../assets/tilesets/bg_title_resenhex.jpg');
    // Cenários ilustrados 800px otimizados do Episódio 1 (~945 KB ao todo, mesmo padrão do Ep. 2)
    this.load.image('bg_sesc_patio', '../assets/tilesets/bg_sesc_patio.jpg');
    this.load.image('bg_sesc_norte_jardim', '../assets/tilesets/bg_sesc_norte_jardim.jpg');
    this.load.image('bg_horta_sesc', '../assets/tilesets/bg_horta_sesc.jpg');
    this.load.image('bg_capela_patio', '../assets/tilesets/bg_capela_patio.jpg');
    this.load.image('bg_biblioteca_sesc', '../assets/tilesets/bg_biblioteca_sesc.jpg');
    this.load.image('bg_quadra_sesc', '../assets/tilesets/bg_quadra_sesc.jpg');
    this.load.image('bg_piscina_sesc', '../assets/tilesets/bg_piscina_sesc.jpg');
    this.load.image('bg_sala_aula', '../assets/tilesets/bg_sala_aula.jpg');
    this.load.image('bg_area_coberta', '../assets/tilesets/bg_area_coberta.jpg');
    this.load.image('bg_corredores_bloco_a', '../assets/tilesets/bg_corredores_bloco_a.jpg');
    this.load.image('bg_mapa_sesc', '../assets/tilesets/bg_mapa_sesc.jpg');

    // Cenários dedicados do Episódio 2 (Acrelândia: Cinzas e Estática)
    [
      ['bg_ep2_sesc_colapso', 'sesc_colapso.jpg'],
      ['bg_ep2_praca_central', 'ep2_praca_central.jpg'],
      ['bg_ep2_mercado', 'ep2_mercado.jpg'],
      ['bg_ep2_igreja_velha', 'ep2_igreja_velha.jpg'],
      ['bg_ep2_avenida_comercial', 'ep2_avenida_comercial.jpg'],
      ['bg_ep2_avenida_bloqueada', 'ep2_avenida_bloqueada.jpg'],
      ['bg_ep2_rua_residencial', 'ep2_rua_residencial.jpg'],
      ['bg_ep2_prefeitura', 'ep2_prefeitura.jpg'],
      ['bg_ep2_gerador_oeste', 'ep2_gerador_oeste.jpg'],
      ['bg_ep2_gerador_leste', 'ep2_gerador_leste.jpg'],
      ['bg_ep2_corredor_vulcanico', 'ep2_corredor_vulcanico.jpg'],
      ['bg_ep2_arena_final', 'ep2_arena_final.jpg'],
      ['bg_ep2_quarto_marcos', 'ep2_quarto_marcos.jpg'],
      ['bg_ep2_hospital', 'ep2_hospital.jpg'],
      ['bg_ep2_caverna', 'ep2_caverna.jpg'],
      ['bg_ep2_delegacia', 'ep2_delegacia.jpg'],
      ['bg_ep2_estacao_onibus', 'ep2_estacao_onibus.jpg'],
      ['bg_ep2_subestacao', 'ep2_subestacao.jpg'],
      ['bg_ep2_escola_velha', 'ep2_escola_velha.jpg'],
      ['bg_ep2_esgoto_mercado', 'ep2_esgoto_mercado.jpg'],
    ].forEach(([key, file]) => {
      this.load.image(key, `../assets/maps/ep2/${file}`);
    });

    // Cenários ilustrados 800x450 otimizados dos Episódios 3, 4 e 5
    [
      'ep3_fronteira_estrada',
      'ep3_perimetro_bombardeio',
      'ep3_porto_dimensional',
      'ep3_canion_teias',
      'ep3c_mirante_teias',
      'ep3c_viaduto_suspenso',
      'ep3c_fenda_refugio',
      'ep3c_pilar_norte',
      'ep3c_pilar_oeste',
      'ep3c_pilar_leste',
      'ep3c_praca_vanguarda',
      'ep3c_rampa_pinaculo',
      'ep3c_pinaculo_teias',
    ].forEach((id) => {
      this.load.image(`bg_${id}`, `../assets/maps/ep3/${id}.jpg`);
    });

    [
      'ep4_portoes_santina',
      'ep4_distrito_central',
      'ep4_ala_leste',
      'ep4_ponte_catacumbas',
      'ep4_catacumbas_santina',
      'ep4_palacio_escadaria',
      'ep4_trono_arquiteto',
    ].forEach((id) => {
      this.load.image(`bg_${id}`, `../assets/maps/ep4/${id}.jpg`);
    });

    [
      'ep5_sesc_catraca',
      'ep5_sesc_quadra',
      'ep5_sesc_biblioteca',
      'ep5_sesc_patio_norte',
      'ep5_sesc_patio_central',
    ].forEach((id) => {
      this.load.image(`bg_${id}`, `../assets/maps/ep5/${id}.jpg`);
    });

    this.load.image('bg_sky', '../assets/tilesets/bg_sky.png');
    this.load.image('bg_sesc_mid', '../assets/tilesets/bg_sesc_mid.png');
    this.load.image('bg_cap2_sky', '../assets/tilesets/bg_cap2_sky.png');
    this.load.image('bg_cap2_mid', '../assets/tilesets/bg_cap2_mid.png');
    this.load.spritesheet('sesc_tiles', '../assets/tilesets/sesc_tiles.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('sesc_topdown', '../assets/tilesets/sesc_topdown.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('sesc_cap2_tiles', '../assets/tilesets/sesc_cap2_tiles.png', { frameWidth: 16, frameHeight: 16 });

    // Efeitos sonoros chiptune 16-bit
    [
      'sfx_cursor',
      'sfx_confirm',
      'sfx_cancel',
      'sfx_save',
      'sfx_slash',
      'sfx_heavy',
      'sfx_dodge',
      'sfx_hit',
      'sfx_door',
      'sfx_talk',
      'sfx_potion',
      'sfx_ultimate',
      'sfx_page',
      'sfx_parry',
      'sfx_explosion',
      'sfx_whistle',
      'sfx_dice',
      'sfx_dragon',
      'sfx_shadow_slash',
      'sfx_pact',
      'sfx_blink',
      'sfx_illusion',
      'sfx_drain',
      'sfx_mirror_break',
      'sfx_chains',
      'sfx_acid',
    ].forEach((sfx) => {
      this.load.audio(sfx, `../assets/sounds/${sfx}.wav`);
    });

    // Carrega apenas o tema principal do título no Boot (rápido); as demais faixas .wav carregam em segundo plano!
    if (!this.cache?.audio?.exists(AUDIO_ASSET_KEYS.DYING_STAR)) {
      this.load.audio(AUDIO_ASSET_KEYS.DYING_STAR, '../assets/audio/Beneath_a_Dying_Star.ogg');
    }
  }

  create() {
    // Garante filtro NEAREST pixel-perfect em todas as texturas e pré-extruda os tilesets 16x16 (zero tile bleeding)
    enforcePixelArtFilters(this);
    // Usa filtro LINEAR nos cenários ilustrados 800px dos Episódios 1 e 2 para evitar serrilhado no downscale
    if (typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
      this.textures.getTextureKeys().forEach((key) => {
        if (key.startsWith('bg_')) {
          this.textures.get(key)?.setFilter?.(Phaser.Textures.FilterMode.LINEAR);
        }
      });
    }
    ensureExtrudedTileset(this, 'sesc_topdown', 16, 16, 1);
    ensureExtrudedTileset(this, 'sesc_cap2_tiles', 16, 16, 1);
    ensureExtrudedTileset(this, 'sesc_tiles', 16, 16, 1);

    // Inicializa Singleton persistente de trilha sonora em `game.registry.get('audioManager')`
    MultiverseAudioManager.getInstance(this, {
      baseVolume: 0.72,
      plazaLoopStart: 8.0,
    });

    BaseCharacter.ensureAnimations(this, 'marcelo_lima');
    this.scene.start('TitleScene');
    // Streaming silencioso das demais faixas do Ep. 1 em segundo plano após abrir o título
    const titleScene = this.scene.get('TitleScene');
    if (titleScene) {
      titleScene.events.once('create', () => {
        MultiverseAudioManager.preloadBackground(titleScene, 'ep1', '../assets/audio');
      });
    }
  }
}
