# Plano — refinamento com agentes especializados (08/12/2026)

Objetivo: deixar a página de memórias com cara de odontologia mais forte, a partir de referências reais de sites do setor.

## Agentes
1. **Pesquisador** (general-purpose, Sonnet): referências de sites odontológicos + simbologia. Só lê, não edita.
2. **Página** (executor, Haiku): mexe só em `index.html`, `assets/js/app.js` e `config.js`.
3. **CSS** (executor, Haiku): mexe só em `assets/css/style.css`.

Ordem: pesquisa → especificação (orquestrador) → página → CSS → conferência no navegador.
Página e CSS em sequência: o CSS precisa das classes que a página criar.

## Regras
- Nada de conteúdo inventado apresentado como real: textos pessoais continuam [entre colchetes].
- Não copiar textos/imagens de sites de referência, só ideias de estilo.
- Evidência final: screenshots de cada seção e console sem erros.

## Estado
- [x] Pesquisa
- [x] Especificação
- [x] Página
- [x] CSS
- [x] Conferência

## Pesquisa (resumo, 08/12/2026)
- Cor da Odontologia: grená/bordô (fontes: auditorioibirapuera.com.br, Cores_dos_cursos.pdf UFG, querobolsa). Pedra: granada. Símbolo: bastão de Esculápio.
- Lilás NÃO é da Odonto → paleta muda para grená/granada + branco do jaleco + dourado suave.
- Referências de estilo: templates Framer Haven/Dento/Dentalis, Webflow Smiluxe: cantos 20-24px, linhas finas, muito respiro, ícones de linha.

## Especificação (contrato entre os agentes)
Classes/ids novos que a PÁGINA cria e o CSS estiliza:
- `<symbol id="esculapio">`, `espelho`, `sonda`, `escova` (ícones de linha: fill="none" stroke="currentColor" stroke-width="1.5" nos paths).
- `.selo` (div com `<svg>` + `<span>Odontologia</span>`) na abertura (após o ícone) e no fim da carta.
- Linha do tempo: campo `icone` em config (dente|espelho|sonda|escova|capelo); `.dot` usa esse ícone.
- Galeria: config `legendas` {"pasta/arquivo.jpg": "texto"} → `<span class="legenda">` dentro do `.photo`.
- Recados: campo `relacao` → `<span class="tag">` antes do texto.
- Carta: `<div class="carta-data">` com a data, abaixo da assinatura.
- Fundo: `<div class="padrao" aria-hidden="true"></div>` logo após `<body>` + `<div class="blob b1">` e `.b2`.
