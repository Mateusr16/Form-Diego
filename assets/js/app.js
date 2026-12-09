/* =====================================================================
   CÓDIGO DA PÁGINA — faz tudo funcionar. Você não edita aqui.
   Lê config.js (textos) + assets/js/galeria.js (lista de arquivos).

   A página é um CORREDOR 3D (só CSS, sem bibliotecas): conforme você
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

/* ---------- montagem do corredor ---------- */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";   // sempre começa na entrada
scrollTo(0, 0);
const stage = $("stage"), world = $("world"), trilho = $("trilho");
const VEL = 1.5;          // unidades do corredor andadas por pixel rolado
const LONGE = 4600;       // a partir daqui some na névoa
const SEG = 700;          // tamanho de cada pedaço de parede/chão/teto
const VAO = 760;          // espaço mínimo entre duas mensagens penduradas
const GIRO = 68;          // ângulo dos quadros (90 = colado na parede)
// quanto a névoa cobre um ponto à distância r da câmera (0 = nada, 1 = tudo)
const nevoa = r => { const t = clamp((-r - 900) / (LONGE - 1200), 0, 1); return t * t * (3 - 2 * t); };
let P, W, H, camMax = 0, objs = [], pelicula;

const el = (cls, html) => { const d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; return d; };
function por(node, x, y, z, rot, tipo, ancora, len) {
  node.style.transform = `translate3d(${x}px,${y}px,${z}px) ${rot || ""} ${ancora || "translate(-50%,-50%)"}`;
  world.appendChild(node);
  objs.push({ node, z, tipo: tipo || "obj", len: len || 0, vis: true, op: 1, luz: 1 });
}

function quadroHTML(m) {
  if (m.tipo === "vazio") return `<div class="vazio">Espaço para<br>uma foto</div>`;
  if (m.tipo === "video") return (m.capa ? `<img src="${m.capa}" alt="">` : `<video muted playsinline preload="metadata" src="${m.src}#t=0.8"></video>`) + `<span class="play"><span>▶</span></span>`;
  return `<img src="${m.src}" alt="Foto" decoding="async">`;
}

function montar() {
  const w = innerWidth, h = innerHeight, celular = w < 720;
  P = Math.round(clamp(h * 1.05, 560, 1000));
  W = Math.round(clamp(w * 1.15, 560, 1700));
  H = Math.round(clamp(h * 1.08, 620, 1100));
  const S = Math.round(Math.max(clamp(W * .36, 330, 560), notas.length * VAO / naParede.length));   // distância entre itens da parede
  const FH = Math.round(H * (celular ? .34 : .38));            // altura das fotos
  stage.style.perspective = P + "px";
  world.innerHTML = ""; objs = [];

  /* entrada: nome do formando, flutuando na boca do corredor */
  const info = [C.turma, C.faculdade, C.data].filter(Boolean).map(esc).join("  ·  ");
  const nums = (C.numeros || []).map(n => `<div><b data-alvo="${Number(n.valor) || 0}" data-mais="${n.mais ? 1 : 0}">0</b><span>${esc(n.texto || "")}</span></div>`).join("");
  const ent = el("entrada", `<div class="eyebrow">${esc(T.capaFrase || "")}</div><h2 class="serif">${esc(nome)}</h2>` +
    `<div class="cover-badge"><svg><use href="#capelo"/></svg><span>${esc(C.curso || "")}</span></div><p>${info}</p>` + (nums ? `<div class="nums">${nums}</div>` : ""));
  ent.style.setProperty("--ew", Math.min(820, w - 40) + "px");
  por(ent, 0, 0, 0, "", "perto");

  /* paredes: quadros alternando esquerda/direita, levemente virados para quem vem andando */
  const Z0 = -Math.round(P * .55 + 520);
  naParede.forEach((it, i) => {
    const z = Z0 - i * S, lado = i % 2 ? 1 : -1, y = -H * .03;
    // luz e sombra são pintadas NA parede (num plano só dela), para não cortar o teto nem o quadro
    const cl = el("clarao", `<i></i>`);
    cl.style.width = Math.round(Math.min(S * 1.5, H)) + "px"; cl.style.height = Math.round(H * .86) + "px";
    cl.style.setProperty("--sh", FH + 40 + "px");
    por(cl, lado * (W / 2 - 2), y, z, `rotateY(${-lado * 90}deg)`, "luz");

    const n = el("obra", `<div class="lampada"></div><button class="quadro" aria-label="Abrir foto"><div class="pp">${quadroHTML(it)}</div></button>` + (it.leg ? `<div class="etiqueta">${esc(it.leg)}</div>` : ""));
    n.style.setProperty("--fh", FH + "px");
    if (it.lb != null) n.querySelector(".quadro").addEventListener("click", () => abrir(lb, it.lb));
    por(n, 0, y, z, "");
    // quanto mais larga a foto, mais o quadro se afasta, para a ponta não entrar na parede
    const encostar = () => {
      const lw = n.offsetWidth || FH, x = lado * (W / 2 - lw / 2 * Math.cos(GIRO * Math.PI / 180) - 12);
      n.style.transform = `translate3d(${x.toFixed(1)}px,${y}px,${z}px) rotateY(${-lado * GIRO}deg) translate(-50%,-50%)`;
      cl.style.setProperty("--sw", Math.round(lw * .8) + "px");
    };
    encostar();
    const m = n.querySelector("img,video");
    if (m) m.addEventListener(m.tagName === "IMG" ? "load" : "loadedmetadata", encostar);
  });
  const zFim = Z0 - naParede.length * S - Math.round(S * .4);

  /* mensagens penduradas no teto por fios: recados e capítulos, no meio do corredor */
  const CW = Math.round(clamp(w * .72, 270, 410)), FIO = Math.round(H * .14);
  const vao = (Z0 - zFim - S * 1.6) / Math.max(1, notas.length);   // a última fica antes da parede do fundo
  const FIOS = `<i class="fio e"></i><i class="fio d"></i>`;
  notas.forEach((nt, k) => {
    let dentro;
    if (nt.tipo === "capitulo") {
      const t = nt.t, ic = ICONES.includes(t.icone) ? t.icone : "dente";
      dentro = `<button class="placa">${FIOS}<span class="ic"><svg><use href="#${ic}"/></svg></span><span class="when">${esc(t.quando || "")}</span><strong>${esc(t.titulo || "")}</strong><p>${esc(t.texto || "")}</p></button>`;
    } else {
      const r = nt.r;
      dentro = `<button class="recado">${FIOS}` + (r.relacao ? `<span class="tag">${esc(r.relacao)}</span>` : "") +
        `<p>${esc(r.texto)}</p><b>— ${esc(r.de || "")}</b><span class="ler">toque para ler</span></button>`;
    }
    const n = el("pendurado", `<div class="balanco">${dentro}</div>`);
    n.style.setProperty("--cw", CW + "px");
    n.style.setProperty("--fio", FIO + "px");
    n.style.setProperty("--dl", (-k * 1.7) + "s");
    n.querySelector("button").addEventListener("click", () => abrir(notas, k));
    const lado = k % 2 ? 1 : -1;
    por(n, lado * W * (celular ? .12 : .2), -H / 2 + FIO, Math.round(Z0 - S * .7 - k * vao), "", "recado", "translate(-50%,0)");
  });

  /* parede do fundo: a foto da capa e o parabéns */
  const fundo = el("fundo", (capa ? `<div class="quadro"><div class="pp"><img src="${capa}" alt=""></div></div>` : "") +
    `<h2 class="serif">Parabéns, ${esc(nomeDr)}!</h2><div class="eyebrow">${esc(C.turma || "")}</div>`);
  fundo.style.width = W + 2 + "px"; fundo.style.height = H + 2 + "px";
  fundo.style.setProperty("--fh", Math.round(H * .46) + "px");
  por(fundo, 0, 0, zFim, "");

  /* paredes, chão e teto em pedaços */
  for (let z = P; z > zFim; z -= SEG) {
    const len = Math.min(SEG, z - zFim), zc = z - len / 2;
    const pe = () => { const d = el("parede"); d.style.width = len + 2 + "px"; d.style.height = H + "px"; return d; };
    por(pe(), -W / 2, 0, zc, "rotateY(90deg)", "piso", null, len);
    por(pe(), W / 2, 0, zc, "rotateY(-90deg)", "piso", null, len);
    const ch = el("chao"); ch.style.width = W + "px"; ch.style.height = len + 2 + "px";
    por(ch, 0, H / 2, zc, "rotateX(90deg)", "piso", null, len);
    const te = el("teto"); te.style.width = W + "px"; te.style.height = len + 2 + "px";
    por(te, 0, -H / 2, zc, "rotateX(-90deg)", "piso", null, len);
  }

  /* névoa: quatro películas contínuas rente às paredes, que andam junto com a câmera */
  const pel = el("pelicula"), K = 10, total = LONGE + SEG * 1.5, comp = total / K;   // passa do último pedaço visível
  const cores = Array.from({ length: 17 }, (_, i) => `rgba(12,6,8,${nevoa(-total * i / 16).toFixed(3)}) ${(i / 16 * 100).toFixed(2)}%`).join(",");
  const faixa = (larg, alt, x, y, giro, escala, rumo) => {
    const d = document.createElement("div");
    d.style.cssText = `width:${larg}px;height:${alt}px;background:linear-gradient(${rumo},${cores});transform:translate3d(${x}px,${y}px,${-total / 2}px) ${giro} ${escala} translate(-50%,-50%)`;
    pel.appendChild(d);
  };
  faixa(comp, H, -W / 2 + 5, 0, "rotateY(90deg)", `scaleX(${K})`, "to right");
  faixa(comp, H, W / 2 - 5, 0, "rotateY(-90deg)", `scaleX(${K})`, "to left");
  faixa(W, comp, 0, H / 2 - 5, "rotateX(90deg)", `scaleY(${K})`, "to top");
  faixa(W, comp, 0, -H / 2 + 5, "rotateX(-90deg)", `scaleY(${K})`, "to bottom");
  world.appendChild(pel); pelicula = pel;

  camMax = -zFim - Math.round(P * .45);
  trilho.style.height = Math.round(camMax / VEL + h) + "px";
  if (aberto) ent.querySelectorAll("[data-alvo]").forEach(b => b.textContent = Number(b.dataset.alvo).toLocaleString("pt-BR") + (b.dataset.mais === "1" ? "+" : ""));
}

/* ---------- câmera ---------- */
let cur = 0, lookX = 0, lookY = 0, alvoX = 0, alvoY = 0, aberto = false;
const bar = $("progress"), hud = $("hud");
if (matchMedia("(hover:hover)").matches && !calmo)
  addEventListener("mousemove", e => { alvoX = (e.clientX / innerWidth - .5) * 7; alvoY = (e.clientY / innerHeight - .5) * -4; }, { passive: true });

let tAnt = performance.now();
function andar(agora) {
  const dt = Math.min(1000, (agora || performance.now()) - tAnt); tAnt = agora || performance.now();
  const k = calmo ? 1 : 1 - Math.pow(1 - .085, dt / 16.7);   // suavidade igual em qualquer taxa de quadros
  const y = scrollY, alvo = clamp(y * VEL, 0, camMax);
  cur += (alvo - cur) * k;
  if (Math.abs(alvo - cur) < .05) cur = alvo;
  const kl = 1 - Math.pow(.95, dt / 16.7);
  lookX += (alvoX - lookX) * kl; lookY += (alvoY - lookY) * kl;
  const passo = calmo ? 0 : Math.sin(cur / 140) * Math.min(5, Math.abs(alvo - cur) * .04);   // balanço dos passos
  world.style.transform = `translateZ(${P}px) rotateX(${lookY.toFixed(3)}deg) rotateY(${lookX.toFixed(3)}deg) translateZ(${-P}px) translate3d(0,${passo.toFixed(2)}px,${cur.toFixed(1)}px)`;
  pelicula.style.transform = `translateZ(${(-cur).toFixed(1)}px)`;

  for (const o of objs) {
    const r = o.z + cur;                       // distância do objeto até a "tela" (positivo = já passou)
    let vis, op = 1, luz = 1;
    if (o.tipo === "piso") vis = r - o.len / 2 < P && r + o.len / 2 > -LONGE;      // quem escurece é a película
    else if (o.tipo === "luz") vis = r < P + H && r > -LONGE;
    else {
      vis = r < P * .9 && r > -LONGE;
      luz = Math.round((1 - nevoa(r)) * 50) / 50;                                    // escurece com a distância
      if (o.tipo === "perto") op = clamp(1 - (r - P * .12) / (P * .4), 0, 1);        // entrada
      if (o.tipo === "recado") op = clamp(1 - (r + P * .05) / (P * .35), 0, 1);      // some ao passar por ele
      if (op < .01) vis = false;
    }
    if (vis !== o.vis) { o.vis = vis; o.node.style.visibility = vis ? "" : "hidden"; }
    if (vis && Math.abs(op - o.op) > .01) { o.op = op; o.node.style.opacity = op.toFixed(3); }
    if (vis && luz !== o.luz) { o.luz = luz; o.node.style.filter = luz < 1 ? `brightness(${luz})` : ""; }
  }

  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? y / max * 100 : 0) + "%";
  hud.classList.toggle("some", y > 40 || !aberto);
  const passou = y - camMax / VEL;             // já rolou para a carta
  stage.style.opacity = (1 - clamp(passou / innerHeight, 0, 1) * .6).toFixed(3);
  requestAnimationFrame(andar);
}

montar();
requestAnimationFrame(andar);
let rt;
addEventListener("resize", () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    const frac = camMax ? clamp(scrollY * VEL / camMax, 0, 1) : 0, naCarta = scrollY > camMax / VEL;
    montar();
    if (!naCarta) { scrollTo(0, frac * camMax / VEL); cur = frac * camMax; }
  }, 200);
});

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
let CWd, CHd, parts = [], chuva = [];
const resize = () => { const d = devicePixelRatio || 1; CWd = innerWidth; CHd = innerHeight; cv.width = CWd * d; cv.height = CHd * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
resize(); addEventListener("resize", resize);
for (let i = 0; i < (calmo ? 0 : 30); i++) parts.push({ x: Math.random() * CWd, y: Math.random() * CHd, r: Math.random() * 1.5 + .4, v: Math.random() * .25 + .08, a: Math.random() * Math.PI * 2 });
const desenhar = () => {
  ctx.clearRect(0, 0, CWd, CHd);
  parts.forEach(p => {
    p.y -= p.v; p.a += .02; if (p.y < -10) { p.y = CHd + 10; p.x = Math.random() * CWd; }
    ctx.globalAlpha = .3 + Math.sin(p.a) * .2;
    ctx.fillStyle = "#f3dc9e"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  });
  chuva = chuva.filter(c => c.y < CHd + 60);
  chuva.forEach(c => {
    c.vy += .12; c.x += c.vx; c.y += c.vy; c.rot += c.vr;
    ctx.save(); ctx.globalAlpha = 1; ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    ctx.font = c.s + "px serif"; ctx.textAlign = "center"; ctx.fillText(c.e, 0, 0); ctx.restore();
  });
  requestAnimationFrame(desenhar);
};
requestAnimationFrame(desenhar);
const festa = () => {
  const emojis = ["🎓", "🦷", "✨", "❤️", "🎉"];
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
  world.querySelectorAll(".entrada [data-alvo]").forEach(contar);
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
function abrir(l, i) { lista = l; atual = i; mostrar(); box.classList.add("open"); }
const fechar = () => { box.classList.remove("open"); boxC.innerHTML = ""; };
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
