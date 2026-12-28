// Rede de ruas e escolha do trajeto. Sem dependencias do ecra, para poder ser testado a parte.
const KX = Math.cos(38.71 * Math.PI / 180);
const metros = (a, b) => Math.hypot((a[0] - b[0]) * KX, a[1] - b[1]) * 111195;
// Preco medio estimado de uma peca em cada nivel. E uma estimativa nossa, nao vem das lojas.
const PRECO = [0, 8, 20, 45, 120];
const VISITA = 25, PASSO = 75; // minutos por loja, metros por minuto

const descodifica = (a, i = 0) => {
  let x = a[i], y = a[i + 1]; const o = [[x / 1e5, y / 1e5]];
  for (i += 2; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x / 1e5, y / 1e5]); }
  return o;
};

// Ponto dentro de um poligono [[lng,lat],...]
function dentroDe(p, poli) {
  let r = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [a, b] = poli[i], [c, d] = poli[j];
    if (b > p[1] !== d > p[1] && p[0] < (c - a) * (p[1] - b) / (d - b) + a) r = !r;
  }
  return r;
}

class Rede {
  constructor(arestas) {
    this.a = arestas.map(e => ({ u: e[0], v: e[1], m: Math.max(1, e[2]), k: e[3], g: descodifica(e, 4) }));
    let n = 0; for (const e of this.a) n = Math.max(n, e.u + 1, e.v + 1);
    this.n = n; this.p = new Array(n); this.adj = Array.from({ length: n }, () => []);
    this.a.forEach((e, i) => { this.adj[e.u].push(i); this.adj[e.v].push(i); this.p[e.u] = e.g[0]; this.p[e.v] = e.g[e.g.length - 1]; });
    this.cache = new Map(); this.dist = new Map(); this.base = []; this.ligados = new Map(); this.foraZona = null; this.poli = null;
  }
  // Com uma zona, as ruas de fora custam seis vezes mais: o trajeto so sai dela se nao houver alternativa
  zona(poli) {
    this.cache.clear(); this.dist = new Map(poli ? [] : this.base); this.poli = poli; this.foraZona = poli ? this.p.map(p => dentroDe(p, poli) ? 0 : 1) : null;
  }
  // Prende um ponto a rua mais proxima, a meio dela se for preciso, e nao so a um cruzamento. Devolve o no criado e a distancia
  liga(pt) {
    const ch = pt.join(); if (this.ligados.has(ch)) return this.ligados.get(ch);
    let m = Infinity, k = -1, seg = 0, q = null;
    for (let i = 0; i < this.a.length; i++) {
      const e = this.a[i]; if (e.morta || Math.min(metros(pt, this.p[e.u]), metros(pt, this.p[e.v])) - e.m > m) continue;
      for (let j = 1; j < e.g.length; j++) {
        const a = e.g[j - 1], b = e.g[j], dx = (b[0] - a[0]) * KX, dy = b[1] - a[1], l = dx * dx + dy * dy;
        const f = l ? Math.max(0, Math.min(1, ((pt[0] - a[0]) * KX * dx + (pt[1] - a[1]) * dy) / l)) : 0, x = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], d = metros(pt, x);
        if (d < m) { m = d; k = i; seg = j; q = x; }
      }
    }
    if (k < 0) return { no: -1, m };
    const e = this.a[k], no = this.n++, g1 = [...e.g.slice(0, seg), q], g2 = [q, ...e.g.slice(seg)], soma = g => g.reduce((s, p, i) => i ? s + metros(g[i - 1], p) : 0, 0), t = soma(g1), r = t / (t + soma(g2) || 1);
    this.p.push(q); this.adj.push([]); this.foraZona?.push(dentroDe(q, this.poli) ? 0 : 1);
    // As duas metades substituem a rua inteira; as metades que ja existiam continuam a valer
    for (const v of [e.u, e.v]) this.adj[v] = this.adj[v].filter(x => x !== k);
    for (const [u, v, g, c] of [[e.u, no, g1, e.m * r], [no, e.v, g2, e.m * (1 - r)]]) { const i = this.a.push({ u, v, m: c, k: e.k, g }) - 1; this.adj[u].push(i); this.adj[v].push(i); }
    this.a[k] = { ...e, m: -Infinity, g: [], morta: true };
    this.cache.clear(); const o = { no, m }; this.ligados.set(ch, o); return o;
  }
  perto(pt, soZona) {
    let b = -1, d = 1e9;
    for (let i = 0; i < this.n; i++) { if (soZona && this.foraZona?.[i]) continue; const m = metros(pt, this.p[i]); if (m < d) { d = m; b = i; } }
    return { no: b, m: d };
  }
  // Dijkstra a partir de um no
  de(no) {
    if (this.cache.has(no)) return this.cache.get(no);
    const d = new Float64Array(this.n).fill(Infinity), custo = new Float64Array(this.n).fill(Infinity), fz = this.foraZona, via = new Int32Array(this.n).fill(-1), h = [[0, no]];
    d[no] = custo[no] = 0;
    while (h.length) {
      const [c, u] = h[0], z = h.pop();
      if (h.length) {
        let i = 0; h[0] = z;
        for (;;) { let j = 2 * i + 1; if (j >= h.length) break; if (j + 1 < h.length && h[j + 1][0] < h[j][0]) j++; if (h[j][0] >= h[i][0]) break; [h[i], h[j]] = [h[j], h[i]]; i = j; }
      }
      if (c > custo[u]) continue;
      for (const k of this.adj[u]) {
        const e = this.a[k], v = e.u === u ? e.v : e.u, t = c + e.m * (fz && (fz[u] || fz[v]) ? 6 : 1);
        if (t < custo[v]) {
          custo[v] = t; d[v] = d[u] + e.m; via[v] = k; let i = h.length; h.push([t, v]);
          while (i) { const j = (i - 1) >> 1; if (h[j][0] <= h[i][0]) break; [h[i], h[j]] = [h[j], h[i]]; i = j; }
        }
      }
    }
    const r = { d, via }; if (this.cache.size > 12) this.cache.clear(); this.cache.set(no, r); return r;
  }
  // Distancias entre lojas ja feitas ao montar o site: nos e tabela em metros (-1: sem caminho). Valem enquanto nao houver zona
  prontas(nos, tab) { this.base = nos.map((n, i) => [n, new Map(nos.map((o, j) => [o, tab[i][j] < 0 ? Infinity : tab[i][j]]))]); if (!this.poli) this.dist = new Map(this.base); }
  // Distancias de um no as lojas. Guardadas a parte, porque ocupam pouco e poupam quase todas as contas seguintes
  ate(no, alvos) {
    if (!this.dist.has(no)) { const d = this.de(no).d; this.dist.set(no, new Map(alvos.map(x => [x, d[x]]))); }
    return this.dist.get(no);
  }
  caminho(a, b) {
    const { d, via } = this.de(a); if (!isFinite(d[b])) return null;
    const partes = []; let v = b;
    while (v !== a) { const e = this.a[via[v]]; partes.push(e.v === v ? e.g : [...e.g].reverse()); v = e.v === v ? e.u : e.v; }
    return partes.reverse().flat();
  }
}

// Estado de uma loja a chegada: aberta, espera (min), fechada ou desconhecido
function estado(loja, dia, min) {
  if (!loja.h) return { s: min >= 600 && min <= 1110 ? 'desconhecido' : 'fechada', espera: 0 };
  for (const [a, b] of loja.h[dia] || []) {
    if (min >= a * 60 && min <= b * 60 - 15) return { s: 'aberta', espera: 0, fim: b * 60 };
    if (min < a * 60 && a * 60 - min <= 30) return { s: 'aberta', espera: a * 60 - min, fim: b * 60 };
  }
  const depois = loja.h[dia]?.find(x => x[0] * 60 > min);
  return depois ? { s: 'cedo', espera: 0, abre: depois[0] } : { s: 'fechada', espera: 0 };
}

// pedido: {quer:[tags], orcamento, inicio:[lng,lat], dia, hora(min), max, km, fora:Set, dentro:Set, zona:[[lng,lat]]|null, livres:[tags fora do orcamento], so: usar apenas as lojas de dentro}
function planear(rede, lojas, pd) {
  for (const l of lojas) if (l.no === undefined) { rede.dist.clear(); rede.base = []; const r = rede.liga([l.x, l.y]); l.no = r.m < 300 ? r.no : -1; } // -1: fora das ruas que temos
  const s0 = rede.liga(pd.inicio), limite = pd.km * 1000, livres = pd.livres || [], porPeca = pd.orcamento / Math.max(1, pd.quer.filter(t => !livres.includes(t)).length);
  if (s0.m > 300) return { paragens: [], linha: [], metros: 0, fim: pd.hora, falta: [], semPreco: [], custo: 0, longe: [], semRuas: true };
  const alvos = lojas.filter(l => l.no >= 0).map(l => l.no), dist0 = Object.fromEntries(rede.ate(s0.no, alvos));
  const q = (l, t) => (l.t.includes(t) ? (l.sug ? .8 : 1) : l.e.includes(t) ? .55 : 0);
  // Sem preco conhecido, conta-se com um preco provavel (alto nas marcas de luxo) e a loja vale sempre menos do que uma que se sabe que cabe
  const folga = r => r <= 1.1 ? 1 : r <= 1.6 ? .55 : r <= 2.5 ? .15 : 0;
  const cabe = (l, t) => livres.includes(t) ? 1 : l.p ? folga(PRECO[l.p] / porPeca) : .8 * Math.max(.2, folga(PRECO[t === 'marcas' ? 4 : 2] / porPeca));
  const cand = lojas.filter(l => {
    if (pd.fora.has(l.id) || pd.so && !pd.dentro.has(l.id)) return false;
    if (pd.dentro.has(l.id)) return isFinite(dist0[l.no]);
    if (pd.zona && !dentroDe([l.x, l.y], pd.zona)) return false;
    return dist0[l.no] <= limite && pd.quer.some(t => q(l, t) * cabe(l, t) > 0) && !(l.h && !l.h[pd.dia]);
  }).sort((a, b) => dist0[a.no] - dist0[b.no]);
  const D = (a, b) => rede.ate(a, alvos).get(b);
  const simula = r => {
    let t = pd.hora, no = s0.no, km = 0; const paragens = [];
    for (const l of r) {
      const m = D(no, l.no); km += m; t += m / PASSO;
      const e = estado(l, pd.dia, t); t += e.espera;
      paragens.push({ l, m, chega: t, estado: e.s, abre: e.abre }); t += VISITA; no = l.no;
    }
    return { paragens, metros: km, fim: t };
  };
  const nota = r => {
    if (!r.length) return 0;
    const c = simula(r); let v = 0;
    for (const t of pd.quer) r.map(l => q(l, t) * cabe(l, t)).sort((a, b) => b - a).forEach((x, i) => v += x * (i ? 5 / i : 11));
    v -= c.metros / 1000 * 2.4 + Math.max(0, c.metros - limite) * .05;
    for (const p of c.paragens) v -= p.estado === 'fechada' ? 40 : p.estado === 'cedo' ? 40 : p.estado === 'desconhecido' ? 1.5 : 0;
    for (const l of r) if (pd.dentro.has(l.id)) v += 1000;
    v -= 5 * (r.length - new Set(r.map(l => l.n.slice(0, 6))).size); // lojas da mesma cadeia: melhor variar
    return v;
  };
  const max = Math.max(pd.max, pd.dentro.size);
  // Melhora passo a passo a partir de uma lista de lojas
  const sobe = r => {
    let v = nota(r);
    for (let volta = 0; volta < 40; volta++) {
      let m = null, mv = v + 1e-6;
      const tenta = x => { const y = nota(x); if (y > mv) { mv = y; m = x; } };
      const usados = new Set(r);
      for (const l of cand) if (!usados.has(l)) {
        if (r.length < max) for (let i = 0; i <= r.length; i++) tenta([...r.slice(0, i), l, ...r.slice(i)]);
        for (let i = 0; i < r.length; i++) tenta([...r.slice(0, i), l, ...r.slice(i + 1)]);
      }
      for (let i = 0; i < r.length; i++) {
        const sem = r.filter((_, j) => j !== i); tenta(sem);
        for (let j = 0; j < r.length; j++) tenta([...sem.slice(0, j), r[i], ...sem.slice(j)]);
      }
      if (!m) break; r = m; v = mv;
    }
    return { r, v };
  };
  // Lojas escolhidas uma a uma (guardadas ou de uma ligacao) comecam pela ordem em que vieram
  const dadas = pd.so ? [...pd.dentro].map(i => cand.find(l => l.id === i)).filter(Boolean) : [];
  // Varios comecos (vazio e as lojas mais proximas), porque um so pode ficar preso num trajeto pior
  const { r } = [dadas, ...cand.slice(0, 10).map(l => [l])].map(sobe).reduce((a, b) => b.v > a.v + 1e-6 ? b : a);
  const c = simula(r); let no = s0.no; c.linha = [];
  for (const p of c.paragens) { const g = rede.caminho(no, p.l.no); if (g) c.linha.push(...g); no = p.l.no; }
  // Lojas sem preco conhecido (p null) entram no trajeto, mas nao na conta
  const custos = pd.quer.map(t => { const s = r.filter(l => q(l, t)), x = s.filter(l => l.p && !livres.includes(t)).map(l => PRECO[l.p]); return { t, ha: s.length, v: x.length ? Math.min(...x) : null }; });
  c.falta = custos.filter(x => !x.ha).map(x => x.t); c.semPreco = custos.filter(x => x.ha && x.v == null && !livres.includes(x.t)).map(x => x.t);
  c.custo = custos.reduce((a, x) => a + (x.v || 0), 0);
  c.longe = lojas.filter(l => pd.dentro.has(l.id) && !r.includes(l));
  return c;
}
if (typeof module !== 'undefined') module.exports = { Rede, planear, estado, metros, descodifica, dentroDe };
