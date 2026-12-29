"use strict";
/* Testes locais de segurança/dados. Rode: node tests/teste-seguranca.js */
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { urlSegura, fotoSegura, TEMAS_VALIDOS, ICONES_VALIDOS } = require("../assets/app.js");

let passaram = 0;
function ok(nome, fn) { fn(); passaram++; console.log("OK  " + nome); }

ok("https válido passa", () => assert.equal(urlSegura("https://instagram.com/leandrosouza9322"), "https://instagram.com/leandrosouza9322"));
ok("javascript: bloqueado", () => assert.equal(urlSegura("javascript:alert(1)"), null));
ok("data: bloqueado", () => assert.equal(urlSegura("data:text/html,<script>alert(1)</script>"), null));
ok("http: bloqueado (só https)", () => assert.equal(urlSegura("http://exemplo.com"), null));
ok("URL com usuário/senha bloqueada", () => assert.equal(urlSegura("https://user:pass@exemplo.com"), null));
ok("vazio/nulo bloqueados", () => { assert.equal(urlSegura(""), null); assert.equal(urlSegura(null), null); assert.equal(urlSegura(42), null); });
ok("foto local em assets/ passa", () => assert.equal(fotoSegura("/assets/uploads/foto.jpg"), "/assets/uploads/foto.jpg"));
ok("foto com ../ bloqueada", () => assert.equal(fotoSegura("assets/../segredo.txt"), null));
ok("foto data: bloqueada", () => assert.equal(fotoSegura("data:image/svg+xml,<svg onload=alert(1)>"), null));

const dados = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "content.json"), "utf8"));
ok("content.json válido e tema conhecido", () => assert.ok(TEMAS_VALIDOS.includes(dados.perfil.tema)));
ok("todos os ícones são preset válido", () => dados.links.forEach(l => assert.ok(ICONES_VALIDOS.includes(l.icone), l.icone)));
ok("nenhum link ativo sem https", () => dados.links.forEach(l => { if (l.ativo) assert.ok(urlSegura(l.url), l.titulo); }));
ok("pendentes sem href falso (url vazia e inativos)", () => {
  const pendentes = dados.links.filter(l => !l.ativo);
  assert.ok(pendentes.length >= 4);
  pendentes.forEach(l => assert.equal(l.url, ""));
});
ok("Instagram real ativo", () => {
  const ig = dados.links.find(l => l.icone === "instagram");
  assert.equal(ig.url, "https://instagram.com/leandrosouza9322");
  assert.equal(ig.ativo, true);
});
ok("aviso #publi presente", () => assert.ok(dados.rodape.aviso.includes("#publi")));

const app = fs.readFileSync(path.join(__dirname, "..", "assets", "app.js"), "utf8");
ok("renderização usa textContent (escape)", () => assert.ok(app.includes("textContent")));
ok("innerHTML só para ícones internos fixos", () => {
  const usos = app.match(/innerHTML/g) || [];
  assert.equal(usos.length, 1);
  assert.ok(app.includes("svg.innerHTML = ICONES[chave]"));
});

console.log("\n" + passaram + " testes passaram.");
