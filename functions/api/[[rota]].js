
// Admin próprio do Leandro: senha (PBKDF2) + 2FA TOTP, sessão assinada.
// Armazenamento: KV (binding LINKS_KV). Sem segredo no código.
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
async function pbkdf2(senha, saltB64) {
  const key = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unb64(saltB64), iterations: 120000 }, key, 256);
  return b64(bits);
}
async function hmac(segredo, texto) {
  const key = await crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, enc.encode(texto)));
}
function igual(a, b) { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function segredoTotp() { const r = crypto.getRandomValues(new Uint8Array(20)); let s = ""; for (const x of r) s += B32[x % 32]; return s; }
function b32decode(s) {
  let bits = 0, valor = 0; const out = [];
  for (const c of s.replace(/=+$/, "").toUpperCase()) { valor = (valor << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((valor >>> (bits - 8)) & 255); bits -= 8; } }
  return new Uint8Array(out);
}
async function totpValido(segredo, codigo) {
  if (!/^\d{6}$/.test(codigo || "")) return false;
  const key = await crypto.subtle.importKey("raw", b32decode(segredo), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const agora = Math.floor(Date.now() / 30000);
  for (const passo of [agora - 1, agora, agora + 1]) {
    const msg = new Uint8Array(8); let n = passo;
    for (let i = 7; i >= 0; i--) { msg[i] = n & 255; n = Math.floor(n / 256); }
    const hash = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
    const off = hash[19] & 15;
    const num = ((hash[off] & 127) << 24) | (hash[off + 1] << 16) | (hash[off + 2] << 8) | hash[off + 3];
    if (String(num % 1000000).padStart(6, "0") === codigo) return true;
  }
  return false;
}
async function sessao(kv) {
  let segredo = await kv.get("segredo_sessao");
  if (!segredo) { segredo = b64(crypto.getRandomValues(new Uint8Array(32))); await kv.put("segredo_sessao", segredo); }
  const exp = Date.now() + 7 * 24 * 3600 * 1000;
  return exp + "." + await hmac(segredo, String(exp));
}
async function autenticado(req, kv) {
  const token = (req.headers.get("authorization") || "").replace("Bearer ", "");
  const [exp, assinatura] = token.split(".");
  if (!exp || Number(exp) < Date.now()) return false;
  const segredo = await kv.get("segredo_sessao");
  return !!segredo && igual(assinatura, await hmac(segredo, exp));
}
export async function onRequest(context) {
  const { request, env } = context;
  const kv = env.LINKS_KV;
  if (!kv) return json({ erro: "Armazenamento não configurado." }, 500);
  const rota = new URL(request.url).pathname.replace("/api/", "");
  const corpo = request.method === "GET" ? {} : await request.json().catch(() => ({}));
  const admin = JSON.parse(await kv.get("admin") || "null");

  if (rota === "content" && request.method === "GET") {
    const conteudo = await kv.get("content");
    return conteudo ? new Response(conteudo, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" } }) : json({ vazio: true });
  }
  if (rota === "estado") return json({ configurado: !!admin, dois_fatores: !!(admin && admin.totp_ativo) });
  if (rota === "setup" && request.method === "POST") {
    if (admin) return json({ erro: "Admin já configurado." }, 409);
    if (!corpo.senha || corpo.senha.length < 8) return json({ erro: "Senha precisa de pelo menos 8 caracteres." }, 400);
    const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
    await kv.put("admin", JSON.stringify({ salt, hash: await pbkdf2(corpo.senha, salt), totp_ativo: false }));
    return json({ ok: true, token: await sessao(kv) });
  }
  if (rota === "login" && request.method === "POST") {
    if (!admin) return json({ erro: "Admin ainda não configurado." }, 409);
    const tentativas = Number(await kv.get("tentativas") || 0);
    if (tentativas >= 10) return json({ erro: "Muitas tentativas. Aguarde e tente de novo." }, 429);
    const okSenha = igual(await pbkdf2(corpo.senha || "", admin.salt), admin.hash);
    if (!okSenha) { await kv.put("tentativas", String(tentativas + 1), { expirationTtl: 900 }); return json({ erro: "Senha incorreta." }, 401); }
    if (admin.totp_ativo && !(await totpValido(admin.totp_segredo, corpo.codigo))) return json({ erro: "Código 2FA inválido.", precisa_2fa: true }, 401);
    await kv.delete("tentativas");
    return json({ ok: true, token: await sessao(kv) });
  }
  if (!(await autenticado(request, kv))) return json({ erro: "Não autenticado." }, 401);
  if (rota === "content" && request.method === "PUT") {
    const texto = JSON.stringify(corpo);
    if (texto.length > 200000 || !corpo.perfil || !Array.isArray(corpo.links)) return json({ erro: "Conteúdo inválido." }, 400);
    await kv.put("content", texto);
    return json({ ok: true });
  }
  if (rota === "2fa/iniciar" && request.method === "POST") {
    const segredo = segredoTotp();
    admin.totp_pendente = segredo;
    await kv.put("admin", JSON.stringify(admin));
    return json({ ok: true, segredo, otpauth: "otpauth://totp/Leandro%20Souza%20Links:admin?secret=" + segredo + "&issuer=Leandro%20Souza%20Links" });
  }
  if (rota === "2fa/confirmar" && request.method === "POST") {
    if (!admin.totp_pendente || !(await totpValido(admin.totp_pendente, corpo.codigo))) return json({ erro: "Código inválido. Confira o app autenticador." }, 400);
    admin.totp_segredo = admin.totp_pendente; delete admin.totp_pendente; admin.totp_ativo = true;
    await kv.put("admin", JSON.stringify(admin));
    return json({ ok: true });
  }
  if (rota === "2fa/desativar" && request.method === "POST") {
    if (!igual(await pbkdf2(corpo.senha || "", admin.salt), admin.hash)) return json({ erro: "Senha incorreta." }, 401);
    admin.totp_ativo = false; delete admin.totp_segredo;
    await kv.put("admin", JSON.stringify(admin));
    return json({ ok: true });
  }
  if (rota === "senha" && request.method === "POST") {
    if (!igual(await pbkdf2(corpo.atual || "", admin.salt), admin.hash)) return json({ erro: "Senha atual incorreta." }, 401);
    if (!corpo.nova || corpo.nova.length < 8) return json({ erro: "Nova senha precisa de pelo menos 8 caracteres." }, 400);
    admin.salt = b64(crypto.getRandomValues(new Uint8Array(16)));
    admin.hash = await pbkdf2(corpo.nova, admin.salt);
    await kv.put("admin", JSON.stringify(admin));
    await kv.delete("segredo_sessao");
    return json({ ok: true, token: await sessao(kv) });
  }
  return json({ erro: "Rota não encontrada." }, 404);
}
