/* =====================================================================
   CONFIGURAÇÕES DA PÁGINA DE MEMÓRIAS — este é o arquivo que você edita.

   Abra com o Bloco de Notas (ou VS Code), troque o que está entre
   aspas "assim", salve e atualize a página no navegador (F5).
   Mantenha as aspas, as vírgulas e não apague { } nem [ ].

   Tudo que está escrito [ENTRE COLCHETES] é para você trocar.
   ===================================================================== */

window.CONFIG = {

  /* ----- Quem se forma ----- */
  formando: "Diêgo",                    // aparece grande na capa
  tratamento: "Dr.",                    // "Dr." aparece antes do nome na abertura
  curso: "Cirurgião-Dentista",
  turma: "Turma de Odontologia 2026",
  faculdade: "UNA - Divinópolis",
  data: "10 de dezembro de 2026",    // data da colação/formatura
  deQuem: "Mateus",                     // quem está enviando

  /* ----- Números da jornada (aparecem em contadores animados) -----
     Troque os números e os textos. Apague uma linha inteira { ... }, se não quiser. */
  numeros: [
    { valor: 5,    texto: "anos de faculdade" },
    { valor: 32,   texto: "dentes que ele sabe de cor" },
    { valor: 1000, texto: "Horas sem dormir", mais: true },
    { valor: 2,    texto: "irmãos muito orgulhosos" }
  ],

  /* ----- Linha do tempo -----
     Cada bloco é uma lembrança. "foto" é opcional: coloque o nome de um
     arquivo que está em assets/fotos/... (ex.: "1-faculdade/primeiro-dia.jpg")
     ou deixe "" para mostrar só o texto.
     "icone" é o desenho ao lado de cada capítulo. Opções: "dente", "espelho",
     "sonda", "escova", "capelo". Se faltar ou for outro nome, usa "dente". */
  linhaDoTempo: [
    { quando: "2022", titulo: "O começo",            texto: "O início de uma jornada que mudou sua vida, algo surpreendente para quem sempre falava de culinaria.", foto: "", icone: "dente" },
    { quando: "2023", titulo: "A dedicação",         texto: "Cada aula, cada prova e cada trabalho entregue foram tijolinhos dessa conquista. Nada disso veio fácil, e foi justamente por isso que valeu tanto.", foto: "", icone: "espelho" },
    { quando: "2024", titulo: "Cuidar de gente",     texto: "Mais do que técnica, você aprendeu a cuidar de pessoas: ouvir, acalmar e devolver a alguém a vontade de sorrir.", foto: "", icone: "sonda" },
    { quando: "2025", titulo: "As noites de estudo", texto: "As madrugadas estudadas para as provas difíceis, os trabalhos impossíveis, os amigos inesquecíveis.", foto: "", icone: "escova" },
    { quando: "2026", titulo: "Formado!",            texto: "Agora o dia mais importante: sua formatura. Agora é oficial: doutor!", foto: "", icone: "capelo" }
  ],

  /* ----- Nomes dos botões de filtro das fotos -----
     À esquerda, o NOME DA PASTA em assets/fotos; à direita, o texto do botão. */
  nomesCategorias: {
    "1-faculdade": "Faculdade",
    "2-clinica":   "Clínica",
    "3-familia":   "Família",
    "4-formatura": "Formatura"
  },

  /* ----- Legendas das fotos (opcional) -----
     Chave: o mesmo caminho da galeria, "pasta/arquivo.jpg"; valor: a legenda curta.
     Deixe vazio { } se não quiser legendas. */
  legendas: { /* "1-faculdade/nome-da-foto.jpg": "Legenda curta" */ },

  /* ----- Recados de quem ama ele -----
     Peça um recadinho para pais, avós, amigos... Cada bloco é um cartão.
     "relacao" é a etiqueta do cartão: Família, Amigos, Turma... */
  recados: [
    {
        de: "Mãe",
        texto: `Diego,

Louvo e agradeço a Deus pelo seu empenho, dedicação e perseverança. Tenho muito orgulho de você e de tudo que conquistou!

Cada renúncia, cada esforço e cada noite sem dormir valeram a pena. Que o Espírito Santo continue iluminando seus passos, guiando suas escolhas e protegendo você neste novo capítulo da sua vida. 
Você merece muito! ❤️🙏`,
        relacao: "Família"
    },

    {
        de: "Pai",
        texto: `Diêgo, meu filho
Deus me abençoe com filhos maravilhosos. Tenho muito orgulho de você, para muitos, a vitória dos outros sempre parece fácil.  Mas vimos o quanto você lutou, trabalhou se esforçou para conseguir chegar onde está agora. Quantas noites não dormidas, quanta energia destinada a um sonho que agora se torna realidade.
Que você continue crescendo, sem perder a humildade, alegria e principalmente a humanidade, seja bom com quem precisa. 
Te amo, conte sempre com seu velho.`,
        relacao: "Família"
    },

    {
        de: "João Pedro",
        texto: `Parabéns pela sua formatura, pode ter dura do 5 anos, mas eu e você sabe o quanto valeu a pena não ter dormido, não ter se divertindo só para estudar e se dedicar para vira um ótimo profissional`,
        relacao: "Família"
    },
  
    {
        de: "Maria Vitória",
        texto: `Diego,
    Parabéns por essa conquista tão especial! Tenho certeza de que valeu a pena cada renúncia, cada noite sem dormir e cada esforço ao longo dessa caminhada.
    Você conseguiu! Que orgulho ver você realizando esse sonho! Tenho certeza de que será um excelente dentista e que essa é apenas uma das muitas conquistas que ainda virão. Que Deus abençoe seus passos e que você continue realizando muitos outros sonhos. Saiba que estarei sempre aqui, torcendo por você e vibrando com cada vitória sua! ❤️🎓
    Um beijo carinhoso da sua madrinha!`,
        relacao: "Dinha"
    },

    {
        de: "Edna",
        texto: `Diego, meu querido afilhado! ❤️

Parabéns pela tão sonhada formatura em Odontologia! Que orgulho ver você conquistando essa vitória! Que Deus ilumine seus caminhos e abençoe essa nova etapa, trazendo muito sucesso e realizações. Você merece tudo de melhor!

Com muito carinho e orgulho, da sua madrinha e padrinho! ❤️`,
        relacao: "Dinha"
    },
    
    {
        de: "Dudu",
        texto: `Diego, Que orgulho ver você conquistando esse sonho! Que Deus ilumine sua caminhada e faça de você um profissional de muito sucesso. Parabéns pela formatura! Seu padrinho estará sempre torcendo por você. ❤️`,
        relacao: "Dinho"
    },    

    {
        de: "Laura",
        texto: `Ô meu amor, que orgulho absurdo de ver a sua trajetória tomando forma! Essa nova fase na odontologia tá vindo com tudo e combina demais com o cara incrível e admirável que você é. Eu te amo muito e vou estar sempre aqui aplaudindo de pé (e fazendo piada ruim no meio, claro). Parabéns por mais esse passo! 🥰💙`,
        relacao: "Amiga"
    },

    {
        de: "Laura",
        texto: `Diego, acompanhar o seu empenho, a sua disciplina e a seriedade com que você encara esta nova fase da odontologia me enche de profunda admiração. Você é um homem verdadeiramente incrível, dotado de qualidades raras,sensibilidade e um senso de compromisso que marcam quem está por perto. Tenho absoluta convicção de que, com a sua dedicação constante e o cuidado que você coloca em cada detalhe, você se tornará um profissional exemplar, daqueles que transformam vidas e conquistam o respeito de todos. Quero que você tenha total certeza de que a sua caminhada, a sua postura diante dos desafios e a forma como você constrói o seu futuro me inspiram diariamente a evoluir, a ser uma pessoa melhor e a correr atrás dos meus próprios sonhos com muito mais coragem. Eu te amo profundamente e tenho imenso orgulho de caminhar ao seu lado.`,
        relacao: "Amiga"
    },        

    {
        de: "Nelton",
        texto: `Parabéns  Diego  que Deus abençoe  sua  formatura que Deus ilumine muito a você  na sua nova jornada 👏🏻👏🏻👏🏻👏🏻👏🏻❤️`,
        relacao: "Tio"
    },

    {
        de: "Angela",
        texto: `Parabéns pela formatura, meu sobrinho! 
        Ver você se tornar dentista enche o meu coração de orgulho. Que sua carreira seja brilhante, cheia de realizações e de muitos sorrisos transformados pelo seu talento. Você merece todo o sucesso do mundo!`,
        relacao: "Tia"
    },
    
    {
        de: "Claudia",
        texto: `Meu querido Diego ,parabéns pela sua formatura! ❤️ Que alegria ver você conquistando mais essa etapa tão importante da sua vida. Que esse seja apenas o começo de muitas vitórias e realizações. Que Deus ilumine seus caminhos e abençoe cada novo passo.  Muito feliz por você!!❤️🎓`,
        relacao: "Tia"
    },
    
    {
        de: "Neusa",
        texto: `Diego parabéns pela dura vitória, pela sua conquista, 
Que  Deus te abençoe, e que Maria o cubra com seu manto sagrado. 
É muito bom ter esse profissional de garra na nossa família. Tia Neusa que te adimira muuuuito. ❤️🫶🌻`,
        relacao: "Tia"
    },

    {
        de: "Júlio e Família",
        texto: `Diego, hoje é dia de celebrar não apenas a sua formatura em Odontologia, mas toda a trajetória de luta, coragem e determinação que trouxe você até aqui!

Eu sei o quanto você batalhou para chegar a esse momento. Foram noites de trabalho, dias de estudo, responsabilidades, desafios e muitas renúncias. Você foi firme, tirou sua carteira de motorista, trabalhou à noite e, mesmo diante das dificuldades, não desistiu do seu sonho.

Sua caminhada mostra que as grandes conquistas não acontecem por acaso. Elas são construídas com esforço, persistência e muita vontade de vencer.

Que orgulho ver você chegando tão longe! Que essa seja apenas a primeira de muitas conquistas de uma carreira linda e abençoada. Que Deus ilumine suas mãos, sua inteligência e seu caminho nessa profissão tão bonita.

Você merece cada aplauso, cada conquista e cada sorriso que ainda ajudará a transformar!

Parabéns, doutor Diego! Você venceu mais uma etapa e tem um futuro brilhante pela frente! ❤️🎓🦷`,
        relacao: "Tio"
    },    
    
    {
        de: "Leninha",
        texto: `Meu querido sobrinho!

Hoje é um dia muito especial, cheio de emoções e lembranças. A aula da saudade marca o fim de uma etapa muito importante da sua vida e o início de uma nova caminhada. Que você guarde com carinho cada amizade, cada aprendizado e cada momento vivido.

Tenho muito orgulho de você e desejo que seu futuro seja repleto de conquistas, alegrias e realizações. Nunca deixe de acreditar nos seus sonhos e de lutar por aquilo que deseja.

Que Deus ilumine seus passos e abençoe sempre sua caminhada. Parabéns por essa conquista! Tenho muito orgulho de você! ❤️`,
        relacao: "Tia"
    },      

    {
        de: "Maria Eduarda",
        texto: `Diego, parabéns por essa conquista tão especial! 🎓🦷 Hoje é dia de celebrar todo o esforço, dedicação e a determinação que te trouxeram até aqui. Que essa seja apenas a primeira de muitas realizações na sua vida profissional. Que Deus abençoe seus caminhos, ilumine suas escolhas e que nunca faltem oportunidades para você crescer e alcançar seus sonhos. Que sua trajetória na odontologia seja de muito sucesso e que você tenha muito orgulho de tudo que ainda vai conquistar. Você merece! Parabéns, doutor! ❤️👏`,
        relacao: "Cunhada"
    },

    {
        de: "Gabriel",
        texto: `Parabéns Diego...
Felicidades pela sua formatura, tudo de bom para vc nessa nova fase,
Que Deus possa te abençoar muito 🙏🏻🙏🏻🙏🏻`,
        relacao: "Primo"
    },

    {
        de: "Tati, Darci, Ana Laura e Heitor",
        texto: `Diego,

Hoje é dia de celebrar não apenas a conquista de um diploma, mas toda a caminhada que trouxe você até aqui. Quem te conhece sabe de cada esforço, cada desafio superado e cada renúncia que foram necessários para chegar a este momento. Mas, acima de tudo, sabe que você nunca deixou de acreditar no seu sonho.

Que alegria ver você realizando mais essa conquista! Que Deus continue guiando seus passos, abrindo portas e iluminando seu caminho. Que essa seja apenas uma de muitas realizações e que nunca faltem motivos para se orgulhar da sua história.

Saiba que estamos muito felizes por você e torcendo para que seu futuro seja repleto de bênçãos, oportunidades e sucesso. Você merece tudo de melhor!

Parabéns, primo! Temos muito orgulho de você! ❤️🎓

Com carinho,`,
        relacao: "Primo"
    },
    
    {
        de: "Ana Clara",
        texto: `Parabéns pela formatura!
Ver toda a sua dedicação se transformar nessa conquista incrível enche toda a nossa família de orgulho. Que você tenha muito sucesso e transforme muitos sorrisos nessa nova jornada na Odontologia!
Com muito carinho`,
        relacao: "Prima"
    },    

    {
        de: "João Vitor",
        texto: `Fala, Dieguito!
Acompanhei sua caminhada e todo o seu esforço desde o início, e fico imensamente feliz por ver você conquistando esse momento tão especial. Tenho certeza de que esse é apenas o começo de um futuro brilhante, cheio de conquistas e realizações.

Saiba que, sempre que precisar estarei aqui. Tenho muito orgulho de você! O primeiro Dr. da família! ❤️❤️`,
        relacao: "Primo"
    },    

    {
        de: "Daniel",
        texto: `Primo, hoje é um dia muito especial e merece ser celebrado! Parabéns por essa conquista tão importante! Sei que por trás desse diploma existem anos de dedicação, esforço, renúncias e muitos desafios superados.

Que essa seja apenas a primeira de muitas vitórias na sua trajetória profissional. Que Deus abençoe seus caminhos, ilumine suas escolhas e permita que você exerça essa profissão com muito amor, sabedoria e propósito.

Tenho muito orgulho de ver você conquistando esse sonho. Que venha uma linda jornada na Odontologia! Você merece! Parabéns, Diego! 👏🦷🎓❤️`,
        relacao: "Primo"
    },

    {
        de: "Dayane",
        texto: `Diêgo,
Que felicidade ver você realizando esse sonho! Tenho um carinho imenso  por você e fico muito feliz de poder celebrar essa conquista ao seu lado... Que Deus continue te proporcionando tantas coisas lindas quanto você merece e que esse seja apenas o começo de uma história cheia de realizações! Estarei sempre na torcida por você!
Te amo! Parabéns, doutor! ❤️🎓`,
        relacao: "Prima"
    },

    {
        de: "Vitor",
        texto: `Parabéns Diego por mais essa etapa que está se concluindo na sua vida. Foram anos de dedicação, noites em claro e muita garra. Que esse diploma abra portas incríveis e que você seja muito realizado na Odontologia.`,
        relacao: "Primo"
    },    

    {
        de: "Fabio Alex",
        texto: `Parabéns por mais essa conquista em sua vida Diego, torço muito por vc. 
Que vc seja muito feliz exercendo a odontologia e que vc consiga trazer de volta o sorriso para a vida de cada um de seus futuros pacientes, que Deus te abençoe sempre.`,
        relacao: "Primo"
    },

    {
        de: "Sem. Alexandre José",
        texto: `Caro, Diêgo (com acento).

O tempo passou, crescemos, nos distanciamos, mas acredito que a amizade e as lembranças ainda permaneceram. Parece que foi ontem que estávamos na sala de aula com a Karen, a Tamara e a Gabriela. Hoje formo filosofia, e você também conclui o seu ensino superior.
Fico feliz e torço pelo seu sucesso, pelo seu futuro. Deus o conserve e guarde em caminhos de alegria, saúde e paz! Se caso algum dia precisar, conte comigo naquilo que minhas limitações permitem.

Atenciosamente, de seu antigo colega de sala, `,
        relacao: "Amigo"
    },
    
    {
        de: "Jedinho",
        texto: `Diego, hoje é dia de celebrar uma conquista que representa muito mais do que a conclusão de uma etapa. É a celebração de todo o esforço, dedicação, renúncias e sonhos que fizeram você chegar até aqui. E eu não poderia deixar de dizer o quanto fico feliz e orgulhoso por ver você vivendo esse momento tão especial.

Você é uma daquelas pessoas que a vida nos presenteia e que, de alguma forma, se tornam essenciais na nossa caminhada. Tenho um carinho enorme por você, uma consideração imensa e uma gratidão muito grande por ter você na minha vida. Talvez eu nem consiga expressar em palavras o quanto você é especial e o quanto sua presença é importante para mim.`,
        relacao: "Amigo"
    },
    
    {
        de: "Jedinho",
        texto: `Hoje, mais do que parabenizar o profissional que você está se tornando, quero parabenizar a pessoa que você é. Que Deus continue iluminando seus passos, abrindo caminhos e colocando oportunidades lindas diante de você. Que essa conquista seja apenas o começo de uma trajetória repleta de realizações, felicidade e propósito.

Saiba que estarei sempre na torcida por você, vibrando com suas conquistas e desejando o melhor que a vida pode oferecer. Você merece viver tudo isso e muito mais!

Parabéns pela formatura, é muito sucesso!`,
        relacao: "Amigo"
    },    

    {
        de: "Thalissa",
        texto: `Hoje é dia de celebrar uma conquista muito especial! 🎓❤️
Aaaai migo, que orgulho ver você chegando até aqui! Sei que por trás desse diploma existem muitos desafios, renúncias, noites de dedicação e momentos em que foi preciso encontrar forças para continuar. Mas você venceu!
Que essa formatura seja apenas o começo de uma trajetória linda, repleta de oportunidades, realizações e muito sucesso. Que Deus ilumine seus passos e abençoe cada nova etapa dessa caminhada.
Você merece cada conquista! Parabéns, gato! Que venham muitos motivos para comemorar! ❤️🥳`,
        relacao: "Amiga"
    },

    {
      de: "Beatriz",
      texto: "PARABENSSSSSSSSSSSSSSSSSSSSSSSS DIEGO\nApesar de não conversarmos muito, nas oportunidades em que tive, vejo que é uma pessoa incrível, e tenho certeza que vai ser um profissional melhor ainda!!\nMomentos difíceis vão surgir, com desafios, mas são justamente eles que tornam a caminhada ainda melhor e nos fazem crescer! Siga com a certeza que está dando seu melhor, que tenho certeza que muitas portas vão se abrir!\nSe precisar de ajuda, procura o Mateus, que tenho certeza que ele vai te ajudar kkkkkkkkkkkkkk\nBeijosssss",
      relacao: "Amigos"
    },

    {
        de: "Luisa",
        texto: `Diego,não poderia deixar de passar aqui para te desejar os parabéns por esse momento tão especial!Fico muito feliz em ver você realizando mais essa conquista! Que orgulho de ver você chegando até aqui! Que Deus continue iluminando seus caminhos, abençoando suas escolhas e te dando forças para conquistar tudo aquilo que ainda sonha!Saiba que, mesmo com a correria da vida, torço muito por você e quero te ver sempre vencendo e sendo feliz.Que essa nova etapa seja repleta de coisas boas e oportunidades incríveis! Você merece muito! Parabéns pela formatura! ❤️🎓`,
        relacao: "Amiga"
    },        

    {
        de: "Bruna",
        texto: `Querido Diego,

Enfim chegou o tão aguardado e sonhado momento né?! Meu desejo é que você tenha todo sucesso do mundo meu amigo. Sou grata a Deus por poder acompanhar o seu esforço e a sua vitória! 
Que essa seja apenas a primeira delas, e que seu caminho profissional seja abençoado.
Mesmo de longe, continuo torcendo por você, hoje e sempre!! 
Parabéns pela conquista 🤍🙏🏽😘`,
        relacao: "Amiga"
    },    
  ],

  /* ----- Carta final (cada linha entre aspas é um parágrafo) ----- */
  carta: [
    "Diego, ver você chegar até aqui enche o meu coração de orgulho. Foram anos de noites mal dormidas, provas puxadas, clínicas, dúvidas e muita dedicação até finalmente ver o sonho da Odontologia virar realidade. Você enfrentou cada etapa com garra e mostrou o tamanho da sua força e do seu propósito.",
    "A partir de agora, o seu trabalho não vai apenas devolver sorrisos — ele vai transformar dias, autoestima e histórias de gente que nem imagina o quanto um bom cuidado muda a vida. Que nunca falte paciência, ética, amor pela profissão e aquela vontade de crescer que sempre te trouxe tão longe.",
    "Saiba que eu vou estar sempre na torcida e ao seu lado em cada novo passo dessa caminhada. Parabéns, meu irmão, você merece cada vitória desse diploma!"
  ],
  assinatura: "Com orgulho, seu irmão Mateus",

  /* ----- Textos menores ----- */
  textos: {
    abertura:      "Uma caixinha de memórias para",
    botaoAbrir:    "Abrir memórias",
    capaFrase:     "Do primeiro jaleco ao diploma",
    capaRolar:     "Role para relembrar",
    tempoTitulo:   "A jornada até aqui",
    tempoSub:      "Alguns capítulos de uma história que exigiu muito estudo e muita coragem.",
    fotosTitulo:   "Memórias em fotos",
    fotosSub:      "Cada sorriso aqui tem um pouquinho do seu trabalho.",
    todos:         "Todas",
    videosTitulo:  "Em movimento",
    recadosTitulo: "Recados de quem torce por você",
    cartaTitulo:   "Para você, doutor",
    rodape:        "feito com carinho"
  },

  /* ----- Música -----
     Coloque um arquivo de música em assets/musica e rode atualizar-galeria.bat. */
  volumeMusica: 0.3
};
