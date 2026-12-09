# Diário de bordo — Memórias da Formatura (Odontologia)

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
