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
          text: 'E aí, Lima! Olha esse céu laranja bizarro, mano... tá parecendo tela de abertura de jogo véio de Super Nintendo.',
        },
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Se começar a tocar música épica do nada, eu meto o pé pra casa, nem fudendo que eu fico.',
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
          text: 'Mano, o Marcelo Vitor tá mó esquisito ali no ipê... tá lendo um livro preto que parece soltar fumaça roxa, que porra é aquela?',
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
          text: 'Ô, Lima! Fala pro pessoal não pisar nas flores do jardim, senão o jardineiro vai comer o fígado de todo mundo.',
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
          text: 'Aí, Lima, se o Felipe tomar mais um frango hoje a gente aposenta ele e bota um cone no gol.',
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
          text: 'Vai lá, Lima! Mete um golaço no canto com o chute carregado que o goleiro deles não pega nem reza braba!',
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
          text: 'Marcelo Lima! Seu traço tá absurdo, garoto. Só para de desenhar espada gigante na margem da prova, porra... digo, por favor!',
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
          text: 'Caraca, o Marcelo Alves segurou a barricada rezando e metendo o pé na porta! Acaba com esses monstros, Lima!',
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
          text: 'O Felipe tá se achando o Neuer hoje, véi! Quase deslocou o ombro pra defender um chute do Vitor.',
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
          text: 'Marcelo Lima! Em vez de desenhar espada no caderno, devia estar estudando geometria analítica... embora essa fenda no céu seja um belo paradoxo topológico.',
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
          text: 'O show tem que continuar, Lima! Pega um café nos bastidores antes de encarar o ato final.',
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
};
