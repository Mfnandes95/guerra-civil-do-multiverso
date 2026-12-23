/**
 * NPCs aleatórios e ambientes do Sesc para tornar o campus vivo e imersivo.
 * Durante o Prólogo, alunos e funcionários circulam pelas áreas; durante o
 * Capítulo 1, alguns ficam refugiados ou torcendo nos abrigos.
 */

import { PALETTE } from './palette.js';
import { PORTRAITS } from './scriptCap1.js';

export const RANDOM_NPCS_BY_MAP = {
  sesc_patio_central: [
    {
      id: 'aluno_patio_1',
      name: 'Estudante Lucas',
      variant: 1,
      x: 196,
      y: 230,
      patrol: [
        { x: 196, y: 230 },
        { x: 260, y: 230 },
        { x: 260, y: 268 },
        { x: 196, y: 268 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'E aí, Dz! Olha esse céu laranja bizarro, mano... tá parecendo tela de abertura de jogo véio de Super Nintendo.',
        },
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Se começar a tocar música épica do nada, eu meto o pé pra casa, nem fudendo que eu fico.',
        },
      ],
      repeatLines: [
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Tô de olho nesse céu ainda, Dz... já achou o resto da turma pelo Sesc?',
        },
      ],
      invadedLines: [
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_RED,
          text: 'EU AVISEI! O céu partiu no meio, mano! Fica firme aí, Dz!',
        },
      ],
    },
    {
      id: 'aluna_patio_2',
      name: 'Aluna Beatriz',
      variant: 0,
      x: 360,
      y: 256,
      patrol: [
        { x: 360, y: 256 },
        { x: 420, y: 256 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Beatriz',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'A prova de matemática me destruiu hoje, que bosta... ainda bem que vai rolar um fut na quadra pra esquecer essa desgraça.',
        },
      ],
      repeatLines: [
        {
          speaker: 'Aluna Beatriz',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Acerola e Jason já devem estar batendo pênalti lá na Quadra, passa lá!',
        },
      ],
    },
    {
      id: 'aluno_patio_3',
      name: 'Estudante Gabriel',
      variant: 3,
      x: 118,
      y: 158,
      patrol: [
        { x: 118, y: 158 },
        { x: 118, y: 214 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Estudante Gabriel',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'A escola principal tá aberta hoje! Se quiser dar uma passada nas salas do Bloco A ou na Biblioteca antes do jogo, tá liberado.',
        },
      ],
    },
    {
      id: 'aluna_patio_4',
      name: 'Aluna Letícia',
      variant: 0,
      x: 428,
      y: 146,
      patrol: [
        { x: 428, y: 146 },
        { x: 468, y: 146 },
      ],
      lines: [
        {
          speaker: 'Aluna Letícia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Você viu a galera reunida na quadra? Dizem que o jogo de hoje vai ser relâmpago, 30 segundos de pura adrenalina!',
        },
      ],
    },
    {
      id: 'seguranca_patio',
      name: 'Seu Roberto (Porteiro)',
      variant: 2,
      x: 272,
      y: 136,
      patrol: [],
      lines: [
        {
          speaker: 'Seu Roberto (Porteiro)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CREAM,
          text: 'Boa tarde, campeão! O Bloco A tá destrancado hoje. Só não vai correr no corredor que o chão tá encerado!',
        },
      ],
    },
  ],

  sesc_norte_jardim: [
    {
      id: 'leitor_jardim',
      name: 'Aluno Rafael',
      variant: 3,
      x: 344,
      y: 162,
      patrol: [
        { x: 344, y: 162 },
        { x: 392, y: 162 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Rafael',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Mano, o Mv tá mó esquisito ali perto das árvores... tá admirando o cabelo no celular e segurando um livro preto sinistro!',
        },
      ],
    },
    {
      id: 'monitora_carla',
      name: 'Monitora Carla',
      variant: 0,
      x: 180,
      y: 174,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Monitora Carla',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Ô, Dz! Fala pro pessoal não pisar nas flores do jardim, senão o jardineiro vai comer o fígado de todo mundo.',
        },
      ],
    },
  ],

  area_coberta: [
    {
      id: 'nerd_pedro',
      name: 'Nerd Pedro',
      variant: 3,
      x: 108,
      y: 150,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Nerd Pedro',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Tentei jogar o RPG do Andrey ontem e tirei 1 no dado três vezes seguidas. Meu guerreiro morreu tropeçando numa pedra, vai se lascar.',
        },
      ],
    },
    {
      id: 'aluna_sofia_coberta',
      name: 'Aluna Sofia',
      variant: 0,
      x: 232,
      y: 168,
      patrol: [
        { x: 210, y: 168 },
        { x: 268, y: 168 },
      ],
      lines: [
        {
          speaker: 'Aluna Sofia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'O cheiro do salgado da Tia Sandra tá atravessando a área coberta inteira! Impossível estudar assim.',
        },
      ],
    },
  ],

  quadra_sesc: [
    {
      id: 'atleta_bruno',
      name: 'Atleta Bruno',
      variant: 1,
      x: 340,
      y: 220,
      patrol: [
        { x: 310, y: 220 },
        { x: 360, y: 220 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Atleta Bruno',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'Aí, Dz! O Acerola tá tentando fazer embaixadinha com bola de basquete e o Jason não para de rir dele!',
        },
      ],
    },
    {
      id: 'torcedora_julia',
      name: 'Aluna Júlia',
      variant: 0,
      x: 112,
      y: 222,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Júlia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Vai lá, Dz! Mete um golaço no canto com o chute carregado que o goleiro deles não pega nem reza braba!',
        },
      ],
    },
  ],

  piscina_sesc: [
    {
      id: 'salva_vidas_serginho',
      name: 'Serginho (Salva-Vidas)',
      variant: 1,
      x: 140,
      y: 56,
      patrol: [
        { x: 120, y: 56 },
        { x: 290, y: 56 },
      ],
      lines: [
        {
          speaker: 'Serginho (Salva-Vidas)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Ei, ô desenhista! Nada de correr na borda da piscina, hein! Já bastam os malucos tentando dar mortal de cima do banco.',
        },
        {
          speaker: 'Serginho (Salva-Vidas)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Se aparecer monstro de tinta aqui, eu meto o apito no ouvido dele até ele vazar.',
        },
      ],
    },
    {
      id: 'aluna_bruna_piscina',
      name: 'Aluna Bruna',
      variant: 0,
      x: 208,
      y: 224,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Bruna',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Melhor lugar do Sesc, na moral. Tem sombra, tem salgado no quiosque e ninguém vem cobrar trabalho de física.',
        },
      ],
    },
  ],

  atelie_artes: [
    {
      id: 'prof_claudio',
      name: 'Prof. Cláudio',
      variant: 2,
      x: 160,
      y: 74,
      patrol: [],
      lines: [
        {
          speaker: 'Prof. Cláudio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Dz! Seu traço tá absurdo, garoto. Só para de desenhar espada gigante na margem da prova, porra... digo, por favor!',
        },
        {
          speaker: 'Prof. Cláudio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Deixei um café preto ali no canto pra dar um gás na criatividade. Pode pegar se precisar!',
        },
      ],
    },
  ],

  corredores_bloco_a: [
    {
      id: 'aluno_corredor',
      name: 'Aluna Camila',
      variant: 0,
      x: 110,
      y: 132,
      patrol: [
        { x: 110, y: 132 },
        { x: 168, y: 132 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Camila',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CREAM,
          text: 'A Biblioteca tá gelada pra caralho hoje... e juro que ouvi uns sussurros vindo daquela porta norte.',
        },
      ],
    },
    {
      id: 'aluno_corredor_2',
      name: 'Aluno Matheus',
      variant: 1,
      x: 300,
      y: 120,
      patrol: [
        { x: 270, y: 120 },
        { x: 356, y: 120 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Matheus',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Tô tentando terminar o resumo de história antes de ir pra quadra, mas a Profa. Helena passou 40 páginas!',
        },
      ],
    },
    {
      id: 'zelador_bloco_a',
      name: 'Seu Marcos (Zelador)',
      variant: 2,
      x: 84,
      y: 80,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Seu Marcos (Zelador)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Ô moleque, se vir alguém rabiscando os armários do Bloco A, me avisa! Acabei de limpar tudo.',
        },
      ],
    },
    {
      id: 'aluno_refugiado_1',
      name: 'Aluno Protegido',
      variant: 1,
      x: 360,
      y: 116,
      patrol: [],
      onlyInChapter1: true,
      lines: [
        {
          speaker: 'Aluno Protegido',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Caraca, o Marcelo Alves segurou a barricada rezando e metendo o pé na porta! Acaba com esses monstros, Dz!',
        },
      ],
    },
  ],

  cantina: [
    {
      id: 'tia_cantina',
      name: 'Tia Sandra',
      variant: 2,
      x: 152,
      y: 86,
      patrol: [],
      lines: [
        {
          speaker: 'Tia Sandra',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Salgado quentinho na hora, meu filho! Se aparecer monstro de tinta aqui eu taco óleo quente na cara dele!',
        },
        {
          speaker: 'Tia Sandra',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Peguei um salgado extra ali do lado, leva na mochila e come pelo Menu [Esc] quando tiver apanhando!',
        },
      ],
    },
    {
      id: 'aluno_cantina_fome',
      name: 'Aluno Cauã',
      variant: 1,
      x: 96,
      y: 136,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Cauã',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'Coxinha de frango com catupiry da Tia Sandra devia ser patrimônio da humanidade, na moral.',
        },
      ],
    },
  ],

  vestiario: [
    {
      id: 'atleta_vestiario',
      name: 'Goleiro Reserva',
      variant: 1,
      x: 190,
      y: 130,
      patrol: [],
      lines: [
        {
          speaker: 'Goleiro Reserva',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'O Acerola derrubou três cones só na canelada hoje! Ainda bem que o Jason leva tudo na esportiva.',
        },
      ],
    },
  ],

  biblioteca: [
    {
      id: 'estudioso_bib',
      name: 'Aluno Thiago',
      variant: 3,
      x: 64,
      y: 160,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Thiago',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Psiu! Silêncio na biblioteca! O Andrey já faz barulho suficiente gritando "CRÍTICO!" lá na área coberta.',
        },
      ],
    },
  ],

  horta_sesc: [
    {
      id: 'jardineiro_antonio',
      name: 'Seu Antônio (Jardineiro)',
      variant: 2,
      x: 164,
      y: 120,
      patrol: [
        { x: 140, y: 120 },
        { x: 240, y: 120 },
      ],
      lines: [
        {
          speaker: 'Seu Antônio (Jardineiro)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'E aí, meu jovem! Cuidado com os pé de alface, viu? Se pisar no meu canteiro eu passo o rastelo na canela!',
        },
        {
          speaker: 'Seu Antônio (Jardineiro)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Tem umas ervas boas ali no canto leste que curam qualquer porrada. Pode pegar sem medo!',
        },
      ],
    },
  ],

  sala_aula_1: [
    {
      id: 'prof_matematica_101',
      name: 'Prof. Ricardo (Matemática)',
      variant: 2,
      x: 160,
      y: 74,
      patrol: [],
      lines: [
        {
          speaker: 'Prof. Ricardo (Matemática)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Dz! Em vez de desenhar espada no caderno, devia estar estudando geometria analítica... embora essa fenda no céu seja um belo paradoxo topológico.',
        },
        {
          speaker: 'Prof. Ricardo (Matemática)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Toma meu café ali no canto se precisar de energia, garoto!',
        },
      ],
    },
    {
      id: 'aluno_diego_101',
      name: 'Aluno Diego',
      variant: 1,
      x: 160,
      y: 126,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Diego',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Esqueci meu caderno aqui na 101 e o prédio inteiro virou filme de terror, puta merda... pega o café do prof ali no canto!',
        },
      ],
    },
  ],

  sala_aula_2: [
    {
      id: 'profa_helena_102',
      name: 'Profa. Helena (História)',
      variant: 0,
      x: 160,
      y: 74,
      patrol: [],
      lines: [
        {
          speaker: 'Profa. Helena (História)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Calma, pessoal! A história sempre sobrevive aos momentos de caos. Mas, sinceramente, eu nunca li sobre monstros de tinta nos livros!',
        },
      ],
    },
    {
      id: 'aluna_marina_102',
      name: 'Aluna Marina',
      variant: 0,
      x: 160,
      y: 126,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Marina',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Me tranquei aqui na 102 quando vi aqueles bichos de tinta no corredor! Deixei um salgado e uma poção ali pros heróis.',
        },
      ],
    },
  ],

  teatro_sesc: [
    {
      id: 'diretor_fabio',
      name: 'Diretor Fábio',
      variant: 2,
      x: 192,
      y: 184,
      patrol: [
        { x: 140, y: 184 },
        { x: 244, y: 184 },
      ],
      lines: [
        {
          speaker: 'Diretor Fábio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Que iluminação roxa dramática lá fora! Eu tentei copiar esse efeito no palco ontem e queimei três refletores!',
        },
        {
          speaker: 'Diretor Fábio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'O show tem que continuar, Dz! Pega um café nos bastidores antes de encarar o ato final.',
        },
      ],
    },
  ],

  capela_patio: [
    {
      id: 'padre_jose',
      name: 'Padre José',
      variant: 3,
      x: 160,
      y: 108,
      patrol: [],
      lines: [
        {
          speaker: 'Padre José',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CREAM,
          text: 'A paz esteja contigo, Marcelo. O Marcelo Alves sempre vem aqui buscar silêncio. Quando o mundo treme, a capela continua de pé.',
        },
      ],
    },
  ],

  terraco_sesc: [
    {
      id: 'fotografa_lucia',
      name: 'Fotógrafa Lúcia',
      variant: 0,
      x: 192,
      y: 96,
      patrol: [],
      lines: [
        {
          speaker: 'Fotógrafa Lúcia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Daqui de cima dá pra ver o Sesc inteiro e até o segundo andar do Bloco B! A vista é linda... tirando a fenda gigante rasgando as nuvens.',
        },
      ],
    },
  ],

  sesc_patio_central: [
    {
      id: 'aluno_patio_1',
      name: 'Estudante Lucas',
      variant: 1,
      x: 196,
      y: 230,
      patrol: [
        { x: 196, y: 230 },
        { x: 260, y: 230 },
        { x: 260, y: 268 },
        { x: 196, y: 268 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'E aí, Dz! Olha esse céu laranja bizarro, mano... tá parecendo tela de abertura de jogo véio de Super Nintendo.',
        },
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Se começar a tocar música épica do nada, eu meto o pé pra casa, nem fudendo que eu fico.',
        },
      ],
      repeatLines: [
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Tô de olho nesse céu ainda, Dz... já achou o resto da turma pelo Sesc?',
        },
      ],
      invadedLines: [
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_RED,
          text: 'EU AVISEI! O céu partiu no meio, mano! Fica firme aí, Dz!',
        },
      ],
    },
    {
      id: 'aluno_patio_2',
      name: 'Aluna Beatriz',
      variant: 0,
      x: 360,
      y: 256,
      patrol: [
        { x: 360, y: 256 },
        { x: 420, y: 256 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Beatriz',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'A prova de matemática me destruiu hoje, que bosta... ainda bem que vai rolar um fut na quadra pra esquecer essa desgraça.',
        },
      ],
      repeatLines: [
        {
          speaker: 'Aluna Beatriz',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Acerola e Jason já devem estar batendo pênalti lá na Quadra, passa lá!',
        },
      ],
    },
    {
      id: 'aluno_patio_3',
      name: 'Estudante Gabriel',
      variant: 3,
      x: 118,
      y: 158,
      patrol: [
        { x: 118, y: 158 },
        { x: 118, y: 214 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Estudante Gabriel',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'A escola principal tá aberta hoje! Se quiser dar uma passada nas salas do Bloco A ou na Biblioteca antes do jogo, tá liberado.',
        },
      ],
    },
    {
      id: 'aluna_patio_4',
      name: 'Aluna Letícia',
      variant: 0,
      x: 428,
      y: 146,
      patrol: [
        { x: 428, y: 146 },
        { x: 468, y: 146 },
      ],
      lines: [
        {
          speaker: 'Aluna Letícia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Você viu a galera reunida na quadra? Dizem que o jogo de hoje vai ser relâmpago, 30 segundos de pura adrenalina!',
        },
      ],
    },
    {
      id: 'seguranca_patio',
      name: 'Seu Roberto (Porteiro)',
      variant: 2,
      x: 272,
      y: 136,
      patrol: [],
      lines: [
        {
          speaker: 'Seu Roberto (Porteiro)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CREAM,
          text: 'Boa tarde, campeão! O Bloco A tá destrancado hoje. Só não vai correr no corredor que o chão tá encerado!',
        },
      ],
    },
    // NEW: NER type - student studying
    {
      id: 'estudante_ner',
      name: 'Aluno Wesle',
      variant: 1,
      x: 220,
      y: 200,
      patrol: [
        { x: 220, y: 200 },
        { x: 280, y: 200 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Wesle',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Nossa, que fenda dimensional absurda... estou tentando calcular a probabilidade disso no meu notebook e o bateria tá acabando!',
        },
      ],
    },
    // NEW: ARTIST type - student drawing
    {
      id: 'aluno_artista',
      name: 'Aluna Dani',
      variant: 0,
      x: 300,
      y: 180,
      patrol: [
        { x: 300, y: 180 },
        { x: 360, y: 180 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Dani',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Tô desenhando a fenda no céu, tá parecendo um portal para outro multiverso! Quer copiar? Tenho caderno pra passar.',
        },
      ],
    },
  ],

  sesc_norte_jardim: [
    {
      id: 'leitor_jardim',
      name: 'Aluno Rafael',
      variant: 3,
      x: 344,
      y: 162,
      patrol: [
        { x: 344, y: 162 },
        { x: 392, y: 162 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Rafael',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Mano, o Mv tá mó esquisito ali perto das árvores... tá admirando o cabelo no celular e segurando um livro preto sinistro!',
        },
      ],
    },
    {
      id: 'monitora_carla',
      name: 'Monitora Carla',
      variant: 0,
      x: 180,
      y: 174,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Monitora Carla',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Ô, Dz! Fala pro pessoal não pisar nas flores do jardim, senão o jardineiro vai comer o fígado de todo mundo.',
        },
      ],
    },
    // NEW: ATHLETE type - playing sports
    {
      id: 'jogador_futebol',
      name: 'Atleta Marcos',
      variant: 1,
      x: 280,
      y: 150,
      patrol: [
        { x: 280, y: 150 },
        { x: 330, y: 150 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Atleta Marcos',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'Ei, corra mais! A bola tá aqui do outro lado da quadra e o tempo tá correndo, gente não para não!',
        },
      ],
    },
    // NEW: READER type - reading a book
    {
      id: 'jardinheiro_ner',
      name: 'Aluno Thiago',
      variant: 0,
      x: 200,
      y: 180,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Thiago',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Estou lendo sobre as antigas profecias do Sesc... parece que toda fenda dimensional tem algo a ver com o Grimório antigo.',
        },
      ],
    },
  ],

  area_coberta: [
    {
      id: 'nerd_pedro',
      name: 'Nerd Pedro',
      variant: 3,
      x: 108,
      y: 150,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Nerd Pedro',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Tentei jogar o RPG do Andrey ontem e tirei 1 no dado três vezes seguidas. Meu guerreiro morreu tropeçando numa pedra, vai se lascar.',
        },
      ],
    },
    {
      id: 'aluna_sofia_coberta',
      name: 'Aluna Sofia',
      variant: 0,
      x: 232,
      y: 168,
      patrol: [
        { x: 210, y: 168 },
        { x: 268, y: 168 },
      ],
      lines: [
        {
          speaker: 'Aluna Sofia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'O cheiro do salgado da Tia Sandra tá atravessando a área coberta inteira! Impossível estudar assim.',
        },
      ],
    },
    // NEW: ATHLETE type - running
    {
      id: 'corredor_atoleta',
      name: 'Atleta Rafael',
      variant: 1,
      x: 150,
      y: 120,
      patrol: [
        { x: 150, y: 120 },
        { x: 230, y: 120 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Atleta Rafael',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'Treino de resistência! Consegui correr de um lado para outro da área coberta sem parar 10 vezes seguidas!',
        },
      ],
    },
    // NEW: ARTIST type - sketching
    {
      id: 'esboçista',
      name: 'Aluna Camila',
      variant: 0,
      x: 300,
      y: 170,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Camila',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Estou fazendo esboços dos seres de tinta... já peguei 3 ideias legal pra habilidades novas, na moral!',
        },
      ],
    },
  ],

  quadra_sesc: [
    {
      id: 'atleta_bruno',
      name: 'Atleta Bruno',
      variant: 1,
      x: 340,
      y: 220,
      patrol: [
        { x: 310, y: 220 },
        { x: 360, y: 220 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Atleta Bruno',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'Aí, Dz! O Acerola tá tentando fazer embaixadinha com bola de basquete e o Jason não para de rir dele!',
        },
      ],
    },
    {
      id: 'torcedora_julia',
      name: 'Aluna Júlia',
      variant: 0,
      x: 112,
      y: 222,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Júlia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Vai lá, Dz! Mete um golaço no canto com o chute carregado que o goleiro deles não pega nem reza braba!',
        },
      ],
    },
    // NEW: NER type - studying play strategy
    {
      id: 'estratégista',
      name: 'Aluno Henrique',
      variant: 0,
      x: 240,
      y: 210,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Henrique',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Estudo as fraquezas de cada herói antes do jogo. O Acerola tem alta defesa mas baixa velocidade, cuidado com o rush!',
        },
      ],
    },
    // NEW: More ARTIST type - breakdancing
    {
      id: 'bailarino',
      name: 'Bailarino Leo',
      variant: 2,
      x: 120,
      y: 230,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Bailarino Leo',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'A dança é minha guerra, man! Cada movimento é um combobox diferente, testando esquiva e ritmo pra quando a fenda abrir!',
        },
      ],
    },
  ],

  piscina_sesc: [
    {
      id: 'salva_vidas_serginho',
      name: 'Serginho (Salva-Vidas)',
      variant: 1,
      x: 140,
      y: 56,
      patrol: [
        { x: 120, y: 56 },
        { x: 290, y: 56 },
      ],
      lines: [
        {
          speaker: 'Serginho (Salva-Vidas)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Ei, ô desenhista! Nada de correr na borda da piscina, hein! Já bastam os malucos tentando dar mortal de cima do banco.',
        },
        {
          speaker: 'Serginho (Salva-Vidas)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Se aparecer monstro de tinta aqui, eu meto o apito no ouvido dele até ele vazar.',
        },
      ],
    },
    {
      id: 'aluna_bruna_piscina',
      name: 'Aluna Bruna',
      variant: 0,
      x: 208,
      y: 224,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Bruna',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Melhor lugar do Sesc, na moral. Tem sombra, tem salgado no quiosque e ninguém vem cobrar trabalho de física.',
        },
      ],
    },
    // NEW: NER type - reading at pool
    {
      id: 'leitor_piscina',
      name: 'Aluno Renato',
      variant: 0,
      x: 160,
      y: 100,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Renato',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Nada de correr! Ebook sobre histórias de multiverso aberto, to tentando ler na espreguiçadeira antes do mergulho.',
        },
      ],
    },
    // NEW: ARTIST type - painting
    {
      id: 'pintor_sesc',
      name: 'Aluno Vinícius',
      variant: 0,
      x: 280,
      y: 80,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Vinícius',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Pintando o por do sol da fenda dimensional... as cores mudam dependendo do ângulo, é absurdo!',
        },
      ],
    },
  ],

  atelie_artes: [
    {
      id: 'prof_claudio',
      name: 'Prof. Cláudio',
      variant: 2,
      x: 160,
      y: 74,
      patrol: [],
      lines: [
        {
          speaker: 'Prof. Cláudio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Dz! Seu traço tá absurdo, garoto. Só para de desenhar espada gigante na margem da prova, porra... digo, por favor!',
        },
        {
          speaker: 'Prof. Cláudio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Deixei um café preto ali no canto pra dar um gás na criatividade. Pode pegar se precisar!',
        },
      ],
    },
    // NEW: More ARTIST type - digital art
    {
      id: 'artista_digital',
      name: 'Aluna Rafa',
      variant: 0,
      x: 200,
      y: 50,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Rafa',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Trabalho com arte digital no laboratório vizinho. As camadas desse brush set são do outro mundo, literalmente!',
        },
      ],
    },
  ],

  corredores_bloco_a: [
    {
      id: 'aluno_corredor',
      name: 'Aluna Camila',
      variant: 0,
      x: 110,
      y: 132,
      patrol: [
        { x: 110, y: 132 },
        { x: 168, y: 132 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Camila',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CREAM,
          text: 'A Biblioteca tá gelada pra caralho hoje... e juro que ouvi uns sussurros vindo daquela porta norte.',
        },
      ],
    },
    {
      id: 'aluno_corredor_2',
      name: 'Aluno Matheus',
      variant: 1,
      x: 300,
      y: 120,
      patrol: [
        { x: 270, y: 120 },
        { x: 356, y: 120 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Matheus',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Tô tentando terminar o resumo de história antes de ir pra quadra, mas a Profa. Helena passou 40 páginas!',
        },
      ],
    },
    {
      id: 'zelador_bloco_a',
      name: 'Seu Marcos (Zelador)',
      variant: 2,
      x: 84,
      y: 80,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Seu Marcos (Zelador)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Ô moleque, se vir alguém rabiscando os armários do Bloco A, me avisa! Acabei de limpar tudo.',
        },
      ],
    },
    // NEW: NER type - studying in corridor
    {
      id: 'estudante_corredor',
      name: 'Aluna Fernanda',
      variant: 0,
      x: 200,
      y: 100,
      patrol: [
        { x: 200, y: 100 },
        { x: 250, y: 100 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Fernanda',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Revisando as anomalias do Capítulo 1... preciso decorar todas as fraquezas dos seres de tinta pra sobreviver!',
        },
      ],
    },
    // NEW: ATHLETE type - exercising
    {
      id: 'exercitando',
      name: 'Aluno Rafael',
      variant: 0,
      x: 340,
      y: 90,
      patrol: [
        { x: 340, y: 90 },
        { x: 390, y: 90 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Rafael',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'Flexões! 40 de uma vez só. Manter o corpo em forma é essencial pra aguentar as batalhas no Sesc.',
        },
      ],
    },
  ],

  cantina: [
    {
      id: 'tia_cantina',
      name: 'Tia Sandra',
      variant: 2,
      x: 152,
      y: 86,
      patrol: [],
      lines: [
        {
          speaker: 'Tia Sandra',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Salgado quentinho na hora, meu filho! Se aparecer monstro de tinta aqui eu taco óleo quente na cara dele!',
        },
        {
          speaker: 'Tia Sandra',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Peguei um salgado extra ali do lado, leva na mochila e come pelo Menu [Esc] quando estiver apanhando!',
        },
      ],
    },
    {
      id: 'aluno_cantina_fome',
      name: 'Aluno Cauã',
      variant: 1,
      x: 96,
      y: 136,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Cauã',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'Coxinha de frango com catupiry da Tia Sandra devia ser patrimônio da humanidade, na moral.',
        },
      ],
    },
    // NEW: ARTIST type - talking about food as art
    {
      id: 'food_artist',
      name: 'Aluno Gustavo',
      variant: 0,
      x: 220,
      y: 100,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Gustavo',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Cada salgado tem sua textura e sabor, é quase uma arte culinária de outro multiverso, na moral!',
        },
      ],
    },
    // NEW: READER type - discussing books
    {
      id: 'bookworm',
      name: 'Aluna Clara',
      variant: 0,
      x: 300,
      y: 110,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Clara',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Terminei de ler sobre as lendas do Sesc ontem. A história do Vigia e do Grimório original é mais assustadora que qualquer monstro de tinta.',
        },
      ],
    },
  ],

  vestiario: [
    {
      id: 'atleta_vestiario',
      name: 'Goleiro Reserva',
      variant: 1,
      x: 190,
      y: 130,
      patrol: [],
      lines: [
        {
          speaker: 'Goleiro Reserva',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'O Acerola derrubou três cones só na canelada hoje! Ainda bem que o Jason leva tudo na esportiva.',
        },
      ],
    },
    // NEW: ATHLETE type - warming up
    {
      id: 'goleiro_warming',
      name: 'Goleiro Treino',
      variant: 0,
      x: 150,
      y: 100,
      patrol: [],
      lines: [
        {
          speaker: 'Goleiro Treino',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Aquecimento de mãos! Tô soltando a bola pra lateral esquerda há 20 minutos, tentando melhorar o tempo de resposta.',
        },
      ],
    },
  ],

  biblioteca: [
    {
      id: 'estudioso_bib',
      name: 'Aluno Thiago',
      variant: 3,
      x: 64,
      y: 160,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Thiago',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Psiu! Silêncio na biblioteca! O Andrey já faz barulho suficiente gritando "CRÍTICO!" lá na área coberta.',
        },
      ],
    },
    // NEW: More NER type - researching
    {
      id: 'pesquisador',
      name: 'Aluno Bernardo',
      variant: 0,
      x: 180,
      y: 140,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Bernardo',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Consultando o arquivo antigo sobre o Grimório... as runas aqui têm uma energia que combina com a do Andrey, estranho!',
        },
      ],
    },
    // NEW: ARTIST type - writing
    {
      id: 'redator',
      name: 'Aluna Patrícia',
      variant: 0,
      x: 260,
      y: 150,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Patrícia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Estou escrevendo um relato sobre as batalhas do Dz. Quer publicar no jornal do Sesc quando terminar!',
        },
      ],
    },
  ],

  horta_sesc: [
    {
      id: 'jardineiro_antonio',
      name: 'Seu Antônio (Jardineiro)',
      variant: 2,
      x: 164,
      y: 120,
      patrol: [
        { x: 140, y: 120 },
        { x: 240, y: 120 },
      ],
      lines: [
        {
          speaker: 'Seu Antônio (Jardineiro)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'E aí, meu jovem! Cuidado com os pé de alface, viu? Se pisar no meu canteiro eu passo o rastelo na canela!',
        },
        {
          speaker: 'Seu Antônio (Jardineiro)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Tem umas ervas boas ali no canto leste que curam qualquer porrada. Pode pegar sem medo!',
        },
      ],
    },
    // NEW: READER type - gardening as meditation
    {
      id: 'meditacao_verde',
      name: 'Aluna Beatriz',
      variant: 0,
      x: 240,
      y: 100,
      patrol: [
        { x: 240, y: 100 },
        { x: 300, y: 100 },
      ],
      lines: [
        {
          speaker: 'Aluna Beatriz',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Regar as plantas é minha meditação. Conectar a natureza com a energia do multiverso ajuda a manter o equilíbrio interior.',
        },
      ],
    },
  ],

  sala_aula_1: [
    {
      id: 'prof_matematica_101',
      name: 'Prof. Ricardo (Matemática)',
      variant: 2,
      x: 160,
      y: 74,
      patrol: [],
      lines: [
        {
          speaker: 'Prof. Ricardo (Matemática)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Dz! Em vez de desenhar espada no caderno, devia estar estudando geometria analítica... embora essa fenda no céu seja um belo paradoxo topológico.',
        },
        {
          speaker: 'Prof. Ricardo (Matemática)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Toma meu café ali no canto se precisar de energia, garoto!',
        },
      ],
    },
    {
      id: 'aluno_diego_101',
      name: 'Aluno Diego',
      variant: 1,
      x: 160,
      y: 126,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Diego',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Esqueci meu caderno aqui na 101 e o prédio inteiro virou filme de terror, puta merda... pega o café do prof ali no canto!',
        },
      ],
    },
    // NEW: NER type - taking notes
    {
      id: 'anotador',
      name: 'Aluna Julia',
      variant: 0,
      x: 160,
      y: 180,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Julia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Fazendo anotações sobre as fraquezas elementais... o fogo fraco contra sombras, água contra fogo, padrão clássico!',
        },
      ],
    },
    // NEW: ATHLETE type - PE class
    {
      id: 'aluno_pe',
      name: 'Aluno Carlos',
      variant: 0,
      x: 160,
      y: 200,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Carlos',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'PE hoje! Correndo volta e volta no quadra... tentando superar o tempo do Dz que já é lendário!',
        },
      ],
    },
  ],

  sala_aula_2: [
    {
      id: 'profa_helena_102',
      name: 'Profa. Helena (História)',
      variant: 0,
      x: 160,
      y: 74,
      patrol: [],
      lines: [
        {
          speaker: 'Profa. Helena (História)',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Calma, pessoal! A história sempre sobrevive aos momentos de caos. Mas, sinceramente, eu nunca li sobre monstros de tinta nos livros!',
        },
      ],
    },
    {
      id: 'aluna_marina_102',
      name: 'Aluna Marina',
      variant: 0,
      x: 160,
      y: 126,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Marina',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Me tranquei aqui na 102 quando vi aqueles bichos de tinta no corredor! Deixei um salgado e uma poção ali pros heróis.',
        },
      ],
    },
    // NEW: READER type - history enthusiast
    {
      id: 'historiador',
      name: 'Aluno Roberto',
      variant: 0,
      x: 160,
      y: 180,
      patrol: [],
      lines: [
        {
          speaker: 'Aluno Roberto',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Lendo sobre as antigas civilizações do Sesc... sabia que o Bloco A já existia antes da fundação oficial do campus?',
        },
      ],
    },
    // NEW: ARTIST type - mural painting
    {
      id: 'muralista',
      name: 'Aluna Vitória',
      variant: 0,
      x: 160,
      y: 200,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Vitória',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Pintando um mural no corredor 102 retratando as heroínas do Sesc. O Dz parece um verdadeiro lendário na tela!',
        },
      ],
    },
  ],

  teatro_sesc: [
    {
      id: 'diretor_fabio',
      name: 'Diretor Fábio',
      variant: 2,
      x: 192,
      y: 184,
      patrol: [
        { x: 140, y: 184 },
        { x: 244, y: 184 },
      ],
      lines: [
        {
          speaker: 'Diretor Fábio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Que iluminação roxa dramática lá fora! Eu tentei copiar esse efeito no palco ontem e queimei três refletores!',
        },
        {
          speaker: 'Diretor Fábio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'O show tem que continuar, Dz! Pega um café nos bastidores antes de encarar o ato final.',
        },
      ],
    },
    // NEW: ARTIST type - stage acting
    {
      id: 'ator_principal',
      name: 'Ator Lucas',
      variant: 0,
      x: 120,
      y: 160,
      patrol: [],
      lines: [
        {
          speaker: 'Ator Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Ensaiando o monólogo final do Ato 1... "Eis o herói que enfrentou o multiverso, e ele tremia de medo!"',
        },
      ],
    },
    // NEW: NER type - tech crew
    {
      id: 'tech_crew',
      name: 'Tech Bruno',
      variant: 0,
      x: 280,
      y: 170,
      patrol: [],
      lines: [
        {
          speaker: 'Tech Bruno',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Testando o sistema de holofotes e a luz roxa. O console tá enviando sinais estranhos pros refletores, tipo... mágica antiga?!',
        },
      ],
    },
  ],

  capela_patio: [
    {
      id: 'padre_jose',
      name: 'Padre José',
      variant: 3,
      x: 160,
      y: 108,
      patrol: [],
      lines: [
        {
          speaker: 'Padre José',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CREAM,
          text: 'A paz esteja contigo, Marcelo. O Marcelo Alves sempre vem aqui buscar silêncio. Quando o mundo treme, a capela continua de pé.',
        },
      ],
    },
    // NEW: ARTIST type - church music
    {
      id: 'músico_capela',
      name: 'Márcia',
      variant: 0,
      x: 100,
      y: 120,
      patrol: [],
      lines: [
        {
          speaker: 'Márcia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Cantando hinos antigos aqui na capela... a música ajuda a manter a espiritualidade quando as fendas dimensãoes abrem.',
        },
      ],
    },
  ],

  terraco_sesc: [
    {
      id: 'fotógrafa_lucia',
      name: 'Fotógrafa Lúcia',
      variant: 0,
      x: 192,
      y: 96,
      patrol: [],
      lines: [
        {
          speaker: 'Fotógrafa Lúcia',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Daqui de cima dá pra ver o Sesc inteiro e até o segundo andar do Bloco B! A vista é linda... tirando a fenda gigante rasgando as nuvens.',
        },
      ],
    },
    // NEW: ARTIST type - photography
    {
      id: 'fotógrafo',
      name: 'Fábio',
      variant: 0,
      x: 250,
      y: 70,
      patrol: [],
      lines: [
        {
          speaker: 'Fábio',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'Tirando foto da fenda dimensional... a velocidade de obturador não dá conta de capturar a energia pura, parece um fantasma!',
        },
      ],
    },
    // NEW: ATHLETE type - exercising on terrace
    {
      id: 'terrace_fit',
      name: 'Aluna Training',
      variant: 0,
      x: 300,
      y: 100,
      patrol: [],
      lines: [
        {
          speaker: 'Aluna Training',
          portrait: PORTRAITS.NPC,
          color: PALETTE.ORANGE,
          text: 'Treino ao ar livre! Flexões no terraço do Sesc, a vista motiva mais que qualquer academia comum.',
        },
      ],
    },
  ],

  // =========================================================================
  // GALERIA BLOCO C (CORREDOR + 25 SALAS COM 1–2 NPCS EM CADA)
  // =========================================================================
  bloco_c_galeria: [
    {
      id: 'gal_aluna_1',
      name: 'Aluna Sofia',
      variant: 0,
      x: 160,
      y: 112,
      patrol: [{ x: 160, y: 112 }, { x: 260, y: 112 }],
      lines: [{ speaker: 'Aluna Sofia', portrait: PORTRAITS.NPC, color: PALETTE.CYAN, text: 'Esse corredor das 25 salas é gigante! Tem música, dança, academia, cinema e até estufa!' }],
    },
    {
      id: 'gal_aluno_2',
      name: 'Aluno Pedro',
      variant: 1,
      x: 420,
      y: 112,
      patrol: [{ x: 420, y: 112 }, { x: 520, y: 112 }],
      lines: [{ speaker: 'Aluno Pedro', portrait: PORTRAITS.NPC, color: PALETTE.BRIGHT_GOLD, text: 'Tô procurando meu armário aqui no Bloco C... juro que era perto da Sala de Jogos.' }],
    },
    // NEW: More diverse Bloco C NPCs
    {
      id: 'gal_ner_1',
      name: 'Estudante Nerd',
      variant: 0,
      x: 200,
      y: 100,
      patrol: [{ x: 200, y: 100 }, { x: 300, y: 100 }],
      lines: [{ speaker: 'Estudante Nerd', portrait: PORTRAITS.NPC, color: PALETTE.CYAN, text: 'Estou analisando a energia mágica das runas aqui no Bloco C. Altamente volátil!' }],
    },
    {
      id: 'gal_athlete_1',
      name: 'Atleta Galeria',
      variant: 1,
      x: 380,
      y: 120,
      patrol: [{ x: 380, y: 120 }, { x: 480, y: 120 }],
      lines: [{ speaker: 'Atleta Galeria', portrait: PORTRAITS.NPC, color: PALETTE.ORANGE, text: 'Treino de agilidade entre as salas! Consegui driblar 10 NPCs seguidos!' }],
    },
    {
      id: 'gal_reader_1',
      name: 'Leitor Sério',
      variant: 0,
      x: 150,
      y: 90,
      patrol: [{ x: 150, y: 90 }, { x: 250, y: 90 }],
      lines: [{ speaker: 'Leitor Sério', portrait: PORTRAITS.NPC, color: PALETTE.LIME, text: 'Lendo sobre as profecias do multiverso em voz baixa. Shhh!' }],
    },
    {
      id: 'gal_artist_1',
      name: 'Artista Plástica',
      variant: 0,
      x: 500,
      y: 110,
      patrol: [{ x: 500, y: 110 }, { x: 600, y: 110 }],
      lines: [{ speaker: 'Artista Plástica', portrait: PORTRAITS.NPC, color: PALETTE.BRIGHT_GOLD, text: 'Desenhando a geometria sagrada do Bloco C. A proporção áurea tá em todo lugar!' }],
    },
  ],
};

// Popula automaticamente 1–2 NPCs temáticos em cada uma das 25 salas do Bloco C
const BLOCO_C_ROOM_NPCS = {
  sala_musica: [
    ['Prof. Maestro Caio', 3, 128, 124, 'Afina esse violão! Mesmo com o multiverso tremendo, o ensaio da banda do Sesc não para!'],
    ['Aluna Clara', 0, 208, 136, 'Tô treinando bateria aqui. Se aparecer monstro de tinta, eu derrubo no solo!'],
  ],
  sala_danca: [
    ['Profa. Camila', 0, 156, 112, 'Postura reta, respiração firme! A dança ajuda a manter o equilíbrio até nas batalhas.'],
    ['Bailarina Júlia', 2, 224, 146, 'O espelho panorâmico daqui é perfeito pra treinar esquiva e passos rápidos!'],
  ],
  academia_sesc: [
    ['Personal Bruno', 1, 184, 118, 'Sem dor, sem ganho! Hidrate-se e use toalha antes de encarar o Arquiteto!'],
    ['Atleta Renata', 0, 116, 152, 'Correndo na esteira pra aumentar a velocidade de esquiva!'],
  ],
  enfermaria_sesc: [
    ['Enfermeira Paula', 0, 220, 130, 'Se machucou no pátio? Sempre mantenha poções e kits de primeiros socorros no inventário!'],
  ],
  secretaria_sesc: [
    ['Secretária Marta', 0, 156, 126, 'Bem-vindo à Secretaria do Sesc! Documentos em dia, alunos seguros.'],
  ],
  diretoria_sesc: [
    ['Diretor Roberto', 3, 160, 132, 'Dz! Conto com você e seus amigos para proteger o campus do Sesc!'],
    ['Assistente Ana', 0, 92, 154, 'O Diretor está acompanhando todos os relatórios das anomalias no Bloco A e B.'],
  ],
  sala_professores: [
    ['Prof. Marcos', 3, 124, 138, 'Um café fresquinho na Sala dos Professores salva qualquer dia corrido!'],
    ['Profa. Helena', 0, 212, 142, 'Corrigindo provas enquanto o céu lá fora fica roxo... vida de docente não é fácil.'],
  ],
  lab_informatica: [
    ['Técnico Igor', 1, 140, 132, 'Os servidores do Sesc detectaram picos de energia estranhos vindos do Grimório!'],
    ['Aluna Bia', 0, 212, 146, 'Tô programando um joguinho 16-bit de SNES aqui no laboratório!'],
  ],
  lab_robotica: [
    ['Prof. Eduardo', 3, 156, 116, 'Nossos protótipos de robôs estão quase prontos pra ajudar na defesa do campus!'],
  ],
  lab_quimica: [
    ['Profa. Patrícia', 0, 148, 126, 'Cuidado com os frascos! Misturar reagentes errados dá quase tanto trabalho quanto uma fenda dimensional.'],
  ],
  sala_jogos: [
    ['Aluno Diego', 1, 152, 142, 'Bora um ping-pong ou pebolim? O fliperama tá ligado também!'],
    ['Aluna Lari', 0, 224, 148, 'Bati o recorde da máquina de fliperama hoje!'],
  ],
  brinquedoteca: [
    ['Monitora Tati', 0, 156, 124, 'Mantendo a brinquedoteca organizada e segura para os pequenos!'],
  ],
  auditorio_sesc: [
    ['Produtor Léo', 1, 156, 108, 'Testando os holofotes e o som do auditório. O grande evento do Sesc vai ser épico!'],
  ],
  sala_cinema: [
    ['Projecionista Rui', 3, 156, 112, 'Sessão especial de clássicos no Cine Sesc! Silêncio na sala, o filme já vai começar!'],
  ],
  galeria_arte: [
    ['Curadora Alice', 0, 156, 132, 'Seus desenhos têm uma energia incrível, Dz! Um dia vão estar expostos aqui.'],
  ],
  cafeteria_sesc: [
    ['Barista Tiago', 1, 144, 116, 'Café expresso, cappuccino e salgado quentinho saindo na hora!'],
    ['Aluna Nina', 0, 220, 150, 'Melhor café do Sesc inteiro fica aqui na Cafeteria Gourmet.'],
  ],
  livraria_sesc: [
    ['Livreiro Bento', 3, 156, 124, 'Temos HQs, mangás e livros de RPG! Só não mexa em grimórios suspeitos...'],
  ],
  sala_estudos_1: [
    ['Monitora Carla', 0, 124, 118, 'Shhh! Área de silêncio total na Sala de Estudos A.'],
    ['Aluno Vinícius', 1, 206, 146, 'Estudando pra prova final de história do multiverso...'],
  ],
  sala_estudos_2: [
    ['Aluna Fernanda', 0, 156, 128, 'Aqui na Sala de Estudos B o pessoal faz trabalho em grupo!'],
  ],
  sala_aula_103: [
    ['Prof. Gustavo', 3, 156, 118, 'Sala 103 pronta para a aula de hoje!'],
  ],
  sala_aula_104: [
    ['Profa. Marina', 0, 156, 118, 'Na Sala 104 estamos revisando ciências e física quântica!'],
  ],
  sala_aula_105: [
    ['Prof. André', 1, 156, 118, 'Sala 105! Sempre bom dar uma pausa e explorar o Sesc.'],
  ],
  deposito_esportes: [
    ['Treinador Sérgio', 3, 156, 126, 'Bolas de futsal, basquete, cones e colchonetes... tudo conferido aqui no depósito!'],
  ],
  estufa_horta: [
    ['Jardineiro Chico', 3, 156, 126, 'As mudas da estufa estão crescendo fortes! A natureza sempre renova a esperança.'],
  ],
  praca_convivencia: [
    ['Aluna Giovana', 0, 118, 138, 'Adoro descansar perto da fonte aqui na Praça de Convivência!'],
    ['Aluno Matheus', 1, 204, 138, 'O clima aqui é super tranquilo, parece até que não tem invasão lá fora.'],
  ],
};

Object.entries(BLOCO_C_ROOM_NPCS).forEach(([roomId, list]) => {
  RANDOM_NPCS_BY_MAP[roomId] = list.map(([name, variant, x, y, text], idx) => ({
    id: `${roomId}_npc_${idx}`,
    name,
    variant,
    x,
    y,
    patrol: [],
    lines: [{ speaker: name, portrait: PORTRAITS.NPC, color: PALETTE.CREAM, text }],
  }));
});
