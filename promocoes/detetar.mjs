// Le um anuncio e diz que promocao e: que desconto e em que dias. Nao guarda o texto original.
export const plano = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\u00a0/g, ' ').replace(/(\d)\s*(?:por cento|percent)(?![a-z])/g, '$1%');

const MESES = [['janeiro', 'jan', 'january'], ['fevereiro', 'fev', 'february', 'feb'], ['marco', 'mar', 'march'], ['abril', 'abr', 'april', 'apr'], ['maio', 'mai', 'may'], ['junho', 'jun', 'june'], ['julho', 'jul', 'july'], ['agosto', 'ago', 'august', 'aug'], ['setembro', 'set', 'september', 'sep', 'sept'], ['outubro', 'out', 'october', 'oct'], ['novembro', 'nov', 'november'], ['dezembro', 'dez', 'december', 'dec']];
const mesDe = Object.fromEntries(MESES.flatMap((v, i) => v.map(n => [n, i])));
const M = '(' + Object.keys(mesDe).sort((a, b) => b.length - a.length).join('|') + ')(?![a-z])';
const SEMANA = [['domingo', 'sunday'], ['segunda', 'monday'], ['terca', 'tuesday'], ['quarta', 'wednesday'], ['quinta', 'thursday'], ['sexta', 'friday'], ['sabado', 'saturday']];
const diaSemana = Object.fromEntries(SEMANA.flatMap((v, i) => v.map(n => [n, i])));
const DS = '(' + Object.keys(diaSemana).join('|') + ')(?![a-z])';

const DIA = 864e5;
export const iso = d => d.toISOString().slice(0, 10);
export const soma = (s, n) => iso(new Date(Date.parse(s + 'T00:00:00Z') + n * DIA));
// O dia em Lisboa, porque e la que as lojas abrem e fecham
export const diaLisboa = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(d));

// Sem ano escrito, escolhe o que deixa a data mais perto do dia do anuncio
function data(dia, mes, ref, ano) {
  if (dia < 1 || dia > 31 || mes < 0 || mes > 11) return null;
  const faz = a => { const d = new Date(Date.UTC(a, mes, dia)); return d.getUTCDate() === dia ? iso(d) : null; };
  if (ano) return faz(ano < 100 ? 2000 + ano : ano);
  const a = +ref.slice(0, 4), t = Date.parse(ref);
  return [a - 1, a, a + 1].map(faz).filter(Boolean).sort((x, y) => Math.abs(Date.parse(x) - t) - Math.abs(Date.parse(y) - t))[0] || null;
}

// Devolve { inicio, fim }: null quando o anuncio nao diz
export function datas(texto, ref) {
  let s = plano(texto).replace(/(\d)(\.?[ºª]|st|nd|rd|th)(?![a-z])/g, '$1');
  const pontos = []; let ate = null, desde = null;
  const tira = (re, f) => { s = s.replace(re, (...m) => { const r = f(...m); return r === false ? m[0] : ' ; '; }); };
  const Y = '(?:\\s*(?:de|,)?\\s*(20\\d\\d))?';
  const par = (a, b) => { if (!a || !b) return false; if (a > b) a = soma(a, -365); pontos.push(a, b); };
  // "de 21 de novembro a 12 de dezembro"
  tira(new RegExp(`(\\d{1,2})\\s*(?:de\\s*)?${M}${Y}\\s*(?:a|ate|e|-|–|to|until)\\s*(?:ao?\\s*)?(?:dia\\s*)?(\\d{1,2})\\s*(?:de\\s*)?${M}${Y}`, 'g'), (_, d1, m1, y1, d2, m2, y2) => par(data(+d1, mesDe[m1], ref, +y1 || +y2 || 0), data(+d2, mesDe[m2], ref, +y2 || 0)));
  // "21 a 23 de novembro", "27 e 28 de dezembro"
  tira(new RegExp(`(\\d{1,2})\\s*(?:a|ate|e|-|–|to|and|&)\\s*(?:ao?\\s*)?(?:dia\\s*)?(\\d{1,2})\\s*(?:de\\s*)?${M}${Y}`, 'g'), (_, d1, d2, m, y) => { const b = data(+d2, mesDe[m], ref, +y || 0); if (!b || +d1 >= +d2) return false; return par(data(+d1, mesDe[m], b, +b.slice(0, 4)), b); });
  // "27/12 a 31/12"
  tira(/(\d{1,2})[/](\d{1,2})(?:[/](\d{2,4}))?\s*(?:a|ate|e|-|–|to)\s*(?:ao?\s*)?(\d{1,2})[/](\d{1,2})(?:[/](\d{2,4}))?/g, (_, d1, m1, y1, d2, m2, y2) => par(data(+d1, m1 - 1, ref, +y1 || 0), data(+d2, m2 - 1, ref, +y2 || 0)));
  // "December 27-31"
  tira(new RegExp(`(?<![a-z])${M}\\s*(\\d{1,2})\\s*(?:-|–|to|and|&)\\s*(\\d{1,2})(?!\\d|\\s*[€%])`, 'g'), (_, m, d1, d2) => par(data(+d1, mesDe[m], ref), data(+d2, mesDe[m], ref)));
  const um = (pre, d) => { if (!d) return false; if (/ate|until|till|through/.test(pre || '')) ate = d; else if (/partir|from|desde|since/.test(pre || '')) desde = d; else pontos.push(d); };
  const PRE = '((?:ate|until|till|through|a\\s*partir|from|desde|since)\\s*(?:de\\s*|do\\s*|ao?\\s*)?(?:dia\\s*)?)?';
  tira(new RegExp(`${PRE}(?<!\\d)(\\d{1,2})\\s*(?:de\\s*)?${M}${Y}`, 'g'), (_, p, d, m, y) => um(p, data(+d, mesDe[m], ref, +y || 0)));
  tira(new RegExp(`${PRE}(?<![a-z])${M}\\s*(\\d{1,2})(?!\\d|\\s*[€%])`, 'g'), (_, p, m, d) => um(p, data(+d, mesDe[m], ref)));
  tira(new RegExp(`${PRE}(?<![\\d/])(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?(?![\\d/])`, 'g'), (_, p, d, m, y) => um(p, data(+d, m - 1, ref, +y || 0)));
  // "ate dia 5": o proximo dia 5
  tira(/(?:ate|until)\s*(?:ao\s*)?dia\s*(\d{1,2})(?!\s*[€%\d])/g, (_, d) => { const [a, m] = ref.split('-').map(Number); let r = data(+d, m - 1, ref, a); if (!r || r < ref) r = m === 12 ? data(+d, 0, ref, a + 1) : data(+d, m, ref, a); if (!r) return false; ate = r; });
  if (!pontos.length && !ate && !desde) {
    const w = new Date(ref + 'T00:00:00Z').getUTCDay(), prox = d => soma(ref, (diaSemana[d] - w + 7) % 7);
    const a = s.match(new RegExp(`(?:ate|until|till)\\s*(?:ao\\s*|a\\s*|este\\s*|proximo\\s*|this\\s*|next\\s*)*${DS}`));
    const e = s.match(new RegExp(`(?<![a-z])(?:este|esta|neste|nesta|this|proximo|proxima)\\s*${DS}`));
    if (a) ate = prox(a[1]);
    else if (e) pontos.push(prox(e[1]));
    else if (/(este|neste|this)\s*(fim[ -]de[ -]semana|weekend)/.test(s)) { const sab = w === 0 ? soma(ref, -1) : prox('sabado'); pontos.push(sab, soma(sab, 1)); }
    else if (/(so|apenas|only|e)\s+(hoje|today)(?![a-z])/.test(s)) pontos.push(ref);
    else if (/(?<![a-z])(amanha|tomorrow)(?![a-z])/.test(s)) pontos.push(soma(ref, 1));
  }
  pontos.sort();
  let inicio = desde || pontos[0] || null, fim = ate || (pontos.length ? pontos.at(-1) : null);
  // Uma campanha de roupa nao dura mais de quatro meses: datas dessas sao de outro assunto
  if (inicio && fim && (inicio > fim || Date.parse(fim) - Date.parse(inicio) > 120 * DIA)) return { inicio: null, fim: null };
  return { inicio, fim };
}

const FALSOS = /(?:sem|nao ha|nao temos|no)\s+(?:mais\s+)?(?:saldos|promoco|desconto|sale)|(?:promoc|saldos|campanha|sale)[a-z]*\s+(?:ja\s+)?(?:terminou|terminaram|acabou|acabaram|ended|is over)/;
const CONDICAO = /newsletter|subscri|subscrev|sign up|e-?mail|cupao|cupom|codigo|primeira (?:compra|encomenda)|first order/;
const PALAVRAS = /(?<![a-z])(saldos|promocao|promocoes|black friday|liquidacao(?: total)?|descontos|(?:winter|summer|mid-season|flash|big|stock) sale|on sale|sale (?:starts|now|today|ends)|rebajas|soldes)(?![a-z])/;

// Todos os descontos escritos no texto, sem repetidos
export function ofertas(texto) {
  const s = plano(texto), r = [];
  const junta = (tipo, valor) => { if (!r.some(o => o.tipo === tipo && o.valor === valor)) r.push(valor === undefined ? { tipo } : { tipo, valor }); };
  const pct = (n, x, i) => { n = +n; if (n >= 5 && n <= 90 && !/algodao|cotton|la |wool|poliester|linho|seda/.test(s.slice(i, i + x.length + 14))) junta('pct', n); };
  for (const m of s.matchAll(/(\d{1,2})\s?%\s*(?:de\s*)?(?:desconto|desc\b|off\b|discount|reducao|mais barat)/g)) pct(m[1], m[0], m.index);
  for (const m of s.matchAll(/(?:descontos?|promocao|saldos|menos|reducao|sale|off)\s*(?:de\s*|(?:sobe|passa|aumenta)\s*para\s*(?:os\s*)?|ate\s*(?:aos?\s*)?|up to\s*|:\s*)*-?(\d{1,2})\s?%/g)) pct(m[1], m[0], m.index);
  for (const m of s.matchAll(/(?<![\d\p{L}])[-–](\d{1,2})\s?%/gu)) pct(m[1], m[0], m.index);
  for (const m of s.matchAll(/(?<![a-z])(?:tudo|toda a (?:loja|roupa)|todas as (?:pecas|roupas)|todos os (?:artigos|produtos)|cada peca|qualquer peca|pecas(?: de roupa)?|roupa|everything|all items)(?![a-z])[^.!?\n;€\d]{0,45}?(?<![a-z])(?:a|por|custam?|custa(?:r|rao)?|for|at)\s*(?:apenas\s*|so\s*|only\s*)?(?:€\s?(\d{1,3}(?:[.,]\d{1,2})?)|(\d{1,3}(?:[.,]\d{1,2})?|um|dois|tres)\s?(?:€|euros?\b))/g)) {
    // "pecas a partir de 13 EUR" e "entre 5 e 20" nao sao promocao
    if (/partir|desde|entre|from/.test(m[0])) continue;
    const v = { um: 1, dois: 2, tres: 3 }[m[2]] || +(m[1] || m[2]).replace(',', '.'); if (v > 0 && v <= 100) junta('preco', v);
  }
  for (const m of s.matchAll(/leve\s*(\d)\s*(?:e\s*)?pague\s*(\d)|(?<!\d)([234])\s?x\s?([123])(?![\d\w])|buy\s*(\d)\s*get\s*(\d)\s*free/g)) {
    const [a, b] = m[5] ? [+m[5] + +m[6], +m[5]] : [+(m[1] || m[3]), +(m[2] || m[4])]; if (a > b && b > 0) junta('leve', a + 'x' + b);
  }
  return r;
}

// Um anuncio de uma loja (Instagram, site) ou uma noticia
export function deteta(texto, ref, { titulo = '', noticia = false } = {}) {
  const s = plano(titulo + '\n' + texto);
  if (FALSOS.test(s)) return null;
  // Numa noticia, o titulo tem de falar da promocao: o corpo cita muitos precos
  if (noticia && !ofertas(titulo).length && !PALAVRAS.test(plano(titulo))) return null;
  let o = ofertas(titulo + '\n' + texto);
  if (!o.length) { if (!PALAVRAS.test(s)) return null; o = [{ tipo: 'geral' }]; }
  return { ofertas: o, ...datas(titulo + '\n' + texto, ref), ...(!noticia && CONDICAO.test(s) ? { condicao: true } : {}) };
}
