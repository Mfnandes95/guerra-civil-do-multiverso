/**
 * scriptEp4Santina.js — Roteiro Oficial do EPISÓDIO 4: A GUERRA CIVIL EM SANTINA (v2.0 — 20 Cenas Canônicas).
 * Guerra em 3 Frentes: Coalizão dos Heróis (+ 6 Variantes) vs. Império do Arquiteto vs. Mv, o Usurpador.
 * Regras preservadas: O Vigia fala apenas ao jogador; Acerola quebra a 4ª parede mas nunca ouve O Vigia;
 * falas curtas (<= 135 caracteres), zero rubricas (*...*).
 */

export const EP4_VIGIA_PRESETS = {
  ep4_abertura: {
    title: 'O VIGIA — EPISÓDIO 4: SANTINA',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Continuar',
    lines: [
      'A Cidadela de Santina. O coração da máquina do Arquiteto. Pela primeira vez, eles não entram fugindo.',
    ],
  },
  ep4_reatores: {
    title: 'O VIGIA — REATORES DA ALA LESTE',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Entendido',
    lines: [
      'Destrua os 3 Núcleos de Dobra na Ala Leste e derrube o Tanque do Vazio para desligar o escudo do Palácio.',
    ],
  },
  ep4_catacumbas_mv: {
    title: 'O VIGIA — MV, O USURPADOR',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Space', 'KeyZ'],
    hint: '[E] Enfrentar Mv',
    lines: [
      'Mv domou o Grimório e absorveu o Núcleo da Forja de Medeiros.\nAlterne entre os 8 heróis ([1-8]/[Q]), use Escudo Holográfico de Jason [3] e Vórtice de Lipe [7]!',
    ],
  },
  ep4_trono_arquiteto: {
    title: 'O VIGIA — O TRONO EM TRÊS FRENTES',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Space', 'KeyZ'],
    hint: '[E] Enfrentar o Arquiteto',
    lines: [
      'O Arquiteto (Avatar de Santina) distorce o salão com feixes geométricos.\nSobreviva à Geometria da Purga e abra brecha para a Coroa de 7 Pontas!',
    ],
  },
  ep4_encerramento: {
    title: 'O VIGIA — RUMO AO ÚLTIMO DIA',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Fechar',
    lines: [
      'O Protocolo Ômega puxou o Sesc para o centro do fim do mundo. No Episódio 5, eu também descerei até o pátio.',
    ],
  },
};

// =============================================================================
// ABERTURA — O TAMBOR DA GUERRA CIVIL (CENAS 01–02)
// =============================================================================
export const EP4_CENA01_FRONTEIRA_FERRO = [
  { speaker: 'O Vigia', text: 'Um universo salvo acende esperança. Mas esperança dentro de um império erguido no medo tem outro nome: guerra civil.' },
  { speaker: 'O Vigia', text: 'Santina é o coração da máquina do Arquiteto. E pela primeira vez, quem atravessa o portão não vem fugindo.' },
];

export const EP4_CENA02_COALIZAO = [
  { speaker: 'Dz-Aranha', text: 'Bem-vindos à Cidadela de Santina. É daqui que o Arquiteto despacha as frotas de purga para todos os setores.' },
  { speaker: 'Marya-Energia', text: 'A ala leste guarda os reatores de dobra. Se a gente cortar a energia ali, o escudo do palácio cai.' },
  { speaker: 'Acerola', text: 'Jogador, olha o tamanho desse elenco na tela! Quatorze cabeças prontas pra derrubar o servidor do Arquiteto!' },
  { speaker: 'Lipe, o Mago', text: 'Nada de festa ainda. A guarda de Santina já travou a mira na gente — dividam em duas frentes!' },
  { speaker: 'Marcelo Lima', text: 'Variantes seguram o flanco esquerdo! Nossa turma abre caminho pelo portão principal!' },
];

// =============================================================================
// CAPÍTULO 1 — A CIDADE DIVIDIDA (CENAS 03–06)
// =============================================================================
export const EP4_CENA03_DOIS_LADOS = [
  { speaker: 'Andrey', text: 'Olhem os cartazes: "Ordem é Sobrevivência". Ele convenceu metade da cidade de que entregar a liberdade salva a pele.' },
  { speaker: 'Alves', text: 'O mesmo discurso que usou nas máscaras das variantes. Medo sempre vende mais fácil que esperança.' },
  { speaker: 'Boleto', text: 'A gente não precisa convencer a cidade no grito. Derrubem a Central de Bloqueio e o povo vê quem tá mentindo.' },
];

export const EP4_CENA04_SENTENCA_DESCARTE = [
  { speaker: 'O Arquiteto', text: 'Você perdeu o Cânion das Teias. Perdeu as seis sentinelas. E deixou a Anomalia Dz fechar a sétima ponta.' },
  { speaker: 'Mv', text: 'Aquele livro falhou comigo. E eu não vou ser descartado igual peça velha.' },
  { speaker: 'O Arquiteto', text: 'Ferramentas defeituosas não negociam. Eu já trouxe alguém mais disciplinado para encerrar o seu contrato.' },
  { speaker: 'Medeiros', text: 'Boa noite, traidor. O Arquiteto remendou o que vocês quebraram em Acrelândia... e pediu sua cabeça de brinde.' },
  { speaker: 'Mv', text: '...Engomadinho reciclado. Ótimo. Eu precisava de um teste novo mesmo.' },
];

export const EP4_CENA05_REATORES_LESTE = [
  { speaker: 'Marya-Energia', text: 'Esse reator tá drenando energia de universos apagados... eu sinto o mesmo chiado da BR-364 aqui dentro.' },
  { speaker: 'Marya', text: 'Então vamos explodir esse lugar até não sobrar um parafuso.' },
  { speaker: 'Dz-Aranha', text: 'Lima... quando você achou meu caderno em Acrelândia, ainda tinha algum desenho inteiro lá?' },
  { speaker: 'Marcelo Lima', text: 'Tinha uma página só no final. Um rabisco de sete amigos sentados numa escadaria.' },
  { speaker: 'Dz-Aranha', text: '...Eu nem lembrava mais do rosto deles. Obrigado por não deixar a gente esquecer.' },
];

export const EP4_CENA06_ECO_CATACUMBAS = [
  { speaker: 'Acerola', text: 'Jogador, pico absurdo de energia vindo das catacumbas! Duas assinaturas se matando lá embaixo...' },
  { speaker: 'Acerola', text: 'Espera... uma é do Medeiros! E a outra é do Mv — mas o nível de poder dele tá subindo sem parar!' },
  { speaker: 'Jason', text: 'Medeiros voltou?! Vamos descer agora antes que aquele desgraçado tome o subsolo!' },
];

// =============================================================================
// CAPÍTULO 2 — SANGUE NAS CATACUMBAS (CENAS 07–11)
// =============================================================================
export const EP4_CENA07_FIM_CAPATAZ = [
  { speaker: 'Medeiros', text: 'Impossível... você não obedece mais ao livro... você tá drenando ele na marra?!' },
  { speaker: 'Mv', text: 'Você nunca entendeu nada, Medeiros. Você nasceu pra ser cachorro do Arquiteto. Eu não.' },
  { speaker: 'Marcelo Lima', text: 'Mv! Para com isso! Ele já tá derrotado!' },
  { speaker: 'Medeiros', text: 'O Arquiteto vai... te apagar... como apagou tudo...' },
  { speaker: 'Mv', text: 'Manda um abraço pro vazio por mim.' },
];

export const EP4_CENA08_EXECUCAO_MEDEIROS = [
  { speaker: 'Alves', text: 'Meu Deus... ele matou o Medeiros a sangue frio.' },
  { speaker: 'Andrey', text: 'Não foi defesa. Foi execução. E ele absorveu o núcleo da forja dele!' },
  { speaker: 'O Vigia', text: 'O Grimório já não comanda o garoto. O garoto domou a fera — e herdou a fome dela.' },
];

export const EP4_CENA09_SENHOR_MULTIVERSO = [
  { speaker: 'Boleto', text: 'Mv... olha quem eu trouxe vivo de Acrelândia. Para enquanto ainda existe alguma coisa tua aí dentro.' },
  { speaker: 'Mv', text: '...Fica com ele, velho. Onde eu vou sentar agora, não tem espaço pra fraqueza.' },
  { speaker: 'Marya', text: 'Onde você vai sentar?! Você pirou de vez, Mv?! O Arquiteto acabou de mandar te matar!' },
  { speaker: 'Mv', text: 'E esse foi o último erro dele. Eu cansei de ser capacho de um deus de plástico... e coadjuvante de vocês.' },
  { speaker: 'Mv', text: 'Eu vou subir naquele palácio, derrubar o Arquiteto e tomar o trono dele. Eu vou ser o Senhor do Multiverso.' },
  { speaker: 'Marcelo Lima', text: 'Você virou exatamente o que a gente jurou destruir, Mv!' },
  { speaker: 'Mv', text: 'Não, Lima. Ele apaga mundos por cálculo. Quando eu mandar, ninguém nunca mais vai me mandar falar baixo.' },
];

export const EP4_CENA10_MV_FUGA_TRONO = [
  { speaker: 'Mv', text: 'Vocês ficaram mais fortes. Bom — vai deixar minha coroação lá em cima muito mais interessante.' },
  { speaker: 'Jason', text: 'Volta aqui, covarde! A gente ainda não terminou!' },
  { speaker: 'Lipe, o Mago', text: 'Ele foi direto pro Trono do Arquiteto! Se o Mv roubar a máquina de Santina, acabou pra todo mundo!' },
];

export const EP4_CENA11_CORRIDA_PALACIO = [
  { speaker: 'Acerola', text: 'Jogador, a treta virou guerra civil de três lados! Nós, o Arquiteto e o Mv querendo virar dono do jogo!' },
  { speaker: 'Dz-Aranha', text: 'Se ele matar o Arquiteto e tomar as frotas, vai ser pior que o sistema original. Vamos subir!' },
];

// =============================================================================
// CAPÍTULO 3 — O TRONO EM TRÊS FRENTES (CENAS 12–16)
// =============================================================================
export const EP4_CENA12_SALA_TRONO = [
  { speaker: 'O Arquiteto', text: 'O traidor que assassinou Medeiros... e a Anomalia Dz com a sétima ponta fechada. Todas as falhas numa sala.' },
  { speaker: 'Mv', text: 'Ótimo! Assim eu tomo o trono do Arquiteto e o caderno do Lima no mesmo dia!' },
  { speaker: 'Marcelo Lima', text: 'Chega de jogo! Por que você destruiu o nosso Sesc e Acrelândia, Arquiteto?! Por que eu sou a Anomalia Dz?!' },
];

export const EP4_CENA13_VERDADE_COROA = [
  { speaker: 'O Arquiteto', text: 'Porque o multiverso sangra quando mundos nascem fora do cálculo. Eu podo o excesso para preservar o sistema.' },
  { speaker: 'O Arquiteto', text: 'Mas seu caderno não apenas desenha, Marcelo Lima. Com as sete pontas fechadas... você pode reescrever o que apaguei.' },
  { speaker: 'Dz-Aranha', text: 'Reescrever?! Isso quer dizer que o Sesc... Acrelândia... a casa da Marya... tudo pode voltar?!' },
  { speaker: 'Mv', text: '...Reescrever o multiverso inteiro? Então essa coroa não é pra você, Lima. Ela é minha!' },
];

export const EP4_CENA14_GOLPE_CRUZADO_MV = [
  { speaker: 'Mv', text: 'Obrigado pela abertura, amigos! Agora esse poder pertence ao novo Senhor do Multiverso!' },
  { speaker: 'Marya', text: 'Seu desgraçado! Você usou a gente de distração de novo!' },
];

export const EP4_CENA15_PROTOCOLO_OMEGA = [
  { speaker: 'O Arquiteto', text: 'Insolência máxima. Se a Anomalia quer reescrever e o usurpador quer governar... nenhum terá um multiverso.' },
  { speaker: 'O Arquiteto', text: 'Ativando Protocolo Ômega! Sesc, Acrelândia, Cânion e Santina convergem agora para o Núcleo do Apagamento!' },
  { speaker: 'Lipe, o Mago', text: 'Ele tá puxando os restos de todos os universos pro centro do vazio!! Olhem lá em cima na tempestade!!' },
  { speaker: 'Marcelo Lima', text: '...É o Sesc. O nosso pátio, a quadra, a biblioteca... flutuando no meio do fim do mundo!' },
];

export const EP4_CENA16_RUMO_ULTIMO_DIA = [
  { speaker: 'Mv', text: 'Vejo vocês no pátio do Sesc! Quem ficar de pé lá... escreve as regras do universo!' },
  { speaker: 'Boleto', text: 'A gente não tem escolha. O Arquiteto quer apagar tudo. O Mv quer escravizar tudo.' },
  { speaker: 'Jason', text: 'A gente começou essa história no Sesc. Justo terminar lá — e trazer o Mv pro chão de vez.' },
  { speaker: 'Marcelo Lima', text: 'Todo mundo pronto? Porque essa é a última página do caderno.' },
];

// =============================================================================
// CONCLUSÃO & 3 PÓS-CRÉDITOS (CENAS 17–20)
// =============================================================================
export const EP4_CENA17_VESPERA_FINAL = [
  { speaker: 'Acerola', text: 'Jogador... salva o jogo e respira fundo. No próximo episódio é o Arquiteto, o Mv e o destino de tudo!' },
  { speaker: 'O Vigia', text: 'Três forças marcham para o mesmo pátio. O criador que apaga. O amigo que quer reinar. E quem só queria um amanhã.' },
];

export const EP4_CENA18_POS_JURAMENTO_VIGIA = [
  { speaker: 'O Vigia', text: 'Eu jurei apenas observar. Nunca interferir. Mas com o Trono partido, não restará nada para observar.' },
  { speaker: 'O Vigia', text: 'No Episódio 5, eu desço até o pátio.' },
];

export const EP4_CENA19_POS_TRONO_PATIO = [
  { speaker: 'Mv', text: 'O último dia no Sesc... finalmente eu sou o protagonista.' },
];

export const EP4_CENA20_POS_CARTAO_EP5 = [
  { speaker: 'O Vigia', text: 'EPISÓDIO 5 — O ÚLTIMO DIA DO MULTIVERSO (PARTE FINAL).' },
];
