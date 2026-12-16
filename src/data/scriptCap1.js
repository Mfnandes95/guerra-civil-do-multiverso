/**
 * Roteiro Oficial Completo — EPISÓDIO 1: O ÚLTIMO DIA NO SESC (Versão 2.4 — 23 Cenas)
 *
 * Regras de direção aplicadas em todo o roteiro:
 * - O Vigia fala exclusivamente ao jogador (camada HUD/narrador externo). Nenhum personagem o vê ou ouve.
 * - Acerola é o TI do grupo e quebra a 4ª parede com o jogador, mas não vê nem ouve O Vigia.
 * - Mv (Memes): Canhão de Sucata (STATE_MV_AMMO: 1 -> 0 -> 3 -> 2), memória fotográfica, gato siamês e piloto.
 * - Lipe, o Mago (35 anos): excêntrico, fogo/vórtice roxo e cajado chamuscado; NÃO jogável neste episódio (Cenas 12 e 21).
 * - Diálogos curtos, naturais e fiéis (≤ 128 caracteres/caixa para 0% de corte na HUD 16-bit), com reticências apenas dramáticas.
 */

import { PALETTE } from './palette.js';
import { EP1_PORTRAITS } from '../systems/Ep1SpriteGenerator.js';

// Compatibilidade preservada com randomNpcs.js e scriptCap3.js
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

function ep1Line(speaker, portraitIdx, color, text) {
  return {
    speaker,
    portraitSheet: 'portraits_ep1',
    portrait: portraitIdx,
    color,
    text,
  };
}

// =============================================================================
// ABERTURA — CENA 01 (DIMENSÃO DO VIGIA) & CENA 02 (ESTACIONAMENTO)
// =============================================================================
export const CENA01_VIGIA_ABERTURA = [
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Guarde o som da catraca girando uma última vez. Amanhã ninguém vai lembrar que esse prédio existiu.'
  ),
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Eles não me veem. Não me ouvem. Mas você está olhando para os sete agora... memorize cada rosto.'
  ),
];

export const CENA02_ESTACIONAMENTO = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Ai! Meio-fio maldito... quase fui de cara no asfalto antes mesmo de bater o sinal.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Opa, meu caderno! Caiu aberto bem no rascunho da coroa. Seis pontas, e esse vão estranho na direita...'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Que viagem. Jurei que a tinta faiscou no papel. Melhor achar o resto da turma pelo pátio.'
  ),
];

// =============================================================================
// CAPÍTULO 1 — A TURMA (HUB NÃO-LINEAR: CENAS 03 A 08)
// =============================================================================
export const CENA03_VIGIA_HUB = [
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Cinco nós amarram este lugar... encontre cada um deles antes de se reunir na Praça Central.'
  ),
];

// CENA 04 — FIGUEIRA (PÁTIO NORTE): MV & O GATO SIAMÊS (STATE_MV_AMMO = 1)
export const CENA04_MV_INTRO = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'E aí, Mv. Tá encarando essa figueira faz vinte minutos ou virou fotógrafo de galho?'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Xiu! Abaixa o volume, Lima. Olha lá em cima no terceiro galho: o siamês da rodoviária.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Como cê tem certeza que é o mesmo gato?'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Cicatriz de seis centímetros de telha de zinco atrás da orelha esquerda. Vi ele faz três meses.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Vem devagar comigo. Se a gente fizer barulho demais, o bichinho se assusta e some no telhado.'
  ),
];

export const CENA04_MV_POS_RESGATE = [
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Aí, garoto... já passou. Fica aqui dentro do moletom que ninguém mexe contigo.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Caraca, tu acalmou o bicho em cinco segundos. Espera... que cano galvanizado é esse na tua mochila?'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Canhão de Sucata. Cano de ferro, arame farpado, registro de latão, pólvora negra, cera de vela e chumbo de pesca.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Tu trouxe um canhão caseiro pro último dia de aula?!'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Só tem uma carga pronta, relaxa. E valeu por ajudar sem encher o saco.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Vocês são os únicos idiotas que não me pediram pra falar baixo até hoje.'
  ),
];

// CENA 05 — CAMPO SOCIETY (QUADRA): ACEROLA & JASON KRUEGER (PÊNALTIS QTE)
export const CENA05_QUADRA_INTRO = [
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Fala, suporte técnico! Olha aí na tua tela: o pôr do sol tá rodando liso hoje ou deu uma engasgada?'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Acerola, tu tá falando pro nada de novo e ainda veio pro campo com essa manopla de papelão no braço?'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Respeita a engenharia, Lima! Papelão reforçado com fita crepe é meu escudo oficial.'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Chega de papo, nerd! Eu já tô no gol de coturno e mão limpa. Nenhuma bola passa de mim hoje!'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Bora ver se o tanque aguenta mesmo. Se prepara aí na tela, suporte: três cobranças valendo!'
  ),
];

export const CENA05_QUADRA_POS_QTE = [
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'AÍ! Ardeu minha mão no terceiro chute, mas eu segurei! Manda a quarta que eu aguento!'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Jason, essa última é a bola de borracha maciça da educação física, abaixa—'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'AARGH! Meu nariz! Caralho, Acerola, tu chutou um tijolo redondo na minha cara!'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Puta merda, tá sangrando! Senta aqui que eu passo uma gaze no teu nariz.'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Minha manopla quase rachou só de ver o estrago. Ô suporte, descola um gelo pro nariz do tanque aí.'
  ),
];

// CENA 06 — BIBLIOTECA: ANDREY & DONA CLARICE (DEBATE JURÍDICO)
export const CENA06_BIBLIOTECA_INTRO = [
  ep1Line(
    'Dona Clarice',
    EP1_PORTRAITS.CLARICE,
    PALETTE.ORANGE,
    'Onze volumes de Direito Constitucional e Teoria do Estado com quatro meses de atraso, senhor Andrey!'
  ),
  ep1Line(
    'Dona Clarice',
    EP1_PORTRAITS.CLARICE,
    PALETTE.ORANGE,
    'Ou o senhor devolve agora com multa integral, ou eu barro sua matrícula do semestre que vem!'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Lima, chegou em boa hora! Preciso de sustentação oral. Ajuda a escolher a tese certa em cada rodada.'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Se a paciência de Dona Clarice zerar, o carimbo dela encerra nossa carreira acadêmica hoje.'
  ),
];

export const CENA06_DEBATE_ROUNDS = [
  {
    clariceSpeech: 'O regulamento interno prevê devolução em sete dias! Não existe desculpa para onze livros sumidos!',
    choices: [
      { id: 'A', label: 'A) Esqueci na mochila, perdoa aí', correct: false, retort: 'Esquecimento não revoga portaria! Menos um ponto na minha paciência!' },
      { id: 'B', label: 'B) Força maior e ampla defesa constitucional', correct: true, reply: 'Pelo devido processo legal substantivo e força maior do transporte, a sanção sumária é nula, Dona Clarice!' },
      { id: 'C', label: 'C) O cachorro comeu o Código Civil', correct: false, retort: 'Comédia barata dentro da minha biblioteca?! Está brincando com fogo!' },
    ],
  },
  {
    clariceSpeech: 'Bonito discurso, doutorzinho. Mas o senhor privou outros alunos de consultarem esse acervo raro!',
    choices: [
      { id: 'A', label: 'A) Ninguém dessa escola lê mesmo', correct: false, retort: 'Insolente! Desrespeito ao acervo é falta grave no regimento!' },
      { id: 'B', label: 'B) Fichas paradas desde nov/2018 (função social)', correct: true, reply: 'Verifiquei as fichas: nenhum volume teve empréstimo desde novembro de 2018! Eu garanti a função social da obra!' },
      { id: 'C', label: 'C) Eu pago um salgado na cantina e quita', correct: false, retort: 'Tentativa de suborno com coxinha?! Nem pensar!' },
    ],
  },
  {
    clariceSpeech: 'Hmph... argumento técnico aceitável. Ainda assim, quero proposta concreta agora ou encerro a ficha!',
    choices: [
      { id: 'A', label: 'A) Fico com os 11 até o ano que vem', correct: false, retort: 'Absurdo total! Pode ir guardando essa pasta parda!' },
      { id: 'B', label: 'B) Devolvo 7, retenho 4 + 20h no catálogo Dewey', correct: true, reply: 'Proponho transação extrajudicial: devolvo 7 agora, retenho 4 por 15 dias e faço 20h reordenando o catálogo Dewey!' },
      { id: 'C', label: 'C) Vamos resolver isso no Tribunal de Haia', correct: false, retort: 'Tribunal de Haia?! Aqui quem julga sou eu com meu carimbo!' },
    ],
  },
];

export const CENA06_BIBLIOTECA_VITORIA = [
  ep1Line(
    'Dona Clarice',
    EP1_PORTRAITS.CLARICE,
    PALETTE.ORANGE,
    'PRORROGADO! Vinte horas no catálogo decimal de Dewey, começando segunda-feira às sete em ponto.'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Vitória processual limpa! Pontes de Miranda sorriria lá de cima. Valeu pela assistência, Lima!'
  ),
];

// CENA 07 — CAPELA: SEMINARISTA ALVES
export const CENA07_CAPELA_ALVES = [
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Hahaha... olha esse vídeo em loop, Lima: um gato gordo vestido de padre batizando um pato de borracha.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    '"Vade retro, quá-quá!" Eu tô rindo disso faz dez minutos, Deus que me perdoe.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Tu é o único cara que consegue rezar o terço e mandar meme na mesma frase, Alves.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Ué, tu acha que Deus só mora no silêncio? Ele tá no jeito que o Mv cuida de bicho, na zoeira do Acerola...'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    '...nas petições malucas do Andrey e nesse teu caderno que nunca fecha. Tá tudo mundo nervoso com o fim do ano.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Mas guarda isso aí: o medo do futuro não anula o milagre do intervalo. Te encontro na Praça Central.'
  ),
];

// CENA 08 — PÁTIO (BANCO CURVO): MARYA
export const CENA08_PATIO_MARYA = [
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Se veio perguntar se eu tô estudando psicologia de novo, eu jogo esse fone na tua cara, Lima.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Calma, eu sei que é logística portuária! Só vi teu celular vibrando sem parar aí do lado.'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    '"CASA — 3 ligações perdidas." Minha mãe já comprou passagem pela BR-364 pra eu tocar a padaria do meu tio.'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Eu ralo o ano inteiro pra sair daquele fim de mundo e eles acham que meu destino já tá assinado.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Olha... fiz um rabisco rápido teu aqui no caderno enquanto tu xingava a rodovia. Toma.'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Credo, tu me desenhou com nariz de tucano, seu sem noção! ...Ei, não rasga a folha. Deixa aí.'
  ),
];

// CENA 09 — PRAÇA CENTRAL: TURMA REUNIDA + BOLETO
export const CENA09_ESCADARIA_PARTE1 = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Todo mundo reunido na Praça Central. Acho que essa é a última tarde normal em Acrelândia.'
  ),
  ep1Line(
    'Boleto',
    EP1_PORTRAITS.BOLETO,
    PALETTE.BRIGHT_GOLD,
    'Com licença, meninada... carrinho pesado hoje. Ô garoto do caderno, deixa eu espiar esse risco aí.'
  ),
  ep1Line(
    'Boleto',
    EP1_PORTRAITS.BOLETO,
    PALETTE.BRIGHT_GOLD,
    'Coroa de verdade tem sete pontas fechadas, menino. Seis deixa buraco... e vento frio entra lá e congela o miolo.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Seu Boleto? Como o senhor— já foi embora empurrando as vassouras. Que papo sinistro.'
  ),
];

export const CENA09_ESCADARIA_PLANOS = [
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Deixa o coroa! Ano que vem eu entro pro quartel ou viro segurança de show. Ninguém derruba o pai!'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Escritório de advocacia em cima da farmácia do meu primo. Começo humilde, jurisprudência pesada.'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Se o servidor da vida não crashar no patch 1.0, eu já tô no lucro. Né não, pessoal do outro lado da tela?'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Ônibus pro litoral assim que sair a nota. Nem que eu tenha que despachar minhas malas num contêiner.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Vou arrumar a caminhonete velha do meu tio e cair na estrada com o gato. Sem ninguém mandando.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'E tu, Lima? Ficou quieto olhando pro caderno.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Não sei ainda, Alves. Só queria que essa tarde não acabasse tão rápido.'
  ),
];

export const CENA09_VIGIA_FREEZE = [
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'O céu ouviu a contagem regressiva.'
  ),
];

// =============================================================================
// CAPÍTULO 2 — O FIM DO SEMESTRE (CENAS 10, 11 E 12)
// =============================================================================
export const CENA10_CEU_SE_PARTE = [
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Olha pras folhas... elas tão subindo! E que trovão ao contrário foi esse?!'
  ),
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.NEON_VIOLET,
    'Material de descarte biológico detectado. Anomalia biológica de codinome Dz localizada.'
  ),
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.NEON_VIOLET,
    'Iniciando limpeza estrutural do setor Acrelândia.'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'CALMA AÍ, SUPORTE! Que patch de terror é esse?! Eu nem fiz tutorial de inventário ainda, pô!'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Três metros de concreto armado, vergalhão torto e fio de alta tensão vivo! Corre pro campo!'
  ),
];

export const CENA11_FRAGMENTO_FASE2_TRANSE = [
  ep1Line(
    'O Fragmento',
    EP1_PORTRAITS.FRAGMENTO,
    PALETTE.BRIGHT_RED,
    '"...Marya... volta pra casa... a BR-364 tá fechando... não me deixa sozinha..."'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Mãe...?! Essa é a voz da minha mãe dentro desse bicho! Eu não consigo mexer as pernas—'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Sai da frente, Marya! OLHA PRA MIM, SEU SACO DE ENTULHO! BATE EM QUEM TÁ DE PÉ!'
  ),
];

export const CENA11_FRAGMENTO_FASE3_SINERGIA = [
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Barreira de autos no chão! NULIDADE ABSOLUTA! Você não tem jurisdição nesse pátio!'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Correntes do terço seguras no vergalhão! Trava esse demônio de concreto — AMÉM!'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Linha limpa! Uma carga só, pólvora negra à queima-roupa... ENGULE ESSE CHUMBO!'
  ),
];

export const CENA11_POS_MORTE = [
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Canhão seco. Zero munição. Mas o bicho virou brita.'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Ele... ele tinha a voz da minha mãe. Como uma coisa de concreto sabe a voz da minha mãe?!'
  ),
];

// CENA 12 — LIPE, O MAGO (35 ANOS — NÃO JOGÁVEL)
export const CENA12_LIPE_MAGO = [
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    'Quieto, tempo. Se ninguém mexer um músculo, eu consigo explicar antes da próxima onda.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Quem é o senhor?! Saiu de um vórtice de fogo roxo no meio do campo!'
  ),
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    'Lipe. Trinta e cinco anos nas costas, cinza de estrela no couro e sem tempo pra autógrafo.'
  ),
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    'Aquela silhueta no céu é O Arquiteto, da Federação Universal. E a voz que tu ouviu, garota...'
  ),
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    '...era o eco da tua casa noutra dobra dimensional sendo desintegrada. A fenda vaza memória.'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Beleza, Gandalf da Shopee, entra no grupo logo! A gente precisa de mago pra ajudar!'
  ),
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    'Cala a boca, garoto de plástico. Eu não sou peça tua hoje. Tenho que selar a brecha oeste em Acrelândia.'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Ai! Deu choque na armação do meu óculos, velho maluco!'
  ),
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    'Escutem bem: vem aí um engomadinho de terno branco e coroa de neon chamado Medeiros. Em menos de dez minutos.'
  ),
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    'Vão pro Vestiário da Quadra se organizar e depois saqueiem metal no Depósito do Bloco A. Sobrevivam a hoje.'
  ),
];

// =============================================================================
// CAPÍTULO 3 — A PRIMEIRA INCURSÃO (CENAS 13 A 17)
// =============================================================================
export const CENA13_SUBSOLO_PINGPONG = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Abre o caderno aqui na mesa de ping-pong. Por que o Arquiteto falou meu nome e o Mago falou de coroa?'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Para tudo. Olha o lado direito da coroa no teu desenho. Tem exatamente três centímetros vazios ali.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Seis pontas fechadas e um encaixe faltando. Eu não erro medida, Lima — a sétima ponta sumiu.'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Faz sentido jurídico! Medeiros tem seis pontas e quer o caderno pra travar a posse definitiva do setor.'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Então a gente não entrega porra nenhuma! Vamos no Depósito do Bloco A catar ferro e reforçar tudo.'
  ),
];

export const CENA14_ARMARIO_UPGRADES = [
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Achei luvas de boxe e chapas de chumbo da oficina! Agora quero ver alguém quebrar meu nariz de novo!'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Manopla v2.0 fechada com caneleira de hóquei! Mais quarenta por cento de armadura, anota aí, suporte!'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Um martelo cerimonial do grêmio em madeira de lei com reforço de aço-carbono. Excelente instrumento de tutela.'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Fios de alta tensão da festa junina trançados num cabo isolado. Quem chegar perto vai virar torrada.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Caixa de latão com porcas sextavadas e pólvora de rojão industrial. Canhão carregado: três disparos certos.'
  ),
];

// CENA 15 — CORREDOR (O VIGIA & ACEROLA — REGRA DE OURO: ACEROLA NÃO VÊ NEM OUVE O VIGIA!)
export const CENA15_CORREDOR_VIGIA = [
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Eu permaneço no meio do corredor, entre o ferro e a respiração deles. Nenhuma retina mortal me alcança.'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Brrr... ô, cês sentiram esse vento gelado no meio do corredor ou o ar-condicionado pirou?'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Ei, suporte... salva manualmente agora. Isso aqui tem cheiro de cutscene não pulável...'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    '...com chefe de duas barras de vida esperando lá fora na Praça Central.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Acerola... com quem cê tá cochichando no corredor vazio?'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Com os santos padroeiros da placa-mãe, Lima! Relaxa e abre essa porta pra Praça Central!'
  ),
];

// CENA 16 — PÁTIO CENTRAL: MEDEIROS & SOLDADOS DO VAZIO
export const CENA16_MEDEIROS_CHEGADA = [
  ep1Line(
    'Medeiros',
    EP1_PORTRAITS.MEDEIROS,
    PALETTE.CYAN,
    'Boa tarde, crianças teimosas do Sesc de Acrelândia. Que bagunça admirável vocês fizeram com o Fragmento.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Terno branco impecável e a coroa de seis pontas flutuando na cabeça... você é o Medeiros.'
  ),
  ep1Line(
    'Medeiros',
    EP1_PORTRAITS.MEDEIROS,
    PALETTE.CYAN,
    'E vocês são malditos camponeses do Acre atrasando meu relatório. Entreguem esse caderno sem amassar.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Dez soldados sem rosto e um promotor de terno branco. Vai ter que ganhar no braço, doutor.'
  ),
  ep1Line(
    'Medeiros',
    EP1_PORTRAITS.MEDEIROS,
    PALETTE.CYAN,
    'Soldados do Vazio... removam o entulho escolar.'
  ),
];

// CENA 17 — SINERGIAS CONTRA MEDEIROS & DERROTA
export const CENA17_SINERGIA1_ACEROLA_JASON = [
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Piso molhado eletrocutado! Vai, Jason — IMPACTO MECÂNICO!'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'CHUMBO NA FUÇA, ENGOMADINHO! Toma o combo das luvas novas!'
  ),
];

export const CENA17_SINERGIA2_MARYA_MV = [
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Chicote de alta tensão! Limpei os clones, Mv — o de terno branco é teu!'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Porca sextavada no peito! CHICOTE ELÉTRICO E CHUMBO GROSSO! Ainda tenho duas cargas prontas!'
  ),
];

export const CENA17_SINERGIA3_ANDREY_ALVES = [
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Cúpula do terço fechada! Prendi o bastão dele, Andrey — decreta a sentença!'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'A JURISDIÇÃO DA FÉ! Mandado de segurança concedido... bastão cassado em definitivo!'
  ),
];

export const CENA17_MEDEIROS_DERROTA = [
  ep1Line(
    'Medeiros',
    EP1_PORTRAITS.MEDEIROS,
    PALETTE.BRIGHT_RED,
    'AARGH! Minha sexta ponta... você riscou o caderno?! Você estilhaçou o núcleo da coroa!'
  ),
  ep1Line(
    'Medeiros',
    EP1_PORTRAITS.MEDEIROS,
    PALETTE.BRIGHT_RED,
    'Idiotas! Condenaram o setor inteiro a ser puxado pelo ralo sem ancoragem! Aproveitem o abismo!'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Ele sumiu na fenda! Espera... o chão inteiro tá rasgando! CORRE PRO PORTÃO!'
  ),
];

// =============================================================================
// CLÍMAX E CONCLUSÃO — CENA 18 (FUGA DO SESC) & CENA 19 (PRAÇA DO CAOS)
// =============================================================================
export const CENA18_TRECHO1_PATIO = [
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'As lajes do pátio tão flutuando! A gravidade deu memory leak, pula rápido!'
  ),
];

export const CENA18_TRECHO2_BIBLIOTECA = [
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'PRELIMINAR DE URGÊNCIA! Passa todo mundo por baixo que eu seguro essa viga com o martelo!'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Não... meu Pontes de Miranda Volume 1 caiu com a estante! Vamos, não olha pra trás!'
  ),
];

export const CENA18_TRECHO3_ESCADARIA = [
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'JASON, ACORDA! Vem comigo antes que a Praça Central suma debaixo da gente — pula, cara!'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Meu celular! Tá tocando "CASA" em cima do banco curvo—'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'SOLTA O BANCO, MARYA! SEGURA MINHA MÃO! PULA TODO MUNDO NO PORTÃO AGORA!'
  ),
];

export const CENA19_PRACA_DO_CAOS = [
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    '...'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Mv... e o gato? Ele conseguiu passar com a gente?'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Tá aqui dentro do moletom. Só espirrou um pouco de fuligem... tá inteiro.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Olha pra trás... o Sesc sumiu. Só sobrou fumaça e asfalto rachado.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Gente... quando foi que eu desenhei a próxima página do caderno?'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Somos nós sete andando numa estrada de terra vermelha pro horizonte em chamas... mas o terceiro da esquerda tá apagado.'
  ),
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'O chão que conheciam deixou de existir. Mas a tinta que marca quem sobrevive... ainda está molhada.'
  ),
];

// =============================================================================
// PÓS-CRÉDITOS (CENAS 20, 21, 22 E 23)
// =============================================================================
export const CENA20_POS_ARQUITETO = [
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.NEON_VIOLET,
    'Setor escolar colapsado. Anomalia Dz ainda ativa fora do perímetro.'
  ),
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.BRIGHT_RED,
    'Preparem a segunda esquadra de purga. A coroa encontrará a cabeça que falta... por bem ou pela cisão dos ossos.'
  ),
];

export const CENA21_POS_LIPE = [
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    'Terra vermelha do campo do Sesc... ainda quente. Aguentaram o tranco melhor do que eu apostei.'
  ),
  ep1Line(
    'Lipe, o Mago',
    EP1_PORTRAITS.LIPE,
    PALETTE.NEON_VIOLET,
    'Acrelândia já tá virando forja nas mãos do Medeiros. Vou ter que cruzar o caminho deles lá antes que se percam.'
  ),
];

export const CENA22_POS_BOLETO = [
  ep1Line(
    'Boleto',
    EP1_PORTRAITS.BOLETO,
    PALETTE.BRIGHT_GOLD,
    'Olha só o que caiu no beco... a sétima ponta brilhando na chuva de Acrelândia.'
  ),
  ep1Line(
    'Boleto',
    EP1_PORTRAITS.BOLETO,
    PALETTE.BRIGHT_GOLD,
    'Lugar vazio não fica sem dono por muito tempo. Agora a brincadeira vai começar a feder de verdade.'
  ),
];

export const CENA23_POS_ESCADARIA = [
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'O primeiro dia terminou. O último dia nunca terá fim.'
  ),
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Durma enquanto o mundo ainda tem chão... guardião da caneta.'
  ),
];

// =============================================================================
// OBJETOS INTERATIVOS DE AMBIENTAÇÃO DO SESC (COMPATIBILIDADE COM sescMaps.js)
// =============================================================================
export const HUMOR_OBJECTS = {
  bebedouro: [
    ep1Line(
      'Marcelo Lima',
      EP1_PORTRAITS.LIMA,
      PALETTE.CYAN,
      'Água trincando de gelada. Único equipamento do Sesc que nunca deu problema no fim do semestre.'
    ),
  ],
  mural_avisos: [
    ep1Line(
      'Mural de Avisos do Sesc',
      EP1_PORTRAITS.SISTEMA,
      PALETTE.BRIGHT_GOLD,
      '"AVISO: Devolução obrigatória na Biblioteca com Dona Clarice. Ass.: Direção."'
    ),
  ],
  maquina_salgadinhos: [
    ep1Line(
      'Marcelo Lima',
      EP1_PORTRAITS.LIMA,
      PALETTE.CYAN,
      'Um pacote de salgadinho preso na mola B4 desde outubro. Nem o Andrey derruba essa liminar.'
    ),
  ],
  lixeira: [
    ep1Line(
      'Marcelo Lima',
      EP1_PORTRAITS.LIMA,
      PALETTE.CYAN,
      'Rascunhos amassados, provas antigas e copos de guaraná.'
    ),
  ],
  nota_grimorio: [
    ep1Line(
      'Bilhete no Chão',
      EP1_PORTRAITS.SISTEMA,
      PALETTE.NEON_VIOLET,
      '"Seis pontas sustentam o peso. A sétima decide quem manda na queda."'
    ),
  ],
};
