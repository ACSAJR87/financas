/* Finanças Pessoais — núcleo: utilidades, criptografia, armazenamento, modelo e cálculos.
   Todos os dados ficam no aparelho, criptografados com AES-GCM 256 (chave derivada da senha via PBKDF2). */
'use strict';
const F = (window.F = {});

/* ---------------- utilidades ---------------- */
F.uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
F.now = () => Date.now();
F.dstr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
F.todayStr = () => F.dstr(new Date());
F.parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
F.curMonth = () => F.todayStr().slice(0, 7);
F.addMonths = (ym, n) => {
  let [y, m] = ym.split('-').map(Number); m += n;
  while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; }
  return `${y}-${String(m).padStart(2, '0')}`;
};
F.daysInMonth = (y, m) => new Date(y, m, 0).getDate();
F.dateInMonth = (ym, day) => { const [y, m] = ym.split('-').map(Number); return `${ym}-${String(Math.min(day, F.daysInMonth(y, m))).padStart(2, '0')}`; };
F.endOfMonth = (ym) => F.dateInMonth(ym, 31);
F.addMonthsToDate = (s, n) => F.dateInMonth(F.addMonths(s.slice(0, 7), n), Number(s.slice(8, 10)));
F.addDays = (s, n) => { const d = F.parseD(s); d.setDate(d.getDate() + n); return F.dstr(d); };
F.diffDays = (a, b) => Math.round((F.parseD(b) - F.parseD(a)) / 86400000);
F.round2 = (v) => Math.round((Number(v) || 0) * 100) / 100 + 0;
const _brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const _num = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
F.moneyRaw = (v) => _brl.format(F.round2(v));
F.money = (v) => (F.prefs.hideValues ? 'R$ •••••' : F.moneyRaw(v));
F.numStr = (v) => _num.format(F.round2(v));
F.pct = (v, d = 0) => (isFinite(v) ? `${(v * 100).toFixed(d).replace('.', ',')}%` : '—');
F.parseMoney = (str) => {
  if (typeof str === 'number') return str;
  let s = String(str || '').trim().replace(/[R$\s ]/g, '');
  if (!s) return NaN;
  let neg = false;
  if (s.startsWith('-')) { neg = true; s = s.slice(1); }
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const v = Number(s);
  return isNaN(v) ? NaN : (neg ? -v : v);
};
const _mLong = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const _mShort = new Intl.DateTimeFormat('pt-BR', { month: 'short' });
const _dLong = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
F.monthLabel = (ym) => { const s = _mLong.format(F.parseD(ym + '-01')); return s.charAt(0).toUpperCase() + s.slice(1); };
F.monthShort = (ym) => `${_mShort.format(F.parseD(ym + '-01')).replace('.', '')}/${ym.slice(2, 4)}`;
F.dayLabel = (s) => { const t = F.todayStr(); if (s === t) return 'Hoje'; if (s === F.addDays(t, -1)) return 'Ontem'; if (s === F.addDays(t, 1)) return 'Amanhã'; const x = _dLong.format(F.parseD(s)); return x.charAt(0).toUpperCase() + x.slice(1); };
F.dateBR = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '');
F.dateShort = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : '');
F.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
F.norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
F.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
F.sum = (arr, fn = (x) => x) => arr.reduce((s, x) => s + (Number(fn(x)) || 0), 0);

/* Preferências do aparelho (não sensíveis; não sincronizam) */
F.prefs = (() => { try { return JSON.parse(localStorage.getItem('fin.prefs') || '{}'); } catch { return {}; } })();
F.prefs = Object.assign({ theme: 'auto', hideValues: false, lockMinutes: 5, autoSync: true }, F.prefs);
F.savePrefs = () => { try { localStorage.setItem('fin.prefs', JSON.stringify(F.prefs)); } catch { /* armazenamento indisponível */ } };

/* ---------------- criptografia ---------------- */
const _enc = new TextEncoder(), _dec = new TextDecoder();
F.ITER = 310000;
F.b64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
F.unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
F.baseKeyFromPassword = (pw) => crypto.subtle.importKey('raw', _enc.encode(String(pw).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
F.deriveAes = (baseKey, salt, iter) => crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, baseKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
F.encryptObj = async (aesKey, salt, iter, obj) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, _enc.encode(JSON.stringify(obj)));
  return { app: 'financas-pessoais', v: 1, kdf: 'PBKDF2-SHA256', iter, salt: F.b64(salt), iv: F.b64(iv), data: F.b64(ct), savedAt: F.now() };
};
F.decryptObj = async (aesKey, env) => JSON.parse(_dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: F.unb64(env.iv) }, aesKey, F.unb64(env.data))));
F.isEnvelope = (o) => o && o.app === 'financas-pessoais' && o.salt && o.iv && o.data;

/* ---------------- armazenamento (IndexedDB) ---------------- */
F.idb = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('financas-pessoais', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const run = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction('kv', mode); const req = fn(t.objectStore('kv'));
      t.oncomplete = () => res(req && req.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  };
  return { get: (k) => run('readonly', (s) => s.get(k)), set: (k, v) => run('readwrite', (s) => s.put(v, k)), del: (k) => run('readwrite', (s) => s.delete(k)), clear: () => run('readwrite', (s) => s.clear()) };
})();

/* ---------------- cofre ---------------- */
F.vault = { baseKey: null, aesKey: null, salt: null, iter: F.ITER };
F.state = null;
F.hasVault = async () => !!(await F.idb.get('vault'));
F.createVault = async (pw, state) => {
  const baseKey = await F.baseKeyFromPassword(pw);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const aesKey = await F.deriveAes(baseKey, salt, F.ITER);
  Object.assign(F.vault, { baseKey, aesKey, salt, iter: F.ITER });
  F.state = state;
  await F.persist();
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch { /* opcional */ }
};
F.unlock = async (pw) => {
  const env = await F.idb.get('vault');
  const baseKey = await F.baseKeyFromPassword(pw);
  const salt = F.unb64(env.salt);
  const aesKey = await F.deriveAes(baseKey, salt, env.iter);
  const st = await F.decryptObj(aesKey, env); // lança erro se a senha estiver errada
  Object.assign(F.vault, { baseKey, aesKey, salt, iter: env.iter });
  F.state = F.migrate(st);
};
F.lock = () => { F.vault.baseKey = F.vault.aesKey = F.vault.salt = null; F.state = null; };
F.persist = async () => { const env = await F.encryptObj(F.vault.aesKey, F.vault.salt, F.vault.iter, F.state); await F.idb.set('vault', env); };
F._saveChain = Promise.resolve();
F.save = () => {
  if (!F.vault.aesKey) return Promise.resolve();
  F._saveChain = F._saveChain.then(F.persist).catch((e) => console.error('Falha ao salvar', e));
  if (F.onChange) F.onChange();
  return F._saveChain;
};
F.changePassword = async (oldPw, newPw) => {
  const env = await F.idb.get('vault');
  const k = await F.deriveAes(await F.baseKeyFromPassword(oldPw), F.unb64(env.salt), env.iter);
  await F.decryptObj(k, env); // valida a senha atual
  const baseKey = await F.baseKeyFromPassword(newPw);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const aesKey = await F.deriveAes(baseKey, salt, F.ITER);
  Object.assign(F.vault, { baseKey, aesKey, salt, iter: F.ITER });
  await F.persist();
};
F.wipeAll = async () => { await F.idb.clear(); try { localStorage.removeItem('fin.prefs'); } catch { /* */ } F.lock(); };

/* ---------------- modelo ---------------- */
F.COLS = ['accounts', 'categories', 'transactions', 'recurring', 'budgets', 'goals', 'debts'];
F.ACC_TYPES = { corrente: 'Conta corrente', poupanca: 'Poupança', carteira: 'Carteira / dinheiro', investimento: 'Investimentos', cartao: 'Cartão de crédito' };
F.GROUPS = { essencial: 'Essenciais', estilo: 'Estilo de vida', futuro: 'Futuro (poupar / quitar dívidas)' };
F.COLORS = ['#0f766e', '#2563eb', '#7c3aed', '#db2777', '#ea580c', '#ca8a04', '#16a34a', '#0891b2', '#9333ea', '#dc2626', '#4f46e5', '#65a30d', '#c2410c', '#0d9488', '#be185d', '#475569'];

F.defaultCategories = () => {
  const t = F.now();
  const d = [
    ['Moradia', '🏠', 'essencial'], ['Mercado', '🛒', 'essencial'], ['Contas da casa', '💡', 'essencial'], ['Transporte', '🚗', 'essencial'],
    ['Saúde', '💊', 'essencial'], ['Educação', '📚', 'essencial'], ['Filhos', '🧸', 'essencial'], ['Impostos e taxas', '🧾', 'essencial'],
    ['Restaurantes e delivery', '🍽️', 'estilo'], ['Lazer', '🎉', 'estilo'], ['Compras', '🛍️', 'estilo'], ['Assinaturas', '📺', 'estilo'],
    ['Cuidados pessoais', '💇', 'estilo'], ['Viagens', '✈️', 'estilo'], ['Presentes e doações', '🎁', 'estilo'], ['Pets', '🐾', 'estilo'],
    ['Pagamento de dívidas', '💳', 'futuro'], ['Outros gastos', '📦', 'estilo'],
  ].map(([name, icon, group], i) => ({ id: F.uid(), kind: 'despesa', name, icon, group, color: F.COLORS[i % F.COLORS.length], updatedAt: t }));
  const r = [['Salário', '💼'], ['Renda extra', '🧰'], ['Rendimentos', '📈'], ['Reembolsos', '↩️'], ['Outras receitas', '💵']]
    .map(([name, icon], i) => ({ id: F.uid(), kind: 'receita', name, icon, group: null, color: F.COLORS[(i + 6) % F.COLORS.length], updatedAt: t }));
  return d.concat(r);
};
F.defaultState = (name) => {
  const t = F.now();
  return {
    schema: 1, createdAt: t,
    settings: { name: name || '', emergencyMonthsGoal: 6, savingsRateGoal: 20, updatedAt: t },
    accounts: [
      { id: F.uid(), name: 'Conta corrente', type: 'corrente', initialBalance: 0, color: '#2563eb', updatedAt: t },
      { id: F.uid(), name: 'Carteira', type: 'carteira', initialBalance: 0, color: '#16a34a', updatedAt: t },
    ],
    categories: F.defaultCategories(), transactions: [], recurring: [], budgets: [], goals: [], debts: [], deleted: {},
  };
};
F.migrate = (s) => { for (const c of F.COLS) if (!Array.isArray(s[c])) s[c] = []; if (!s.deleted) s.deleted = {}; if (!s.settings) s.settings = { updatedAt: 0 }; return s; };

/* CRUD */
F.get = (col, id) => F.state[col].find((x) => x.id === id);
F.upsert = (col, obj) => {
  obj.updatedAt = F.now(); if (!obj.id) obj.id = F.uid();
  const arr = F.state[col]; const i = arr.findIndex((x) => x.id === obj.id);
  if (i >= 0) arr[i] = obj; else arr.push(obj);
  delete F.state.deleted[obj.id];
  return obj;
};
F.remove = (col, id) => { F.state[col] = F.state[col].filter((x) => x.id !== id); F.state.deleted[id] = F.now(); };
F.cat = (id) => F.state.categories.find((c) => c.id === id);
F.acc = (id) => F.state.accounts.find((a) => a.id === id);
F.isCard = (accId) => { const a = F.acc(accId); return !!a && a.type === 'cartao'; };
F.activeAccounts = () => F.state.accounts.filter((a) => !a.archived);

/* Mesclagem para sincronização: vence o registro alterado por último; exclusões são respeitadas. */
F.merge = (a, b) => {
  const out = { ...a, deleted: { ...(a.deleted || {}) } };
  for (const [id, t] of Object.entries(b.deleted || {})) out.deleted[id] = Math.max(out.deleted[id] || 0, t);
  for (const col of F.COLS) {
    const map = new Map();
    for (const x of a[col] || []) map.set(x.id, x);
    for (const x of b[col] || []) { const cur = map.get(x.id); if (!cur || (x.updatedAt || 0) > (cur.updatedAt || 0)) map.set(x.id, x); }
    out[col] = [...map.values()].filter((x) => !(out.deleted[x.id] && out.deleted[x.id] >= (x.updatedAt || 0)));
  }
  out.settings = (b.settings?.updatedAt || 0) > (a.settings?.updatedAt || 0) ? { ...b.settings } : a.settings;
  // limpa marcas de exclusão com mais de 400 dias
  const lim = F.now() - 400 * 86400000;
  for (const [id, t] of Object.entries(out.deleted)) if (t < lim) delete out.deleted[id];
  return out;
};

/* ---------------- cálculos ---------------- */
// Saldos por conta. until = data limite (inclusive); null = todos os lançamentos efetivados.
F.balances = (until = F.todayStr()) => {
  const m = {};
  for (const a of F.state.accounts) m[a.id] = Number(a.initialBalance) || 0;
  for (const t of F.state.transactions) {
    if (!t.paid) continue; if (until && t.date > until) continue;
    const v = Number(t.amount) || 0;
    if (t.type === 'receita') m[t.accountId] = (m[t.accountId] || 0) + v;
    else if (t.type === 'despesa') m[t.accountId] = (m[t.accountId] || 0) - v;
    else if (t.type === 'transferencia') { m[t.accountId] = (m[t.accountId] || 0) - v; m[t.toAccountId] = (m[t.toAccountId] || 0) + v; }
  }
  return m;
};
F.liquidTotal = (bal = F.balances()) => F.sum(F.state.accounts.filter((a) => a.type !== 'cartao' && !a.archived), (a) => bal[a.id]);
F.netWorth = (bal = F.balances(null)) => F.sum(F.state.accounts, (a) => bal[a.id]) - F.sum(F.state.debts, (d) => d.balance);

/* Cartão de crédito: fatura identificada pelo mês de fechamento. */
F.invoiceKey = (card, date) => { const day = Number(date.slice(8, 10)); const ym = date.slice(0, 7); return day > (Number(card.closingDay) || 1) ? F.addMonths(ym, 1) : ym; };
F.invoiceClose = (card, ym) => F.dateInMonth(ym, Number(card.closingDay) || 1);
F.invoiceDue = (card, ym) => { const cd = Number(card.closingDay) || 1, dd = Number(card.dueDay) || 10; return F.dateInMonth(dd > cd ? ym : F.addMonths(ym, 1), dd); };
F.invoiceTotal = (card, ym) => F.round2(F.sum(F.state.transactions.filter((t) => t.accountId === card.id && (t.type === 'despesa' || t.type === 'receita') && F.invoiceKey(card, t.date) === ym), (t) => (t.type === 'despesa' ? t.amount : -t.amount)));
F.cardInfo = (card) => {
  const today = F.todayStr();
  const openKey = F.invoiceKey(card, today);
  const owedNow = F.round2(-(F.balances(today)[card.id] || 0));
  const owedAll = F.round2(-(F.balances(null)[card.id] || 0));
  const openTotal = F.invoiceTotal(card, openKey);
  const payable = F.round2(Math.max(0, owedNow - Math.max(0, openTotal)));
  const prevKey = F.addMonths(openKey, -1);
  return {
    openKey, openTotal, openClose: F.invoiceClose(card, openKey), openDue: F.invoiceDue(card, openKey),
    payable, payableDue: F.invoiceDue(card, prevKey), owedNow, owedAll,
    available: (Number(card.limit) || 0) - Math.max(0, owedAll),
  };
};

/* Totais do mês (regime de competência: tudo que tem data no mês, pago ou não). */
F.monthTotals = (ym, opts = {}) => {
  const r = { receitas: 0, despesas: 0, receitasPagas: 0, despesasPagas: 0, byCat: {}, byGroup: { essencial: 0, estilo: 0, futuro: 0 }, poupado: 0 };
  const savingAcc = new Set(F.state.accounts.filter((a) => a.type === 'poupanca' || a.type === 'investimento').map((a) => a.id));
  for (const t of F.state.transactions) {
    if (t.date.slice(0, 7) !== ym) continue;
    if (opts.accountId && t.accountId !== opts.accountId && t.toAccountId !== opts.accountId) continue;
    const v = Number(t.amount) || 0;
    if (t.type === 'receita') { r.receitas += v; if (t.paid) r.receitasPagas += v; }
    else if (t.type === 'despesa') {
      r.despesas += v; if (t.paid) r.despesasPagas += v;
      r.byCat[t.categoryId] = (r.byCat[t.categoryId] || 0) + v;
      const c = F.cat(t.categoryId); const g = (c && c.group) || 'estilo'; r.byGroup[g] = (r.byGroup[g] || 0) + v;
    } else if (t.type === 'transferencia' && savingAcc.has(t.toAccountId) && !savingAcc.has(t.accountId)) {
      r.poupado += v; r.byGroup.futuro += v;
    } else if (t.type === 'transferencia' && savingAcc.has(t.accountId) && !savingAcc.has(t.toAccountId)) {
      r.poupado -= v; r.byGroup.futuro -= v;
    }
  }
  for (const k of ['receitas', 'despesas', 'receitasPagas', 'despesasPagas', 'poupado']) r[k] = F.round2(r[k]);
  r.saldo = F.round2(r.receitas - r.despesas);
  return r;
};
F.monthsWithData = () => { const s = new Set(F.state.transactions.map((t) => t.date.slice(0, 7))); return [...s].sort(); };
// média dos últimos n meses com movimento (até o mês atual)
F.avgMonths = (n = 3) => {
  const cur = F.curMonth(); const have = new Set(F.monthsWithData());
  const months = []; for (let i = 0; i < 12 && months.length < n; i++) { const ym = F.addMonths(cur, -i); if (have.has(ym)) months.push(ym); }
  if (!months.length) return { months: [], receitas: 0, despesas: 0, essencial: 0, estilo: 0, futuro: 0, byCat: {} };
  const acc = { receitas: 0, despesas: 0, essencial: 0, estilo: 0, futuro: 0, byCat: {} };
  for (const ym of months) {
    const t = F.monthTotals(ym); acc.receitas += t.receitas; acc.despesas += t.despesas;
    for (const g of ['essencial', 'estilo', 'futuro']) acc[g] += t.byGroup[g];
    for (const [k, v] of Object.entries(t.byCat)) acc.byCat[k] = (acc.byCat[k] || 0) + v;
  }
  const n2 = months.length; const out = { months };
  for (const k of ['receitas', 'despesas', 'essencial', 'estilo', 'futuro']) out[k] = acc[k] / n2;
  out.byCat = Object.fromEntries(Object.entries(acc.byCat).map(([k, v]) => [k, v / n2]));
  return out;
};

/* Orçamento */
F.budgetFor = (catId) => F.state.budgets.find((b) => b.categoryId === catId);
F.budgetStatus = (ym) => {
  const t = F.monthTotals(ym);
  const rows = F.state.budgets.filter((b) => Number(b.amount) > 0 && F.cat(b.categoryId)).map((b) => {
    const spent = F.round2(t.byCat[b.categoryId] || 0); return { budget: b, cat: F.cat(b.categoryId), spent, limit: Number(b.amount), ratio: spent / Number(b.amount) };
  }).sort((a, b) => b.ratio - a.ratio);
  return { rows, totalLimit: F.sum(rows, (r) => r.limit), totalSpent: F.sum(rows, (r) => r.spent), totals: t };
};

/* Contas a pagar / receber */
F.upcoming = (days = 15) => {
  const today = F.todayStr(); const lim = F.addDays(today, days); const items = [];
  for (const t of F.state.transactions) {
    if (t.paid || t.type === 'transferencia' || F.isCard(t.accountId)) continue;
    if (t.date <= lim) items.push({ kind: 'tx', tx: t, date: t.date, amount: t.amount, overdue: t.date < today });
  }
  for (const card of F.state.accounts.filter((a) => a.type === 'cartao' && !a.archived)) {
    const ci = F.cardInfo(card);
    if (ci.payable > 0.009 && ci.payableDue <= lim) items.push({ kind: 'card', card, date: ci.payableDue, amount: ci.payable, overdue: ci.payableDue < today });
    if (ci.openTotal > 0.009 && ci.openDue <= lim) items.push({ kind: 'card', card, date: ci.openDue, amount: ci.openTotal, overdue: false, open: true, close: ci.openClose });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date));
};
F.projectedEndOfMonth = () => {
  const today = F.todayStr(); const eom = F.endOfMonth(F.curMonth());
  let v = F.liquidTotal();
  for (const t of F.state.transactions) {
    if (F.isCard(t.accountId) || t.date > eom) continue;
    const pending = !t.paid || t.date > today; if (!pending) continue;
    if (t.type === 'receita') v += Number(t.amount); else if (t.type === 'despesa') v -= Number(t.amount);
  }
  for (const card of F.state.accounts.filter((a) => a.type === 'cartao' && !a.archived)) {
    const ci = F.cardInfo(card);
    if (ci.payable > 0 && ci.payableDue <= eom) v -= ci.payable;
    if (ci.openDue <= eom) v -= Math.max(0, ci.openTotal);
  }
  return F.round2(v);
};

/* Recorrências: gera lançamentos previstos até o fim do próximo mês (ids determinísticos evitam duplicação na sincronização). */
F.recDates = (r, until) => {
  const out = []; if (!r.startDate) return out;
  const end = r.endDate && r.endDate < until ? r.endDate : until;
  if (r.frequency === 'semanal') { for (let d = r.startDate, i = 0; d <= end && i < 600; d = F.addDays(d, 7), i++) out.push(d); }
  else if (r.frequency === 'anual') { for (let i = 0; i < 60; i++) { const d = F.addMonthsToDate(r.startDate, 12 * i); if (d > end) break; out.push(d); } }
  else { const day = Number(r.day) || Number(r.startDate.slice(8, 10)); for (let ym = r.startDate.slice(0, 7), i = 0; i < 600; ym = F.addMonths(ym, 1), i++) { const d = F.dateInMonth(ym, day); if (d > end) break; if (d >= r.startDate) out.push(d); } }
  return out;
};
F.recTxId = (r, date) => `r_${r.id}_${date}`;
F.genRecurring = () => {
  if (!F.state) return 0;
  const horizon = F.endOfMonth(F.addMonths(F.curMonth(), 1)); const ids = new Set(F.state.transactions.map((t) => t.id)); let n = 0;
  for (const r of F.state.recurring) {
    if (!r.active) continue;
    for (const d of F.recDates(r, horizon)) {
      const id = F.recTxId(r, d); if (ids.has(id) || F.state.deleted[id]) continue;
      F.state.transactions.push({ id, type: r.type, amount: F.round2(r.amount), description: r.description, categoryId: r.categoryId, accountId: r.accountId, toAccountId: r.toAccountId || null, date: d, paid: F.isCard(r.accountId), recurringId: r.id, notes: '', updatedAt: F.now() });
      ids.add(id); n++;
    }
  }
  return n;
};
F.nextRecDate = (r) => F.recDates(r, F.addDays(F.todayStr(), 800)).find((d) => d >= F.todayStr()) || null;

/* Metas */
F.goalInfo = (g) => {
  const saved = F.sum(g.contributions || [], (c) => c.amount); const target = Number(g.target) || 0;
  const remaining = Math.max(0, target - saved); let monthly = null, monthsLeft = null;
  if (g.deadline) { monthsLeft = Math.max(1, (Number(g.deadline.slice(0, 4)) - new Date().getFullYear()) * 12 + Number(g.deadline.slice(5, 7)) - (new Date().getMonth() + 1)); monthly = remaining / monthsLeft; }
  return { saved: F.round2(saved), target, remaining: F.round2(remaining), ratio: target ? saved / target : 0, monthly, monthsLeft };
};

/* Dívidas: simulação avalanche (maior juros) x bola de neve (menor saldo). */
F.simulateDebts = (debts, extra = 0, strategy = 'avalanche') => {
  let list = debts.filter((d) => Number(d.balance) > 0).map((d) => ({ id: d.id, name: d.name, bal: Number(d.balance), rate: (Number(d.rate) || 0) / 100, min: Number(d.minPayment) || 0, paidOff: null }));
  if (!list.length) return { months: 0, interest: 0, order: [], feasible: true };
  const budget = F.sum(list, (d) => d.min) + (Number(extra) || 0);
  let month = 0, interest = 0;
  const order = () => list.filter((d) => d.bal > 0.005).sort(strategy === 'avalanche' ? (a, b) => b.rate - a.rate || a.bal - b.bal : (a, b) => a.bal - b.bal || b.rate - a.rate);
  while (list.some((d) => d.bal > 0.005) && month < 600) {
    month++;
    for (const d of list) if (d.bal > 0.005) { const j = d.bal * d.rate; d.bal += j; interest += j; }
    let pool = budget;
    for (const d of list) if (d.bal > 0.005) { const p = Math.min(d.min, d.bal, pool); d.bal -= p; pool -= p; }
    for (const d of order()) { if (pool <= 0) break; const p = Math.min(d.bal, pool); d.bal -= p; pool -= p; }
    for (const d of list) if (d.bal <= 0.005 && !d.paidOff) d.paidOff = month;
  }
  const feasible = !list.some((d) => d.bal > 0.005);
  return { months: feasible ? month : Infinity, interest: F.round2(interest), order: list.slice().sort((a, b) => (a.paidOff || 9999) - (b.paidOff || 9999)).map((d) => ({ name: d.name, month: d.paidOff })), feasible };
};

/* Saúde financeira: indicadores 0–100 e diagnóstico. */
F.health = () => {
  const s = F.state.settings; const avg = F.avgMonths(3); const ind = [];
  const has = avg.months.length > 0 && avg.receitas > 0;
  // 1. taxa de poupança
  if (has) {
    const rate = (avg.receitas - avg.despesas) / avg.receitas; const goal = (Number(s.savingsRateGoal) || 20) / 100;
    ind.push({ key: 'poupanca', name: 'Taxa de poupança', value: F.pct(rate), score: F.clamp((rate / goal) * 100, 0, 100), detail: `Você guarda ${F.pct(rate)} da renda (meta: ${F.pct(goal)}).`, tip: rate < goal ? 'Corte primeiro gastos de estilo de vida e automatize um aporte no dia do pagamento.' : 'Ótimo! Direcione o excedente para metas e investimentos.' });
  }
  // 2. reserva de emergência
  const essential = avg.essencial || avg.despesas;
  if (essential > 0) {
    const months = F.liquidTotal() / essential; const goal = Number(s.emergencyMonthsGoal) || 6;
    ind.push({ key: 'reserva', name: 'Reserva de emergência', value: `${Math.max(0, months).toFixed(1).replace('.', ',')} meses`, score: F.clamp((months / goal) * 100, 0, 100), detail: `Seu dinheiro disponível cobre ${Math.max(0, months).toFixed(1).replace('.', ',')} meses de gastos essenciais (meta: ${goal}).`, tip: months < goal ? `Faltam cerca de ${F.moneyRaw(Math.max(0, goal * essential - F.liquidTotal()))} para a reserva ideal. Crie uma meta “Reserva de emergência”.` : 'Reserva completa. Mantenha-a em aplicação de liquidez diária.' });
  }
  // 3. comprometimento com dívidas
  if (has && F.state.debts.length) {
    const ratio = F.sum(F.state.debts, (d) => d.minPayment) / avg.receitas;
    ind.push({ key: 'dividas', name: 'Comprometimento com dívidas', value: F.pct(ratio), score: F.clamp(100 - Math.max(0, ratio - 0.15) * (100 / 0.35), 0, 100), detail: `${F.pct(ratio)} da renda vai para parcelas de dívidas (ideal: até 30%).`, tip: ratio > 0.3 ? 'Renegocie as dívidas de juros mais altos e evite novas parcelas. Veja a simulação em Planejar › Dívidas.' : 'Nível saudável. Priorize quitar as de maior juros.' });
  }
  // 4. orçamento
  const bs = F.budgetStatus(F.curMonth());
  if (bs.rows.length) {
    const within = bs.rows.filter((r) => r.ratio <= 1).length / bs.rows.length;
    ind.push({ key: 'orcamento', name: 'Orçamento do mês', value: `${bs.rows.filter((r) => r.ratio <= 1).length}/${bs.rows.length} no limite`, score: within * 100, detail: `${F.pct(within)} das categorias orçadas estão dentro do limite.`, tip: within < 1 ? 'Revise as categorias estouradas e ajuste o limite ou o comportamento.' : 'Tudo sob controle neste mês.' });
  }
  // 5. regra 50/30/20
  if (has) {
    const e = avg.essencial / avg.receitas, l = avg.estilo / avg.receitas, f = Math.max(0, (avg.receitas - avg.despesas) / avg.receitas);
    const sc = 100 - Math.max(0, e - 0.5) * 200 - Math.max(0, l - 0.3) * 200 - Math.max(0, 0.2 - f) * 200;
    ind.push({ key: '503020', name: 'Equilíbrio 50/30/20', value: `${Math.round(e * 100)}/${Math.round(l * 100)}/${Math.round(f * 100)}`, score: F.clamp(sc, 0, 100), detail: `Essenciais ${F.pct(e)}, estilo de vida ${F.pct(l)}, sobra para o futuro ${F.pct(f)} (referência 50/30/20).`, tip: e > 0.5 ? 'Gastos essenciais altos: renegocie contratos (moradia, planos, internet).' : l > 0.3 ? 'Estilo de vida acima de 30%: defina limites para lazer, delivery e compras.' : 'Distribuição equilibrada.' });
  }
  const score = ind.length ? Math.round(F.sum(ind, (i) => i.score) / ind.length) : null;
  const label = score == null ? 'Sem dados' : score >= 80 ? 'Excelente' : score >= 60 ? 'Boa' : score >= 40 ? 'Atenção' : 'Crítica';
  return { score, label, indicators: ind, avg };
};

/* Sugestão de categoria pelo histórico de descrições */
F.suggestFromHistory = (desc, type) => {
  const n = F.norm(desc); if (!n) return null;
  const list = F.state.transactions.filter((t) => t.type === type && t.categoryId).sort((a, b) => b.date.localeCompare(a.date));
  return list.find((t) => F.norm(t.description) === n) || list.find((t) => { const m = F.norm(t.description); return m.length > 3 && (n.includes(m) || m.includes(n)); }) || null;
};
