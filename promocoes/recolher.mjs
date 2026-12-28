// Recolhe as promocoes das lojas e escreve promocoes.json. Sem dependencias: Node 20 ou mais recente.
//   node recolher.mjs [lojas.json] [promocoes.json]
// O Instagram so e lido com INSTAGRAM_TOKEN e INSTAGRAM_ID (ver README.md); o resto funciona sem chaves.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { deteta, plano, soma, diaLisboa } from './detetar.mjs';

const AGENTE = 'RackhopBot/1.0';
const SEM_FIM = 7;      // dias que fica visivel um anuncio que nao diz quando acaba
const VELHO = 45;       // nao le anuncios mais antigos do que isto
const GUARDA = 30;      // dias que uma promocao terminada fica no ficheiro

const id = (...x) => createHash('sha1').update(x.join('|')).digest('hex').slice(0, 12);
const expande = (padroes, lojas) => [...new Set(padroes.flatMap(p => p.endsWith('*') ? lojas.filter(l => l.startsWith(p.slice(0, -1))) : lojas.filter(l => l === p)))];

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€', ndash: '–', mdash: '–', hellip: '…', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', atilde: 'ã', otilde: 'õ', ccedil: 'ç', agrave: 'à', acirc: 'â', ecirc: 'ê', ocirc: 'ô', Aacute: 'Á', Eacute: 'É', Ccedil: 'Ç', ordm: 'º', ordf: 'ª' };
export const semHtml = h => h.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<\/?(p|div|li|ul|ol|h\d|br|section|article|tr|td|a|button|span|header|footer|option)\b[^>]*>/gi, m => /^<\/?(a|span)\b/i.test(m) ? ' ' : '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Math.min(parseInt(n, 16), 0x10ffff))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(+n, 0x10ffff))).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();

export function lerFeed(xml) {
  const c = (b, t) => { const m = b.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`, 'i')); return m ? m[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1').trim() : ''; };
  if (!/<(rss|rdf|channel)\b/i.test(xml)) throw Error('nao e um feed RSS');
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(([, b]) => ({ titulo: semHtml(c(b, 'title')), link: semHtml(c(b, 'link')), data: new Date(c(b, 'pubDate')), texto: semHtml(c(b, 'content:encoded') || c(b, 'description')) }))
    .filter(i => i.titulo && !isNaN(i.data) && /^https:\/\//.test(i.link));
}

// Respeita o robots.txt de cada site
export function permitido(robots, caminho) {
  let vale = false, novo = true; const regras = [];
  for (const l of robots.split(/\r?\n/)) {
    const m = l.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/); if (!m) continue;
    const k = m[1].toLowerCase();
    if (k === 'user-agent') { if (novo) vale = false; novo = false; if (m[2] === '*' || /^rackhopbot/i.test(m[2])) vale = true; }
    else { novo = true; if (vale && (k === 'allow' || k === 'disallow') && m[2]) regras.push([k === 'allow', m[2]]); }
  }
  const bate = r => new RegExp('^' + r.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$')).test(caminho);
  const r = regras.filter(([, p]) => bate(p)).sort((a, b) => b[1].length - a[1].length || b[0] - a[0])[0];
  return r ? r[0] : true;
}

async function pede(url, buscar) {
  const r = await buscar(url, { headers: { 'user-agent': AGENTE, 'accept-language': 'pt-PT,pt;q=0.9' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) { const e = Error('HTTP ' + r.status); e.estado = r.status; throw e; }
  return r.text();
}

export async function recolhe({ fontes, lojas, anterior = { promocoes: [] }, agora = new Date(), buscar = fetch, token = '', ig = '' }) {
  const hoje = diaLisboa(agora), vistas = [], avisos = [], sitesLidos = new Set(); let boas = 0;
  const junta = (base, d) => vistas.push({ ...base, ...d, visto: hoje });

  if (token && ig) for (const f of fontes.instagram) {
    const ls = expande(f.lojas, lojas); if (!ls.length) continue;
    try {
      const u = new URL(`https://graph.facebook.com/v27.0/${encodeURIComponent(ig)}`);
      u.searchParams.set('fields', `business_discovery.username(${f.conta}){media.limit(12){caption,permalink,timestamp}}`);
      u.searchParams.set('access_token', token);
      const r = await buscar(u, { signal: AbortSignal.timeout(20000) }), j = await r.json();
      if (j.error) { const e = Error(j.error.message); e.codigo = j.error.code; throw e; }
      boas++;
      for (const m of j.business_discovery?.media?.data || []) {
        const ref = m.timestamp && diaLisboa(m.timestamp); if (!m.caption || !ref || ref < soma(hoje, -VELHO)) continue;
        const d = deteta(m.caption, ref);
        if (d && /^https:\/\/www\.instagram\.com\//.test(m.permalink)) junta({ id: id('ig', m.permalink), lojas: ls, anunciado: ref, onde: 'instagram', nome: 'Instagram', link: m.permalink }, d);
      }
    } catch (e) {
      // Nunca escrever o pedido no registo: leva a chave
      avisos.push(`Instagram ${f.conta}: ${String(e.message).split(token).join('***')}`);
      if (e.codigo === 190) { avisos.push('A chave do Instagram expirou ou foi recusada: e preciso criar outra.'); break; }
      if (e.codigo === 4 || e.codigo === 17 || e.codigo === 32) { avisos.push('Limite de pedidos do Instagram atingido: continua na proxima vez.'); break; }
    }
  } else avisos.push('Instagram desligado: faltam INSTAGRAM_TOKEN e INSTAGRAM_ID.');

  for (const f of fontes.feeds) try {
    const itens = lerFeed(await pede(f.url, buscar)); boas++;
    for (const i of itens) {
      const ref = diaLisboa(i.data); if (ref < soma(hoje, -VELHO)) continue;
      const nomes = fontes.nomes.filter(n => new RegExp(`(?<![\\p{L}\\d])${plano(n.nome).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'u').test(plano(i.titulo)));
      const ls = expande(f.lojas || nomes.flatMap(n => n.lojas), lojas); if (!ls.length) continue;
      const d = deteta(i.texto, ref, { titulo: i.titulo, noticia: true });
      if (d) junta({ id: id('feed', i.link), lojas: ls, anunciado: ref, onde: 'noticia', nome: f.nome, link: i.link }, d);
    }
  } catch (e) { avisos.push(`${f.url}: ${e.message}`); }

  for (const f of fontes.sites) try {
    const ls = expande(f.lojas, lojas); if (!ls.length) continue;
    const u = new URL(f.url);
    // Sem robots.txt pode ler-se; se o site falhar ao da-lo, fica para a proxima
    const robots = await pede(u.origin + '/robots.txt', buscar).catch(e => { if (e.estado >= 400 && e.estado < 500) return ''; throw e; });
    if (!permitido(robots, u.pathname)) { avisos.push(`${f.url}: o site pede para nao ser lido`); sitesLidos.add(f.url); continue; }
    const linhas = semHtml(await pede(f.url, buscar)).split('\n'); boas++; sitesLidos.add(f.url);
    // Cada aviso do site e lido com as duas linhas a volta, onde costumam estar as datas e as condicoes
    for (let i = 0; i < linhas.length; i++) {
      const so = deteta(linhas[i], hoje); if (!so) continue;
      const d = deteta(linhas.slice(Math.max(0, i - 2), i + 3).join('\n'), hoje) || so;
      // Um site tem sempre a palavra "promocoes" no menu: so conta com um desconto escrito
      if (so.ofertas[0].tipo === 'geral' || (d.fim && d.fim < hoje)) continue;
      const chave = id('site', f.url, JSON.stringify(so.ofertas));
      const antes = anterior.promocoes.find(p => p.id === chave);
      junta({ id: chave, lojas: ls, anunciado: antes?.anunciado || hoje, onde: 'site', nome: u.hostname.replace(/^www\./, ''), link: f.url }, { ...d, ofertas: so.ofertas });
      break;
    }
  } catch (e) { avisos.push(`${f.url}: ${e.message}`); }

  // Guarda as anteriores; o que foi visto agora ganha
  const todas = new Map(anterior.promocoes.map(p => [p.id, p])); for (const p of vistas) todas.set(p.id, p);
  const res = [];
  for (const p of todas.values()) {
    if (!p.lojas.some(l => lojas.includes(l))) continue;
    const q = { ...p };
    if (p.onde === 'site') {
      // Enquanto o aviso estiver no site, vale; quando sai, acaba. Se o site falhar, da-lhe tres dias
      const saiu = sitesLidos.has(p.link) && !vistas.some(v => v.id === p.id);
      q.ate = saiu ? [p.ate, soma(hoje, -1)].sort()[0] : p.fim || soma(p.visto, 3);
    } else q.ate = p.fim || soma([p.inicio, p.anunciado].filter(Boolean).sort().at(-1), SEM_FIM);
    if (q.ate >= soma(hoje, -GUARDA)) res.push(q);
  }
  // A mesma promocao anunciada em dois sitios aparece uma vez, com os dois links
  const peso = { instagram: 0, site: 1, noticia: 2 };
  res.sort((a, b) => peso[a.onde] - peso[b.onde] || b.anunciado.localeCompare(a.anunciado) || a.id.localeCompare(b.id));
  const juntas = [];
  for (const p of res) {
    const comum = o => p.ofertas.some(x => o.ofertas.some(y => x.tipo === y.tipo && x.valor === y.valor));
    const igual = juntas.find(o => o.onde !== p.onde && o.lojas.some(l => p.lojas.includes(l)) && comum(o) && Math.abs(Date.parse(o.anunciado) - Date.parse(p.anunciado)) <= 10 * 864e5);
    if (igual) { (igual.tambem ||= []).push({ nome: p.nome, link: p.link }); if (!igual.fim && p.fim) { igual.mostraInicio = p.inicio; igual.mostraFim = p.fim; igual.ate = p.ate; } }
    else juntas.push(p);
  }
  // As copias juntas voltam a ser guardadas inteiras, para a proxima recolha as poder comparar outra vez
  const guardadas = res.map(({ tambem, mostraInicio, mostraFim, ...p }) => p);
  const publica = juntas.map(({ visto, mostraInicio, mostraFim, ...p }) => ({ ...p, inicio: mostraInicio || p.inicio, fim: mostraFim || p.fim })).sort((a, b) => a.ate.localeCompare(b.ate));
  return { boas, avisos, publico: { atualizado: agora.toISOString(), promocoes: publica }, estado: { promocoes: guardadas } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [entrada = 'lojas.json', saida = 'promocoes.json'] = process.argv.slice(2), memoria = saida.replace(/\.json$/, '') + '-estado.json';
  const le = async f => JSON.parse(await readFile(f, 'utf8'));
  const fontes = await le(new URL('./fontes.json', import.meta.url)), lojas = (await le(entrada)).map(l => l.id);
  const anterior = await le(memoria).catch(e => { if (e.code === 'ENOENT') return undefined; throw e; });
  const r = await recolhe({ fontes, lojas, anterior, token: process.env.INSTAGRAM_TOKEN || '', ig: process.env.INSTAGRAM_ID || '' });
  for (const a of r.avisos) console.warn('aviso:', a);
  if (!r.boas) { console.error('Nenhuma fonte respondeu. Fica o ficheiro anterior.'); process.exit(1); }
  for (const [f, d] of [[saida, r.publico], [memoria, r.estado]]) { await writeFile(f + '.novo', JSON.stringify(d, null, 1) + '\n'); await rename(f + '.novo', f); }
  console.log(`${r.publico.promocoes.length} promocoes guardadas, ${r.boas} fontes lidas.`);
}
