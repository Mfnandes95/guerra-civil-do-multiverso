/**
 * Roteiro oficial do CAPÍTULO 3 — A FÉ DO SEMINARISTA (Parte 1)
 * e A PRIMEIRA INCURSÃO (Parte 2), com General Aurisdete.
 */

import { PALETTE } from './palette.js';
import { PORTRAITS } from './scriptCap1.js';

function d(speaker, portrait, color, text) {
  return { speaker, portrait, color, text };
}

// =============================================================================
// TRANSIÇÃO CAPÍTULO 2 -> CAPÍTULO 3 (PARTE 1)
// =============================================================================
export const TRANSICAO_CAP2_CAP3 = [
  d('NARRADOR (V.O.)', PORTRAITS.SISTEMA, PALETTE.CREAM, 'Enquanto Marcelo Vitor selava seu pacto no segundo andar do Bloco B e Lima sangrava no pátio...'),
  d('NARRADOR (V.O.)', PORTRAITS.SISTEMA, PALETTE.CREAM, 'Marcelo Alves buscou abrigo no único lugar onde sempre encontrou respostas.'),
  d('NARRADOR (V.O.)', PORTRAITS.SISTEMA, PALETTE.CREAM, 'O problema é que, quando o céu rasga, até o silêncio aprende a gritar.'),
];

// =============================================================================
// PARTE 1 — A FÉ DO SEMINARISTA
// =============================================================================
export const C3P1_ALUNO_CORREDOR = [
  d('Aluno Assustado', PORTRAITS.NPC, PALETTE.CREAM, 'Alves! O que tá acontecendo lá fora?! O céu ficou roxo e tem uns bichos andando no pátio!'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Fica abaixado aqui atrás e tranca a porta do corredor quando eu passar, beleza? Meus amigos tão segurando as pontas lá fora.'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Ninguém vai encostar em vocês. Eu prometo.'),
];

export const C3P1_CAPELA_ORACAO = [
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Senhor... eu não tô entendendo mais nada. O céu abriu, o Vitor tá estranho pra caralho, e tem monstros lá fora querendo matar meus amigos.'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Eu sempre achei que minha missão era cuidar das pessoas... mas eu sou só um moleque. Como é que eu vou segurar essa barra?'),
];

export const C3P1_DEMONIO_SURGE = [
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Quem tá aí?!'),
  d('DEMÔNIO DA DÚVIDA', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Sempre tão dramático, seminarista. Sempre rezando por gente que nem liga se você tá vivo ou morto.'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Sai daqui! Esse lugar é sagrado!'),
  d('DEMÔNIO DA DÚVIDA', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Sagrado? Olha pro teto, garoto. O céu tá sangrando. Deus fechou a porta e jogou a chave fora.'),
  d('DEMÔNIO DA DÚVIDA', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Eu não vim aqui pra te matar, Alves. Eu vim só pra te mostrar o que você realmente é: um idiota sozinho no escuro.'),
  d('Tutorial — Marcelo Alves', PORTRAITS.SISTEMA, PALETTE.CYAN, '[Z] Escudo Sagrado | [X] Expulsão (onda dourada) | [C] Bênção (cura) | [V/R] Bênção Divina (Ultimate).'),
];

export const C3P1_DEMONIO_FASE1_BARK = [
  d('DEMÔNIO DA DÚVIDA', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Você acha que essa sua fé de papel vai parar uma guerra?! A fé é só uma muleta pra quem tem medo da realidade!'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Fé não é muleta, desgraçado! É âncora! E eu não vou sair do lugar!'),
];

export const C3P1_DEMONIO_FASE2 = [
  d('DEMÔNIO DA DÚVIDA', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Bela frase de efeito! Vamos ver se ela aguenta quando você ouvir a verdade da boca de quem você ama!'),
  d('Ilusão de Lima', PORTRAITS.LIMA, PALETTE.NEON_VIOLET, 'Qual é, Alves? A gente só te chama porque dá pena deixar o esquisito da igreja sobrando!'),
  d('Ilusão de Marcos', PORTRAITS.MARCOS, PALETTE.NEON_VIOLET, 'Na moral, você só atrapalha. A gente lutando lá fora e você ajoelhado falando sozinho? Patético!'),
  d('Ilusão de Felipe', PORTRAITS.FELIPE, PALETTE.NEON_VIOLET, 'Quando o bicho pega, você corre pra rezar em vez de ajudar! Covarde!'),
  d('Ilusão de Vitor', PORTRAITS.VITOR, PALETTE.NEON_VIOLET, 'Eu tenho poder de verdade agora. Você não passa de um peso morto, Alves. Sempre foi.'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, '...Talvez eu tenha medo mesmo. Mas eu conheço eles! Eu sei quem eles são! E eu sei quem EU sou!'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'EU NÃO TÔ SOZINHO, PORRA!'),
  d('Sistema', PORTRAITS.SISTEMA, PALETTE.CYAN, 'Use Expulsão [X] para estilhaçar as ilusões! Cada ilusão destruída causa dano direto no Demônio!'),
];

export const C3P1_DEMONIO_FASE3 = [
  d('DEMÔNIO DA DÚVIDA', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'EU VOU ENGOLIR A TUA ALMA!'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Tenta a sorte! Bênção Divina [V / R]!'),
];

export const C3P1_POS_DEMONIO = [
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Valeu... eu quase caí nessa merda.'),
  d('Sistema', PORTRAITS.SISTEMA, PALETTE.CYAN, 'O rosário de Alves arrebentou! Colete as 3 contas na Capela (Opcional) ou toque o Altar para continuar.'),
];

export const C3P1_ROSARIO_COMPLETO = [
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Ela sempre dizia que fé não é ausência de medo, é andar pra frente mesmo com as pernas tremendo. Valeu, vó.'),
  d('Sistema', PORTRAITS.SISTEMA, PALETTE.BRIGHT_GOLD, 'Rosário da Avó obtido! (+25% cura das habilidades de Alves!)'),
];

export const C3P1_VISAO_ABISMO = [
  d('Sistema', PORTRAITS.SISTEMA, PALETTE.NEON_VIOLET, '*Um choque elétrico percorre o braço de Alves! Uma visão profética invade sua mente!*'),
  d('Visão do Abismo', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Marcelo Vitor flutua no pátio rasgando o céu com o grimório. Um exército marcha sob o olhar frio de MEDEIROS...'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Vitor... meu Deus, o que você fez?!'),
];

// =============================================================================
// TRANSIÇÃO PARTE 1 -> PARTE 2
// =============================================================================
export const TRANSICAO_P1_P2 = [
  d('NARRADOR (V.O.)', PORTRAITS.SISTEMA, PALETTE.CREAM, 'O silêncio da capela ficou para trás. No Pátio Central, o céu já não existia mais.'),
  d('VOZ DO GRIMÓRIO', PORTRAITS.ARQUITETO, PALETTE.NEON_VIOLET, 'Costure as bordas. Una os pontos. Dê ao mundo o caos que ele merece!'),
];

// =============================================================================
// PARTE 2 — A PRIMEIRA INCURSÃO (GENERAL AURISDETE)
// =============================================================================
export const C3P2_ABERTURA_PATIO = [
  d('Marcelo Vitor', PORTRAITS.VITOR, PALETTE.NEON_VIOLET, 'Eu... eu consigo ver tudo... cada linha... cada universo...'),
  d('Marcelo Lima', PORTRAITS.LIMA, PALETTE.CYAN, 'Mas que porra é essa no céu?!'),
  d('Andrey', PORTRAITS.ANDREY, PALETTE.SKY_HORIZON, 'É uma incursão! Dois universos colidindo no mesmo ponto! Se aquela fenda estabilizar, a Terra vai pro saco!'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'É o Vitor! O grimório tá usando ele como antena! A gente precisa tirar aquele livro dele agora!'),
  d('GENERAL AURISDETE', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Pelos decretos do Supremo Tirano Medeiros! Este mundo agora pertence à Coroa de Santina! Matem qualquer um que resistir!'),
  d('Felipe', PORTRAITS.FELIPE, PALETTE.SKY_HORIZON, 'Gente... eu acho que a gente não vai chegar na aula de amanhã, né?'),
  d('Marcos', PORTRAITS.MARCOS, PALETTE.BRIGHT_GREEN, 'Foco, caralho! Se a gente morrer aqui, ninguém vai saber o que aconteceu! Vamos abrir caminho pro Alves chegar no Vitor!'),
  d('Sistema — Troca de Heróis', PORTRAITS.SISTEMA, PALETTE.BRIGHT_GOLD, 'Troque de herói com [1]Lima [2]Alves [3]Andrey [4]Marcos [5]Felipe (ou [Q])! [Z]Atq [X]Especial [C]Esq/Cura [R]Sinergia!'),
];

export const C3P2_ONDA1_BARK = [
  d('Soldado de Santina', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Rendam-se, vermes! Vocês nem têm treinamento militar!'),
  d('Marcos', PORTRAITS.MARCOS, PALETTE.BRIGHT_GREEN, 'Treinamento militar é o caralho, irmão! Aqui é pelada de sexta-feira no Sesc!'),
];

export const C3P2_ONDA2_INTRO = [
  d('Andrey', PORTRAITS.ANDREY, PALETTE.SKY_HORIZON, 'Eles fecharam uma falange com escudos de plasma! Ataque frontal não vai furar isso!'),
  d('Marcelo Lima', PORTRAITS.LIMA, PALETTE.CYAN, 'Rampa de tinta pronta! Vai, Marcos!'),
  d('Marcos', PORTRAITS.MARCOS, PALETTE.BRIGHT_GREEN, 'Segura essa bomba, seus filhos da puta!'),
];

export const C3P2_DILEMA_MORAL = {
  prompt: d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Um aluno tá preso sob o toldo! E um soldado vai destruir o Cálice Sagrado da Capela! Só dá tempo pra um!'),
  aluno: [
    d('Aluno Salvo', PORTRAITS.NPC, PALETTE.LIME, 'Valeu, Alves! Toma a Chave da Enfermaria com 3 Poções! Vocês são heróis de verdade!'),
  ],
  calice: [
    d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'O aluno conseguiu escapar a tempo... e o Cálice Purificador tá salvo! (+20% Dano Sagrado!)'),
  ],
};

export const C3P2_AURISDETE_INTRO = [
  d('GENERAL AURISDETE', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Impressionante para um bando de crianças assustadas. Mas brinquedos quebram rápido quando encontram aço de verdade!'),
  d('Marcelo Lima', PORTRAITS.LIMA, PALETTE.CYAN, 'Você fala demais pra quem veio invadir o quintal dos outros.'),
  d('GENERAL AURISDETE', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Quintal? Este mundo é uma falha geográfica! Medeiros vai construir um império sobre as cinzas de vocês!'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Você não vai encostar um dedo nessa cidade!'),
];

export const C3P2_AURISDETE_FASE2 = [
  d('GENERAL AURISDETE', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Escudo Imperial ativado! Nenhum golpe comum vai me arranhar!'),
  d('Andrey', PORTRAITS.ANDREY, PALETTE.SKY_HORIZON, 'Troca pra mim [3]! Eu uso Probabilidade Zero [X] pra quebrar essa barreira vermelha!'),
];

export const C3P2_AURISDETE_FASE3 = [
  d('GENERAL AURISDETE', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'CHEGA! VOU ESMAGAR TODOS VOCÊS DE UMA VEZ!'),
  d('Marcelo Lima', PORTRAITS.LIMA, PALETTE.CYAN, 'Agora, galera! Aperta [R / RT] pra Sinergia de Equipe!!'),
];

export const C3P2_AURISDETE_DERROTA = [
  d('GENERAL AURISDETE', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Como... como moleques sem treino... têm tanto poder?!'),
  d('Marcelo Lima', PORTRAITS.LIMA, PALETTE.CYAN, 'Porque a gente não tá lutando por um tirano, seu merda. A gente tá lutando um pelo outro!'),
];

export const C3P2_RESGATE_VITOR_TWIST = [
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Vitor! Me escuta! Você tem que soltar esse livro!'),
  d('Marcelo Vitor', PORTRAITS.VITOR, PALETTE.NEON_VIOLET, 'Eu não consigo... Alves... ele tá na minha cabeça... eu sou fraco sem ele...'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Você não é fraco, porra! Você é meu irmão! Lembra de quem você é!'),
  d('GENERAL AURISDETE', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Hahahaha! Vocês acham que venceram?! Aquele garoto... o rosto dele... O SUPREMO TIRANO MEDEIROS TEM O MESMO ROSTO QUE VOCÊ!'),
  d('Marcelo Lima', PORTRAITS.LIMA, PALETTE.CYAN, '...O quê?! Que porra ele tá falando?!'),
  d('GENERAL AURISDETE', PORTRAITS.ARQUITETO, PALETTE.BRIGHT_RED, 'Medeiros não é estrangeiro! Ele é uma variante! É o que acontece quando um de vocês para de ter pena! Nos vemos na guerra!'),
];

export const C3P2_INTERROGATORIO = [
  d('Andrey', PORTRAITS.ANDREY, PALETTE.SKY_HORIZON, 'Fala logo antes que o portal te puxe: por que o Medeiros quer esse universo?'),
  d('Oficial de Santina', PORTRAITS.ARQUITETO, PALETTE.ORANGE, 'Nosso universo tá morrendo... O Arquiteto disse que o único jeito de salvar Santina é devorar uma Terra gêmea. Ou vocês morrem... ou nós morremos.'),
  d('Marcelo Vitor', PORTRAITS.VITOR, PALETTE.BRIGHT_PURPLE, 'Então não tem acordo.'),
  d('Sistema', PORTRAITS.SISTEMA, PALETTE.BRIGHT_GOLD, 'Entrada "A Lei das Incursões" desbloqueada! (+10% de dano contra variantes!)'),
];

export const C3P2_RESCALDO_E_FINAL = [
  d('Felipe', PORTRAITS.FELIPE, PALETTE.SKY_HORIZON, 'Alguém... alguém me diz que eu bati a cabeça e tô em coma no hospital...'),
  d('Marcos', PORTRAITS.MARCOS, PALETTE.BRIGHT_GREEN, 'Peraí, então o grande vilão desse outro universo é uma versão do Marcelo Vitor?! Que caralho de sorte a nossa, hein?!'),
  d('Marcelo Vitor', PORTRAITS.VITOR, PALETTE.BRIGHT_PURPLE, 'Eu não sou ele.'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'O General falou uma coisa certa: Medeiros é o que acontece quando um de nós fica sozinho e sem freio. E a gente não vai deixar isso acontecer com você.'),
  d('Marcelo Vitor', PORTRAITS.VITOR, PALETTE.BRIGHT_PURPLE, 'Se ele acha que pode vir pra cá e escravizar todo mundo... vai descobrir que a pior versão dele não é a que tem um exército. É a que tem amigos.'),
  d('Felipe', PORTRAITS.FELIPE, PALETTE.SKY_HORIZON, 'Pelo menos a prova de matemática de amanhã foi cancelada, né?'),
  d('Andrey', PORTRAITS.ANDREY, PALETTE.SKY_HORIZON, 'Não é só o Sesc. As redes caíram na cidade inteira. O mundo inteiro acabou de descobrir que a realidade quebrou.'),
  d('Marcelo Alves', PORTRAITS.ALVES, PALETTE.BRIGHT_GOLD, 'Amanhã a gente se reúne no galpão antigo perto da estação. Vamos treinar e preparar a defesa dessa cidade.'),
  d('Marcelo Lima', PORTRAITS.LIMA, PALETTE.CYAN, 'Um futuro melhor. A gente ainda vai desenhar isso.'),
];

export const C3P2_POS_CREDITOS_MEDEIROS = [
  d('Mensageiro', PORTRAITS.NPC, PALETTE.LIGHT_SILVER, 'Senhor... a vanguarda do General Aurisdete foi derrotada. A fenda foi selada antes de estabilizarmos a âncora.'),
  d('SUPREMO TIRANO MEDEIROS', PORTRAITS.VITOR, PALETTE.BRIGHT_RED, 'Derrotada? Por quem? Os governos daquele mundo?'),
  d('Mensageiro', PORTRAITS.NPC, PALETTE.LIGHT_SILVER, 'Não, meu senhor. Foram apenas... seis adolescentes. E um deles... tinha o seu rosto.'),
  d('SUPREMO TIRANO MEDEIROS', PORTRAITS.VITOR, PALETTE.BRIGHT_RED, 'Então a minha versão daquele mundo finalmente acordou... e ainda tá brincando de herói com os amiguinhos.'),
  d('SUPREMO TIRANO MEDEIROS', PORTRAITS.VITOR, PALETTE.BRIGHT_RED, 'Prepara todas as legiões. Quando o Arquiteto abrir a próxima fenda... eu mesmo vou lá ensinar o que acontece com quem tenta salvar todo mundo.'),
];
