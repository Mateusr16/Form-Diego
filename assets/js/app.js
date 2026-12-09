/* =====================================================================
   CÓDIGO DA PÁGINA — faz tudo funcionar. Você não edita aqui.
   Lê config.js (textos) + assets/js/galeria.js (lista de arquivos).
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
const PASTA = { fotos: "assets/fotos/", video: "assets/video/", musica: "assets/musica/", capa: "assets/capa/" };
const DENTE = '<svg><use href="#dente"/></svg>';

/* ---------- textos ---------- */
const nome = C.formando || "Formando";
const nomeDr = (C.tratamento ? C.tratamento + " " : "") + nome;
document.title = `${nomeDr} — Memórias da formatura`;
setText("introEyebrow", T.abertura);
setText("introNome", nomeDr);
setText("introCurso", C.curso);
setText("openBtn", T.botaoAbrir);
if (C.deQuem) setText("introFrom", "com carinho, de " + C.deQuem);
setText("coverFrase", T.capaFrase);
setText("coverNome", nome);
setText("coverCurso", C.curso);
$("coverInfo").textContent = [C.turma, C.faculdade, C.data].filter(Boolean).join("  ·  ");
setText("cueText", T.capaRolar);
setText("tempoTitulo", T.tempoTitulo);
setText("tempoSub", T.tempoSub);
setText("fotosTitulo", T.fotosTitulo);
setText("fotosSub", T.fotosSub);
setText("videosTitulo", T.videosTitulo);
setText("recadosTitulo", T.recadosTitulo);
setText("cartaTitulo", T.cartaTitulo);
setText("assinatura", C.assinatura);
setText("cartaData", C.data);
$("cartaTexto").innerHTML = (C.carta || []).map(p => `<p>${esc(p)}</p>`).join("");
$("footer").innerHTML = `${esc(T.rodape || "feito com carinho")} · <strong>${esc(nomeDr)}</strong> · ${esc(C.turma || "")}`;

/* ---------- números ---------- */
const numeros = C.numeros || [];
if (!numeros.length) $("numeros").classList.add("hide");
$("numGrid").innerHTML = numeros.map((n, i) =>
  `<div class="num reveal" style="--d:${i * .1}s"><b data-alvo="${Number(n.valor) || 0}" data-mais="${n.mais ? 1 : 0}">0</b><span>${esc(n.texto || "")}</span></div>`
).join("");
const contar = el => {
  const alvo = +el.dataset.alvo, mais = el.dataset.mais === "1", t0 = performance.now(), dur = 1600;
  const passo = t => {
    const k = Math.min(1, (t - t0) / dur), v = Math.round(alvo * (1 - Math.pow(1 - k, 3)));
    el.textContent = v.toLocaleString("pt-BR") + (mais && k === 1 ? "+" : "");
    if (k < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
};

/* ---------- fotos ---------- */
const fotos = [];
Object.keys(G.fotos || {}).forEach(cat => (G.fotos[cat] || []).forEach(f => fotos.push({ src: caminho(PASTA.fotos, cat, f), cat, arq: f })));
const nomeCat = c => (C.nomesCategorias || {})[c] || c.replace(/^\d+[-_]/, "").replace(/[-_]+/g, " ").replace(/^./, m => m.toUpperCase());

/* ---------- linha do tempo ---------- */
const lb = [];   // itens que abrem no lightbox: {tipo, src}
const tl = C.linhaDoTempo || [];
if (!tl.length) $("jornada").classList.add("hide");
const ICONES_TL = ["dente", "espelho", "sonda", "escova", "capelo"];
$("tl").innerHTML = tl.map((m, i) => {
  const ic = ICONES_TL.includes(m.icone) ? m.icone : "dente";
  let img = "";
  if (m.foto) {
    const partes = String(m.foto).split("/");
    const src = caminho(PASTA.fotos, ...partes);
    img = `<img loading="lazy" src="${src}" alt="${esc(m.titulo || "")}" data-lb="${lb.length}">`;
    lb.push({ tipo: "foto", src });
  }
  return `<li class="reveal"><span class="dot"><svg><use href="#${ic}"/></svg></span><div class="when">${esc(m.quando || "")}</div>` +
         `<h3>${esc(m.titulo || "")}</h3><p>${esc(m.texto || "")}</p>${img}</li>`;
}).join("");

/* ---------- galeria ---------- */
const grid = $("photoGrid");
if (fotos.length) {
  fotos.forEach(p => {
    const idx = lb.length; lb.push({ tipo: "foto", src: p.src });
    const b = document.createElement("button");
    b.className = "photo reveal"; b.dataset.cat = p.cat;
    const legenda = (C.legendas || {})[p.cat + "/" + p.arq];
    b.innerHTML = `<img loading="lazy" src="${p.src}" alt="Foto">` + (legenda ? `<span class="legenda">${esc(legenda)}</span>` : "");
    b.addEventListener("click", () => abrir(idx));
    grid.appendChild(b);
  });
} else {
  // ainda sem fotos: espaços reservados (nada de fotos de exemplo da internet)
  const rs = ["4/5", "1/1", "3/4", "4/3", "4/5", "1/1"];
  grid.innerHTML = rs.map((r, i) => `<div class="photo vazio reveal" style="--r:${r};--d:${(i % 3) * .1}s"><div>${DENTE}Espaço para uma foto</div></div>`).join("");
  $("galNote").textContent = "Coloque as fotos nas pastas de assets/fotos e dê dois cliques em atualizar-galeria.bat.";
}
if (!$("galNote").textContent) $("galNote").classList.add("hide");

const cats = [...new Set(fotos.map(p => p.cat))];
const filters = $("filters");
if (cats.length < 2) filters.classList.add("hide");
else [["all", T.todos || "Todas"], ...cats.map(c => [c, nomeCat(c)])].forEach(([val, txt], i) => {
  const btn = document.createElement("button");
  btn.className = "filter" + (i ? "" : " active"); btn.textContent = txt;
  btn.addEventListener("click", () => {
    filters.querySelectorAll(".filter").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    grid.querySelectorAll(".photo").forEach(el => {
      const ok = val === "all" || el.dataset.cat === val;
      el.style.display = ok ? "block" : "none";
      if (ok) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
    });
  });
  filters.appendChild(btn);
});

/* ---------- vídeos ---------- */
const videos = (G.videos || []).map(v => ({ src: caminho(PASTA.video, v.arquivo), capa: v.capa ? caminho(PASTA.video, v.capa) : null }));
if (!videos.length) $("filmes").classList.add("hide");
videos.forEach((v, i) => {
  const idx = lb.length; lb.push({ tipo: "video", src: v.src });
  const b = document.createElement("button");
  b.className = "video-card reveal"; b.style.setProperty("--d", (i % 3) * .12 + "s");
  b.innerHTML = (v.capa ? `<img class="cm" loading="lazy" src="${v.capa}" alt="">` : `<video class="cm" muted playsinline preload="metadata" src="${v.src}#t=0.8"></video>`) +
                `<span class="play"><span>▶</span></span>`;
  b.addEventListener("click", () => abrir(idx));
  $("videoGrid").appendChild(b);
});

/* ---------- recados ---------- */
const recados = C.recados || [];
if (!recados.length) $("recados").classList.add("hide");
$("noteGrid").innerHTML = recados.map((r, i) =>
  `<div class="note reveal" style="--rot:${[-1.4, 1, -.6, 1.3][i % 4]}deg;--d:${(i % 3) * .1}s">${r.relacao ? `<span class="tag">${esc(r.relacao)}</span>` : ""}<p>${esc(r.texto || "")}</p><b>— ${esc(r.de || "")}</b></div>`
).join("");

/* ---------- capa ---------- */
const capa = G.capa ? caminho(PASTA.capa, G.capa) : (fotos[0] ? fotos[0].src : null);
if (capa) {
  // endereço completo: url() relativa dentro de variável CSS seria procurada em assets/css/
  const url = `url("${new URL(capa, document.baseURI).href}")`;
  $("coverBg").style.setProperty("--capa", url);
  $("introBg").style.setProperty("--img", url);
}

/* ---------- efeitos de rolagem ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("show");
  e.target.querySelectorAll("[data-alvo]").forEach(contar);
  io.unobserve(e.target);
}), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

const par = $("coverPar"), bar = $("progress");
let tick = false;
addEventListener("scroll", () => {
  if (tick) return; tick = true;
  requestAnimationFrame(() => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (y < innerHeight * 1.3) par.style.transform = `translate3d(0,${y * .22}px,0)`;
    bar.style.width = (max > 0 ? y / max * 100 : 0) + "%";
    tick = false;
  });
}, { passive: true });

/* ---------- brilhos flutuantes + chuva de capelos ---------- */
const cv = $("brilho"), ctx = cv.getContext("2d");
let W, H, parts = [], chuva = [];
const resize = () => { const d = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
resize(); addEventListener("resize", resize);
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
for (let i = 0; i < (calmo ? 0 : 38); i++) parts.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .4, v: Math.random() * .25 + .08, a: Math.random() * Math.PI * 2 });
const desenhar = () => {
  ctx.clearRect(0, 0, W, H);
  parts.forEach(p => {
    p.y -= p.v; p.a += .02; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
    ctx.globalAlpha = .35 + Math.sin(p.a) * .25;
    ctx.fillStyle = "#f2dfe4"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  });
  chuva = chuva.filter(c => c.y < H + 60);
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
  for (let i = 0; i < 70; i++) chuva.push({ x: W / 2 + (Math.random() - .5) * 120, y: H * .7, vx: (Math.random() - .5) * 12, vy: -Math.random() * 13 - 6, rot: 0, vr: (Math.random() - .5) * .2, s: 18 + Math.random() * 18, e: emojis[i % emojis.length] });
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
  if (G.musica) audio.play().catch(() => {});
  setTimeout(festa, 700);
});
$("replayBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- lightbox ---------- */
const box = $("lightbox"), boxC = $("lightboxContent");
let atual = 0;
const mostrar = () => {
  const it = lb[atual];
  boxC.innerHTML = it.tipo === "video" ? `<video src="${it.src}" controls autoplay playsinline></video>` : `<img src="${it.src}" alt="">`;
  if (it.tipo === "video" && !audio.paused) audio.pause();
};
function abrir(i) { atual = i; mostrar(); box.classList.add("open"); }
const fechar = () => { box.classList.remove("open"); boxC.innerHTML = ""; };
const mover = d => { if (lb.length) { atual = (atual + d + lb.length) % lb.length; mostrar(); } };
$("tl").addEventListener("click", e => { const i = e.target.dataset && e.target.dataset.lb; if (i != null) abrir(+i); });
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
