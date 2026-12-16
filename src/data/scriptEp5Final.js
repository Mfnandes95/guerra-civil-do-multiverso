/**
 * scriptEp5Final.js — Roteiro Canônico Definitivo do EPISÓDIO 5: O ÚLTIMO DIA DO MULTIVERSO (v3.0 — 22 Cenas).
 * Grande Final da Saga Guerra Civil do Multiverso:
 * - Retorno ao Sesc Convergente + 3 Selos da Memória
 * - Intervenção de O Vigia + Queda de O Arquiteto Supremo
 * - Mv, Administrador Central do Multiverso (6 Fases) -> Decapitado por Dz na Fase 6
 * - Reescrita do LegoVerso + Despedida + Rádios de Lipe + 4 Epílogos + Pós-Créditos (Parte II)
 */

export const EP5_VIGIA_PRESETS = {
  ep5_abertura: {
    title: 'O VIGIA — EPISÓDIO 5: O ÚLTIMO DIA',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Continuar',
    lines: [
      'O Sesc Convergente flutua no fim do tempo. Quebre os 3 Selos nos setores da escola para abrir o Pátio Central.',
    ],
  },
  ep5_arquiteto_supremo: {
    title: 'O VIGIA — A QUEDA DO ARQUITETO',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Space', 'KeyZ'],
    hint: '[E] Lutar ao lado do Vigia',
    lines: [
      'Eu quebrei o juramento para segurar o Reset Absoluto. Usem todos os 8 heróis ([1-8]) e derrubem O Arquiteto Supremo!',
    ],
  },
  ep5_mv_admin_central: {
    title: 'O VIGIA — ADMINISTRADOR CENTRAL (6 FASES)',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Space', 'KeyZ'],
    hint: '[E] Confronto Final',
    lines: [
      'Mv absorveu o poder divino do Trono. Sobreviva às 6 Fases e finalize com Dz usando a Coroa de 7 Pontas [R]!',
    ],
  },
};

// =============================================================================
// ABERTURA — A CATRACA DO VAZIO (CENAS 01–02)
// =============================================================================
export const EP5_CENA01_SOM_CATRACA = [
  { speaker: 'O Vigia', text: 'No primeiro dia, eu pedi que você guardasse o som da catraca girando uma última vez.' },
  { speaker: 'O Vigia', text: 'Hoje, no fim do tempo, ela gira de novo. E desta vez... eu não vou ficar apenas assistindo.' },
];

export const EP5_CENA02_VOLTA_COMECO = [
  { speaker: 'Marcelo Lima', text: '...A catraca. O mural de avisos. Até a máquina de salgadinho com o pacote preso na mola B4.' },
  { speaker: 'Acerola', text: 'Jogador, a gente voltou pro mapa do Episódio 1... só que com filtro de apocalipse e céu de chefe final!' },
  { speaker: 'Boleto', text: 'O Arquiteto trancou o Pátio Central com três selos de apagamento nos setores da escola.' },
  { speaker: 'Lipe, o Mago', text: 'E lá no alto da Grande Escadaria... eu sinto o Arquiteto e o Mv se encarando agora mesmo.' },
  { speaker: 'Dz-Aranha', text: 'Dividimos os setores, quebramos os três selos e subimos pro pátio. Ninguém fica pra trás hoje.' },
];

// =============================================================================
// ATO I — OS TRÊS SETORES DA MEMÓRIA (CENAS 03–05)
// =============================================================================
export const EP5_CENA03_QUADRA = [
  { speaker: 'Jason', text: 'Lembra desse gol, Acerola? Foi aqui que tu chutou a bola de borracha maciça na minha cara.' },
  { speaker: 'Acerola', text: 'E hoje tu segura tiro de canhão dimensional com escudo de luz sólida. Evolução nota dez, goleiro!' },
  { speaker: 'Jason-Holograma', text: 'Mostrem pro sistema o que uma linha de frente de verdade faz.' },
];

export const EP5_CENA04_BIBLIOTECA = [
  { speaker: 'Andrey', text: 'Não acredito... o meu Pontes de Miranda Volume 1! Ele sobreviveu à fuga do Sesc!' },
  { speaker: 'Andrey-Livro', text: 'Então vamos usar a jurisprudência certa pra cassar o segundo selo do Arquiteto.' },
  { speaker: 'Alves', text: 'E a luz da Capela ainda tá acesa. Vade retro, quá-quá — vamos limpar esse vazio!' },
];

export const EP5_CENA05_FIGUEIRA = [
  { speaker: 'Marya-Energia', text: 'É a mesma ligação que eu nunca pude atender antes da minha casa sumir na BR-364.' },
  { speaker: 'Marya', text: 'Olha pra mim. Hoje a gente fecha essa conta. O Arquiteto não vai apagar mais nenhuma família.' },
  { speaker: 'Marcelo Lima', text: 'Três selos abertos. O caminho pro Pátio Central tá livre. Vamos terminar o último dia no Sesc!' },
];

// =============================================================================
// ATO II — A QUEDA DO ARQUITETO & O ADMINISTRADOR CENTRAL (CENAS 06–09)
// =============================================================================
export const EP5_CENA06_INTERVENCAO_VIGIA = [
  { speaker: 'O Vigia', text: 'Já basta, Arquiteto. Você não apagará esta página.' },
  { speaker: 'O Arquiteto', text: 'O Vigia?! Você quebrou o voto eterno por sete mortais?!' },
  { speaker: 'Acerola', text: 'PERAÍ!! QUEM É ESSE CARA PRATEADO GIGANTE?! TINHA UM NARRADOR ATRÁS DA GENTE DESDE O EPISÓDIO 1?!' },
  { speaker: 'O Vigia', text: 'Você conversou comigo por cinco episódios sem nunca me enxergar, garoto do TI. Acabem com ele agora!' },
];

export const EP5_CENA07_ARQUITETO_DERROTA = [
  { speaker: 'O Arquiteto', text: 'Impossível... minha arquitetura... está se desfazendo...' },
];

export const EP5_CENA08_ABSORCAO_MV = [
  { speaker: 'Marcelo Lima', text: 'MV, NÃO!!' },
  { speaker: 'Mv', text: 'O Arquiteto morreu. O sistema caiu. E eu acabei de herdar as chaves de toda a criação!' },
];

export const EP5_CENA09_MV_ADMIN_CENTRAL = [
  { speaker: 'Mv', text: 'Olhem pro seu novo deus, amigos. Eu não sou mais aluno, nem peão, nem vilão de passagem.' },
  { speaker: 'Mv', text: 'Eu sou o Administrador Central do Multiverso! E vocês são o primeiro erro que eu vou deletar!' },
  { speaker: 'Jason', text: 'A gente já derrubou um deus hoje, Mv. Não vai ser diferente com você!' },
  { speaker: 'Marcelo Lima', text: 'Você não deixou escolha pra nenhum de nós, Mv. Vamos acabar com isso agora!' },
];

// =============================================================================
// ATO III — BATALHA FINAL 6 FASES & DECAPITAÇÃO DE MV (CENAS 10–11)
// =============================================================================
export const EP5_CENA10_FASE6_DUELO_DZ = [
  { speaker: 'Mv', text: 'Você não tem coragem, Lima!! Você é só o garoto do caderno!!' },
  { speaker: 'Marcelo Lima', text: 'Eu não sou mais só o garoto do caderno, Mv. Acabou.' },
];

export const EP5_CENA11_DECAPITACAO_POS = [
  { speaker: 'Marcelo Lima', text: '...Descansa, Mv.' },
  { speaker: 'Alves', text: 'Que Deus tenha misericórdia da alma dele...' },
  { speaker: 'Marya', text: 'Acabou. Ele se foi de verdade.' },
  { speaker: 'Acerola', text: 'Jogador... eu nem tenho piada pra isso. O Mv morreu.' },
];

// =============================================================================
// ATO IV — A REESCRITA DO LEGOVERSO & A ÚLTIMA REUNIÃO (CENAS 12–14)
// =============================================================================
export const EP5_CENA12_REESCRITA_LEGOVERSO = [
  { speaker: 'O Vigia', text: 'O antigo multiverso não sobrevive sem um centro, Guardião da Caneta. Tudo vai se apagar em minutos.' },
  { speaker: 'O Vigia', text: 'Ajude-me a reescrever o universo com a Coroa de Sete Pontas. Um mundo novo: o LegoVerso.' },
  { speaker: 'O Vigia', text: 'Lá vocês serão pessoas normais, livres da purga... mas ainda carregarão seus poderes e habilidades.' },
  { speaker: 'Marcelo Lima', text: 'Então segura o céu, Vigia. Vamos desenhar um lugar onde meus amigos finalmente possam ter paz.' },
];

export const EP5_CENA13_ULTIMA_REUNIAO = [
  { speaker: 'Marcelo Lima', text: 'A gente entrou nessa escola achando que o maior problema do ano era passar de semestre...' },
  { speaker: 'Marcelo Lima', text: '...e acabou atravessando o fim do mundo de mãos dadas. Eu nunca vou esquecer nenhum de vocês.' },
  { speaker: 'Marya', text: 'Para com esse discurso, Lima... eu não vou chorar na frente desse bando de idiota.' },
  { speaker: 'Jason', text: 'A gente perdeu o Sesc, perdeu Acrelândia, perdeu o Mv... mas a gente não perdeu o que a gente é.' },
  { speaker: 'Alves', text: 'O medo do futuro não anulou o milagre do intervalo. Vocês vão estar sempre nas minhas orações.' },
  { speaker: 'Andrey', text: 'Fica registrado em ata eterna: nunca existiu, nem vai existir em nenhum universo, uma turma como a nossa.' },
  { speaker: 'Acerola', text: 'Ô, pessoal... sem drama que minha manopla tá enferrujando de suor nos olhos aqui.' },
];

export const EP5_CENA14_RADIOS_LIPE = [
  { speaker: 'Lipe, o Mago', text: 'Peguem isso antes de atravessar. Rádios transmissores de vortex — atravessam planetas, galáxias e décadas.' },
  { speaker: 'Lipe, o Mago', text: 'Se um dia estourar outra Guerra Civil no multiverso... relatem no rádio. Onde a gente estiver, a gente volta.' },
  { speaker: 'O Vigia', text: 'O último dia terminou. Agora, cada um escolhe a página que quer viver.' },
];

// =============================================================================
// EPÍLOGO — OS 4 PORTAIS PARA O LEGOVERSO (CENAS 15–21)
// =============================================================================
export const EP5_CENA15_ACEROLA_JORNAL = [
  { speaker: 'Sistema', text: 'MANCHETE ANOS 50: "HERÓI ANÔNIMO DA MANOPLA VARRE O CRIME DA CIDADE!"' },
  { speaker: 'Narrador', text: 'Mais uma quadrilha do pós-guerra desarmada em segundos pelo misterioso vigilante da manopla brilhante!' },
];

export const EP5_CENA16_ACEROLA_ASHE = [
  { speaker: 'Ashe', text: 'O jornal só fala daquele herói da manopla de novo, amor. Será que um dia ele tira folga?' },
  { speaker: 'Acerola', text: 'Hoje ele tá de folga o dia inteiro só pra passear contigo na praça, Ashe.' },
  { speaker: 'Acerola', text: 'Aí, suporte técnico... final feliz liberado com sucesso. Se o rádio tocar, eu volto. Valeu por tudo!' },
];

export const EP5_CENA17_ALVES_CAPELA = [
  { speaker: 'Alves', text: 'Anos de silêncio, paz e celibato intacto. Mas eu nunca esqueci os rostos deles... nem o poder que me sustenta.' },
  { speaker: 'Alves', text: 'Se precisarem de mim lá fora, Senhor... eu continuo pronto.' },
];

export const EP5_CENA18_ANDREY_MARCO = [
  { speaker: 'Dr. Marco', text: 'Mais uma liminar ganha antes do almoço, Dr. Andrey. Esse escritório já tá famoso na cidade inteira.' },
  { speaker: 'Andrey', text: 'Trabalho limpo de dia, Dr. Marco. Só deixa o café pronto que a noite promete.' },
];

export const EP5_CENA19_MARYA_MAE = [
  { speaker: 'Mãe da Marya', text: 'Olha você mandando nesse porto inteiro, filha. Eu sempre soube que você ia chegar longe.' },
  { speaker: 'Marya', text: 'E agora sem nenhuma estrada separando a gente, mãe.' },
];

export const EP5_CENA20_ESQUADRAO_JURIDICO = [
  { speaker: 'Andrey', text: 'Em nome da lei — mandado de prisão imediato!' },
  { speaker: 'Dr. Marco', text: 'Fogo, água, terra e ar... escolham qual elemento vai derrubar vocês primeiro!' },
  { speaker: 'Marya', text: 'Esquadrão de Combate Jurídico na área! Quem corre primeiro toma choque!' },
];

export const EP5_CENA21_SENADORES_ESPACO = [
  { speaker: 'Marcelo Lima', text: 'Adeus, Sesc... obrigado por ter sido a nossa casa.' },
  { speaker: 'Boleto', text: 'Fecha esse caderno, garoto. Tem um universo inteiro esperando a gente lá fora.' },
  { speaker: 'Jason', text: 'Bora nessa, dupla! O infinito não vai se explorar sozinho!' },
  { speaker: 'Jason', text: 'Dois planetas salvos da colisão e um mapa do tesouro novo no radar!' },
  { speaker: 'Boleto', text: 'Nada mal pra quem começou varrendo corredor de escola!' },
  { speaker: 'Marcelo Lima', text: 'Rumo à próxima galáxia — Os Senadores do Espaço tão só começando!' },
];

// =============================================================================
// CENA 22 — PÓS-CRÉDITOS: A ALMA NO GRIMÓRIO
// =============================================================================
export const EP5_CENA22_POS_ALMA_GRIMORIO = [
  { speaker: 'Mv', text: '...Vocês arrancaram minha cabeça e acharam que o jogo tinha acabado.' },
  { speaker: 'Mv', text: 'Meu corpo virou poeira. Mas o Grimório guardou cada pedaço da minha alma.' },
  { speaker: 'Mv', text: 'Guardem bem esses rádios... porque a próxima guerra vai incendiar cada bloco desse universo novo.' },
];
