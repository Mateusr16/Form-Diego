# Diário de bordo — Memórias da Formatura (Odontologia)

## 10/12/2026 — Celular: mais profundidade entre as fotos
- Pedido do Mateus: as mensagens tinham ficado muito em cima; era só para afastar as fotos em profundidade.
- Só no celular: distância entre fotos de 640 para 1100 (`ESPACO_FOTO.celular`); quadros de volta à altura original; fios mais longos, com a mensagem no meio da tela; prévia de volta a 9 linhas.
- Cada rolada anda mais no celular (VEL 2.8) para o corredor maior não cansar. Computador sem mudança.
- Versão dos arquivos: `?v=5`. Testado simulando 390x844, 360x640 e 1366x768: 60 quadros/s no celular normal e 57 com processador 4x mais lento.
- **Pendência:** conferir no celular real depois de publicar.

## 09/12/2026 — Corredor com espaço fixo (mensagens e fotos desembolaram)
- **Problema (print do Mateus no celular):** tudo muito junto. O comprimento do corredor era dividido pelas fotos; ao passar de 24 para 66 fotos, a distância entre elas no celular caiu de 1077 para 392.
- **Agora o espaço é fixo** (`ESPACO_FOTO` e `ESPACO_MSG`, no app.js): cada foto ou mensagem nova deixa o corredor mais comprido, sem apertar as outras.
- No celular: mensagens em cima e quadros embaixo, prévia da mensagem com até 6 linhas (o toque abre inteira) e menos itens visíveis ao longe.
- Cada rolada anda mais (VEL 1.5 -> 2.2), para o corredor maior não cansar. As mensagens só aparecem depois que o nome da abertura some.
- Só as fotos próximas ficam na memória. A queda automática de resolução em aparelho lento voltou a funcionar (parava enquanto havia foto carregando).
- Versão dos arquivos: `?v=4`.
- Testado simulando 390x844, 360x640, 1366x768 e abrindo o arquivo direto. Celular normal: ~58 quadros/s rolando. Processador 4x mais lento, rolagem rápida: 24 a 39 (a versão publicada deu 22 a 28 no mesmo teste).
- **Pendência:** conferir no celular real depois de publicar.

## 09/12/2026 — Corredor refeito para o celular
- **Problema (celular do Mateus, Android/Chrome):** pedaços do corredor e da abertura sumiam e a rolagem pulava. Causa: o CSS 3D criava dezenas de camadas grandes e estourava a memória de vídeo. Além disso, a barra de endereço aparecendo/sumindo remontava o corredor durante a rolagem.
- **Solução:** o corredor inteiro é desenhado num único canvas 2D (`#corredor`, em app.js). Continua abrindo com dois cliques no index.html. O palco usa a altura 100lvh e não remonta quando a barra de endereço muda.
- Fotos são reduzidas em segundo plano (há originais de 3024x4032) e cartões fora da vista saem da memória. Aparelho lento baixa a resolução sozinho.
- Arquivos no index.html levam `?v=3`: ao publicar mudança em css/js/config, aumentar o número para o celular não usar a versão antiga guardada.
- Medido no Chrome simulando celular 390x844: 60 quadros/s; com processador 4x mais lento, ~45; 6x, 33 a 40. Antes: ~3. Conferido também 1366x768 e abrindo o arquivo direto, sem erros.
- **Pendência:** confirmar no celular real depois de publicar.

## 09/12/2026 — Corredor: luzes, sombras e capítulos pendurados
- Luzes cortadas: o facho ficava no plano inclinado do quadro e atravessava parede e teto. Agora luz e sombra são pintadas na própria parede (`.clarao`) e somem antes da borda. Quadros largos se afastam mais da parede para a ponta não entrar nela.
- Sombras em faixas no fim do túnel: cada pedaço de chão/parede tinha uma transparência diferente. Agora os pedaços são sólidos e o escurecimento vem de uma névoa contínua que anda com a câmera (`.pelicula`).
- Capítulos (O começo, A dedicação...) saíram das paredes e ficam pendurados no teto, em ordem, no meio dos recados. Clique abre o texto.
- Conferido no Chrome em 1280x800, 646x700 e 375x812, sem erros. Fluidez não medida (o ambiente de teste limita a ~3 quadros por segundo).

## 09/12/2026 — Site virou um corredor 3D
**O que mudou**
- A página agora é um corredor 3D (só CSS 3D, sem bibliotecas; funciona até abrindo o index.html direto). Rolar a página faz a câmera andar pelo corredor.
- Entrada: nome, curso, turma e os números flutuando na boca do corredor.
- Paredes: todas as fotos da galeria em quadros dourados com luminária, alternando esquerda/direita, levemente virados para quem anda. Os capítulos da linha do tempo viraram placas entre os quadros. Clique num quadro abre a foto grande.
- Teto: os recados ficam pendurados por dois fios, balançando. Clique abre o recado inteiro. Recados ainda com "[...]" não são pendurados.
- Fundo: a foto da capa num quadro grande com "Parabéns, Dr. Diêgo!". Depois, a carta sobe por cima do corredor (com os botões).
- Mexer o mouse vira um pouco o olhar; celular tem ajustes próprios.
- Arquivos: index.html, assets/js/app.js (reescrito), assets/css/style.css. config.js e galeria.js continuam iguais (mesma forma de editar).

**Como verificar:** `py -m http.server 8765` na pasta e abrir http://127.0.0.1:8765 (ou .claude/launch.json "memorias"). Conferido em 09/12/2026 no Chromium em 1024x768 e 375x812: entrada, quadros, placas, recados pendurados, abrir recado, parede do fundo e carta, sem erros no console.

**Pendências:** testar no celular real (desempenho do 3D) e no Safari/iPhone.

## 08/12/2026 — Capa, música e fotos no celular
- Capa não aparecia: a url relativa na variável CSS era procurada em assets/css/. app.js agora usa o endereço completo.
- Música não tocava: o áudio do WhatsApp veio como .mpeg. Renomeado para .mp3; o gerar_galeria.py passa a renomear sozinho.
- Celular: galeria em 2 colunas; em pé, a capa mostra a foto inteira com o texto abaixo. No computador, a capa alinha pelo topo.
- Testado em 390x844 e 1366x768 (Chromium): capa carrega, música toca, sem erros. Falta testar no celular real e publicar.

## 08/12/2026 — Números e capítulos
- config.js: "cafés para aguentar as provas" virou "Horas sem dormir"; "1 irmão muito orgulhoso" virou "2 irmãos muito orgulhosos".
- Linha do tempo: "O primeiro jaleco" e "O primeiro paciente" (o Mateus não sabe esses detalhes) viraram "A dedicação" e "Cuidar de gente", com textos gerais, sem fatos inventados.

## 08/12/2026 — Nome do formando
- config.js: `formando` agora é "Diêgo" (pedido do Mateus). Verificar: abertura mostra "Dr. Diêgo".

## 08/12/2026 — Identidade grená + detalhes odontológicos (agentes especializados)
**O que mudou**
- Pesquisa de referências (agente pesquisador): a cor da Odontologia é grená/bordô e a pedra é a granada. O lilás saiu.
- CSS (agente de CSS): paleta grená/vinho, branco do jaleco e dourado suave; fundo com padrão sutil de dentes e manchas de luz; cantos 18-24px; legendas nas fotos; etiquetas nos recados.
- Página (agente da página): ícones de linha (bastão de Esculápio, espelho clínico, sonda, escova); selo "Odontologia" na abertura e na carta; ícone por capítulo da linha do tempo (`icone` no config.js); `legendas` das fotos; `relacao` nos recados; data abaixo da assinatura.
- Orquestrador: removeu restos de lilás no app.js (partículas, coração roxo) e na cor da barra do navegador.

**Por quê:** deixar o tema mais fiel ao curso, a partir de referências reais de sites odontológicos.

**Como verificar:** rodar um servidor na pasta (`py -m http.server 8765`) e abrir http://127.0.0.1:8765. Conferido em 08/12/2026: abertura, capa, números, linha do tempo (5 ícones), recados com etiqueta e carta com data e selo, sem erros no console.

**Pendências:** preencher o config.js ([entre colchetes]) e colocar as fotos. As legendas das fotos ainda não foram vistas na tela, porque a pasta não tem fotos. A cor do curso pode variar por faculdade; confirmar com a turma dele.

## 08/12/2026 — Criação
- Página criada: abertura, capa, números, linha do tempo, galeria com filtros, vídeos, recados e carta. Gerador `atualizar-galeria.bat` igual ao da Galeria01.
