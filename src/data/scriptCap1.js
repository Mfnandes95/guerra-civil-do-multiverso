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
      text: 'Água gelada nível glacial. Se eu tomar demais antes da bola, o Felipe vai me zoar o mês inteiro.',
    },
  ],
  mural_avisos: [
    {
      speaker: 'Mural de Avisos do Sesc',
      portrait: PORTRAITS.SISTEMA,
      color: PALETTE.BRIGHT_GOLD,
      text: '"Proibido invocar portais na quadra após as 18h." ...Alguém colou um bilhete com a letra do Andrey aqui.',
    },
  ],
  maquina_salgadinhos: [
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Salgadinho de queijo preso na mola B4 desde 2023. Um verdadeiro monumento histórico do Sesc.',
    },
  ],
  lixeira: [
    {
      speaker: 'Marcelo Lima',
      portrait: PORTRAITS.LIMA,
      color: PALETTE.CYAN,
      text: 'Só rascunhos amassados e copinhos de suco. Pelo menos o Sesc continua impecável antes da bagunça.',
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
    text: 'Ei, Vitor. Tá estudando pra quê? O semestre nem começou direito.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Nada que você entenderia, Lima. Volta pros seus bonequinhos.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Qual é, tenta eu. Me surpreende.',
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
    text: 'Tipo matemática pura e física proibida. Esse livro diz que existem pontos de tensão. Fendas.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Lugares onde a realidade é fina como folha de sulfite. E o Sesc... foi construído bem em cima de um desses nós.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'E você acredita nisso mesmo? Parece papo de fórum obscuro da internet.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Eu... Eu não sei. Mas quando eu leio essas palavras, parece que eu não tô aprendendo. Parece que eu tô lembrando.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Você tá dormindo direito, Vitor? Tá meio pálido.',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Sempre. Ei, Lima... Se um dia eu fizer algo que pareça errado... mas que faça sentido pra mim... você vai tentar me impedir?',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Impedir de quê? De roubar no futebol?',
  },
  {
    speaker: 'Marcelo Vitor',
    portrait: PORTRAITS.VITOR,
    color: PALETTE.BRIGHT_PURPLE,
    text: 'Esquece. Vai desenhar enquanto ainda tem tempo.',
  },
];

export const DIALOGO2_MARCELO_ALVES = [
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'E aí, Alves. Dando um tempo da barulheira?',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Sempre bom ouvir o silêncio antes da tempestade, né? Senta aí.',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Lima... você acha que a gente escolhe quem a gente é, ou que já tá tudo escrito?',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Sei lá. Acho que a gente vai improvisando. Tipo desenhar sem rascunho. Se errar, passa a borracha e tenta de novo.',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Eu queria que a vida tivesse borracha. Às vezes parece que tem algo muito maior puxando os fios. Algo que não cabe nas nossas orações comuns.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Como assim?',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Eu rezo todas as noites pela nossa turma. Pela nossa família. Mas essa semana... eu senti uma presença do outro lado.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Isso é bom, não é?',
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
    text: 'Cara, vocês combinaram hoje? Primeiro o Vitor, agora você. Vamos bater uma bola antes que chova!',
  },
  {
    speaker: 'Marcelo Alves',
    portrait: PORTRAITS.ALVES,
    color: PALETTE.BRIGHT_GOLD,
    text: 'Bora. Mas eu fico na defesa. Alguém tem que segurar as pontas quando vocês avançam.',
  },
];

export const DIALOGO3_ANDREY_INTRO = [
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Lima! Mestre dos traços! Chega mais, preciso de uma opinião de artista!',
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
    text: 'Dessa vez não tem como matar o mestre! É uma campanha sobre colisão de realidades. O Multiverso está sangrando, Lima.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Caramba, olha esse desenho de portal... espera. Isso parece muito com o pátio aqui fora.',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Toda boa ficção nasce da realidade. O vilão se chama O Arquiteto. Ele acha que o universo tem defeitos demais e quer apagar tudo.',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'E a gente vence como?',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Com trabalho em equipe e improvisação! Quer testar a mecânica de combate agora? Fiz um encontro rápido pra calibrar os dados.',
  },
];

export const DIALOGO3_ANDREY_POS = [
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Ei, Lima. Nos jogos, quando um personagem sai da mesa antes da hora, não quer dizer que ele morreu.',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Às vezes ele só foi preparar o próximo cenário. Lembra disso se as coisas ficarem feias, beleza?',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: 'Você tá falando muito esquisito hoje, Andrey.',
  },
  {
    speaker: 'Andrey',
    portrait: PORTRAITS.ANDREY,
    color: PALETTE.SKY_HORIZON,
    text: 'Coisas de mago nível 20. Vai lá pra quadra, já já eu colo lá!',
  },
];

export const DIALOGO4_QUADRA_INTRO = [
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'Aí, desenhista! Tava achando que você tinha criado raiz naquele banco!',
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
    text: 'Só não coloca ele no ataque, pelo amor de Deus. Última vez a bola foi parar no telhado!',
  },
  {
    speaker: 'Vitor',
    portrait: PORTRAITS.VITOR_SPORT,
    color: PALETTE.ORANGE,
    text: 'Melhor no telhado do que passando por baixo das suas pernas, Felipe!',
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
    text: '...Isso não é frente fria não, né?',
  },
  {
    speaker: 'Felipe',
    portrait: PORTRAITS.FELIPE,
    color: PALETTE.SKY_HORIZON,
    text: 'Gente... a minha sombra... ela tá apontando pra dois lados diferentes!',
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
    text: 'Eu não sou lutador... eu não sou herói de RPG... Eu só sei desenhar!',
  },
  {
    speaker: 'Marcelo Lima',
    portrait: PORTRAITS.LIMA,
    color: PALETTE.CYAN,
    text: '...É leve. E parece exatamente com o rascunho da página 12!',
  },
  {
    speaker: 'Tutorial de Combate',
    portrait: PORTRAITS.SISTEMA,
    color: PALETTE.BRIGHT_GOLD,
    text: '[Z/XBox X]: Combo 3 golpes | [X/Y]: Golpe Pesado | [C/B]: Esquiva | [V/RB]: Escudo (Parry). Barra de Tinta regenera nos golpes!',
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
      text: 'Lima! Me ajuda a segurar a barricada! Proteja os alunos por 60 segundos enquanto eu reforço a passagem!',
    },
  ],
  victory: [
    {
      speaker: 'Marcelo Alves',
      portrait: PORTRAITS.ALVES,
      color: PALETTE.BRIGHT_GOLD,
      text: 'Obrigado, Lima! Tome este Terço de Proteção e deixe-me restaurar sua energia. Ah... vi o Marcelo Vitor entrando na Biblioteca sozinho, murmurando coisas estranhas.',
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
