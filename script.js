/* Grafos de relações: núcleo comum BFS, bipartição e ciclo ímpar. */
const $ = s => document.querySelector(s);
const fmt = v => Number(v).toFixed(2).replace('.', ',');
const C = i => 'C' + (i + 1);
const Q = i => 'Q' + (i + 1);
const all = k => Array.from({ length: k }, (_, i) => i + 1);
const rows = (m, lists) => Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => lists[i].includes(j + 1)));

function tab(t) {
  document.querySelectorAll('.pane').forEach(p => { p.hidden = p.id !== t; });
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  if (location.hash !== '#' + t) location.hash = t;
}
addEventListener('hashchange', () => tab(location.hash === '#ativos' ? 'ativos' : location.hash === '#discussao' ? 'discussao' : 'hotel'));

/* Núcleo estrutural compartilhado pelos dois estudos de caso.
   BFS colore cada componente. Uma aresta entre vértices da mesma cor
   reconstrói um ciclo ímpar usando os pais da árvore BFS. */
function analyzeUndirectedGraph(A) {
  const n = A.length;
  const color = Array(n).fill(-1);
  const parent = Array(n).fill(-1);
  const depth = Array(n).fill(0);
  const components = [];
  let oddCycle = null;

  function buildOddCycle(u, v) {
    const ancestors = new Map();
    const pathU = [];
    let x = u;
    while (x !== -1) {
      ancestors.set(x, pathU.length);
      pathU.push(x);
      x = parent[x];
    }
    const pathV = [];
    x = v;
    while (x !== -1 && !ancestors.has(x)) {
      pathV.push(x);
      x = parent[x];
    }
    if (x === -1) return [u, v];
    const lca = x;
    const upToLca = pathU.slice(0, ancestors.get(lca) + 1);
    return upToLca.concat(pathV.reverse());
  }

  for (let root = 0; root < n; root++) {
    if (color[root] !== -1) continue;
    const component = [];
    const queue = [root];
    let head = 0;
    color[root] = 0;
    parent[root] = -1;
    depth[root] = 0;

    while (head < queue.length) {
      const u = queue[head++];
      component.push(u);
      for (const v of A[u]) {
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          parent[v] = u;
          depth[v] = depth[u] + 1;
          queue.push(v);
        } else if (color[v] === color[u] && !oddCycle) {
          oddCycle = buildOddCycle(u, v);
        }
      }
    }
    components.push(component);
  }

  return {
    components,
    color,
    partitions: [
      color.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0),
      color.map((v, i) => v === 1 ? i : -1).filter(i => i >= 0)
    ],
    bipartite: oddCycle === null,
    oddCycle
  };
}

/* ---------------- HOTEL: preferências e atribuição ---------------- */
let n = 4;
let adj = [];
let events = [];
let step = 0;
let hall = undefined;
let timer = null;

const PRESETS = [
  ['Viável 4×4', 4, [[1, 2], [1], [2, 3], [3, 4]]],
  ['Todos têm opção, mas falha', 3, [[1], [1], [2, 3]]],
  ['Remoção de preferência: antes', 3, [[1, 2], [1], [3]]],
  ['Remoção de preferência: depois', 3, [[1], [1], [3]]],
  ['6×6 viável', 6, [[1, 2], [1], [3], [4], [5], [6]]],
  ['6×6 com gargalo', 6, [[1, 2], [1, 2], [1, 2], [3, 4], [4, 5], [5, 6]]],
  ['7×7 em anel', 7, [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 1]]],
  ['7×7 falha tardia', 7, [all(6), all(6), all(6), all(6), all(6), all(6), [1]]]
];

function fillSizeSelect() {
  $('#nsel').innerHTML = [3, 4, 5, 6, 7].map(v => '<option value="' + v + '"' + (v === n ? ' selected' : '') + '>' + v + '×' + v + '</option>').join('');
}
function loadPreset(k) {
  const p = PRESETS[k];
  n = p[1];
  adj = rows(n, p[2]);
  fillSizeSelect();
  resetHotel();
}
function resize(m) {
  n = Math.max(3, Math.min(7, Number(m) || 3));
  adj = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Boolean(adj[i] && adj[i][j])));
  fillSizeSelect();
  resetHotel();
}
function randomHotel() {
  const p = 0.25 + Math.random() * 0.3;
  adj = Array.from({ length: n }, () => Array.from({ length: n }, () => Math.random() < p));
  resetHotel();
}
function traceAssignment() {
  const usedBy = Array(n).fill(-1);
  const out = [];
  function rec(i) {
    if (i === n) { out.push({ type: 'done' }); return true; }
    const options = Array.from({ length: n }, (_, q) => q).filter(q => adj[i][q]);
    if (!options.length) { out.push({ type: 'none', i }); return false; }
    for (const q of options) {
      if (usedBy[q] >= 0) {
        out.push({ type: 'busy', i, q, by: usedBy[q] });
        continue;
      }
      usedBy[q] = i;
      out.push({ type: 'place', i, q });
      if (rec(i + 1)) return true;
      usedBy[q] = -1;
      out.push({ type: 'back', i, q });
    }
    out.push({ type: 'dead', i });
    return false;
  }
  rec(0);
  if (!out.length || out[out.length - 1].type !== 'done') out.push({ type: 'fail' });
  return out;
}
function solveAssignment(A, m) {
  const used = Array(m).fill(false);
  let attempts = 0;
  function rec(i) {
    if (i === m) return true;
    for (let q = 0; q < m; q++) {
      if (!A[i][q] || used[q]) continue;
      attempts++;
      used[q] = true;
      if (rec(i + 1)) return true;
      used[q] = false;
    }
    return false;
  }
  return { ok: rec(0), attempts };
}
function hallViolation(A, m) {
  for (let mask = 1; mask < (1 << m); mask++) {
    const S = [];
    const neighbors = new Set();
    for (let i = 0; i < m; i++) {
      if (!(mask & (1 << i))) continue;
      S.push(i);
      for (let q = 0; q < m; q++) if (A[i][q]) neighbors.add(q);
    }
    if (neighbors.size < S.length) return { S, N: Array.from(neighbors) };
  }
  return null;
}
function graphHotel() {
  const A = Array.from({ length: 2 * n }, () => []);
  for (let i = 0; i < n; i++) for (let q = 0; q < n; q++) {
    if (!adj[i][q]) continue;
    A[i].push(n + q);
    A[n + q].push(i);
  }
  return A;
}
function hotelName(i) { return i < n ? C(i) : Q(i - n); }
function describeHotelStructure() {
  const r = analyzeUndirectedGraph(graphHotel());
  const p0 = r.partitions[0].map(hotelName).join(', ') || '∅';
  const p1 = r.partitions[1].map(hotelName).join(', ') || '∅';
  const comps = r.components.map((comp, i) => '<li><b>Componente ' + (i + 1) + ':</b> ' + comp.map(hotelName).join(', ') + '</li>').join('');
  $('#hstructure').innerHTML =
    '<div class="metrics"><span class="chip">' + r.components.length + ' componentes</span><span class="chip ok">Bipartido</span><span class="chip">BFS: O(V + E)</span></div>' +
    '<p><b>Partições encontradas pelo BFS:</b> P₀ = {' + p0 + '} · P₁ = {' + p1 + '}.</p>' +
    '<p><b>Partição do modelo:</b> C = {' + all(n).map((_, i) => C(i)).join(', ') + '} e Q = {' + all(n).map((_, i) => Q(i)).join(', ') + '}.</p>' +
    '<details><summary>Ver componentes conexas</summary><ul>' + comps + '</ul></details>';
  const violation = hallViolation(adj, n);
  if (violation) {
    $('#hhall').innerHTML = '<span class="chip no">Condição de Hall violada</span><p>O subconjunto S = {' + violation.S.map(C).join(', ') + '} possui apenas N(S) = {' + (violation.N.map(Q).join(', ') || '∅') + '}. Como |N(S)| = ' + violation.N.length + ' < ' + violation.S.length + ' = |S|, não há atribuição completa.</p>';
  } else {
    $('#hhall').innerHTML = '<span class="chip ok">Condição de Hall satisfeita</span><p>Para todos os subconjuntos não vazios S de casais, |N(S)| ≥ |S|. Pelo teorema de Hall, existe uma atribuição completa nesta instância.</p>';
  }
}
function resetHotel() {
  stopHotel();
  events = traceAssignment();
  step = 0;
  hall = undefined;
  buildHotelGraph();
  describeHotelStructure();
}
function assignAt(s) {
  const assignment = Array(n).fill(-1);
  for (let k = 0; k < s; k++) {
    const e = events[k];
    if (e.type === 'place') assignment[e.i] = e.q;
    if (e.type === 'back') assignment[e.i] = -1;
  }
  return assignment;
}
function say(e) {
  switch (e.type) {
    case 'place': return C(e.i) + ' recebe provisoriamente ' + Q(e.q) + '.';
    case 'busy': return C(e.i) + ' tentou ' + Q(e.q) + ', mas o quarto já está com ' + C(e.by) + '.';
    case 'back': return 'Retrocesso: ' + C(e.i) + ' devolve ' + Q(e.q) + '.';
    case 'dead': return C(e.i) + ' esgotou as opções; a busca volta ao casal anterior.';
    case 'none': return C(e.i) + ' não possui quarto aceitável.';
    case 'done': return 'Todos os casais receberam quartos distintos.';
    default: return 'Todas as combinações foram examinadas; não existe atribuição completa.';
  }
}
function goHotel(v) { step = Math.max(0, Math.min(events.length, v)); updateHotel(); }
function stopHotel() { clearInterval(timer); timer = null; if ($('#play')) $('#play').textContent = '▶'; }
function startHotelTimer() {
  clearInterval(timer);
  timer = setInterval(() => { if (step >= events.length) stopHotel(); else goHotel(step + 1); }, Number($('#spd').value));
}
function togglePlay() {
  if (timer) { stopHotel(); return; }
  if (step >= events.length) goHotel(0);
  $('#play').textContent = '⏸';
  startHotelTimer();
}
function speedChanged() { if (timer) startHotelTimer(); }
function doHall() { stopHotel(); hall = hallViolation(adj, n) || { ok: true }; updateHotel(); }
function buildHotelGraph() {
  const spacing = n > 6 ? 54 : 66;
  const height = 44 + n * spacing;
  const y = i => 34 + i * spacing;
  const radius = n > 6 ? 19 : 22;
  let svg = '<svg viewBox="0 0 520 ' + height + '" role="img" aria-label="Grafo bipartido de casais e quartos">';
  for (let i = 0; i < n; i++) for (let q = 0; q < n; q++) if (adj[i][q]) {
    svg += '<line class="e" data-i="' + i + '" data-q="' + q + '" x1="' + (90 + radius) + '" y1="' + y(i) + '" x2="378" y2="' + y(q) + '" />';
  }
  for (let i = 0; i < n; i++) svg += '<circle class="nd cn" id="c' + i + '" cx="90" cy="' + y(i) + '" r="' + radius + '"/><text x="90" y="' + (y(i) + 5) + '" text-anchor="middle" class="node-label">' + C(i) + '</text>';
  for (let q = 0; q < n; q++) svg += '<rect class="nd qn" id="q' + q + '" x="' + (400 - radius) + '" y="' + (y(q) - radius) + '" width="' + (2 * radius) + '" height="' + (2 * radius) + '" rx="7"/><text x="400" y="' + (y(q) + 5) + '" text-anchor="middle" class="room-label">' + Q(q) + '</text>';
  $('#hsvg').innerHTML = svg + '</svg>';
  let table = '<table class="mx"><tr><th></th>' + Array.from({ length: n }, (_, q) => '<th>' + Q(q) + '</th>').join('') + '</tr>';
  for (let i = 0; i < n; i++) {
    table += '<tr><th>' + C(i) + '</th>';
    for (let q = 0; q < n; q++) table += '<td><button class="cell' + (adj[i][q] ? ' on' : '') + '" data-i="' + i + '" data-q="' + q + '" aria-label="' + C(i) + ' aceita ' + Q(q) + '">' + (adj[i][q] ? '✓' : '') + '</button></td>';
    table += '</tr>';
  }
  $('#mx').innerHTML = table + '</table>';
  updateHotel();
}
const PSEUDOCODE = [
  'rec(i)',
  '  se i = n: retorna verdadeiro',
  '  para cada quarto q aceitável por Cᵢ:',
  '    se q está livre:',
  '      reserva q para Cᵢ',
  '      se rec(i + 1): retorna verdadeiro',
  '      libera q (retrocesso)',
  '  retorna falso'
];
const LINE = { done: 1, busy: 3, place: 4, back: 6, dead: 7, none: 7, fail: 7 };
function updateHotel() {
  if (!events.length) return;
  const assignment = assignAt(step);
  const current = events[step - 1];
  document.querySelectorAll('#hsvg .e').forEach(line => {
    const i = Number(line.dataset.i), q = Number(line.dataset.q);
    let cls = 'e';
    if (assignment[i] === q) cls += ' ok';
    if (current && current.i === i && current.q === q) {
      if (current.type === 'busy') cls += ' try';
      if (current.type === 'back') cls += ' bad';
    }
    line.setAttribute('class', cls);
  });
  for (let i = 0; i < n; i++) {
    const el = $('#c' + i);
    el.setAttribute('class', 'nd cn' + (hall && hall.S && hall.S.includes(i) ? ' hs' : '') + (current && current.i === i && current.type !== 'done' && current.type !== 'fail' ? ' cur' : ''));
  }
  for (let q = 0; q < n; q++) $('#q' + q).setAttribute('class', 'nd qn' + (hall && hall.N && hall.N.includes(q) ? ' hn' : '') + (assignment.includes(q) ? ' used' : ''));
  const finished = step === events.length;
  const success = finished && events[events.length - 1].type === 'done';
  const attempts = events.slice(0, step).filter(e => e.type === 'place').length;
  $('#hchips').innerHTML = '<span class="chip ok">Grafo bipartido</span><span class="chip ' + (finished ? (success ? 'ok' : 'no') : '') + '">Atribuição: ' + (finished ? (success ? 'sim' : 'não') : 'em análise') + '</span><span class="chip">Tentativas: ' + attempts.toLocaleString('pt-BR') + '</span>';
  let message = 'Use os controles para acompanhar a busca exaustiva com retrocesso.';
  let cls = 'msg';
  if (hall && hall.ok) message = 'Hall satisfeito: existe atribuição completa.';
  else if (hall) { message = 'Gargalo de Hall: ' + hall.S.map(C).join(', ') + ' só alcançam ' + (hall.N.length ? hall.N.map(Q).join(', ') : 'nenhum quarto') + '.'; cls += ' bad'; }
  else if (current) { message = say(current); if (current.type === 'done') cls += ' good'; if (current.type === 'fail' || current.type === 'none') cls += ' bad'; }
  $('#hmsg').className = cls;
  $('#hmsg').textContent = message;
  $('#scr').max = events.length;
  $('#scr').value = step;
  $('#cnt').textContent = step.toLocaleString('pt-BR') + ' / ' + events.length.toLocaleString('pt-BR');
  document.querySelectorAll('#pc div').forEach(d => d.classList.toggle('on', Boolean(current && LINE[current.type] === Number(d.dataset.l))));
  $('#log').innerHTML = events.slice(Math.max(0, step - 30), step).reverse().map(e => '<li>' + say(e) + '</li>').join('');
}
function renderBattery() {
  let html = '<table class="tt"><tr><th>Caso (clique para carregar)</th><th>n</th><th>Hall</th><th>Busca exaustiva</th><th>Tentativas</th></tr>';
  PRESETS.forEach((p, k) => {
    const A = rows(p[1], p[2]);
    const violation = hallViolation(A, p[1]);
    const result = solveAssignment(A, p[1]);
    html += '<tr onclick="loadPreset(' + k + ')"><td>' + p[0] + '</td><td>' + p[1] + '</td><td class="' + (violation ? 'bad' : 'good') + '">' + (violation ? 'violada' : 'satisfeita') + '</td><td class="' + (result.ok ? 'good' : 'bad') + '">' + (result.ok ? 'atribuiu' : 'sem solução') + '</td><td>' + result.attempts.toLocaleString('pt-BR') + '</td></tr>';
  });
  let viable = 0;
  let agreement = 0;
  const total = 200;
  for (let k = 0; k < total; k++) {
    const m = 3 + Math.floor(Math.random() * 5);
    const p = 0.25 + Math.random() * 0.3;
    const A = Array.from({ length: m }, () => Array.from({ length: m }, () => Math.random() < p));
    const result = solveAssignment(A, m);
    const hallOk = hallViolation(A, m) === null;
    if (result.ok) viable++;
    if (hallOk === result.ok) agreement++;
  }
  html += '<tr><td colspan="5"><b>' + total + ' instâncias aleatórias (3 a 7 casais):</b> ' + viable + ' viáveis; Hall e busca concordaram em ' + agreement + '/' + total + ' casos.</td></tr></table>';
  $('#tests').innerHTML = html;
}
$('#mx').addEventListener('click', e => {
  const button = e.target.closest('.cell');
  if (!button) return;
  adj[Number(button.dataset.i)][Number(button.dataset.q)] = !adj[Number(button.dataset.i)][Number(button.dataset.q)];
  resetHotel();
});
$('#pr').innerHTML = PRESETS.map((p, k) => '<button class="b" onclick="loadPreset(' + k + ')">' + p[0] + '</button>').join('');
$('#pc').innerHTML = PSEUDOCODE.map((line, k) => '<div data-l="' + k + '">' + line.replace(/ /g, '&nbsp;') + '</div>').join('');

/* ---------------- ATIVOS: dados simulados e limiar ---------------- */
const SHORT = { BANCO1: 'B1', BANCO2: 'B2', BANCO3: 'B3', ENERG1: 'E1', ENERG2: 'E2', ENERG3: 'E3', VAREJ1: 'V1', VAREJ2: 'V2', TECNO1: 'T1', OURO: 'Ou' };
const NODE_COLORS = ['#1d6fb5', '#c76a12', '#1a9a52', '#8a55c9', '#d6336c', '#138f8f', '#6b7480', '#9c5a1a', '#9a8300', '#2f4f9f'];
let rawDataset = null;
let D = null;
let N = 0;
let tau = 0.4;
let selected = [];
let sweepTimer = null;
let hovered = -1;
let lastAnalysis = null;

async function fetchSimulatedData() {
  const response = await fetch('dados_simulados.csv');
  if (!response.ok) throw new Error('Não foi possível carregar dados_simulados.csv (' + response.status + ').');
  const lines = (await response.text()).trim().split(/\r?\n/);
  const headers = lines[0].split(',').slice(1);
  const values = lines.slice(1).filter(Boolean).map(line => line.split(',').slice(1).map(Number));
  if (headers.length !== 10 || values.length < 30 || values.some(row => row.length !== headers.length || row.some(v => !Number.isFinite(v)))) {
    throw new Error('O CSV de retornos simulados está incompleto ou inválido.');
  }
  return { names: headers, rows: values };
}
function correlationMatrix(names, observations) {
  const count = observations.length;
  const means = names.map((_, j) => observations.reduce((sum, row) => sum + row[j], 0) / count);
  const centered = names.map((_, j) => observations.map(row => row[j] - means[j]));
  const sums = centered.map(col => col.reduce((sum, value) => sum + value * value, 0));
  return names.map((_, i) => names.map((_, j) => {
    const denominator = Math.sqrt(sums[i] * sums[j]);
    if (!denominator) return 0;
    let covariance = 0;
    for (let k = 0; k < count; k++) covariance += centered[i][k] * centered[j][k];
    return covariance / denominator;
  }));
}
function setData(kind) {
  const count = kind === 'slide' ? 8 : 10;
  const names = rawDataset.names.slice(0, count);
  const observations = rawDataset.rows.map(row => row.slice(0, count));
  D = { names, sh: names.map(name => SHORT[name]), returns: observations, R: correlationMatrix(names, observations) };
  N = names.length;
  selected = [];
  hovered = -1;
  const radius = N > 8 ? 184 : 150;
  D.radius = radius;
  D.nodeRadius = N > 8 ? 18 : 23;
  D.pos = names.map((_, i) => {
    const angle = (-90 + i * 360 / N) * Math.PI / 180;
    return [320 + radius * Math.cos(angle), 255 + radius * Math.sin(angle), angle];
  });
  D.edges = [];
  D.components = [];
  D.bipartite = [];
  for (let q = 0; q <= 20; q++) {
    const result = analyzeAssets(q / 20);
    D.edges.push(result.m);
    D.components.push(result.c);
    D.bipartite.push(result.structural.bipartite);
  }
  D.monotonic = D.edges.every((v, q) => !q || v <= D.edges[q - 1]) &&
    D.components.every((v, q) => !q || v >= D.components[q - 1]) &&
    D.bipartite.every((v, q) => !q || !D.bipartite[q - 1] || v);
  document.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', b.dataset.d === kind));
  $('#datasetInfo').textContent = 'Dados simulados fixos · ' + D.returns.length + ' observações · ' + N + ' ativos. A matriz não muda ao variar τ.';
  renderAssetGraph();
  updateAssets();
}
function analyzeAssets(threshold) {
  const adjacency = D.names.map(() => []);
  let edgeCount = 0;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    if (D.R[i][j] >= threshold - 1e-9) {
      adjacency[i].push(j);
      adjacency[j].push(i);
      edgeCount++;
    }
  }
  const structural = analyzeUndirectedGraph(adjacency);
  const componentOf = Array(N).fill(-1);
  structural.components.forEach((component, index) => component.forEach(v => { componentOf[v] = index; }));
  const largest = Math.max(...structural.components.map(component => component.length));
  return { adjacency, m: edgeCount, c: structural.components.length, componentOf, structural, cycle: structural.oddCycle, largest };
}
function findPath(A, start, end) {
  const parent = Array(A.length).fill(-1);
  const seen = Array(A.length).fill(false);
  const queue = [start];
  seen[start] = true;
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    if (u === end) break;
    for (const v of A[u]) if (!seen[v]) { seen[v] = true; parent[v] = u; queue.push(v); }
  }
  if (!seen[end]) return null;
  const path = [];
  for (let x = end; x !== -1; x = parent[x]) path.unshift(x);
  return path;
}
function renderAssetGraph() {
  let svg = '<svg viewBox="0 0 640 510" role="img" aria-label="Grafo de correlação entre ativos">';
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const a = D.pos[i], b = D.pos[j];
    svg += '<line class="e2" id="l' + i + '_' + j + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" />';
  }
  for (let i = 0; i < N; i++) {
    const pos = D.pos[i];
    const labelDistance = D.radius + D.nodeRadius + 15;
    const lx = 320 + labelDistance * Math.cos(pos[2]);
    const ly = 255 + labelDistance * Math.sin(pos[2]) + 4;
    const anchor = Math.cos(pos[2]) > 0.3 ? 'start' : Math.cos(pos[2]) < -0.3 ? 'end' : 'middle';
    svg += '<g class="an" data-k="' + i + '"><circle class="nd" id="n' + i + '" cx="' + pos[0] + '" cy="' + pos[1] + '" r="' + D.nodeRadius + '"/><text x="' + pos[0] + '" y="' + (pos[1] + 4) + '" text-anchor="middle" class="node-label">' + D.sh[i] + '</text><text x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '" class="asset-label">' + D.names[i] + '</text></g>';
  }
  $('#asvg').innerHTML = svg + '</svg>';
}
function setThreshold(value) {
  tau = Math.max(0, Math.min(1, Math.round(Number(value) * 100) / 100));
  $('#ts').value = tau;
  updateAssets();
}
function sweep() {
  if (sweepTimer) { clearInterval(sweepTimer); sweepTimer = null; $('#sweep').textContent = 'Varrer τ de 0 a 1'; return; }
  let value = 0;
  setThreshold(value);
  $('#sweep').textContent = 'Parar varredura';
  sweepTimer = setInterval(() => {
    value += 0.05;
    if (value > 1.001) {
      clearInterval(sweepTimer);
      sweepTimer = null;
      $('#sweep').textContent = 'Varrer τ de 0 a 1';
      return;
    }
    setThreshold(value);
  }, 1200);
}
function paintAssets() {
  const r = lastAnalysis;
  if (!r) return;
  const key = (u, v) => Math.min(u, v) + '-' + Math.max(u, v);
  const cycleEdges = new Set();
  if (r.cycle) r.cycle.forEach((u, k) => cycleEdges.add(key(u, r.cycle[(k + 1) % r.cycle.length])));
  const path = selected.length === 2 ? findPath(r.adjacency, selected[0], selected[1]) : null;
  const pathEdges = new Set();
  if (path) path.forEach((u, k) => { if (k) pathEdges.add(key(u, path[k - 1])); });
  const neighborhood = hovered >= 0 ? new Set([hovered, ...r.adjacency[hovered]]) : null;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const active = D.R[i][j] >= tau - 1e-9;
    const edgeKey = key(i, j);
    let cls = 'e2';
    if (active) cls += ' on';
    if (active && cycleEdges.has(edgeKey)) cls += ' cyc';
    if (pathEdges.has(edgeKey)) cls += ' path';
    if (neighborhood && i !== hovered && j !== hovered) cls += ' dim';
    $('#l' + i + '_' + j).setAttribute('class', cls);
  }
  for (let i = 0; i < N; i++) {
    const node = $('#n' + i);
    node.style.fill = NODE_COLORS[r.componentOf[i] % NODE_COLORS.length];
    node.setAttribute('class', 'nd' + (selected.includes(i) ? ' sel' : ''));
    node.parentNode.setAttribute('class', 'an' + (neighborhood && !neighborhood.has(i) ? ' dim' : ''));
  }
}
function updateAssets() {
  const result = lastAnalysis = analyzeAssets(tau);
  paintAssets();
  $('#tv').textContent = fmt(tau);
  $('#achips').innerHTML = '<span class="chip">' + result.m + ' arestas</span><span class="chip">' + result.c + ' componentes</span><span class="chip">maior componente: ' + result.largest + ' vértices</span><span class="chip ' + (result.structural.bipartite ? 'ok' : 'no') + '">' + (result.structural.bipartite ? 'bipartido' : 'não bipartido') + '</span>';
  const partition0 = result.structural.partitions[0].map(i => D.names[i]).join(', ') || '∅';
  const partition1 = result.structural.partitions[1].map(i => D.names[i]).join(', ') || '∅';
  const componentList = result.structural.components.map((component, i) => '<li><b>Componente ' + (i + 1) + ':</b> ' + component.map(v => D.names[v]).join(', ') + '</li>').join('');
  let structuralText = '<p><b>Componentes pelo BFS:</b> ' + result.c + '. <b>Partições:</b> P₀ = {' + partition0 + '} e P₁ = {' + partition1 + '}.</p>';
  if (result.cycle) structuralText += '<p class="bad"><b>Certificado de não bipartição:</b> ciclo ímpar ' + result.cycle.map(i => D.names[i]).join(' → ') + ' → ' + D.names[result.cycle[0]] + ' (' + result.cycle.length + ' arestas).</p>';
  else structuralText += '<p class="good"><b>Teste de bipartição:</b> aprovado; não foi encontrado conflito de cores.</p>';
  $('#astructure').innerHTML = structuralText + '<details><summary>Ver os vértices de cada componente</summary><ul>' + componentList + '</ul></details>';
  const maxEdges = Math.max(...D.edges, 1);
  const y = v => 120 - v * 100 / maxEdges;
  const polyline = (data, color) => '<polyline fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" points="' + data.map((v, k) => (30 + k * 14) + ',' + y(v)).join(' ') + '"/>';
  $('#chart').innerHTML = '<svg viewBox="0 0 330 150"><line x1="30" y1="120" x2="310" y2="120" stroke="var(--mut)"/><line x1="30" y1="14" x2="30" y2="120" stroke="var(--mut)"/>' + polyline(D.edges, 'var(--blue)') + polyline(D.components, 'var(--red)') + '<line x1="' + (30 + tau * 280) + '" y1="10" x2="' + (30 + tau * 280) + '" y2="120" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="30" y="138" text-anchor="middle">0</text><text x="170" y="138" text-anchor="middle">0,5</text><text x="310" y="138" text-anchor="middle">1</text><text x="24" y="24" text-anchor="end">' + maxEdges + '</text><text x="24" y="124" text-anchor="end">0</text></svg>';
  $('#mono').innerHTML = '<span class="chip ' + (D.monotonic ? 'ok' : 'no') + '">Verificação de monotonicidade de 0 a 1 (passo 0,05): ' + (D.monotonic ? 'passou' : 'falhou') + '</span>';
  const thresholds = [0.2, 0.4, 0.8];
  let table = '<table class="tt"><tr><th>τ</th><th>Arestas</th><th>Componentes</th><th>Maior componente</th><th>Bipartido?</th></tr>';
  thresholds.forEach(value => {
    const a = analyzeAssets(value);
    table += '<tr class="' + (Math.abs(value - tau) < 0.001 ? 'cur' : '') + '" onclick="setThreshold(' + value + ')"><td>' + fmt(value) + '</td><td>' + a.m + '</td><td>' + a.c + '</td><td>' + a.largest + '</td><td class="' + (a.structural.bipartite ? 'good' : 'bad') + '">' + (a.structural.bipartite ? 'sim' : 'não') + '</td></tr>';
  });
  $('#att').innerHTML = table + '</table><p class="hint">Os três limiares usam exatamente as mesmas 250 observações e a mesma matriz de correlação. Clique em uma linha para aplicar o valor.</p>';
  let heat = '<table class="hm"><tr><th></th>' + D.sh.map(x => '<th>' + x + '</th>').join('') + '</tr>';
  for (let i = 0; i < N; i++) {
    heat += '<tr><th>' + D.sh[i] + '</th>';
    for (let j = 0; j < N; j++) {
      const value = D.R[i][j];
      const active = i !== j && value >= tau - 1e-9;
      const opacity = Math.max(0, value) * 0.85;
      heat += '<td class="' + (active ? 'hit' : '') + '" style="font-size:' + (N > 8 ? '.58' : '.72') + 'rem;background:rgba(29,111,181,' + opacity + ');color:' + (value > 0.45 ? '#fff' : 'var(--ink)') + '">' + (i === j ? '1,00' : fmt(value)) + '</td>';
    }
    heat += '</tr>';
  }
  $('#hm').innerHTML = heat + '</table>';
  describePair(result);
}
function selectAsset(k) {
  selected = selected.includes(k) ? selected.filter(x => x !== k) : selected.concat(k).slice(-2);
  updateAssets();
}
function describePair(result) {
  const element = $('#pair');
  if (selected.length < 2) {
    element.textContent = selected.length ? D.names[selected[0]] + ' selecionado. Escolha outro ativo.' : 'Clique em dois ativos no grafo.';
    return;
  }
  const a = selected[0], b = selected[1];
  const value = D.R[a][b];
  const path = findPath(result.adjacency, a, b);
  element.innerHTML = '<b>ρ(' + D.names[a] + ', ' + D.names[b] + ') = ' + fmt(value) + '</b>: ' + (value >= tau - 1e-9 ? 'há aresta direta.' : 'não há aresta direta.') + '<p>' + (path ? 'Os ativos pertencem à mesma componente; caminho: ' + path.map(i => D.names[i]).join(' → ') + '.' : 'Os ativos estão em componentes diferentes para este limiar.') + '</p>';
}
function drawMiniGraph(nodes, edges, positions) {
  let svg = '<svg class="mini-graph" viewBox="0 0 220 130" role="img" aria-label="Pequeno grafo de teste">';
  edges.forEach(([u, v]) => svg += '<line x1="' + positions[u][0] + '" y1="' + positions[u][1] + '" x2="' + positions[v][0] + '" y2="' + positions[v][1] + '" class="mini-edge"/>');
  nodes.forEach((node, i) => svg += '<circle cx="' + positions[i][0] + '" cy="' + positions[i][1] + '" r="16" class="mini-node"/><text x="' + positions[i][0] + '" y="' + (positions[i][1] + 4) + '" text-anchor="middle" class="mini-label">' + node + '</text>');
  return svg + '</svg>';
}
function renderManualTests() {
  const bipartiteNames = ['A', 'B', 'C', 'D'];
  const bipartiteAdj = [[1], [0, 2], [1, 3], [2]];
  const bipartite = analyzeUndirectedGraph(bipartiteAdj);
  const triangleNames = ['A', 'B', 'C'];
  const triangleAdj = [[1, 2], [0, 2], [0, 1]];
  const triangle = analyzeUndirectedGraph(triangleAdj);
  $('#manualTests').innerHTML =
    '<div class="manual-card">' + drawMiniGraph(bipartiteNames, [[0, 1], [1, 2], [2, 3]], [[22, 65], [80, 65], [138, 65], [196, 65]]) +
    '<div><b>Caminho P₄ (bipartido)</b><p>Arestas: {A-B, B-C, C-D}. Componentes: ' + bipartite.components.length + '. Partições: {' + bipartite.partitions[0].map(i => bipartiteNames[i]).join(', ') + '} e {' + bipartite.partitions[1].map(i => bipartiteNames[i]).join(', ') + '}.</p><span class="chip ok">Bipartido</span></div></div>' +
    '<div class="manual-card">' + drawMiniGraph(triangleNames, [[0, 1], [1, 2], [2, 0]], [[110, 20], [48, 108], [172, 108]]) +
    '<div><b>Triângulo C₃ (não bipartido)</b><p>Arestas: {A-B, B-C, C-A}. O núcleo encontra o ciclo ímpar ' + triangle.oddCycle.map(i => triangleNames[i]).join(' → ') + ' → ' + triangleNames[triangle.oddCycle[0]] + '.</p><span class="chip no">Não bipartido</span></div></div>';
}
const assetGraph = $('#asvg');
assetGraph.addEventListener('mouseover', e => {
  const group = e.target.closest('.an');
  const k = group ? Number(group.dataset.k) : -1;
  if (k !== hovered) { hovered = k; paintAssets(); }
});
assetGraph.addEventListener('mouseleave', () => { hovered = -1; paintAssets(); });
assetGraph.addEventListener('click', e => { const group = e.target.closest('.an'); if (group) selectAsset(Number(group.dataset.k)); });

/* ---------------- DISCUSSÃO: respostas visuais e concisas ---------------- */
function drawAnswerGraph(nodes, edges, positions, options = {}) {
  const width = options.width || 380;
  const height = options.height || 180;
  let svg = '<svg class="answer-graph" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + (options.aria || 'Grafo explicativo') + '">';
  if (options.leftTitle) svg += '<text class="answer-partition" x="60" y="17" text-anchor="middle">' + options.leftTitle + '</text>';
  if (options.rightTitle) svg += '<text class="answer-partition" x="' + (width - 60) + '" y="17" text-anchor="middle">' + options.rightTitle + '</text>';
  edges.forEach(edge => {
    const [u, v, kind = 'normal', label = ''] = edge;
    const a = positions[u], b = positions[v];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - 7;
    svg += '<line class="answer-edge ' + kind + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" />';
    if (label) svg += '<text class="answer-edge-label" x="' + mx + '" y="' + my + '" text-anchor="middle">' + label + '</text>';
  });
  nodes.forEach((node, i) => {
    const [x, y] = positions[i];
    svg += '<circle class="answer-node ' + (node.side || '') + '" cx="' + x + '" cy="' + y + '" r="17" />';
    svg += '<text class="answer-node-label" x="' + x + '" y="' + (y + 4) + '" text-anchor="middle">' + node.label + '</text>';
  });
  return svg + '</svg>';
}

function renderDiscussionAnswers() {
  const bipartiteNodes = [
    { label: 'C1', side: 'casal' }, { label: 'C2', side: 'casal' }, { label: 'C3', side: 'casal' },
    { label: 'Q1', side: 'quarto' }, { label: 'Q2', side: 'quarto' }, { label: 'Q3', side: 'quarto' }
  ];
  const bipartitePositions = [[58, 42], [58, 92], [58, 142], [322, 42], [322, 92], [322, 142]];
  const blockedEdges = [[0, 3, 'problem'], [1, 3, 'problem'], [2, 4], [2, 5]];
  const failedGraph = drawAnswerGraph(bipartiteNodes, blockedEdges, bipartitePositions, {
    aria: 'Grafo bipartido: C1 e C2 só se ligam ao quarto Q1', leftTitle: 'Casais', rightTitle: 'Quartos', width: 380
  });

  const possibleEdges = [[0, 3], [0, 4, 'match'], [1, 3, 'match'], [2, 5, 'match']];
  const possibleGraph = drawAnswerGraph(bipartiteNodes, possibleEdges, bipartitePositions, {
    aria: 'Atribuição possível: C1 recebe Q2, C2 recebe Q1 e C3 recebe Q3', leftTitle: 'Casais', rightTitle: 'Quartos', width: 380
  });

  const dependentGraph = drawAnswerGraph(
    [{ label: 'X', side: 'asset' }, { label: 'Y', side: 'asset' }],
    [], [[100, 86], [280, 86]],
    { aria: 'Dois vértices sem aresta, mas com dependência matemática', width: 380, height: 160 }
  );

  const thresholdNodes = [{ label: 'A' }, { label: 'B' }, { label: 'C' }, { label: 'D' }];
  const thresholdPositions = [[36, 78], [142, 78], [248, 78], [354, 78]];
  const lowThreshold = drawAnswerGraph(thresholdNodes,
    [[0, 1, 'match', '0,90'], [1, 2, 'normal', '0,50'], [2, 3, 'match', '0,90']],
    thresholdPositions, { aria: 'Com tau 0,40, grafo conectado com três arestas', width: 390, height: 145 });
  const highThreshold = drawAnswerGraph(thresholdNodes,
    [[0, 1, 'match', '0,90'], [2, 3, 'match', '0,90']],
    thresholdPositions, { aria: 'Com tau 0,80, grafo dividido em duas componentes', width: 390, height: 145 });

  $('#discussionAnswers').innerHTML =
    '<article class="answer-card">' +
      '<div class="answer-heading"><span class="answer-number">1</span><div><h2>Bipartição é diferente de atribuição?</h2><p><b>Sim.</b> Bipartição separa casais e quartos. Atribuição exige um quarto distinto para cada casal.</p></div></div>' +
      '<div class="answer-visual">' + failedGraph +
        '<div class="chips"><span class="chip ok">Bipartido: sim</span><span class="chip no">Atribuição: não</span></div>' +
      '</div>' +
      '<p class="answer-conclusion">C1 e C2 disputam Q1. O grafo continua bipartido, mas não existe atribuição completa: |N({C1,C2})| = 1 &lt; 2.</p>' +
    '</article>' +

    '<article class="answer-card">' +
      '<div class="answer-heading"><span class="answer-number">2</span><div><h2>O que é necessário, mas não suficiente?</h2><p>Todo casal ter ao menos uma opção é necessário — mas não basta.</p></div></div>' +
      '<div class="answer-pair">' +
        '<div class="answer-example"><b>Falha</b>' + failedGraph + '<p class="bad"><b>|N({C1,C2})| = 1 &lt; 2</b><br>Todos têm opção; falta quarto distinto.</p></div>' +
        '<div class="answer-example"><b>Atribuição possível</b>' + possibleGraph + '<p class="good"><b>C1→Q2 · C2→Q1 · C3→Q3</b><br>Hall é satisfeito: |N(S)| ≥ |S| para todo S.</p></div>' +
      '</div>' +
      '<p class="answer-conclusion">A condição de Hall é necessária e suficiente para atender todos os casais neste grafo bipartido.</p>' +
    '</article>' +

    '<article class="answer-card">' +
      '<div class="answer-heading"><span class="answer-number">3</span><div><h2>Sem aresta significa independência ou menor risco?</h2><p><b>Não.</b> O grafo mostra apenas correlações lineares amostrais acima de τ.</p></div></div>' +
      '<div class="answer-layout">' +
        '<div class="answer-visual">' + dependentGraph + '<div class="chips"><span class="chip">τ = 0,10</span><span class="chip no">Sem aresta</span></div></div>' +
        '<div class="answer-note"><b>Contraexemplo matemático</b><p>X ∈ {−1, 0, 1} e Y = X². A correlação é zero, mas Y é determinada por X.</p><p>Logo, desconexão não prova independência, não prevê retorno nem mede o risco total.</p></div>' +
      '</div>' +
    '</article>' +

    '<article class="answer-card">' +
      '<div class="answer-heading"><span class="answer-number">4</span><div><h2>Aumentar τ pode diminuir componentes?</h2><p><b>Não.</b> Aumentar τ remove arestas; remover arestas pode separar, nunca unir componentes.</p></div></div>' +
      '<div class="answer-pair threshold-pair">' +
        '<div class="answer-example"><b>τ = 0,40</b>' + lowThreshold + '<p>3 arestas · <b>1 componente</b></p></div>' +
        '<div class="answer-example"><b>τ = 0,80</b>' + highThreshold + '<p>2 arestas · <b>2 componentes</b></p></div>' +
      '</div>' +
      '<p class="answer-conclusion">Os valores das correlações são fixos. Só muda o limiar; o grafo se divide quando a aresta B–C (ρ = 0,50) é removida.</p>' +
    '</article>';
}
renderDiscussionAnswers();

/* ---------------- Inicialização ---------------- */
$('#ts').addEventListener('input', e => setThreshold(e.target.value));
$('#nsel').addEventListener('change', e => resize(e.target.value));
$('#spd').addEventListener('change', speedChanged);
$('#scr').addEventListener('input', e => { stopHotel(); goHotel(Number(e.target.value)); });
$('#sizeHelp').textContent = 'Limite do enunciado: até 7 casais e 7 quartos.';
fillSizeSelect();
loadPreset(0);
renderBattery();
renderManualTests();
tab(location.hash === '#ativos' ? 'ativos' : location.hash === '#discussao' ? 'discussao' : 'hotel');
fetchSimulatedData().then(data => {
  rawDataset = data;
  setData('slide');
}).catch(error => {
  $('#dataError').hidden = false;
  $('#dataError').textContent = 'Falha ao carregar a base simulada: ' + error.message;
  $('#datasetInfo').textContent = 'Dados indisponíveis; confira se dados_simulados.csv está publicado junto ao site.';
});
