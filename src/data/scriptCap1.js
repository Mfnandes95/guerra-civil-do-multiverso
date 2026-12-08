/**
 * Roteiro oficial e inalterado do PRÓLOGO ("O Último Dia no Sesc") e
 * CAPÍTULO 1 ("O Fragmento"), estruturado para o DialogSystem e CutsceneSystem.
 */

import { PALETTE } from './palette.js';

export const PORTRAITS = {
  LIMA: 0,
  VITOR: 1,
  ALVES: 2,
  ANDREY: 3,
  ARQUITETO: 4,
  SISTEMA: 5,
  VITOR_SPORT: 6,
  MARCOS: 7,
  FELIPE: 8,
  NPC: 9,
};

export const CENA1_PROLOGUE_INTRO = [
  {
    speaker: 'NARRADOR (V.O.)',
    portrait: PORTRAITS.SISTEMA,
    color: PALETTE.CREAM,
    text: 'Havia um tempo em que o Multiverso era um só. Um tempo em que a maior preocupação de um herói era não perder o ônibus...',
  },
  {
    speaker: 'NARRADOR (V.O.)',
    portrait: PORTRAITS.SISTEMA,
    color: PALETTE.CREAM,
    text: '...passar na prova de matemática ou decidir quem ia pagar o lanche. Não havia universos paralelos ou dimensões sombrias.',
  },
  {
    speaker: 'NARRADOR (V.O.)',
    portrait: PORTRAITS.SISTEMA,
    color: PALETTE.CREAM,
    text: 'Havia apenas o Sesc. O sol. Os amigos. E um caderno cheio de desenhos.',
  },
];

export const CENA1_CLOSE_CADERNO = [
  {
    speaker: 'NARRADOR (V.O.)',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Mas todo começo tem um fim. E todo fim tem um começo. As linhas que desenhamos no papel às vezes ganham vida própria...',
  },
  {
    speaker: 'NARRADOR (V.O.)',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: '...e peso próprio. Este é o começo do fim. E o fim do começo.',
  },
];

export const HUMOR_OBJECTS = {
  bebedouro: [
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Água gelada nível Polo Norte, porra! Se eu beber demais antes do fut, o Felipe vai me zoar o mês inteiro.',
    },
  ],
  mural_avisos: [
    {
      speaker: 'Mural de Avisos do Sesc',
      portrait: PORTRAITS.SISTEMA,
      color: PALETTE.BRIGHT_GOLD,
      text: '"Proibido invocar portais na quadra após as 18h." ...Certeza absoluta que foi o Andrey que colou essa merda aqui.',
    },
  ],
  maquina_salgadinhos: [
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Salgadinho de queijo preso na mola B4 desde 2023. Já engoliu 15 reais meus essa filha da mãe.',
    },
  ],
  lixeira: [
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Só rascunho amassado, copinho de suco e minhas esperanças de passar em física sem recuperação.',
    },
  ],
  nota_grimorio: [
    {
      speaker: 'Nota Rasgada do Grimório',
      portrait: PORTRAITS.VITOR,
      color: PALETTE.NEON_VIOLET,
      text: '"O ARQUITETO NÃO VEM DE FORA. ELE É O REFLEXO QUE SOBROU QUANDO O ESPELHO QUEBROU."',
    },
  ],
};

export const DIALOGO1_MARCELO_VITOR = [
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'E aí, Vitor! Tá estudando pra quê, mano? O semestre mal começou e tu já tá com cara de quem virou a noite.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Nada que teu cérebro de desenhista vá entender, Lima. Volta lá pros teus bonequinhos.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Ihhh, acordou azedo, caralho? Manda aí, me surpreende.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'É sobre... arquiteturas da realidade. Universos paralelos. Coisas que existem nas bordas do que a gente chama de mundo.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Tipo história em quadrinho? Multiverso da Marvel e tal?',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Não, porra, tipo matemática pura e física proibida. Esse livro diz que existem pontos de tensão. Fendas.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Lugares onde a realidade é fina feito folha de sulfite. E o Sesc... foi construído bem em cima de um desses nós.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'E tu acredita nessa viagem mesmo? Parece papo de fórum maluco de madrugada na internet.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Eu... não sei. Mas quando eu leio essas páginas, não parece que eu tô aprendendo. Parece que eu tô lembrando.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Véi, tu tá dormindo direito? Tá mais pálido que o normal.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Sempre. Ô, Lima... Se um dia eu fizer uma merda gigante... mas que faça sentido pra mim... tu vai tentar me impedir?',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Impedir de quê? De roubar no fut de novo?',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Esquece. Vai rabiscar teu caderno enquanto ainda dá tempo.',
  },
];

export const DIALOGO2_MARCELO_ALVES = [
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'E aí, Alves! Fugindo da gritaria da rapaziada?',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Sempre bom curtir um silêncio antes da tempestade, né? Senta aí, meu querido.',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Lima... você acha que a gente escolhe quem é, ou que já tá tudo escrito lá em cima?',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Sei lá, mano. Acho que a gente vai no improviso mesmo. Tipo desenhar sem rascunho — se der merda, passa a borracha.',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Olha a boca, Lima! Isso é jeito de falar perto de seminarista? Mas... eu queria que a vida tivesse borracha também.',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Eu rezo toda noite pela nossa turma. Mas essa semana... eu senti uma presença estranha do outro lado.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Pô, isso não é bom não?',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Não quando a presença tem fome, Lima. Não quando ela olha pra gente como peças num tabuleiro.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Caralho, vocês combinaram hoje?! Primeiro o Vitor com papo de fenda, agora tu! Bora bater uma bola antes que chova!',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Olha o palavrão, menino! Mas bora. Eu fico na zaga — alguém tem que segurar a bronca quando vocês sobem pro ataque.',
  },
];

export const DIALOGO3_ANDREY_INTRO = [
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Lima! Mestre dos rabiscos! Cola aqui, preciso de um olhar de artista!',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Lá vem. Outra campanha que a gente nunca vai terminar porque o Vitor mata o NPC principal na primeira sessão?',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Dessa vez nem fudendo que ele mata o mestre! É uma campanha sobre colisão de realidades. O Multiverso tá sangrando, Lima!',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Puta merda, olha esse desenho de portal... espera aí. Isso tá igualzinho ao pátio aqui fora!',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Toda ficção foda nasce da realidade. O vilão é O Arquiteto — ele acha que o universo tá cheio de bug e quer dar reset em tudo.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'E a gente vence esse desgraçado como?',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Com trabalho em equipe e sorte no dado! Quer testar o combate agora? Rola a iniciativa aí!',
  },
];

export const DIALOGO3_ANDREY_POS = [
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Ô, Lima. No RPG, quando um personagem sai da mesa antes da hora, não quer dizer que ele morreu.',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Às vezes ele só foi preparar o próximo cenário. Guarda isso se a casa cair, beleza?',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Tu tá falando muito esquisito hoje, Andrey. Tá fumando papel de ficha?',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Coisas de mago nível 20, meu consagrado. Vai lá pra quadra, já já eu colo!',
  },
];

export const DIALOGO4_QUADRA_INTRO = [
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'Aí, desenhista! Achei que tu tinha criado raiz naquele banco, porra!',
  },
  {
    speaker: 'Marcos',
    portrait: PORTRAITS.MARCOS,
    color: PALETTE.BRIGHT_GREEN,
    text: 'Chega aí, Lima! Falta um pra fechar o time contra a galera do outro horário!',
  },
  {
    speaker: 'Felipe',
    portrait: PORTRAITS.FELIPE,
    color: PALETTE.SKY_HORIZON,
    text: 'Só não bota ele no ataque, pelo amor de Deus. Última vez o chute dele foi parar lá na piscina!',
  },
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'Melhor na piscina do que passando debaixo das tuas pernas, seu frangueiro do caralho!',
  },
];

export const DIALOGO4_REUNIAO_PATIO = [
  {
    speaker: 'Marcos',
    portrait: PORTRAITS.MARCOS,
    color: PALETTE.BRIGHT_GREEN,
    text: 'Ei, rapaziada... Vocês já pararam pra pensar que falta pouco pra gente sair daqui? Cada um pro seu canto, faculdade, trabalho...',
  },
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'Relaxa, Marcos. A gente sempre dá um jeito de se ver. Nem que seja pra jogar bola no fim de semana.',
  },
  {
    speaker: 'Felipe',
    portrait: PORTRAITS.FELIPE,
    color: PALETTE.SKY_HORIZON,
    text: 'Quando eu tiver defendendo na seleção, eu pago o churrasco de todo mundo.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Eu não quero só "dar um jeito". Eu quero deixar uma marca. Quero que o mundo lembre que a gente existiu.',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Lembrar é bom, Vitor. Mas cuidar de quem tá do nosso lado importa mais.',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Eu vou escrever a história de todos nós! Vai virar livro, jogo, filme...',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'E eu vou desenhar cada página. Um futuro melhor pra gente.',
  },
];

export const CENA3_CEU_SE_PARTE = [
  {
    speaker: 'Marcos',
    portrait: PORTRAITS.MARCOS,
    color: PALETTE.BRIGHT_GREEN,
    text: '...Puta que pariu, isso não é frente fria não, né?',
  },
  {
    speaker: 'Felipe',
    portrait: PORTRAITS.FELIPE,
    color: PALETTE.SKY_HORIZON,
    text: 'Gente... que porra é essa?! A minha sombra tá apontando pra dois lados diferentes!',
  },
];

export const CENA3_ARQUITETO = [
  {
    speaker: 'O ARQUITETO',
    portrait: PORTRAITS.ARQUITETO,
    color: PALETTE.NEON_VIOLET,
    text: 'Tantas variáveis em um espaço tão pequeno. O ponto de convergência reagiu antes do previsto. Interessante.',
  },
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'Quem é você?! Como fez isso?!',
  },
  {
    speaker: 'O ARQUITETO',
    portrait: PORTRAITS.ARQUITETO,
    color: PALETTE.NEON_VIOLET,
    text: 'Vocês se apegam a rabiscos e memórias frágeis. Vamos testar a resistência dessa realidade.',
  },
  {
    speaker: 'O ARQUITETO',
    portrait: PORTRAITS.ARQUITETO,
    color: PALETTE.NEON_VIOLET,
    text: 'Vejamos quanto tempo levam para quebrar... por fora, e por dentro.',
  },
];

export const CENA3_FRAGMENTO_SURGE = [
  {
    speaker: 'O FRAGMENTO',
    portrait: PORTRAITS.ARQUITETO,
    color: PALETTE.BRIGHT_RED,
    text: 'MEMÓRIAS... CORROMPIDAS... PRECISO... APAGAR... PRECISO... MAIS...',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Ei! Deixa eles em paz!',
  },
];

export const CAP1_ATO1_DESPERTAR = [
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Puta merda, eu não sou lutador... eu não sou herói de RPG... Eu só sei desenhar, cacete!',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: '...Caralho, é leve! E tá igualzinha ao rascunho da página 12!',
  },
  {
    speaker: 'Tutorial de Combate',
    portrait: PORTRAITS.SISTEMA,
    color: PALETTE.BRIGHT_GOLD,
    text: '[Z/XBox X]: Combo 3 golpes | [X/Y]: Golpe Pesado | [C/B]: Esquiva | [V/RB]: Escudo (Parry). HP e Itens ficam no Menu [Esc/Start]!',
  },
];

export const CAP1_ATO1_BARREIRA = [
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'Lima! Essa coisa tá drenando a energia do prédio! As portas trancaram! A gente vai tentar abrir caminho pela quadra, encontra a gente lá!',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Pode deixar! Eu seguro a atenção dele aqui!',
  },
];

export const CAP1_ATO2_ALVES_RESGATE = {
  intro: [
    {
      speaker: 'Marcelo Alves',
      portrait: PORTRAITS.ALVES,
      color: PALETTE.BRIGHT_GOLD,
      text: 'Lima! Me ajuda a segurar a barricada! Protege os alunos por 40 segundos enquanto eu reforço a passagem!',
    },
  ],
  victory: [
    {
      speaker: 'Marcelo Alves',
      portrait: PORTRAITS.ALVES,
      color: PALETTE.BRIGHT_GOLD,
      text: 'Valeu, Lima! Toma este Terço de Proteção e deixa eu restaurar sua energia. Ah... vi o Marcelo Vitor entrando na Biblioteca sozinho, resmungando uns negócios sinistros.',
    },
  ],
};

export const CAP1_ATO2_ANDREY_JAULA = {
  intro: [
    {
      speaker: 'Andrey',
      portrait: PORTRAITS.ANDREY,
      color: PALETTE.SKY_HORIZON,
      text: 'Lima! Que bom que você chegou! Essa jaula tem uma falha estrutural no vértice esquerdo. Bate com força lá usando Golpe Pesado [X/Y]!',
    },
  ],
  victory: [
    {
      speaker: 'Andrey',
      portrait: PORTRAITS.ANDREY,
      color: PALETTE.SKY_HORIZON,
      text: 'Isso! Agora deixa eu atualizar o seu caderno com o "Olho do Mestre" — você vai enxergar a vida e pontos fracos de todos os inimigos!',
    },
  ],
};

export const CAP1_ATO2_QUADRA_REENCONTRO = [
  {
    speaker: 'Marcos',
    portrait: PORTRAITS.MARCOS,
    color: PALETTE.BRIGHT_GREEN,
    text: 'Cara, aquela espada de luz... você virou protagonista de anime mesmo!',
  },
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'O monstro maior tá lá fora. Ele tá absorvendo toda a energia das fendas. Se a gente não parar ele agora, o Sesc inteiro vai sumir do mapa.',
  },
  {
    speaker: 'Felipe',
    portrait: PORTRAITS.FELIPE,
    color: PALETTE.SKY_HORIZON,
    text: 'E cadê o Marcelo Vitor? Alguém viu ele?',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Eu... eu acho que ele tá bem no meio disso tudo. Vamos!',
  },
];

export const CAP1_ATO4_CHEFE = {
  intro: [
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Vitor! Sai daí! É perigoso!',
    },
    {
      speaker: 'Marcelo Vitor',
      portrait: PORTRAITS.VITOR,
      color: PALETTE.BRIGHT_PURPLE,
      text: 'Deixa eu ver do que vocês são capazes primeiro, Lima. Mostre que você não é só um espectador.',
    },
  ],
  phase2: [
    {
      speaker: 'O Fragmento',
      portrait: PORTRAITS.ARQUITETO,
      color: PALETTE.BRIGHT_RED,
      text: 'NÃO... VOCÊS NÃO VÃO... ME APAGAR...',
    },
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Três contra um?! Isso não tá nas regras!',
    },
    {
      speaker: 'Andrey',
      portrait: PORTRAITS.ANDREY,
      color: PALETTE.SKY_HORIZON,
      text: 'Muda a estratégia, Lima! Quebra a guarda da Cópia Escudeira com [X/Y] e rebate a Arqueira com [V/RB]!',
    },
  ],
  phase3: [
    {
      speaker: 'Sistema',
      portrait: PORTRAITS.SISTEMA,
      color: PALETTE.NEON_VIOLET,
      text: 'O Fragmento convergiu em um leviatã de papel queimado e estática pura! Cuidado com os meteoros e o vórtice!',
    },
  ],
  dragonPrompt: [
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Se você quer apagar o nosso mundo... eu desenho um novo! Vai, Dragaozinho!',
    },
  ],
};

export const CENA5_ENCERRAMENTO = [
  {
    speaker: 'Felipe',
    portrait: PORTRAITS.FELIPE,
    color: PALETTE.SKY_HORIZON,
    text: 'A gente... a gente sobreviveu mesmo?',
  },
  {
    speaker: 'Marcos',
    portrait: PORTRAITS.MARCOS,
    color: PALETTE.BRIGHT_GREEN,
    text: 'Cara... ninguém nunca vai acreditar nisso se a gente contar.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Acho que a gente não vai precisar contar. Aquela coisa... O Arquiteto... ele não veio aqui por acaso.',
  },
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'E você, Vitor? Ficou só assistindo lá de cima por quê?',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Alguém precisava observar o padrão de ataque dele caso vocês falhassem. Sozinhos, quase não demos conta de um único monstro. Imagina quando o Arquiteto voltar.',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Então a gente não vai ficar sozinho. Se o Multiverso tá quebrando, a gente vai precisar de ajuda.',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'O Alves tem razão. Pela leitura de energia que vi na biblioteca... o Sesc não foi o único ponto afetado na cidade. Outras pessoas podem ter despertado habilidades também.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Amanhã não vai ser um dia comum. Mas seja lá o que o Arquiteto esteja planejando... a gente vai escrever o final dessa história juntos.',
  },
];

export const FLASHBACKS_ORBES = {
  orbe_1: [
    {
      speaker: 'Flashback — Memória Perdida #1',
      portrait: PORTRAITS.VITOR,
      color: PALETTE.NEON_VIOLET,
      text: 'Dias antes no telhado do Sesc, Marcelo Vitor conversa com uma sombra da sua própria silhueta...',
    },
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Vitor... o que você prometeu praquela coisa?',
    },
  ],
  orbe_2: [
    {
      speaker: 'Flashback — Memória Perdida #2',
      portrait: PORTRAITS.ALVES,
      color: PALETTE.BRIGHT_GOLD,
      text: 'Marcelo Alves ajoelhado na capela do bairro, segurando a Bíblia enquanto suas mãos brilham com luz dourada intensa...',
    },
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Alves tem um poder escondido também...',
    },
  ],
  orbe_3: [
    {
      speaker: 'Flashback — Visão Futura #3',
      portrait: PORTRAITS.ANDREY,
      color: PALETTE.SKY_HORIZON,
      text: 'Uma visão do futuro: Andrey cai em um portal enquanto joga seu dado de 20 lados para Lima antes de desaparecer...',
    },
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Eu não vou deixar isso acontecer.',
    },
  ],
};
