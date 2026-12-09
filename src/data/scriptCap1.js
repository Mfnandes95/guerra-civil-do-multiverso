/**
 * Roteiro Oficial Completo — EPISÓDIO 1: O ÚLTIMO DIA NO SESC
 * Inclui:
 * - Prólogo: Cenas 1, 2, 3 (Mv, Seminarista Alves, Andrey, Acerola/Jason Krueger/Marya), 4 e 5
 * - Capítulo 1: Ato I (Cena 6), Ato II (Cenas 7, 8, 9, 10 e 11), Ato III (Missões 1, 2 e 3),
 *   Ato IV (Cena 12 — O Fragmento em 3 Fases), Cena 13 e Cena Pós-Créditos (O Olhar do Arquiteto).
 */

import { PALETTE } from './palette.js';
import { EP1_PORTRAITS } from '../systems/Ep1SpriteGenerator.js';

// Compatibilidade com randomNpcs.js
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
// PRÓLOGO — CENA 1: ABERTURA CÓSMICA (O VIGIA)
// =============================================================================
export const CENA1_VIGIA_COSMIC_1 = [
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Eu sou O Vigia. Eu observo tudo o que acontece... e tudo o que poderia acontecer.'
  ),
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Antes das guerras dimensionais, antes das armas lendárias e das cicatrizes que nunca fecham, havia um mundo comum.'
  ),
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Um mundo onde sete estudantes comuns achavam que o maior problema de suas vidas era o fim do semestre.'
  ),
];

export const CENA1_VIGIA_COSMIC_2 = [
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Eles não tinham poderes. Não entendiam de magia. E certamente não estavam prontos para o que estava prestes a rasgar o céu.'
  ),
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Tudo começa com um caderno... e um garoto chamado Marcelo Lima.'
  ),
];

// =============================================================================
// PRÓLOGO — CENA 2: INTRODUÇÃO DE MARCELO LIMA NO PÁTIO
// =============================================================================
export const CENA2_LIMA_BANCO = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Mais um traço aqui... se eu fechar essa sombra na armadura, o desenho fica perfeito. Pena que na vida real a gente só tem prova, boleto e ônibus lotado.'
  ),
];

// =============================================================================
// PRÓLOGO — CENA 3: CONHECENDO OS ESTUDANTES (4 NÚCLEOS)
// =============================================================================

// ENCONTRO 1 — MV (Pátio Norte — Perto das Árvores)
export const CENA3_ENCONTRO_MV = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'E aí, Mv. Se admirando de novo ou tá estudando alguma coisa útil?'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Por favor, Lima. Eu não preciso estudar pra ser o melhor dessa sala, você sabe disso. Só tô dando uma olhada numa parada que eu achei na biblioteca velha.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Que livro esquisito é esse? Parece que saiu de um filme de terror barato.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'É sobre coisas maiores do que essa cidade medíocre, Lima. Sobre poder real.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Você nunca sentiu que nasceu pra mandar no mundo em vez de ficar seguindo regras?'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Cara, eu só queria passar na matéria sem pegar recuperação. Você precisa dormir mais, Mv.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Continua pensando pequeno, Lima. Quando eu estiver no topo, talvez eu lembre de você.'
  ),
];

export const ITEM_NOTA_RASGADA = [
  ep1Line(
    'NOTA RASGADA (Item Coletável #1)',
    EP1_PORTRAITS.SISTEMA,
    PALETTE.NEON_VIOLET,
    '"O ARQUITETO NÃO VEM DE FORA. ELE VEM DE DENTRO."'
  ),
];

// ENCONTRO 2 — SEMINARISTA ALVES (Jardim Interno)
export const CENA3_ENCONTRO_ALVES = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Fala, Seminarista! Rezando pela alma da turma antes da prova?'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Com certeza, irmão! Porque se depender do estudo de vocês, só milagre mesmo! Senta aí, rapaz.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Ei, Lima... você não achou o céu meio esquisito hoje não? Sei lá, desde ontem eu tô sentindo um aperto no peito. Rezei o terço ontem à noite e parecia que o quarto tava gelado.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Deve ser só frente fria chegando. Ou estresse do fim do semestre.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Tomara que seja só isso mesmo. Mas se o bicho pegar, a gente se garante na fé e na resenha. Deus não abandona os seus!'
  ),
];

// ENCONTRO 3 — ANDREY (Mesa de Jogos — Área Coberta)
export const CENA3_ENCONTRO_ANDREY_INTRO = [
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Se um pato usar calças, ele usa nas duas pernas ou só na parte de trás?'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Oi pra você também, Andrey. Tá montando campanha nova de RPG?'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Ah! Oi, Lima! Sim! É sobre colisão de universos paralelos e um vilão chamado Arquiteto! Espera... por que você perguntou do pato?'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Foi você que perguntou do pato, cara.'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Faz sentido. Ei, quer jogar uma rodada rápida de dados? Só pra testar a probabilidade do caos!'
  ),
];

export const CENA3_ANDREY_RECUSA = [
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    '*Assente seriamente, ajusta os óculos e volta a ler o manual de instruções da torradeira.*'
  ),
];

export const CENA3_ENCONTRO_ANDREY_OUTRO = [
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Ei, se acontecer alguma coisa muito estranha hoje... me avisa uns cinco minutos antes pra eu ter tempo de processar, beleza?'
  ),
];

// ENCONTRO 4 — ACEROLA, JASON KRUEGER E MARYA (Quadra Poliesportiva)
export const CENA3_ENCONTRO_QUADRA = [
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Essa bola tá viciada! A física desse jogo tá toda bugada, eu vou quebrar esse aro no soco!'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Irmão, você tá chutando uma bola de basquete como se fosse cobrança de pênalti! Ainda bem que você não tá dirigindo hoje, senão a gente já tinha batido no poste da esquina!'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Cala a boca, Jason! Meu estilo de direção é arrojado, vocês que não têm reflexo! E aí, Lima! Chega mais!'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Oi, Lima. Se veio ver o Acerola passar vergonha, chegou na hora certa. É o único esporte em que ele é profissional.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Vocês não têm jeito mesmo. Vamos bater uma bola de verdade antes que escureça?'
  ),
];

// =============================================================================
// PRÓLOGO — CENA 4 & CENA 5: O CREPÚSCULO ROXO & O CÉU SE PARTE
// =============================================================================
export const CENA4_CREPUSCULO_ROXO = [
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Olha que pôr do sol da hora! Parece filtro de Instagram!'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    '...Não é filtro, Jason. O ar tá carregado demais. Vai dar merda.'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Gente... nuvens não giram no sentido anti-horário desse jeito. A menos que... espera. O que tava falando na minha campanha mesmo?'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Seja lá o que for, se descer aqui embaixo eu meto a porrada!'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Todo mundo fica junto! Agora!'
  ),
];

export const CENA5_ARQUITETO = [
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.NEON_VIOLET,
    'Sete variáveis reunidas no mesmo ponto de convergência.'
  ),
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.NEON_VIOLET,
    'Frágeis. Despreparados. Vamos ver quanto tempo levam para se quebrar.'
  ),
];

export const CENA5_FRAGMENTO_QUEDA = [
  ep1Line(
    'O Fragmento',
    EP1_PORTRAITS.FRAGMENTO,
    PALETTE.BRIGHT_RED,
    'MEMÓRIAS... CORROMPIDAS... PRECISO... APAGAR...'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Pessoal?! Vocês estão bem?!'
  ),
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'O momento chegou. Eles não têm armas. Não têm treinamento. Mas a energia dimensional despertou o potencial oculto em cada um deles.'
  ),
  ep1Line(
    'O VIGIA',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'Sobreviva ao Fragmento, reúna seus amigos e descubra o que vocês realmente são capazes de fazer.'
  ),
];

// =============================================================================
// CAPÍTULO 1 — ATO I: CENA 6 (O CADERNO GANHA VIDA)
// =============================================================================
export const CENA6_CADERNO_VIVO = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Eu não sei lutar! Eu só sei desenhar!'
  ),
];

export const CENA6_FRAGMENTO_FUGA = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Ele fugiu pro telhado... e aquelas sombras entraram no prédio! Preciso achar o pessoal antes que sejam cercados!'
  ),
];

// =============================================================================
// CAPÍTULO 1 — ATO II: REUNINDO O ESQUADRÃO (CENAS 7 A 11)
// =============================================================================

// CENA 7 — DEPÓSITO DE MATERIAIS: A LOUCURA CRIATIVA DE ACEROLA [2]
export const CENA7_ACEROLA_INTRO = [
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Vem, seus fantasmas de nanquim! Eu não tenho medo de morrer não, eu já reprovei duas vezes mesmo!'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Abaixa, Acerola!'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Caralho, Lima! Tu virou protagonista de anime?! Arruma uma arma dessa pra mim agora!'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Não dá pra desenhar tudo de uma vez! Improvisa com o que tem aqui!'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Improvisar? Irmão, minha mente é uma fábrica de armas!'
  ),
];

// CENA 8 — QUADRA COBERTA: O HOLOGRAMA DE JASON KRUEGER [3]
export const CENA8_JASON_INTRO = [
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Ô rapaziada, eu sou da paz! Não precisa correr atrás de mim não, eu nem tirei nota boa hoje!'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Para de correr e bate de volta, seu maluco!'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Opa! O que é isso aqui? Parece um sabre de luz!'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Mermão! Isso aqui vira qualquer coisa que eu pensar! Olha, virou uma frigideira! Agora virou uma lança!'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Foca em transformar isso em arma de verdade, Jason!'
  ),
];

// CENA 9 — LABORATÓRIO DE INFORMÁTICA: A CORRENTE DE MARYA [4]
export const CENA9_MARYA_INTRO = [
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Vocês realmente não têm instinto de sobrevivência. Encostam em fio desencapado e acham que vai dar bom.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Marya! Você tá bem?!'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Tô viva. Infelizmente ainda temos aula amanhã se sobreviver. Mas acho que descobri como manter esses bichos longe.'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Pronto. Agora ninguém chega perto sem pedir permissão.'
  ),
];

// CENA 10 — A CAPELA DO SESC: A FÉ DO SEMINARISTA ALVES [5]
export const CENA10_ALVES_INTRO = [
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Olha, eu até rezaria pela conversão de vocês, mas vocês tão muito feios pra entrar na igreja desse jeito!'
  ),
];

export const CENA10_ALVES_DESPERTAR = [
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Chegaram na hora da homilia, rapaziada! Valeu!'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Aí sim! Agora o pai tá equipado! Bora abençoar esses monstros na base da porrada!'
  ),
];

// CENA 11 — BIBLIOTECA E CORREDOR NORTE: ANDREY [6] E MV [7]
export const CENA11_ANDREY_INTRO = [
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Interessante... a estrutura rúnica desse grimório segue uma lógica binária. Se eu pronunciar essa sílaba...'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Andrey! Você pegou uma arma de verdade?! Cuidado com isso!'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Ah, oi, pessoal. Vocês demoraram. Eu já li três capítulos. Espera... por que o Acerola tá usando uma caixa de papelão no braço?'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'É tecnologia de ponta, irmão!'
  ),
];

export const CENA11_MV_ENTRADA = [
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Patético ver vocês correndo pelo prédio feito baratas. Pelo menos eu encontrei algo à altura da minha inteligência.'
  ),
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Que bom que sua humildade continua intacta, Mv.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'Não importa como você achou isso, Mv. O monstro principal tá no Pátio Central absorvendo a energia do prédio. Precisamos lutar juntos.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Eu luto pelos meus objetivos, Lima. E por acaso, eles incluem não deixar essa criatura destruir a minha cidade. Vamos acabar logo com isso.'
  ),
];

// =============================================================================
// CAPÍTULO 1 — ATO III: MISSÕES SECUNDÁRIAS (EXPLORAÇÃO LIVRE)
// =============================================================================
export const MISSAO1_DRAGAOZINHO = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'As três páginas rasgadas se encaixaram! Olha só... o desenho daquele pequeno dragão de origami acabou de piscar pra mim!'
  ),
];

export const MISSAO2_RESENHA_INTRO = [
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Bora, rapaziada! Quem errar o combo paga o pastel depois que a gente salvar o mundo!'
  ),
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Fechado! Mas eu só como pastel de queijo!'
  ),
];

export const MISSAO2_RESENHA_FIM = [
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Que sintonia abençoada! Podem preparar a carteira pro pastel! (Golpe da Graça aprimorado: +20% de cura em área!)'
  ),
];

export const MISSAO3_VISOES_ORBES = {
  orbe_1: [
    ep1Line(
      'Visão do Orbe 1',
      EP1_PORTRAITS.MV,
      PALETTE.NEON_VIOLET,
      '*Uma visão lampeja na fenda: Mv conversando em sussurros com um reflexo sombrio de si mesmo dentro de um espelho quebrado...*'
    ),
  ],
  orbe_2: [
    ep1Line(
      'Visão do Orbe 2',
      EP1_PORTRAITS.MARYA,
      0x66f0ff,
      '*Uma visão de um futuro distante: Marya e Acerola lutando lado a lado, costas com costas, no meio de uma cidade em ruínas...*'
    ),
  ],
  orbe_3: [
    ep1Line(
      'Visão do Orbe 3',
      EP1_PORTRAITS.ANDREY,
      PALETTE.SKY_HORIZON,
      '*Uma visão inquietante: Andrey desaparecendo dentro de uma fenda dimensional enquanto segura firmemente seu livro de magias...*'
    ),
  ],
};

// =============================================================================
// CAPÍTULO 1 — ATO IV: CENA 12 (CONFRONTO CONTRA O FRAGMENTO EM 3 FASES)
// =============================================================================
export const CENA12_CHEFE_INTRO = [
  ep1Line(
    'O Fragmento',
    EP1_PORTRAITS.FRAGMENTO,
    PALETTE.BRIGHT_RED,
    'SETE ALMAS... MEMÓRIAS DELICIOSAS... VOU DEVORAR TODOS...'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Vem tranquilo, monstro feio! Hoje tem promoção de porrada!'
  ),
];

export const CENA12_FASE1_ALVES = [
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Levanta a cabeça, time! A graça tá com a gente!'
  ),
];

export const CENA12_FASE2_TRIADE = [
  ep1Line(
    'Marya',
    EP1_PORTRAITS.MARYA,
    0x66f0ff,
    'Deixa que eu seguro elas no choque. Acabem com isso rápido.'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'Não entrem na minha linha de tiro, amadores.'
  ),
];

export const CENA12_FASE3_DRAGAOZINHO = [
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'A gente não vai deixar você apagar a nossa história! Vai, Dragaozinho!'
  ),
];

// =============================================================================
// CENA 13 — TRANSIÇÃO FINAL: O ALVORECER DE UMA NOVA GUERRA
// =============================================================================
export const CENA13_ENCERRAMENTO = [
  ep1Line(
    'Jason Krueger',
    EP1_PORTRAITS.JASON,
    PALETTE.BRIGHT_GREEN,
    'Cara... a gente realmente acabou de derrotar um monstro gigante no pátio da escola. Alguém gravou isso pro TikTok?'
  ),
  ep1Line(
    'Andrey',
    EP1_PORTRAITS.ANDREY,
    PALETTE.SKY_HORIZON,
    'Pessoal... eu acabei de entender. A minha campanha de RPG... não era ficção. O Arquiteto é real.'
  ),
  ep1Line(
    'Acerola',
    EP1_PORTRAITS.ACEROLA,
    PALETTE.ORANGE,
    'Tu só entendeu isso agora, gênio?! A gente quase morreu faz dois minutos!'
  ),
  ep1Line(
    'Mv',
    EP1_PORTRAITS.MV,
    PALETTE.NEON_VIOLET,
    'O Arquiteto disse que isso era só um teste. Se ele voltar... e ele vai voltar... eu vou estar pronto para tomar o poder dele para mim.'
  ),
  ep1Line(
    'Seminarista Alves',
    EP1_PORTRAITS.ALVES,
    PALETTE.BRIGHT_GOLD,
    'Ninguém vai tomar poder nenhum sozinho, Mv. Se o Multiverso tá em guerra, a gente vai enfrentar isso como um time. Com fé e união.'
  ),
  ep1Line(
    'Marcelo Lima',
    EP1_PORTRAITS.LIMA,
    PALETTE.CYAN,
    'O último dia no Sesc acabou. Amanhã... a gente descobre até onde vai essa toca do coelho.'
  ),
];

export const CENA13_VIGIA_VO = [
  ep1Line(
    'O VIGIA (V.O.)',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'O primeiro passo foi dado. Os estudantes tornaram-se guerreiros. Mas nas sombras de outras realidades... o verdadeiro inimigo já está movendo suas peças.'
  ),
];

// =============================================================================
// CENA PÓS-CRÉDITOS — O OLHAR DO ARQUITETO (GANCHO PARA O EPISÓDIO 2)
// =============================================================================
export const POS_CREDITOS_ARQUITETO_1 = [
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.NEON_VIOLET,
    'Fascinante. Nenhum treinamento. Nenhuma preparação prévia. E ainda assim, adaptaram-se à energia da fenda em menos de uma hora.'
  ),
];

export const POS_CREDITOS_ARQUITETO_2 = [
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.NEON_VIOLET,
    'O desenhista cria ferramentas a partir da imaginação... e o narcisista já cobiça o trono antes mesmo de saber o tamanho do reino.'
  ),
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.NEON_VIOLET,
    'O tabuleiro deste universo ficou pequeno demais para peças tão interessantes.'
  ),
];

export const POS_CREDITOS_ARQUITETO_3 = [
  ep1Line(
    'O Arquiteto',
    EP1_PORTRAITS.ARQUITETO,
    PALETTE.BRIGHT_RED,
    'Se querem jogar... vamos elevar as apostas. Este santuário onde nasceram não servirá mais de abrigo. Que o Sesc queime... e que o caos os empurre para o próximo nível.'
  ),
];

export const POS_CREDITOS_VIGIA_FINAL = [
  ep1Line(
    'O VIGIA (V.O.)',
    EP1_PORTRAITS.VIGIA,
    0xdbeeff,
    'A primeira peça caiu. O colapso do Sesc começou. No próximo episódio: sem chão para pisar e sem casa para voltar, sete estudantes precisarão atravessar o vazio... rumo ao caos de Acrelândia.'
  ),
];

// =============================================================================
// OBJETOS INTERATIVOS DE AMBIENTAÇÃO DO SESC
// =============================================================================
export const HUMOR_OBJECTS = {
  bebedouro: [
    ep1Line(
      'Marcelo Lima',
      EP1_PORTRAITS.LIMA,
      PALETTE.CYAN,
      'Água trincando de gelada! Pelo menos o bebedouro do Sesc nunca decepciona antes do fim do semestre.'
    ),
  ],
  mural_avisos: [
    ep1Line(
      'Mural de Avisos do Sesc',
      EP1_PORTRAITS.SISTEMA,
      PALETTE.BRIGHT_GOLD,
      '"AVISO: Proibido chutar bola de basquete no placar (sim, Acerola, estamos falando de você) e proibido sessões de RPG após as 22h."'
    ),
  ],
  maquina_salgadinhos: [
    ep1Line(
      'Marcelo Lima',
      EP1_PORTRAITS.LIMA,
      PALETTE.CYAN,
      'Um pacote de salgadinho preso na mola B4 desde o semestre passado. Nem o Mv conseguiria destravar isso no argumento.'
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
  nota_grimorio: ITEM_NOTA_RASGADA,
};
