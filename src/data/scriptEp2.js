/**
 * Roteiro completo e expandido do EPISÓDIO 2 — ACRELÂNDIA: A CIDADE PARADA NO TEMPO.
 * Segue fielmente o roteiro oficial (Prólogo + Capítulos 1, 2 e 3 + Pós-Créditos)
 * e adiciona cenas extras na Entrada do Colégio Sesc, Igreja Velha, Bairro Norte
 * e Avenida Comercial Sul.
 */

export const EP2_PROLOGO_CENA1 = [
  { speaker: 'Narrador', text: 'PRÓLOGO — A PROMESSA DE VITOR. O pátio do Sesc em ruínas após a Primeira Incursão. O céu ainda exibe cicatrizes roxas.' },
  { speaker: 'Marcelo Vitor', text: 'Eu consigo controlar. ...Eu sei que consigo.' },
  { speaker: 'Marcelo Alves', text: 'Vitor... da última vez que você disse isso, a gente quase foi engolido por um exército inteiro. O pátio ainda tá fumegando por causa daquele livro.' },
  { speaker: 'Marcelo Vitor', text: 'Eu sei, porra! Você acha que eu não vi?! Mas eu aprendi como a frequência dele funciona. O grimório não me controla mais. Eu tô no comando agora.' },
  { speaker: 'Marcos', text: 'E como é que a gente vai ter certeza de que você não vai surtar no meio da travessia e deixar todo mundo preso no vazio?' },
  { speaker: 'Narrador', text: 'Vitor abre o grimório. Uma onda sombria gira ao redor do grupo — mas antes de tocar o chão, ele fecha a mão esquerda e a energia recua obedientemente para o livro.' },
  { speaker: 'Marcelo Vitor', text: 'Porque se eu quisesse abrir a fenda pra Santina agora, vocês já estariam caindo nela. Eu escolhi esperar.' },
  { speaker: 'Marcelo Lima', text: 'Cara... a gente confia em você. Você é nosso irmão. Mas se essa merda sair do controle de novo, a gente não vai poder hesitar.' },
  { speaker: 'Marcelo Vitor', text: 'Se sair do controle, eu mesmo peço pra vocês me pararem. Eu prometo.' },
  { speaker: 'Marcelo Alves', text: 'Eu acredito em você. Mas vou ficar colado nas suas costas o tempo todo.' },
  { speaker: 'Marcos', text: 'Certo. Vamos até a Entrada Principal do Colégio Sesc. O Andrey tá esperando lá fora, perto da portaria norte.' },
];

export const EP2_PROLOGO_ENTRADA_SESC = [
  { speaker: 'Narrador', text: 'ENTRADA PRINCIPAL — COLÉGIO SESC. As catracas estão desligadas, a placa "COLÉGIO SESC" pisca com estática e o portão escolar dá para a rua vazia.' },
  { speaker: 'Felipe', text: 'Olha a portaria do colégio... ontem a gente tava reclamando de chegar atrasado na catraca e hoje parece cenário de filme pós-apocalíptico.' },
  { speaker: 'Marcelo Lima', text: 'A gente vai voltar pra cá inteiro, Felipe. Prometo. Vamos falar com o Andrey ali perto do portão norte.' },
];

export const EP2_PROLOGO_CENA2 = [
  { speaker: 'Marcelo Vitor', text: 'Acrelândia. É pra lá que a gente vai. É um universo vizinho na malha dimensional — o ponto de ancoragem mais próximo de Santina.' },
  { speaker: 'Marcelo Vitor', text: 'Se o Medeiros tá montando uma ponte pra invadir a Terra de vez, as máquinas dele tão passando por lá.' },
  { speaker: 'Andrey', text: 'Pelo que eu captei nas leituras residuais... Acrelândia tá um caos completo. A onda de choque da fenda do Sesc atingiu eles primeiro.' },
  { speaker: 'Andrey', text: 'A cidade inteira parece ter entrado em colapso temporal, mas ainda tem sinais vitais lá dentro.' },
  { speaker: 'Felipe', text: 'Sinais vitais? Você quer dizer... pessoas comuns presas no meio dessa bagunça?' },
  { speaker: 'Andrey', text: 'Sim. E suprimentos dimensionais: Poções estabilizadas, fragmentos do livro do Arquiteto e os Cristais do Escudo. Sem isso, não duramos cinco minutos contra Medeiros.' },
  { speaker: 'Marcos', text: 'Então não tem o que discutir. Salvar os civis, pegar os recursos e descobrir o plano do Arquiteto. Quanto antes, melhor.' },
  { speaker: 'Narrador', text: 'Vitor ergue o grimório e murmura palavras antigas. O ar rasga-se verticalmente em uma fenda azul-escura estável diante do portão do Colégio Sesc.' },
  { speaker: 'Marcelo Vitor', text: 'Consegui... estável. Ela vai aguentar por algumas horas antes de precisar ser reaberta.' },
  { speaker: 'Marcelo Lima', text: 'Boa, Vitor. Mandou bem. Marcos, assume a liderança tática!' },
];

// ===== CAPÍTULO 1 — BEM-VINDOS AO CAOS =====
export const EP2_CAP1_PRACA_INTRO = [
  { speaker: 'Narrador', text: 'CAPÍTULO 1 — BEM-VINDOS AO CAOS. Acrelândia — Praça Central. O coreto está partido, carros flutuam e moradores estão congelados em película azul.' },
  { speaker: 'Marcos', text: 'Caralho... isso aqui não é mais uma cidade. É um cemitério a céu aberto.' },
  { speaker: 'Marcelo Lima', text: 'Gente... eles não tão mortos. Olha a pupila dele! Eles tão mexendo os olhos! Estão conscientes, presos dentro do próprio corpo!' },
  { speaker: 'Felipe', text: 'Imagina ficar preso sem conseguir se mexer nem gritar vendo o mundo acabar na sua frente... que tortura do inferno.' },
  { speaker: 'Marcelo Alves', text: 'Que Deus tenha piedade deles... a gente precisa tirar essas pessoas daqui.' },
  { speaker: 'Marcelo Vitor', text: 'Piedade não quebra campo de estase, Alves. Precisamos de energia e recursos pra quebrar esse selo. E rápido — a gente não tá sozinho.' },
  { speaker: 'Bot de Medeiros', text: 'INTRUSOS NÃO CATALOGADOS DETECTADOS NO SETOR 01. PROTOCOLO DE EXTERMÍNIO ATIVADO.' },
  { speaker: 'Marcos', text: 'Finalmente algo que eu sei resolver na porrada! Formação de combate, galera!' },
  { speaker: 'Tutorial', text: '[Z] Corte Veloz • [X] Impacto Sísmico (quebra blindagem) • [C] Esquiva • [1-6/Q] Trocar Herói • [E] Pulso Libertador nos Civis Congelados!' },
];

export const EP2_CAP1_DONA_MARTA = [
  { speaker: 'Dona Marta', text: 'Eu... eu achei que ia ficar presa pra sempre! O céu ficou roxo e aquelas máquinas desceram do nada!' },
  { speaker: 'Marcos', text: 'Calma, dona. Tá tudo bem agora. Vão pro subsolo da Igreja Velha ali no canto sudeste da praça e tranquem as portas. A gente vai limpar a cidade!' },
  { speaker: 'Andrey', text: 'Marcos! Acrelândia tem vários setores abertos: o Poço dos Desejos, Mercado Municipal (Oeste), Bairro Norte (Casa de Lima), Hospital & Estação (Leste), Avenida Sul e a Prefeitura (Norte).' },
];

export const EP2_IGREJA_ABRIGO = [
  { speaker: 'Dona Marta', text: 'Obrigada por salvarem nossa gente, meninos! Aqui no subsolo da Igreja Velha estamos seguros. Descansem sempre que precisarem!' },
  { speaker: 'Narrador', text: 'O grupo recupera toda a energia e HP no Abrigo da Igreja Velha!' },
];

export const EP2_POCO_INTRO = [
  { speaker: 'Marcelo Alves', text: 'Tem uma energia pura lá embaixo... completamente diferente da magia do grimório.' },
  { speaker: 'Marcelo Lima', text: 'Vou desenhar uma corda reforçada! Vamos descer nessa caverna subterrânea e ver o que tem lá.' },
];

export const EP2_POCO_INSCRICAO = [
  { speaker: 'Narrador', text: 'Inscrição antiga na pedra: "Acrelândia é a fechadura. O escudo é a chave. O sacrifício é o preço."' },
  { speaker: 'Marcelo Vitor', text: 'Sempre tem um preço.' },
  { speaker: 'Sistema', text: 'MISSÃO SECUNDÁRIA 1 CONCLUÍDA! Você obteve o 1º CRISTAL DO ESCUDO + 1 Poção de Cura!' },
];

export const EP2_MERCADO_INTRO = [
  { speaker: 'Felipe', text: 'Esses desgraçados tão destruindo até o mercado! Onde é que a galera vai comer?!' },
  { speaker: 'Marcos', text: 'Cuidado com os Bots Atiradores nos corredores! Vamos limpar o setor e libertar os civis presos atrás do açougue.' },
];

export const EP2_MERCADO_FIM = [
  { speaker: 'Marcelo Lima', text: 'Achei! Três poções intactas atrás do balcão e uma Placa de Blindagem Leve pro Felipe!' },
  { speaker: 'Sistema', text: 'MISSÃO SECUNDÁRIA 2 CONCLUÍDA! +3 Poções de Cura e +10 Defesa para Felipe!' },
];

export const EP2_CASA_LIMA_PORTAO = [
  { speaker: 'Marcelo Lima', text: 'Espera aí... essa é a minha casa. Igualzinha ao portão, até a rachadura no muro... "Família Lima".' },
  { speaker: 'Marcelo Vitor', text: 'Universos paralelos têm ecos arquitetônicos, Lima. Mas aqui... alguém morava nessa casa antes do congelamento.' },
];

export const EP2_CASA_LIMA_DIARIO = [
  { speaker: 'Diário da Variante', text: 'Dia 1: O céu rasgou hoje. Todo mundo na rua parou de se mexer, como estátuas de cera. Só eu continuei andando.' },
  { speaker: 'Diário da Variante', text: 'Dia 3: Um homem encapuzado sem rosto apareceu na sala. Chamou a si mesmo de O Arquiteto. Disse que eu era "o rascunho descartado" — aqui o papel não tem magia.' },
  { speaker: 'Diário da Variante', text: 'Dia 4: Ele tocou na minha testa. Sinto meu corpo virando pedra. Se alguém de outro mundo achar isso... não confiem nas sombras. Ele já tá dentro do grupo de vocês.' },
  { speaker: 'Marcelo Lima', text: 'Ele... ele matou a minha versão desse mundo. Só por diversão.' },
  { speaker: 'Marcelo Vitor', text: 'Olha o que o Arquiteto deixou cair no fundo falso da gaveta...' },
  { speaker: 'Sistema', text: 'MISSÃO SECUNDÁRIA 3 CONCLUÍDA! 1º DOCUMENTO DO ARQUITETO ("Protocolo de Colheita — Fase 1: Estase Temporal")!' },
];

export const EP2_ESTACAO_INTRO = [
  { speaker: 'Andrey', text: 'A barricada vermelha do Hospital Regional é alimentada pelo gerador aqui na Estação Ferroviária! Mas tem um colosso mecânico guardando os trilhos!' },
  { speaker: 'Arconte de Ferro', text: 'UNIDADE PESADA ATIVADA. ESMAGANDO RESISTÊNCIA LOCAL.' },
  { speaker: 'Vitor', text: 'Um robô gigante com braços de escavadeira? Agora sim ficou interessante!' },
];

export const EP2_ESTACAO_ARCONTE_FIM = [
  { speaker: 'Marcos', text: 'Arconte de Ferro destruído! O gerador desligou — a barricada do Hospital Regional caiu!' },
  { speaker: 'Sistema', text: 'RECOMPENSA: Módulo de Sobrecarga (+Dano Crítico para Marcos)! Volte ao Hospital para libertar os médicos e pegar 3 Poções!' },
];

export const EP2_AVENIDA_SUL_PROFESSORA = [
  { speaker: 'Professora Clara', text: 'Vocês são estudantes de outro mundo? Achei este cristal brilhante e uma folha dourada perto da Torre antes do céu rasgar!' },
  { speaker: 'Andrey', text: 'É o 3º Cristal do Escudo e o 4º Documento do Arquiteto! Com os 3 Cristais poderemos ativar o Escudo de Acrelândia no Coreto!' },
  { speaker: 'Sistema', text: 'MISSÃO EXTRA CONCLUÍDA! +3º CRISTAL DO ESCUDO + 4º DOCUMENTO DO ARQUITETO!' },
];

// ===== CAPÍTULO 2 — A PREFEITURA E O PRISIONEIRO =====
export const EP2_CAP2_SAGUAO = [
  { speaker: 'Narrador', text: 'CAPÍTULO 2 — A PREFEITURA E O PRISIONEIRO. Saguão da Prefeitura Municipal de Acrelândia.' },
  { speaker: 'Marcos', text: 'Se o Arquiteto transformou Acrelândia numa base de operações, o centro de comando só pode estar aqui.' },
  { speaker: 'Marcelo Lima', text: 'Olhem pro quadro do prefeito... os olhos dele também tão mexendo. Ele tá vendo tudo.' },
  { speaker: 'Marcelo Vitor', text: 'Esqueçam o andar de cima por enquanto. Tem uma assinatura de energia anômala vindo do subsolo. Não é robô de Medeiros... é uma pessoa viva.' },
  { speaker: 'Marcelo Alves', text: 'Alguém que não foi congelado? Vamos descer!' },
  { speaker: 'Bot Blindado', text: 'ÁREA GOVERNAMENTAL RESTRITA. ELIMINAÇÃO AUTORIZADA.' },
  { speaker: 'Vitor', text: 'Deixa esses grandões comigo e com o Marcos!' },
];

export const EP2_CAP2_PORAO_BOLETO = [
  { speaker: 'Boleto', text: 'Ei! Aí! Se vocês forem mais daqueles robôs de lata, já aviso que eu não vou responder porra nenhuma!' },
  { speaker: 'Marcos', text: 'Calma aí, cara! A gente não é do exército de Medeiros. Quem é você?' },
  { speaker: 'Boleto', text: 'Meu nome é Boleto. Eu vim de um universo dois saltos pra cá. Fui pego numa emboscada dos Bots quando tentei sabotar os transmissores deles. Me trancaram nessa jaula faz dois dias!' },
  { speaker: 'Marcelo Vitor', text: 'Boleto... e como a gente sabe que você não é uma isca do Arquiteto?' },
  { speaker: 'Boleto', text: 'Se eu fosse isca do Arquiteto, irmão, eu tava lá em cima tomando café com o General Vex, não mofando nesse porão! Além disso, sei os códigos da torre de transmissão.' },
  { speaker: 'Andrey', text: 'O rastreador confirma: ele não tem energia de fenda corrompida. Ele é um despertado legítimo.' },
  { speaker: 'Marcos', text: 'Andrey, hackeia o painel! Vitor, absorve a sobrecarga com o grimório! Vamos tirar ele daí!' },
];

export const EP2_CAP2_BOLETO_LIVRE = [
  { speaker: 'Boleto', text: 'Puta que pariu, que alívio! Valeu mesmo, galera. Onde é que tá a saída pra gente quebrar a cara daquele general de lata?' },
  { speaker: 'Marcos', text: 'Bem-vindo ao time, Boleto. Fica perto de mim.' },
  { speaker: 'Sistema', text: 'BOLETO JUNTOU-SE AO GRUPO! Pressione [7] ou [Q] para jogar com Boleto (Chicote Elástico [Z] + Escudo de Borracha que reflete plasma [C])!' },
];

export const EP2_CAP2_GALERIA_SIMBOLO = [
  { speaker: 'Narrador', text: 'Atrás de um retrato antigo na Galeria Oeste, há um símbolo geométrico gravado a fogo. Ao tocá-lo, Marcelo Alves tem uma visão do Arquiteto apagando dezenas de universos.' },
  { speaker: 'Marcelo Alves', text: 'Meu Deus... ele já apagou dezenas de mundos no mapa dele. Acrelândia e o Sesc são os próximos...' },
  { speaker: 'Sistema', text: 'MISSÃO SECUNDÁRIA 6 CONCLUÍDA! +2º CRISTAL DO ESCUDO + Amuleto da Visão Clara!' },
];

export const EP2_CAP2_SALA_PREFEITO_INTRO = [
  { speaker: 'Boleto', text: 'Cuidado! O Arquiteto usou o prefeito como bateria viva pra proteger o cofre!' },
  { speaker: 'Marcelo Alves', text: 'Não matem ele! Vamos quebrar os fios de energia roxa e purificar o prefeito!' },
];

export const EP2_CAP2_PREFEITO_LIVRE = [
  { speaker: 'Narrador', text: 'A armadura de cristal sombrio se desfaz em luz dourada! O prefeito cai desacordado, mas vivo e livre do controle.' },
  { speaker: 'Marcos', text: 'Conseguimos! Agora vamos investigar o Cofre do Prefeito ali atrás da mesa.' },
];

export const EP2_CAP2_COFRE_PREFEITO = [
  { speaker: 'Andrey', text: 'A data de fundação de Acrelândia nos quadros é 13-07-1991... Código do cofre: 13-7-1! Abriu!' },
  { speaker: 'Narrador', text: 'Dentro do cofre: 2º e 3º Documentos do Arquiteto — "Projeto Acrelândia: Usar a cidade como bateria dimensional para estabilizar a ponte entre o Sesc e Santina."' },
  { speaker: 'Marcos', text: 'Ele tá usando Acrelândia como um cabo de força pra invadir o nosso mundo! Vamos voltar pra Praça Central agora — a batalha final vai começar!' },
];

// ===== CAPÍTULO 3 — A BATALHA PELA CIDADE E O COLAPSO =====
export const EP2_CAP3_VEX_INTRO = [
  { speaker: 'Narrador', text: 'CAPÍTULO 3 — A BATALHA PELA CIDADE E O COLAPSO. O céu de Acrelândia ficou vermelho-sangue. Três fendas rasgam o céu sobre a Praça Central.' },
  { speaker: 'General Vex', text: 'O Arquiteto disse que sete ratos tinham atravessado o buraco do Sesc. Eu só não esperava que fossem um bando de adolescentes brincando de herói.' },
  { speaker: 'Boleto', text: 'Olha só quem apareceu! Ainda tá com a cara inchada da última vez que eu fugi da tua prisão, Vex?' },
  { speaker: 'General Vex', text: 'Você devia ter ficado naquela jaula, aberração. Hoje eu vou arrancar os braços de vocês e mandar de presente pro Supremo Tirano Medeiros!' },
  { speaker: 'Marcos', text: 'Galera, atenção! Vamos ativar o escudo da cidade no Coreto com os Cristais, salvar os últimos civis congelados e derrubar esse desgraçado!' },
];

export const EP2_CAP3_ESCUDO_ATIVO = [
  { speaker: 'Felipe', text: 'Tô colocando o terceiro cristal no pedestal do Coreto agora! Segura as pontas aí, Marcos!' },
  { speaker: 'Marcelo Alves', text: 'Em nome de tudo que é sagrado... ATIVAR!' },
  { speaker: 'Narrador', text: 'Uma cúpula azul translúcida sobe do Coreto e cobre toda Acrelândia, vaporizando os reforços no céu!' },
  { speaker: 'Marcelo Vitor', text: 'Eles tão tentando mandar nossa localização pro Medeiros pelos 4 transmissores na praça! Fecha essa porra agora!' },
  { speaker: 'Boleto', text: 'Marcos, segura nos meus braços! Sinergia Elasticidade Estratégica — vamos estourar os 4 transmissores em 60 segundos!' },
];

export const EP2_CAP3_VEX_DUELO_INTRO = [
  { speaker: 'General Vex', text: 'EU NÃO PRECISO DE EXÉRCITO PRA MASSACRAR VOCÊS!' },
  { speaker: 'Marcos', text: 'Use o Escudo de Borracha do Boleto [7]+[C] ou o Escudo do Lima [2]+[C] pra aparar as investidas dele! Vamos acabar com o Vex!' },
];

export const EP2_CAP3_VEX_DERROTA = [
  { speaker: 'General Vex', text: 'Vocês... vocês acham que ganharam alguma coisa salvando esse buraco?! Olhem pra trás... olhem pra fenda de onde vocês vieram!' },
  { speaker: 'Marcos', text: 'Acabou, Vex. O escudo tá ativo. Vocês perderam Acrelândia.' },
  { speaker: 'General Vex', text: 'Acrelândia era só uma distração, seus idiotas... o alvo real nunca foi aqui!' },
];

export const EP2_FINAL_DESTRUICAO_SESC = [
  { speaker: 'Narrador', text: 'O chão de Acrelândia treme violentamente. No canto norte da praça, a fenda azul que levava de volta ao Colégio Sesc começa a piscar em vermelho-sangue.' },
  { speaker: 'Andrey', text: 'Gente... galera, olha pra fenda! A assinatura gravitacional do nosso universo... ela tá colapsando!' },
  { speaker: 'Narrador', text: 'Através da fenda, eles veem o pátio do Sesc — e a cidade inteira — sendo engolidos por uma onda colossal de energia escura que desintegra tudo em poeira cósmica.' },
  { speaker: 'Marcelo Lima', text: 'Não... não, não, não! A nossa casa! O Sesc! Todo mundo que tava lá!' },
  { speaker: 'Felipe', text: 'ME SOLTA, MARCOS! A MINHA FAMÍLIA TÁ LÁ!' },
  { speaker: 'Marcos', text: 'Se você entrar aí agora, você vira pó junto com o prédio, Felipe! Olha pra isso! Não sobrou nada!' },
  { speaker: 'Marcelo Vitor', text: 'O Arquiteto... ele não queria invadir o Sesc... ele esperou a gente sair pra detonar a âncora dimensional por dentro! Ele apagou o nosso universo inteiro!' },
  { speaker: 'Narrador', text: 'Com um estrondo ensurdecedor, a fenda do Sesc implode em um ponto branco e desaparece para sempre. Não existe mais Terra. Não existe mais Sesc.' },
  { speaker: 'Boleto', text: 'Eu sei como é perder o próprio mundo, caras. Mas vocês ainda tão vivos. E o desgraçado que fez isso ainda tá respirando em Santina.' },
  { speaker: 'Marcelo Lima', text: 'A gente não tem mais pra onde voltar.' },
  { speaker: 'Marcelo Vitor', text: 'Então a gente só tem uma direção pra ir. Santina. Vamos derrubar o Medeiros, arrancar a cabeça do Arquiteto e descobrir se existe um jeito de restaurar o que ele apagou.' },
  { speaker: 'Marcelo Alves', text: 'Juntos. Até o fim.' },
  { speaker: 'Narrador', text: 'Vitor ergue o grimório e rasga uma nova fenda — apontada diretamente para as torres negras de Santina. FIM DO EPISÓDIO 2.' },
];

export const EP2_POS_CREDITOS_SANTINA = [
  { speaker: 'Narrador', text: 'CENA PÓS-CRÉDITOS — O TRONO DE SANTINA. Topo da Torre Central, sob um céu vermelho em tempestade.' },
  { speaker: 'O Arquiteto', text: 'O universo Sesc foi reduzido a zero. Como prometido, a energia da colheita já está sendo transferida para o seu núcleo, Medeiros.' },
  { speaker: 'Supremo Tirano Medeiros', text: 'Ótimo. E quanto aos sete sobreviventes que fugiram para Acrelândia? O General Vex falhou.' },
  { speaker: 'O Arquiteto', text: 'Eles acabaram de abrir uma fenda em direção a este mundo. Estão vindo diretamente para a sua porta.' },
  { speaker: 'Supremo Tirano Medeiros', text: 'Deixe que venham. Eu sempre quis ver qual versão de mim sobrevive quando não tem mais nada a perder. Preparem a Guarda Suprema.' },
  { speaker: 'Narrador', text: 'NO EPISÓDIO 3: A QUEDA DE SANTINA.' },
];
