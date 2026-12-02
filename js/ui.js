/* Finanças Pessoais — interface. Sem scripts inline (compatível com CSP estrita). */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const UI = (F.ui = { tab: 'home', month: F.curMonth(), rMonth: F.curMonth(), bMonth: F.curMonth(), plan: 'orcamento', filt: { type: 'all', q: '', acc: '', cat: '' }, debtExtra: 0, debtStrat: 'avalanche', lastActive: Date.now() });

/* ---------- ícones ---------- */
const ic = (p, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  home: ic('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
  list: ic('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'),
  target: ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  chart: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  gear: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  lock: ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  eye: ic('<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: ic('<path d="M17.9 17.9A10.5 10.5 0 0 1 12 19C5 19 1 12 1 12a18.6 18.6 0 0 1 5.1-5.9M9.9 5.2A9.6 9.6 0 0 1 12 5c7 0 11 7 11 7a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/>'),
  sync: ic('<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>'),
  left: ic('<path d="M15 18l-6-6 6-6"/>'), right: ic('<path d="M9 18l6-6-6-6"/>'),
  x: ic('<path d="M18 6L6 18M6 6l12 12"/>'), check: ic('<path d="M20 6L9 17l-5-5"/>'),
  search: ic('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
  swap: ic('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  alert: ic('<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
  shield: ic('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
  repeat: ic('<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'),
};
const ACC_ICON = { corrente: '🏦', poupanca: '🐷', carteira: '👛', investimento: '📈', cartao: '💳' };

/* ---------- utilidades de UI ---------- */
const money = (v, cls = '') => `<span class="money ${cls}">${F.esc(F.money(v))}</span>`;
const signed = (v) => `<span class="money ${v < 0 ? 'neg' : v > 0 ? 'pos' : ''}">${F.esc(F.money(v))}</span>`;
const empty = (t, sub = '', btn = '') => `<div class="empty"><div class="empty-t">${t}</div>${sub ? `<div class="muted">${sub}</div>` : ''}${btn}</div>`;
const opt = (v, label, sel) => `<option value="${F.esc(v)}"${String(sel) === String(v) ? ' selected' : ''}>${F.esc(label)}</option>`;
const monthNav = (key, ym) => `<div class="month-nav"><button class="icon-btn" data-act="month" data-key="${key}" data-d="-1" aria-label="Mês anterior">${I.left}</button><button class="month-label" data-act="monthToday" data-key="${key}">${F.monthLabel(ym)}</button><button class="icon-btn" data-act="month" data-key="${key}" data-d="1" aria-label="Próximo mês">${I.right}</button></div>`;
const catBadge = (c) => `<span class="cat-ic" style="background:${c ? c.color : '#64748b'}22;color:${c ? c.color : '#64748b'}">${c ? F.esc(c.icon || '•') : '•'}</span>`;
const field = (label, input, extra = '') => `<div class="field ${extra}"><label>${label}</label>${input}</div>`;
const moneyInput = (name, v, attrs = '') => `<div class="money-in"><span>R$</span><input name="${name}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${v === '' || v == null ? '' : F.esc(F.numStr(v))}" ${attrs}></div>`;
const catOptions = (kind, sel) => {
  const ph = sel ? '' : '<option value="" disabled selected>Escolha a categoria…</option>';
  const cats = F.state.categories.filter((c) => c.kind === kind).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  if (kind === 'receita') return ph + cats.map((c) => opt(c.id, `${c.icon || ''} ${c.name}`, sel)).join('');
  return ph + Object.entries(F.GROUPS).map(([g, gl]) => { const cs = cats.filter((c) => (c.group || 'estilo') === g); return cs.length ? `<optgroup label="${F.esc(gl)}">${cs.map((c) => opt(c.id, `${c.icon || ''} ${c.name}`, sel)).join('')}</optgroup>` : ''; }).join('');
};
const accOptions = (sel, filter = () => true) => F.activeAccounts().filter(filter).map((a) => opt(a.id, `${ACC_ICON[a.type] || ''} ${a.name}`, sel)).join('');

UI.toast = (msg, ms = 2600) => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(UI._tt); UI._tt = setTimeout(() => t.classList.remove('show'), ms); };

/* ---------- folhas (modais) e diálogos ---------- */
UI.openSheet = (title, body, { wide = false } = {}) => {
  const root = $('#sheet-root');
  root.innerHTML = `<div class="backdrop" data-act="closeSheetBg"><div class="sheet ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${F.esc(title)}"><div class="sheet-head"><h2>${F.esc(title)}</h2><button class="icon-btn" data-act="closeSheet" aria-label="Fechar">${I.x}</button></div><div class="sheet-body">${body}</div></div></div>`;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => root.querySelector('.backdrop').classList.add('in'));
  return root.querySelector('.sheet');
};
UI.closeSheet = () => { $('#sheet-root').innerHTML = ''; if (!$('#dialog-root').innerHTML) document.body.classList.remove('modal-open'); };
UI.dialog = (html) => new Promise((resolve) => {
  const root = $('#dialog-root');
  root.innerHTML = `<div class="backdrop dlg in"><div class="dialog" role="alertdialog" aria-modal="true">${html}</div></div>`;
  document.body.classList.add('modal-open');
  const done = (v) => { root.innerHTML = ''; if (!$('#sheet-root').innerHTML) document.body.classList.remove('modal-open'); resolve(v); };
  root.querySelector('.dialog').addEventListener('click', (e) => { const b = e.target.closest('[data-val]'); if (b) done(b.dataset.val === '__input' ? root.querySelector('input').value : b.dataset.val); });
  const inp = root.querySelector('input'); if (inp) { inp.focus(); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); done(inp.value); } }); }
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(null); }, { once: true });
});
UI.confirm = async (msg, ok = 'Confirmar', danger = false) => (await UI.dialog(`<p>${msg}</p><div class="dlg-actions"><button class="btn ghost" data-val="0">Cancelar</button><button class="btn ${danger ? 'danger' : 'primary'}" data-val="1">${F.esc(ok)}</button></div>`)) === '1';
UI.choose = (msg, options) => UI.dialog(`<p>${msg}</p><div class="dlg-actions col">${options.map((o) => `<button class="btn ${o.cls || ''}" data-val="${F.esc(o.val)}">${F.esc(o.label)}</button>`).join('')}<button class="btn ghost" data-val="">Cancelar</button></div>`);
UI.askPassword = (title, retry) => UI.dialog(`<p><b>${F.esc(title)}</b>${retry ? '<br><span class="neg">Senha incorreta, tente novamente.</span>' : ''}</p><input type="password" class="input" autocomplete="current-password" placeholder="Senha"><div class="dlg-actions"><button class="btn ghost" data-val="">Cancelar</button><button class="btn primary" data-val="__input">OK</button></div>`);
UI.info = (msg) => UI.dialog(`<p>${msg}</p><div class="dlg-actions"><button class="btn primary" data-val="1">Entendi</button></div>`);

/* ---------- tema ---------- */
UI.applyTheme = () => {
  const t = F.prefs.theme; const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name="theme-color"]').setAttribute('content', dark ? '#0b1220' : '#f4f6f8');
};

/* ---------- tela de bloqueio ---------- */
UI.showLock = async () => {
  $('#app').hidden = true; UI.closeSheet(); $('#dialog-root').innerHTML = ''; document.body.classList.remove('modal-open');
  const lock = $('#lock'); lock.hidden = false;
  const has = await F.hasVault();
  const secure = window.isSecureContext && crypto.subtle;
  if (!secure) { lock.innerHTML = `<div class="lock-card"><div class="logo">${I.shield}</div><h1>Finanças Pessoais</h1><p class="neg">Este navegador bloqueou a criptografia porque o app não foi aberto por um endereço seguro (https). Abra pelo endereço publicado ou instale o app.</p></div>`; return; }
  if (!has) {
    lock.innerHTML = `<form class="lock-card" id="setupForm" autocomplete="on">
      <div class="logo">${I.shield}</div><h1>Finanças Pessoais</h1>
      <p class="muted">Seus dados ficam somente neste aparelho, criptografados com a sua senha. Ninguém — nem nós — consegue lê-los sem ela.</p>
      ${field('Como podemos te chamar?', '<input class="input" name="name" autocomplete="given-name" maxlength="40">')}
      ${field('Crie uma senha (mínimo 6 caracteres)', '<input class="input" type="password" name="pw" autocomplete="new-password" minlength="6" required>')}
      ${field('Repita a senha', '<input class="input" type="password" name="pw2" autocomplete="new-password" minlength="6" required>')}
      <label class="check"><input type="checkbox" name="demo"> Começar com dados de exemplo (para conhecer o app)</label>
      <div class="warn-box">${I.alert}<span>Guarde bem a senha: por segurança, <b>ela não pode ser recuperada</b>. Sem ela, só é possível apagar os dados e recomeçar (ou restaurar um backup).</span></div>
      <button class="btn primary block" type="submit">Criar meu cofre</button>
      <p class="muted small">Já usa o app em outro aparelho? Crie o cofre com a <b>mesma senha</b> e depois importe o arquivo de sincronização em Ajustes.</p>
    </form>`;
    $('#setupForm').addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target; const pw = f.pw.value;
      if (pw.length < 6) return UI.toast('A senha precisa ter pelo menos 6 caracteres.');
      if (pw !== f.pw2.value) return UI.toast('As senhas não conferem.');
      const btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Criando cofre criptografado…';
      const name = f.name.value.trim();
      const st = f.demo.checked ? F.io.demoState(name) : F.defaultState(name);
      await F.createVault(pw, st);
      UI.enterApp(true);
    });
  } else {
    lock.innerHTML = `<form class="lock-card" id="unlockForm">
      <div class="logo">${I.lock}</div><h1>Finanças Pessoais</h1><p class="muted">Digite sua senha para abrir o cofre.</p>
      <input class="input" type="password" name="pw" autocomplete="current-password" placeholder="Senha" required>
      <button class="btn primary block" type="submit">Entrar</button>
      <div class="lock-msg neg" aria-live="polite"></div>
      <button type="button" class="link" data-act="forgot">Esqueci minha senha</button>
    </form>`;
    const f = $('#unlockForm'); setTimeout(() => f.pw.focus(), 50);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const until = Number(localStorage.getItem('fin.failUntil') || 0);
      if (Date.now() < until) { $('.lock-msg').textContent = `Muitas tentativas. Aguarde ${Math.ceil((until - Date.now()) / 1000)} s.`; return; }
      const btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Abrindo…';
      try { await F.unlock(f.pw.value); localStorage.removeItem('fin.fails'); UI.enterApp(false); }
      catch {
        const n = Number(localStorage.getItem('fin.fails') || 0) + 1; localStorage.setItem('fin.fails', String(n));
        if (n >= 5) localStorage.setItem('fin.failUntil', String(Date.now() + 30000 * 2 ** Math.min(n - 5, 6)));
        $('.lock-msg').textContent = n >= 5 ? 'Senha incorreta. Aguarde alguns segundos para tentar de novo.' : 'Senha incorreta.';
        btn.disabled = false; btn.textContent = 'Entrar'; f.pw.select();
      }
    });
  }
};
UI.enterApp = async (isNew) => {
  if (F.genRecurring() > 0 || isNew) await F.save();
  $('#lock').hidden = true; $('#lock').innerHTML = ''; $('#app').hidden = false;
  UI.lastActive = Date.now(); UI.month = UI.rMonth = UI.bMonth = F.curMonth();
  UI.render();
  if (isNew) UI.toast(F.state.transactions.length ? 'Cofre criado com dados de exemplo. Explore à vontade!' : 'Cofre criado! Comece cadastrando suas contas em Ajustes.', 4000);
  if (location.hash === '#novo') { history.replaceState(null, '', location.pathname); A.newTx(); }
  UI.autoSync(true);
};
UI.lockNow = () => { F.lock(); UI.showLock(); };

/* ---------- navegação ---------- */
const TITLES = { home: 'Início', extrato: 'Extrato', planejar: 'Planejar', relatorios: 'Relatórios', ajustes: 'Ajustes' };
UI.go = (tab) => { UI.tab = tab; UI.render(); window.scrollTo(0, 0); };
UI.render = () => {
  if (!F.state) return;
  const v = { home: vHome, extrato: vExtrato, planejar: vPlanejar, relatorios: vRelatorios, ajustes: vAjustes }[UI.tab] || vHome;
  $('#view').innerHTML = v();
  $('#title').textContent = UI.tab === 'home' ? `Olá${F.state.settings.name ? ', ' + F.state.settings.name : ''}!` : TITLES[UI.tab];
  $$('.nav [data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === UI.tab));
  $('#btnEye').innerHTML = F.prefs.hideValues ? I.eyeOff : I.eye;
  $$('.chart-scroll').forEach((el) => { el.scrollLeft = el.scrollWidth; });
  if (UI.tab === 'extrato') { const q = $('#q'); if (q && UI._focusQ) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); UI._focusQ = false; } }
};

/* ---------- INÍCIO ---------- */
function vHome() {
  const bal = F.balances(); const liquid = F.liquidTotal(bal); const cm = F.curMonth(); const t = F.monthTotals(cm);
  const proj = F.projectedEndOfMonth(); const h = F.health(); const up = F.upcoming(15);
  const worst = h.indicators.slice().sort((a, b) => a.score - b.score)[0];
  const accs = F.activeAccounts();
  const bs = F.budgetStatus(cm);
  const recent = F.state.transactions.filter((x) => x.date <= F.todayStr() && (x.paid || F.isCard(x.accountId))).sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt).slice(0, 6);
  return `<div class="grid">
  <section class="card hero span2">
    <div class="hero-top"><div><div class="label">Saldo disponível</div><div class="big">${money(liquid)}</div></div>
    <div class="hero-proj"><div class="label">Previsto p/ fim do mês</div><div class="mid">${signed(proj)}</div></div></div>
    <div class="hero-row">
      <div><div class="label">Receitas de ${F.monthShort(cm)}</div><div class="mid pos">${money(t.receitasPagas)}</div>${t.receitas > t.receitasPagas ? `<div class="tiny muted">+ ${F.esc(F.money(t.receitas - t.receitasPagas))} a receber</div>` : ''}</div>
      <div><div class="label">Despesas de ${F.monthShort(cm)}</div><div class="mid neg">${money(t.despesasPagas)}</div>${t.despesas > t.despesasPagas ? `<div class="tiny muted">+ ${F.esc(F.money(t.despesas - t.despesasPagas))} a pagar</div>` : ''}</div>
      <div><div class="label">Resultado do mês</div><div class="mid">${signed(t.saldo)}</div></div>
    </div>
  </section></div>
  <div class="cols"><div class="col">
  <section class="card health-card clickable o1" data-act="goHealth">
    ${F.chart.ring(h.score)}
    <div><div class="label">Saúde financeira</div><div class="h-label">${h.label}</div><div class="muted small">${worst ? F.esc(worst.tip) : 'Registre receitas e despesas para calcular seus indicadores.'}</div></div>
  </section>
  <section class="card o3">
    <div class="card-head"><h3>Contas e cartões</h3><button class="link" data-act="goAccounts">Gerenciar</button></div>
    <ul class="rows">${accs.map((a) => accRow(a, bal)).join('') || '<li class="muted">Nenhuma conta.</li>'}</ul>
  </section>
  <section class="card o5">
    <div class="card-head"><h3>Metas</h3><button class="link" data-act="goPlan" data-p="metas">Ver tudo</button></div>
    ${F.state.goals.length ? `<ul class="rows">${F.state.goals.slice(0, 4).map(goalMini).join('')}</ul>` : empty('Nenhuma meta', 'Reserva de emergência, viagem, troca do carro…', '<button class="btn small" data-act="newGoal">Criar meta</button>')}
  </section></div><div class="col">
  <section class="card o2">
    <div class="card-head"><h3>Contas a pagar e receber</h3><span class="muted small">próx. 15 dias</span></div>
    ${up.length ? `<ul class="rows">${up.map(upRow).join('')}</ul>` : empty('Nada pendente', 'Nenhuma conta vencendo nos próximos 15 dias. 🎉')}
  </section>
  <section class="card o4">
    <div class="card-head"><h3>Orçamento de ${F.monthShort(cm)}</h3><button class="link" data-act="goPlan" data-p="orcamento">Ver tudo</button></div>
    ${bs.rows.length ? `<ul class="rows">${bs.rows.slice(0, 5).map(budRow).join('')}</ul>` : empty('Sem orçamento definido', 'Defina limites por categoria para controlar os gastos.', '<button class="btn small" data-act="editBudgets">Definir orçamento</button>')}
  </section></div></div>
  <div class="grid"><section class="card span2">
    <div class="card-head"><h3>Últimos lançamentos</h3><button class="link" data-act="goExtrato">Ver extrato</button></div>
    ${recent.length ? `<ul class="rows">${recent.map((x) => txRow(x, true)).join('')}</ul>` : empty('Nenhum lançamento ainda', 'Toque no botão + para registrar sua primeira receita ou despesa.')}
  </section></div>`;
}
const upRow = (u) => {
  if (u.kind === 'card') return `<li class="row"><span class="cat-ic">💳</span><div class="grow"><div>Fatura ${F.esc(u.card.name)}</div><div class="meta ${u.overdue ? 'neg' : ''}">${u.overdue ? 'Venceu' : 'Vence'} ${F.dateShort(u.date)}${u.open ? ` · ${u.close >= F.todayStr() ? 'fecha' : 'fechou'} ${F.dateShort(u.close)}` : ''}</div></div><div class="right">${money(u.amount, 'neg')}<button class="btn tiny" data-act="payInvoice" data-id="${u.card.id}">Pagar</button></div></li>`;
  const t = u.tx; const c = F.cat(t.categoryId); const rec = t.type === 'receita';
  return `<li class="row"><span class="cat-wrap" data-act="editTx" data-id="${t.id}">${catBadge(c)}</span><div class="grow clickable" data-act="editTx" data-id="${t.id}"><div>${F.esc(t.description)}</div><div class="meta ${u.overdue ? 'neg' : ''}">${u.overdue ? (rec ? 'Atrasada · era ' : 'Atrasada · venceu ') : rec ? 'Recebe ' : 'Vence '}${F.dateShort(t.date)}</div></div><div class="right">${money(t.amount, rec ? 'pos' : 'neg')}<button class="btn tiny" data-act="togglePaid" data-id="${t.id}">${rec ? 'Recebi' : 'Paguei'}</button></div></li>`;
};
const accRow = (a, bal) => {
  if (a.type === 'cartao') {
    const ci = F.cardInfo(a); const used = (Number(a.limit) || 0) ? Math.max(0, ci.owedAll) / a.limit : 0;
    return `<li class="row clickable" data-act="cardDetail" data-id="${a.id}"><span class="cat-ic" style="background:${a.color}22">💳</span><div class="grow"><div>${F.esc(a.name)}</div><div class="meta">Fatura aberta · vence ${F.dateShort(ci.openDue)}</div>${a.limit ? F.chart.progress(used, used > 0.9 ? 'var(--neg)' : a.color) : ''}</div><div class="right col">${money(ci.openTotal, 'neg')}${ci.payable > 0.009 ? `<span class="tiny neg">+ ${F.esc(F.money(ci.payable))} fechada</span>` : ''}${a.limit ? `<span class="tiny muted">disp. ${F.esc(F.money(ci.available))}</span>` : ''}</div></li>`;
  }
  return `<li class="row clickable" data-act="accExtrato" data-id="${a.id}"><span class="cat-ic" style="background:${a.color}22">${ACC_ICON[a.type] || '🏦'}</span><div class="grow"><div>${F.esc(a.name)}</div><div class="meta">${F.ACC_TYPES[a.type]}</div></div><div class="right">${signed(bal[a.id] || 0)}</div></li>`;
};
const budRow = (r) => `<li class="row clickable" data-act="catExtrato" data-id="${r.cat.id}" data-m="${UI.bMonth}">${catBadge(r.cat)}<div class="grow"><div class="spread"><span>${F.esc(r.cat.name)}</span><span class="small ${r.ratio > 1 ? 'neg' : 'muted'}">${F.esc(F.money(r.spent))} / ${F.esc(F.money(r.limit))}</span></div>${F.chart.progress(r.ratio)}<div class="tiny ${r.ratio > 1 ? 'neg' : 'muted'}">${r.ratio > 1 ? `Estourou ${F.esc(F.money(r.spent - r.limit))}` : `Restam ${F.esc(F.money(r.limit - r.spent))}`}</div></div></li>`;
const goalMini = (g) => { const gi = F.goalInfo(g); return `<li class="row clickable" data-act="editGoal" data-id="${g.id}"><span class="cat-ic" style="background:${g.color}22">${F.esc(g.icon || '🎯')}</span><div class="grow"><div class="spread"><span>${F.esc(g.name)}</span><span class="small muted">${F.pct(gi.ratio)}</span></div>${F.chart.progress(gi.ratio, g.color)}<div class="tiny muted">${F.esc(F.money(gi.saved))} de ${F.esc(F.money(gi.target))}</div></div></li>`; };
const txRow = (t, withDate = false) => {
  const c = F.cat(t.categoryId); const card = F.isCard(t.accountId); const acc = F.acc(t.accountId);
  let icon = catBadge(c), title = F.esc(t.description), meta = [];
  if (t.type === 'transferencia') { icon = `<span class="cat-ic tr">${I.swap}</span>`; meta.push(`${F.esc(acc?.name || '?')} → ${F.esc(F.acc(t.toAccountId)?.name || '?')}`); }
  else { if (c) meta.push(F.esc(c.name)); if (acc) meta.push(F.esc(acc.name)); }
  if (t.installment) meta.push(`parcela ${t.installment.n}/${t.installment.total}`);
  if (withDate) meta.unshift(F.dateShort(t.date));
  const pend = !t.paid && !card && t.type !== 'transferencia' ? `<span class="badge ${t.date < F.todayStr() ? 'red' : ''}">${t.type === 'receita' ? 'a receber' : 'a pagar'}</span>` : '';
  const amt = t.type === 'transferencia' ? money(t.amount, 'muted') : money(t.type === 'despesa' ? -t.amount : t.amount, t.type === 'despesa' ? 'neg' : 'pos');
  const tog = !card && t.type !== 'transferencia' ? `<button class="paid-tog ${t.paid ? 'on' : ''}" data-act="togglePaid" data-id="${t.id}" aria-label="${t.paid ? 'Marcar como pendente' : 'Marcar como pago'}" title="${t.paid ? 'Efetivado' : 'Pendente'}">${I.check}</button>` : '<span class="paid-tog ghost"></span>';
  return `<li class="row tx ${t.paid || card ? '' : 'pending'}"><span class="clickable" data-act="editTx" data-id="${t.id}">${icon}</span><div class="grow clickable" data-act="editTx" data-id="${t.id}"><div class="t-title">${title} ${t.recurringId ? `<span class="rec-ic" title="Recorrente">${I.repeat}</span>` : ''}</div><div class="meta">${meta.join(' · ')} ${pend}</div></div><div class="right">${amt}${tog}</div></li>`;
};

/* ---------- EXTRATO ---------- */
function vExtrato() {
  const ym = UI.month; const f = UI.filt; const q = F.norm(f.q);
  let list = F.state.transactions.filter((t) => t.date.slice(0, 7) === ym);
  if (f.acc) list = list.filter((t) => t.accountId === f.acc || t.toAccountId === f.acc);
  if (f.cat) list = list.filter((t) => t.categoryId === f.cat);
  if (f.type === 'pendente') list = list.filter((t) => !t.paid && !F.isCard(t.accountId) && t.type !== 'transferencia');
  else if (f.type !== 'all') list = list.filter((t) => t.type === f.type);
  if (q) list = list.filter((t) => F.norm(`${t.description} ${t.notes || ''} ${F.cat(t.categoryId)?.name || ''} ${F.numStr(t.amount)}`).includes(q));
  list.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt);
  const rec = F.sum(list.filter((t) => t.type === 'receita'), (t) => t.amount), des = F.sum(list.filter((t) => t.type === 'despesa'), (t) => t.amount);
  const groups = {}; for (const t of list) (groups[t.date] = groups[t.date] || []).push(t);
  const chip = (v, l) => `<button class="chip ${f.type === v ? 'on' : ''}" data-act="filtType" data-v="${v}">${l}</button>`;
  const catName = f.cat ? F.cat(f.cat) : null;
  return `${monthNav('month', ym)}
  <div class="sum3"><div><span class="label">Receitas</span>${money(rec, 'pos')}</div><div><span class="label">Despesas</span>${money(des, 'neg')}</div><div><span class="label">Saldo</span>${signed(rec - des)}</div></div>
  <div class="filters">
    <div class="search">${I.search}<input id="q" class="input" type="search" placeholder="Buscar descrição, categoria, valor…" value="${F.esc(f.q)}" data-input="q"></div>
    <select class="input" data-change="filtAcc"><option value="">Todas as contas</option>${accOptions(f.acc)}</select>
  </div>
  <div class="chips">${chip('all', 'Todos')}${chip('despesa', 'Despesas')}${chip('receita', 'Receitas')}${chip('transferencia', 'Transferências')}${chip('pendente', 'Pendentes')}${catName ? `<button class="chip on" data-act="clearCat">${F.esc(catName.icon)} ${F.esc(catName.name)} ✕</button>` : ''}</div>
  ${list.length ? Object.entries(groups).map(([d, ts]) => { const tot = F.sum(ts, (t) => (t.type === 'receita' ? t.amount : t.type === 'despesa' ? -t.amount : 0)); return `<section class="card day"><div class="day-head"><span>${F.dayLabel(d)}</span><span class="small">${signed(tot)}</span></div><ul class="rows">${ts.map((t) => txRow(t)).join('')}</ul></section>`; }).join('') : `<section class="card">${empty('Nenhum lançamento encontrado', 'Ajuste os filtros ou registre um novo lançamento.', '<button class="btn small primary" data-act="newTx">Novo lançamento</button>')}</section>`}`;
}

/* ---------- PLANEJAR ---------- */
function vPlanejar() {
  const tabs = { orcamento: 'Orçamento', metas: 'Metas', dividas: 'Dívidas', recorrentes: 'Recorrentes' };
  const seg = `<div class="seg wide">${Object.entries(tabs).map(([k, l]) => `<button class="${UI.plan === k ? 'on' : ''}" data-act="planTab" data-p="${k}">${l}</button>`).join('')}</div>`;
  return seg + ({ orcamento: pBudget, metas: pGoals, dividas: pDebts, recorrentes: pRecurring }[UI.plan])();
}
function pBudget() {
  const ym = UI.bMonth; const bs = F.budgetStatus(ym); const t = bs.totals; const avg = F.avgMonths(3);
  const inc = t.receitas || avg.receitas;
  const groupRow = (g, ideal) => { const v = t.byGroup[g] || 0; const r = inc ? v / inc : 0; return `<div class="g503"><div class="spread"><span>${F.GROUPS[g]}</span><span class="small">${F.pct(r)} <span class="muted">(ref. ${ideal}%)</span></span></div>${F.chart.progress(g === 'futuro' ? r / (ideal / 100) : r / (ideal / 100), g === 'futuro' ? (r >= ideal / 100 ? 'var(--pos)' : 'var(--warn)') : undefined)}<div class="tiny muted">${F.esc(F.money(v))} ${g === 'futuro' ? 'guardado/aplicado ou pago em dívidas' : 'gastos'}</div></div>`; };
  const unbudgeted = Object.entries(t.byCat).filter(([id]) => !bs.rows.some((r) => r.cat.id === id)).sort((a, b) => b[1] - a[1]);
  return `${monthNav('bMonth', ym)}
  <div class="grid">
  <section class="card span2"><div class="card-head"><h3>Resumo do orçamento</h3><button class="btn small" data-act="editBudgets">Editar limites</button></div>
    ${bs.rows.length ? `<div class="sum3"><div><span class="label">Orçado</span>${money(bs.totalLimit)}</div><div><span class="label">Gasto</span>${money(bs.totalSpent, bs.totalSpent > bs.totalLimit ? 'neg' : '')}</div><div><span class="label">Disponível</span>${signed(bs.totalLimit - bs.totalSpent)}</div></div>${F.chart.progress(bs.totalLimit ? bs.totalSpent / bs.totalLimit : 0)}` : '<p class="muted">Defina um limite mensal para cada categoria. Dica: use “Preencher com a média” para partir dos seus gastos reais.</p>'}
  </section>
  <section class="card"><div class="card-head"><h3>Por categoria</h3></div>${bs.rows.length ? `<ul class="rows">${bs.rows.map(budRow).join('')}</ul>` : empty('Nenhum limite definido', '', '<button class="btn small primary" data-act="editBudgets">Definir orçamento</button>')}
    ${unbudgeted.length ? `<div class="sub-h">Gastos sem orçamento</div><ul class="rows">${unbudgeted.map(([id, v]) => { const c = F.cat(id); return `<li class="row clickable" data-act="catExtrato" data-id="${id}" data-m="${ym}">${catBadge(c)}<div class="grow">${F.esc(c?.name || 'Sem categoria')}</div>${money(v, 'neg')}</li>`; }).join('')}</ul>` : ''}</section>
  <section class="card"><div class="card-head"><h3>Regra 50/30/20</h3></div><p class="muted small">Referência: até 50% da renda para essenciais, até 30% para estilo de vida e ao menos 20% para o futuro. Renda considerada: ${F.esc(F.money(inc))}${t.receitas ? '' : ' (média)'}.</p>
    ${groupRow('essencial', 50)}${groupRow('estilo', 30)}${groupRow('futuro', 20)}
    <p class="tiny muted">O grupo de cada categoria pode ser alterado em Ajustes › Categorias.</p></section>
  </div>`;
}
function pGoals() {
  const gs = F.state.goals;
  return `<div class="toolbar"><button class="btn primary" data-act="newGoal">${I.plus} Nova meta</button></div>
  ${gs.length ? `<div class="grid">${gs.map((g) => { const gi = F.goalInfo(g); return `<section class="card goal"><div class="card-head"><h3><span class="cat-ic" style="background:${g.color}22">${F.esc(g.icon || '🎯')}</span> ${F.esc(g.name)}</h3><button class="link" data-act="editGoal" data-id="${g.id}">Editar</button></div>
    <div class="spread"><span class="big2">${money(gi.saved)}</span><span class="muted">de ${F.esc(F.money(gi.target))}</span></div>${F.chart.progress(gi.ratio, g.color)}
    <div class="spread small"><span>${F.pct(gi.ratio)} concluído</span><span class="muted">${gi.remaining > 0 ? `faltam ${F.esc(F.money(gi.remaining))}` : 'Meta atingida! 🎉'}</span></div>
    ${g.deadline && gi.remaining > 0 ? `<div class="hint">Para chegar lá até ${F.monthLabel(g.deadline).toLowerCase()}, guarde <b>${F.esc(F.money(gi.monthly))}</b> por mês (${gi.monthsLeft} ${gi.monthsLeft === 1 ? 'mês' : 'meses'}).</div>` : ''}
    <div class="btn-row"><button class="btn small primary" data-act="contrib" data-id="${g.id}" data-sign="1">Guardar</button><button class="btn small" data-act="contrib" data-id="${g.id}" data-sign="-1">Retirar</button></div>
    ${(g.contributions || []).length ? `<details><summary class="small">Histórico (${g.contributions.length})</summary><ul class="rows compact">${g.contributions.slice().sort((a, b) => b.date.localeCompare(a.date)).map((c) => `<li class="row"><span class="grow small">${F.dateBR(c.date)}</span>${signed(c.amount)}<button class="icon-btn sm" data-act="delContrib" data-id="${g.id}" data-c="${c.id}" aria-label="Excluir">${I.x}</button></li>`).join('')}</ul></details>` : ''}
  </section>`; }).join('')}</div>` : `<section class="card">${empty('Nenhuma meta ainda', 'Comece pela reserva de emergência: o ideal é ter de 3 a 6 meses de gastos essenciais guardados.', '<button class="btn primary small" data-act="newGoal" data-preset="reserva">Criar reserva de emergência</button>')}</section>`}`;
}
function pDebts() {
  const ds = F.state.debts; const total = F.sum(ds, (d) => d.balance); const mins = F.sum(ds, (d) => d.minPayment);
  const simA = F.simulateDebts(ds, UI.debtExtra, UI.debtStrat); const simBase = F.simulateDebts(ds, 0, UI.debtStrat);
  const fmtM = (m) => { if (m === Infinity) return 'nunca (as parcelas não cobrem os juros)'; if (m <= 0) return '—'; const y = Math.floor(m / 12), r = m % 12; const ys = y ? `${y} ${y === 1 ? 'ano' : 'anos'}` : '', ms = r ? `${r} ${r === 1 ? 'mês' : 'meses'}` : ''; return `${m} ${m === 1 ? 'mês' : 'meses'}${y ? ` (${[ys, ms].filter(Boolean).join(' e ')})` : ''}`; };
  return `<div class="toolbar"><button class="btn primary" data-act="newDebt">${I.plus} Nova dívida</button></div>
  ${ds.length ? `<div class="grid">
  <section class="card span2"><div class="sum3"><div><span class="label">Total devido</span>${money(total, 'neg')}</div><div><span class="label">Parcelas mínimas/mês</span>${money(mins)}</div><div><span class="label">Juros médios</span><span>${(F.sum(ds, (d) => d.rate * d.balance) / (total || 1)).toFixed(2).replace('.', ',')}% a.m.</span></div></div></section>
  <section class="card"><div class="card-head"><h3>Suas dívidas</h3></div><ul class="rows">${ds.slice().sort((a, b) => b.rate - a.rate).map((d) => `<li class="row clickable" data-act="editDebt" data-id="${d.id}"><span class="cat-ic">💳</span><div class="grow"><div>${F.esc(d.name)}</div><div class="meta">${String(d.rate).replace('.', ',')}% a.m. · parcela ${F.esc(F.money(d.minPayment))}</div></div>${money(d.balance, 'neg')}</li>`).join('')}</ul></section>
  <section class="card"><div class="card-head"><h3>Plano de quitação</h3></div>
    <div class="seg"><button class="${UI.debtStrat === 'avalanche' ? 'on' : ''}" data-act="debtStrat" data-v="avalanche">Avalanche</button><button class="${UI.debtStrat === 'snowball' ? 'on' : ''}" data-act="debtStrat" data-v="snowball">Bola de neve</button></div>
    <p class="tiny muted">${UI.debtStrat === 'avalanche' ? 'Avalanche: paga primeiro a dívida com maior juros — economiza mais dinheiro.' : 'Bola de neve: quita primeiro a menor dívida — gera vitórias rápidas e motivação.'}</p>
    ${field('Valor extra por mês para amortizar', moneyInput('debtExtra', UI.debtExtra || '', 'data-change="debtExtra"'))}
    <div class="hint">Quitação em <b>${fmtM(simA.months)}</b> · juros totais ${F.esc(F.money(simA.interest))}${UI.debtExtra > 0 && simBase.months !== Infinity && simA.months !== Infinity ? `<br>Economia com o extra: <b class="pos">${F.esc(F.money(simBase.interest - simA.interest))}</b> e ${simBase.months - simA.months} mês(es) a menos.` : ''}</div>
    <ol class="order">${simA.order.map((o) => `<li>${F.esc(o.name)} <span class="muted small">${o.month ? `— quitada no mês ${o.month}` : ''}</span></li>`).join('')}</ol>
  </section></div>` : `<section class="card">${empty('Nenhuma dívida cadastrada', 'Cadastre financiamentos, empréstimos e parcelamentos para acompanhar o saldo devedor e montar um plano de quitação.')}</section>`}`;
}
function pRecurring() {
  const rs = F.state.recurring.slice().sort((a, b) => (F.nextRecDate(a) || '9').localeCompare(F.nextRecDate(b) || '9'));
  const freq = { mensal: 'Todo mês', semanal: 'Toda semana', anual: 'Todo ano' };
  const monthly = (r) => (r.frequency === 'semanal' ? r.amount * 52 / 12 : r.frequency === 'anual' ? r.amount / 12 : r.amount);
  const fixedOut = F.sum(rs.filter((r) => r.active && r.type === 'despesa'), monthly), fixedIn = F.sum(rs.filter((r) => r.active && r.type === 'receita'), monthly);
  return `<div class="toolbar"><button class="btn primary" data-act="newRec">${I.plus} Nova recorrência</button><button class="btn" data-act="exportICS">📅 Lembretes no calendário</button></div>
  ${rs.length ? `<section class="card"><div class="sum3"><div><span class="label">Receitas fixas/mês</span>${money(fixedIn, 'pos')}</div><div><span class="label">Despesas fixas/mês</span>${money(fixedOut, 'neg')}</div><div><span class="label">Sobra fixa</span>${signed(fixedIn - fixedOut)}</div></div></section>
  <section class="card"><ul class="rows">${rs.map((r) => { const c = F.cat(r.categoryId); const nx = F.nextRecDate(r); return `<li class="row clickable ${r.active ? '' : 'off'}" data-act="editRec" data-id="${r.id}">${r.type === 'transferencia' ? `<span class="cat-ic tr">${I.swap}</span>` : catBadge(c)}<div class="grow"><div>${F.esc(r.description)}</div><div class="meta">${freq[r.frequency]} · ${F.esc(F.acc(r.accountId)?.name || '')}${r.active ? (nx ? ` · próxima ${F.dateShort(nx)}` : ' · encerrada') : ' · pausada'}</div></div>${r.type === 'transferencia' ? money(r.amount, 'muted') : money(r.type === 'despesa' ? -r.amount : r.amount, r.type === 'despesa' ? 'neg' : 'pos')}</li>`; }).join('')}</ul></section>` : `<section class="card">${empty('Nenhuma recorrência', 'Cadastre salário, aluguel, assinaturas e contas fixas: o app gera os lançamentos previstos automaticamente todo mês.')}</section>`}`;
}

/* ---------- RELATÓRIOS ---------- */
function vRelatorios() {
  const ym = UI.rMonth; const t = F.monthTotals(ym); const h = F.health();
  const cats = Object.entries(t.byCat).map(([id, v]) => ({ c: F.cat(id), v })).sort((a, b) => b.v - a.v);
  const segs = cats.map((x) => ({ value: x.v, color: x.c ? x.c.color : '#64748b', label: x.c ? x.c.name : 'Sem categoria' }));
  const first = F.monthsWithData()[0] || ym; let months = []; for (let i = 11; i >= 0; i--) months.push(F.addMonths(ym, -i));
  const trimmed = months.filter((m) => m >= first); months = trimmed.length >= 6 ? trimmed : months.slice(-6);
  const bars = months.map((m) => { const mt = F.monthTotals(m); return { label: F.monthShort(m), a: mt.receitas, b: mt.despesas }; });
  const debts = F.sum(F.state.debts, (d) => d.balance);
  const nw = months.map((m) => { const b = F.balances(F.endOfMonth(m)); return { label: F.monthShort(m), v: F.sum(F.state.accounts, (a) => b[a.id]) - debts }; });
  const top = F.state.transactions.filter((x) => x.type === 'despesa' && x.date.slice(0, 7) === ym).sort((a, b) => b.amount - a.amount).slice(0, 5);
  const prev = F.monthTotals(F.addMonths(ym, -1));
  const delta = prev.despesas ? (t.despesas - prev.despesas) / prev.despesas : null;
  return `${monthNav('rMonth', ym)}<div class="grid">
  <section class="card span2" id="health"><div class="card-head"><h3>Saúde financeira</h3><span class="muted small">média dos últimos ${h.avg.months.length || 0} mês(es)</span></div>
    <div class="health-top">${F.chart.ring(h.score, 110)}<div><div class="h-label big2">${h.label}</div><p class="muted small">Nota de 0 a 100 calculada a partir dos indicadores abaixo. Ajuste suas metas de reserva e poupança em Ajustes › Perfil e metas.</p></div></div>
    ${h.indicators.length ? `<div class="ind-grid">${h.indicators.map((i) => `<div class="ind"><div class="spread"><b>${i.name}</b><span>${F.esc(i.value)}</span></div>${F.chart.progress(i.score / 100, i.score >= 80 ? 'var(--pos)' : i.score >= 50 ? 'var(--accent)' : i.score >= 30 ? 'var(--warn)' : 'var(--neg)')}<div class="small">${F.esc(i.detail)}</div><div class="tiny muted">💡 ${F.esc(i.tip)}</div></div>`).join('')}</div>` : '<p class="muted">Registre receitas e despesas de pelo menos um mês para ver o diagnóstico.</p>'}
  </section>
  <section class="card"><div class="card-head"><h3>Despesas por categoria</h3>${delta != null ? `<span class="small ${delta > 0 ? 'neg' : 'pos'}">${delta > 0 ? '▲' : '▼'} ${F.pct(Math.abs(delta))} vs. mês anterior</span>` : ''}</div>
    ${cats.length ? `<div class="donut-wrap">${F.chart.donut(segs, { center: F.prefs.hideValues ? '•••' : F.moneyRaw(t.despesas).replace(/,\d\d$/, ''), sub: 'total do mês' })}</div>
    <ul class="rows compact">${cats.map((x) => `<li class="row clickable" data-act="catExtrato" data-id="${x.c?.id || ''}" data-m="${ym}"><i class="dot" style="background:${x.c?.color || '#64748b'}"></i><span class="grow">${F.esc(x.c ? `${x.c.icon} ${x.c.name}` : 'Sem categoria')}</span><span class="small muted">${F.pct(x.v / t.despesas)}</span>${money(x.v)}</li>`).join('')}</ul>` : empty('Sem despesas neste mês')}
  </section>
  <section class="card"><div class="card-head"><h3>Resumo do mês</h3></div>
    <ul class="rows compact"><li class="row"><span class="grow">Receitas</span>${money(t.receitas, 'pos')}</li><li class="row"><span class="grow">Despesas</span>${money(t.despesas, 'neg')}</li><li class="row"><span class="grow"><b>Resultado</b></span><b>${signed(t.saldo)}</b></li><li class="row"><span class="grow">Taxa de poupança</span><span>${t.receitas ? F.pct(t.saldo / t.receitas) : '—'}</span></li><li class="row"><span class="grow">Aplicado em poupança/investimentos</span>${money(t.poupado)}</li></ul>
    <div class="sub-h">Maiores gastos</div>${top.length ? `<ul class="rows compact">${top.map((x) => `<li class="row clickable" data-act="editTx" data-id="${x.id}"><span class="grow small">${F.dateShort(x.date)} · ${F.esc(x.description)}</span>${money(x.amount, 'neg')}</li>`).join('')}</ul>` : '<p class="muted small">—</p>'}
  </section>
  <section class="card span2"><div class="card-head"><h3>Receitas × despesas</h3></div>${F.chart.bars(bars)}</section>
  <section class="card span2"><div class="card-head"><h3>Evolução do patrimônio líquido</h3><span class="muted small">saldos − dívidas</span></div>${F.chart.line(nw)}</section>
  <section class="card span2"><div class="card-head"><h3>Exportar</h3></div><div class="btn-row"><button class="btn" data-act="exportCSV">📊 Planilha (CSV para Excel)</button><button class="btn" data-act="print">🖨️ Imprimir / salvar PDF</button></div></section>
  </div>`;
}

/* ---------- AJUSTES ---------- */
function vAjustes() {
  const s = F.state.settings; const linkable = F.io.canLink();
  const last = Number(localStorage.getItem('fin.lastSync') || 0);
  return `<div class="grid">
  <section class="card" id="perfil"><div class="card-head"><h3>Perfil e metas</h3></div>
    <form id="profileForm">${field('Seu nome', `<input class="input" name="name" value="${F.esc(s.name || '')}" maxlength="40">`)}
    <div class="field-row">${field('Reserva ideal (meses)', `<input class="input" name="em" type="number" min="1" max="24" value="${s.emergencyMonthsGoal || 6}">`)}${field('Meta de poupança (%)', `<input class="input" name="sr" type="number" min="1" max="90" value="${s.savingsRateGoal || 20}">`)}</div>
    <button class="btn small primary" type="submit">Salvar</button></form></section>
  <section class="card" id="contas"><div class="card-head"><h3>Contas e cartões</h3><button class="btn small" data-act="newAcc">${I.plus} Adicionar</button></div>
    <ul class="rows">${F.state.accounts.map((a) => `<li class="row clickable ${a.archived ? 'off' : ''}" data-act="editAcc" data-id="${a.id}"><span class="cat-ic" style="background:${a.color}22">${ACC_ICON[a.type]}</span><div class="grow"><div>${F.esc(a.name)}</div><div class="meta">${F.ACC_TYPES[a.type]}${a.archived ? ' · arquivada' : ''}${a.type === 'cartao' ? ` · fecha dia ${a.closingDay}, vence dia ${a.dueDay}` : ''}</div></div>${I.right}</li>`).join('')}</ul></section>
  <section class="card" id="categorias"><div class="card-head"><h3>Categorias</h3><button class="btn small" data-act="newCat">${I.plus} Adicionar</button></div>
    ${['despesa', 'receita'].map((k) => `<div class="sub-h">${k === 'despesa' ? 'Despesas' : 'Receitas'}</div><div class="cat-cloud">${F.state.categories.filter((c) => c.kind === k).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')).map((c) => `<button class="chip" data-act="editCat" data-id="${c.id}" style="border-color:${c.color}55">${F.esc(c.icon)} ${F.esc(c.name)}</button>`).join('')}</div>`).join('')}</section>
  <section class="card span2" id="sync"><div class="card-head"><h3>${I.sync} Sincronização iPhone ⇄ PC</h3>${last ? `<span class="small muted">última: ${new Date(last).toLocaleString('pt-BR')}</span>` : ''}</div>
    <p class="small">Os dados nunca passam por servidores do app. A sincronização usa <b>um único arquivo criptografado</b> numa pasta de nuvem que você já usa (Google Drive, OneDrive ou iCloud Drive). Use a <b>mesma senha</b> nos dois aparelhos.</p>
    ${linkable ? `<div class="sync-box"><div class="sub-h">Neste computador (sincronização automática)</div><div id="linkStatus" class="small muted">Verificando…</div><div class="btn-row" id="linkBtns"></div>
      <label class="check"><input type="checkbox" data-change="autoSync" ${F.prefs.autoSync ? 'checked' : ''}> Sincronizar automaticamente ao abrir e a cada alteração</label></div>` : ''}
    <div class="sync-box"><div class="sub-h">${linkable ? 'Manual (qualquer aparelho)' : 'Neste aparelho'}</div><div class="btn-row"><button class="btn primary" data-act="syncImport">⬇️ Receber dados do arquivo</button><button class="btn" data-act="syncExport">⬆️ Enviar dados para o arquivo</button></div>
    <details><summary class="small">Como sincronizar o iPhone com o PC — passo a passo</summary><ol class="small steps">
      <li><b>No PC (Edge ou Chrome):</b> em Ajustes › Sincronização, clique em <i>Criar arquivo de sincronização</i> e salve <code>${F.io.SYNC_NAME}</code> dentro da pasta do <b>Google Drive</b> (Meu Drive; instale o <i>Google Drive para computador</i>). A partir daí o PC sincroniza sozinho.</li>
      <li><b>No iPhone:</b> instale o app <b>Google Drive</b> e entre com a mesma conta. Em <i>Arquivos › Locais › Drive</i> ele aparece no app Arquivos (se não aparecer, ative-o em Arquivos › ⋯ › Editar).</li>
      <li>No app Finanças do iPhone, toque em <b>Receber dados do arquivo</b> e escolha <code>${F.io.SYNC_NAME}</code> em Arquivos › Drive. Os dados são <b>mesclados</b> (nada é perdido).</li>
      <li>Depois de lançar no iPhone, toque em <b>Enviar dados para o arquivo</b> › <i>Salvar em Arquivos</i> › Drive, e <b>substitua</b> o arquivo existente. O PC recebe as novidades na próxima abertura.</li>
      <li>Em caso de edição do mesmo lançamento nos dois aparelhos, vale a alteração mais recente. Exclusões também são sincronizadas.</li></ol></details></div>
  </section>
  <section class="card" id="importar"><div class="card-head"><h3>Importar extrato bancário</h3></div>
    <p class="small muted">Arquivos <b>OFX</b> (padrão dos bancos brasileiros) ou <b>CSV</b> com colunas de data, descrição e valor. Lançamentos repetidos são ignorados e as categorias são sugeridas pelo seu histórico.</p>
    <button class="btn" data-act="importBank">📥 Importar OFX/CSV</button></section>
  <section class="card"><div class="card-head"><h3>Exportar e backup</h3></div><div class="btn-col">
    <button class="btn" data-act="exportCSV">📊 Planilha de lançamentos (CSV/Excel)</button>
    <button class="btn" data-act="exportICS">📅 Lembretes de vencimento (calendário .ics)</button>
    <button class="btn" data-act="backup">🔐 Backup criptografado</button></div>
    <p class="tiny muted">O arquivo .ics cria lembretes no Calendário do iPhone ou no Outlook, com alerta na véspera de cada vencimento.</p></section>
  <section class="card" id="seguranca"><div class="card-head"><h3>${I.shield} Segurança e privacidade</h3></div>
    ${field('Bloquear automaticamente após', `<select class="input" data-change="lockMinutes">${[[1, '1 minuto'], [2, '2 minutos'], [5, '5 minutos'], [15, '15 minutos'], [30, '30 minutos'], [0, 'Nunca (não recomendado)']].map(([v, l]) => opt(v, l, F.prefs.lockMinutes)).join('')}</select>`)}
    <label class="check"><input type="checkbox" data-change="hideValues" ${F.prefs.hideValues ? 'checked' : ''}> Ocultar valores na tela (modo discreto)</label>
    <div class="btn-row"><button class="btn" data-act="changePw">Alterar senha</button><button class="btn" data-act="lock">${I.lock} Bloquear agora</button></div>
    <ul class="small muted bullets"><li>Criptografia AES-256-GCM; chave derivada da senha com PBKDF2-SHA256 (${F.ITER.toLocaleString('pt-BR')} iterações).</li><li>Sem cadastro, sem anúncios, sem rastreadores e sem envio de dados pela internet.</li><li>A tela é desfocada ao trocar de app e o cofre é bloqueado por inatividade.</li></ul>
    <button class="btn danger small" data-act="wipe">Apagar todos os dados deste aparelho</button></section>
  <section class="card"><div class="card-head"><h3>Aparência</h3></div>
    <div class="seg">${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([v, l]) => `<button class="${F.prefs.theme === v ? 'on' : ''}" data-act="theme" data-v="${v}">${l}</button>`).join('')}</div>
    <p class="tiny muted">Atalhos no computador: <b>N</b> novo lançamento · <b>/</b> buscar no extrato · <b>Ctrl+L</b> bloquear.</p>
    <p class="tiny muted">Finanças Pessoais · versão 1.0 · funciona offline.</p></section>
  </div>`;
}
UI.refreshLinkStatus = async () => {
  const st = $('#linkStatus'); if (!st) return; const h = await F.io.getHandle();
  if (h) { st.innerHTML = `Arquivo vinculado: <b>${F.esc(h.name)}</b>`; $('#linkBtns').innerHTML = `<button class="btn primary" data-act="syncNow">${I.sync} Sincronizar agora</button><button class="btn ghost" data-act="unlink">Desvincular</button>`; }
  else { st.textContent = 'Nenhum arquivo vinculado.'; $('#linkBtns').innerHTML = '<button class="btn primary" data-act="linkNew">Criar arquivo de sincronização</button><button class="btn" data-act="linkOpen">Usar arquivo existente</button>'; }
};

/* ---------- FORMULÁRIOS ---------- */
const readMoney = (inp) => F.round2(F.parseMoney(inp.value));
UI.lastAcc = () => { try { return localStorage.getItem('fin.lastAcc') || ''; } catch { return ''; } };

UI.txForm = (tx, preset = {}) => {
  const isNew = !tx;
  const t = tx ? { ...tx } : { type: preset.type || 'despesa', amount: '', description: '', categoryId: preset.categoryId || '', accountId: preset.accountId || (F.acc(UI.lastAcc()) && !F.acc(UI.lastAcc()).archived ? UI.lastAcc() : F.activeAccounts()[0]?.id), toAccountId: '', date: preset.date || F.todayStr(), paid: true, notes: '' };
  const descs = [...new Set(F.state.transactions.slice().sort((a, b) => b.date.localeCompare(a.date)).map((x) => x.description))].slice(0, 300);
  const sheet = UI.openSheet(isNew ? 'Novo lançamento' : 'Editar lançamento', `<form id="txForm" class="form" novalidate>
    <div class="seg type-seg">${[['despesa', 'Despesa'], ['receita', 'Receita'], ['transferencia', 'Transferência']].map(([v, l]) => `<button type="button" data-type="${v}" class="${t.type === v ? 'on' : ''} ${v}">${l}</button>`).join('')}</div>
    <div class="amount-big ${t.type}">${moneyInput('amount', t.amount, 'required aria-label="Valor"')}</div>
    ${field('Descrição', `<input class="input" name="description" list="descList" value="${F.esc(t.description)}" maxlength="80" autocomplete="off" placeholder="Ex.: Supermercado">`)}
    <datalist id="descList">${descs.map((d) => `<option value="${F.esc(d)}">`).join('')}</datalist>
    ${field('Categoria', '<select class="input" name="categoryId"></select>', 'f-cat')}
    <div class="field-row">${field('<span class="acc-label">Conta ou cartão</span>', `<select class="input" name="accountId">${accOptions(t.accountId)}</select>`)}${field('Para a conta', `<select class="input" name="toAccountId">${accOptions(t.toAccountId)}</select>`, 'f-to')}</div>
    <div class="field-row">${field('Data', `<input class="input" type="date" name="date" value="${t.date}" required>`)}${field('Situação', `<label class="switch"><input type="checkbox" name="paid" ${t.paid ? 'checked' : ''}><span class="paid-label"></span></label>`, 'f-paid')}</div>
    ${isNew ? `<div class="field-row">${field('Parcelar em', `<select class="input" name="inst">${Array.from({ length: 48 }, (_, i) => opt(i + 1, i ? `${i + 1}x` : 'À vista', 1)).join('')}</select>`, 'f-inst')}${field('Repetir', `<select class="input" name="repeat">${opt('', 'Não repetir', '')}${opt('mensal', 'Todo mês', '')}${opt('semanal', 'Toda semana', '')}${opt('anual', 'Todo ano', '')}</select>`, 'f-rep')}</div><div class="hint small f-inst-hint" hidden></div>` : ''}
    ${t.installment ? `<div class="hint small">Parcela ${t.installment.n} de ${t.installment.total}.</div>` : ''}${t.recurringId ? '<div class="hint small">Lançamento gerado por uma recorrência. Alterações aqui valem só para este mês.</div>' : ''}
    ${field('Observações', `<textarea class="input" name="notes" rows="2" maxlength="500">${F.esc(t.notes || '')}</textarea>`)}
    <div class="form-actions">${isNew ? '' : '<button type="button" class="btn danger ghost" data-del>Excluir</button>'}<button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Salvar</button></div>
  </form>`);
  const f = $('#txForm'); let type = t.type;
  const sync = () => {
    sheet.querySelector('.amount-big').className = `amount-big ${type}`;
    const tr = type === 'transferencia'; const card = F.isCard(f.accountId.value);
    sheet.querySelector('.f-cat').hidden = tr; sheet.querySelector('.f-to').hidden = !tr;
    sheet.querySelector('.f-paid').hidden = card || tr;
    sheet.querySelector('.acc-label').textContent = tr ? 'Da conta' : type === 'receita' ? 'Conta de destino' : 'Conta ou cartão';
    sheet.querySelector('.paid-label').textContent = type === 'receita' ? (f.paid.checked ? 'Recebido' : 'A receber') : (f.paid.checked ? 'Pago' : 'A pagar');
    const cur = f.categoryId.value || t.categoryId; f.categoryId.innerHTML = catOptions(type === 'receita' ? 'receita' : 'despesa', cur);
    if (isNew) {
      sheet.querySelector('.f-inst').hidden = type !== 'despesa';
      const n = Number(f.inst.value); const v = readMoney(f.amount); const hint = sheet.querySelector('.f-inst-hint');
      hint.hidden = !(n > 1 && type === 'despesa'); if (n > 1 && v > 0) hint.textContent = `${n}x de ${F.money(v / n)} — o valor informado é o total da compra. Uma parcela por mês a partir da data escolhida.`;
      if (n > 1) f.repeat.value = ''; sheet.querySelector('.f-rep').hidden = n > 1;
    }
  };
  sync();
  sheet.querySelector('.type-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (!b) return; type = b.dataset.type; $$('.type-seg button', sheet).forEach((x) => x.classList.toggle('on', x === b)); f.categoryId.value = ''; t.categoryId = ''; sync(); });
  f.addEventListener('change', sync);
  f.amount.addEventListener('blur', () => { const v = F.parseMoney(f.amount.value); if (!isNaN(v) && f.amount.value) f.amount.value = F.numStr(Math.abs(v)); sync(); });
  f.description.addEventListener('change', () => { if (!isNew || type === 'transferencia') return; const s = F.suggestFromHistory(f.description.value, type); if (s) { f.categoryId.value = s.categoryId; if (s.accountId && F.acc(s.accountId) && !F.acc(s.accountId).archived) f.accountId.value = s.accountId; if (!f.amount.value) f.amount.value = F.numStr(s.amount); sync(); } });
  if (isNew) setTimeout(() => f.amount.focus(), 120);
  const del = sheet.querySelector('[data-del]'); if (del) del.addEventListener('click', () => UI.deleteTx(tx));
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = readMoney(f.amount); if (!(amount > 0)) { UI.toast('Informe um valor maior que zero.'); f.amount.focus(); return; }
    const accountId = f.accountId.value; if (!accountId) { UI.toast('Cadastre uma conta em Ajustes primeiro.'); return; }
    const tr = type === 'transferencia'; const toAccountId = tr ? f.toAccountId.value : null;
    if (tr && (!toAccountId || toAccountId === accountId)) { UI.toast('Escolha contas de origem e destino diferentes.'); return; }
    const categoryId = tr ? null : f.categoryId.value; if (!tr && !categoryId) { UI.toast('Escolha uma categoria.'); return; }
    const card = F.isCard(accountId); const paid = tr || card ? true : f.paid.checked;
    const description = f.description.value.trim() || (tr ? 'Transferência' : F.cat(categoryId)?.name || 'Lançamento');
    const base = { type, amount, description, categoryId, accountId, toAccountId, date: f.date.value || F.todayStr(), paid, notes: f.notes.value.trim() };
    try { localStorage.setItem('fin.lastAcc', accountId); } catch { /* */ }
    if (isNew && f.repeat.value) {
      const r = F.upsert('recurring', { type, amount, description, categoryId, accountId, toAccountId, frequency: f.repeat.value, day: Number(base.date.slice(8, 10)), startDate: base.date, endDate: null, active: true });
      F.genRecurring(); const first = F.get('transactions', F.recTxId(r, base.date)); if (first) { first.paid = paid; first.notes = base.notes; F.upsert('transactions', first); }
      for (const x of F.state.transactions) if (x.recurringId === r.id && x.date <= F.todayStr() && x.date !== base.date && !card) x.paid = paid;
    } else if (isNew && type === 'despesa' && Number(f.inst.value) > 1) {
      const n = Number(f.inst.value); const per = Math.floor((amount / n) * 100) / 100; const first = F.round2(amount - per * (n - 1)); const gid = F.uid();
      for (let i = 0; i < n; i++) F.upsert('transactions', { ...base, amount: i ? per : first, date: F.addMonthsToDate(base.date, i), paid: card ? true : i === 0 ? paid : false, installment: { n: i + 1, total: n, groupId: gid } });
    } else F.upsert('transactions', { ...(tx || {}), ...base });
    await F.save(); UI.closeSheet(); UI.render(); UI.toast(isNew ? 'Lançamento salvo.' : 'Alterações salvas.');
  });
};
UI.deleteTx = async (tx) => {
  if (tx.installment) {
    const ch = await UI.choose(`Este lançamento é a parcela ${tx.installment.n}/${tx.installment.total}. O que deseja excluir?`, [{ val: 'one', label: 'Somente esta parcela', cls: 'danger' }, { val: 'next', label: 'Esta e as próximas', cls: 'danger' }, { val: 'all', label: 'Todas as parcelas', cls: 'danger' }]);
    if (!ch) return;
    const g = F.state.transactions.filter((x) => x.installment && x.installment.groupId === tx.installment.groupId);
    for (const x of g) if (ch === 'all' || (ch === 'next' && x.installment.n >= tx.installment.n) || (ch === 'one' && x.id === tx.id)) F.remove('transactions', x.id);
  } else {
    if (!(await UI.confirm(`Excluir “${F.esc(tx.description)}”?${tx.recurringId ? '<br><span class="small muted">Somente este mês. Para parar de gerar, edite a recorrência em Planejar.</span>' : ''}`, 'Excluir', true))) return;
    F.remove('transactions', tx.id);
  }
  await F.save(); UI.closeSheet(); UI.render(); UI.toast('Excluído.');
};

UI.recForm = (r) => {
  const isNew = !r; const x = r ? { ...r } : { type: 'despesa', amount: '', description: '', categoryId: '', accountId: F.activeAccounts()[0]?.id, toAccountId: '', frequency: 'mensal', startDate: F.todayStr(), endDate: '', active: true };
  const sheet = UI.openSheet(isNew ? 'Nova recorrência' : 'Editar recorrência', `<form id="recForm" class="form">
    <div class="seg type-seg">${[['despesa', 'Despesa'], ['receita', 'Receita'], ['transferencia', 'Transferência']].map(([v, l]) => `<button type="button" data-type="${v}" class="${x.type === v ? 'on' : ''}">${l}</button>`).join('')}</div>
    ${field('Descrição', `<input class="input" name="description" value="${F.esc(x.description)}" required maxlength="80" placeholder="Ex.: Aluguel, Salário, Netflix">`)}
    ${field('Valor', moneyInput('amount', x.amount, 'required'))}
    ${field('Categoria', '<select class="input" name="categoryId"></select>', 'f-cat')}
    <div class="field-row">${field('Conta', `<select class="input" name="accountId">${accOptions(x.accountId)}</select>`)}${field('Para a conta', `<select class="input" name="toAccountId">${accOptions(x.toAccountId)}</select>`, 'f-to')}</div>
    <div class="field-row">${field('Frequência', `<select class="input" name="frequency">${opt('mensal', 'Mensal', x.frequency)}${opt('semanal', 'Semanal', x.frequency)}${opt('anual', 'Anual', x.frequency)}</select>`)}${field('Primeira data', `<input class="input" type="date" name="startDate" value="${x.startDate}" required>`)}</div>
    ${field('Termina em (opcional)', `<input class="input" type="date" name="endDate" value="${x.endDate || ''}">`)}
    <label class="check"><input type="checkbox" name="active" ${x.active ? 'checked' : ''}> Ativa (gera lançamentos previstos automaticamente)</label>
    <div class="form-actions">${isNew ? '' : '<button type="button" class="btn danger ghost" data-del>Excluir</button>'}<button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Salvar</button></div></form>`);
  const f = $('#recForm'); let type = x.type;
  const sync = () => { const tr = type === 'transferencia'; sheet.querySelector('.f-cat').hidden = tr; sheet.querySelector('.f-to').hidden = !tr; f.categoryId.innerHTML = catOptions(type === 'receita' ? 'receita' : 'despesa', f.categoryId.value || x.categoryId); };
  sync();
  sheet.querySelector('.type-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (!b) return; type = b.dataset.type; $$('.type-seg button', sheet).forEach((y) => y.classList.toggle('on', y === b)); x.categoryId = ''; f.categoryId.value = ''; sync(); });
  const del = sheet.querySelector('[data-del]');
  if (del) del.addEventListener('click', async () => {
    if (!(await UI.confirm('Excluir esta recorrência? Os lançamentos futuros ainda não pagos também serão removidos; o histórico fica preservado.', 'Excluir', true))) return;
    for (const t of F.state.transactions.slice()) if (t.recurringId === r.id && !t.paid && t.date >= F.todayStr()) F.remove('transactions', t.id);
    F.remove('recurring', r.id); await F.save(); UI.closeSheet(); UI.render(); UI.toast('Recorrência excluída.');
  });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = readMoney(f.amount); if (!(amount > 0)) return UI.toast('Informe um valor maior que zero.');
    const tr = type === 'transferencia'; if (tr && f.toAccountId.value === f.accountId.value) return UI.toast('Escolha contas diferentes.');
    const obj = F.upsert('recurring', { ...(r || {}), type, amount, description: f.description.value.trim(), categoryId: tr ? null : f.categoryId.value, accountId: f.accountId.value, toAccountId: tr ? f.toAccountId.value : null, frequency: f.frequency.value, day: Number(f.startDate.value.slice(8, 10)), startDate: f.startDate.value, endDate: f.endDate.value || null, active: f.active.checked });
    const today = F.todayStr(); const valid = new Set(obj.active ? F.recDates(obj, F.endOfMonth(F.addMonths(F.curMonth(), 1))) : []);
    for (const t of F.state.transactions.slice()) {
      if (t.recurringId !== obj.id || t.date < today || (t.paid && !F.isCard(t.accountId))) continue;
      if (!valid.has(t.date)) F.remove('transactions', t.id);
      else F.upsert('transactions', { ...t, type: obj.type, amount: obj.amount, description: obj.description, categoryId: obj.categoryId, accountId: obj.accountId, toAccountId: obj.toAccountId, paid: F.isCard(obj.accountId) });
    }
    F.genRecurring(); await F.save(); UI.closeSheet(); UI.render(); UI.toast('Recorrência salva.');
  });
};

UI.accForm = (a) => {
  const isNew = !a; const x = a ? { ...a } : { name: '', type: 'corrente', initialBalance: 0, color: F.COLORS[F.state.accounts.length % F.COLORS.length], limit: '', closingDay: 1, dueDay: 10, archived: false };
  const sheet = UI.openSheet(isNew ? 'Nova conta ou cartão' : 'Editar conta', `<form id="accForm" class="form">
    ${field('Tipo', `<select class="input" name="type">${Object.entries(F.ACC_TYPES).map(([k, l]) => opt(k, `${ACC_ICON[k]} ${l}`, x.type)).join('')}</select>`)}
    ${field('Nome', `<input class="input" name="name" value="${F.esc(x.name)}" required maxlength="40" placeholder="Ex.: Banco X, Cartão Y">`)}
    ${field('<span class="ib-label">Saldo inicial</span>', moneyInput('initialBalance', x.type === 'cartao' ? Math.abs(x.initialBalance || 0) : x.initialBalance), 'f-ib')}
    <div class="f-card"><div class="field-row">${field('Limite', moneyInput('limit', x.limit))}${field('Dia do fechamento', `<input class="input" type="number" name="closingDay" min="1" max="31" value="${x.closingDay || 1}">`)}${field('Dia do vencimento', `<input class="input" type="number" name="dueDay" min="1" max="31" value="${x.dueDay || 10}">`)}</div></div>
    ${field('Cor', `<div class="colors">${F.COLORS.map((c) => `<label><input type="radio" name="color" value="${c}" ${x.color === c ? 'checked' : ''}><i style="background:${c}"></i></label>`).join('')}</div>`)}
    ${isNew ? '' : `<label class="check"><input type="checkbox" name="archived" ${x.archived ? 'checked' : ''}> Arquivar (some das listas, mas o histórico é mantido)</label>`}
    <div class="form-actions">${isNew ? '' : '<button type="button" class="btn danger ghost" data-del>Excluir</button>'}<button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Salvar</button></div></form>`);
  const f = $('#accForm');
  const sync = () => { const card = f.type.value === 'cartao'; sheet.querySelector('.f-card').hidden = !card; sheet.querySelector('.ib-label').textContent = card ? 'Saldo devedor já existente (fora das faturas lançadas)' : 'Saldo atual / inicial'; };
  sync(); f.type.addEventListener('change', sync);
  const del = sheet.querySelector('[data-del]');
  if (del) del.addEventListener('click', async () => {
    const used = F.state.transactions.some((t) => t.accountId === a.id || t.toAccountId === a.id) || F.state.recurring.some((r) => r.accountId === a.id || r.toAccountId === a.id);
    if (used) return UI.info('Esta conta tem lançamentos ou recorrências. Para preservar seu histórico, use a opção <b>Arquivar</b>.');
    if (!(await UI.confirm(`Excluir a conta “${F.esc(a.name)}”?`, 'Excluir', true))) return;
    F.remove('accounts', a.id); await F.save(); UI.closeSheet(); UI.render();
  });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); const card = f.type.value === 'cartao'; let ib = F.parseMoney(f.initialBalance.value); if (isNaN(ib)) ib = 0;
    F.upsert('accounts', { ...(a || {}), name: f.name.value.trim(), type: f.type.value, initialBalance: card ? -Math.abs(ib) : F.round2(ib), color: (f.querySelector('[name=color]:checked') || {}).value || x.color, limit: card ? readMoney(f.limit) || 0 : undefined, closingDay: card ? F.clamp(Number(f.closingDay.value) || 1, 1, 31) : undefined, dueDay: card ? F.clamp(Number(f.dueDay.value) || 10, 1, 31) : undefined, archived: f.archived ? f.archived.checked : false });
    await F.save(); UI.closeSheet(); UI.render(); UI.toast('Conta salva.');
  });
};

UI.catForm = (c) => {
  const isNew = !c; const x = c ? { ...c } : { name: '', icon: '🏷️', kind: 'despesa', group: 'estilo', color: F.COLORS[F.state.categories.length % F.COLORS.length] };
  const sheet = UI.openSheet(isNew ? 'Nova categoria' : 'Editar categoria', `<form id="catForm" class="form">
    <div class="field-row">${field('Ícone', `<input class="input emoji-in" name="icon" value="${F.esc(x.icon)}" maxlength="4">`)}${field('Nome', `<input class="input" name="name" value="${F.esc(x.name)}" required maxlength="40">`)}</div>
    ${field('Tipo', `<select class="input" name="kind">${opt('despesa', 'Despesa', x.kind)}${opt('receita', 'Receita', x.kind)}</select>`)}
    ${field('Grupo (regra 50/30/20)', `<select class="input" name="group">${Object.entries(F.GROUPS).map(([k, l]) => opt(k, l, x.group)).join('')}</select>`, 'f-group')}
    ${field('Cor', `<div class="colors">${F.COLORS.map((col) => `<label><input type="radio" name="color" value="${col}" ${x.color === col ? 'checked' : ''}><i style="background:${col}"></i></label>`).join('')}</div>`)}
    <div class="form-actions">${isNew ? '' : '<button type="button" class="btn danger ghost" data-del>Excluir</button>'}<button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Salvar</button></div></form>`);
  const f = $('#catForm'); const sync = () => { sheet.querySelector('.f-group').hidden = f.kind.value !== 'despesa'; }; sync(); f.kind.addEventListener('change', sync);
  const del = sheet.querySelector('[data-del]');
  if (del) del.addEventListener('click', async () => {
    const others = F.state.categories.filter((y) => y.kind === c.kind && y.id !== c.id); if (!others.length) return UI.info('É preciso manter ao menos uma categoria deste tipo.');
    const target = others.find((y) => /outr/i.test(y.name)) || others[0]; const n = F.state.transactions.filter((t) => t.categoryId === c.id).length;
    if (!(await UI.confirm(`Excluir “${F.esc(c.name)}”?${n ? ` Os ${n} lançamento(s) desta categoria serão movidos para “${F.esc(target.name)}”.` : ''}`, 'Excluir', true))) return;
    for (const t of F.state.transactions) if (t.categoryId === c.id) F.upsert('transactions', { ...t, categoryId: target.id });
    for (const r of F.state.recurring) if (r.categoryId === c.id) F.upsert('recurring', { ...r, categoryId: target.id });
    for (const b of F.state.budgets.slice()) if (b.categoryId === c.id) F.remove('budgets', b.id);
    F.remove('categories', c.id); await F.save(); UI.closeSheet(); UI.render();
  });
  f.addEventListener('submit', async (e) => { e.preventDefault(); F.upsert('categories', { ...(c || {}), name: f.name.value.trim(), icon: f.icon.value.trim() || '🏷️', kind: f.kind.value, group: f.kind.value === 'despesa' ? f.group.value : null, color: (f.querySelector('[name=color]:checked') || {}).value || x.color }); await F.save(); UI.closeSheet(); UI.render(); UI.toast('Categoria salva.'); });
};

UI.budgetForm = () => {
  const avg = F.avgMonths(3); const cats = F.state.categories.filter((c) => c.kind === 'despesa').sort((a, b) => (avg.byCat[b.id] || 0) - (avg.byCat[a.id] || 0) || a.name.localeCompare(b.name, 'pt-BR'));
  UI.openSheet('Limites mensais por categoria', `<form id="budForm" class="form">
    <p class="small muted">O limite vale para todos os meses. Ao lado, a média de gastos dos últimos meses${avg.months.length ? '' : ' (ainda sem histórico)'}. Deixe em branco para não orçar a categoria.</p>
    <button type="button" class="btn small" data-fill>Preencher com a média (arredondada)</button>
    <ul class="rows budget-edit">${cats.map((c) => { const b = F.budgetFor(c.id); return `<li class="row">${catBadge(c)}<div class="grow"><div>${F.esc(c.name)}</div><div class="tiny muted">média ${F.esc(F.money(avg.byCat[c.id] || 0))}</div></div>${moneyInput('b_' + c.id, b ? b.amount : '', `data-avg="${Math.ceil((avg.byCat[c.id] || 0) / 10) * 10}"`)}</li>`; }).join('')}</ul>
    <div class="form-actions sticky"><button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Salvar orçamento</button></div></form>`, { wide: true });
  const f = $('#budForm');
  f.querySelector('[data-fill]').addEventListener('click', () => { $$('input[data-avg]', f).forEach((i) => { const v = Number(i.dataset.avg); if (v > 0 && !i.value) i.value = F.numStr(v); }); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    for (const c of cats) {
      const v = F.parseMoney(f['b_' + c.id].value); const b = F.budgetFor(c.id);
      if (v > 0) F.upsert('budgets', { ...(b || {}), categoryId: c.id, amount: F.round2(v) }); else if (b) F.remove('budgets', b.id);
    }
    await F.save(); UI.closeSheet(); UI.render(); UI.toast('Orçamento salvo.');
  });
};

UI.goalForm = (g, preset) => {
  const isNew = !g; const avg = F.avgMonths(3);
  const x = g ? { ...g } : preset === 'reserva' ? { name: 'Reserva de emergência', icon: '🛟', target: F.round2(Math.ceil(((avg.essencial || avg.despesas || 3000) * (F.state.settings.emergencyMonthsGoal || 6)) / 100) * 100), deadline: F.addMonths(F.curMonth(), 12), color: '#0891b2' } : { name: '', icon: '🎯', target: '', deadline: '', color: F.COLORS[F.state.goals.length % F.COLORS.length] };
  const sheet = UI.openSheet(isNew ? 'Nova meta' : 'Editar meta', `<form id="goalForm" class="form">
    <div class="field-row">${field('Ícone', `<input class="input emoji-in" name="icon" value="${F.esc(x.icon)}" maxlength="4">`)}${field('Nome da meta', `<input class="input" name="name" value="${F.esc(x.name)}" required maxlength="40">`)}</div>
    <div class="field-row">${field('Valor alvo', moneyInput('target', x.target, 'required'))}${field('Prazo (mês)', `<input class="input" type="month" name="deadline" value="${x.deadline || ''}">`)}</div>
    ${isNew ? field('Já tenho guardado (opcional)', moneyInput('initial', '')) : ''}
    ${field('Cor', `<div class="colors">${F.COLORS.map((col) => `<label><input type="radio" name="color" value="${col}" ${x.color === col ? 'checked' : ''}><i style="background:${col}"></i></label>`).join('')}</div>`)}
    <div class="form-actions">${isNew ? '' : '<button type="button" class="btn danger ghost" data-del>Excluir</button>'}<button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Salvar</button></div></form>`);
  const f = $('#goalForm'); const del = sheet.querySelector('[data-del]');
  if (del) del.addEventListener('click', async () => { if (!(await UI.confirm(`Excluir a meta “${F.esc(g.name)}”?`, 'Excluir', true))) return; F.remove('goals', g.id); await F.save(); UI.closeSheet(); UI.render(); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); const target = readMoney(f.target); if (!(target > 0)) return UI.toast('Informe o valor alvo.');
    const contributions = g ? g.contributions || [] : []; const ini = isNew ? readMoney(f.initial) : 0;
    if (ini > 0) contributions.push({ id: F.uid(), date: F.todayStr(), amount: ini });
    F.upsert('goals', { ...(g || {}), name: f.name.value.trim(), icon: f.icon.value.trim() || '🎯', target, deadline: f.deadline.value || null, color: (f.querySelector('[name=color]:checked') || {}).value || x.color, contributions });
    await F.save(); UI.closeSheet(); UI.render(); UI.toast('Meta salva.');
  });
};
UI.contribForm = (g, sign) => {
  UI.openSheet(sign > 0 ? `Guardar em “${g.name}”` : `Retirar de “${g.name}”`, `<form id="cForm" class="form">${field('Valor', moneyInput('amount', '', 'required'))}${field('Data', `<input class="input" type="date" name="date" value="${F.todayStr()}">`)}
    <p class="tiny muted">Dica: se o dinheiro foi de fato para outra conta (poupança, investimento), registre também uma transferência para manter os saldos corretos.</p>
    <div class="form-actions"><button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Confirmar</button></div></form>`);
  const f = $('#cForm'); setTimeout(() => f.amount.focus(), 100);
  f.addEventListener('submit', async (e) => { e.preventDefault(); const v = readMoney(f.amount); if (!(v > 0)) return UI.toast('Informe um valor.'); g.contributions = (g.contributions || []).concat({ id: F.uid(), date: f.date.value, amount: sign * v }); F.upsert('goals', g); await F.save(); UI.closeSheet(); UI.render(); UI.toast(sign > 0 ? 'Valor guardado! 💪' : 'Retirada registrada.'); });
};
UI.debtForm = (d) => {
  const isNew = !d; const x = d ? { ...d } : { name: '', balance: '', rate: '', minPayment: '' };
  const sheet = UI.openSheet(isNew ? 'Nova dívida' : 'Editar dívida', `<form id="debtForm" class="form">
    ${field('Nome', `<input class="input" name="name" value="${F.esc(x.name)}" required maxlength="40" placeholder="Ex.: Financiamento, Empréstimo, Cheque especial">`)}
    <div class="field-row">${field('Saldo devedor atual', moneyInput('balance', x.balance, 'required'))}${field('Juros (% ao mês)', `<input class="input" name="rate" inputmode="decimal" value="${x.rate === '' ? '' : String(x.rate).replace('.', ',')}" placeholder="Ex.: 1,99">`)}</div>
    ${field('Parcela / pagamento mínimo mensal', moneyInput('minPayment', x.minPayment, 'required'))}
    <p class="tiny muted">Atualize o saldo devedor de tempos em tempos (consulte o app do banco). Para registrar o pagamento mensal, use um lançamento na categoria “Pagamento de dívidas”.</p>
    <div class="form-actions">${isNew ? '' : '<button type="button" class="btn danger ghost" data-del>Excluir</button>'}<button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Salvar</button></div></form>`);
  const f = $('#debtForm'); const del = sheet.querySelector('[data-del]');
  if (del) del.addEventListener('click', async () => { if (!(await UI.confirm(`Excluir “${F.esc(d.name)}”?`, 'Excluir', true))) return; F.remove('debts', d.id); await F.save(); UI.closeSheet(); UI.render(); });
  f.addEventListener('submit', async (e) => { e.preventDefault(); const rate = F.parseMoney(f.rate.value); F.upsert('debts', { ...(d || {}), name: f.name.value.trim(), balance: readMoney(f.balance) || 0, rate: isNaN(rate) ? 0 : rate, minPayment: readMoney(f.minPayment) || 0 }); await F.save(); UI.closeSheet(); UI.render(); UI.toast('Dívida salva.'); });
};
UI.cardDetail = (card) => {
  const ci = F.cardInfo(card); const keys = [F.addMonths(ci.openKey, -2), F.addMonths(ci.openKey, -1), ci.openKey, F.addMonths(ci.openKey, 1), F.addMonths(ci.openKey, 2)];
  UI.openSheet(card.name, `<div class="sum3"><div><span class="label">Fatura aberta</span>${money(ci.openTotal, 'neg')}<span class="tiny muted">fecha ${F.dateShort(ci.openClose)} · vence ${F.dateShort(ci.openDue)}</span></div><div><span class="label">Fechada a pagar</span>${money(ci.payable, ci.payable > 0 ? 'neg' : '')}${ci.payable > 0 ? `<span class="tiny muted">vence ${F.dateShort(ci.payableDue)}</span>` : ''}</div><div><span class="label">Limite disponível</span>${card.limit ? money(ci.available) : '<span class="muted">—</span>'}</div></div>
    <div class="sub-h">Faturas</div><ul class="rows compact">${keys.map((k) => `<li class="row"><span class="grow">${F.monthLabel(k)} <span class="tiny muted">vence ${F.dateShort(F.invoiceDue(card, k))}</span></span>${money(F.invoiceTotal(card, k), 'neg')}</li>`).join('')}</ul>
    <div class="form-actions"><button class="btn" data-act="accExtrato" data-id="${card.id}">Ver lançamentos</button><button class="btn" data-act="editAcc" data-id="${card.id}">Editar cartão</button><button class="btn primary" data-act="payInvoice" data-id="${card.id}">Pagar fatura</button></div>`);
};
UI.payForm = (card) => {
  const ci = F.cardInfo(card); const def = ci.payable > 0 ? ci.payable : Math.max(0, ci.openTotal);
  UI.openSheet(`Pagar fatura — ${card.name}`, `<form id="payForm" class="form">
    ${field('Valor do pagamento', moneyInput('amount', def, 'required'))}
    <div class="chips">${ci.payable > 0 ? `<button type="button" class="chip" data-v="${ci.payable}">Fatura anterior ${F.esc(F.money(ci.payable))}</button>` : ''}${ci.openTotal > 0 ? `<button type="button" class="chip" data-v="${ci.openTotal}">Fatura ${F.esc(F.monthShort(ci.openKey))} ${F.esc(F.money(ci.openTotal))}</button>` : ''}<button type="button" class="chip" data-v="${Math.max(0, ci.owedNow)}">Total devido ${F.esc(F.money(Math.max(0, ci.owedNow)))}</button></div>
    <div class="field-row">${field('Pagar com a conta', `<select class="input" name="from">${accOptions('', (a) => a.type !== 'cartao')}</select>`)}${field('Data', `<input class="input" type="date" name="date" value="${F.todayStr()}">`)}</div>
    <p class="tiny muted">O pagamento é registrado como transferência (não conta como despesa de novo — as compras já foram contabilizadas nas categorias).</p>
    <div class="form-actions"><button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Registrar pagamento</button></div></form>`);
  const f = $('#payForm');
  f.addEventListener('click', (e) => { const c = e.target.closest('[data-v]'); if (c) f.amount.value = F.numStr(Number(c.dataset.v)); });
  f.addEventListener('submit', async (e) => { e.preventDefault(); const v = readMoney(f.amount); if (!(v > 0)) return UI.toast('Informe o valor.'); if (!f.from.value) return UI.toast('Cadastre uma conta bancária.'); F.upsert('transactions', { type: 'transferencia', amount: v, description: `Pagamento da fatura ${card.name}`, accountId: f.from.value, toAccountId: card.id, date: f.date.value, paid: true, notes: '' }); await F.save(); UI.closeSheet(); UI.render(); UI.toast('Pagamento registrado.'); });
};
UI.importFlow = async () => {
  const file = await F.io.pickFile(); if (!file) return;
  let text = await F.io.readText(file); if (text.includes('�')) text = await F.io.readTextLatin(file);
  let rows; try { rows = /<OFX>|OFXHEADER/i.test(text) ? F.io.parseOFX(text) : F.io.parseCSV(text); } catch (e) { return UI.info(F.esc(e.message)); }
  if (!rows.length) return UI.info('Não encontrei lançamentos nesse arquivo. Verifique se é um extrato OFX ou CSV.');
  const isCSV = !/<OFX>|OFXHEADER/i.test(text);
  const sheet = UI.openSheet(`Importar ${file.name}`, `<form id="impForm" class="form">
    ${field('Importar para a conta', `<select class="input" name="acc">${accOptions(UI.lastAcc())}</select>`)}
    <label class="check"><input type="checkbox" name="inv"> Valores positivos são gastos (comum em faturas de cartão em CSV)</label>
    <div id="impPrev"></div>
    <div class="form-actions sticky"><button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Importar</button></div></form>`, { wide: true });
  const f = $('#impForm'); let prep = [];
  const prev = () => {
    prep = F.io.prepareImport(rows, f.acc.value, f.inv.checked); const nw = prep.filter((p) => !p.dup);
    $('#impPrev').innerHTML = `<div class="hint">${nw.length} novo(s) lançamento(s)${prep.length - nw.length ? ` · ${prep.length - nw.length} já importado(s) antes serão ignorados` : ''}. Revise as categorias abaixo.</div>
    <ul class="rows compact imp">${nw.slice(0, 300).map((p, i) => `<li class="row"><span class="small muted">${F.dateShort(p.date)}</span><span class="grow small">${F.esc(p.description)}</span><select class="input sm" data-i="${prep.indexOf(p)}">${catOptions(p.type === 'receita' ? 'receita' : 'despesa', p.categoryId)}</select>${money(p.type === 'despesa' ? -p.amount : p.amount, p.type === 'despesa' ? 'neg' : 'pos')}</li>`).join('')}</ul>${nw.length > 300 ? '<p class="tiny muted">Mostrando os 300 primeiros.</p>' : ''}`;
  };
  if (isCSV && F.isCard(f.acc.value)) f.inv.checked = true;
  prev(); f.acc.addEventListener('change', () => { if (isCSV) f.inv.checked = F.isCard(f.acc.value); prev(); }); f.inv.addEventListener('change', prev);
  sheet.addEventListener('change', (e) => { const s = e.target.closest('select[data-i]'); if (s) prep[Number(s.dataset.i)].categoryId = s.value; });
  f.addEventListener('submit', async (e) => { e.preventDefault(); const nw = prep.filter((p) => !p.dup); for (const p of nw) { delete p.dup; F.upsert('transactions', p); } await F.save(); UI.closeSheet(); UI.render(); UI.toast(`${nw.length} lançamento(s) importado(s).`); });
};
UI.changePwForm = () => {
  UI.openSheet('Alterar senha', `<form id="pwForm" class="form">${field('Senha atual', '<input class="input" type="password" name="old" autocomplete="current-password" required>')}${field('Nova senha (mín. 6)', '<input class="input" type="password" name="n1" autocomplete="new-password" minlength="6" required>')}${field('Repita a nova senha', '<input class="input" type="password" name="n2" autocomplete="new-password" required>')}
    <p class="tiny muted">Lembre de usar a mesma senha nos outros aparelhos para a sincronização funcionar sem pedir senha.</p>
    <div class="form-actions"><button type="button" class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn primary" type="submit">Alterar</button></div></form>`);
  const f = $('#pwForm');
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (f.n1.value.length < 6) return UI.toast('A nova senha precisa ter 6+ caracteres.'); if (f.n1.value !== f.n2.value) return UI.toast('As senhas não conferem.');
    try { await F.changePassword(f.old.value, f.n1.value); UI.closeSheet(); UI.toast('Senha alterada.'); } catch { UI.toast('Senha atual incorreta.'); }
  });
};

/* ---------- sincronização ---------- */
UI.askFilePw = (retry) => UI.askPassword('Este arquivo foi criado com outra senha. Digite a senha usada no outro aparelho:', retry);
UI.autoSync = async (onOpen = false) => {
  if (!F.io.canLink() || !F.prefs.autoSync || UI._syncing || !F.state) return;
  const h = await F.io.getHandle(); if (!h) return;
  UI._syncing = true; $('#btnSync').classList.add('spin');
  try {
    const r = await F.io.syncNow({ interactive: false, askPassword: onOpen ? UI.askFilePw : async () => null });
    if (r.ok && r.added > 0) { UI.render(); UI.toast(`Sincronizado: ${r.added} novidade(s) recebida(s).`); }
    $('#btnSync').classList.toggle('attn', !r.ok && r.reason === 'perm');
  } catch (e) { console.warn(e); $('#btnSync').classList.add('attn'); }
  finally { UI._syncing = false; $('#btnSync').classList.remove('spin'); }
};
F.onChange = () => { if (UI._syncing) return; clearTimeout(UI._st); UI._st = setTimeout(() => UI.autoSync(false), 4000); };

/* ---------- ações (delegação de eventos) ---------- */
const A = {
  tab: (el) => UI.go(el.dataset.tab),
  newTx: () => UI.txForm(null, UI.tab === 'extrato' && UI.filt.acc ? { accountId: UI.filt.acc } : {}),
  editTx: (el) => { const t = F.get('transactions', el.dataset.id); if (t) UI.txForm(t); },
  togglePaid: async (el) => { const t = F.get('transactions', el.dataset.id); if (!t) return; F.upsert('transactions', { ...t, paid: !t.paid }); await F.save(); UI.render(); UI.toast(t.paid ? 'Marcado como pendente.' : t.type === 'receita' ? 'Recebimento confirmado.' : 'Pagamento confirmado.'); },
  closeSheet: () => UI.closeSheet(),
  closeSheetBg: (el, e) => { if (e.target === el) UI.closeSheet(); },
  month: (el) => { UI[el.dataset.key] = F.addMonths(UI[el.dataset.key], Number(el.dataset.d)); UI.render(); },
  monthToday: (el) => { UI[el.dataset.key] = F.curMonth(); UI.render(); },
  filtType: (el) => { UI.filt.type = el.dataset.v; UI.render(); },
  clearCat: () => { UI.filt.cat = ''; UI.render(); },
  catExtrato: (el) => { UI.filt = { type: 'all', q: '', acc: '', cat: el.dataset.id }; UI.month = el.dataset.m || UI.month; UI.go('extrato'); },
  accExtrato: (el) => { UI.closeSheet(); UI.filt = { type: 'all', q: '', acc: el.dataset.id, cat: '' }; UI.go('extrato'); },
  goExtrato: () => { UI.filt = { type: 'all', q: '', acc: '', cat: '' }; UI.month = F.curMonth(); UI.go('extrato'); },
  goHealth: () => { UI.rMonth = F.curMonth(); UI.go('relatorios'); },
  goPlan: (el) => { UI.plan = el.dataset.p; UI.go('planejar'); },
  goAccounts: () => { UI.go('ajustes'); setTimeout(() => $('#contas')?.scrollIntoView({ behavior: 'smooth' }), 50); },
  planTab: (el) => { UI.plan = el.dataset.p; UI.render(); },
  editBudgets: () => UI.budgetForm(),
  newGoal: (el) => UI.goalForm(null, el.dataset.preset), editGoal: (el) => UI.goalForm(F.get('goals', el.dataset.id)),
  contrib: (el) => UI.contribForm(F.get('goals', el.dataset.id), Number(el.dataset.sign)),
  delContrib: async (el) => { const g = F.get('goals', el.dataset.id); if (!(await UI.confirm('Excluir este registro?', 'Excluir', true))) return; g.contributions = g.contributions.filter((c) => c.id !== el.dataset.c); F.upsert('goals', g); await F.save(); UI.render(); },
  newDebt: () => UI.debtForm(), editDebt: (el) => UI.debtForm(F.get('debts', el.dataset.id)),
  debtStrat: (el) => { UI.debtStrat = el.dataset.v; UI.render(); },
  newRec: () => UI.recForm(), editRec: (el) => UI.recForm(F.get('recurring', el.dataset.id)),
  newAcc: () => UI.accForm(), editAcc: (el) => { UI.closeSheet(); UI.accForm(F.get('accounts', el.dataset.id)); },
  cardDetail: (el) => UI.cardDetail(F.get('accounts', el.dataset.id)),
  payInvoice: (el) => { UI.closeSheet(); UI.payForm(F.get('accounts', el.dataset.id)); },
  newCat: () => UI.catForm(), editCat: (el) => UI.catForm(F.get('categories', el.dataset.id)),
  importBank: () => UI.importFlow(),
  exportCSV: async () => { await F.io.saveFile(`lancamentos-${F.todayStr()}.csv`, F.io.exportCSV(), 'text/csv;charset=utf-8'); },
  exportICS: async () => { await F.io.saveFile('contas-a-pagar.ics', F.io.exportICS(), 'text/calendar'); UI.toast('Abra o arquivo para adicionar os lembretes ao calendário.'); },
  backup: async () => { await F.io.saveFile(`financas-backup-${F.todayStr()}.json`, JSON.stringify(await F.io.exportEnvelope()), 'application/json'); },
  print: () => window.print(),
  syncExport: async () => { const r = await F.io.saveFile(F.io.SYNC_NAME, JSON.stringify(await F.io.exportEnvelope()), 'application/json'); if (r !== 'cancel') { localStorage.setItem('fin.lastSync', String(F.now())); UI.toast(r === 'shared' ? 'Escolha “Salvar em Arquivos” › Google Drive/Google Drive e substitua o arquivo.' : 'Arquivo gerado. Salve-o na pasta do Google Drive/Google Drive.', 5000); } },
  syncImport: async () => {
    const file = await F.io.pickFile(); if (!file) return;
    try { const env = JSON.parse(await F.io.readText(file)); const remote = await F.io.openEnvelope(env, UI.askFilePw); const n = await F.io.mergeIn(remote); localStorage.setItem('fin.lastSync', String(F.now())); UI.render(); UI.toast(`Dados mesclados com sucesso${n > 0 ? ` (${n} lançamento(s) novos)` : ''}.`); }
    catch (e) { if (e.message !== 'cancelado') UI.info(`Não foi possível ler o arquivo: ${F.esc(e.message === 'Unexpected end of JSON input' ? 'arquivo vazio ou corrompido' : e.message)}`); }
  },
  linkNew: async () => { try { await F.io.linkFile('save'); await A.syncNow(); } catch (e) { if (e.name !== 'AbortError') UI.info(F.esc(e.message)); } UI.refreshLinkStatus(); },
  linkOpen: async () => { try { await F.io.linkFile('open'); await A.syncNow(); } catch (e) { if (e.name !== 'AbortError') UI.info(F.esc(e.message)); } UI.refreshLinkStatus(); },
  unlink: async () => { if (await UI.confirm('Desvincular o arquivo de sincronização? O arquivo não será apagado.')) { await F.io.unlinkFile(); UI.refreshLinkStatus(); } },
  syncNow: async () => {
    UI._syncing = true; $('#btnSync').classList.add('spin');
    try { const r = await F.io.syncNow({ interactive: true, askPassword: UI.askFilePw }); if (r.ok) { $('#btnSync').classList.remove('attn'); UI.render(); UI.toast(`Sincronizado com ${r.name}${r.added > 0 ? ` · ${r.added} novidade(s)` : ''}.`); } else if (r.reason === 'nolink') { UI.go('ajustes'); setTimeout(() => $('#sync')?.scrollIntoView({ behavior: 'smooth' }), 60); } else UI.toast('Permissão de acesso ao arquivo negada.'); }
    catch (e) { if (e.message !== 'cancelado') UI.info(`Falha na sincronização: ${F.esc(e.message)}`); }
    finally { UI._syncing = false; $('#btnSync').classList.remove('spin'); if (UI.tab === 'ajustes') UI.refreshLinkStatus(); }
  },
  syncBtn: async () => { if (F.io.canLink() && (await F.io.getHandle())) return A.syncNow(); UI.go('ajustes'); setTimeout(() => $('#sync')?.scrollIntoView({ behavior: 'smooth' }), 60); },
  eye: () => { F.prefs.hideValues = !F.prefs.hideValues; F.savePrefs(); UI.render(); },
  lock: () => UI.lockNow(),
  theme: (el) => { F.prefs.theme = el.dataset.v; F.savePrefs(); UI.applyTheme(); UI.render(); },
  changePw: () => UI.changePwForm(),
  settings: () => UI.go('ajustes'),
  wipe: async () => {
    const v = await UI.dialog('<p><b>Apagar todos os dados deste aparelho?</b><br>Isso não pode ser desfeito. Faça um backup antes. Digite <b>APAGAR</b> para confirmar.</p><input class="input" placeholder="APAGAR"><div class="dlg-actions"><button class="btn ghost" data-val="">Cancelar</button><button class="btn danger" data-val="__input">Apagar tudo</button></div>');
    if (v && v.trim().toUpperCase() === 'APAGAR') { await F.wipeAll(); UI.showLock(); UI.toast('Dados apagados.'); }
  },
  forgot: async () => {
    const v = await UI.dialog('<p><b>Sua senha não pode ser recuperada</b> — é isso que garante que ninguém mais acesse seus dados.</p><p class="small">Você pode apagar o cofre deste aparelho e começar de novo. Se tiver um backup ou o arquivo de sincronização (e lembrar a senha dele), poderá importá-lo depois.</p><p class="small">Digite <b>APAGAR</b> para apagar os dados deste aparelho.</p><input class="input" placeholder="APAGAR"><div class="dlg-actions"><button class="btn ghost" data-val="">Voltar</button><button class="btn danger" data-val="__input">Apagar e recomeçar</button></div>');
    if (v && v.trim().toUpperCase() === 'APAGAR') { await F.wipeAll(); localStorage.removeItem('fin.fails'); localStorage.removeItem('fin.failUntil'); UI.showLock(); }
  },
};
const CH = {
  filtAcc: (el) => { UI.filt.acc = el.value; UI.render(); },
  debtExtra: (el) => { UI.debtExtra = Math.max(0, F.parseMoney(el.value) || 0); UI.render(); },
  autoSync: (el) => { F.prefs.autoSync = el.checked; F.savePrefs(); },
  lockMinutes: (el) => { F.prefs.lockMinutes = Number(el.value); F.savePrefs(); UI.toast('Preferência salva.'); },
  hideValues: (el) => { F.prefs.hideValues = el.checked; F.savePrefs(); UI.render(); },
};

/* ---------- inicialização ---------- */
UI.init = () => {
  UI.applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', UI.applyTheme);
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el) return; const fn = A[el.dataset.act]; if (fn) { if (el.tagName === 'A') e.preventDefault(); fn(el, e); } });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && CH[el.dataset.change]) CH[el.dataset.change](el); });
  document.addEventListener('input', (e) => { if (e.target.dataset.input === 'q') { UI.filt.q = e.target.value; clearTimeout(UI._qt); UI._qt = setTimeout(() => { UI._focusQ = true; UI.render(); }, 250); } });
  document.addEventListener('submit', async (e) => { if (e.target.id === 'profileForm') { e.preventDefault(); const f = e.target; Object.assign(F.state.settings, { name: f.name.value.trim(), emergencyMonthsGoal: F.clamp(Number(f.em.value) || 6, 1, 24), savingsRateGoal: F.clamp(Number(f.sr.value) || 20, 1, 90), updatedAt: F.now() }); await F.save(); UI.render(); UI.toast('Perfil salvo.'); } });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#sheet-root').innerHTML && !$('#dialog-root').innerHTML) UI.closeSheet();
    if (!F.state || document.body.classList.contains('modal-open') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    if ((e.key === 'n' || e.key === 'N') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); A.newTx(); }
    if (e.key === '/') { e.preventDefault(); UI._focusQ = true; UI.go('extrato'); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') { e.preventDefault(); UI.lockNow(); }
  });
  // bloqueio automático e privacidade
  const bump = () => { UI.lastActive = Date.now(); };
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((ev) => document.addEventListener(ev, bump, { passive: true }));
  const check = () => { if (F.state && F.prefs.lockMinutes > 0 && Date.now() - UI.lastActive > F.prefs.lockMinutes * 60000) UI.lockNow(); };
  setInterval(check, 15000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { document.body.classList.add('privacy'); UI._hiddenAt = Date.now(); }
    else { document.body.classList.remove('privacy'); check(); if (F.state && Date.now() - (UI._hiddenAt || 0) > 60000) { if (F.genRecurring() > 0) F.save(); UI.autoSync(true); UI.render(); } }
  });
  window.addEventListener('pagehide', () => document.body.classList.add('privacy'));
  window.addEventListener('pageshow', () => document.body.classList.remove('privacy'));
  // após renderizar Ajustes, atualiza status do vínculo
  const obs = new MutationObserver(() => { if (UI.tab === 'ajustes' && $('#linkStatus') && $('#linkStatus').textContent === 'Verificando…') UI.refreshLinkStatus(); });
  obs.observe($('#view'), { childList: true });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  UI.showLock();
};
document.addEventListener('DOMContentLoaded', UI.init);
