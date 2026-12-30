"use strict";
/* Página de links do Leandro — dados vêm de data/content.json (editável no /admin).
   Segurança: todo texto entra via textContent (sem HTML) e URL só https:. */

const TEMAS_VALIDOS = ["aurora"]; // paleta única aprovada pelo Leandro
const ICONES_VALIDOS = ["whatsapp", "shopee", "amazon", "mercadolivre", "instagram", "telegram", "youtube", "site", "outro"];

/* Ícones SVG próprios, simples e genéricos (sem logotipos de marcas). */
const ICONES = {
  whatsapp: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8.5 8.8c.3-.7 1.2-.7 1.5 0l.5 1.2c.1.4 0 .8-.3 1.1.8 1.4 1.9 2.5 3.3 3.3.3-.3.7-.4 1.1-.3l1.2.5c.7.3.7 1.2 0 1.5-3.9 1.9-9-3.4-7.3-7.3Z" fill="currentColor"/>',
  shopee: '<path d="M5.5 8h13l-1.1 12.5H6.6L5.5 8Z" fill="currentColor"/><path d="M9 10.5V6.8a3 3 0 0 1 6 0v3.7" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="17.6" text-anchor="middle" font-size="8.5" font-weight="800" fill="#EE4D2D" font-family="inherit">S</text>',
  amazon: '<text x="12" y="15.5" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor" font-family="inherit">a</text><path d="M4.5 17.5c4.8 2.6 10.2 2.6 14.2-.4" fill="none" stroke="#FF9900" stroke-width="2.1" stroke-linecap="round"/><path d="m17.2 15.4 2.1 1.4-2.4.7" fill="none" stroke="#FF9900" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  mercadolivre: '<circle cx="9" cy="20" r="1.6" fill="currentColor"/><circle cx="17" cy="20" r="1.6" fill="currentColor"/><path d="M3 4h2l2.4 11h10.2L20 8H7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="7" r="1.2" fill="currentColor"/>',
  telegram: '<path d="M21 4 3.5 11l5 2 2 6 3-4 5 4L21 4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  youtube: '<rect x="3" y="6" width="18" height="12" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m10.5 9.5 4.5 2.5-4.5 2.5v-5Z" fill="currentColor"/>',
  site: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17M12 3.5c2.5 2.3 3.7 5.2 3.7 8.5s-1.2 6.2-3.7 8.5c-2.5-2.3-3.7-5.2-3.7-8.5S9.5 5.8 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  outro: '<path d="M10.5 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 1 0-5.7-5.7l-1.5 1.5M13.5 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 1 0 5.7 5.7L12 17.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
};

function urlSegura(valor) {
  if (typeof valor !== "string") return null;
  const texto = valor.trim();
  if (!texto) return null;
  try {
    const url = new URL(texto);
    if (url.protocol !== "https:") return null; // bloqueia javascript:, data:, http: etc.
    if (url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}

function fotoSegura(valor) {
  if (typeof valor !== "string") return null;
  const texto = valor.trim();
  if (!texto) return null;
  if (/^\/?assets\/[A-Za-z0-9._\-/]+$/.test(texto) && !texto.includes("..")) return texto;
  return urlSegura(texto);
}

function textoSeguro(valor, limite) {
  return typeof valor === "string" ? valor.trim().slice(0, limite || 200) : "";
}

function iconeSvg(nome) {
  const chave = ICONES_VALIDOS.includes(nome) ? nome : "outro";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML = ICONES[chave]; // apenas ícones internos fixos, nunca dado do admin
  return svg;
}

function montarLink(link) {
  const titulo = textoSeguro(link.titulo, 80) || "Link";
  const descricao = textoSeguro(link.descricao, 120);
  const url = urlSegura(link.url);
  const clicavel = link.ativo === true && url !== null;

  const item = document.createElement(clicavel ? "a" : "div");
  item.className = "cartao" + (link.destaque ? " destaque" : "") + (clicavel ? "" : " em-breve");
  if (clicavel) {
    item.href = url;
    item.target = "_blank";
    item.rel = "noopener noreferrer" + (link.publi ? " sponsored" : "");
    item.setAttribute("aria-label", titulo + (descricao ? " — " + descricao : ""));
  } else {
    item.setAttribute("aria-disabled", "true");
  }

  const icone = document.createElement("span");
  icone.className = "icone icone-" + (ICONES_VALIDOS.includes(link.icone) ? link.icone : "outro");
  const miniatura = fotoSegura(link.imagem);
  if (miniatura) {
    const img = document.createElement("img");
    img.src = miniatura; img.alt = ""; img.loading = "lazy";
    img.onerror = () => { icone.textContent = ""; icone.appendChild(iconeSvg(link.icone)); };
    icone.appendChild(img);
  } else {
    icone.appendChild(iconeSvg(link.icone));
  }
  item.appendChild(icone);

  const textos = document.createElement("span");
  textos.className = "textos";
  const t = document.createElement("strong");
  t.textContent = titulo;
  textos.appendChild(t);
  if (descricao) {
    const d = document.createElement("small");
    d.textContent = descricao;
    textos.appendChild(d);
  }
  item.appendChild(textos);

  const selo = document.createElement("span");
  selo.className = "selo-link";
  selo.textContent = clicavel ? (link.publi ? "#publi" : "↗") : "em breve";
  item.appendChild(selo);
  return item;
}

function renderizar(dados) {
  const perfil = dados.perfil || {};
  const tema = TEMAS_VALIDOS.includes(perfil.tema) ? perfil.tema : TEMAS_VALIDOS[0];
  document.documentElement.dataset.tema = tema;
  const fundo = fotoSegura(perfil.fundo);
  if (fundo) document.getElementById("fundo").style.backgroundImage = "url(\"" + fundo.replace(/"/g, "") + "\")";
  aplicarPadraoFundo(perfil);
  document.getElementById("qr").hidden = perfil.mostrar_qr === false;

  document.getElementById("nome").textContent = textoSeguro(perfil.nome, 60) || "Leandro Souza";
  document.getElementById("bio").textContent = textoSeguro(perfil.bio, 160);
  document.getElementById("cidade").textContent = textoSeguro(perfil.cidade, 60);
  document.getElementById("selo").textContent = textoSeguro(perfil.selo, 40);
  document.title = (textoSeguro(perfil.nome, 60) || "Leandro Souza") + " — Ofertas e links";

  const avatar = document.getElementById("avatar");
  const foto = fotoSegura(perfil.foto);
  avatar.textContent = "";
  if (foto) {
    const img = document.createElement("img");
    img.src = foto;
    img.alt = "Foto de " + (textoSeguro(perfil.nome, 60) || "Leandro Souza");
    img.loading = "eager";
    img.onerror = () => { avatar.textContent = textoSeguro(perfil.iniciais, 3) || "LS"; };
    avatar.appendChild(img);
  } else {
    avatar.textContent = textoSeguro(perfil.iniciais, 3) || "LS";
  }

  const lista = document.getElementById("links");
  lista.textContent = "";
  const links = Array.isArray(dados.links) ? dados.links : [];
  let visiveis = 0;
  for (const link of links) {
    if (!link || typeof link !== "object") continue;
    const url = urlSegura(link.url);
    const ativo = link.ativo === true && url !== null;
    if (!ativo && link.mostrar_em_breve !== true) continue;
    const agora = Date.now();
    const inicio = link.mostrar_a_partir_de ? Date.parse(link.mostrar_a_partir_de) : NaN;
    const fim = link.mostrar_ate ? Date.parse(link.mostrar_ate) : NaN;
    if (!Number.isNaN(inicio) && agora < inicio) continue;
    if (!Number.isNaN(fim) && agora > fim) continue;
    const item = montarLink(link);
    item.style.setProperty("--i", visiveis);
    lista.appendChild(item);
    visiveis++;
  }
  if (!visiveis) {
    const vazio = document.createElement("p");
    vazio.className = "vazio";
    vazio.textContent = "Novos links em breve.";
    lista.appendChild(vazio);
  }

  document.getElementById("compartilhar").style.setProperty("--total", visiveis);
  prepararMusica(dados.musica || {});
  const rodape = dados.rodape || {};
  document.getElementById("aviso").textContent = textoSeguro(rodape.aviso, 300);
  document.getElementById("creditos").textContent = textoSeguro(rodape.creditos, 120);
}

async function iniciar() {
  const status = document.getElementById("status");
  try {
    let dados = null;
    try {
      const rApi = await fetch("/api/content", { cache: "no-cache" });
      if (rApi.ok) { const d = await rApi.json(); if (d && !d.vazio && d.perfil) dados = d; }
    } catch { /* sem API: usa o arquivo */ }
    if (!dados) {
      const resposta = await fetch("data/content.json", { cache: "no-cache" });
      if (!resposta.ok) throw new Error("HTTP " + resposta.status);
      dados = await resposta.json();
    }
    renderizar(dados);
    status.textContent = "";
  } catch (erro) {
    status.textContent = "Não foi possível carregar os links agora. Tente recarregar a página.";
  }
}

function compartilhar() {
  const dados = { title: document.title, text: "Ofertas e links do Leandro Souza", url: location.href };
  if (navigator.share) { navigator.share(dados).catch(() => {}); return; }
  const status = document.getElementById("status");
  if (navigator.clipboard) {
    navigator.clipboard.writeText(location.href)
      .then(() => { status.textContent = "Link copiado."; })
      .catch(() => { status.textContent = location.href; });
  } else { status.textContent = location.href; }
}

/* Reflexo de vidro que segue mouse/dedo nos cartões. */
function prepararReflexo() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lista = document.getElementById("links");
  let pendente = null;
  const aplicar = () => {
    if (!pendente) return;
    const { cartao, x, y } = pendente; pendente = null;
    const r = cartao.getBoundingClientRect();
    cartao.style.setProperty("--mx", ((x - r.left) / r.width * 100) + "%");
    cartao.style.setProperty("--my", ((y - r.top) / r.height * 100) + "%");
  };
  lista.addEventListener("pointermove", (e) => {
    const cartao = e.target.closest(".cartao");
    if (!cartao) return;
    pendente = { cartao, x: e.clientX, y: e.clientY };
    requestAnimationFrame(aplicar);
  }, { passive: true });
  lista.addEventListener("pointerdown", (e) => {
    const cartao = e.target.closest(".cartao");
    if (cartao) cartao.classList.add("tocando");
  }, { passive: true });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) =>
    lista.addEventListener(ev, () => lista.querySelectorAll(".tocando")
      .forEach((c) => c.classList.remove("tocando")), { passive: true }));
}

/* Música do YouTube configurável no painel: player visível, toca no toque
   (regra do navegador e dos termos do YouTube — nada de player escondido). */
function idYoutube(url) {
  try {
    const u = new URL(String(url || ""));
    if (!["www.youtube.com", "youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"].includes(u.hostname)) return null;
    const id = u.hostname === "youtu.be" ? u.pathname.slice(1)
      : (u.searchParams.get("v") || u.pathname.split("/").filter(Boolean).pop());
    return /^[A-Za-z0-9_-]{11}$/.test(id || "") ? id : null;
  } catch { return null; }
}
let musicaPreparada = false;
function prepararMusica(cfg) {
  if (musicaPreparada) return;
  const caixa = document.getElementById("musica");
  const lista = Array.isArray(cfg.musicas) ? cfg.musicas : [];
  // Aceita também música salva só com o link no campo título (painel antigo).
  const itens = lista.map((m) => {
    const bruto = String((m && m.url) || "");
    const id = idYoutube(bruto) || idYoutube(m && m.titulo);
    const titulo = idYoutube(m && m.titulo) ? "" : textoSeguro(m && m.titulo, 80);
    let audio = "", soundcloud = "";
    try {
      const u = new URL(bruto);
      if (u.protocol === "https:" && /\.(mp3|ogg|m4a|wav)(\?|$)/i.test(u.pathname + u.search)) audio = bruto;
      if (u.protocol === "https:" && /(^|\.)soundcloud\.com$/.test(u.hostname)) soundcloud = bruto;
    } catch {}
    return { titulo, id, audio, soundcloud };
  }).filter((m) => m.id || m.audio || m.soundcloud);
  if (cfg.ativo !== true || !itens.length) { caixa.hidden = true; return; }
  musicaPreparada = true;
  caixa.hidden = false;
  document.getElementById("musica-titulo").textContent = textoSeguro(cfg.titulo, 60) || itens[0].titulo || "Música do momento";
  if (itens[0].id) document.getElementById("musica-capa").src = "https://i.ytimg.com/vi/" + itens[0].id + "/hqdefault.jpg";
  const volume = Math.min(100, Math.max(0, Number(cfg.volume) || 70));
  const ids = itens.map((m) => m.id);
  const dica = document.getElementById("musica-dica");
  let player = null, somLigado = false;
  function criarPlayer(mudo) {
    const primeiro = itens[0];
    if (primeiro.audio || primeiro.soundcloud) {
      caixa.classList.add("so-audio");
      // Só áudio, sem vídeo: MP3 direto ou SoundCloud (barra de onda).
      if (primeiro.audio) {
        const a = document.createElement("audio");
        a.src = primeiro.audio; a.autoplay = true; a.muted = mudo; a.volume = 1;
        a.loop = !!cfg.repetir && itens.length === 1; a.controls = true;
        a.style.width = "100%";
        document.getElementById("musica-player").replaceChildren(a);
        player = a;
      } else {
        const f = document.createElement("iframe");
        f.src = "https://w.soundcloud.com/player/?" + new URLSearchParams({
          url: primeiro.soundcloud, auto_play: "true", visual: "false",
          hide_related: "true", show_comments: "false", show_user: "false" });
        f.title = "Player de música do SoundCloud";
        f.allow = "autoplay"; f.width = "100%"; f.height = "80"; f.style.border = "0";
        document.getElementById("musica-player").replaceChildren(f);
        player = f;
        // Playlist: ao terminar uma faixa, carrega a próxima (e repete).
        const scItens = itens.filter((m) => m.soundcloud);
        if (scItens.length >= 1) {
          let atual = 0;
          const caixaLs = document.getElementById("player-ls");
          caixaLs.hidden = false;
          const btnPlay = document.getElementById("pls-play");
          const tituloLs = document.getElementById("pls-titulo");
          const dicaLs = document.getElementById("pls-dica");
          const progLs = document.getElementById("pls-progresso");
          const nomes = scItens.map((m) => m.titulo || "Música — Era");
          tituloLs.textContent = nomes[0];
          const api = document.createElement("script");
          api.src = "https://w.soundcloud.com/player/api.js";
          api.onload = () => {
            const widget = window.SC.Widget(f);
            let tocando = false;
            // Systematic: som automático é bloqueado p/ visitante novo;
            // entra tocando mudo e o 1º toque liga o volume no máximo.
            const tocar = () => { widget.setVolume(0); widget.play(); };
            const ligarVolume = () => { widget.setVolume(100); widget.play(); };
            ["pointerdown","touchstart","keydown"].forEach((ev) =>
              window.addEventListener(ev, ligarVolume, { once: true, passive: true }));
            widget.bind(window.SC.Widget.Events.READY, tocar);
            ["pointerdown","touchstart","keydown"].forEach((ev) =>
              window.addEventListener(ev, tocar, { once: true, passive: true }));
            widget.bind(window.SC.Widget.Events.PLAY, () => {
              tocando = true; btnPlay.textContent = "⏸"; dicaLs.textContent = "Tocando agora · playlist Era";
            });
            widget.bind(window.SC.Widget.Events.PAUSE, () => {
              tocando = false; btnPlay.textContent = "▶"; dicaLs.textContent = "Pausado · toque para ouvir";
            });
            widget.bind(window.SC.Widget.Events.PLAY_PROGRESS, (e) => {
              progLs.style.width = Math.round((e.relativePosition || 0) * 100) + "%";
            });
            btnPlay.onclick = () => (tocando ? widget.pause() : widget.play());
            document.getElementById("pls-proxima").onclick = () => {
              atual = (atual + 1) % scItens.length;
              tituloLs.textContent = nomes[atual]; progLs.style.width = "0";
              widget.load(scItens[atual].soundcloud, { auto_play: true, visual: false,
                hide_related: true, show_comments: false, show_user: false });
            };
            widget.bind(window.SC.Widget.Events.FINISH, () => {
              atual = (atual + 1) % scItens.length;
              if (atual === 0 && !cfg.repetir) return;
              tituloLs.textContent = nomes[atual]; progLs.style.width = "0";
              widget.load(scItens[atual].soundcloud, { auto_play: true, visual: false,
                hide_related: true, show_comments: false, show_user: false });
            });
          };
          document.head.appendChild(api);
        }
      }
      caixa.classList.add("tocando");
      return;
    }
    const params = new URLSearchParams({ autoplay: "1", playsinline: "1", rel: "0", enablejsapi: "1" });
    if (mudo) params.set("mute", "1");
    if (cfg.repetir) { params.set("loop", "1"); params.set("playlist", ids.join(",")); }
    else if (ids.length > 1) params.set("playlist", ids.slice(1).join(","));
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + ids[0] + "?" + params;
    f.title = "Player de música do YouTube";
    f.allow = "autoplay; encrypted-media; picture-in-picture";
    f.allowFullscreen = true;
    document.getElementById("musica-player").replaceChildren(f);
    player = f;
    caixa.classList.add("tocando");
  }
  function ligarSom() {
    if (somLigado || !player) return;
    somLigado = true;
    if (player.tagName === "AUDIO") { player.muted = false; player.volume = 1; player.play().catch(() => {}); dica.textContent = "Tocando agora"; return; }
    // Handshake da API do YouTube: sem o "listening" antes, os comandos
    // são ignorados e o player para em vez de desmutar.
    const alvo = "https://www.youtube-nocookie.com";
    const enviar = (func, args) => player.contentWindow.postMessage(
      JSON.stringify({ event: "command", func, args }), alvo);
    player.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), alvo);
    setTimeout(() => { enviar("unMute", []); enviar("setVolume", [100]); enviar("playVideo", []); }, 350);
    dica.textContent = "Tocando agora";
  }
  // Automático ao entrar: o navegador só libera som automático para quem já
  // interagiu com o site/app instalado; para visitante novo, a música já
  // entra tocando (muda) e o primeiro toque em qualquer lugar liga o som.
  if (cfg.automatico !== false) {
    criarPlayer(true);
    dica.textContent = "Tocando · toque em qualquer lugar para ligar o som";
    ["pointerdown", "touchstart", "keydown"].forEach((ev) =>
      window.addEventListener(ev, ligarSom, { once: true, passive: true }));
  }
  document.getElementById("musica-play").addEventListener("click", () => {
    if (!player) { criarPlayer(false); somLigado = true; dica.textContent = "Tocando agora"; }
    else ligarSom();
  });
}

/* Regulador de fundo: mesma foto, de noite a dia (brilho/cor/véu). */
const REG_PADRAO = { brilho: 100, cor: 0, veu: 0 };
function aplicarRegulagem(r) {
  const raiz = document.documentElement.style;
  raiz.setProperty("--fundo-brilho", (r.brilho / 100).toFixed(2));
  raiz.setProperty("--fundo-cor", r.cor + "deg");
  raiz.setProperty("--fundo-veu", (r.veu / 100).toFixed(2));
  document.getElementById("reg-brilho").value = r.brilho;
  document.getElementById("reg-cor").value = r.cor;
  document.getElementById("reg-veu").value = r.veu;
  document.getElementById("reg-brilho-valor").textContent = r.brilho + "%";
  document.getElementById("reg-cor-valor").textContent = r.cor + "°";
  document.getElementById("reg-veu-valor").textContent = r.veu + "%";
}
function regulagemSalva() {
  try { return { ...REG_PADRAO, ...JSON.parse(localStorage.getItem("regulagem-fundo-ofertas") || "{}") }; }
  catch { return { ...REG_PADRAO }; }
}
function aplicarPadraoFundo(perfil) {
  if (localStorage.getItem("regulagem-fundo-ofertas")) return; // escolha da pessoa neste aparelho vence
  const r = { ...REG_PADRAO };
  if (Number(perfil.brilho_fundo)) r.brilho = Math.min(190, Math.max(60, Number(perfil.brilho_fundo)));
  if (Number.isFinite(Number(perfil.veu_fundo)) && perfil.veu_fundo !== undefined && perfil.veu_fundo !== "") r.veu = Math.min(70, Math.max(0, Number(perfil.veu_fundo)));
  aplicarRegulagem(r);
}
function prepararRegulador() {
  aplicarRegulagem(regulagemSalva());
  const caixa = document.getElementById("regulador");
  document.getElementById("regular-abrir").addEventListener("click", () => { caixa.hidden = !caixa.hidden; });
  document.getElementById("reg-fechar").addEventListener("click", () => { caixa.hidden = true; });
  const ler = () => ({
    brilho: Number(document.getElementById("reg-brilho").value),
    cor: Number(document.getElementById("reg-cor").value),
    veu: Number(document.getElementById("reg-veu").value)
  });
  ["reg-brilho", "reg-cor", "reg-veu"].forEach((id) =>
    document.getElementById(id).addEventListener("input", () => {
      const r = ler(); aplicarRegulagem(r);
      localStorage.setItem("regulagem-fundo-ofertas", JSON.stringify(r));
    }));
  const preset = (r) => { aplicarRegulagem(r); localStorage.setItem("regulagem-fundo-ofertas", JSON.stringify(r)); };
  document.getElementById("reg-noite").addEventListener("click", () => preset({ brilho: 85, cor: 0, veu: 38 }));
  document.getElementById("reg-entardecer").addEventListener("click", () => preset({ brilho: 125, cor: -12, veu: 18 }));
  document.getElementById("reg-dia").addEventListener("click", () => preset({ brilho: 175, cor: -22, veu: 4 }));
}

/* PWA: registra o service worker e pergunta se quer instalar o app. */
let conviteInstalacao = null;
function prepararPwa() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  const caixa = document.getElementById("instalar");
  const jaInstalado = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const dispensado = Number(localStorage.getItem("instalar-dispensado") || 0);
  const podePerguntar = !jaInstalado && Date.now() - dispensado > 7 * 24 * 3600 * 1000;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    conviteInstalacao = e;
    if (podePerguntar) caixa.hidden = false;
  });
  const ehIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (ehIos && podePerguntar) {
    caixa.querySelector("span").textContent = "No iPhone: toque em Compartilhar e depois em \u201cAdicionar à Tela de Início\u201d.";
    document.getElementById("instalar-sim").textContent = "Entendi";
    caixa.hidden = false;
  }
  document.getElementById("instalar-sim").addEventListener("click", async () => {
    caixa.hidden = true;
    if (!conviteInstalacao) return;
    conviteInstalacao.prompt();
    await conviteInstalacao.userChoice.catch(() => {});
    conviteInstalacao = null;
  });
  document.getElementById("instalar-nao").addEventListener("click", () => {
    caixa.hidden = true;
    localStorage.setItem("instalar-dispensado", String(Date.now()));
  });
  window.addEventListener("appinstalled", () => { caixa.hidden = true; });
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("compartilhar").addEventListener("click", compartilhar);
    iniciar();
    prepararPwa();
    prepararReflexo();
    prepararRegulador();
  });
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { urlSegura, fotoSegura, textoSeguro, idYoutube, TEMAS_VALIDOS, ICONES_VALIDOS };
}
