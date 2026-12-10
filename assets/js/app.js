/* =====================================================================
   CÓDIGO DA PÁGINA — faz tudo funcionar. Você não edita aqui.
   Lê config.js (textos) + assets/js/galeria.js (lista de arquivos).

   A página é um CORREDOR 3D (um canvas só, sem bibliotecas): conforme você
   rola, a câmera anda pelo corredor. Fotos ficam em quadros nas paredes;
   os capítulos e os recados ficam pendurados no teto por fios.
   ===================================================================== */
(function () {
"use strict";

const C = window.CONFIG || {};
const G = window.GALERIA || {};
const T = C.textos || {};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const setText = (id, v) => { const el = $(id); if (el && v != null && v !== "") el.textContent = v; };
const caminho = (base, ...p) => base + p.map(encodeURIComponent).join("/");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PASTA = { fotos: "assets/fotos/", video: "assets/video/", musica: "assets/musica/", capa: "assets/capa/" };
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- textos ---------- */
const nome = C.formando || "Formando";
const nomeDr = (C.tratamento ? C.tratamento + " " : "") + nome;
document.title = `${nomeDr} — Memórias da formatura`;
setText("introEyebrow", T.abertura);
setText("introNome", nomeDr);
setText("introCurso", C.curso);
setText("openBtn", T.botaoAbrir);
if (C.deQuem) setText("introFrom", "com carinho, de " + C.deQuem);
setText("cueText", T.capaRolar || "Role para caminhar");
setText("cartaTitulo", T.cartaTitulo);
setText("assinatura", C.assinatura);
setText("cartaData", C.data);
$("cartaTexto").innerHTML = (C.carta || []).map(p => `<p>${esc(p)}</p>`).join("");
$("footer").innerHTML = `${esc(T.rodape || "feito com carinho")} · <strong>${esc(nomeDr)}</strong> · ${esc(C.turma || "")}`;

/* ---------- conteúdo ---------- */
const fotos = [];
Object.keys(G.fotos || {}).forEach(cat => (G.fotos[cat] || []).forEach(f => fotos.push({ tipo: "foto", src: caminho(PASTA.fotos, cat, f), leg: (C.legendas || {})[cat + "/" + f] })));
const videos = (G.videos || []).map(v => ({ tipo: "video", src: caminho(PASTA.video, v.arquivo), capa: v.capa ? caminho(PASTA.video, v.capa) : null }));
const midia = [...fotos, ...videos];
const lb = midia.map(m => ({ tipo: m.tipo, src: m.src }));        // o que abre no lightbox
midia.forEach((m, i) => m.lb = i);

// recados ainda não preenchidos ("[Recado de quem mandou.]") não são pendurados
const recados = (C.recados || []).filter(r => r && r.texto && !/^\s*\[/.test(r.texto));

const capitulos = C.linhaDoTempo || [];
const ICONES = ["dente", "espelho", "sonda", "escova", "capelo"];

// paredes: só fotos e vídeos
if (!midia.length) for (let i = 0; i < 6; i++) midia.push({ tipo: "vazio" });
const naParede = midia;

// teto: recados, com os capítulos (em ordem) espalhados no meio deles
const notas = recados.map(r => ({ tipo: "nota", r }));
const cadaCap = notas.length / Math.max(1, capitulos.length);
capitulos.forEach((t, i) => notas.splice(Math.round(i * cadaCap) + i, 0, { tipo: "capitulo", t }));

const capa = G.capa ? caminho(PASTA.capa, G.capa) : (fotos[0] ? fotos[0].src : null);
if (capa) $("introBg").style.setProperty("--img", `url("${new URL(capa, document.baseURI).href}")`);

/* ---------- corredor: medidas ---------- */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";   // sempre começa na entrada
scrollTo(0, 0);
const stage = $("stage"), tela = $("corredor"), cx = tela.getContext("2d", { alpha: false }), trilho = $("trilho"), entrada = $("entrada");
const toque = matchMedia("(pointer:coarse)").matches;
const VEL = 2.2;          // unidades do corredor andadas por pixel rolado
const SEG = 700;          // distância entre as luzes do teto e entre as emendas da parede
// espaço entre quadros e entre mensagens: é FIXO. Cada foto ou mensagem nova deixa o corredor mais comprido.
const ESPACO_FOTO = { celular: 640, pc: 700 }, ESPACO_MSG = 1150;
const GIRO = 68 * Math.PI / 180;   // ângulo dos quadros (90 = colado na parede)
const ESCURO = "rgb(12,6,8)";
// quanto a névoa cobre um ponto à distância r da câmera (0 = nada, 1 = tudo)
const nevoa = r => { const t = clamp((-r - 900) / (LONGE - 1200), 0, 1); return t * t * (3 - 2 * t); };

let LONGE = 4600;         // a partir daqui some na névoa (no celular é mais perto, para mostrar menos coisa de uma vez)
let vazio = null;         // moldura vazia, usada até a foto chegar
let vw = 0, vh = 0, D = 1, limiteD = 2, P, W, H, FH, S, CW, FIO, Z0, zFim, camMax = 0, margem = 0;
let cenario = null, objs = [], cur = 0, ox = 0, oy = 0, cxd = 0, cyd = 0, aberto = false;

const novaTela = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// versões menores da mesma figura: de longe usa a pequena (mais leve e sem chiado)
const niveis = c => {
  const l = [c];
  for (let i = 0; i < 2; i++) { const a = l[i], b = novaTela(a.width / 2, a.height / 2); b.getContext("2d").drawImage(a, 0, 0, b.width, b.height); l.push(b); }
  return l;
};
// sombra macia feita de retângulos empilhados (shadowBlur trava celular lento)
const sombra = (g, x, y, w, h, raio, a) => { g.fillStyle = `rgba(0,0,0,${a / 20})`; for (let i = 0; i < 20; i++) { const e = raio * (1 - i / 10); g.fillRect(x - e, y - e, w + e * 2, h + e * 2); } };
const nivel = (l, escala) => escala > .62 ? l[0] : escala > .3 ? l[1] : l[2];

/* ---------- cenário parado: paredes, chão e teto com a névoa, pintado uma vez só ---------- */
function rampa(paradas) {
  const c = novaTela(1024, 1), g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 1024, 0);
  paradas.forEach(([p, cor]) => gr.addColorStop(p, cor)); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1);
  return g.getImageData(0, 0, 1024, 1).data;
}
function pintarCenario() {
  const w = Math.round((vw + margem * 2) * D), h = Math.round((vh + margem * 2) * D);
  cenario = novaTela(w, h);
  const g = cenario.getContext("2d"), im = g.createImageData(w, h), px = im.data;
  const par = rampa([[0, "#2a0f18"], [.1, "#4a1a2a"], [.6, "#3d1522"], [.603, "#7b5644"], [.61, "#7b5644"], [.613, "#22090f"], [1, "#1a070c"]]);
  const chao = rampa([[0, "#27160f"], [.3, "#27160f"], [.302, "#927a50"], [.308, "#927a50"], [.31, "#6a1a33"], [.5, "#7a1f3d"], [.69, "#6a1a33"], [.692, "#927a50"], [.698, "#927a50"], [.7, "#27160f"], [1, "#27160f"]]);
  const teto = rampa([[0, "#0c0507"], [.2, "#1d0b11"], [.8, "#1d0b11"], [1, "#0c0507"]]);
  for (let j = 0, k = 0; j < h; j++) {
    const y = (j + .5 - h / 2) / D, sy = Math.abs(y) / (H / 2);
    for (let i = 0; i < w; i++, k += 4) {
      const x = (i + .5 - w / 2) / D, sx = Math.abs(x) / (W / 2), s = Math.max(sx, sy, .001);
      const luz = 1 - nevoa(P - P / s);
      let r = 12, v = 6, b = 8;
      if (luz > 0) {
        const parede = sx > sy, u = parede ? y / s / H + .5 : x / s / W + .5, t = parede ? par : y > 0 ? chao : teto;
        let l = luz * (.55 + .45 * Math.min(1, Math.min(u, 1 - u) * 12));       // cantos mais escuros
        if (!parede && y > 0 && (u < .3 || u > .7)) {                            // frestas das tábuas
          const larg = 1 / (s * D), m = Math.abs((u * W) % 48 - 24);
          l *= 1 - .45 * clamp((m - 23 + larg / 2) / larg, 0, 1) * Math.min(1, 2 / larg);
        }
        const q = clamp(u * 1024 | 0, 0, 1023) * 4;
        r += (t[q] - 12) * l; v += (t[q + 1] - 6) * l; b += (t[q + 2] - 8) * l;
      }
      const vx = x / vw * 2, vy = y / vh * 2, borda = 1 - .5 * clamp((Math.sqrt((vx * vx + vy * vy) / 2) - .6) / .5, 0, 1);
      const grao = Math.random() - .5;                  // evita faixas nos degradês escuros
      px[k] = r * borda + grao; px[k + 1] = v * borda + grao; px[k + 2] = b * borda + grao; px[k + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
}

/* ---------- figuras: quadros ---------- */
const ouro = (g, x, y, w, h) => {
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  [[0, "#f3dc9e"], [.35, "#a97f3a"], [.55, "#e9cf8f"], [1, "#7d5a24"]].forEach(([p, c]) => gr.addColorStop(p, c));
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.strokeStyle = "#5a3f16"; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
};
// desenha moldura + passe-partout + foto (cortando só o que passar de 3:2)
function moldura(g, x, y, fw, fh, img, iw, ih) {
  ouro(g, x, y, fw + 52, fh + 52);
  g.fillStyle = "#f6efe6"; g.fillRect(x + 12, y + 12, fw + 28, fh + 28);
  g.fillStyle = "#0002"; g.fillRect(x + 12, y + 12, fw + 28, 3);
  g.fillStyle = "#2b141c"; g.fillRect(x + 26, y + 26, fw, fh);
  if (!img) return;
  const e = Math.max(fw / iw, fh / ih), cw = fw / e, ch = fh / e;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, (iw - cw) / 2, (ih - ch) / 2, cw, ch, x + 26, y + 26, fw, fh);
}
function fazerQuadro(o, img, iw, ih) {
  const fw = img ? Math.min(FH * iw / ih, FH * 1.5) : FH * .75, q = clamp(D * .8, 1.2, 1.7), leg = o.it.leg;
  o.w = fw + 52; o.h = FH + 52 + 21 + (leg ? 40 : 0);
  const hq = o.h; o.h += 4;                              // 2px transparentes em cima e embaixo suavizam a borda
  const c = novaTela(o.w * q, o.h * q), g = c.getContext("2d"); g.scale(c.width / o.w, c.height / o.h); g.translate(0, 2);
  const gr = g.createLinearGradient(0, 0, 0, 9); gr.addColorStop(0, "#fff0c4"); gr.addColorStop(1, "#a97f3a");
  g.fillStyle = gr; g.fillRect(o.w * .29, 0, o.w * .42, 9);
  moldura(g, 0, 21, fw, FH, img, iw, ih);
  g.textAlign = "center"; g.textBaseline = "middle";
  if (o.it.tipo === "video") {
    const m = o.w / 2, y = 47 + FH / 2;
    g.fillStyle = "#fffaf8dd"; g.beginPath(); g.arc(m, y, 29, 0, 7); g.fill();
    g.fillStyle = "#1c1014"; g.beginPath(); g.moveTo(m - 8, y - 12); g.lineTo(m + 14, y); g.lineTo(m - 8, y + 12); g.fill();
  }
  if (o.it.tipo === "vazio") { g.fillStyle = "#b49aa2"; g.font = `300 14px ${DM}`; g.fillText("Espaço para uma foto", o.w / 2, 47 + FH / 2, fw - 10); }
  if (leg) {
    g.font = `400 13px ${DM}`; const tw = Math.min(o.w, g.measureText(leg).width + 24);
    g.fillStyle = "#f6efe6"; g.fillRect((o.w - tw) / 2, hq - 28, tw, 28); g.fillStyle = "#1c1014"; g.fillText(leg, o.w / 2, hq - 13, tw - 12);
  }
  o.sp = niveis(c);
  encostar(o);
}
function encostar(o) {
  // quanto mais larga a foto, mais o quadro se afasta, para a ponta não entrar na parede
  o.x = o.lado * (W / 2 - o.w / 2 * Math.cos(GIRO) - 12);

  // luz e sombra deste quadro na parede
  o.lw = Math.min(S * 1.5, H); o.lh = H * .86;
  const l = novaTela(o.lw / 4, o.lh / 4), k = l.getContext("2d"); k.scale(l.width / o.lw, l.height / o.lh);
  k.save(); k.translate(o.lw / 2, o.lh * .42); k.scale(o.lw / 2, o.lh * .42);
  const rd = k.createRadialGradient(0, 0, 0, 0, 0, 1);
  [[0, .25], [.3, .17], [.6, .07], [.82, .02], [1, 0]].forEach(([p, a]) => rd.addColorStop(p, `rgba(255,233,184,${a})`));
  k.fillStyle = rd; k.fillRect(-1, -1, 2, 2); k.restore();
  k.fillStyle = "rgba(0,0,0,.1)";
  for (let e = 34; e > -10; e -= 5) k.fillRect((o.lw - o.w * .8) / 2 - e, (o.lh - o.h) / 2 + 30 - e, o.w * .8 + e * 2, o.h - 20 + e * 2);
  o.luz = l;
}

/* abre uma foto já reduzida para a altura pedida. Fotos de celular têm 12 milhões de pontos:
   o navegador decodifica e reduz em segundo plano, sem travar a rolagem.
   (abrindo o index.html direto do computador o fetch não é permitido: usa o caminho comum) */
const abrirComum = src => new Promise((ok, erro) => { const m = new Image(); m.onload = () => m.decode ? m.decode().then(() => ok(m), () => ok(m)) : ok(m); m.onerror = erro; m.src = src; });
async function abrirFoto(src, altura) {
  if (window.createImageBitmap && location.protocol.startsWith("http")) {
    try { return await createImageBitmap(await (await fetch(src)).blob(), { resizeHeight: Math.round(altura), resizeQuality: "high" }); } catch (e) { /* navegador antigo */ }
  }
  return abrirComum(src);
}
const abrirVideo = src => new Promise((ok, erro) => { const m = document.createElement("video"); m.muted = true; m.playsInline = true; m.preload = "auto"; m.onloadeddata = () => ok(m); m.onerror = erro; m.src = src + "#t=0.8"; });
const largDe = m => m.naturalWidth || m.videoWidth || m.width, altDe = m => m.naturalHeight || m.videoHeight || m.height;

/* só ficam na memória as fotos perto de você: carregam antes de aparecer e saem depois que ficam para trás.
   Assim dá para ter centenas de fotos sem pesar no celular. */
let carregando = 0;
function esvaziar(o) {
  o.sp.forEach(c => c.width = c.height = 0); o.cheio = o.pediu = false;
  if (vazio && !o.it.leg) { o.w = vazio.w; o.h = vazio.h; o.sp = vazio.sp; encostar(o); } else fazerQuadro(o, null);
}
function carregarFotos() {
  const dist = o => o.z + cur;
  for (const o of objs) if (o.cheio && (dist(o) < -12000 || dist(o) > 5000)) esvaziar(o);
  while (carregando < 2) {
    const prox = objs.filter(o => o.tipo === "quadro" && !o.pediu && o.it.tipo !== "vazio" && dist(o) > -9000 && dist(o) < 3500)
      .sort((a, b) => Math.abs(dist(a) + 600) - Math.abs(dist(b) + 600))[0];
    if (!prox) return;
    prox.pediu = true; carregando++;
    const it = prox.it;
    (it.tipo === "video" && !it.capa ? abrirVideo(it.src) : abrirFoto(it.capa || it.src, FH * 1.7))
      .then(m => { if (objs.includes(prox)) { fazerQuadro(prox, m, largDe(m), altDe(m)); prox.cheio = true; } if (m.close) m.close(); })
      .catch(() => {})                                   // foto com problema: fica a moldura vazia
      .then(() => setTimeout(() => { carregando--; carregarFotos(); }, 90));
  }
}
setInterval(carregarFotos, 300);

/* ---------- figuras: recados e capítulos pendurados ---------- */
const DM = '"DM Sans",sans-serif', CG = '"Cormorant Garamond",serif';
const espaco = (g, v) => { if ("letterSpacing" in g) g.letterSpacing = v; };
function icone(g, id, x, y, tam, cor) {
  const s = $(id); if (!s) return;
  g.save(); g.translate(x - tam / 2, y - tam / 2); g.scale(tam / 24, tam / 24);
  g.fillStyle = g.strokeStyle = cor; g.lineWidth = 1.5; g.lineCap = g.lineJoin = "round";
  for (const f of s.children) {
    const a = n => +f.getAttribute(n), p = new Path2D(f.getAttribute("d") || "");
    if (f.tagName === "circle") p.arc(a("cx"), a("cy"), a("r"), 0, 7);
    if (f.tagName === "rect") p.rect(a("x"), a("y"), a("width"), a("height"));
    f.getAttribute("fill") === "none" ? g.stroke(p) : g.fill(p);
  }
  g.restore();
}
function quebrar(g, texto, larg, max) {
  const linhas = [];
  for (const par of String(texto).trim().split("\n")) {
    let l = "";
    for (let p of par.trim().split(/\s+/)) {
      while (g.measureText(p).width > larg) {          // palavra maior que o cartão ("PARABENSSSS...")
        let n = p.length; while (n > 1 && g.measureText(p.slice(0, n)).width > larg) n--;
        if (l) linhas.push(l); l = ""; linhas.push(p.slice(0, n)); p = p.slice(n);
      }
      const t = l ? l + " " + p : p;
      if (l && g.measureText(t).width > larg) { linhas.push(l); l = p; } else l = t;
    }
    linhas.push(l);
  }
  if (linhas.length > max) {
    linhas.length = max; while (linhas.length > 1 && !linhas[linhas.length - 1]) linhas.pop();
    linhas.push(linhas.pop().replace(/[\s.,!;:]*$/, "") + "…");
  }
  return linhas;
}
function fazerCartao(o) {
  const nt = o.nt, cap = nt.tipo === "capitulo", M = 34, pad = CW < 330 ? 20 : 26, q = clamp(D, 1.25, 2);
  const med = novaTela(1, 1).getContext("2d");
  med.font = `300 15px ${DM}`;
  const linhas = quebrar(med, cap ? nt.t.texto || "" : nt.r.texto, CW - pad * 2, vw < 720 ? 6 : 9), alt = cap ? 24 : 23;
  const topo = cap ? 148 : 62, ch = topo + linhas.length * alt + (cap ? 22 : 72);
  o.w = CW; o.h = ch; o.M = M;
  const c = novaTela((CW + M * 2) * q, (FIO + ch + M * 2) * q), g = c.getContext("2d");
  g.scale(q, q); g.translate(M, 0);                    // y = 0 é o teto
  sombra(g, 4, FIO + 16, CW - 8, ch, 22, .8);
  const papel = cap ? g.createLinearGradient(0, FIO, CW, FIO + ch) : g.createLinearGradient(0, FIO, 0, FIO + ch);
  (cap ? [[0, "#4a1a2a"], [.6, "#2b141c"], [1, "#22090f"]] : [[0, "#fffaf8"], [1, "#f4ebe4"]]).forEach(([p, x]) => papel.addColorStop(p, x));
  g.fillStyle = papel; g.fillRect(0, FIO, CW, ch);
  let y = FIO + topo;
  g.textBaseline = "middle";
  if (cap) {
    const t = nt.t, m = CW / 2;
    g.strokeStyle = "#d8b878aa"; g.lineWidth = 1; g.strokeRect(.5, FIO + .5, CW - 1, ch - 1); g.strokeStyle = "#d8b87855"; g.strokeRect(7, FIO + 7, CW - 14, ch - 14);
    g.fillStyle = "#7a1f3d55"; g.beginPath(); g.arc(m, FIO + 48, 28, 0, 7); g.fill();
    g.fillStyle = "#2b141c"; g.beginPath(); g.arc(m, FIO + 48, 22, 0, 7); g.fill();
    icone(g, ICONES.includes(t.icone) ? t.icone : "dente", m, FIO + 48, 21, "#d8b878");
    g.textAlign = "center"; g.fillStyle = "#d8b878"; g.font = `400 13px ${DM}`; espaco(g, "3px"); g.fillText(t.quando || "", m, FIO + 90); espaco(g, "0px");
    g.fillStyle = "#fffaf8"; g.font = `500 32px ${CG}`; g.fillText(t.titulo || "", m, FIO + 117, CW - 30);
    g.fillStyle = "#f2dfe4"; g.font = `300 15px ${DM}`; linhas.forEach((l, i) => g.fillText(l, m, y + i * alt + 10));
  } else {
    const r = nt.r;
    g.fillStyle = "#7a1f3d"; g.fillRect(0, FIO, CW, 5);
    g.fillStyle = "#d9a5b3"; g.font = `400 70px ${CG}`; g.textBaseline = "alphabetic"; g.fillText("“", 14, FIO + 60); g.textBaseline = "middle";
    if (r.relacao) {
      g.font = `500 10px ${DM}`; espaco(g, "2px"); const tx = r.relacao.toUpperCase(), tw = g.measureText(tx).width + 20;
      g.fillStyle = "#7a1f3d1c"; g.fillRect(pad + 34, FIO + 24, tw, 22); g.fillStyle = "#7a1f3d"; g.fillText(tx, pad + 45, FIO + 35.5); espaco(g, "0px");
    }
    g.fillStyle = "#1c1014"; g.font = `300 15px ${DM}`; linhas.forEach((l, i) => g.fillText(l, pad, y + i * alt + 10));
    y += linhas.length * alt + 24;
    g.fillStyle = "#6e1f37"; g.font = `600 22px ${CG}`; g.fillText("— " + (r.de || ""), pad, y, CW - pad * 2);
    g.fillStyle = "#8d737b"; g.font = `400 11px ${DM}`; espaco(g, "1.5px"); g.fillText("TOQUE PARA LER", pad, y + 28); espaco(g, "0px");
  }
  for (const x of [CW * .14, CW * .86]) {              // fios, ganchos e prendedores
    const f = g.createLinearGradient(0, 0, 0, FIO); f.addColorStop(0, "#8c672c"); f.addColorStop(.4, "#d8b878"); f.addColorStop(1, "#c9a55e");
    g.fillStyle = f; g.fillRect(x - 1, 0, 2, FIO);
    g.fillStyle = "#c9a55e"; g.beginPath(); g.arc(x, 0, 7, 0, Math.PI); g.fill();
    g.fillStyle = "#a97f3a"; g.fillRect(x - 5, FIO - 6, 10, 13); g.fillStyle = "#e9cf8f"; g.fillRect(x - 5, FIO - 6, 10, 3);
  }
  o.sp = niveis(c);
}

/* ---------- figura: parede do fundo (foto da capa e o parabéns) ---------- */
let fundo = null, imgCapa = null;
function fazerFundo() {
  const q = clamp(D * .75, 1, 1.5), c = novaTela(W * q, H * q), g = c.getContext("2d"); g.scale(c.width / W, c.height / H);
  const rd = g.createRadialGradient(W / 2, H * .38, 0, W / 2, H * .38, Math.max(W, H) * .62);
  rd.addColorStop(0, "#5a1d30"); rd.addColorStop(.5, "#3a1420"); rd.addColorStop(1, "#1c080e"); g.fillStyle = rd; g.fillRect(0, 0, W, H);
  const util = Math.min(W * .8, vw / .69 * .8);          // o que cabe na tela quando a câmera para
  let base = H * .5;
  if (imgCapa) {
    const prop = Math.min(1.5, largDe(imgCapa) / altDe(imgCapa)), fh = Math.min(H * .46, (util - 52) / prop), fw = fh * prop;
    const topo = (H - fh - 52 - 130) / 2;
    sombra(g, (W - fw) / 2 - 24, topo + 14, fw + 48, fh + 48, 26, .8);
    moldura(g, (W - fw - 52) / 2, topo, fw, fh, imgCapa, largDe(imgCapa), altDe(imgCapa));
    base = topo + fh + 52 + 70;
  }
  g.textAlign = "center"; g.textBaseline = "middle";
  const tx = `Parabéns, ${nomeDr}!`; g.font = `500 100px ${CG}`;
  const tam = Math.min(H * .095, util / g.measureText(tx).width * 100);
  g.font = `500 ${tam}px ${CG}`; g.fillStyle = "#fffaf8"; g.fillText(tx, W / 2, base);
  g.font = `500 14px ${DM}`; espaco(g, "4px"); g.fillStyle = "#d9a5b3"; g.fillText((C.turma || "").toUpperCase(), W / 2, base + tam * .5 + 28, util);
  fundo = c;
}
if (capa) abrirFoto(capa, 800).then(m => { imgCapa = m; fundo = null; }).catch(() => {});

const lampada = (() => {
  const c = novaTela(256, 64), g = c.getContext("2d"); g.scale(128, 32); g.translate(1, 1);
  const rd = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  [[0, "rgba(255,243,214,1)"], [.4, "rgba(243,220,158,1)"], [.75, "rgba(216,184,120,.22)"], [1, "rgba(216,184,120,0)"]].forEach(([p, x]) => rd.addColorStop(p, x));
  g.fillStyle = rd; g.fillRect(-1, -1, 2, 2); return c;
})();

/* ---------- montagem ---------- */
entrada.innerHTML = `<div class="eyebrow">${esc(T.capaFrase || "")}</div><h2 class="serif">${esc(nome)}</h2>` +
  `<div class="cover-badge"><svg><use href="#capelo"/></svg><span>${esc(C.curso || "")}</span></div><p>${[C.turma, C.faculdade, C.data].filter(Boolean).map(esc).join("  ·  ")}</p>` +
  ((C.numeros || []).length ? `<div class="nums">${C.numeros.map(n => `<div><b data-alvo="${Number(n.valor) || 0}" data-mais="${n.mais ? 1 : 0}">0</b><span>${esc(n.texto || "")}</span></div>`).join("")}</div>` : "");

function montar() {
  vw = stage.clientWidth; vh = stage.clientHeight;
  const celular = vw < 720;
  D = Math.min(devicePixelRatio || 1, limiteD, Math.max(1, Math.sqrt(2.4e6 / (vw * vh))));
  tela.width = Math.round(vw * D); tela.height = Math.round(vh * D);
  margem = toque || calmo ? 8 : 70;
  P = Math.round(clamp(vh * 1.05, 560, 1000));
  W = Math.round(clamp(vw * 1.15, 560, 1700));
  H = Math.round(clamp(vh * 1.08, 620, 1100));
  LONGE = celular ? 3500 : 4600;
  S = Math.round(Math.max(celular ? ESPACO_FOTO.celular : ESPACO_FOTO.pc, notas.length * ESPACO_MSG / naParede.length));   // distância entre quadros
  FH = Math.round(H * (celular ? .34 : .38));            // altura das fotos
  CW = Math.round(clamp(vw * .8, 270, 410)); FIO = Math.round(H * (celular ? .07 : .14));
  Z0 = -Math.round(P * .55 + 520 + S * .7);
  zFim = Z0 - naParede.length * S - Math.round(S * .4);

  vazio = null;
  objs = naParede.map((it, i) => {
    const o = { tipo: "quadro", it, z: Z0 - i * S, lado: i % 2 ? 1 : -1, y: H * (celular ? .085 : -.03) };   // no celular: mensagens em cima, quadros embaixo
    if (vazio) { o.w = vazio.w; o.h = vazio.h; o.sp = vazio.sp; encostar(o); } else { fazerQuadro(o, null); if (!it.leg) vazio = { w: o.w, h: o.h, sp: o.sp }; }   // moldura vazia até a foto chegar
    return o;
  });
  // cada mensagem fica um pouco antes de um quadro: você lê, passa por ela, e a foto aparece livre
  const cada = Math.max(1, naParede.length / Math.max(1, notas.length)), vao = naParede.length * S / Math.max(1, notas.length);
  notas.forEach((nt, k) => objs.push({ tipo: "cartao", nt, k, z: Z0 + S * .7 - (naParede.length >= notas.length ? Math.round(k * cada) * S : k * vao), x: (k % 2 ? 1 : -1) * W * (celular ? .07 : .2) }));
  objs.sort((a, b) => a.z - b.z);                         // de longe para perto
  fundo = null;
  pintarCenario();
  carregarFotos();

  camMax = -zFim - Math.round(P * .45);
  trilho.style.height = Math.round(camMax / VEL + vh) + "px";
}

/* ---------- desenho ---------- */
// desenha uma figura em pé e inclinada, em tirinhas verticais com perspectiva correta
function tiras(sp, x0, y0, z, ang, w, h, passo, alfa) {
  const d0 = P - z - cur, c = Math.cos(ang), n = Math.sin(ang), perto = P * .12;
  let u1 = -w / 2, u2 = w / 2;
  if (n > 0) u1 = Math.max(u1, (perto - d0) / n); else u2 = Math.min(u2, (perto - d0) / n);
  if (u1 >= u2) return;
  const tx = u => (x0 + u * c) * P / (d0 + u * n) * D + cxd;
  const ini = Math.max(0, Math.round(tx(u1))), fim = Math.min(tela.width, Math.round(tx(u2)));
  if (ini >= fim) return;
  const inv = X => { const x = (X - cxd) / D; return clamp((P * x0 - x * d0) / (x * n - P * c), u1, u2); };
  cx.globalAlpha = alfa;
  for (let X = ini, ua = inv(ini); X < fim; X += passo) {
    const l = Math.min(passo, fim - X), ub = inv(X + l), s = P / (d0 + (ua + ub) / 2 * n) * D;
    const larg = Math.max(.5, (ub - ua) / w * sp.width), sx = Math.min((ua / w + .5) * sp.width, sp.width - larg);
    cx.drawImage(sp, Math.max(0, sx), 0, larg, sp.height, X, cyd + (y0 - h / 2) * s, l, h * s);
    ua = ub;
  }
}
const ponto = (x, y, z) => { const s = P / (P - z - cur) * D; return [cxd + x * s, cyd + y * s]; };
const poli = (...ps) => { cx.beginPath(); ps.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.fill(); };

function desenharCorredor(agora) {
  cxd = Math.round((vw / 2 + ox) * D); cyd = Math.round((vh / 2 + oy) * D);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1;
  cx.drawImage(cenario, cxd - Math.round(cenario.width / 2), cyd - Math.round(cenario.height / 2));

  /* emendas das paredes, riscos do chão e luzes do teto: é o que dá a sensação de andar */
  const perto = P * .85;
  for (let z = P - Math.ceil((P + LONGE + cur) / SEG) * SEG; z + cur < P + SEG; z += SEG) {
    const r = z + cur, l = 1 - nevoa(r);
    if (l > .02 && z > zFim && r + 26 < perto) {
      cx.fillStyle = "#000";
      for (const [m, a] of [[26, .13], [15, .16], [6, .22]]) {
        cx.globalAlpha = a * l;
        for (const x of [-W / 2, W / 2]) poli(ponto(x, -H / 2, z + m), ponto(x, H / 2, z + m), ponto(x, H / 2, z - m), ponto(x, -H / 2, z - m));
      }
    }
    for (const zz of [z, z - SEG / 2]) if (zz > zFim && zz + cur + 2 < perto) {
      cx.fillStyle = "#000"; cx.globalAlpha = .35 * (1 - nevoa(zz + cur));
      poli(ponto(-W / 2, H / 2, zz + 2), ponto(W / 2, H / 2, zz + 2), ponto(W / 2, H / 2, zz - 2), ponto(-W / 2, H / 2, zz - 2));
    }
    const zl = z - SEG / 2, ll = 1 - nevoa(zl + cur);
    if (ll > .02 && zl - 55 > zFim && zl + 55 + cur < perto) {
      const a = ponto(0, -H / 2, zl + 55), b = ponto(0, -H / 2, zl - 55), s = P / (P - zl - cur) * D;
      cx.globalAlpha = ll; cx.drawImage(lampada, cxd - W * .13 * s, a[1], W * .26 * s, b[1] - a[1]);
    }
  }

  /* parede do fundo */
  if (zFim + cur > -LONGE) {
    if (!fundo) fazerFundo();
    const s = P / (P - zFim - cur) * D, x = cxd - W / 2 * s, y = cyd - H / 2 * s;
    cx.globalAlpha = 1; cx.fillStyle = ESCURO; cx.fillRect(x, y, W * s, H * s);
    cx.globalAlpha = 1 - nevoa(zFim + cur); cx.drawImage(fundo, x, y, W * s, H * s);
  }

  const passo = (D >= 1.5 ? 2 : 1) + (toque && andando ? 1 : 0);   // andando, menos detalhe e mais fluidez
  const nomeNaFrente = clamp(1 - (cur - P * .12) / (P * .4), 0, 1);   // as mensagens só aparecem depois que o nome da abertura some
  for (const o of objs) {
    if (o.tipo !== "quadro") continue;
    const l = 1 - nevoa(o.z + cur);
    if (l > .04 && o.z + cur < P + H / 2) tiras(o.luz, o.lado * (W / 2 - 1), o.y, o.z, -o.lado * Math.PI / 2, o.lw, o.lh, passo * 2, l);
  }
  let feitos = 0;
  for (const o of objs) {
    const r = o.z + cur; o.vivo = 0;
    if (r < -LONGE * .82 || r > P * .9) {
      if (o.tipo === "cartao" && o.sp) { o.sp.forEach(c => c.width = c.height = 0); o.sp = null; }   // devolve a memória
      continue;
    }
    const l = 1 - nevoa(r);
    if (o.tipo === "quadro") {
      const ang = -o.lado * GIRO, dx = o.w / 2 * Math.cos(ang), dz = o.w / 2 * Math.sin(ang);
      if (P - r - Math.abs(dz) < P * .12) continue;
      if (l < .98) {                                      // fundo escuro: a névoa não deixa o quadro transparente
        cx.globalAlpha = 1; cx.fillStyle = ESCURO; const t = o.y - o.h / 2 + 24, b = t + FH + 50;
        poli(ponto(o.x - dx, t, o.z + dz), ponto(o.x + dx, t, o.z - dz), ponto(o.x + dx, b, o.z - dz), ponto(o.x - dx, b, o.z + dz));
      }
      const s = P / (P - r) * D; o.vivo = 1;
      tiras(nivel(o.sp, s * o.h / o.sp[0].height * .75), o.x, o.y, o.z, ang, o.w, o.h, passo, l);
    } else {
      const op = clamp(1 - (r + P * .05) / (P * (vw < 720 ? .16 : .35)), 0, 1) * (1 - nomeNaFrente);   // some ao passar por ele
      if (op < .01) continue;
      if (!o.sp) { if (feitos++) continue; fazerCartao(o); }    // no máximo um cartão novo por quadro de animação
      const s = P / (P - r) * D, gira = calmo ? 0 : .031 * Math.sin(agora / 1114 + o.k * 1.5);
      const sp = nivel(o.sp, s * (o.w + o.M * 2) / o.sp[0].width);
      cx.setTransform(s * Math.cos(gira), s * Math.sin(gira), -s * Math.sin(gira), s * Math.cos(gira), cxd + o.x * s, cyd - H / 2 * s);
      if (l < .98) { cx.globalAlpha = op; cx.fillStyle = ESCURO; cx.fillRect(-o.w / 2, FIO, o.w, o.h); }
      cx.globalAlpha = op * l;
      cx.drawImage(sp, -o.w / 2 - o.M, 0, o.w + o.M * 2, FIO + o.h + o.M * 2);
      cx.setTransform(1, 0, 0, 1, 0, 0); o.vivo = op;
    }
  }
}

/* ---------- toque/clique: descobre o que está embaixo do dedo ---------- */
function achar(e) {
  const x = e.clientX - cxd / D, y = e.clientY - cyd / D;
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i]; if (!o.vivo || o.vivo < .4) continue;
    const d0 = P - o.z - cur;
    if (o.tipo === "cartao") {
      const s = P / d0;
      if (Math.abs(x - o.x * s) < o.w / 2 * s && y > (FIO - H / 2) * s && y < (FIO + o.h - H / 2) * s) return o;
    } else {
      const n = Math.sin(-o.lado * GIRO), c = Math.cos(GIRO), u = (P * o.x - x * d0) / (x * n - P * c), d = d0 + u * n;
      if (d > 0 && Math.abs(u) < o.w / 2 && Math.abs(y * d / P - o.y) < o.h / 2) return o;
    }
  }
}
tela.addEventListener("click", e => {
  const o = achar(e); if (!o) return;
  if (o.tipo === "cartao") abrir(notas, o.k); else if (o.it.lb != null) abrir(lb, o.it.lb);
});

/* ---------- câmera ---------- */
let alvoX = 0, alvoY = 0, lookX = 0, lookY = 0;
const bar = $("progress"), hud = $("hud");
if (!toque && !calmo) addEventListener("mousemove", e => {
  alvoX = (.5 - e.clientX / innerWidth) * 110; alvoY = (.5 - e.clientY / innerHeight) * 60;
  tela.style.cursor = achar(e) ? "pointer" : "";
}, { passive: true });

let tAnt = performance.now(), lentos = 0, andando = false, inicio = 0;
function andar(agora) {
  requestAnimationFrame(andar);
  const dt = clamp(agora - tAnt, 0, 1000); tAnt = agora;
  const y = scrollY, alvo = clamp(y * VEL, 0, camMax), suave = v => calmo ? 1 : 1 - Math.pow(1 - v, dt / 16.7);
  cur += (alvo - cur) * suave(toque ? .16 : .085);         // suavidade igual em qualquer taxa de quadros
  if (Math.abs(alvo - cur) < .05) cur = alvo;
  andando = Math.abs(alvo - cur) > 3;
  lookX += (alvoX - lookX) * suave(.05); lookY += (alvoY - lookY) * suave(.05);
  ox = lookX; oy = lookY + (calmo ? 0 : Math.sin(cur / 140) * Math.min(4, Math.abs(alvo - cur) * .04));   // balanço dos passos

  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? (y / max).toFixed(4) : 0})`;
  hud.classList.toggle("some", y > 40 || !aberto);
  const op = clamp(1 - (cur - P * .12) / (P * .4), 0, 1);  // o nome passa por você e some
  entrada.style.visibility = op > .01 ? "" : "hidden";
  if (op > .01) { entrada.style.opacity = op.toFixed(3); entrada.style.transform = `translate(-50%,-50%) translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) scale(${(P / (P - cur)).toFixed(4)})`; }

  // só desenha quando o corredor aparece (nem na abertura, nem embaixo da carta)
  if (aberto && y < camMax / VEL + vh * 1.3) {
    desenharCorredor(agora);
    // aparelho lento: diminui a resolução sozinho
    if (!inicio) inicio = agora;
    if (agora - inicio < 4000) lentos = 0; else if (dt > 26 && dt < 120) lentos++; else if (lentos > 0) lentos -= .5;
    if (lentos > 45 && D > 1.25) { lentos = 0; baixarResolucao(); }
  }
  particulas(dt);
}

// troca só a resolução da tela; quadros e cartões já prontos continuam valendo
function baixarResolucao() {
  limiteD = D = Math.max(1.25, D * .75);
  tela.width = Math.round(vw * D); tela.height = Math.round(vh * D);
  const c = novaTela((vw + margem * 2) * D, (vh + margem * 2) * D);
  c.getContext("2d").drawImage(cenario, 0, 0, c.width, c.height); cenario = c;
}
function refazer() {
  const frac = camMax ? scrollY * VEL / camMax : 0;
  montar();
  if (frac > 0 && frac <= 1) { const y = frac * camMax / VEL; if (Math.abs(y - scrollY) > 2) scrollTo(0, y); cur = frac * camMax; }
}
// no celular a barra de endereço some e volta durante a rolagem: isso NÃO pode remontar o corredor.
// O palco usa a altura máxima da tela (100lvh), que não muda com a barra; só refaz se ela mudar de verdade.
let rt;
addEventListener("resize", () => {
  clearTimeout(rt);
  rt = setTimeout(() => { if (stage.clientWidth !== vw || Math.abs(stage.clientHeight - vh) > (toque ? 120 : 0)) { refazer(); medirBrilho(); } }, 200);
});

montar();
// as letras dos cartões dependem das fontes: quando chegarem, refaz os cartões
if (document.fonts && document.fonts.load) Promise.all([`300 15px ${DM}`, `400 13px ${DM}`, `500 14px ${DM}`, `500 32px ${CG}`, `600 22px ${CG}`, `400 70px ${CG}`].map(f => document.fonts.load(f, "aç“")))
  .then(() => { objs.forEach(o => { if (o.tipo === "cartao") o.sp = null; }); fundo = null; }).catch(() => {});

/* ---------- contadores da entrada ---------- */
const contar = b => {
  const alvo = +b.dataset.alvo, mais = b.dataset.mais === "1", t0 = performance.now(), dur = 1600;
  const passo = t => {
    const k = Math.min(1, (t - t0) / dur), v = Math.round(alvo * (1 - Math.pow(1 - k, 3)));
    b.textContent = v.toLocaleString("pt-BR") + (mais && k === 1 ? "+" : "");
    if (k < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
};

/* ---------- carta aparecendo ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("show");
  io.unobserve(e.target);
}), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(n => io.observe(n));

/* ---------- brilhos flutuantes + chuva de capelos ---------- */
const cv = $("brilho"), ctx = cv.getContext("2d");
let CWd = 0, CHd = 0, parts = [], chuva = [], emojis = [];
function medirBrilho() { const d = Math.min(1.5, devicePixelRatio || 1); CWd = vw; CHd = vh; cv.width = CWd * d; cv.height = CHd * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
medirBrilho();
for (let i = 0; i < (calmo ? 0 : toque ? 18 : 30); i++) parts.push({ x: Math.random() * CWd, y: Math.random() * CHd, r: Math.random() * 1.5 + .4, v: Math.random() * .25 + .08, a: Math.random() * Math.PI * 2 });
function particulas(dt) {
  const q = Math.min(6, dt / 16.7);            // mesma velocidade em qualquer taxa de quadros
  ctx.clearRect(0, 0, CWd, CHd);
  ctx.fillStyle = "#f3dc9e";
  parts.forEach(p => {
    p.y -= p.v * q; p.a += .02 * q; if (p.y < -10) { p.y = CHd + 10; p.x = Math.random() * CWd; }
    ctx.globalAlpha = .3 + Math.sin(p.a) * .2;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  });
  ctx.globalAlpha = 1;
  chuva = chuva.filter(c => c.y < CHd + 60);
  chuva.forEach(c => {
    c.vy += .12 * q; c.x += c.vx * q; c.y += c.vy * q; c.rot += c.vr * q;
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    const t = c.s * 1.33; ctx.drawImage(c.e, -t / 2, -t / 2, t, t); ctx.restore();
  });
}
requestAnimationFrame(andar);
const festa = () => {
  if (!emojis.length) emojis = ["🎓", "🦷", "✨", "❤️", "🎉"].map(e => { const c = novaTela(80, 80), g = c.getContext("2d"); g.font = "60px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e, 40, 44); return c; });
  for (let i = 0; i < 70; i++) chuva.push({ x: CWd / 2 + (Math.random() - .5) * 120, y: CHd * .7, vx: (Math.random() - .5) * 12, vy: -Math.random() * 13 - 6, rot: 0, vr: (Math.random() - .5) * .2, s: 18 + Math.random() * 18, e: emojis[i % emojis.length] });
};
$("confeteBtn").addEventListener("click", festa);

/* ---------- música ---------- */
const audio = $("audio"), mBtn = $("musicBtn");
if (G.musica) {
  audio.src = caminho(PASTA.musica, G.musica);
  audio.volume = C.volumeMusica != null ? C.volumeMusica : .5;
  mBtn.classList.remove("hide");
  mBtn.addEventListener("click", () => audio.paused ? audio.play() : audio.pause());
  audio.addEventListener("play", () => mBtn.classList.add("on"));
  audio.addEventListener("pause", () => mBtn.classList.remove("on"));
}

/* ---------- abrir ---------- */
$("openBtn").addEventListener("click", () => {
  $("intro").classList.add("hidden");
  document.body.classList.remove("locked");
  document.body.classList.add("open");
  aberto = true;
  entrada.querySelectorAll("[data-alvo]").forEach(contar);
  if (G.musica) audio.play().catch(() => {});
  setTimeout(festa, 700);
});
$("replayBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- lightbox (fotos, vídeos e recados) ---------- */
const box = $("lightbox"), boxC = $("lightboxContent");
let lista = lb, atual = 0;
const mostrar = () => {
  const it = lista[atual];
  if (it.tipo === "nota") {
    const r = it.r;
    boxC.innerHTML = `<div class="nota-grande">${r.relacao ? `<span class="tag">${esc(r.relacao)}</span>` : ""}<p>${esc(r.texto)}</p><b>— ${esc(r.de || "")}</b></div>`;
  } else if (it.tipo === "capitulo") {
    const t = it.t;
    boxC.innerHTML = `<div class="nota-grande"><span class="tag">${esc(t.quando || "")}</span><h3 class="serif">${esc(t.titulo || "")}</h3><p>${esc(t.texto || "")}</p>${t.foto ? `<img src="${caminho(PASTA.fotos, ...String(t.foto).split("/"))}" alt="">` : ""}</div>`;
  } else boxC.innerHTML = it.tipo === "video" ? `<video src="${it.src}" controls autoplay playsinline></video>` : `<img src="${it.src}" alt="">`;
  if (it.tipo === "video" && !audio.paused) audio.pause();
};
function abrir(l, i) { lista = l; atual = i; mostrar(); box.classList.add("open"); if (toque) document.body.classList.add("locked"); }
const fechar = () => { box.classList.remove("open"); document.body.classList.remove("locked"); boxC.innerHTML = ""; };
const mover = d => { if (lista.length) { atual = (atual + d + lista.length) % lista.length; mostrar(); } };
$("lbClose").addEventListener("click", fechar);
$("lbPrev").addEventListener("click", () => mover(-1));
$("lbNext").addEventListener("click", () => mover(1));
box.addEventListener("click", e => { if (e.target === box) fechar(); });
addEventListener("keydown", e => {
  if (!box.classList.contains("open")) return;
  if (e.key === "Escape") fechar(); else if (e.key === "ArrowLeft") mover(-1); else if (e.key === "ArrowRight") mover(1);
});

/* ---------- compartilhar ---------- */
const toast = msg => { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2200); };
$("shareBtn").addEventListener("click", async () => {
  const dados = { title: document.title, text: `Memórias da formatura de ${nomeDr} ❤️🦷`, url: location.href };
  if (navigator.share) { try { await navigator.share(dados); } catch (e) {} return; }
  try { await navigator.clipboard.writeText(location.href); toast("Link copiado!"); } catch (e) { toast("Copie o endereço da barra do navegador"); }
});
})();
