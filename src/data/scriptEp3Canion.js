/**
 * scriptEp3Canion.js — Roteiro Oficial do EPISÓDIO 3: CÂNION DAS TEIAS (v2.0 — 21 Cenas Canônicas).
 * Regras de direção:
 * - O Vigia fala EXCLUSIVAMENTE com o jogador (ninguém do grupo o vê ou ouve).
 * - Acerola quebra a 4ª parede com o jogador/câmera, mas NUNCA vê nem ouve O Vigia.
 * - Diálogos curtos (<= 135 caracteres por caixa), humor adolescente brasileiro, zero rubricas (*...*).
 * - Conexões canônicas: Marya-Energia (BR-364 do Ep. 1) e Dz-Aranha (caderno cinzento de Acrelândia do Ep. 2).
 */

export const EP3C_VIGIA_PRESETS = {
  ep3c_abertura: {
    title: 'O VIGIA — EPISÓDIO 3: CÂNION DAS TEIAS',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Continuar',
    lines: [
      'Cânion das Teias. Um abismo costurado por fios de energia, agora vigiado por sentinelas sem rosto.',
    ],
  },
  ep3c_lipe_jogavel: {
    title: 'O VIGIA — LIPE NA LINHA DE FRENTE [7]',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Space', 'KeyZ'],
    hint: '[E] Entendido',
    lines: [
      'Lipe, o Mago assumiu o slot [7]! Use [Z] Rajada de Fogo, [X] Vórtice Flamejante e [V] Passo Dimensional.\nTroque entre os heróis com [1-8] ou [Q].',
    ],
  },
  ep3c_stealth_viaduto: {
    title: 'O VIGIA — PATRULHA DAS TEIAS',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Continuar',
    lines: [
      'Os holofotes da Vanguarda varrem o Viaduto Suspenso. Agache com [Ctrl]/[C] para passar pelas sombras ou enfrente a patrulha.',
    ],
  },
  ep3c_pilares: {
    title: 'O VIGIA — OS TRÊS PILARES DO MEDO',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Entendido',
    lines: [
      'Destrua os 3 Pilares em qualquer ordem (Norte, Oeste e Leste) saindo da Fenda do Refúgio para derrubar o bloqueio do Pináculo.',
    ],
  },
  ep3c_pinaculo_final: {
    title: 'O VIGIA — PINÁCULO DAS TEIAS',
    pauseAction: true,
    acceptKeys: ['KeyE', 'Enter', 'Space', 'KeyZ'],
    hint: '[E] Enfrentar a Vanguarda',
    lines: [
      'Mv comanda as Sentinelas Mascaradas no topo do Pináculo. Quebre as defesas das sentinelas e prepare Jason [3] para o disparo sombrio!',
    ],
  },
  ep3c_encerramento: {
    title: 'O VIGIA — O TABULEIRO SE QUEBROU',
    pauseAction: false,
    acceptKeys: ['KeyE', 'Enter'],
    hint: '[E] Fechar',
    lines: [
      'Pela primeira vez, eles não fugiram: salvaram um universo. As peças ganharam rosto, e agora a guerra civil tem dois lados.',
    ],
  },
};

// =============================================================================
// ABERTURA — O CÂNION OCUPADO (CENAS 01–02)
// =============================================================================
export const EP3C_CENA01_VIGIA_ABISMO = [
  { speaker: 'O Vigia', text: 'Eles caíram no Cânion das Teias. Um abismo aceso por pontes suspensas e fios de pura energia.' },
  { speaker: 'O Vigia', text: 'Mas o silêncio aqui é armadilha. Sentinelas sem rosto já patrulham cada penhasco.' },
  { speaker: 'O Vigia', text: 'E quem assina as ordens lá no topo... costumava dividir o mesmo banco do Sesc com eles.' },
];

export const EP3C_CENA02_LIPE_JOGAVEL = [
  { speaker: 'Lipe, o Mago', text: 'Ufa... cheguei antes do portal fechar! Meus joelhos tão tremendo, mas o mago tá em campo.' },
  { speaker: 'Jason', text: 'Lipe! Você salvou a minha vida lá atrás... e esse escudo de luz ainda tá firme no meu braço.' },
  { speaker: 'Acerola', text: 'Olha aí, galera de casa: Lipe finalmente virou jogável! Só demorou dois episódios e meio!' },
  { speaker: 'Marya', text: 'Guarda a piada, Acerola. Tem drones da frota descendo no mirante agora!' },
  { speaker: 'Lipe, o Mago', text: 'Tô meio gasto do ritual, mas ainda tenho fogo e vortex de sobra. Bora testar esse cajado!' },
];

// =============================================================================
// CAPÍTULO 1 — AS SENTINELAS SEM ROSTO (CENAS 03–06)
// =============================================================================
export const EP3C_CENA03_PATRULHA_VIADUTO = [
  { speaker: 'Marcelo Lima', text: 'Olha esses holofotes vermelhos no viaduto. A Vanguarda do Mv fechou a ponte inteira.' },
  { speaker: 'Marya', text: 'Se a gente passar pelas sombras sem chamar atenção, dá pra atravessar rápido.' },
  { speaker: 'Jason', text: 'E se algum trecho tiver partido, eu projeto o piso holográfico. Só... confiem em mim.' },
];

export const EP3C_CENA04_SENTINELA_TEIAS_INTRO = [
  { speaker: 'Sentinela de Teias', text: 'Alvos localizados no Viaduto Central. Ordem do Comandante Mv: capturar ou neutralizar.' },
  { speaker: 'Marcelo Lima', text: 'Espera... esse cara traçou as teias com o mesmo giro de pulso que eu uso pra desenhar!' },
  { speaker: 'Andrey', text: 'Não baixa a guarda, Lima! Essa máscara blindada não tem nada de amigável!' },
];

export const EP3C_CENA04_RESGATE_BOLETO = [
  { speaker: 'Marcelo Lima', text: 'Por que ele se mexe exatamente igual a mim?!' },
  { speaker: 'Boleto', text: 'Pega carona no braço elástico, cambada! Granada de fumaça e todo mundo pra fenda, AGORA!' },
  { speaker: 'Acerola', text: 'BOLETO?! Cara, eu jurei que você tinha virado estatística no Templo!' },
];

export const EP3C_CENA05_BOLETO_GATO = [
  { speaker: 'Boleto', text: 'Acharam mesmo que eu ia morrer fora de tela? Caí numa fenda roxa e achei duas coisas boas.' },
  { speaker: 'Boleto', text: 'Primeiro: a Sétima Ponta da Coroa, pulsando forte. Segundo... olha quem eu tirei do abrigo.' },
  { speaker: 'Marcelo Lima', text: 'O gato siamês do Mv! Aquele da figueira do Sesc!' },
  { speaker: 'Alves', text: 'Sinal de que nem tudo em Acrelândia foi em vão. Obrigado por voltar, Boleto.' },
  { speaker: 'Boleto', text: 'Tô de volta no time! Mas o papo é sério: Mv levantou 3 Pilares que controlam os visores das Sentinelas.' },
  { speaker: 'Boleto', text: 'Norte, Oeste e Leste. Derrubem os três pilares pra abrir o caminho pro Pináculo das Teias!' },
];

export const EP3C_CENA06_FOGUEIRA_FERIDA = [
  { speaker: 'Acerola', text: 'Antes da gente sair... foi mal, Jason. Na hora do tiro do Mv, eu travei um segundo.' },
  { speaker: 'Jason', text: 'Você não atirou em mim, Acerola. Quem puxou o gatilho foi o Mv...' },
  { speaker: 'Lipe, o Mago', text: 'Ei, olha pro seu braço, Jason. Seu holograma piscou e apagou só de você lembrar do tiro.' },
  { speaker: 'Jason', text: 'Toda vez que eu duvido, a luz falha. Eu preciso segurar a cabeça no lugar.' },
  { speaker: 'Alves', text: 'Eu rezo por firmeza, mas confesso... não sei se consigo perdoar o Mv depois daquilo.' },
  { speaker: 'Marcelo Lima', text: 'Primeiro a gente salva esse universo e descobre quem tá debaixo dessas máscaras. Depois a gente decide.' },
];

// =============================================================================
// CAPÍTULO 2 — OS TRÊS PILARES DO MEDO (CENAS 07–11)
// =============================================================================
export const EP3C_CENA07_PILAR_NORTE_INTRO = [
  { speaker: 'Acerola', text: 'Torre de Sinal na área! Se eu hackear esse repetidor, o Pilar Norte cai bonito.' },
  { speaker: 'Sentinela de Alta Tensão', text: 'Ninguém toca no repetidor. Se a purga falhar, eu perco tudo de novo!' },
  { speaker: 'Marya', text: 'Que jeito estranho de lutar... ela usa chicote de arcos elétricos igual ao meu!' },
];

export const EP3C_CENA07_PILAR_NORTE_FIM = [
  { speaker: 'Acerola', text: 'Visor trincado! Espera... o áudio do capacete dela tá vazando na frequência do repetidor!' },
  { speaker: 'Eco na Frequência', text: '"...volta pra casa, filha... a BR-364 tá fechando... não demora..."' },
  { speaker: 'Marya', text: 'Essa voz... é a minha mãe! Eu ouvi isso na fenda do Sesc! Quem é você debaixo dessa máscara?!' },
  { speaker: 'Sentinela de Alta Tensão', text: 'Cala a boca! Ele prometeu reconstruir minha casa! Sai da minha cabeça!' },
  { speaker: 'Marya', text: 'Ela fugiu pela fenda... Acerola, o Arquiteto tá usando gente igual a nós!' },
];

export const EP3C_CENA08_PILAR_OESTE_INTRO = [
  { speaker: 'Lipe, o Mago', text: 'Esse Pilar Oeste fede a magia do Grimório. Tá amplificando o medo de todo mundo na ponte!' },
  { speaker: 'Sentinela Holograma', text: 'Escudo frágil. Quem já morreu uma vez quebra fácil na segunda.' },
  { speaker: 'Sentinela Manopla', text: 'Alvo travado. Vamo amassar essa ponte antes que eles reajam!' },
  { speaker: 'Jason', text: 'Não... minha luz não vai apagar hoje! Lipe, limpa o vazio que eu seguro a linha!' },
];

export const EP3C_CENA08_PILAR_OESTE_FIM = [
  { speaker: 'Lipe, o Mago', text: 'Pilar Oeste no chão! E olha o seu escudo, Jason — nem tremeu no impacto final!' },
  { speaker: 'Jason', text: 'Aquele sentinela de escudo... ele parou no meio do golpe quando me viu te proteger.' },
  { speaker: 'Jason', text: 'Por um segundo, parecia que ele tava olhando num espelho.' },
];

export const EP3C_CENA09_PILAR_LESTE_INTRO = [
  { speaker: 'Sentinela Livro', text: 'Tribunal Suspenso em sessão. Tese do Arquiteto: eliminar variáveis garante paz absoluta.' },
  { speaker: 'Sentinela Espada', text: 'Sem discussão. Ordem superior não se questiona — se executa.' },
  { speaker: 'Andrey', text: 'Paz sem liberdade é ditadura com verniz bonito! Alves, purifica a névoa que eu vou derrubar essa tese!' },
];

export const EP3C_TRIBUNAIS_DEBATE = [
  {
    prompt: 'Sentinela Livro: "O Multiverso só sofre porque variáveis imprevisíveis existem. Apagar dobras evita dor."',
    choices: [
      {
        id: 'a',
        label: 'A) Apagar vidas não é paz, é genocídio sob pretexto de ordem!',
        correct: true,
        reply: 'Andrey: "Jurisprudência das Cinzas, art. 1º: ordem construída sobre corpos apagados é crime, não justiça!"',
      },
      {
        id: 'b',
        label: 'B) Talvez faça sentido se for só em dobras vazias.',
        correct: false,
        retort: 'Sentinela Livro: "Contradição aceita! O sistema prova que sua defesa vacila."',
      },
      {
        id: 'c',
        label: 'C) Cala a boca e devolve meu martelo!',
        correct: false,
        retort: 'Sentinela Livro: "Agressão sem argumento. Objeção negada!"',
      },
    ],
  },
  {
    prompt: 'Sentinela Espada: "A fé deles falhou em Acrelândia. Só o poder absoluto do Arquiteto protege alguém."',
    choices: [
      {
        id: 'a',
        label: 'A) Fé não é controle — é escolher amar e proteger mesmo no escuro!',
        correct: true,
        reply: 'Alves: "A fé não apaga a dor com mentiras. Ela sustenta quem se recusa a virar monstro!"',
      },
      {
        id: 'b',
        label: 'B) O Arquiteto realmente parece mais forte agora.',
        correct: false,
        retort: 'Sentinela Espada: "Você mesmo admite a fraqueza do seu lado."',
      },
      {
        id: 'c',
        label: 'C) Não quero falar de fé agora.',
        correct: false,
        retort: 'Sentinela Espada: "Silêncio diante da dúvida equivale a rendição."',
      },
    ],
  },
  {
    prompt: 'Sentinela Livro: "Obedecemos porque o Arquiteto prometeu restaurar o que perdemos. Vocês oferecem o quê?"',
    choices: [
      {
        id: 'a',
        label: 'A) A verdade: ele nunca devolve nada. Vocês são peças descartáveis!',
        correct: true,
        reply: 'Andrey: "Leia o contrato que ele nunca assinou! Quem usa máscara sem nome é a primeira peça que ele apaga!"',
      },
      {
        id: 'b',
        label: 'B) A gente oferece um café na cantina depois.',
        correct: false,
        retort: 'Sentinela Livro: "Deboche irrelevante nos autos. Retorne ao ponto!"',
      },
      {
        id: 'c',
        label: 'C) Nada, cada um por si.',
        correct: false,
        retort: 'Sentinela Livro: "Caos puro. O sistema permanece superior."',
      },
    ],
  },
];

export const EP3C_CENA09_PILAR_LESTE_FIM = [
  { speaker: 'Sentinela Livro', text: 'Erro... nos autos... por que minha mão tá tremendo?' },
  { speaker: 'Alves', text: 'A névoa de estática se partiu! Eles recuaram pro Pináculo, mas a dúvida já entrou na mente deles!' },
  { speaker: 'Andrey', text: 'Todos os 3 Pilares caíram! O acesso ao Pináculo das Teias tá aberto!' },
];

export const EP3C_CENA10_COMANDANTE_MV = [
  { speaker: 'Mv', text: 'Três pilares destruídos. Impressionante... mas inútil. O Farol da Purga já tá quase carregado.' },
  { speaker: 'Boleto', text: 'Ei, Mv! Antes de bancar o vilão de anime... olha quem veio cobrar ração no parapeito!' },
  { speaker: 'Mv', text: '...O siamês? Ele... ele tá vivo? Você tirou ele de Acrelândia?' },
  { speaker: 'Voz do Grimório', text: 'ILUSÃO. FRAQUEZA. Feche os olhos para o passado e queime a ponte.' },
  { speaker: 'Mv', text: 'Tsc! Chega de distração! Sentinelas, recuar para o Pináculo!' },
];

export const EP3C_CENA11_PONTE_PARTIDA = [
  { speaker: 'Boleto', text: 'A ponte tá caindo! Eu seguro os bots da retaguarda aqui — Lima, pega a Sétima Ponta!' },
  { speaker: 'Marcelo Lima', text: 'Boleto, você acabou de voltar!' },
  { speaker: 'Boleto', text: 'Relaxa, eu sou de borracha, lembra? Sobe pro Pináculo e fecha aquela Coroa!' },
];

// =============================================================================
// CAPÍTULO 3 — POR TRÁS DAS MÁSCARAS (CENAS 12–16)
// =============================================================================
export const EP3C_CENA12_SUBIDA_PINACULO = [
  { speaker: 'Lipe, o Mago', text: 'Última subida! Caças orbitais fechando a rampa do Pináculo — abram caminho!' },
  { speaker: 'Acerola', text: 'Se eu sobreviver a essa escadaria vertical, eu nunca mais reclamo da escada do Sesc!' },
];

export const EP3C_CENA13_COROA_SETE_PONTAS = [
  { speaker: 'Marcelo Lima', text: 'A Sétima Ponta... ela encaixou certinho no vão rasgado do meu caderno!' },
  { speaker: 'Lipe, o Mago', text: 'Olha esse brilho ciano e dourado! A Coroa de Sete Pontas tá completa pela primeira vez!' },
  { speaker: 'Marcelo Lima', text: 'Eu sinto o Cânion inteiro respirando no papel. Agora a gente sobe e acaba com isso!' },
];

export const EP3C_CENA14_BOSS_INTRO = [
  { speaker: 'Mv', text: 'Vocês chegaram tarde. O Farol da Purga vai apagar o Cânion inteiro em minutos!' },
  { speaker: 'Mv', text: 'Sentinelas Mascaradas! Mostrem pra eles que o passado acabou!' },
  { speaker: 'Marcelo Lima', text: 'A gente não veio fugir de mais um universo, Mv! Todo mundo em formação!' },
];

export const EP3C_CENA14_FASE1_MARYA_REVELACAO = [
  { speaker: 'Marya', text: 'AGORA! O chicote rasgou a trava da sua máscara!' },
  { speaker: 'Marya-Energia', text: 'N-não... meu rosto... quem é você?!' },
  { speaker: 'Marya', text: 'Você sou EU... da outra dobra! O Arquiteto prometeu trazer a sua mãe de volta, não foi?!' },
  { speaker: 'Marya-Energia', text: 'Ele disse que se eu servisse à purga, a BR-364 ia abrir de novo...' },
  { speaker: 'Marya', text: 'Ele mentiu! Foi a fenda DELE que apagou a sua casa — eu ouvi o eco da sua mãe quando o Sesc caiu!' },
  { speaker: 'Marya-Energia', text: '...Eu lutei pelo cara que destruiu tudo que eu amava.' },
];

export const EP3C_CENA14_FASE2_DZ_REVELACAO = [
  { speaker: 'Mv', text: 'Sentinela de Teias! Calado e elimina o Lima AGORA!' },
  { speaker: 'Marcelo Lima', text: 'A Coroa de Sete Pontas estilhaçou o visor dele... espera... ESSE ROSTO É O MEU!' },
  { speaker: 'Dz-Aranha', text: 'Minha cabeça... Acrelândia... o quarto escuro...' },
  { speaker: 'Marcelo Lima', text: 'Eu entrei na sua casa no Bairro Norte! Achei o seu caderno cinzento rasgado! Você não morreu — ele te raptou!' },
  { speaker: 'Dz-Aranha', text: 'Ele arrancou minhas memórias e me deu uma máscara... eu era só uma arma dele!' },
  { speaker: 'Mv', text: 'CHEGA! Peças quebradas vão pro lixo junto com vocês! CANHÃO SOMBRIO NO MÁXIMO!' },
];

export const EP3C_CENA14_FASE2_JASON_BLOCK = [
  { speaker: 'Jason', text: 'EU SOU GOLEIRO, MV! E DESSA VEZ... ESSA BOLA NÃO PASSA!' },
];

export const EP3C_CENA14_FASE3_REVOLTA = [
  { speaker: 'Acerola', text: 'O escudo do Jason refletiu a explosão e quebrou TODAS as máscaras das sentinelas!' },
  { speaker: 'Andrey-Livro', text: 'Ele atirou pra nos apagar junto... o contrato inteiro era uma farsa!' },
  { speaker: 'Alves-Espada', text: 'Chega de servir a mentiras. Nossas lâminas agora são contra o Arquiteto!' },
  { speaker: 'Dz-Aranha', text: 'Ei, Lima... espaço pra dois desenhistas derrubarem essa armadura?' },
  { speaker: 'Marcelo Lima', text: 'Bora! Todo mundo junto — VAMOS TRINCAR ESSE GRIMÓRIO!' },
];

export const EP3C_CENA15_EXTRACAO_MV = [
  { speaker: 'Mv', text: 'N-não... a armadura falhou... e o Grimório rachou de dourado?! Ainda... ainda consigo lutar!' },
  { speaker: 'Marya-Energia', text: 'Acabou, Mv! Abaixa esse canhão antes que você se mate junto!' },
  { speaker: 'Sistema', text: 'PROTOCOLO DE EMERGÊNCIA DA NAVE-MÃE: FEIXE TRATOR ATIVADO NO COMANDANTE.' },
  { speaker: 'Mv', text: 'Espera... o que é essa luz?! Arquiteto, NÃO ME PUXA! EU NÃO TERMINEI!' },
  { speaker: 'Marcelo Lima', text: 'MV!! SEGURA A MINHA MÃO — A NAVE-MÃE TÁ ABDUZINDO ELE!' },
  { speaker: 'Acerola', text: 'O feixe levou ele pro céu antes da gente derrubar o resto da armadura! Ele foi levado à força!' },
  { speaker: 'Marcelo Lima', text: 'O Grimório dele rachou, mas o Farol da Purga ainda tá ligado! Rápido, todo mundo pro Farol!' },
];

// =============================================================================
// CUTSCENES EXTRAS DO MV & HORDAS DA VANGUARDA (EXPANSÃO EP. 3)
// =============================================================================
export const EP3C_MV_CUTSCENE_PILAR1 = [
  { speaker: 'Sistema', text: 'ALERTA NA PONTE ORBITAL: UM DOS PILARES DO MEDO FOI DESTRUÍDO.' },
  { speaker: 'Mv', text: 'Eles estão mais rápidos do que eu calculei... o Lima não recuou nem um passo.' },
  { speaker: 'Voz do Grimório', text: 'Você hesitou na estrada. Agora eles rasgam a sua rede. Mande as hordas de bots!' },
  { speaker: 'Mv', text: '...Se eu não controlar esse Cânion, o Arquiteto apaga eles de verdade. Mobilizem os Pelotões Blindados!' },
];

export const EP3C_MV_CUTSCENE_PILAR2 = [
  { speaker: 'Mv', text: 'Dois pilares caídos... e o visor do sentinela registrou a voz da mãe da Marya.' },
  { speaker: 'Voz do Grimório', text: 'Lembranças são ferrugem. Lembra da figueira do Sesc? Do gato que você achou que perdeu? TUDO MENTIRA!' },
  { speaker: 'Mv', text: 'Cala a boca! Eu só aceitei esse pacto pra ninguém mais cair... fecha a Praça do Fio Central com tudo que temos!' },
];

export const EP3C_PRACA_VANGUARDA_INTRO = [
  { speaker: 'Andrey', text: 'A Praça do Fio Central tá lotada de Pelotões da Vanguarda! É uma emboscada em 3 ondas!' },
  { speaker: 'Lipe, o Mago', text: 'Mv jogou o exército inteiro na nossa frente pra ganhar tempo no Pináculo. Fogo e Vortex sem dó!' },
];

export const EP3C_RAMPA_PINACULO_INTRO = [
  { speaker: 'Jason', text: 'Escadaria Vertical do Pináculo! Caças orbitais e bots blindados descendo em massa!' },
  { speaker: 'Boleto', text: 'Avança, time! Passando essa rampa, a gente chega direto no Farol da Purga e no Mv!' },
];

export const EP3C_CENA16_UNIVERSO_SALVO = [
  { speaker: 'Marcelo Lima', text: 'Dz de Acrelândia, segura a borda do caderno comigo! Coroa de Sete Pontas no Farol!' },
  { speaker: 'Dz-Aranha', text: 'Dessa vez a gente não desenha pra fugir... a gente desenha pra ficar!' },
  { speaker: 'Lipe, o Mago', text: 'O Farol desligou! A estática sumiu do céu! Pela primeira vez... A GENTE SALVOU UM UNIVERSO!' },
];

// =============================================================================
// CONCLUSÃO & 3 PÓS-CRÉDITOS (CENAS 17–21)
// =============================================================================
export const EP3C_CENA17_ALIANCA_MULTIVERSO = [
  { speaker: 'Marcelo Lima', text: 'Toma seu caderno de volta, cara. As páginas novas a gente escreve livre daqui pra frente.' },
  { speaker: 'Dz-Aranha', text: 'Valeu, Lima. Eu não lembro de tudo ainda, mas lembro de quem me tirou da sombra.' },
  { speaker: 'Marya-Energia', text: 'Eu perdi minha casa na BR-364. Vou lutar com vocês pra que nenhuma outra casa suma assim.' },
  { speaker: 'Marya', text: 'Então bem-vinda à equipe. Próxima parada: Cidadela de Santina!' },
  { speaker: 'Boleto', text: 'Cheguei inteiro! E o gato do Mv já virou mascote oficial da coalizão!' },
];

export const EP3C_CENA18_VIGIA_ENCERRAMENTO = [
  { speaker: 'O Vigia', text: 'As peças quebraram o tabuleiro e escolheram o próprio lado.' },
  { speaker: 'O Vigia', text: 'A Guerra Civil do Multiverso finalmente começou de verdade.' },
];

export const EP3C_CENA19_POS_RACHADURA = [
  { speaker: 'Voz do Grimório', text: 'Eles humilharam você. Mate cada um na Cidadela de Santina. Queime tudo!' },
  { speaker: 'Mv', text: '...Cala a boca. O gato tá vivo.' },
];

export const EP3C_CENA20_POS_ARQUITETO = [
  { speaker: 'Sistema', text: 'ALERTA: TODAS AS SENTINELAS DA VANGUARDA — CONEXÃO PERDIDA.' },
  { speaker: 'O Arquiteto', text: 'Minhas peças ganharam vontade própria. Chega de intermediários.' },
  { speaker: 'O Arquiteto', text: 'Eu mesmo vou descer à Cidadela de Santina.' },
];

export const EP3C_CENA21_POS_SANTINA = [
  { speaker: 'O Vigia', text: 'O portal da Cidadela de Santina se rasga em chamas e estática.' },
  { speaker: 'O Vigia', text: 'Prepare-se: EPISÓDIO 4 — A GUERRA CIVIL EM SANTINA.' },
];

// =============================================================================
// 4 MISSÕES SECUNDÁRIAS OPCIONAIS (HUB DA FENDA DO REFÚGIO)
// =============================================================================
export const EP3C_SIDE1_GATO_INTRO = [
  { speaker: 'Boleto', text: 'O siamês tá com fome, mano! Achei um depósito de suprimentos nos telhados do Mirante — bora buscar!' },
];
export const EP3C_SIDE1_GATO_FIM = [
  { speaker: 'Boleto', text: 'Bucha cheia pro gatinho! E olha essa foto que tava na mochila do Mv... antes do Grimório, ele só queria proteger todo mundo.' },
];

export const EP3C_SIDE2_FOLHAS_FIM = [
  { speaker: 'Marcelo Lima', text: 'As 3 folhas cinzentas formam o mapa da minha casa em Acrelândia... quem deixou isso no viaduto me conhece demais!' },
];

export const EP3C_SIDE3_ECO_FIM = [
  { speaker: 'Marya', text: 'Desliguei o transmissor pirata da BR-364. O chicote absorveu a descarga — agora eu tô pronta pra encarar aquela sentinela!' },
];

export const EP3C_SIDE4_CONVICCAO_FIM = [
  { speaker: 'Lipe, o Mago', text: 'Isso aí, Jason! Seu Escudo Holográfico tá sólido feito aço. Nenhuma dúvida derruba mais essa muralha!' },
];
