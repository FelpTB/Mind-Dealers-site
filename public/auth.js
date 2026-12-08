'use strict';
// Login com a conta do Aster66 (mesmo projeto Supabase). Opcional: sem conta, joga-se como convidado.
// Depende de /config.js → window.MD_SUPABASE = { url, key, aster } | null  e de /vendor/supabase.js.
(() => {
  const cfg = window.MD_SUPABASE;
  const listeners = [];
  let client = null, user = null;

  const ERROS = [
    [/Invalid login credentials/i, 'E-mail ou senha incorretos.'],
    [/Email not confirmed/i, 'Confirme seu e-mail antes de entrar (veja sua caixa de entrada).'],
    [/User already registered/i, 'Já existe uma conta com esse e-mail. Use “Entrar”.'],
    [/Password should be at least (\d+)/i, 'A senha precisa ter pelo menos $1 caracteres.'],
    [/rate limit|too many/i, 'Muitas tentativas. Aguarde um pouco e tente de novo.'],
    [/fetch|network/i, 'Sem conexão com o servidor de contas.'],
  ];
  const traduz = e => { const m = (e && (e.message || String(e))) || 'Erro desconhecido.'; for (const [re, t] of ERROS) if (re.test(m)) return m.replace(re, t); return m; };

  const ready = (async () => {
    if (!cfg || !window.supabase) return null;
    client = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    const { data } = await client.auth.getSession();
    user = data.session?.user || null;
    client.auth.onAuthStateChange((_ev, s) => {
      const novo = s?.user || null;
      if ((novo && novo.id) !== (user && user.id)) { user = novo; listeners.forEach(f => f(user)); } else user = novo;
    });
    return client;
  })().catch(() => null);

  const Auth = {
    enabled: !!cfg,
    ready,
    asterUrl: (cfg && cfg.aster) || 'https://felptb.github.io/Aster66-Site/',
    get user() { return user; },
    name(u = user) { return u ? String(u.user_metadata?.full_name || (u.email || '').split('@')[0]).trim().slice(0, 20) : ''; },
    async token() {
      if (!(await ready) || !user) return null;
      const { data } = await client.auth.getSession();
      return data.session?.access_token || null;
    },
    async signIn(email, senha) {
      const db = await ready; if (!db) throw new Error('Login indisponível.');
      const { error } = await db.auth.signInWithPassword({ email, password: senha });
      if (error) throw new Error(traduz(error));
    },
    async signUp(email, senha, nome) {
      const db = await ready; if (!db) throw new Error('Login indisponível.');
      const { data, error } = await db.auth.signUp({ email, password: senha, options: { data: { full_name: nome } } });
      if (error) throw new Error(traduz(error));
      return { precisaConfirmar: !data.session };
    },
    async signOut() { const db = await ready; if (db) await db.auth.signOut(); },
    onChange(f) { listeners.push(f); },
  };
  window.Auth = Auth;

  // ---------------------------------------------------------------- janela de login
  const box = document.createElement('div');
  box.id = 'auth-overlay';
  box.hidden = true;
  document.body.append(box);
  let modo = 'entrar';

  function draw(msg = '', ok = false) {
    box.innerHTML = `<div class="overlay"><div class="modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <h2 id="auth-title">Conta Aster66</h2>
      <div class="small muted">Use a mesma conta do site <a href="${Auth.asterUrl}" target="_blank" rel="noopener">Aster66</a>. Uma conta vale para os dois sites.</div>
      <div class="auth-tabs"><button type="button" data-auth-tab="entrar" class="${modo === 'entrar' ? 'sel' : ''}">Entrar</button><button type="button" data-auth-tab="cadastrar" class="${modo === 'cadastrar' ? 'sel' : ''}">Criar conta</button></div>
      <form id="auth-form" class="auth-form" novalidate>
        ${modo === 'cadastrar' ? '<label>Nome de exibição<input name="nome" maxlength="20" autocomplete="nickname" required></label>' : ''}
        <label>E-mail<input name="email" type="email" autocomplete="email" required></label>
        <label>Senha<input name="senha" type="password" minlength="6" autocomplete="${modo === 'entrar' ? 'current-password' : 'new-password'}" required></label>
        <div class="${ok ? 'auth-ok' : 'err'}" id="auth-msg" role="status">${msg}</div>
        <div class="row"><button class="primary" type="submit" id="auth-submit">${modo === 'entrar' ? 'Entrar' : 'Criar conta'}</button><button type="button" data-auth-close>Cancelar</button></div>
      </form>
      ${modo === 'entrar' ? `<div class="small muted">Esqueceu a senha? Redefina pelo <a href="${Auth.asterUrl}" target="_blank" rel="noopener">site do Aster66</a> (botão Entrar → Esqueci minha senha).</div>` : '<div class="small muted">Vamos enviar um link de confirmação para o seu e-mail. Depois de confirmar, volte aqui e entre.</div>'}
    </div></div>`;
    const f = box.querySelector('#auth-form');
    (f.nome || f.email).focus();
  }

  Auth.open = (m = 'entrar') => { modo = m; box.hidden = false; draw(); };
  Auth.close = () => { box.hidden = true; box.innerHTML = ''; };

  box.addEventListener('click', e => {
    if (e.target.closest('[data-auth-close]') || e.target.classList.contains('overlay')) return Auth.close();
    const t = e.target.closest('[data-auth-tab]');
    if (t) { modo = t.dataset.authTab; draw(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { e.stopImmediatePropagation(); Auth.close(); } }, true);
  box.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, email = f.email.value.trim(), senha = f.senha.value, nome = f.nome ? f.nome.value.trim() : '';
    const err = t => { const m = box.querySelector('#auth-msg'); m.className = 'err'; m.textContent = t; };
    if (modo === 'cadastrar' && !nome) return err('Informe um nome de exibição.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return err('Informe um e-mail válido.');
    if (senha.length < 6) return err('A senha precisa ter pelo menos 6 caracteres.');
    const b = box.querySelector('#auth-submit'); b.disabled = true;
    try {
      if (modo === 'entrar') { await Auth.signIn(email, senha); Auth.close(); }
      else {
        const r = await Auth.signUp(email, senha, nome);
        if (r.precisaConfirmar) { modo = 'entrar'; draw('Conta criada! Confirme pelo link que enviamos ao seu e-mail e depois entre aqui.', true); }
        else Auth.close();
      }
    } catch (x) { err(x.message); b.disabled = false; }
  });
})();
