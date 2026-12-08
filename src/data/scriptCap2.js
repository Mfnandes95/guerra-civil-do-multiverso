/**
 * Roteiro oficial e integral do CAPÍTULO 2 — O GRIMÓRIO (Marcelo Vitor),
 * estruturado para DialogSystem (retratos padrão 'portraits' e 'portraits_cap2').
 */

import { PALETTE } from './palette.js';

const P1 = 'portraits';
const P2 = 'portraits_cap2';

export const C2P = {
  LIMA: { sheet: P1, idx: 0 },
  VITOR: { sheet: P1, idx: 1 },
  ALVES: { sheet: P1, idx: 2 },
  ANDREY: { sheet: P1, idx: 3 },
  ARQUITETO: { sheet: P1, idx: 4 },
  SISTEMA: { sheet: P1, idx: 5 },
  VITOR_PACTO: { sheet: P2, idx: 0 },
  GRIMORIO: { sheet: P2, idx: 1 },
  REFLEXO: { sheet: P2, idx: 2 },
  GUARDIAO: { sheet: P2, idx: 3 },
  MEMORIA: { sheet: P2, idx: 4 },
};

function p(who, speaker, color, text) {
  return { speaker, portrait: who.idx, portraitSheet: who.sheet, color, text };
}

export const CENA1_CORREDOR_VO = [
  p(C2P.SISTEMA, 'NARRADOR (V.O.)', PALETTE.CREAM, 'Enquanto Marcelo Lima desenhava a esperança no pátio, Marcelo Vitor caminhava na direção oposta.'),
  p(C2P.SISTEMA, 'NARRADOR (V.O.)', PALETTE.CREAM, 'Há um peso em ser sempre o segundo. Em ser o que observa enquanto os outros brilham.'),
  p(C2P.SISTEMA, 'NARRADOR (V.O.)', PALETTE.CREAM, 'O grimório não prometeu salvação... prometeu relevância. E para Vitor, isso bastava.'),
];

export const CAP2_HUMOR_CORREDOR = {
  quadro_honra: [
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Quadro de Honra do Sesc... Todo mundo sorrindo feito propaganda de pasta de dente.'),
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Meu nome tá sempre na segunda linha, minúsculo. Que merda. Ninguém lembra de quem ficou em segundo.'),
  ],
  trofeus: [
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Taças empoeiradas atrás de vidro frio. A galera lá embaixo só quer saber da próxima pelada.'),
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'O mundo caindo aos pedaços e os caras preocupados com o frango do Felipe.'),
  ],
  bilhete_aluno: [
    p(C2P.VITOR, 'Bilhete Caído no Chão', PALETTE.CREAM, '"Procuramos o Marcelo Lima para fazer a capa do jornal do Sesc!"'),
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, '...Claro, porra. Sempre o Lima. Beleza, desta vez quem escreve a página sou eu.'),
  ],
};

export const CENA1_PORTA_SALA04 = [
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Você tá me chamando desde que eu abri a primeira página... Não tá?'),
  p(C2P.SISTEMA, 'Grimório', PALETTE.NEON_VIOLET, '*O grimório abre-se sozinho virando páginas em alta velocidade. O trinco da Sala 04 estala!*'),
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.NEON_VIOLET, 'Se o preço pra deixar de ser invisível for entrar no escuro... então apaga a luz.'),
];

export const ATO1_CENA2_PACTO = [
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'Finalmente, Marcelo Vitor. Demorou pra cacete. O desenhista quase roubou todo o espetáculo lá fora.'),
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Cala a porra da boca. Que merda você é? Alguma armadilha do Arquiteto?'),
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'O Arquiteto? Aquele idiota é só um jardineiro podando galhos secos. Eu sou a raiz.'),
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'Eu sou o que você sempre quis quando olhava eles rindo sem você. Poder. Controle. Nunca mais ser o figurante.'),
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Não preciso de esmola de um livro véio mofado.'),
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'Não? Então por que subiu as escadas sozinho? Por que escondeu as páginas dos teus "amigos"?'),
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'Você não quer proteger ninguém, Vitor. Você quer esmagar todo mundo que te deixou pra trás.'),
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'Eu te dou o domínio sobre as sombras e o sangue. Mas toda equação exige equilíbrio.'),
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'Pra escrever um capítulo novo, a gente apaga uma página antiga. Uma memória. Algo que te prende ao passado.'),
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Uma memória... foda-se. Manda ver.'),
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'Calma, apressado. Antes que o selo se abra, o livro precisa estar inteiro. Minhas páginas se espalharam por este andar. Vai buscar...'),
];

export const ATO1_TUTORIAL_MSG = [
  p(C2P.SISTEMA, 'PODERES DO GRIMÓRIO', PALETTE.BRIGHT_GOLD, '[Z/X] Corte Sombrio | [X/Y] Pacto Demoníaco (-10% HP, dano massivo) | [C/B] Passo Etéreo + Bomba'),
  p(C2P.SISTEMA, 'ILUSÕES & MENU', PALETTE.CYAN, '[V/RB] Ilusões Sombrias (clone distrai inimigos). HP e Itens (Elixir/Tônico) ficam no Menu [Esc/Start]!'),
];

export const ATO2_SETOR1_LOUSA = [
  p(C2P.SISTEMA, 'Equações na Lousa', PALETTE.CYAN, 'As equações brilham: "Atravesse as barreiras de tinta com Passo Etéreo [C/B] e ative os 3 selos na ordem: 1º ESQUERDA, 2º DIREITA, 3º CENTRO."'),
];

export const ATO2_SETOR1_PAGINA1 = [
  p(C2P.SISTEMA, 'Página 1 (Cravada com Adaga)', PALETTE.CREAM, 'Texto em giz branco: "O poder corrompe. O poder absoluto..."'),
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, '...corrompe absolutamente. Quem escreveu isso tinha muita falta de criatividade.'),
  p(C2P.SISTEMA, 'Grimório', PALETTE.NEON_VIOLET, 'Página 1 absorvida! Um choque percorre o braço direito de Vitor. Siga para o Laboratório a leste!'),
];

export const ATO2_SETOR2_LAB_INTRO = [
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Frascos flutuando e ácido sombrio no chão... E esses Espectros da Dúvida bloqueiam golpes frontais!'),
  p(C2P.SISTEMA, 'Dica Tática', PALETTE.CYAN, 'Use Ilusões Sombrias [V/RB] para distrair o Espectro e ataque pelas costas! Alinhe os 3 Espelhos para abrir o cofre.'),
];

export const ATO2_SETOR2_PAGINA2 = [
  p(C2P.SISTEMA, 'Página 2 (Cofre de Vidro)', PALETTE.CYAN, 'Um diagrama a lápis de duas figuras idênticas divididas por um espelho quebrado.'),
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Esse símbolo... é a mesma marca que estava no livro que eu achei na biblioteca semana passada. Isso não começou hoje...'),
  p(C2P.SISTEMA, 'SEDE DE SANGUE DESBLOQUEADA', PALETTE.BRIGHT_RED, 'Habilidade passiva adquirida: derrotar inimigos agora restaura 15% do HP de Vitor!'),
];

export const ATO2_SETOR3_PAGINA3 = [
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Sobre a mesa isolada... O papel está quente. Não é tinta... é sangue. Quem foi o último dono desse livro antes de mim?'),
];

export const ATO2_REFLEXO_INTRO = [
  p(C2P.REFLEXO, 'REFLEXO SOMBRIO', PALETTE.BRIGHT_RED, 'Demorou pra me soltar, hein, Vitor. Sabe por que você treme na base? Porque ainda morre de medo do que o Lima e o Alves vão achar.'),
  p(C2P.VITOR, 'Marcelo Vitor', PALETTE.NEON_VIOLET, 'Eu não devo satisfação pra porra nenhuma nem pra ninguém. Cai dentro!'),
  p(C2P.SISTEMA, 'COMBATE ESPELHADO', PALETTE.BRIGHT_GOLD, 'O Reflexo imita seus ataques (Z, X e Passo Etéreo)! Use Ilusões Sombrias [V/RB] para enganar a IA dele e punir suas costas!'),
];

export const ATO2_REFLEXO_DERROTA = [
  p(C2P.REFLEXO, 'REFLEXO SOMBRIO', PALETTE.BRIGHT_RED, 'Você me venceu agora... mas eu sou feito da sua própria dúvida. Você não pode matar o que você é.'),
  p(C2P.SISTEMA, 'DRENAR VIDA DESBLOQUEADO', PALETTE.BRIGHT_GOLD, '+1 Elixir Carmesim e nova habilidade ativa: [F / LT no Xbox] DRENAR VIDA (raio sombrio que suga HP)! Volte à Sala 04.'),
];

export const ATO2_SIDE_TEXTS = {
  eco_aluno: [
    p(C2P.SISTEMA, 'Armário Selado', PALETTE.CYAN, 'Uma sombra sai correndo do armário assim que você rompe as correntes: "Valeu, cara! O segundo andar ficou maluco!"'),
  ],
  reator: [
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Reator de tinta estabilizado. Até os equipamentos de química tão absorvendo essa energia.'),
  ],
  dossie_1: [
    p(C2P.SISTEMA, 'Dossiê Confidencial #1', PALETTE.BRIGHT_GOLD, '"Registro da Obra do Sesc (1998): Escavações revelaram uma anomalia geométrica sob o bloco principal."'),
  ],
  dossie_2: [
    p(C2P.SISTEMA, 'Dossiê Confidencial #2', PALETTE.BRIGHT_GOLD, '"Um livro de encadernação anômala foi recolhido ao arquivo escolar e desapareceu antes da inauguração."'),
  ],
};

export const ATO3_ALTAR_INTRO = [
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'O livro está inteiro. Agora, sele o pacto. Escolha qual âncora você deseja cortar. Lembre-se: o que for entregue não voltará.'),
];

export const ATO3_MEMORIAS = {
  memoria_1: [
    p(C2P.MEMORIA, 'Esfera Vermelha — 7 Anos', PALETTE.BRIGHT_RED, 'Visão: Vitor criança diante de um bolo simples. Sua mãe o abraça e seu pai aplaude sorrindo. A última noite antes da separação.'),
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'Sete anos... foi o último dia em que minha casa parecia inteira.'),
  ],
  memoria_2: [
    p(C2P.MEMORIA, 'Esfera Azul — A Final', PALETTE.SKY_HORIZON, 'Visão: Vitor marcando o gol decisivo nos acréscimos. A arquibancada explode e os amigos correm para carregá-lo nos ombros.'),
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'O único dia em que eu senti que era o centro de alguma coisa... o dia em que eu me senti importante.'),
  ],
  memoria_3: [
    p(C2P.MEMORIA, 'Esfera Negra — Banco do Sesc', PALETTE.NEON_VIOLET, 'Visão: Um dia de chuva. Vitor frustrado com as notas, e Marcelo Lima senta em silêncio desenhando uma caricatura até fazê-lo rir.'),
    p(C2P.VITOR, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, 'O dia em que eu percebi... que mesmo sem falar nada, o Lima me entendia.'),
  ],
};

export const ATO3_POS_SACRIFICIO = [
  p(C2P.GRIMORIO, 'VOZ DO GRIMÓRIO', PALETTE.NEON_VIOLET, 'O preço foi pago. O véu caiu. Agora... reivindique seu trono.'),
  p(C2P.VITOR_PACTO, 'Marcelo Vitor', PALETTE.NEON_VIOLET, 'Eu não lembro... por que eu tava hesitando? Isso é incrível. É como se eu finalmente pudesse respirar.'),
];

export const ATO4_GUARDIAO_INTRO = [
  p(C2P.GUARDIAO, 'GUARDIÃO DO GRIMÓRIO', PALETTE.BRIGHT_GOLD, 'Você pagou o preço da entrada, garoto. Mas o grimório não serve a fracos. Ele devora quem não tem vontade para dominá-lo.'),
  p(C2P.GUARDIAO, 'GUARDIÃO DO GRIMÓRIO', PALETTE.BRIGHT_GOLD, 'Prove que você é o mestre... ou torne-se apenas mais uma linha escrita em minhas páginas!'),
  p(C2P.VITOR_PACTO, 'Marcelo Vitor', PALETTE.NEON_VIOLET, 'Eu não vim até aqui pra virar nota de rodapé. Vem!'),
];

export const ATO4_FASE2_TRANSICAO = [
  p(C2P.GUARDIAO, 'GUARDIÃO DO GRIMÓRIO', PALETTE.BRIGHT_GOLD, 'Você usa o poder como um animal faminto! Vamos ver como lida com a própria mente!'),
  p(C2P.SISTEMA, 'FASE 2 — LABIRINTO DAS ILUSÕES', PALETTE.CYAN, 'Apenas o Guardião VERDADEIRO projeta sombra escura no chão! Use Ilusão [V/RB] para criar brecha e atacá-lo!'),
];

export const ATO4_FASE2_MEIO = [
  p(C2P.GUARDIAO, 'GUARDIÃO DO GRIMÓRIO', PALETTE.BRIGHT_GOLD, 'O que você fará quando seus amigos descobrirem o monstro que você está alimentando?!'),
  p(C2P.VITOR_PACTO, 'Marcelo Vitor', PALETTE.NEON_VIOLET, 'Eles vão me agradecer quando eu for o único forte o bastante pra salvar todos eles!'),
];

export const ATO4_FASE3_TRANSICAO = [
  p(C2P.GUARDIAO, 'GUARDIÃO DO GRIMÓRIO', PALETTE.BRIGHT_RED, '*A máscara racha em estática cósmica!* Então sobreviva à Vontade do Abismo!'),
  p(C2P.SISTEMA, 'FASE 3 — PISO COLAPSANDO', PALETTE.BRIGHT_GOLD, 'O chão está se abrindo! Quando o ataque carregar, use Passo Etéreo [C/B] para subir nos Pilares de Obsidiana!'),
];

export const ATO4_PACTO_SUPREMO = [
  p(C2P.VITOR_PACTO, 'Marcelo Vitor', PALETTE.BRIGHT_RED, 'Curva-se diante do seu novo dono! Pacto Supremo!!'),
];

export const CENA5_SALA04_POS = [
  p(C2P.GRIMORIO, 'Grimório (Letras Douradas)', PALETTE.BRIGHT_GOLD, '"O ARQUITETO ESTÁ OBSERVANDO. E AGORA... ELE TE VÊ COMO UM IGUAL."'),
  p(C2P.VITOR_PACTO, 'Marcelo Vitor', PALETTE.NEON_VIOLET, 'Que olhe. Da próxima vez que aquela fenda abrir... não vai ser ele quem vai ditar as regras.'),
];

export function buildCena5Reencontro(sacrificedMemory) {
  const coldLima = sacrificedMemory === 'memoria_3';
  return [
    p(C2P.LIMA, 'Marcelo Lima', PALETTE.CYAN, 'Vitor! Cara, a gente tava te procurando! Você tá bem? Sua roupa tá cheia de poeira...'),
    p(
      C2P.VITOR_PACTO,
      'Marcelo Vitor',
      PALETTE.BRIGHT_PURPLE,
      coldLima
        ? 'Não enche, Lima. Não preciso que fiquem me procurando como se eu fosse criança.'
        : 'Tô ótimo. Só fiquei preso no segundo andar quando as portas travaram.'
    ),
    p(C2P.ALVES, 'Marcelo Alves', PALETTE.BRIGHT_GOLD, 'Preso? Estranho... o ar perto de você tá pesado, Vitor. Tem certeza que não encontrou nenhum daqueles monstros lá em cima?'),
    p(
      C2P.VITOR_PACTO,
      'Marcelo Vitor',
      PALETTE.BRIGHT_PURPLE,
      coldLima
        ? 'Se havia alguma coisa lá, já não importa. Vamos logo ao que interessa.'
        : 'Se encontrei, já não é mais problema. E aí, qual é o plano dos "heróis"?'
    ),
    p(C2P.ANDREY, 'Andrey', PALETTE.SKY_HORIZON, 'A gente vai investigar as fendas na cidade amanhã cedo. Precisamos encontrar outras pessoas que despertaram antes do Arquiteto.'),
    p(C2P.VITOR_PACTO, 'Marcelo Vitor', PALETTE.BRIGHT_PURPLE, coldLima ? 'Façam o que quiserem. Eu chego lá primeiro.' : 'Perfeito. Contem comigo.'),
    p(C2P.ANDREY, 'Andrey (sussurrando)', PALETTE.SKY_HORIZON, 'Tem alguma coisa muito errada com ele. A energia dele mudou completamente.'),
    p(
      C2P.LIMA,
      'Marcelo Lima',
      PALETTE.CYAN,
      coldLima
        ? 'Ele mal olhou na minha cara... mas eu não vou desistir dele. A gente não vai deixá-lo ir pro escuro sozinho.'
        : 'Eu sei. Mas ele ainda é o Vitor. A gente não vai deixar ele caminhar sozinho pro escuro.'
    ),
  ];
}
