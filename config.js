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
  faculdade: "[Nome da faculdade]",
  data: "[dia] de dezembro de 2026",    // data da colação/formatura
  deQuem: "Mateus",                     // quem está enviando

  /* ----- Números da jornada (aparecem em contadores animados) -----
     Troque os números e os textos. Apague uma linha inteira { ... }, se não quiser. */
  numeros: [
    { valor: 5,    texto: "anos de faculdade" },
    { valor: 32,   texto: "dentes que ele sabe de cor" },
    { valor: 1000, texto: "cafés para aguentar as provas", mais: true },
    { valor: 1,    texto: "irmão muito orgulhoso" }
  ],

  /* ----- Linha do tempo -----
     Cada bloco é uma lembrança. "foto" é opcional: coloque o nome de um
     arquivo que está em assets/fotos/... (ex.: "1-faculdade/primeiro-dia.jpg")
     ou deixe "" para mostrar só o texto.
     "icone" é o desenho ao lado de cada capítulo. Opções: "dente", "espelho",
     "sonda", "escova", "capelo". Se faltar ou for outro nome, usa "dente". */
  linhaDoTempo: [
    { quando: "[ano]", titulo: "O começo",            texto: "[Conte como foi a aprovação no vestibular ou o primeiro dia de aula.]", foto: "", icone: "dente" },
    { quando: "[ano]", titulo: "O primeiro jaleco",   texto: "[Uma lembrança do jaleco branco, das primeiras aulas de anatomia...]", foto: "", icone: "espelho" },
    { quando: "[ano]", titulo: "O primeiro paciente", texto: "[Quem foi a primeira pessoa a sentar na cadeira dele? Tinha alguém da família servindo de cobaia?]", foto: "", icone: "sonda" },
    { quando: "[ano]", titulo: "As noites de estudo", texto: "[As madrugadas, as provas difíceis, os amigos da turma.]", foto: "", icone: "escova" },
    { quando: "2026",  titulo: "Formado!",            texto: "[O dia da colação de grau. Agora é oficial: doutor!]", foto: "", icone: "capelo" }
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
    { de: "[Nome — ex.: Mãe]",  texto: "[Recado de quem mandou.]", relacao: "Família" },
    { de: "[Nome — ex.: Pai]",  texto: "[Recado de quem mandou.]", relacao: "Família" },
    { de: "[Nome — ex.: Vó]",   texto: "[Recado de quem mandou.]", relacao: "Família" }
  ],

  /* ----- Carta final (cada linha entre aspas é um parágrafo) ----- */
  carta: [
    "[Escreva aqui a sua mensagem para ele. Pode ser longa: este é o coração da página.]",
    "[Um segundo parágrafo, se quiser.]"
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
  volumeMusica: 0.5
};
