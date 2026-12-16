/**
 * Ep5EpilogueSpriteGenerator: Sprites 16-bit SNES (32x32) exclusivos dos 4 Portais
 * do LegoVerso no Episódio 5 (Cenas 15–21):
 * - Portal 1 (Anos 50): ep5_acerola_50s, ep5_ashe_50s
 * - Portal 2 (Capela nas Estrelas): ep5_alves_ermitao (barbudo e cabeludo)
 * - Portal 3 (Advocacia / Porto / Esquadrão Jurídico): ep5_andrey_adv, ep5_marco_adv,
 *   ep5_marya_porto, ep5_marya_tatico, ep5_mae_marya
 * - Portal 4 (Os Senadores do Espaço — inspiração Star Wars + Guardiões da Galáxia):
 *   ep5_dz_senador, ep5_boleto_senador, ep5_jason_senador
 */

const OUT = '#121020';

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function makeSprite(scene, key, drawFn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, 32, 32);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 32, 32);
  // Sombra elíptica base
  px(ctx, 9, 28, 14, 3, 'rgba(8, 6, 18, 0.45)');
  drawFn(ctx);
  tex.refresh();
}

function drawBaseHead(ctx, skin, skinShade, hair, hairHi) {
  px(ctx, 10, 4, 12, 9, OUT);
  px(ctx, 11, 5, 10, 7, skin);
  px(ctx, 11, 10, 10, 2, skinShade);
  // Olhos expressivos 16-bit
  px(ctx, 13, 8, 2, 2, '#111320');
  px(ctx, 17, 8, 2, 2, '#111320');
  // Cabelo superior padrão
  if (hair) {
    px(ctx, 10, 3, 12, 3, OUT);
    px(ctx, 11, 4, 10, 2, hair);
    if (hairHi) px(ctx, 12, 4, 6, 1, hairHi);
  }
}

export const Ep5EpilogueSpriteGenerator = {
  ensureAll(scene) {
    // -------------------------------------------------------------------------
    // PORTAL 1 — ACEROLA ANOS 50 (Fedora + Sobretudo/Suspensórios + Manopla!)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_acerola_50s', (ctx) => {
      // Calça social cinza + sapatos sociais
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 5, '#475569');
      px(ctx, 18, 21, 3, 5, '#475569');
      px(ctx, 11, 26, 3, 2, '#1c1917');
      px(ctx, 18, 26, 3, 2, '#1c1917');
      // Sobretudo bege anos 50 aberto + camisa branca + suspensórios marrons + gravata borboleta
      px(ctx, 8, 13, 16, 9, OUT);
      px(ctx, 9, 14, 14, 7, '#d6c3a5');
      px(ctx, 13, 14, 6, 7, '#f8fafc');
      px(ctx, 14, 14, 1, 7, '#78350f');
      px(ctx, 17, 14, 1, 7, '#78350f');
      px(ctx, 14, 14, 4, 2, '#b91c1c'); // gravata borboleta
      // Braço esquerdo social + Braço direito com MANOPLA DOURADA brilhante!
      px(ctx, 6, 14, 3, 7, OUT);
      px(ctx, 7, 15, 1, 5, '#c2ad8d');
      px(ctx, 22, 13, 5, 9, OUT);
      px(ctx, 23, 14, 3, 7, '#f59e0b');
      px(ctx, 24, 15, 2, 4, '#fef08a');
      // Cabeça + óculos característicos + Chapéu Fedora anos 50!
      drawBaseHead(ctx, '#e2a778', '#c68656', null, null);
      px(ctx, 12, 7, 4, 3, '#1e293b');
      px(ctx, 16, 7, 4, 3, '#1e293b');
      px(ctx, 13, 8, 2, 1, '#7dd3fc');
      px(ctx, 17, 8, 2, 1, '#7dd3fc');
      // Aba e copa do chapéu Fedora bege com fita escura
      px(ctx, 7, 4, 18, 2, OUT);
      px(ctx, 8, 4, 16, 1, '#c2ad8d');
      px(ctx, 10, 1, 12, 4, OUT);
      px(ctx, 11, 2, 10, 2, '#d6c3a5');
      px(ctx, 11, 3, 10, 1, '#451a03');
    });

    // -------------------------------------------------------------------------
    // PORTAL 1 — ASHE ANOS 50 (Vestido rodado vintage rosa + laço no cabelo)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_ashe_50s', (ctx) => {
      // Pernas + sapatinhos clássicos
      px(ctx, 11, 24, 3, 5, OUT);
      px(ctx, 18, 24, 3, 5, OUT);
      px(ctx, 12, 24, 1, 3, '#f3c2a2');
      px(ctx, 19, 24, 1, 3, '#f3c2a2');
      px(ctx, 11, 27, 3, 2, '#9d174d');
      px(ctx, 18, 27, 3, 2, '#9d174d');
      // Vestido rodado anos 50 rosa-pastel com cintura marcada e bolinhas brancas
      px(ctx, 8, 17, 16, 8, OUT);
      px(ctx, 9, 18, 14, 6, '#f472b6');
      px(ctx, 11, 20, 2, 2, '#fdf2f8');
      px(ctx, 19, 20, 2, 2, '#fdf2f8');
      px(ctx, 15, 22, 2, 2, '#fdf2f8');
      px(ctx, 10, 13, 12, 5, OUT);
      px(ctx, 11, 14, 10, 4, '#f9a8d4');
      px(ctx, 10, 17, 12, 2, '#be185d'); // cinto vintage
      // Braços
      px(ctx, 7, 14, 3, 6, OUT);
      px(ctx, 22, 14, 3, 6, OUT);
      px(ctx, 8, 15, 1, 4, '#f3c2a2');
      px(ctx, 23, 15, 1, 4, '#f3c2a2');
      // Cabelo ondulado anos 50 + faixa/laço rosa
      px(ctx, 8, 4, 16, 9, OUT);
      px(ctx, 9, 5, 14, 7, '#5c3317');
      drawBaseHead(ctx, '#f3c2a2', '#d8a07e', '#5c3317', '#854d27');
      px(ctx, 11, 3, 10, 2, '#f472b6');
      px(ctx, 19, 2, 3, 2, '#fdf2f8');
    });

    // -------------------------------------------------------------------------
    // PORTAL 2 — MARCELO ALVES (BARBUDO E CABELUDO — Eremita da Capela)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_alves_ermitao', (ctx) => {
      // Batina longa de pedra/marrom + manto creme + cruz dourada
      px(ctx, 8, 13, 16, 16, OUT);
      px(ctx, 9, 14, 14, 14, '#3b2618');
      px(ctx, 10, 14, 12, 5, '#e7dcc8'); // manto/escapulário nos ombros
      px(ctx, 14, 15, 4, 12, '#5c3b24');
      // Cruz dourada brilhando no peito
      px(ctx, 15, 16, 2, 6, '#ffd24d');
      px(ctx, 13, 18, 6, 2, '#ffd24d');
      // Mangas da batina
      px(ctx, 5, 14, 4, 8, OUT);
      px(ctx, 23, 14, 4, 8, OUT);
      px(ctx, 6, 15, 2, 6, '#3b2618');
      px(ctx, 24, 15, 2, 6, '#3b2618');
      // Cabelo comprido descendo até os ombros!
      px(ctx, 8, 3, 16, 13, OUT);
      px(ctx, 9, 4, 14, 11, '#2a1d15');
      drawBaseHead(ctx, '#d9a074', '#b88055', '#2a1d15', '#4a3525');
      // Barba longa e cheia!
      px(ctx, 10, 10, 12, 6, OUT);
      px(ctx, 11, 10, 10, 5, '#2a1d15');
      px(ctx, 12, 11, 8, 3, '#3f2c20');
      px(ctx, 14, 11, 4, 1, '#d9a074'); // boca serena sob o bigode
    });

    // -------------------------------------------------------------------------
    // PORTAL 3 — DR. ANDREY (Terno azul-marinho + gravata + Vade Mecum!)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_andrey_adv', (ctx) => {
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 5, '#1e293b');
      px(ctx, 18, 21, 3, 5, '#1e293b');
      px(ctx, 11, 26, 3, 2, '#0f172a');
      px(ctx, 18, 26, 3, 2, '#0f172a');
      // Terno social azul-marinho + camisa branca + gravata vermelha
      px(ctx, 8, 13, 16, 9, OUT);
      px(ctx, 9, 14, 14, 7, '#1e3a8a');
      px(ctx, 14, 14, 4, 6, '#f8fafc');
      px(ctx, 15, 15, 2, 5, '#dc2626');
      px(ctx, 6, 14, 3, 7, OUT);
      px(ctx, 7, 15, 1, 5, '#1e3a8a');
      // Livro jurídico dourado/azul na mão direita
      px(ctx, 22, 14, 6, 8, OUT);
      px(ctx, 23, 15, 4, 6, '#0284c7');
      px(ctx, 24, 16, 2, 2, '#ffd24d');
      drawBaseHead(ctx, '#e0ac84', '#c08c64', '#1e1b24', '#374151');
    });

    // -------------------------------------------------------------------------
    // PORTAL 3 — DR. MARCO (Terno grafite + gravata verde + 4 elementos nos punhos)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_marco_adv', (ctx) => {
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 5, '#334155');
      px(ctx, 18, 21, 3, 5, '#334155');
      px(ctx, 11, 26, 3, 2, '#0f172a');
      px(ctx, 18, 26, 3, 2, '#0f172a');
      px(ctx, 8, 13, 16, 9, OUT);
      px(ctx, 9, 14, 14, 7, '#334155');
      px(ctx, 14, 14, 4, 6, '#f8fafc');
      px(ctx, 15, 15, 2, 5, '#16a34a');
      // Punhos brilhando com Fogo (esq) e Água (dir)
      px(ctx, 5, 14, 4, 7, OUT);
      px(ctx, 6, 15, 2, 3, '#334155');
      px(ctx, 6, 18, 2, 2, '#f97316');
      px(ctx, 23, 14, 4, 7, OUT);
      px(ctx, 24, 15, 2, 3, '#334155');
      px(ctx, 24, 18, 2, 2, '#38bdf8');
      drawBaseHead(ctx, '#d49a6a', '#b57c4e', '#1c1917', '#44403c');
    });

    // -------------------------------------------------------------------------
    // PORTAL 3 — MARYA GESTORA PORTUÁRIA (Capacete branco + colete refletivo)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_marya_porto', (ctx) => {
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 5, '#1e293b');
      px(ctx, 18, 21, 3, 5, '#1e293b');
      px(ctx, 11, 26, 3, 2, '#451a03');
      px(ctx, 18, 26, 3, 2, '#451a03');
      // Jaqueta azul-marinho + colete refletivo laranja-limão
      px(ctx, 8, 13, 16, 9, OUT);
      px(ctx, 9, 14, 14, 7, '#1e3a8a');
      px(ctx, 10, 14, 12, 6, '#f97316');
      px(ctx, 10, 16, 12, 1, '#bef264');
      px(ctx, 10, 18, 12, 1, '#bef264');
      px(ctx, 6, 14, 3, 7, OUT);
      px(ctx, 7, 15, 1, 5, '#1e3a8a');
      px(ctx, 23, 14, 3, 7, OUT);
      px(ctx, 24, 15, 1, 5, '#1e3a8a');
      drawBaseHead(ctx, '#e2a984', '#c48a66', '#1f1626', null);
      // Capacete branco de logística portuária
      px(ctx, 9, 2, 14, 4, OUT);
      px(ctx, 10, 3, 12, 2, '#f8fafc');
      px(ctx, 13, 3, 6, 1, '#38bdf8');
    });

    // -------------------------------------------------------------------------
    // PORTAL 3 — MARYA ESQUADRÃO JURÍDICO (Traje tático ciano + chicote elétrico)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_marya_tatico', (ctx) => {
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 5, '#0f172a');
      px(ctx, 18, 21, 3, 5, '#0f172a');
      px(ctx, 11, 26, 3, 2, '#0284c7');
      px(ctx, 18, 26, 3, 2, '#0284c7');
      px(ctx, 8, 13, 16, 9, OUT);
      px(ctx, 9, 14, 14, 7, '#0c4a6e');
      px(ctx, 11, 14, 10, 2, '#38bdf8');
      px(ctx, 14, 17, 4, 2, '#ffd24d');
      px(ctx, 6, 14, 3, 7, OUT);
      px(ctx, 7, 15, 1, 5, '#0c4a6e');
      // Chicote elétrico enrolado brilhando na mão direita
      px(ctx, 23, 13, 5, 9, OUT);
      px(ctx, 24, 14, 3, 7, '#38bdf8');
      px(ctx, 25, 15, 1, 5, '#ffffff');
      drawBaseHead(ctx, '#e2a984', '#c48a66', '#1f1626', '#4c1d95');
      // Visor tático ciano
      px(ctx, 11, 7, 10, 2, '#38bdf8');
    });

    // -------------------------------------------------------------------------
    // PORTAL 3 — MÃE DA MARYA (Visual acolhedor e elegante)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_mae_marya', (ctx) => {
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 5, '#334155');
      px(ctx, 18, 21, 3, 5, '#334155');
      px(ctx, 11, 26, 3, 2, '#1e293b');
      px(ctx, 18, 26, 3, 2, '#1e293b');
      px(ctx, 8, 13, 16, 9, OUT);
      px(ctx, 9, 14, 14, 7, '#e2e8f0'); // casaquinho creme
      px(ctx, 13, 14, 6, 7, '#38bdf8'); // blusa azul-celeste
      px(ctx, 6, 14, 3, 7, OUT);
      px(ctx, 23, 14, 3, 7, OUT);
      px(ctx, 7, 15, 1, 5, '#e2e8f0');
      px(ctx, 24, 15, 1, 5, '#e2e8f0');
      // Coque elegante no topo da cabeça
      px(ctx, 13, 1, 6, 3, OUT);
      px(ctx, 14, 2, 4, 2, '#3b2416');
      drawBaseHead(ctx, '#dfa37e', '#c08460', '#3b2416', '#5c3a24');
    });

    // -------------------------------------------------------------------------
    // PORTAL 4 — DZ (MARCELO LIMA) SENADOR DO ESPAÇO (Star-Lord + Jedi!)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_dz_senador', (ctx) => {
      // Capa curta assimétrica azul-ciano estilo Jedi/Rebelde
      px(ctx, 5, 13, 5, 12, OUT);
      px(ctx, 6, 14, 3, 10, '#0284c7');
      px(ctx, 7, 14, 1, 9, '#38bdf8');
      // Botas espaciais com detalhes metálicos
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 4, '#1e293b');
      px(ctx, 18, 21, 3, 4, '#1e293b');
      px(ctx, 11, 25, 3, 3, '#475569');
      px(ctx, 18, 25, 3, 3, '#475569');
      // Jaqueta espacial vermelha-bordô estilo Star-Lord + túnica escura + cinto utilitário Jedi
      px(ctx, 8, 13, 16, 9, OUT);
      px(ctx, 9, 14, 14, 7, '#991b1b');
      px(ctx, 13, 14, 6, 6, '#1e293b');
      px(ctx, 9, 19, 14, 2, '#78350f');
      px(ctx, 14, 19, 4, 2, '#ffd24d');
      // Ombreira prateada + Sabre/Caneta de Luz Ciano na mão direita!
      px(ctx, 8, 13, 4, 3, '#cbd5e1');
      px(ctx, 23, 14, 3, 7, OUT);
      px(ctx, 24, 15, 1, 5, '#991b1b');
      px(ctx, 26, 6, 3, 13, '#38bdf8'); // lâmina de luz ciano estilo Star Wars
      px(ctx, 27, 7, 1, 11, '#ffffff');
      px(ctx, 26, 18, 3, 3, '#64748b'); // cabo do sabre-caneta
      drawBaseHead(ctx, '#e2ab82', '#c48b62', '#171522', '#38bdf8');
    });

    // -------------------------------------------------------------------------
    // PORTAL 4 — BOLETO SENADOR DO ESPAÇO (Han Solo / Yondu + 7ª Ponta!)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_boleto_senador', (ctx) => {
      // Manto espacial ocre-dourado estilo viajante galáctico
      px(ctx, 22, 13, 5, 12, OUT);
      px(ctx, 23, 14, 3, 10, '#ca8a04');
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 5, '#1f2937');
      px(ctx, 18, 21, 3, 5, '#1f2937');
      px(ctx, 11, 26, 3, 2, '#451a03');
      px(ctx, 18, 26, 3, 2, '#451a03');
      // Túnica creme + colete marrom estilo Han Solo + bandoleira atravessada
      px(ctx, 8, 13, 16, 9, OUT);
      px(ctx, 9, 14, 14, 7, '#451a03');
      px(ctx, 13, 14, 6, 6, '#e7dcc8');
      px(ctx, 10, 14, 2, 2, '#b45309');
      px(ctx, 13, 16, 2, 2, '#b45309');
      px(ctx, 16, 18, 2, 2, '#b45309');
      // 7ª Ponta neon roxa brilhando como amuleto no cinto!
      px(ctx, 15, 19, 3, 3, '#a855f7');
      px(ctx, 16, 19, 1, 2, '#f0abfc');
      px(ctx, 6, 14, 3, 7, OUT);
      px(ctx, 7, 15, 1, 5, '#e7dcc8');
      drawBaseHead(ctx, '#c89268', '#a6724c', '#cbd5e1', '#f8fafc');
      // Bigode/barba grisalha estilosa
      px(ctx, 12, 10, 8, 2, '#94a3b8');
    });

    // -------------------------------------------------------------------------
    // PORTAL 4 — JASON SENADOR DO ESPAÇO (Armadura Mandaloriana/Guardiões + Escudo Holo!)
    // -------------------------------------------------------------------------
    makeSprite(scene, 'ep5_jason_senador', (ctx) => {
      // Capa curta verde-esmeralda de combatente espacial
      px(ctx, 5, 13, 5, 11, OUT);
      px(ctx, 6, 14, 3, 9, '#15803d');
      // Pernas blindadas azul-aço e prata
      px(ctx, 10, 21, 5, 8, OUT);
      px(ctx, 17, 21, 5, 8, OUT);
      px(ctx, 11, 21, 3, 5, '#334155');
      px(ctx, 18, 21, 3, 5, '#334155');
      px(ctx, 11, 26, 3, 2, '#94a3b8');
      px(ctx, 18, 26, 3, 2, '#94a3b8');
      // Peitoral espacial pesado com núcleo holográfico azul
      px(ctx, 7, 12, 18, 10, OUT);
      px(ctx, 8, 13, 16, 8, '#475569');
      px(ctx, 9, 13, 14, 2, '#cbd5e1');
      px(ctx, 14, 15, 4, 3, '#38bdf8');
      px(ctx, 15, 16, 2, 1, '#ffffff');
      px(ctx, 8, 19, 16, 2, '#166534');
      // Braços blindados + Escudo Holográfico Sólido Ciano no braço direito!
      px(ctx, 5, 13, 3, 8, OUT);
      px(ctx, 6, 14, 1, 6, '#94a3b8');
      px(ctx, 24, 12, 5, 11, '#0284c7');
      px(ctx, 25, 13, 3, 9, '#38bdf8');
      px(ctx, 26, 14, 1, 7, '#ffffff');
      drawBaseHead(ctx, '#d89f76', '#b87f58', '#1e293b', '#38bdf8');
      // Visor espacial fino ciano estilo Guardiões/Mandaloriano
      px(ctx, 11, 7, 10, 2, '#0284c7');
      px(ctx, 12, 7, 8, 1, '#7dd3fc');
    });
  },
};
