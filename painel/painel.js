"use strict";
const $ = (id) => document.getElementById(id);
let token = localStorage.getItem("painel-token") || "";
let conteudo = null;
function msg(texto, erro) { $("msg").textContent = texto; $("msg").className = erro ? "erro" : "ok"; }
async function api(rota, opcoes) {
  const r = await fetch("/api/" + rota, { headers: { "content-type": "application/json", authorization: "Bearer " + token }, ...opcoes });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.erro || "Erro " + r.status), { dados: d });
  return d;
}
async function iniciar() {
  const estado = await api("estado");
  if (!estado.configurado) {
    $("login-titulo").textContent = "Criar sua senha do painel";
    $("login-dica").textContent = "Primeiro acesso: escolha a senha que você vai usar para entrar (mínimo 8 caracteres). Guarde bem — ela é sua.";
    $("entrar").textContent = "Criar senha e entrar";
    $("tela-login").hidden = false;
    $("entrar").onclick = async () => {
      try { const d = await api("setup", { method: "POST", body: JSON.stringify({ senha: $("senha").value }) }); token = d.token; localStorage.setItem("painel-token", token); abrirAdmin(estado); }
      catch (e) { msg(e.message, true); }
    };
    return;
  }
  if (token) { try { await carregar(); return abrirAdmin(estado); } catch { token = ""; localStorage.removeItem("painel-token"); } }
  $("login-dica").textContent = "Digite sua senha do painel.";
  if (estado.dois_fatores) $("campo-2fa").hidden = false;
  $("tela-login").hidden = false;
  $("entrar").onclick = async () => {
    try {
      const d = await api("login", { method: "POST", body: JSON.stringify({ senha: $("senha").value, codigo: $("codigo").value }) });
      token = d.token; localStorage.setItem("painel-token", token); abrirAdmin(estado);
    } catch (e) { if (e.dados && e.dados.precisa_2fa) $("campo-2fa").hidden = false; msg(e.message, true); }
  };
}
async function carregar() {
  const d = await api("content");
  conteudo = d.vazio ? await (await fetch("/data/content.json")).json() : d;
}
function campoLink(link, i) {
  const div = document.createElement("div"); div.className = "link-item";
  div.innerHTML = "<strong>Link " + (i + 1) + "</strong>";
  const mk = (rotulo, valor, tipo) => {
    const l = document.createElement("label"); l.textContent = rotulo;
    const inp = document.createElement("input"); inp.value = valor || ""; if (tipo) inp.type = tipo;
    div.append(l, inp); return inp;
  };
  const titulo = mk("Título", link.titulo);
  const descricao = mk("Descrição", link.descricao);
  const url = mk("Endereço (https://...)", link.url, "url");   const imagem = mk("Imagem (URL https, opcional — substitui o ícone)", link.imagem, "url");
  const icone = document.createElement("select");
  ["whatsapp","shopee","amazon","mercadolivre","instagram","telegram","youtube","site","outro"].forEach(v => {
    const o = document.createElement("option"); o.value = v; o.textContent = v; if (v === link.icone) o.selected = true; icone.append(o);
  });
  const li = document.createElement("label"); li.textContent = "Ícone"; div.append(li, icone);
  const checks = document.createElement("div");
  const mkCheck = (rotulo, valor) => {
    const l = document.createElement("label"); l.className = "check";
    const c = document.createElement("input"); c.type = "checkbox"; c.checked = !!valor;
    l.append(c, document.createTextNode(rotulo)); checks.append(l); return c;
  };
  const ativo = mkCheck("Ativo", link.ativo);
  const destaque = mkCheck("Destaque", link.destaque);
  const emBreve = mkCheck("Mostrar “em breve” se inativo", link.mostrar_em_breve);
  const publi = mkCheck("#publi (afiliado)", link.publi);
  div.append(checks);
  const remover = document.createElement("button"); remover.type = "button"; remover.className = "perigo"; remover.textContent = "Remover link";
  remover.onclick = () => div.remove();
  div.append(remover);
  div._ler = () => ({ titulo: titulo.value, descricao: descricao.value, url: url.value, icone: icone.value, ativo: ativo.checked, destaque: destaque.checked, mostrar_em_breve: emBreve.checked, publi: publi.checked, imagem: imagem.value.trim() || "" });
  return div;
}
async function abrirAdmin(estado) {
  if (!conteudo) await carregar();
  $("tela-login").hidden = true; $("tela-admin").hidden = false;
  const p = conteudo.perfil || {};
  $("p-nome").value = p.nome || ""; $("p-cidade").value = p.cidade || ""; $("p-selo").value = p.selo || "";
  $("p-bio").value = p.bio || ""; $("p-qr").checked = p.mostrar_qr !== false;
  $("links").innerHTML = "";
  (conteudo.links || []).forEach((l, i) => $("links").append(campoLink(l, i)));
  const m = conteudo.musica || {};
  $("m-ativo").checked = !!m.ativo; $("m-titulo").value = m.titulo || "Música do momento";
  $("m-volume").value = m.volume ?? 70; $("m-repetir").checked = m.repetir !== false; $("m-automatico").checked = m.automatico !== false;
  $("m-lista").value = (m.musicas || []).map(x => x.titulo + " | " + x.url).join("\n");
  const dois = estado && estado.dois_fatores;
  $("estado-2fa").textContent = dois ? "2FA ATIVADO ✅ — login pede senha + código do app." : "2FA desativado. Ative para proteger o painel com código no celular.";
  $("ativar-2fa").hidden = !!dois; $("desativar-2fa").hidden = !dois;
  msg("Bem-vindo, Leandro! Edite e clique em Salvar e publicar.");
}
$("add-link").onclick = () => $("links").append(campoLink({ titulo: "", descricao: "", url: "", icone: "outro", ativo: true }, $("links").children.length));
$("salvar").onclick = async () => {
  try {
    conteudo.perfil = { ...conteudo.perfil, nome: $("p-nome").value, cidade: $("p-cidade").value, selo: $("p-selo").value, bio: $("p-bio").value, mostrar_qr: $("p-qr").checked };
    conteudo.links = [...$("links").children].map(d => d._ler()).map(l => {
      let u = (l.url || "").trim();
      if (u && !/^https:\/\//i.test(u)) u = "https://" + u.replace(/^http:\/\//i, "");
      // Causa raiz do "não salvou a URL": link com endereço mas "Ativo" desmarcado
      // continuava "em breve" e parecia não salvo. Com URL, ativa sozinho.
      return { ...l, url: u, ativo: u ? true : l.ativo, mostrar_em_breve: u ? false : l.mostrar_em_breve };
    });
    conteudo.musica = { ativo: $("m-ativo").checked, titulo: $("m-titulo").value, volume: Number($("m-volume").value) || 70, repetir: $("m-repetir").checked, automatico: $("m-automatico").checked,
      musicas: $("m-lista").value.split("\n").map(l => l.trim()).filter(Boolean).map(l => {
        if (!l.includes("|")) return { titulo: "Música do momento", url: l };
        const [t, u] = l.split("|").map(s => (s || "").trim()); return { titulo: t, url: u };
      }) };
    await api("content", { method: "PUT", body: JSON.stringify(conteudo) });
    msg("Salvo e publicado ✅ " + conteudo.links.filter(l => l.url).length + " link(s) com endereço ativo(s). Recarregue a página para ver.");
  } catch (e) { msg(e.message, true); }
};
$("iniciar-2fa").onclick = async () => {
  try { const d = await api("2fa/iniciar", { method: "POST", body: "{}" }); $("segredo-2fa").textContent = d.segredo; $("passo-2fa").hidden = false; }
  catch (e) { msg(e.message, true); }
};
$("confirmar-2fa").onclick = async () => {
  try { await api("2fa/confirmar", { method: "POST", body: JSON.stringify({ codigo: $("codigo-2fa").value }) }); msg("2FA ativado ✅"); iniciar(); }
  catch (e) { msg(e.message, true); }
};
$("btn-desativar-2fa").onclick = async () => {
  try { await api("2fa/desativar", { method: "POST", body: JSON.stringify({ senha: $("senha-desativar").value }) }); msg("2FA desativado."); iniciar(); }
  catch (e) { msg(e.message, true); }
};
$("trocar-senha").onclick = async () => {
  try { const d = await api("senha", { method: "POST", body: JSON.stringify({ atual: $("senha-atual").value, nova: $("senha-nova").value }) }); token = d.token; localStorage.setItem("painel-token", token); msg("Senha trocada ✅"); }
  catch (e) { msg(e.message, true); }
};
$("sair").onclick = () => { localStorage.removeItem("painel-token"); location.reload(); };
iniciar().catch(e => msg(e.message, true));
