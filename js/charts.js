/* Gráficos em SVG puro (sem bibliotecas externas). */
'use strict';
F.chart = {};

F.chart.donut = (segments, { size = 180, thickness = 26, center = '', sub = '' } = {}) => {
  const total = F.sum(segments, (s) => s.value);
  const r = (size - thickness) / 2, c = size / 2, circ = 2 * Math.PI * r;
  let off = 0, arcs = '';
  if (total > 0) {
    for (const s of segments) {
      const len = (s.value / total) * circ; if (len <= 0) continue;
      arcs += `<circle r="${r}" cx="${c}" cy="${c}" fill="none" stroke="${s.color}" stroke-width="${thickness}" stroke-dasharray="${Math.max(0, len - 1.5)} ${circ}" stroke-dashoffset="${-off}" transform="rotate(-90 ${c} ${c})"><title>${F.esc(s.label)}: ${F.esc(F.money(s.value))}</title></circle>`;
      off += len;
    }
  }
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Gráfico de rosca">
    <circle r="${r}" cx="${c}" cy="${c}" fill="none" stroke="var(--line)" stroke-width="${thickness}"/>${arcs}
    <text x="${c}" y="${c - 4}" text-anchor="middle" class="donut-center">${F.esc(center)}</text>
    <text x="${c}" y="${c + 16}" text-anchor="middle" class="donut-sub">${F.esc(sub)}</text></svg>`;
};

F.chart.ring = (score, size = 92) => {
  const th = 10, r = (size - th) / 2, c = size / 2, circ = 2 * Math.PI * r, v = score == null ? 0 : F.clamp(score, 0, 100);
  const col = score == null ? 'var(--muted)' : v >= 80 ? 'var(--pos)' : v >= 60 ? 'var(--accent)' : v >= 40 ? 'var(--warn)' : 'var(--neg)';
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Nota ${score ?? 'sem dados'}">
    <circle r="${r}" cx="${c}" cy="${c}" fill="none" stroke="var(--line)" stroke-width="${th}"/>
    <circle r="${r}" cx="${c}" cy="${c}" fill="none" stroke="${col}" stroke-width="${th}" stroke-linecap="round" stroke-dasharray="${(v / 100) * circ} ${circ}" transform="rotate(-90 ${c} ${c})"/>
    <text x="${c}" y="${c + 7}" text-anchor="middle" class="ring-num" fill="${col}">${score == null ? '–' : score}</text></svg>`;
};

// barras agrupadas: [{label, a, b}] (a = receitas, b = despesas)
F.chart.bars = (rows, { height = 200, colors = ['var(--pos)', 'var(--neg)'], names = ['Receitas', 'Despesas'] } = {}) => {
  const W = Math.max(320, rows.length * 52), H = height, pad = { l: 8, r: 8, t: 12, b: 26 };
  const max = Math.max(1, ...rows.map((r) => Math.max(r.a, r.b)));
  const gw = (W - pad.l - pad.r) / rows.length, bw = Math.min(16, gw / 3);
  let g = '';
  for (let i = 0; i < 4; i++) { const y = pad.t + ((H - pad.t - pad.b) * i) / 3; g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" class="grid"/>`; }
  rows.forEach((r, i) => {
    const x0 = pad.l + gw * i + gw / 2; const ha = ((H - pad.t - pad.b) * r.a) / max, hb = ((H - pad.t - pad.b) * r.b) / max;
    g += `<rect x="${x0 - bw - 1}" y="${H - pad.b - ha}" width="${bw}" height="${ha}" rx="3" fill="${colors[0]}"><title>${names[0]} ${F.esc(r.label)}: ${F.esc(F.money(r.a))}</title></rect>`;
    g += `<rect x="${x0 + 1}" y="${H - pad.b - hb}" width="${bw}" height="${hb}" rx="3" fill="${colors[1]}"><title>${names[1]} ${F.esc(r.label)}: ${F.esc(F.money(r.b))}</title></rect>`;
    g += `<text x="${x0}" y="${H - 8}" text-anchor="middle" class="axis">${F.esc(r.label)}</text>`;
  });
  return `<div class="chart-scroll"><svg class="bars" viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" style="min-width:${rows.length > 8 ? Math.min(W, 560) : 0}px">${g}</svg></div>
    <div class="legend inline"><span><i style="background:${colors[0]}"></i>${names[0]}</span><span><i style="background:${colors[1]}"></i>${names[1]}</span></div>`;
};

// linha: [{label, v}]
F.chart.line = (pts, { height = 180, color = 'var(--accent)' } = {}) => {
  const W = Math.max(320, pts.length * 52), H = height, pad = { l: 8, r: 8, t: 16, b: 26 };
  const vals = pts.map((p) => p.v); let min = Math.min(0, ...vals), max = Math.max(...vals, 1); if (max === min) max = min + 1;
  const x = (i) => pad.l + ((W - pad.l - pad.r) * (i + 0.5)) / pts.length;
  const y = (v) => pad.t + ((H - pad.t - pad.b) * (max - v)) / (max - min);
  let g = `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}" class="grid zero"/>`;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  g += `<path d="${d} L${x(pts.length - 1)},${y(min)} L${x(0)},${y(min)} Z" fill="${color}" opacity=".10"/>`;
  g += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`;
  pts.forEach((p, i) => { g += `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="${color}"><title>${F.esc(p.label)}: ${F.esc(F.money(p.v))}</title></circle><text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="axis">${F.esc(p.label)}</text>`; });
  return `<div class="chart-scroll"><svg class="line" viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" style="min-width:${pts.length > 8 ? Math.min(W, 560) : 0}px">${g}</svg></div>`;
};

F.chart.progress = (ratio, color) => {
  const r = F.clamp(ratio, 0, 1); const col = color || (ratio > 1 ? 'var(--neg)' : ratio > 0.85 ? 'var(--warn)' : 'var(--accent)');
  return `<div class="progress"><div style="width:${(r * 100).toFixed(1)}%;background:${col}"></div></div>`;
};
