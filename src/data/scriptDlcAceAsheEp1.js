/**
 * scriptDlcAceAsheEp1.js — Roteiro Oficial Completo do Episódio 1 da DLC
 * "Guerra Civil no Multiverso: Ace e Ashe" (Versão 3.5 — Edição Jogável)
 * Roteiro por: Marcos Fernandes
 * Estética: Cuphead Anos 60 (Technicolor / Rubber Hose / Película 35mm)
 */

export const DLC_ACE_EP1_META = {
  title: 'ACE E ASHE',
  subtitle: 'EPISÓDIO 1: O JANTAR DE 1960 E O IMPÉRIO DE GIUSEPPE',
  author: 'Marcos Fernandes',
  year: '1960',
};

// =============================================================================
// CENA 1 — A QUEDA E O JANTAR
// =============================================================================
export const CENA1_QUEDA = [
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Ótima maneira de começar uma DLC: comendo plástico em 1960.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'E aí, jogador, sentiu saudade? Dois episódios só, mas tá valendo.',
  },
];

export const CENA1_FLORES = [
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Flores plásticas esmagadas... minha marca registrada no solo.',
  },
];

export const CENA1_MOINHO = [
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Esse moinho gira mais devagar que servidor em sexta-feira. Adorei esse lugar.',
  },
];

export const CENA1_PORTA_COM_MANOPLA = [
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Calma aí, espertinho. Se a Ashe vê essa Manopla brilhando, eu vou ter que explicar física quântica antes do jantar. Guarda isso no baú primeiro.',
  },
];

export const CENA1_BAU_MANOPLA = [
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Esse brinquedinho fica trancado aqui. Se eu soltar energia demais nessa época, a casa cai antes do segundo capítulo.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'E lá dentro é território sagrado — então se comporta e deixa o pai trabalhar.',
  },
];

export const CENA1_COZINHA_ENTRADA = [
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Se for o carteiro, deixa as cartas na caixa lá fora. E se for o pessoal da cidade perguntando se a gente vende a fazenda... a resposta continua sendo não.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'E se for só um sujeito morrendo de saudade que chegou na hora exata do jantar?',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Ace!',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: '(sussurrando pro canto da tela) Ô, câmera... dá dois passos pra trás aí. Respeita o casal.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Tá falando com quem olhando pra parede, doido? E olha o estado dessa jaqueta... veio rolando pelo pasto de novo?',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Tô conversando com as vozes da minha cabeça — elas são meio fofoqueiras, mas gente boa. E eu peguei um atalho turbulento pra comida não esfriar.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Você sempre chega como se tivesse atravessado uma tempestade... e mesmo assim olha pra essa cozinha como se fosse o lugar mais bonito do mundo.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Não é a cozinha, Ashe. É você.',
  },
];

export const CENA1_POS_DANCA = [
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'A gente não precisa de muita coisa, né? Só essa varanda, um rádio velho e um pouco de paz.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'É tudo o que eu quero. Sem barulho, sem holofote, sem ninguém sabendo que a gente existe. Só você e eu.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Agora vai lavar essas mãos cheias de terra, senhor esquisito. O jantar tá indo pra mesa.',
  },
];

// =============================================================================
// CENA 2 — DIAS DE SOL NA ESTRADA NORTE
// =============================================================================
export const CENA2_CERCA_INTRO = [
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Bora lá, campeão! Vamos pregar essas três tábuas soltas antes de descer pro centro.',
  },
];

export const CENA2_CERCA_FIM = [
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Até que ficou firme! Agora sim, merece um milk-shake lá no Seu Antônio.',
  },
];

export const CENA2_JORNALEIRO = [
  {
    speaker: 'Jornaleiro',
    portrait: 'cup_seu_antonio',
    text: 'Extra! Extra! Teatro Veludo anuncia noite de gala do Sr. Giuseppe! Comércio do centro anda quieto demais...',
  },
];

export const CENA2_POLICIAIS = [
  {
    speaker: 'Policial',
    portrait: 'cup_policial',
    text: 'Não vimos nada, cidadão. Só lendo o jornal do dia. Circulando...',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: '(baixo) O jornal tá de cabeça pra baixo, parceiro...',
  },
];

export const CENA2_LANCHONETE_SABORES = {
  morango: {
    label: 'MORANGO',
    reply: 'Morango? Sabia que por trás dessa jaqueta de durão tinha um coração açucarado!',
  },
  chocolate: {
    label: 'CHOCOLATE',
    reply: 'Chocolate clássico! Só não vale roubar o canudo antes de eu terminar.',
  },
  baunilha: {
    label: 'BAUNILHA',
    reply: 'Baunilha retrô dos anos 60... tá querendo parecer galã de cinema mesmo, né?',
  },
};

export const CENA2_LANCHONETE_MAFIA = [
  {
    speaker: 'Seu Antônio',
    portrait: 'cup_seu_antonio',
    text: 'Por conta da casa pros pombinhos da estrada norte! Fazia tempo que ninguém trazia um sorriso tão bom pra essa rua, Ashe.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Não elogia demais não, Seu Antônio, senão ele se acha.',
  },
  {
    speaker: 'Narrador',
    portrait: 'cup_mafioso',
    text: 'O sino da porta toca. Dois homens de terno risca-de-giz param na entrada, apontam para o relógio de pulso e encaram Seu Antônio em silêncio antes de voltar ao sedã preto.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Quem eram esses caras, Seu Antônio?',
  },
  {
    speaker: 'Seu Antônio',
    portrait: 'cup_seu_antonio',
    text: 'Ninguém importante, meu rapaz... só negócios da cidade. Melhor vocês voltarem pra fazenda antes de escurecer. A estrada norte é o último lugar que ainda tem sossego por aqui.',
  },
];

// =============================================================================
// CENA 3 — O VIGILANTE ANÔNIMO
// =============================================================================
export const CENA3_TELHADOS_INTRO = [
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: 'Lembra: sem Manopla, sem holofote. Se a polícia me ver agora, o plano do anonimato vai pro ralo.',
  },
];

export const CENA3_BECO_INTRO = [
  {
    speaker: 'Donato',
    portrait: 'cup_donato',
    text: 'O Sr. Giuseppe reparou que o envelope dessa semana veio magro demais, Antônio. E o chefe não tolera falta de memória.',
  },
  {
    speaker: 'Seu Antônio',
    portrait: 'cup_seu_antonio',
    text: 'Eu juro, Donato! Ninguém mais sai de casa depois das oito com medo dos seus homens! Não sobrou nem pro leite de amanhã...',
  },
  {
    speaker: 'Donato',
    portrait: 'cup_donato',
    text: 'Medo é sinal de ordem, velho. E já que o centro tá fraco, semana que vem a família vai assumir as entregas das fazendas da estrada norte. Lugar quieto... perfeito pros nossos depósitos.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: '(voz propositalmente grossa) Tira a mão do senhor. E tira o olho das fazendas da estrada norte.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: '(sussurrando pra câmera) Tô suando debaixo desse cachecol, mas admite: esse visual anos 60 ficou bom demais.',
  },
  {
    speaker: 'Donato',
    portrait: 'cup_donato',
    text: 'Tá resmungando sozinho, maluco? Ah... então você é o tal "Vigilante Sem Rosto". Arranquem esse pano da cara dele e quebrem as duas pernas!',
  },
];

export const CENA3_BECO_POS = [
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: 'Propina pro Delegado Matos... cobranças assinadas pelo tal de Vittorio Bellini... e quatro fazendas marcadas com X vermelho. A minha tá no topo da lista.',
  },
  {
    speaker: 'Donato',
    portrait: 'cup_donato',
    text: 'Você acha que bater em quatro homens muda alguma coisa? O Giuseppe é o rosto, mas o Consigliere Vittorio já comprou o prefeito, os juízes e a polícia inteira! Você comprou uma guerra sem ter coragem nem de mostrar a cara!',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: 'Avisa o Giuseppe que a festa dele nessa rua acabou. (pra câmera) Corre, porque se esse flash pegar meu rosto agora, a gente pula metade do roteiro!',
  },
];

// =============================================================================
// CENA 4 — SEGREDOS À LUZ DO ABAJUR
// =============================================================================
export const CENA4_ABAJUR_DIALOGO = [
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Não adianta andar na ponta dos pés, Ace. Eu conheço o som de cada tábua dessa casa. Senta.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Eu ouvi no rádio antes de deitar. Estão falando de um vigilante mascarado enfrentando os homens do Giuseppe no centro. E agora você entra de madrugada sangrando.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Eles tinham o endereço da nossa fazenda num caderno, Ashe. Compraram a polícia, tão sufocando o Seu Antônio e semana que vem batem nessa porta armados.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Eu entendo por que você faz isso. O que me apavora não é o Giuseppe, Ace... é o jeito como você entra numa briga como se não tivesse medo de morrer.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Tem tanta coisa do seu passado que você guarda atrás dessas suas piadas e desse jeito maluco de conversar com o vento. Eu não preciso saber cada segredo seu pra te amar... mas eu preciso saber que você vai voltar inteiro pra essa cozinha.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: 'Eu passei tempo demais no meio do caos, Ashe. Quando eu abri essa porta e vi você fazendo o jantar, foi a primeira vez que eu senti que eu tinha um lar de verdade. Eu tô indo porque eu não vou deixar ninguém tirar você de mim.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_farm',
    text: 'Então me promete que não vai tentar engolir essa cidade sozinho. O Giuseppe é sujo, Ace. Ele nunca ataca de frente.',
  },
];

// =============================================================================
// CENA 5 — A PROMESSA QUEBRADA
// =============================================================================
export const CENA5_COBERTOR = [
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: '(em silêncio, ajeita o cobertor sobre Ashe que dorme tranquila...)',
  },
];

export const CENA5_INGRESSO = [
  {
    speaker: 'Bilhete na Adaga',
    portrait: 'cup_giuseppe',
    text: '"Um pequeno aviso para iluminar a estrada. Teatro Veludo. Hoje à noite. Venha sozinho — ou a próxima fogueira será mais perto de casa. — Giuseppe."',
  },
];

export const CENA5_PARTIDA = [
  {
    speaker: 'Narrador',
    portrait: 'cup_ace_vigilante',
    text: 'Sem dizer uma palavra — e sem olhar para a câmera —, Ace veste o sobretudo, apoia o ingresso sobre a mesa da varanda e desaparece na escuridão.',
  },
  {
    speaker: 'Narrador',
    portrait: 'cup_ashe_farm',
    text: 'Segundos depois, dentro do quarto, a cortina balança com o vento da porta aberta. Os olhos de Ashe se abrem no escuro. Ela tateia o lado vazio da cama.',
  },
];

// =============================================================================
// CENA 6 — O ESPETÁCULO NO TEATRO VELUDO
// =============================================================================
export const CENA6_GIUSEPPE_INTRO = [
  {
    speaker: 'Giuseppe',
    portrait: 'cup_giuseppe',
    text: 'Pontual! Eu sabia que um homem escondido atrás de um cachecol sempre tem alguém precioso demais pra perder.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: 'Você tocou fogo em terra de gente inocente só pra me chamar aqui. Esse teu teatrinho acaba hoje, Giuseppe.',
  },
  {
    speaker: 'Giuseppe',
    portrait: 'cup_giuseppe',
    text: 'Você não entende nada de 1960, garoto! Antes de mim, essa cidade era um monte de peças soltas sem dono. Eu dei ordem, dinheiro e medo na medida certa!',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: 'Eu vi o caderno do Donato. Quem segura a política e a polícia não é nem você — é o tal de Vittorio.',
  },
  {
    speaker: 'Giuseppe',
    portrait: 'cup_giuseppe',
    text: 'Vittorio cuida dos papéis nos bastidores. Eu sou o espetáculo! A cortina subiu! E no ato final, eu vou arrancar essa máscara e mostrar pra cidade que heróis não existem!',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: '(olhando de relance pra câmera) Fogo no palco, porta trancada, música alta... lá vem barra de vida gigante.',
  },
];

export const CENA6_ASHE_ENTRADA = [
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_action',
    text: 'Da próxima vez que deixar um ingresso na minha porteira, Giuseppe, vê se reserva lugar pra dois!',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: 'Você achou o bilhete na varanda...',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_action',
    text: 'Você prometeu não engolir a cidade sozinho, mentiroso. Agora levanta — a gente discute essa promessa quebrada depois.',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: 'Beleza... bem-vinda à Fase Dois.',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_action',
    text: 'Fase dois do quê?!',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_vigilante',
    text: 'Só fica perto de mim!',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_action',
    text: 'Sempre.',
  },
  {
    speaker: 'Giuseppe',
    portrait: 'cup_giuseppe',
    text: 'TROUXE A NAMORADINHA PRO MEU PALCO?! ACABEM COM OS DOIS! BOTEM ESSE TEATRO ABAIXO!',
  },
];

// =============================================================================
// CENA 7 — A QUEDA DA MÁSCARA
// =============================================================================
export const CENA7_AVENIDA_PRE = [
  {
    speaker: 'Giuseppe',
    portrait: 'cup_giuseppe',
    text: 'Ninguém derruba Giuseppe! Se o meu império acaba hoje, metade dessa avenida vai pro inferno junto!',
  },
  {
    speaker: 'Ashe',
    portrait: 'cup_ashe_action',
    text: 'Ace, cuidado! Tem gente demais na rua!',
  },
];

export const CENA7_QUEDA_MASCARA = [
  {
    speaker: 'Fotógrafo',
    portrait: 'cup_fotografo',
    text: 'PEGUEI!! EU PEGUEI O ROSTO DO HERÓI EM CHEIO!',
  },
  {
    speaker: 'Seu Antônio',
    portrait: 'cup_seu_antonio',
    text: 'É ELE! O RAPAZ QUE SALVOU A MINHA LANCHONETE! ELE DERRUBOU O GIUSEPPE!',
  },
  {
    speaker: 'Repórter',
    portrait: 'cup_fotografo',
    text: 'Moço! Você livrou a cidade inteira da máfia em uma única noite! Quem é você?! Qual é o seu nome?!',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: '(sussurrando rápido pra câmera) Ei! Pausa! Carrega o último checkpoint, volta cinco segundos — não tem save antes dessa explosão?!',
  },
  {
    speaker: 'Repórter',
    portrait: 'cup_fotografo',
    text: '"Checkpoint"? Que idioma é esse, rapaz?!',
  },
  {
    speaker: 'Multidão',
    portrait: 'cup_seu_antonio',
    text: 'QUAL É O SEU NOME?! OLHA PRA CÁ! HERÓI!',
  },
  {
    speaker: 'Ace',
    portrait: 'cup_ace_casual',
    text: '...Podem me chamar de Ace.',
  },
];

// =============================================================================
// CENA 8 — O ALERTA LARANJA (GANCHO PARA O EPISÓDIO 2)
// =============================================================================
export const CENA8_ESTACAO_CONTROLE = [
  {
    speaker: 'Lipe, o Mago',
    portrait: 'cup_lipe',
    text: 'Vigia, eu preciso registrar isso oficialmente. O Acerola caiu de portal direto naquela fazenda que você construiu em 1960 — o que por si só já é crime multiversal.',
  },
  {
    speaker: 'Lipe, o Mago',
    portrait: 'cup_lipe',
    text: 'Você deixou passar achando que ele ia ficar escondido nas sombras... pois olha o que ele acabou de fazer: virou a maior celebridade da década!',
  },
  {
    speaker: 'O Vigia',
    portrait: 'cup_vigia',
    text: 'Enquanto ele lutar apenas como um homem de 1960, o tempo ainda pode suportar o peso.',
  },
  {
    speaker: 'Lipe, o Mago',
    portrait: 'cup_lipe',
    text: 'A barreira temporal já tá fina igual papel, Vigia. Se o Acerola cometer um único excesso de poder lá dentro agora... a linha inteira vai começar a sangrar energia.',
  },
];
