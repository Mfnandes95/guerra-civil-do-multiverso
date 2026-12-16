/**
 * Roteiro Oficial Completo — EPISÓDIO 2: ACRELÂNDIA EM CAOS (Versão 2.4 Revisada — 17 Cenas)
 *
 * Regras de direção aplicadas:
 * - O Vigia fala apenas com o jogador (camada HUD/narrador externo). Nenhum personagem o vê ou ouve.
 * - Acerola quebra a 4ª parede falando direto com o jogador/tela, mas não ouve O Vigia.
 * - Mv inicia com 2 cargas restantes do Canhão de Sucata, adquire o Grimório e o Pacto Demoníaco na Cena 07
 *   (mv_corruption_seed: 0 -> 1 -> 2) e dispara na Fase 2 de Medeiros (STATE_MV_AMMO: 2 -> 1).
 * - Lipe, o Mago (35 anos, não jogável): ponta rápida na Cena 05 (sem quebrar 4ª parede) e Pós-Créditos 2 (Cena 16).
 * - Diálogos curtos (≤ 135 caracteres), sem rubricas (*) e sem comandos/variáveis internas na tela.
 */

// =============================================================================
// ABERTURA — CENA 01: ACRELÂNDIA — PRAÇA DO CAOS
// =============================================================================
export const EP2_CENA01_PRACA_CAOS = [
  {
    speaker: 'O Vigia',
    text: 'A segunda onda da fenda tragou o chão sob seus pés e os jogou no coração de Acrelândia — agora presa numa dobra em ruínas.',
  },
  {
    speaker: 'O Vigia',
    text: 'Medeiros chegou antes da poeira baixar... e impôs a própria ordem sobre o caos.',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Isso não é mais a cidade que a gente conhecia. É um barril de pólvora aceso.',
  },
  {
    speaker: 'Mv',
    text: 'Eu gosto. Pelo menos aqui ninguém finge que tá tudo normal.',
  },
  {
    speaker: 'Marya',
    text: 'Claro que você gosta. Sem regra, sem teto, sem ninguém cobrando nada.',
  },
  {
    speaker: 'Acerola',
    text: 'Jogador, se o mapa já começa pegando fogo e com robô patrulhando, a dificuldade subiu sem aviso.',
  },
];

// =============================================================================
// CAPÍTULO 1 — O LUTO E O CAOS (CENAS 02 A 05)
// =============================================================================
export const EP2_CENA02_BECO_LUTO = [
  {
    speaker: 'Jason Krueger',
    text: 'A gente não tem mais Sesc. Nem sala, nem quadra, nem volta.',
  },
  {
    speaker: 'Acerola',
    text: 'A gente tem uns aos outros. É o que sobrou de pé.',
  },
  {
    speaker: 'Marya',
    text: 'Não é o bastante. Mas é o que temos.',
  },
  {
    speaker: 'Seminarista Alves',
    text: 'Que Deus nos dê fôlego. Porque o chão debaixo da gente acabou de sumir.',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Eu queria desenhar um futuro melhor. Não um cemitério de concreto.',
  },
  {
    speaker: 'Mv',
    text: 'Isso não faz sentido! A gente lutou! Quebrou a coroa dele! E mesmo assim o lugar inteiro veio abaixo!',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Mv, calma...',
  },
  {
    speaker: 'Mv',
    text: 'Não encosta! Você não entende o que é não ter lugar pra voltar! Eu não tenho casa, Lima! Eu só tinha esse lugar — e agora nem pro gato tem canto seguro!',
  },
  {
    speaker: 'Marya',
    text: 'Você tem a gente aqui. Idiota.',
  },
  {
    speaker: 'Mv',
    text: 'Desculpa. Eu não sei o que fazer quando tudo sai do controle.',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Ninguém sabe. A gente vai improvisando. Juntos.',
  },
  {
    speaker: 'O Vigia',
    text: 'Cada um carrega a perda à sua maneira. Mas no Mv, a ferida abre mais fundo... e o que tenta preencher esse vazio nem sempre ajuda.',
  },
];

// CENA 03 — PRAÇA DO CAOS: TELÃO DE MEDEIROS & FURTIVIDADE URBANA
export const EP2_CENA03_TELAO_MEDEIROS = [
  {
    speaker: 'Medeiros (Holograma)',
    text: 'Acrelândia agora responde a uma única assinatura! A ordem foi redefinida — e quem resistir será reciclado na forja!',
  },
  {
    speaker: 'Acerola',
    text: 'Jogador, esse discurso de tirano de cinema B já deu, mas o efeito de interferência no telão ficou decente.',
  },
  {
    speaker: 'Mv',
    text: 'Medeiros. Ele não veio só atrás do Sesc. Ele já conhecia o jogo do Arquiteto antes mesmo daquela fenda.',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Você conhece ele?',
  },
  {
    speaker: 'Mv',
    text: 'Conheço o tipo. Gente obcecada em deixar marca a qualquer custo. A diferença é que ele virou capacho pra ter poder.',
  },
  {
    speaker: 'Marya',
    text: 'E você? Vai virar o quê?',
  },
  {
    speaker: 'Mv',
    text: 'Ainda tô decidindo.',
  },
];

// CENA 04 — CAPELA EM RUÍNAS: ALVES E O DEMÔNIO DA DÚVIDA
export const EP2_CENA04_CAPELA_INTRO = [
  {
    speaker: 'Demônio da Dúvida',
    text: 'Olha para o seu Deus agora, seminarista. O prédio caiu, o mundo rachou e ele não moveu um dedo.',
  },
  {
    speaker: 'Demônio da Dúvida',
    text: 'Fé é só desculpa de quem tem medo do escuro.',
  },
  {
    speaker: 'Seminarista Alves',
    text: 'Fé não é desculpa. É o que me impede de desistir quando tudo desaba.',
  },
  {
    speaker: 'Demônio da Dúvida',
    text: 'Então sustenta isso sem milagre nenhum.',
  },
];

export const EP2_CENA04_CAPELA_VITORIA = [
  {
    speaker: 'Seminarista Alves',
    text: 'Eu não preciso provar nada pra você. Só preciso continuar acreditando.',
  },
  {
    speaker: 'O Vigia',
    text: 'Alves não venceu com poder. Venceu recusando-se a largar o que o mantém inteiro.',
  },
];

// CENA 05 — PRAÇA: ENCONTRO COM LIPE, O MAGO (NÃO JOGÁVEL, SEM QUEBRAR 4ª PAREDE)
export const EP2_CENA05_LIPE_PRACA = [
  {
    speaker: 'Lipe, o Mago',
    text: 'Opa! Vocês ainda estão inteiros! Bom sinal — pelo menos o pessoal daqui ainda sabe correr na hora certa.',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Lipe! O que tá acontecendo aqui? O Sesc sumiu e esse cara tá mandando na cidade!',
  },
  {
    speaker: 'Lipe, o Mago',
    text: 'Medeiros não manda em nada. Ele é o capataz de linha de frente do Arquiteto. Esta Acrelândia virou uma forja.',
  },
  {
    speaker: 'Lipe, o Mago',
    text: 'Estão convertendo o caos e os moradores em exército e energia para o Arquiteto.',
  },
  {
    speaker: 'Andrey',
    text: 'Sob qual prerrogativa ele submete uma população inteira?',
  },
  {
    speaker: 'Lipe, o Mago',
    text: 'Sob a lei do mais forte num universo que já tá rachando. Medeiros coleta poder achando que leva uma fatia do bolo. Não vai.',
  },
  {
    speaker: 'Mv',
    text: 'Então ele é só um peão barulhento.',
  },
  {
    speaker: 'Lipe, o Mago',
    text: 'Exato. E peão se derruba tirando a base. Fiquem espertos e não morram de bobeira. Tenho outros incêndios pra apagar.',
  },
  {
    speaker: 'Acerola',
    text: 'Jogador, anota aí: Medeiros é só o gerente regional do problema. O chefe mesmo tá lá em cima.',
  },
];

// =============================================================================
// CAPÍTULO 2 — BOLETO E O MERCADO NEGRO (CENAS 06 A 08)
// =============================================================================
export const EP2_CENA06_BOLETO_CHAMADO = [
  {
    speaker: 'Boleto',
    text: 'Ei! Vocês aí! Soltem essa trava antes que os bots de Medeiros venham arrastar isso pra forja!',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Boleto?! O que você tá fazendo preso aqui?!',
  },
];

export const EP2_CENA06_BOLETO_RESGATE = [
  {
    speaker: 'Boleto',
    text: 'Eu conheço os atalhos e os segredos de Acrelândia, moleque. Mas até quem conhece o beco cai numa armadilha quando o cerco aperta.',
  },
  {
    speaker: 'Mv',
    text: 'E por que a gente deveria confiar em você?',
  },
  {
    speaker: 'Boleto',
    text: 'Não precisam confiar de olhos fechados. Mas eu sei onde o Medeiros esconde a chave da forja...',
  },
  {
    speaker: 'Boleto',
    text: '...e sei o que o Arquiteto mais odeia: gente que não se separa quando a água bate no pescoço.',
  },
  {
    speaker: 'O Vigia',
    text: 'Boleto conhece este terreno melhor que ninguém. Ele já esteve à beira do fim antes... e sabe o preço de cada escolha.',
  },
  {
    speaker: 'Acerola',
    text: 'Jogador, esse velho sabe das coisas. Fica de olho nele.',
  },
];

// CENA 07 — MERCADO NEGRO: O GRIMÓRIO DE MV (ESCOLHA SOLO)
export const EP2_CENA07_GRIMORIO_INTRO = [
  {
    speaker: 'Voz do Grimório',
    text: 'Eu te dou força. O bastante pra ninguém nunca mais te pisar. Em troca... só uma lembrança.',
  },
  {
    speaker: 'Mv',
    text: 'Uma lembrança? Tenho um monte que não faz falta.',
  },
  {
    speaker: 'Voz do Grimório',
    text: 'Não serve lixo. Quero algo que realmente doa perder.',
  },
  {
    speaker: 'Mv',
    text: 'O quê?',
  },
  {
    speaker: 'Voz do Grimório',
    text: 'A conversa com o Lima no banco... o momento em que você deixou de tratar ele só como mais um.',
  },
  {
    speaker: 'Mv',
    text: 'Não. Pede outra coisa.',
  },
  {
    speaker: 'Voz do Grimório',
    text: 'Então aceite o peso de continuar sozinho por dentro.',
  },
];

export const EP2_CENA07_GRIMORIO_POS_ACEITAR = [
  {
    speaker: 'Mv',
    text: 'Fechado. Me dá força pra derrubar Medeiros agora... depois eu lido com o estrago.',
  },
  {
    speaker: 'O Vigia',
    text: 'Ele aceitou por medo de ser fraco de novo. E o poder comprado com medo sempre cobra juros.',
  },
];

export const EP2_CENA07_GRIMORIO_POS_HESITAR = [
  {
    speaker: 'Voz do Grimório',
    text: 'Olhe o que acontece sem minha força: Medeiros esmaga cada um deles diante dos seus olhos.',
  },
  {
    speaker: 'Mv',
    text: 'Para! Tá bom... eu aceito o pacto! Só me dá poder pra proteger eles!',
  },
  {
    speaker: 'O Vigia',
    text: 'Ele aceitou por medo de ser fraco de novo. E o poder comprado com medo sempre cobra juros.',
  },
];

// CENA 08 — MERCADO NEGRO: BOLETO E A RESISTÊNCIA
export const EP2_CENA08_RESISTENCIA = [
  {
    speaker: 'Boleto',
    text: 'É o que sobrou daqui. Gente tentando sobreviver sem virar peça na máquina de Medeiros. A gente não tem braço pra tudo.',
  },
  {
    speaker: 'Mv',
    text: 'Cuida desse siamês aqui no abrigo enquanto a gente sobe pro templo. Se alguém encostar nele, eu derrubo esse porão.',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'A gente vai dar um jeito de ajudar. Não vamos deixar vocês sozinhos aqui.',
  },
  {
    speaker: 'Boleto',
    text: 'Pode deixar o bichinho comigo, garoto. E valeu — é exatamente disso que esse lugar precisa agora.',
  },
  {
    speaker: 'O Vigia',
    text: 'Boleto não é um herói de conto de fadas. É alguém que se recusa a baixar a cabeça.',
  },
];

// =============================================================================
// CAPÍTULO 3 — MEDEIROS E A QUEDA (CENAS 09 A 12)
// =============================================================================
export const EP2_CENA09_TELHADO_CUSTO = [
  {
    speaker: 'Voz do Grimório',
    text: 'Você já sentiu o gosto da força. Agora o próximo passo pede menos hesitação... e menos apego.',
  },
  {
    speaker: 'Mv',
    text: 'Eu não vou virar o que vocês querem.',
  },
  {
    speaker: 'Voz do Grimório',
    text: 'Todo mundo diz isso. Até a hora em que o grupo vira um estorvo.',
  },
  {
    speaker: 'Mv',
    text: 'Eu tô no meu limite...',
  },
  {
    speaker: 'O Vigia',
    text: 'Ele ainda está com eles. Mas a semente já foi plantada.',
  },
];

// CENA 10 — TEMPLO-PIRÂMIDE: MEDEIROS, TIRANO DA FORJA
export const EP2_CENA10_MEDEIROS_INTRO = [
  {
    speaker: 'Medeiros',
    text: 'Vocês realmente não sabem a hora de ir embora. Acham que derrubar uma coroa incompleta muda o destino deste setor?',
  },
  {
    speaker: 'Mv',
    text: 'Eu vim cobrar a conta.',
  },
  {
    speaker: 'Medeiros',
    text: 'Então venha pegar.',
  },
];

export const EP2_CENA10_MEDEIROS_FASE2 = [
  {
    speaker: 'Medeiros',
    text: 'Sobrecarga máxima da forja! Nenhuma sucata escolar atravessa essa armadura!',
  },
  {
    speaker: 'Mv',
    text: 'É o que vamos ver! Pacto Demoníaco no canhão — segura esse tiro!',
  },
];

export const EP2_CENA10_MEDEIROS_FASE3 = [
  {
    speaker: 'Medeiros',
    text: 'Chega de brincar com alunos perdidos! Vou derreter este salão inteiro comigo se for preciso!',
  },
  {
    speaker: 'Andrey',
    text: 'A forja entrou em colapso crítico! Cuidado com os meteoros de plasma — acabem com ele agora!',
  },
];

export const EP2_CENA10_MEDEIROS_DERROTA = [
  {
    speaker: 'Medeiros',
    text: 'Vocês não entendem... o Arquiteto já está mirando o próximo universo...',
  },
];

// CENA 11 — TEMPLO-PIRÂMIDE: A FENDA DO SESC
export const EP2_CENA11_FENDA_SESC = [
  {
    speaker: 'Marcelo Lima',
    text: 'Não sobrou nada do Sesc...',
  },
  {
    speaker: 'O Vigia',
    text: 'O que era deles se perdeu no Vazio. Não há retorno por aquela porta. Só o que eles fizerem daqui pra frente.',
  },
  {
    speaker: 'Acerola',
    text: 'Jogador, deu ruim de verdade agora. Mas a gente ainda tá aqui.',
  },
];

// CENA 12 — TEMPLO-PIRÂMIDE: DESCANSO ANTES DO COLAPSO
export const EP2_CENA12_DESCANSO = [
  {
    speaker: 'Jason Krueger',
    text: 'Medeiros caiu, a forja apagou... mas eu tô moído. Parece que passaram dois caminhões por cima de mim.',
  },
  {
    speaker: 'Acerola',
    text: 'Pelo menos o chefe principal da fase já era. Jogador, respira que a barra de estamina tá no zero.',
  },
  {
    speaker: 'Marya',
    text: 'Mv... aquela fumaça roxa no teu canhão não apagou nem depois da luta. Você tá bem?',
  },
  {
    speaker: 'Mv',
    text: 'Eu tô inteiro. É só o que importa agora.',
  },
  {
    speaker: 'Boleto',
    text: 'Ei, molecada... o teto desse salão tá rangendo feio. A forja era o que segurava as colunas de pé.',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'A gente derrubou o tirano, mas o prédio inteiro vai vir abaixo! Levantem — temos que sair daqui agora!',
  },
  {
    speaker: 'O Vigia',
    text: 'O alívio dura apenas um suspiro. A estrutura ao redor já começou a ceder.',
  },
];

// =============================================================================
// CLÍMAX & CONCLUSÃO — CENA 13 (SACRIFÍCIO DE BOLETO) & CENA 14 (ESTRADA)
// =============================================================================
export const EP2_CENA13_SACRIFICIO_BOLETO = [
  {
    speaker: 'Boleto',
    text: 'Corram pra saída! Eu seguro os bots e ganho tempo pra vocês!',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Boleto, não!',
  },
  {
    speaker: 'Boleto',
    text: 'Eu já vivi tempo demais nesse inferno. Vão logo!',
  },
  {
    speaker: 'O Vigia',
    text: 'Ele ficou para trás para que o grupo tivesse um amanhã. Mas nem todo fim é definitivo neste multiverso.',
  },
];

export const EP2_CENA14_ESTRADA_FINAL = [
  {
    speaker: 'Jason Krueger',
    text: 'A gente vai voltar pra cá?',
  },
  {
    speaker: 'Mv',
    text: 'Não. Acrelândia já era.',
  },
  {
    speaker: 'Marya',
    text: 'Sempre o poço de otimismo.',
  },
  {
    speaker: 'Mv',
    text: 'É o meu estilo.',
  },
  {
    speaker: 'Seminarista Alves',
    text: 'Que Deus cuide de quem ficou e proteja a gente na estrada.',
  },
  {
    speaker: 'Acerola',
    text: 'Jogador, o Episódio 2 termina aqui, mas a treta só tá esquentando.',
  },
  {
    speaker: 'Andrey',
    text: 'E eu continuo pronto pra argumentar contra qualquer um que tentar nos parar.',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Então vamos. Atravessamos a fronteira de Acrelândia até o Porto Dimensional rumo ao Cânion das Teias.',
  },
  {
    speaker: 'O Vigia',
    text: 'Com luto e perda, eles seguem adiante. Enquanto houver alguém para desenhar, o Multiverso continua vivo.',
  },
  {
    speaker: 'O Vigia',
    text: 'Mas antes mesmo de alcançarem o Cânion das Teias... a traição vai cobrar seu preço.',
  },
];

// =============================================================================
// PÓS-CRÉDITOS OFICIAIS — CENAS 15, 16 E 17
// =============================================================================
export const EP2_CENA15_POS_ARQUITETO = [
  {
    speaker: 'O Arquiteto',
    text: 'Perderam o refúgio. Perderam quem os guiou. E ainda insistem em avançar. Interessante... mas a frota orbital encerra esse erro.',
  },
];

export const EP2_CENA16_POS_LIPE = [
  {
    speaker: 'Lipe, o Mago',
    text: 'Medeiros caiu, mas a frota do Arquiteto já tá rasgando o céu. Fogo e vortex alinhados — vou precisar forjar armas de verdade pra esses moleques.',
  },
];

export const EP2_CENA17_POS_BOLETO = [
  {
    speaker: 'Boleto',
    text: 'O Arquiteto achou que o desabamento tinha encerrado minha conta. Sorte minha que a sétima ponta abriu uma brecha debaixo dos escombros...',
  },
];

// =============================================================================
// EXPANSÃO DA CAMPANHA — CERCO AO TEMPLO-PIRÂMIDE (BAIRRO NORTE, ÁTRIO & 2 GERADORES)
// =============================================================================
export const EP2_EXPAND_BAIRRO_NORTE = [
  {
    speaker: 'Boleto',
    text: 'O Bairro Norte virou zona de bloqueio pesado. Medeiros botou esquadrão blindado na entrada do Templo-Pirâmide.',
  },
  {
    speaker: 'Jason Krueger',
    text: 'Melhor ainda. Minhas luvas de chumbo tavam precisando aquecer antes de subir no trono dele.',
  },
];

export const EP2_EXPAND_ATRIO_TEMPLO = [
  {
    speaker: 'Andrey',
    text: 'A porta do Salão do Trono está selada por dois Geradores da Forja: um na Galeria Oeste e outro no Porão Leste.',
  },
  {
    speaker: 'Marya',
    text: 'Sem desligar os dois, a gente só frita na entrada. Vamos limpar o átrio e invadir as duas alas.',
  },
];

export const EP2_EXPAND_GERADOR_OESTE = [
  {
    speaker: 'Acerola',
    text: 'Jogador, essa Sentinela da Forja tem barra de vida de mini-chefe! Derruba ela pra desligar o gerador oeste!',
  },
];

export const EP2_EXPAND_GERADOR_LESTE = [
  {
    speaker: 'Mv',
    text: 'O porão tá cheio de criatura da fenda e blindado. Queima o segundo gerador e abre o caminho pro Medeiros!',
  },
];

export const EP2_EXPAND_GERADORES_PRONTOS = [
  {
    speaker: 'Boleto',
    text: 'Os dois Geradores da Forja caíram! A comporta do Salão do Trono no norte do Átrio tá destrancada!',
  },
];

// =============================================================================
// 5 MISSÕES SECUNDÁRIAS EXPANDIDAS DE ACRELÂNDIA
// =============================================================================
export const EP2_SIDE1_CASA_LIMA_INTRO = [
  {
    speaker: 'Marcelo Lima',
    text: 'Espera... essa casa no Bairro Norte tem a mesma rachadura no muro que a minha. Eu preciso entrar.',
  },
  {
    speaker: 'Andrey',
    text: 'Ecos entre universos vizinhos. Cuidado lá dentro — a fenda deixou sombras guardando o quarto.',
  },
];

export const EP2_SIDE1_CASA_LIMA_FIM = [
  {
    speaker: 'Marcelo Lima',
    text: 'Um caderno igual ao meu, só que cinzento e rasgado. O Arquiteto apagou a versão minha daqui sem piscar.',
  },
  {
    speaker: 'Seminarista Alves',
    text: 'Guarda essa raiva na ponta da caneta, Lima. A gente não vai deixar ele fazer isso com mais ninguém.',
  },
];

export const EP2_SIDE2_HOSPITAL_INTRO = [
  {
    speaker: 'Marya',
    text: 'Hospital Regional tomado por blindados de Medeiros. A rede elétrica tá no talo — perfeita pro meu chicote.',
  },
  {
    speaker: 'Acerola',
    text: 'Duas ondas pesadas lá dentro, suporte. Se segurar a ponta, a gente leva suprimento e capacitor pra Marya.',
  },
];

export const EP2_SIDE2_HOSPITAL_FIM = [
  {
    speaker: 'Marya',
    text: 'Capacitor de alta voltagem acoplado no chicote. Agora qualquer bot que chegar perto vira sucata derretida.',
  },
];

export const EP2_SIDE3_AVENIDA_INTRO = [
  {
    speaker: 'Professora Clara',
    text: 'Ei! Três repetidores na Avenida Sul tão amplificando o sinal de Medeiros! Destruam todos antes que fechem o cerco!',
  },
  {
    speaker: 'Acerola',
    text: 'Cinquenta e cinco segundos no relógio! Bora quebrar essas antenas na porrada!',
  },
];

export const EP2_SIDE3_AVENIDA_FIM = [
  {
    speaker: 'Professora Clara',
    text: 'Vocês calaram a transmissão da avenida! Peguem estas placas de aço industrial — vão segurar muita pancada lá no templo.',
  },
  {
    speaker: 'Acerola',
    text: 'Blindagem extra na Manopla v2.0! Obrigado, professora — agora o tanque de TI tá impossível de derrubar!',
  },
];

export const EP2_SIDE4_POCO_INTRO = [
  {
    speaker: 'Marcelo Lima',
    text: 'Desenhei uma corda firme no poço. Lá embaixo tem um brilho antigo... e um ninho inteiro de rastejadores.',
  },
  {
    speaker: 'Seminarista Alves',
    text: 'Sinto uma paz rara vindo dessa pedra lá no fundo. Vamos limpar o ninho e ver o que ficou gravado.',
  },
];

export const EP2_SIDE4_POCO_FIM = [
  {
    speaker: 'Seminarista Alves',
    text: '"Acrelândia é a fechadura, o sacrifício é o preço." Mesmo no escuro, essa oração renovou o fôlego de todo mundo.',
  },
];

export const EP2_SIDE5_ARENA_INTRO = [
  {
    speaker: 'Jason Krueger',
    text: 'A guarda de elite do Medeiros montou um campo de caça no setor leste da praça. Três ondas sem pausa — quem encara?',
  },
  {
    speaker: 'Andrey',
    text: 'Se derrubarmos a tropa de choque aqui fora, Medeiros perde o último reforço antes do trono. Vamos nessa!',
  },
];

export const EP2_SIDE5_ARENA_FIM = [
  {
    speaker: 'Jason Krueger',
    text: 'Três ondas de elite no chão! Peguei peso extra de chumbo pras luvas — ninguém segura meu gancho agora!',
  },
  {
    speaker: 'Andrey',
    text: 'E eu revisei toda a linha de ataque dele. Meu martelo e minha barreira estão calibrados no máximo!',
  },
];

// =============================================================================
// REAÇÃO INICIAL DO GRUPO AO PACTO DE MV (3 MOMENTOS CRESCENTES)
// =============================================================================
export const EP2_PACTO_NOTADO_1 = [
  {
    speaker: 'Seminarista Alves',
    text: 'Espera aí, Mv... de onde saiu essa fumaça roxa? O ar daqui ficou gelado de uma hora pra outra.',
  },
  {
    speaker: 'Marya',
    text: 'Seu canhão nunca disparou com essa cor antes. Você pegou alguma coisa estranha lá na alcova?',
  },
  {
    speaker: 'Mv',
    text: 'Achei um capacitor velho no contrabando, só isso. Derrubou os bichos, não derrubou?',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Derrubou... mas seus olhos brilharam estranho por um segundo, Mv. Se tiver algo errado, fala com a gente.',
  },
  {
    speaker: 'O Vigia',
    text: 'Eles já sentiram o cheiro da fumaça. Ainda não sabem o nome da chama... mas a desconfiança acabou de nascer.',
  },
];

export const EP2_PACTO_NOTADO_2 = [
  {
    speaker: 'Jason Krueger',
    text: 'Calma aí, Mv! O último bot já tava no chão e você continuou descarregando aquele raio roxo nele!',
  },
  {
    speaker: 'Andrey',
    text: 'Isso não é capacitor de sucata, Mv. Essa assinatura energética parece demais com a da Forja de Medeiros.',
  },
  {
    speaker: 'Mv',
    text: 'Querem fazer tribunal de ética no meio do cerco ou querem sair vivos dessa cidade?',
  },
  {
    speaker: 'Acerola',
    text: 'Jogador... anota esse climão aí. Quando o cara do canhão fica defensivo desse jeito, nunca termina leve.',
  },
];

export const EP2_PACTO_NOTADO_3 = [
  {
    speaker: 'Seminarista Alves',
    text: 'Mv... eu juro que ouvi um sussurro vindo do seu bolso agora há pouco. Tem certeza que tá tudo bem?',
  },
  {
    speaker: 'Marcelo Lima',
    text: 'Medeiros tá logo atrás dessa porta. Promete que você não vai se perder lá dentro, Mv.',
  },
  {
    speaker: 'Mv',
    text: 'Eu sei exatamente o que eu tô fazendo, Lima. Abre a porta e deixa o resto comigo.',
  },
  {
    speaker: 'O Vigia',
    text: 'O grupo já enxerga as rachaduras. Mas no calor da batalha, ninguém tem tempo de olhar fundo demais.',
  },
];

// =============================================================================
// EXPANSÃO DO TEMPLO-PIRÂMIDE — ANTECÂMARA DA FORJA (ANTES DO SALÃO DO TRONO)
// =============================================================================
export const EP2_EXPAND_ANTECAMARA = [
  {
    speaker: 'Boleto',
    text: 'Essa é a Antecâmara da Forja! O Guardião Supremo de Medeiros não deixa ninguém passar pro trono.',
  },
  {
    speaker: 'Jason Krueger',
    text: 'Ótimo! Vamos amassar esse grandalhão e arrombar o Salão do Trono na marra!',
  },
];

// =============================================================================
// 5 NOVAS MISSÕES SECUNDÁRIAS (6 A 10) EM NOVOS SETORES DE ACRELÂNDIA
// =============================================================================
export const EP2_SIDE6_DELEGACIA_INTRO = [
  {
    speaker: 'Andrey',
    text: 'A Delegacia de Acrelândia foi transformada em posto de triagem. Se tomarmos o arsenal, equipamos todo mundo.',
  },
  {
    speaker: 'Jason Krueger',
    text: 'Sargento de Ferro na recepção e duas ondas de choque! Bora mostrar quem manda nesse quarteirão!',
  },
];

export const EP2_SIDE6_DELEGACIA_FIM = [
  {
    speaker: 'Acerola',
    text: 'Coletes táticos reforçados pra equipe inteira! Agora a gente aguenta o tranco até contra o Medeiros!',
  },
];

export const EP2_SIDE7_ESTACAO_INTRO = [
  {
    speaker: 'Boleto',
    text: 'Tem refugiados encurralados na Rodoviária! Os bots tão fechando a plataforma em duas ondas pesadas!',
  },
  {
    speaker: 'Marya',
    text: 'Ninguém fica pra trás hoje. Vamos abrir a saída da estação na base do choque!',
  },
];

export const EP2_SIDE7_ESTACAO_FIM = [
  {
    speaker: 'Boleto',
    text: 'Os refugiados conseguiram escapar pro abrigo! Eles deixaram botas leves e baterias de reserva pra vocês!',
  },
];

export const EP2_SIDE8_SUBESTACAO_INTRO = [
  {
    speaker: 'Marya',
    text: 'A Subestação Elétrica tá alimentando os escudos da cidade. Quatro núcleos ativos e guarda pesada no pátio.',
  },
  {
    speaker: 'Mv',
    text: 'Deixa comigo. Se a gente derrubar esses núcleos, o Medeiros sente o baque direto lá no templo.',
  },
];

export const EP2_SIDE8_SUBESTACAO_FIM = [
  {
    speaker: 'Marya',
    text: 'Quatro núcleos fritos! Recarregamos nossas armas com sobra — sente o peso dessa voltagem agora!',
  },
  {
    speaker: 'Mv',
    text: 'Meu canhão absorveu energia demais... tá quente até demais na mão.',
  },
];

export const EP2_SIDE9_ESCOLA_INTRO = [
  {
    speaker: 'Marcelo Lima',
    text: 'Essa escola abandonada... as carteiras, o quadro verde... parece o nosso Sesc antes de tudo desabar.',
  },
  {
    speaker: 'Seminarista Alves',
    text: 'Há um eco sombrio concentrado no meio da sala. Vamos purificar esse lugar em memória da nossa casa.',
  },
];

export const EP2_SIDE9_ESCOLA_FIM = [
  {
    speaker: 'Marcelo Lima',
    text: 'O silêncio voltou pra sala. Mesmo longe do Sesc, o que a gente viveu lá dentro ninguém apaga.',
  },
  {
    speaker: 'Seminarista Alves',
    text: 'Amém, Lima. Sinto nossa força renovada. Agora sim estamos prontos pra encarar qualquer tirano.',
  },
];

export const EP2_SIDE10_ESGOTO_INTRO = [
  {
    speaker: 'Boleto',
    text: 'Os túneis de contrabando embaixo do Mercado tão infestados de criatura das fendas. Um aliado nosso ficou preso lá!',
  },
  {
    speaker: 'Acerola',
    text: 'Fase de esgoto em RPG nunca é fácil, jogador! Prepara o dedo no ataque pesado e bora limpar isso!',
  },
];

export const EP2_SIDE10_ESGOTO_FIM = [
  {
    speaker: 'Boleto',
    text: 'Valeu por limpar os túneis! Nosso armeiro abriu o estoque secreto: munição, lâminas afiadas e poções pro grupo todo!',
  },
];
