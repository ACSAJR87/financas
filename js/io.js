/* Entrada e saída: backup/sincronização criptografados, importação de extratos (OFX/CSV), exportação CSV e calendário (.ics). */
'use strict';
F.io = {};

/* ---------- arquivos ---------- */
F.io.saveFile = async (name, content, mime) => {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const file = new File([blob], name, { type: mime });
  const isTouch = matchMedia('(pointer:coarse)').matches;
  if (isTouch && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancel'; }
  }
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000); return 'downloaded';
};
F.io.pickFile = (accept = '') => new Promise((res) => {
  const inp = document.createElement('input'); inp.type = 'file'; if (accept) inp.accept = accept;
  inp.style.display = 'none'; document.body.appendChild(inp);
  inp.addEventListener('change', () => { res(inp.files[0] || null); inp.remove(); }, { once: true });
  inp.click();
});
F.io.readText = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsText(file); });
F.io.readTextLatin = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsText(file, 'windows-1252'); });

/* ---------- backup / sincronização ---------- */
F.io.SYNC_NAME = 'financas-sincronizacao.json';
F.io.exportEnvelope = () => F.encryptObj(F.vault.aesKey, F.vault.salt, F.vault.iter, F.state);
// Abre um arquivo criptografado. Tenta a senha atual; se não servir, pede a senha do arquivo.
F.io.openEnvelope = async (env, askPassword) => {
  if (!F.isEnvelope(env)) throw new Error('Arquivo não reconhecido.');
  try { const k = await F.deriveAes(F.vault.baseKey, F.unb64(env.salt), env.iter); return await F.decryptObj(k, env); } catch { /* senha diferente */ }
  for (let i = 0; i < 3; i++) {
    const pw = await askPassword(i > 0); if (!pw) throw new Error('cancelado');
    try { const k = await F.deriveAes(await F.baseKeyFromPassword(pw), F.unb64(env.salt), env.iter); return await F.decryptObj(k, env); } catch { /* tenta de novo */ }
  }
  throw new Error('Senha do arquivo incorreta.');
};
F.io.mergeIn = async (remote) => {
  const before = F.state.transactions.length;
  F.state = F.migrate(F.merge(F.state, F.migrate(remote)));
  F.genRecurring();
  await F.save();
  return F.state.transactions.length - before;
};

/* Sincronização automática por arquivo vinculado (Edge/Chrome no Windows: File System Access API). */
F.io.canLink = () => 'showSaveFilePicker' in window;
F.io.getHandle = () => F.idb.get('syncHandle').catch(() => null);
F.io.linkFile = async (mode) => {
  let h;
  if (mode === 'open') [h] = await window.showOpenFilePicker({ types: [{ description: 'Sincronização Finanças', accept: { 'application/json': ['.json'] } }], multiple: false });
  else h = await window.showSaveFilePicker({ suggestedName: F.io.SYNC_NAME, types: [{ description: 'Sincronização Finanças', accept: { 'application/json': ['.json'] } }] });
  await F.idb.set('syncHandle', h); return h;
};
F.io.unlinkFile = () => F.idb.del('syncHandle');
F.io.syncNow = async ({ interactive = false, askPassword } = {}) => {
  const h = await F.io.getHandle(); if (!h) return { ok: false, reason: 'nolink' };
  let perm = await h.queryPermission({ mode: 'readwrite' });
  if (perm !== 'granted' && interactive) perm = await h.requestPermission({ mode: 'readwrite' });
  if (perm !== 'granted') return { ok: false, reason: 'perm' };
  const file = await h.getFile(); let added = 0;
  if (file.size > 0) {
    const txt = await file.text(); let env;
    try { env = JSON.parse(txt); } catch { throw new Error('O arquivo vinculado não é um arquivo de sincronização válido.'); }
    const remote = await F.io.openEnvelope(env, askPassword || (async () => null));
    added = await F.io.mergeIn(remote);
  }
  const w = await h.createWritable(); await w.write(JSON.stringify(await F.io.exportEnvelope())); await w.close();
  localStorage.setItem('fin.lastSync', String(F.now()));
  return { ok: true, added, name: h.name };
};

/* ---------- importação de extratos ---------- */
F.io.parseOFX = (text) => {
  const out = []; const blocks = text.split(/<STMTTRN>/i).slice(1);
  const tag = (b, t) => { const m = b.match(new RegExp(`<${t}>([^<\\r\\n]*)`, 'i')); return m ? m[1].trim() : ''; };
  for (const b of blocks) {
    const amt = Number(tag(b, 'TRNAMT').replace(',', '.')); const dt = tag(b, 'DTPOSTED');
    if (!dt || isNaN(amt)) continue;
    const date = `${dt.slice(0, 4)}-${dt.slice(4, 6)}-${dt.slice(6, 8)}`;
    const desc = (tag(b, 'MEMO') || tag(b, 'NAME') || 'Lançamento importado').replace(/\s+/g, ' ');
    out.push({ date, amount: amt, description: desc, extId: tag(b, 'FITID') || `${date}_${amt}_${desc}` });
  }
  return out;
};
F.io.parseCSV = (text) => {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];
  const delim = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ';' : ',';
  const split = (l) => { const r = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === delim && !q) { r.push(cur); cur = ''; } else cur += ch; } r.push(cur); return r.map((s) => s.trim()); };
  const head = split(lines[0]).map(F.norm);
  const find = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
  const iD = find('data', 'date'), iDesc = find('descri', 'histori', 'lancamento', 'title', 'memo', 'estabelecimento'), iV = find('valor', 'amount', 'quantia', 'montante');
  if (iD < 0 || iV < 0) throw new Error('Não encontrei as colunas "Data" e "Valor" no CSV.');
  const toDate = (s) => { let m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/); if (m) return `${m[3]}-${m[2]}-${m[1]}`; m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`; return null; };
  const out = [];
  for (const l of lines.slice(1)) {
    const c = split(l); const date = toDate(c[iD] || ''); const amount = F.parseMoney(c[iV]);
    if (!date || isNaN(amount)) continue;
    const description = (iDesc >= 0 ? c[iDesc] : '') || 'Lançamento importado';
    out.push({ date, amount, description, extId: `${date}_${amount}_${F.norm(description)}` });
  }
  return out;
};
// Converte linhas importadas em lançamentos, ignorando duplicados e categorizando pelo histórico.
F.io.prepareImport = (rows, accountId, invertSign = false) => {
  const existing = new Set(F.state.transactions.filter((t) => t.accountId === accountId && t.extId).map((t) => t.extId));
  const other = (kind) => F.state.categories.find((c) => c.kind === kind && /outr/i.test(c.name)) || F.state.categories.find((c) => c.kind === kind);
  return rows.map((r) => {
    const v = invertSign ? -r.amount : r.amount; // faturas de cartão em CSV costumam trazer compras como valores positivos
    const type = v < 0 ? 'despesa' : 'receita';
    const hist = F.suggestFromHistory(r.description, type);
    return { id: F.uid(), type, amount: F.round2(Math.abs(r.amount)), description: r.description, categoryId: hist ? hist.categoryId : other(type)?.id, accountId, date: r.date, paid: true, extId: r.extId, notes: 'Importado', dup: existing.has(r.extId) };
  });
};

/* ---------- exportações ---------- */
F.io.exportCSV = () => {
  const head = ['Data', 'Tipo', 'Descrição', 'Categoria', 'Grupo', 'Conta', 'Conta destino', 'Valor', 'Situação', 'Parcela', 'Observações'];
  const rows = F.state.transactions.slice().sort((a, b) => a.date.localeCompare(b.date)).map((t) => {
    const c = F.cat(t.categoryId);
    return [F.dateBR(t.date), t.type, t.description, c ? c.name : '', c && c.group ? F.GROUPS[c.group] : '', F.acc(t.accountId)?.name || '', F.acc(t.toAccountId)?.name || '',
      (t.type === 'despesa' ? -t.amount : t.amount).toFixed(2).replace('.', ','), t.paid ? 'Pago' : 'Pendente', t.installment ? `${t.installment.n}/${t.installment.total}` : '', t.notes || ''];
  });
  const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
  return '﻿' + [head, ...rows].map((r) => r.map(q).join(';')).join('\r\n');
};
F.io.exportICS = () => {
  const esc = (s) => String(s).replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ev = [];
  const add = (uid, date, title, rrule) => ev.push(['BEGIN:VEVENT', `UID:${uid}@financas-pessoais`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${F.addDays(date, 1).replace(/-/g, '')}`, `SUMMARY:${esc(title)}`, rrule ? `RRULE:${rrule}` : '', 'BEGIN:VALARM', 'TRIGGER:-PT15H', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM', 'END:VEVENT'].filter(Boolean).join('\r\n'));
  for (const r of F.state.recurring.filter((x) => x.active && x.type === 'despesa' && !F.isCard(x.accountId))) {
    const next = F.nextRecDate(r); if (!next) continue;
    const freq = r.frequency === 'semanal' ? 'WEEKLY' : r.frequency === 'anual' ? 'YEARLY' : 'MONTHLY';
    const until = r.endDate ? `;UNTIL=${r.endDate.replace(/-/g, '')}` : '';
    add(`rec-${r.id}`, next, `Pagar: ${r.description}`, `FREQ=${freq}${until}`);
  }
  for (const c of F.state.accounts.filter((a) => a.type === 'cartao' && !a.archived)) {
    const ci = F.cardInfo(c); add(`card-${c.id}`, ci.payable > 0 ? ci.payableDue : ci.openDue, `Vencimento da fatura: ${c.name}`, 'FREQ=MONTHLY');
  }
  for (const t of F.state.transactions.filter((x) => !x.paid && !x.recurringId && x.type === 'despesa' && x.date >= F.todayStr())) add(`tx-${t.id}`, t.date, `Pagar: ${t.description}`);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Financas Pessoais//PT-BR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Contas a pagar', ...ev, 'END:VCALENDAR'].join('\r\n');
};

/* ---------- dados de exemplo ---------- */
F.io.demoState = (name) => {
  const s = F.defaultState(name); const C = (n) => s.categories.find((c) => c.name === n).id; const t0 = F.now();
  const corrente = s.accounts[0].id, carteira = s.accounts[1].id;
  s.accounts[0].initialBalance = 2350; s.accounts[1].initialBalance = 950;
  const pou = { id: F.uid(), name: 'Poupança / reserva', type: 'poupanca', initialBalance: 6200, color: '#0891b2', updatedAt: t0 };
  const card = { id: F.uid(), name: 'Cartão de crédito', type: 'cartao', initialBalance: 0, limit: 8000, closingDay: 3, dueDay: 10, color: '#7c3aed', updatedAt: t0 };
  s.accounts.push(pou, card);
  const cur = F.curMonth(); const start = F.addMonths(cur, -3) + '-01';
  const rec = (type, desc, cat, amount, day, acc, extra = {}) => s.recurring.push({ id: F.uid(), type, description: desc, categoryId: cat, amount, frequency: 'mensal', day, startDate: F.dateInMonth(start.slice(0, 7), day), endDate: null, accountId: acc, active: true, updatedAt: t0, ...extra });
  rec('receita', 'Salário', C('Salário'), 8900, 5, corrente);
  rec('receita', 'Aulas particulares', C('Renda extra'), 900, 20, corrente);
  rec('despesa', 'Aluguel', C('Moradia'), 2100, 8, corrente);
  rec('despesa', 'Condomínio', C('Moradia'), 480, 10, corrente);
  rec('despesa', 'Energia elétrica', C('Contas da casa'), 210, 15, corrente);
  rec('despesa', 'Internet e celular', C('Contas da casa'), 160, 12, corrente);
  rec('despesa', 'Plano de saúde', C('Saúde'), 690, 20, corrente);
  rec('despesa', 'Escola', C('Educação'), 950, 10, corrente);
  rec('despesa', 'Streaming', C('Assinaturas'), 55.9, 18, card.id);
  rec('despesa', 'Financiamento do carro', C('Pagamento de dívidas'), 890, 25, corrente);
  rec('transferencia', 'Aporte reserva', null, 400, 6, corrente, { toAccountId: pou.id });
  F.state = s; F.genRecurring();
  const today = F.todayStr();
  for (const t of s.transactions) if (t.date <= today) t.paid = true;
  let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const varios = [['Supermercado', 'Mercado', 180, 420, card.id], ['Feira', 'Mercado', 40, 90, carteira], ['Combustível', 'Transporte', 150, 260, card.id], ['Aplicativo de transporte', 'Transporte', 18, 45, card.id], ['Delivery', 'Restaurantes e delivery', 45, 110, card.id], ['Restaurante', 'Restaurantes e delivery', 90, 220, card.id], ['Farmácia', 'Saúde', 30, 120, card.id], ['Cinema', 'Lazer', 60, 110, card.id], ['Padaria', 'Mercado', 15, 40, carteira], ['Petshop', 'Pets', 80, 160, card.id], ['Roupas', 'Compras', 120, 300, card.id]];
  // compra parcelada
  const gid = F.uid();
  for (let i = 0; i < 6; i++) s.transactions.push({ id: F.uid(), type: 'despesa', amount: 266.5, description: 'Geladeira', categoryId: C('Compras'), accountId: card.id, date: F.addMonthsToDate(F.addMonths(cur, -2) + '-14', i), paid: true, installment: { n: i + 1, total: 6, groupId: gid }, notes: '', updatedAt: t0 });
  for (let m = 3; m >= 0; m--) {
    const ym = F.addMonths(cur, -m); const lastDay = m === 0 ? Number(today.slice(8, 10)) : F.daysInMonth(+ym.slice(0, 4), +ym.slice(5, 7));
    for (let i = 0; i < 13; i++) {
      const [d, c, a, b, acc] = varios[Math.floor(rnd() * varios.length)]; const day = 1 + Math.floor(rnd() * lastDay);
      s.transactions.push({ id: F.uid(), type: 'despesa', amount: F.round2(a + rnd() * (b - a)), description: d, categoryId: C(c), accountId: acc, date: F.dateInMonth(ym, day), paid: true, notes: '', updatedAt: t0 });
    }
    { // pagamento da fatura anterior (se já venceu)
      const k = F.addMonths(ym, -1); const tot = F.invoiceTotal(card, k);
      if (tot > 0 && F.invoiceDue(card, k) <= today) s.transactions.push({ id: F.uid(), type: 'transferencia', amount: tot, description: 'Pagamento da fatura', accountId: corrente, toAccountId: card.id, date: F.invoiceDue(card, k), paid: true, notes: '', updatedAt: t0 });
    }
  }
  s.transactions.push({ id: F.uid(), type: 'despesa', amount: 380, description: 'IPVA', categoryId: C('Impostos e taxas'), accountId: corrente, date: F.addDays(today, 4), paid: false, notes: '', updatedAt: t0 });
  const budgets = { Mercado: 1300, 'Restaurantes e delivery': 500, Transporte: 700, Lazer: 300, Compras: 600, Pets: 200, Saúde: 900, Assinaturas: 80 };
  for (const [n, v] of Object.entries(budgets)) s.budgets.push({ id: F.uid(), categoryId: C(n), amount: v, updatedAt: t0 });
  s.goals.push({ id: F.uid(), name: 'Viagem de férias', icon: '✈️', target: 8000, deadline: F.addMonths(cur, 8), color: '#ea580c', contributions: [{ id: F.uid(), date: F.addMonths(cur, -2) + '-06', amount: 1200 }, { id: F.uid(), date: F.addMonths(cur, -1) + '-06', amount: 900 }], updatedAt: t0 });
  s.goals.push({ id: F.uid(), name: 'Notebook novo', icon: '💻', target: 4500, deadline: F.addMonths(cur, 5), color: '#2563eb', contributions: [{ id: F.uid(), date: F.addMonths(cur, -1) + '-10', amount: 1000 }], updatedAt: t0 });
  s.debts.push({ id: F.uid(), name: 'Financiamento do carro', balance: 21500, rate: 1.49, minPayment: 890, updatedAt: t0 });
  s.debts.push({ id: F.uid(), name: 'Empréstimo pessoal', balance: 3800, rate: 3.9, minPayment: 420, updatedAt: t0 });
  F.state = null;
  return s;
};
