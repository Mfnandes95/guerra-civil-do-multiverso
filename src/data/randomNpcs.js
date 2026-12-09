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
          text: 'Aí, Lima! O Acerola tá tentando fazer embaixadinha com bola de basquete e o Jason não para de rir dele!',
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
    ['Diretor Roberto', 3, 160, 132, 'Marcelo! Conto com você e seus amigos para proteger o campus do Sesc!'],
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
    ['Curadora Alice', 0, 156, 132, 'Seus desenhos têm uma energia incrível, Marcelo Lima! Um dia vão estar expostos aqui.'],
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
