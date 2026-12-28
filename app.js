{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const bola = k => `<i class="c" style="--c:${CORES[k]}">${desenho(k)}</i>`;
// A cor de uma loja e a do primeiro tipo pedido que ela tem; sem pedido, a do seu tipo principal
const tipoLoja = l => { const q = S.vista === 'lojas' ? S.ft : S.vista === 'trajeto' ? S.quer : []; return q.find(k => l.t.includes(k)) || q.find(k => l.e.includes(k)) || l.t[0] || l.e[0]; };
const corLoja = l => CORES[tipoLoja(l)];
const chip = (k, n, on) => `<button type="button" data-k="${k}" aria-pressed="${on}"${CORES[k] ? ` style="--c:${CORES[k]}">${desenho(k)}` : '>'}${n}</button>`;
// Tipos de uma categoria de cada vez, com um separador por categoria. Fora do formulario, so os que alguma loja tem
const usados = (a, todos) => CATEGORIAS.map(c => [c.nome, Object.keys(c.tipos).filter(k => todos || a.includes(k) || lojas.some(l => l.t.includes(k) || l.e.includes(k)))]).filter(g => g[1].length);
const chips = (ks, a) => `<div class="chips">${ks.map(k => chip(k, tag(k), a.includes(k))).join('')}</div>`;
const grupos = (a, todos) => usados(a, todos).map(([n, ks]) => `<div class="gr" role="group" aria-label="${t(n)}"><b>${t(n)}</b>${chips(ks, a)}</div>`).join('');
function separadores(el, a, qual) {
  const pendura = (ks, a) => `<div class="chips varao">${ks.map(k => `<button type="button" data-k="${k}" aria-pressed="${a.includes(k)}" style="--c:${CORES[k]}">${peca(k)}<span>${tag(k)}</span></button>`).join('')}</div>`, g = usados(a), i = Math.min(S[qual], g.length - 1);
  el.innerHTML = g.length < 2 ? g.map(x => pendura(x[1], a)).join('') : `<div class="seps">${g.map(([n, ks], j) => { const q = ks.filter(k => a.includes(k)).length; return `<button type="button" data-cat="${j}" aria-pressed="${i === j}">${t(n)}${q ? ` <b>${q}</b>` : ''}</button>`; }).join('')}</div>` + pendura(g[i][1], a);
}
const soLivres = a => a.length > 0 && a.every(k => LIVRES.includes(k));
// Criterios das avaliacoes da casa. Ainda nao ha onde as guardar, por isso a ficha mostra-os vazios
const CRITERIOS = ['Geral', 'Preço', 'Disponibilidade', 'Atendimento', 'Qualidade'];
const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const INI = { baixa: ['Baixa-Chiado', -9.1395, 38.7107], sodre: ['Cais do Sodré', -9.1443, 38.7061], rato: ['Rato', -9.1545, 38.7202], intendente: ['Intendente', -9.1351, 38.7223], saldanha: ['Saldanha', -9.1452, 38.7347], alameda: ['Alameda', -9.1337, 38.7371], alcantara: ['Alcântara', -9.1757, 38.7045], benfica: ['Benfica', -9.2025, 38.7500], oriente: ['Oriente', -9.0990, 38.7678], cacilhas: ['Cacilhas (Almada)', -9.1486, 38.6875], almada: ['Almada', -9.1562, 38.6815], laranjeiro: ['Laranjeiro (Almada)', -9.1500, 38.6530], caparica: ['Costa da Caparica', -9.2356, 38.6440], alges: ['Algés', -9.2298, 38.7017], oeiras: ['Oeiras', -9.3140, 38.6880], carcavelos: ['Carcavelos', -9.3360, 38.6880], cascais: ['Cascais', -9.4183, 38.7005], odivelas: ['Odivelas', -9.1733, 38.7932], setubal: ['Setúbal', -8.8850, 38.5310] };
const LUGARES = [['Lisboa', -9.146, 38.722, 0], ['Almada', -9.158, 38.676, 1], ['Cascais', -9.421, 38.70, 1], ['Oeiras', -9.314, 38.697, 1], ['Sintra', -9.384, 38.799, 1], ['Amadora', -9.231, 38.757, 1], ['Odivelas', -9.183, 38.793, 1], ['Loures', -9.168, 38.831, 1], ['Seixal', -9.103, 38.63, 1], ['Barreiro', -9.072, 38.655, 1], ['Montijo', -8.974, 38.706, 1], ['Setúbal', -8.89, 38.526, 1], ['Mafra', -9.327, 38.938, 1], ['Vila Franca de Xira', -8.99, 38.955, 1], ['Sesimbra', -9.101, 38.445, 1], ['Palmela', -8.901, 38.569, 1], ['Alcochete', -8.961, 38.753, 1]];
const dentroZona = l => !S.zona || dentroDe([l.x, l.y], S.zona);
const tag = k => t(TAGS[k]);
const S = { zona: null, vista: 'trajeto', quer: ['vintage', 'calcas'], orc: 60, ini: 'baixa', pt: null, max: 4, dia: 5, hora: '11:00', km: 5, fora: [], dentro: [], so: false, q: '', ft: [], fp: [], fx: [], ordem: 'nome', cat: 0, fcat: 0, sel: null, pag: null, mais: false, nova: null, guardadas: [] };
// Dia e hora em Lisboa, esteja quem ve onde estiver
const agora = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); return { dia: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), min: +p.hour * 60 + +p.minute, data: `${p.year}-${p.month}-${p.day}` }; };
// Saida proposta: agora, se ainda houver tarde pela frente; senao, as 11h de hoje ou de amanha
function saida() { const a = agora(), ja = a.min >= 570 && a.min <= 1020; S.dia = a.min > 1020 ? (a.dia + 1) % 7 : a.dia; S.hora = ja ? hhmm(a.min + 5) : '11:00'; }
// Feriados nacionais e o de Lisboa. A Pascoa muda todos os anos, e com ela a Sexta-feira Santa e o Corpo de Deus
const dataDe = d => { const a = agora(), x = new Date(a.data + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + (d - a.dia + 7) % 7); return x; };
function feriado(x) {
  const a = x.getUTCFullYear(), g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
  const l = i - (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, m = 3 + Math.floor((l + 40) / 44), p = Date.UTC(a, m - 1, l + 28 - 31 * Math.floor(m / 4), 12), dias = Math.round((x - p) / 864e5);
  return [-2, 0, 60].includes(dias) || ['01-01', '04-25', '05-01', '06-10', '06-13', '08-15', '10-05', '11-01', '12-01', '12-08', '12-25'].includes(x.toISOString().slice(5, 10));
}
// Aberta ou fechada neste momento, e ate quando
function situacao(l) {
  if (!l.h) return null; const { dia, min } = agora(), fer = feriado(dataDe(dia)) ? '. ' + t('Hoje é feriado, confirma.') : '';
  for (const [a, b] of l.h[dia] || []) if (min >= a * 60 && min < b * 60) return { ab: true, txt: t('Aberta agora, fecha às {h}', { h: hr(b) }) + fer };
  for (let i = 0; i < 8; i++) { const d = (dia + i) % 7, x = (l.h[d] || []).find(x => i || x[0] * 60 > min); if (x) return { ab: false, txt: i === 0 ? t('Fechada agora, abre às {h}', { h: hr(x[0]) }) : i === 1 ? t('Fechada agora, abre amanhã às {h}', { h: hr(x[0]) }) : t('Fechada agora, abre {d} às {h}', { d: ['en', 'de'].includes(lingua) ? t(DIAS[d]) : t(DIAS[d]).toLowerCase(), h: hr(x[0]) }) }; }
  return { ab: false, txt: t('Fechada agora') };
}
const NIVEL = { 1: 'Até cerca de 10 € por peça', 2: 'Cerca de 10 a 30 €', 3: 'Cerca de 30 a 80 €', 4: 'Mais de 80 €' };
const vazia = () => ({ n: '', m: '', o: '', t: [], p: 0, x: null, y: null });
let lojas = [], rede = null, mapa = null, pinos = {}, pIni = null, pNova = null, marcas = {}, rota = null, marcar = false, timer = 0, ajustar = true, redeZona = null, dados = null;
const local = l => esc([l.m, l.z].filter(Boolean).join(', '));
const selo = l => l.sug ? '<span class="sug">' + t('Sugerida, por confirmar') + '</span>' : '';
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const hhmm = m => { m = Math.round(m / 5) * 5; return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const kms = m => m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1).replace('.', virgula()) + ' km';
const virgula = () => lingua === 'en' ? '.' : ',';
const eur = p => !p ? `<span class="eur nao" role="img" aria-label="${t('Preço por confirmar')}" title="${t('Preço por confirmar')}">€</span>` : `<span class="eur" aria-label="${t('Preço {n} em 4', { n: p })}">${'€'.repeat(p)}<i>${'€'.repeat(4 - p)}</i></span>`;
const mm = x => String(Math.round(x % 1 * 60)).padStart(2, '0');
const hr = x => ['pt', 'fr'].includes(lingua) ? Math.floor(x) + 'h' + (x % 1 ? mm(x) : '') : Math.floor(x) + ':' + mm(x);
const inicio = () => S.ini === 'mapa' && S.pt ? S.pt : S.ini === 'zona' && S.zona && S.ptz ? S.ptz : INI[S.ini]?.slice(1) || INI.baixa.slice(1);
const alterna = (a, v) => a.includes(v) ? a.filter(x => x !== v) : [...a, v];
const filtradas = () => {
  const n = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = n(S.q.trim());
  return lojas.filter(l => dentroZona(l) && (!q || n([l.n, l.m, l.z, t(l.esp || ''), l.sug ? '' : t(l.nota), ...[...l.t, ...l.e].map(tag)].join(' ')).includes(q)) && (!S.fx.includes('abertas') || situacao(l)?.ab) && (!S.fx.includes('guardadas') || S.guardadas.includes(l.id)) && S.ft.every(t => l.t.includes(t) || l.e.includes(t)) && (!S.fp.length || S.fp.includes(l.p || 0))).map(l => [l, S.ordem === 'perto' ? metros(inicio(), [l.x, l.y]) : 0]).sort((a, b) => a[1] - b[1] || a[0].n.localeCompare(b[0].n, 'pt')).map(x => x[0]);
};

function controlos() {
  const c = (o, a) => Object.entries(o).map(([k, v]) => chip(k, t(v), a.includes(k))).join('');
  separadores($('want'), S.quer, 'cat'); separadores($('ft'), S.ft, 'fcat');
  $('fx').innerHTML = [['abertas', t('Abertas agora')], ['guardadas', t('Guardadas') + (S.guardadas.length ? ' (' + S.guardadas.length + ')' : '')]].map(([k, n]) => chip(k, n, S.fx.includes(k))).join('');
  $('ordem').innerHTML = [['nome', 'Por nome'], ['perto', 'Mais perto da partida']].map(([k, n]) => `<option value="${k}">${t(n)}</option>`).join(''); $('ordem').value = S.ordem;
  $('fp').innerHTML = c({ 1: '€', 2: '€€', 3: '€€€', 4: '€€€€' }, S.fp.map(String)) + `<button type="button" data-k="0" aria-pressed="${S.fp.includes(0)}"><s>€</s>&nbsp;${t('Por confirmar')}</button>`;
  $('ini').innerHTML = Object.entries(INI).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('') + (S.zona ? `<option value="zona">${t('Dentro da zona')}</option>` : '') + `<option value="mapa">${t('Marcar no mapa…')}</option>`;
  $('dia').innerHTML = DIAS.map((d, i) => `<option value="${i}">${i === agora().dia ? t('Hoje, {d}', { d: ['en', 'de'].includes(lingua) ? t(d) : t(d).toLowerCase() }) : t(d)}</option>`).join('');
  $('max').innerHTML = [2, 3, 4, 5, 6, 8].map(n => `<option value="${n}">${t('Até {n}', { n })}</option>`).join('');
  for (const [i, k] of [['bud', 'orc'], ['ini', 'ini'], ['max', 'max'], ['dia', 'dia'], ['hora', 'hora'], ['km', 'km'], ['q', 'q']]) $(i).value = S[k];
  $('mais').open = S.mais; valores(); botoesZona();
}
function valores() { $('orc').hidden = soLivres(S.quer); $('orcl').hidden = soLivres(S.quer) || !S.quer.some(k => LIVRES.includes(k)); $('budo').textContent = t(S.orc === 300 ? '{n} € ou mais' : '{n} €', { n: S.orc }); $('kmo').textContent = String(S.km).replace('.', virgula()) + ' km'; }

function vista() {
  tema();
  const d = lojas.find(l => l.id === S.sel);
  $('vx').hidden = !S.pag || !!d; if (S.pag && !d) { for (const v of ['vt', 'vl', 'vs', 'vp', 'vd']) $(v).hidden = true; for (const v of ['nt', 'nl', 'np']) $(v).setAttribute('aria-pressed', false); marcaEndereco(); return; }
  $('vt').hidden = !!d || S.vista !== 'trajeto'; $('vl').hidden = !!d || S.vista !== 'lojas'; $('vs').hidden = !!d || S.vista !== 'sugerir'; $('vp').hidden = !!d || S.vista !== 'promocoes'; $('vd').hidden = !d;
  $('nt').setAttribute('aria-pressed', S.vista === 'trajeto'); $('nl').setAttribute('aria-pressed', S.vista === 'lojas' || S.vista === 'sugerir'); $('np').setAttribute('aria-pressed', S.vista === 'promocoes');
  if (d) detalhe(d); if (S.vista === 'lojas') lista(); if (S.vista === 'promocoes') Promocoes.lista($('vp')); pintaPinos(); desenhaRota(); marcaEndereco();
}
function lista() {
  const f = filtradas(); $('nlojas').textContent = f.length === 1 ? t('1 loja') : t('{n} lojas', { n: f.length }); $('tlojas').textContent = t(S.zona ? 'Lojas na zona' : 'Todas as lojas');
  const li = l => `<li>${bola(tipoLoja(l))}<button class="loja" data-loja="${l.id}"><strong>${esc(l.n)}</strong><small>${local(l)}${S.ordem === 'perto' ? ', ' + t('a {m} em linha reta', { m: kms(metros(inicio(), [l.x, l.y])) }) : ''}</small>${l.esp ? `<small class="esp">${esc(t(l.esp))}</small>` : ''}<small>${l.t.map(tag).join(', ')}</small>${situacao(l)?.ab ? `<small class="ab">${situacao(l).txt}</small>` : ''}${selo(l)}${Promocoes.selo(l.id)}</button><span class="lado">${eur(l.p)}${coracao(l.id)}</span></li>`;
  $('lista').innerHTML = f.slice(0, 5).map(li).join('') || `<li class="vazio">${t(S.fx.includes('guardadas') && !S.guardadas.length ? 'Ainda não guardaste lojas. Toca no coração de uma loja para a guardares aqui.' : 'Nenhuma loja com estes filtros. Experimenta tirar um.')}</li>`; $('sog').hidden = !S.fx.includes('guardadas') || !S.guardadas.length; $('lista2').innerHTML = f.slice(5).map(li).join('');
}
function detalhe(l) {
  const h = l.h ? DIAS.map((d, i) => `<dt>${t(d)}</dt><dd>${l.h[i] ? l.h[i].map(x => t('{a} às {b}', { a: hr(x[0]), b: hr(x[1]) })).join(', ') : t('Fechada')}</dd>`).join('') : '';
  const na = rota?.paragens.some(p => p.l.id === l.id), sit = situacao(l);
  $('vd').innerHTML = `<button class="txt" data-voltar>${t('← Voltar')}</button><div class="capa" style="--c:${corLoja(l)}">${desenho(tipoLoja(l))}<h2 tabindex="-1">${esc(l.n)}</h2><p>${esc(l.esp ? t(l.esp) : tag(tipoLoja(l)))}</p></div>${selo(l)}<p>${esc(l.sug ? l.nota : t(l.nota))}</p>
  <small>${local(l)}${l.ap ? '. ' + t('Posição aproximada no mapa.') : ''}</small>${l.av ? `<small class="warn">${esc(t(l.av))}</small>` : ''}
  ${sit ? `<p class="sit${sit.ab ? ' ab' : ''}">${sit.txt}${l.hf ? '. ' + t('Horário por confirmar.') : ''}</p>` : ''}
  ${Promocoes.daLoja(l.id)}
  <button class="go ${na ? 'sec' : ''}" data-junta="${l.id}">${t(na ? 'Tirar do trajeto' : 'Juntar ao trajeto')}</button>
  <div class="par2"><button type="button" class="go sec" data-guarda="${l.id}" aria-pressed="${S.guardadas.includes(l.id)}">${t(S.guardadas.includes(l.id) ? 'Guardada' : 'Guardar loja')}</button><button type="button" class="go sec" data-partilha="loja-${l.id}">${t('Copiar ligação')}</button></div>
  <h3>${t('Melhor para')}</h3><div class="tags">${l.t.map(k => `<span>${bola(k)}${tag(k)}</span>`).join('')}</div>
  ${l.e.length ? `<small class="talvez">${t('Estimativa nossa, por confirmar na loja:')}</small><div class="tags est">${l.e.map(k => `<span>${bola(k)}${tag(k)}</span>`).join('')}</div>` : ''}
  <h3>${t('Preço')} ${eur(l.p)}</h3><small>${l.sug ? t('Nível indicado por quem sugeriu a loja.') : l.p ? (l.fx ? t('Preços publicados: {f}.', { f: esc(t(l.fx)) }) + ' ' : '') + t('O nível é uma avaliação nossa.') : l.fx ? t('Preços publicados: {f}.', { f: esc(t(l.fx)) }) + ' ' + t(l.t.some(k => !LIVRES.includes(k)) ? 'Não chega para dar um nível.' : 'Os níveis de € são só para roupa.') : t('Não encontrámos preços publicados desta loja.')}</small>
  <h3>${t('Horário')}</h3>${h ? `<dl>${h}</dl>${l.hf ? `<small class="warn">${t('Horário por confirmar. Vê antes de ires.')}</small>` : ''}<small>${t('Nos feriados o horário pode ser outro.')}</small>` : `<small>${t('Sem horário confirmado. Vê antes de ires.')}</small>`}
  <h3>${t('Avaliações da Rackhop')}</h3><dl class="aval">${CRITERIOS.map(c => `<dt>${t(c)}</dt><dd><span aria-hidden="true">–</span><span class="so">${t('Sem avaliações')}</span></dd>`).join('')}</dl><small>${t('Ainda não há avaliações desta loja. Por agora, também ainda não dá para enviar uma.')}</small>
  <h3>${t('Avaliações noutros sites')}</h3><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent([l.n, l.m, l.z].filter(Boolean).join(', '))}" target="_blank" rel="noopener">${t('Ver no Google Maps')}</a><small>${t('O rating e as reviews que lá vês são da Google, não da Rackhop.')}</small>
  ${l.sug ? `<h3>${t('Origem')}</h3><small>${t('Sugerida por uma pessoa que usa a Rackhop. Ainda sem fontes que a confirmem.')}${l.quando ? ' ' + l.quando.toLocaleDateString(LOCAIS[lingua]) : ''}</small>` : `<h3>${t('Fontes')}</h3><ul>${l.src.map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(new URL(u).hostname.replace('www.', ''))}</a></li>`).join('')}</ul>`}${CONFIG.contacto ? `<p><a href="mailto:${CONFIG.contacto}?subject=${encodeURIComponent(l.n + ', ' + l.m)}">${t('Há algo errado? Diz-nos')}</a> <small>${esc(CONFIG.contacto)}</small></p>` : ''}`;
}

// daLigacao: o trajeto e o que veio no endereco, que se mantem ate a pessoa mudar alguma coisa
function calcula(ja, daLigacao) {
  clearTimeout(timer); valores(); if (!daLigacao && S.lig) { S.lig = null; marcaEndereco(); }
  if (!rede) return;
  timer = setTimeout(() => {
    if (!S.quer.length && !S.dentro.length) rota = null;
    else {
      if (redeZona !== S.zona) { rede.zona(S.zona); redeZona = S.zona; }
      const [h, m] = S.hora.split(':').map(Number), faz = hora => planear(rede, lojas, { quer: S.quer, orcamento: S.orc === 300 ? 600 : S.orc, inicio: inicio(), dia: +S.dia, hora, max: +S.max, km: +S.km, fora: new Set(S.fora), dentro: new Set(S.dentro), so: S.so, zona: S.so ? null : S.zona, livres: LIVRES });
      rota = faz(h * 60 + m); rota.tarde = null;
      // De manha cedo ha poucas lojas abertas: ver se compensa sair mais tarde
      if (!rota.semRuas && h * 60 + m < 660) { const r = faz(660); if (r.paragens.length > rota.paragens.length || r.paragens.length === rota.paragens.length && rota.metros - r.metros > 1000 && r.metros < rota.metros * .6) rota.tarde = { n: r.paragens.length, m: r.metros, mais: r.paragens.length > rota.paragens.length }; }
    }
    tema(); resultado(); if (S.sel) vista(); else { pintaPinos(); desenhaRota(); } if (ajustar) enquadra(); ajustar = true;
  }, ja ? 0 : 160);
}
function resultado() {
  lembra(); const repor = S.fora.length || S.dentro.length ? '<button class="txt" data-repor>' + t('Repor o trajeto sugerido') + '</button>' : '';
  $('curto').hidden = !rota?.paragens.length; if (rota?.paragens.length) $('curto').innerHTML = `<b>${t(rota.paragens.length > 1 ? '{n} lojas' : '1 loja', { n: rota.paragens.length })}</b><span>${kms(rota.metros)}</span><span>${t('até às {h}', { h: hhmm(rota.fim) })}</span><svg class="d" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>`;
  if (!rota) { $('res').innerHTML = `<p>${t('Escolhe pelo menos um tipo de peça.')}</p>`; return; }
  const isoladas = S.zona && !S.so ? lojas.filter(l => l.no === -1 && dentroZona(l) && S.quer.some(k => l.t.includes(k) || l.e.includes(k))) : [];
  if (rota.semRuas && !isoladas.length) { $('res').innerHTML = `<p class="warn">${t('Este ponto fica longe das ruas que temos no mapa. Marca a partida mais perto de uma rua.')}</p>`; return; }
  const tarde = rota.tarde ? `<p>${t('A esta hora há poucas lojas abertas.')} <button class="txt" data-hora="11:00">${rota.tarde.mais ? t(rota.tarde.n > 1 ? 'Sair às 11:00 dá {n} lojas' : 'Sair às 11:00 dá 1 loja', { n: rota.tarde.n }) : t('Sair às 11:00 encurta o caminho para {m}', { m: kms(rota.tarde.m) })}</button></p>` : '', fer = feriado(dataDe(S.dia)) ? `<p class="warn">${t('Este dia é feriado. Muitas lojas podem estar fechadas ou ter outro horário.')}</p>` : '';
  const longe = rota.longe.length ? `<p class="warn">${t('Não dá para ir a pé daqui a: {l}.', { l: rota.longe.map(l => esc(l.n)).join(', ') })}</p>` : '';
  if (!rota.paragens.length) { $('res').innerHTML = `${longe}${fer}${tarde}<p>${isoladas.length ? t('Está na zona, mas ainda não temos as ruas à volta para desenhar o trajeto: {l}.', { l: isoladas.map(l => esc(l.n)).join(', ') }) : t(S.zona ? 'Não há lojas que sirvam nesta zona. Desenha uma zona maior ou muda a hora, o orçamento ou a distância.' : 'Não há lojas que sirvam a pé daqui. Experimenta outra hora, mais orçamento, mais distância ou outra partida.')}</p>${repor}`; return; }
  const P = rota.paragens, n = S.quer.length, de = S.ini === 'mapa' ? t('Ponto no mapa') : S.ini === 'zona' ? t('Dentro da zona') : INI[S.ini][0], g = p => p[1].toFixed(5) + ',' + p[0].toFixed(5), c = [inicio(), ...P.map(p => [p.l.x, p.l.y])];
  // O Google Maps no navegador do telemovel aceita ate 3 pontos pelo meio: com mais de 4 lojas, o trajeto vai em duas partes
  const url = c => 'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=' + g(c[0]) + '&destination=' + g(c.at(-1)) + (c.length > 2 ? '&waypoints=' + encodeURIComponent(c.slice(1, -1).map(g).join('|')) : '');
  const maps = c.length > 5 ? [[c.slice(0, 5), t('Google Maps, lojas 1 a 4')], [c.slice(4), t(P.length > 5 ? 'Google Maps, lojas 5 a {n}' : 'Google Maps, loja 5', { n: P.length })]] : [[c, t('Abrir no Google Maps')]];
  const pagas = P.filter(p => S.quer.some(k => !LIVRES.includes(k) && (p.l.t.includes(k) || p.l.e.includes(k)))), semP = pagas.filter(p => !p.l.p).length;
  const av = p => ({ fechada: t('Fechada a esta hora'), cedo: t('Só abre às {h}', { h: hr(p.abre || 0) }), desconhecido: t('Confirma o horário') })[p.estado];
  $('res').innerHTML = `${longe}${fer}${tarde}<div class="resumo"><b>${t(P.length > 1 ? '{n} lojas' : '1 loja', { n: P.length })}, ${kms(rota.metros)} ${t('a pé')}</b><span>${S.hora} – ${hhmm(rota.fim)}</span>
  ${n ? `<p>${rota.custo > S.orc && S.orc < 300 ? `<span class="warn">${t('Pode passar do orçamento: cerca de {v} € por uma peça de cada tipo.', { v: rota.custo })}</span>` : rota.custo ? t('Conta com cerca de {v} € por uma peça de cada tipo. É uma estimativa.', { v: rota.custo }) : ''}${semP ? ' ' + t(semP === pagas.length ? 'Nenhuma destas lojas publica preços, por isso não sabemos se cabem no teu orçamento.' : 'Sem preços publicados: {n} de {t} lojas.', { n: semP, t: pagas.length }) : ''}${rota.falta.length ? ' ' + t('Sem loja próxima para: {l}.', { l: rota.falta.map(tag).join(', ') }) : ''}</p>` : ''}</div>
  <ol id="stops"><li class="ini"><span class="num" aria-hidden="true">•</span><div><strong>${de}</strong><small>${t('Sais às {h}, {d}', { h: S.hora, d: ['en', 'de'].includes(lingua) ? t(DIAS[S.dia]) : t(DIAS[S.dia]).toLowerCase() })}</small></div></li>
  ${P.map((p, i) => { const s = S.quer.filter(t => p.l.t.includes(t)), e = S.quer.filter(t => p.l.e.includes(t)); return `<li style="--c:${corLoja(p.l)}"><span class="num">${i + 1}</span><button class="loja" data-loja="${p.l.id}"><strong>${esc(p.l.n)}</strong><small>${t('{h}, a {m}', { h: hhmm(p.chega), m: kms(p.m) })} ${eur(p.l.p)}</small><small class="tps">${[...s.map(k => [k, tag(k)]), ...e.map(k => [k, t('{t} (provável)', { t: tag(k) })])].map(([k, x]) => `<span>${bola(k)}${x}</span>`).join('')}</small>${selo(p.l)}${av(p) ? `<small class="warn">${av(p)}</small>` : ''}</button><button class="x" data-tira="${p.l.id}" aria-label="${t('Tirar {n}', { n: esc(p.l.n) })}">×</button></li>`; }).join('')}</ol>
  ${repor}${maps.map(([c, n]) => `<a class="go" href="${url(c)}" target="_blank" rel="noopener">${n}</a>`).join('')}<button type="button" class="go sec" data-partilha="${endRota()}">${t('Copiar ligação deste trajeto')}</button>
  <small style="margin-top:12px">${t('Contamos 25 minutos por loja. Os níveis de preço são avaliações nossas. Toca numa loja para veres as fontes.')}</small>`;
  passarela($('stops'));
}

const escuro = () => document.documentElement.dataset.modo === 'escuro';
// A cor da pagina e a da ultima peca escolhida; sem nenhuma, o azul da casa
const corTema = () => CORES[S.vista === 'lojas' && S.ft.length ? S.ft.at(-1) : S.quer.at(-1)] || '#2447c9';
const mistura = (c, p, d) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * p + parseInt(d.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, '0')).join('');
const clara = c => mistura(c, .48, '#ffffff'); // no modo escuro, igual a --cor no CSS
let pintada = '';
function tema() {
  const c = corTema(); if (c === pintada) return; pintada = c;
  document.documentElement.style.setProperty('--tema', c); corBarra();
  if (mapa?.getLayer('rota')) { const r = cor().rota; for (const [id, k] of [['rota', 'line-color'], ['zonal', 'line-color'], ['zona', 'fill-color']]) mapa.setPaintProperty(id, k, r); }
}
const cor = () => escuro()
  ? { terra: '#171b20', agua: '#17334d', verde: '#1b2e24', rua: '#2e343c', via: '#434b56', txt: '#aeb5c0', halo: '#171b20', rota: clara(corTema()) }
  : { terra: '#eaeef6', agua: '#a5d3f3', verde: '#c5e6bd', rua: '#ffffff', via: '#ffe08a', txt: '#525a6a', halo: '#ffffff', rota: corTema() };
const fc = f => ({ type: 'FeatureCollection', features: f });
const lin = (g, p = {}) => ({ type: 'Feature', properties: p, geometry: { type: 'LineString', coordinates: g } });
function estilo(dados) {
  const c = cor(), z = (...s) => ['interpolate', ['exponential', 1.6], ['zoom'], ...s];
  const L = (id, source, color, width, x = {}) => ({ id, type: 'line', source, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width }, ...x });
  const src = d => ({ type: 'geojson', data: d, tolerance: .3 });
  return { version: 8, sources: { agua: src(dados.agua), verde: src(dados.verde), vias: src(dados.vias), ruas: src(dados.ruas), nomes: src(dados.nomes), zona: src(fc([])), rota: src(fc([])) },
    layers: [{ id: 'fundo', type: 'background', paint: { 'background-color': c.terra } },
      { id: 'verde', type: 'fill', source: 'verde', paint: { 'fill-color': c.verde } }, { id: 'agua', type: 'fill', source: 'agua', paint: { 'fill-color': c.agua } },
      L('v2', 'vias', c.rua, z(10, .4, 14, 2, 18, 14), { filter: ['==', ['get', 'k'], 2], minzoom: 10.5 }),
      L('r3', 'ruas', c.rua, z(14, .5, 18, 4), { filter: ['==', ['get', 'k'], 3], minzoom: 14 }),
      L('r2', 'ruas', c.rua, z(12, .5, 14, 2, 18, 14), { filter: ['==', ['get', 'k'], 2], minzoom: 12 }),
      L('r1', 'ruas', c.rua, z(12, 1.2, 14, 3.4, 18, 20), { filter: ['<', ['get', 'k'], 2], minzoom: 12 }),
      L('v1', 'vias', c.via, z(8, .6, 12, 2, 14, 4, 18, 22), { filter: ['==', ['get', 'k'], 1] }),
      L('v0', 'vias', c.via, z(8, 1.2, 12, 3, 14, 5, 18, 24), { filter: ['==', ['get', 'k'], 0] }),
      { id: 'nomes', type: 'symbol', source: 'nomes', minzoom: 14, filter: ['any', ['<', ['get', 'k'], 2], ['>=', ['zoom'], 15.2]], layout: { 'symbol-placement': 'line', 'text-field': ['get', 'n'], 'text-size': z(14, 11, 18, 14), 'text-font': ['Schibsted Grotesk Variable', 'sans-serif'], 'text-padding': 12, 'symbol-spacing': 320 }, paint: { 'text-color': c.txt, 'text-halo-color': c.halo, 'text-halo-width': 1.6 } },
      { id: 'zona', type: 'fill', source: 'zona', paint: { 'fill-color': c.rota, 'fill-opacity': .07 } },
      L('zonal', 'zona', c.rota, 2, { paint: { 'line-color': c.rota, 'line-width': 2 } }),
      L('rota', 'rota', c.rota, z(11, 4, 14, 7, 18, 12))] };
}
// O trajeto novo desenha-se da partida ate ao fim, e cada paragem aparece quando a linha la chega
let desenhada = '', quadro = 0;
function desenhaRota() {
  const s = mapa?.getSource('rota'), g = rota?.linha?.length && S.vista === 'trajeto' && !S.pag ? rota.linha : null;
  if (s) {
    const id = g ? g.length + '|' + rota.paragens.map(p => p.l.id).join() + '|' + g[0] : '';
    if (!g || id === desenhada && !quadro) s.setData(fc(g ? [lin(g)] : []));
    if (id !== desenhada) {
      desenhada = id; cancelAnimationFrame(quadro); quadro = 0;
      if (g && !quieto.matches) {
        const ac = [0]; for (let i = 1; i < g.length; i++) ac.push(ac[i - 1] + metros(g[i - 1], g[i]));
        const total = ac.at(-1) || 1, dura = Math.min(1500, 700 + total / 5), t0 = performance.now();
        rota.paragens.reduce((m, p) => { const e = pinos[p.l.id]; e.style.setProperty('--at', Math.round((m + p.m) / total * dura) + 'ms'); e.classList.remove('nasce'); void e.offsetWidth; e.classList.add('nasce'); return m + p.m; }, 0);
        const passo = () => {
          const k = Math.min(1, (performance.now() - t0) / dura), m = total * (1 - (1 - k) ** 2); let i = ac.findIndex(x => x >= m); if (i < 1) i = 1;
          const f = (m - ac[i - 1]) / (ac[i] - ac[i - 1] || 1), a = g[i - 1], b = g[i];
          s.setData(fc([lin(k < 1 ? [...g.slice(0, i), [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]] : g)]));
          quadro = k < 1 ? requestAnimationFrame(passo) : 0;
        };
        if (g.length > 1) passo();
      } else if (g) s.setData(fc([lin(g)]));
    }
  }
  mapa?.getSource('zona')?.setData(fc(S.zona && ['trajeto', 'lojas'].includes(S.vista) ? [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...S.zona, S.zona[0]]] } }] : [])); }
function pintaPinos() {
  if (!mapa) return;
  const st = S.vista === 'trajeto' ? rota?.paragens.map(p => p.l.id) || [] : [], f = new Set(S.vista === 'lojas' ? filtradas().map(l => l.id) : lojas.filter(l => dentroZona(l) && S.quer.some(t => l.t.includes(t) || l.e.includes(t))).map(l => l.id));
  for (const l of lojas) {
    const e = pinos[l.id], i = st.indexOf(l.id);
    e.classList.toggle('stop', i >= 0); e.classList.toggle('sel', S.sel === l.id); e.classList.toggle('off', i < 0 && !f.has(l.id));
    const k = tipoLoja(l); if (e.dataset.k !== k) { e.dataset.k = k; e.innerHTML = desenho(k); }
    e.style.setProperty('--c', CORES[k]); e.dataset.n = i + 1; e.style.zIndex = S.sel === l.id ? 5 : i >= 0 ? 4 : 1;
  }
  pinoNovo(); pIni.setLngLat(inicio()); pIni.getElement().hidden = S.vista !== 'trajeto'; afasta();
}
// Paragens quase no mesmo sitio: afasta os numeros no ecra o suficiente para se lerem todos
function afasta() {
  const st = S.vista === 'trajeto' && rota?.paragens || [], ids = new Set(st.map(p => p.l.id));
  for (const l of lojas) if (!ids.has(l.id) && marcas[l.id].fora) { marcas[l.id].setOffset([0, 0]); marcas[l.id].fora = false; }
  const a = st.map(p => { const q = mapa.project([p.l.x, p.l.y]); return { id: p.l.id, x: q.x, y: q.y, ox: q.x, oy: q.y }; });
  for (let v = 0; v < 30; v++) { let mexeu = false; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { let dx = a[j].x - a[i].x, dy = a[j].y - a[i].y, d = Math.hypot(dx, dy); if (d >= 33) continue; if (d < .5) { dx = 1; dy = 0; d = 1; } const f = (33.5 - d) / 2 / d; a[i].x -= dx * f; a[i].y -= dy * f; a[j].x += dx * f; a[j].y += dy * f; mexeu = true; } if (!mexeu) break; }
  for (const p of a) { const m = marcas[p.id], o = [Math.round(p.x - p.ox), Math.round(p.y - p.oy)]; if (o[0] || o[1] || m.fora) { m.setOffset(o); m.fora = !!(o[0] || o[1]); } }
}
// Nas listas filtradas, o mapa mostra os resultados
function enquadraLojas(ls) {
  if (!mapa || !ls.length) return; const b = new maplibregl.LngLatBounds(); for (const l of ls) b.extend([l.x, l.y]);
  mapa.fitBounds(b, { padding: innerWidth < 761 ? { top: 62, bottom: 44, left: 40, right: 40 } : 80, maxZoom: 15.5, duration: quieto.matches ? 0 : 600 });
}
// Baloico: cada peca e um pendulo. O impulso vem do varao a deslizar, do rato a passar ou de um toque; parado, nao gasta nada
const pend = new Map(); let ritmo = 0;
function empurra(p, f) {
  if (!p || quieto.matches) return; const e = pend.get(p) || { a: 0, v: 0 }; e.v = Math.max(-260, Math.min(260, e.v + f)); pend.set(p, e);
  if (!ritmo) { let antes = performance.now(); const passo = agora => {
    const dt = Math.min(.032, (agora - antes) / 1000); antes = agora;
    for (const [p, e] of pend) {
      e.v += (-95 * e.a - 3.4 * e.v) * dt; e.a = Math.max(-16, Math.min(16, e.a + e.v * dt));
      if (!p.isConnected || Math.abs(e.a) < .12 && Math.abs(e.v) < 1.5) { p.style.transform = ''; pend.delete(p); } else p.style.transform = `rotate(${e.a.toFixed(2)}deg)`;
    }
    ritmo = pend.size ? requestAnimationFrame(passo) : 0; }; ritmo = requestAnimationFrame(passo); }
}
const pecas = el => [...el.querySelectorAll('.varao .p')];
function toque(el, k) { const ps = pecas(el), i = ps.findIndex(p => p.closest('button').dataset.k === k); empurra(ps[i], 95); empurra(ps[i - 1], -30); empurra(ps[i + 1], 30); }
function chegada(el) { pecas(el).forEach((p, i) => setTimeout(() => empurra(p, 62), i * 40)); }
function baloicar(el) {
  let x = 0; // o scroll nao sobe na arvore, por isso ouve-se na descida
  el.addEventListener('scroll', e => { const d = e.target.scrollLeft - x; x = e.target.scrollLeft; if (d) for (const p of pecas(el)) empurra(p, Math.max(-40, Math.min(40, d * 2.4))); }, { capture: true, passive: true });
  el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && e.movementX) empurra(e.target.closest('.varao button')?.querySelector('.p'), Math.max(-34, Math.min(34, -e.movementX * 3))); }, { passive: true });
}
// Passarela das paragens: arrasta-se com o rato, e o mapa aumenta o numero da loja que vai a frente
function passarela(el) {
  if (!el) return; let x0 = null, s0 = 0, mexeu = false;
  const marca = () => { const li = [...el.querySelectorAll('li:not(.ini)')], c = el.scrollLeft < 8 ? null : el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 ? li.at(-1) : li.find(l => l.offsetLeft - el.offsetLeft + l.offsetWidth / 2 > el.scrollLeft), id = c?.querySelector('.loja').dataset.loja; for (const l of rota?.paragens || []) pinos[l.l.id]?.classList.toggle('passa', l.l.id === id); };
  el.addEventListener('scroll', marca, { passive: true });
  el.onpointerdown = e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = el.scrollLeft; mexeu = false; };
  el.onpointermove = e => { if (x0 === null) return; if (!(e.buttons & 1)) { solta(); return; } const d = e.clientX - x0; if (!mexeu && Math.abs(d) > 5) { mexeu = true; el.classList.add('arrasta'); el.setPointerCapture(e.pointerId); } if (mexeu) el.scrollLeft = s0 - d; };
  const solta = () => { x0 = null; el.classList.remove('arrasta'); }; el.onpointerup = el.onpointercancel = solta;
  el.addEventListener('click', e => { if (mexeu) { e.stopPropagation(); e.preventDefault(); mexeu = false; } }, true);
  el.ondragstart = e => e.preventDefault(); marca();
}
function mostraFiltro() { tema(); lista(); pintaPinos(); const f = filtradas(); if (f.length < lojas.length) enquadraLojas(f); }
function enquadra() {
  if (!mapa || S.vista !== 'trajeto' || !rota) return;
  const b = new maplibregl.LngLatBounds(inicio(), inicio()); for (const p of [...rota.linha, ...S.zona || []]) b.extend(p); for (const p of rota.paragens) b.extend([p.l.x, p.l.y]);
  mapa.fitBounds(b, { padding: innerWidth < 761 ? { top: 62, bottom: 44, left: 40, right: 40 } : 80, maxZoom: 16, duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 600 });
}
// Fecha a ficha e devolve o foco e a posicao a quem a abriu
function volta() { const id = S.sel; S.sel = null; S.pag = null; vista(); $('main').scrollTop = S.topo || 0; if (id) [...document.querySelectorAll(`main [data-loja="${id}"]`)].find(e => e.offsetParent)?.focus({ preventScroll: true }); }
function abre(id) { if (!S.sel) S.topo = $('main').scrollTop; S.sel = id; vista(); $('main').scrollTop = 0; document.querySelector('#vd h2').focus({ preventScroll: true }); const l = lojas.find(x => x.id === id); if (mapa && !mapa.getBounds().contains([l.x, l.y])) mapa.easeTo({ center: [l.x, l.y], zoom: Math.max(14, mapa.getZoom()) }); }
function poePino(l) {
  const e = document.createElement('button'); e.className = 'pin' + (l.sug ? ' sug' : ''); e.type = 'button'; e.title = l.n;
  e.onclick = v => { if (marcar) return; v.stopPropagation(); abre(l.id); };
  pinos[l.id] = e; marcas[l.id] = new maplibregl.Marker({ element: e }).setLngLat([l.x, l.y]).addTo(mapa); e.setAttribute('aria-label', l.n);
}
function pedeMapa(q) { marcar = q; diz(q && (q === 'loja' ? 'Toca no mapa onde fica a loja' : 'Toca no mapa para marcar a partida')); }
function diz(s) { $('dica').hidden = !s; $('dicat').textContent = s ? t(s) : ''; }

// Zona desenhada a mao livre, com rato, caneta ou dedo
function botoesZona() { document.querySelectorAll('[data-zona]').forEach(b => b.textContent = t(S.zona ? 'Desenhar outra zona' : 'Desenhar uma zona no mapa')); document.querySelectorAll('[data-semzona]').forEach(b => b.hidden = !S.zona); }
function fechaDesenho() { $('tela').hidden = true; $('traco').setAttribute('points', ''); diz(''); }
function desenhar() { if (!mapa) return; pedeMapa(false); $('tela').hidden = false; diz('Contorna a zona com o dedo ou o rato'); $('mapa').scrollIntoView({ block: 'nearest' }); }
function usaZona(z) {
  S.zona = z; S.fora = []; S.dentro = []; S.so = false;
  if (z && rede) {
    rede.zona(z); redeZona = z;
    // Partida: a atual se estiver na zona; senao, a rua mais perto do centro das lojas de la
    if (S.ini === 'zona' || !dentroDe(inicio(), z)) {
      const c = lojas.filter(dentroZona), m = c.length ? c.map(l => [l.x, l.y]) : z, p = [0, 1].map(i => m.reduce((a, q) => a + q[i], 0) / m.length), no = rede.perto(p, true).no;
      S.ptz = no >= 0 ? rede.p[no] : p; S.ini = 'zona';
    }
  } else if (S.ini === 'zona') S.ini = 'baixa';
  controlos(); vista(); calcula(true);
}
function telaZona() {
  const c = $('tela'); let pts = null;
  const px = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.onpointerdown = e => { if (pts) return; e.preventDefault(); c.setPointerCapture(e.pointerId); pts = [px(e)]; pts.id = e.pointerId; };
  c.onpointermove = e => { if (!pts || e.pointerId !== pts.id) return; for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = px(x), u = pts.at(-1); if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 4) pts.push(p); } $('traco').setAttribute('points', pts.join(' ')); };
  c.onpointerup = e => {
    if (!pts || e.pointerId !== pts.id) return; const g = pts; pts = null;
    let a = 0; for (let i = 0, j = g.length - 1; i < g.length; j = i++) a += g[j][0] * g[i][1] - g[i][0] * g[j][1];
    if (g.length < 5 || Math.abs(a / 2) < 900) { $('traco').setAttribute('points', ''); return diz('Zona demasiado pequena. Contorna outra vez.'); }
    const z = g.map(p => { const q = mapa.unproject(p); return [+q.lng.toFixed(5), +q.lat.toFixed(5)]; });
    fechaDesenho(); usaZona(z);
  };
  c.onpointercancel = () => { pts = null; $('traco').setAttribute('points', ''); };
}
function pinoNovo() {
  if (!mapa) return;
  if (!pNova) { const e = document.createElement('div'); e.className = 'pin nova'; pNova = new maplibregl.Marker({ element: e }).setLngLat([-9.14, 38.71]).addTo(mapa); }
  const ha = S.vista === 'sugerir' && S.nova?.x != null; pNova.getElement().hidden = !ha; if (ha) pNova.setLngLat([S.nova.x, S.nova.y]);
}

function formulario() {
  S.nova ??= vazia(); const v = S.nova;
  $('sn').value = v.n; $('sm').value = v.m; $('so').value = v.o;
  $('st').innerHTML = grupos(v.t, true); $('spc').hidden = soLivres(v.t);
  $('sp').innerHTML = [1, 2, 3, 4].map(p => `<button type="button" data-k="${p}" aria-label="${t(NIVEL[p])}" aria-pressed="${v.p === p}">${'€'.repeat(p)}</button>`).join('');
  $('spl').textContent = v.p ? t(NIVEL[v.p]) : ''; $('smapa').textContent = t(v.x == null ? 'Marcar no mapa' : 'Local marcado. Mudar'); pinoNovo();
}
function erro(s) { $('serro').textContent = s; $('serro').hidden = !s; }
// Sem servidor: a sugestao vai por email, escrita por nos e enviada pela pessoa
function envia(ev) {
  ev.preventDefault(); const v = S.nova, n = v.n.trim();
  const falta = [!n && 'o nome', v.x == null && 'o local no mapa', !v.t.length && 'para que é boa', !v.p && !soLivres(v.t) && 'o preço'].filter(Boolean);
  if (falta.length) return erro(t('Falta indicar: {l}.', { l: falta.map(x => t(x)).join(', ') }));
  const igual = lojas.find(l => semAcento(l.n) === semAcento(n) && metros([l.x, l.y], [v.x, v.y]) < 200);
  if (igual) return erro(t('Esta loja já está na Rackhop: {l}.', { l: [igual.m, igual.z].filter(Boolean).join(', ') }));
  erro('');
  const texto = [t('Nome da loja') + ': ' + n, t('Rua e zona') + ': ' + (v.m.trim() || '-'), t('É boa para') + ': ' + v.t.map(k => t(TAGS[k])).join(', '), t('Preço') + ': ' + (soLivres(v.t) ? '-' : '€'.repeat(v.p)), t('O que vale a pena saber (opcional)') + ': ' + (v.o.trim() || '-'), `https://www.openstreetmap.org/?mlat=${v.y}&mlon=${v.x}#map=18/${v.y}/${v.x}`, '', JSON.stringify({ n, m: v.m.trim(), x: v.x, y: v.y, t: v.t, p: soLivres(v.t) ? null : v.p, nota: v.o.trim() })].join('\n');
  $('stexto').value = texto; $('spara').textContent = t('Ou envia o texto para {e}', { e: CONFIG.contacto });
  $('semail').href = 'mailto:' + CONFIG.contacto + '?subject=' + encodeURIComponent('Rackhop: ' + n) + '&body=' + encodeURIComponent(texto);
  $('fs').hidden = true; $('spronta').hidden = false; $('main').scrollTop = 0; $('semail').focus();
}
function voltaForm() { $('fs').hidden = false; $('spronta').hidden = true; $('scopia').textContent = t('Copiar texto'); }


const pagina = p => (lingua === 'pt' ? '' : lingua + '/') + p + '.html';

function fazMapa() {
  mapa = new maplibregl.Map({ container: 'map', style: estilo(dados), center: [-9.146, 38.717], zoom: 13, minZoom: 8.5, maxZoom: 18.5, maxBounds: [[-9.75, 38.3], [-8.5, 39.15]], dragRotate: false, pitchWithRotate: false, attributionControl: false, localIdeographFontFamily: '"Schibsted Grotesk Variable",sans-serif' });
  mapa.touchZoomRotate.disableRotation();
  mapa.addControl(new maplibregl.AttributionControl({ compact: false, customAttribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture</a>' }));
  mapa.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  for (const [n, x, y, k] of LUGARES) { const e = document.createElement('div'); e.className = 'lugar'; e.textContent = n; e.dataset.k = k; new maplibregl.Marker({ element: e }).setLngLat([x, y]).addTo(mapa); }
  const lug = () => { const z = mapa.getZoom(); document.querySelectorAll('.lugar').forEach(e => e.hidden = z > 12.6 || (e.dataset.k === '1' && z < 9)); }; mapa.on('zoom', lug); lug();
  const zoom = () => $('map').classList.toggle('perto', mapa.getZoom() >= 13.4); mapa.on('zoom', zoom); zoom(); mapa.on('zoomend', afasta);
  lojas.forEach(poePino);
  const s = document.createElement('div'); s.className = 'pin ini'; pIni = new maplibregl.Marker({ element: s }).setLngLat(inicio()).addTo(mapa);
  mapa.on('click', e => { if (!marcar) return; const q = marcar; pedeMapa(false); if (q === 'loja') { S.nova.x = +e.lngLat.lng.toFixed(5); S.nova.y = +e.lngLat.lat.toFixed(5); formulario(); return; } S.ini = 'mapa'; S.pt = [e.lngLat.lng, e.lngLat.lat]; calcula(true); });
  mapa.on('load', () => { $('wait').hidden = true; desenhaRota(); const l = lojas.find(x => x.id === S.sel); if (l) mapa.jumpTo({ center: [l.x, l.y], zoom: 15 }); else enquadra(); });
  telaZona();
}

// Aspeto e idioma, guardados neste navegador
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
function modo(m) {
  document.documentElement.dataset.modo = m; corBarra(); botaoModo();
  if (mapa) for (const c of estilo(dados).layers) for (const [k, v] of Object.entries(c.paint)) mapa.setPaintProperty(c.id, k, v);
}
const corBarra = () => document.querySelector('meta[name=theme-color]').content = escuro() ? mistura(corTema(), .62, '#0b0e14') : corTema(); // a barra do navegador acompanha o cabecalho
corBarra();
function botaoModo() { const s = t(escuro() ? 'Mudar para modo claro' : 'Mudar para modo escuro'); $('modo').title = s; $('modo').setAttribute('aria-label', s); }
// Textos fixos da pagina: guarda o portugues de cada um para poder voltar a traduzir
const fixos = [];
{ const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; n = w.nextNode();) { const k = n.data.trim(); if (TR[k] && !/SCRIPT|STYLE/.test(n.parentNode.tagName)) fixos.push(x => { if (n.isConnected) n.data = n.data.replace(n.data.trim(), () => x(k)); }); }
  for (const a of ['placeholder', 'aria-label']) document.querySelectorAll(`[${a}]`).forEach(e => { const k = e.getAttribute(a); if (TR[k]) fixos.push(x => e.setAttribute(a, x(k))); }); }
function idioma(l) {
  lingua = Object.hasOwn(LINGUAS, l) ? l : 'en'; document.documentElement.lang = LOCAIS[lingua];
  fixos.forEach(f => f(t)); document.title = 'Rackhop: ' + ["lojas em segunda mão em Lisboa","second-hand shops in Lisbon","boutiques d’occasion à Lisbonne","tiendas de segunda mano en Lisboa","Secondhand-Läden in Lissabon"][Object.keys(LINGUAS).indexOf(lingua)]; $('lng').value = lingua; $('lngc').textContent = lingua.toUpperCase();
  botaoModo(); controlos(); erro(''); voltaForm(); document.querySelectorAll('[data-pag]').forEach(a => a.href = pagina(a.dataset.pag)); if (S.pag) abrePagina(S.pag); $('maior').textContent = t(document.body.classList.contains('mapao') ? 'Ver a lista' : 'Mapa maior');  if (S.nova) formulario(); if (rota) resultado(); vista();
}

function eventos() {
  document.querySelector('[data-sugerir]').hidden = !CONFIG.contacto; // sem email nao ha para onde enviar sugestoes
  $('lng').innerHTML = Object.entries(LINGUAS).map(([k, n]) => `<option value="${k}" lang="${k}">${n}</option>`).join('');
  $('lng').onchange = e => { idioma(e.target.value); guarda('lingua', lingua); };
  $('modo').onclick = () => { modo(escuro() ? 'claro' : 'escuro'); guarda('modo', document.documentElement.dataset.modo); };
  document.querySelectorAll('[data-zona]').forEach(b => b.onclick = desenhar); document.querySelectorAll('[data-semzona]').forEach(b => b.onclick = () => usaZona(null));
  $('dicax').onclick = () => { if (marcar === 'ini') $('ini').value = S.ini; fechaDesenho(); pedeMapa(false); };
  const muda = () => { S.fora = []; S.dentro = []; S.so = false; calcula(); };
  const tipos = (id, lista, cat, faz) => { $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = b.dataset.cat, r = $(id).querySelector('.chips').scrollLeft; if (c) S[cat] = +c; else S[lista] = alterna(S[lista], b.dataset.k); separadores($(id), S[lista], cat); if (!c) $(id).querySelector('.chips').scrollLeft = r; $(id).querySelector(c ? `[data-cat="${c}"]` : `[data-k="${b.dataset.k}"]`)?.focus({ preventScroll: true }); if (!c) { toque($(id), b.dataset.k); faz(); } else chegada($(id)); }; baloicar($(id)); };
  tipos('want', 'quer', 'cat', muda); tipos('ft', 'ft', 'fcat', mostraFiltro);
  $('fx').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.fx = alterna(S.fx, b.dataset.k); b.setAttribute('aria-pressed', S.fx.includes(b.dataset.k)); mostraFiltro(); };
  $('ordem').onchange = e => { S.ordem = e.target.value; lista(); };
  $('maior').onclick = () => { const g = document.body.classList.toggle('mapao'); $('maior').textContent = t(g ? 'Ver a lista' : 'Mapa maior'); };
  $('fp').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.fp = alterna(S.fp, +b.dataset.k); b.setAttribute('aria-pressed', S.fp.includes(+b.dataset.k)); mostraFiltro(); };
  $('q').oninput = e => { S.q = e.target.value; mostraFiltro(); };
  for (const [i, k] of [['bud', 'orc'], ['km', 'km'], ['max', 'max'], ['dia', 'dia'], ['hora', 'hora']]) $(i).oninput = e => { if (!e.target.value) return; S[k] = k === 'hora' ? e.target.value : +e.target.value; muda(); };
  $('ini').onchange = e => { if (e.target.value === 'mapa') { pedeMapa('ini'); } else { fechaDesenho(); pedeMapa(false); S.ini = e.target.value; muda(); } };
  $('mais').ontoggle = e => S.mais = e.target.open;
  $('nt').onclick = () => { S.pag = null; fechaDesenho(); pedeMapa(false); S.vista = 'trajeto'; S.sel = null; vista(); enquadra(); $('main').scrollTop = 0; };
  $('nl').onclick = () => { S.pag = null; fechaDesenho(); pedeMapa(false); S.vista = 'lojas'; S.sel = null; vista(); $('main').scrollTop = 0; };
  $('curto').onclick = () => $('res').scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth' });
  addEventListener('keydown', e => { if (e.key === 'Escape' && (S.sel || S.pag)) volta(); });
  $('np').onclick = () => { S.pag = null; fechaDesenho(); pedeMapa(false); S.vista = 'promocoes'; S.sel = null; vista(); $('main').scrollTop = 0; };
  $('fs').onsubmit = envia; $('svolta').onclick = voltaForm;
  $('scopia').onclick = async () => { try { await navigator.clipboard.writeText($('stexto').value); $('scopia').textContent = t('Copiado'); } catch { $('stexto').focus(); $('stexto').select(); } };
  
  for (const [i, k] of [['sn', 'n'], ['sm', 'm'], ['so', 'o']]) $(i).oninput = e => { S.nova[k] = e.target.value; erro(''); };
  $('st').onclick = e => { const b = e.target.closest('button'); if (b) { S.nova.t = alterna(S.nova.t, b.dataset.k); erro(''); b.setAttribute('aria-pressed', S.nova.t.includes(b.dataset.k)); $('spc').hidden = soLivres(S.nova.t); } };
  $('sp').onclick = e => { const b = e.target.closest('button'); if (b) { S.nova.p = +b.dataset.k; erro(''); formulario(); $('sp').children[S.nova.p - 1].focus(); } };
  $('smapa').onclick = () => { erro(''); pedeMapa('loja'); };
  $('main').addEventListener('click', e => {
    const a = e.target.closest('a'); if (a && !e.ctrlKey && !e.metaKey) { if (a.dataset.pag) { e.preventDefault(); abrePagina(a.dataset.pag); return; } const h = a.getAttribute('href').match(/index\.html(#.*)$/); if (h) { e.preventDefault(); vaiPara(h[1]); return; } }
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.loja) abre(d.loja);
    else if (d.guarda) { S.guardadas = alterna(S.guardadas, d.guarda); guarda('guardadas', JSON.stringify(S.guardadas)); const m = $('main').scrollTop; controlos(); if (S.sel) detalhe(lojas.find(l => l.id === S.sel)); else lista(); pintaPinos(); $('main').scrollTop = m; document.querySelector(`[data-guarda="${d.guarda}"]`)?.focus({ preventScroll: true }); document.activeElement?.classList.add('toca'); }
    else if (d.partilha) partilha(b, d.partilha);
    else if ('soguardadas' in d) { S.dentro = S.guardadas.slice(0, 10); S.fora = []; S.so = true; S.quer = []; S.vista = 'trajeto'; controlos(); vista(); calcula(true); $('main').scrollTop = 0; }
    else if ('sugerir' in d) { S.vista = 'sugerir'; S.sel = null; erro(''); voltaForm(); formulario(); vista(); $('main').scrollTop = 0; }
    else if ('cancela' in d) { fechaDesenho(); pedeMapa(false); S.vista = 'lojas'; vista(); }
    else if ('voltar' in d) volta();
    else if (d.hora) { S.hora = d.hora; $('hora').value = d.hora; muda(); }
    else if (d.tira) { S.fora.push(d.tira); S.dentro = S.dentro.filter(x => x !== d.tira); calcula(true); }
    else if (d.junta) { const na = rota?.paragens.some(p => p.l.id === d.junta); if (na) { S.fora.push(d.junta); S.dentro = S.dentro.filter(x => x !== d.junta); } else { S.dentro.push(d.junta); S.fora = S.fora.filter(x => x !== d.junta); } S.vista = 'trajeto'; S.sel = null; S.pag = null; vista(); calcula(true); $('main').scrollTop = 0; }
    else if ('repor' in d) { S.fora = []; S.dentro = []; S.so = false; if (!S.quer.length) S.quer = ['vintage']; controlos(); calcula(true); }
  });
}

// Endereco de cada vista, so com letras, algarismos e hifens: #lojas, #loja-ID, #sobre e
// #trajeto---TIPOS---ORCAMENTO---PARTIDA---DIA---HHMM---PARAGENS---KM*10---LOJAS (itens separados por --)
const PAGS = ['trajetos', 'sobre', 'privacidade'];
const aqui = () => S.sel ? 'loja-' + S.sel : S.pag === 'lojas' ? 'zonas' : S.pag || (S.vista === 'trajeto' && S.lig || S.vista);
let escrito = '';
function marcaEndereco() { const h = aqui(); if (h === escrito || !escrito && h === 'trajeto') { escrito = h; return; } const troca = h.startsWith('trajeto') && escrito.startsWith('trajeto'); escrito = h; try { if (location.hash !== '#' + h) troca ? location.replace('#' + h) : location.hash = h; } catch {} } // o mesmo trajeto com outro endereco nao cria um passo no botao de voltar
function endRota() {
  const p = inicio(), ini = Object.hasOwn(INI, S.ini) ? S.ini : `p${Math.round(-p[0] * 1e5)}x${Math.round(p[1] * 1e5)}`;
  return ['trajeto', S.quer.join('--'), S.orc, ini, S.dia, S.hora.replace(':', ''), S.max, Math.round(S.km * 10), rota.paragens.map(x => x.l.id).join('--')].join('---');
}
function leRota(h) {
  const [, quer, orc, ini, dia, hora, max, km, ids] = h.split('---'), n = (v, a, b, d) => v !== '' && +v >= a && +v <= b ? +v : d, p = /^p(\d+)x(\d+)$/.exec(ini || '');
  S.quer = (quer || '').split('--').filter(k => Object.hasOwn(TAGS, k)); S.orc = n(orc, 10, 300, S.orc); S.dia = n(dia, 0, 6, S.dia); S.max = n(max, 2, 8, S.max); S.km = n(km, 10, 100, S.km * 10) / 10;
  if (/^([01]\d|2[0-3])[0-5]\d$/.test(hora || '')) S.hora = hora.slice(0, 2) + ':' + hora.slice(2);
  if (Object.hasOwn(INI, ini || '')) S.ini = ini; else if (p) { S.ini = 'mapa'; S.pt = [-p[1] / 1e5, p[2] / 1e5]; }
  S.zona = null; S.fora = []; S.dentro = (ids || '').split('--').filter(i => lojas.some(l => l.id === i)).slice(0, 10); S.so = S.dentro.length > 0;
  if (!S.quer.length && !S.so) S.quer = ['vintage']; S.cat = Math.max(0, CATEGORIAS.findIndex(c => c.tipos[S.quer[0]]));
}
function leEndereco(h) {
  S.sel = null; S.pag = null;
  if (h.startsWith('trajeto---')) { S.vista = 'trajeto'; leRota(h); S.lig = h; return true; } if (h === 'trajeto') S.lig = null;
  const l = h.startsWith('loja-') && lojas.find(l => l.id === h.slice(5));
  if (l) { S.sel = l.id; if (!['trajeto', 'lojas', 'promocoes'].includes(S.vista)) S.vista = 'lojas'; } else if (['lojas', 'promocoes'].includes(h)) S.vista = h; else if (PAGS.includes(h)) S.pag = h; else if (h === 'zonas') S.pag = 'lojas'; else S.vista = 'trajeto';
  return false;
}
function vaiPara(h) { h = h.replace(/^#/, ''); const r = leEndereco(h); escrito = h; try { if (location.hash !== '#' + h) location.hash = h; } catch {} controlos(); if (S.pag) abrePagina(S.pag); else vista(); if (r) calcula(true, true); $('main').scrollTop = 0; if (S.sel) abre(S.sel); }
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== escrito && lojas.length) vaiPara(h || 'trajeto'); });
// As paginas de texto abrem dentro do painel, sem sair do mapa
async function abrePagina(p) {
  S.sel = null; S.pag = p; fechaDesenho(); pedeMapa(false); vista();
  try {
    const r = await fetch(pagina(p)); if (!r.ok) throw Error(r.status);
    const d = new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('main'); if (S.pag !== p) return;
    d.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
    $('vx').innerHTML = `<button class="txt" data-voltar>${t('← Voltar')}</button>` + d.innerHTML; $('main').scrollTop = 0;
  } catch (e) { console.error(e); $('vx').innerHTML = `<button class="txt" data-voltar>${t('← Voltar')}</button><p>${t('Não foi possível carregar os dados. Recarrega a página.')}</p>`; }
}
const coracao = id => `<button type="button" class="cor" data-guarda="${id}" aria-pressed="${S.guardadas.includes(id)}" aria-label="${t('Guardar loja')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6.200-8.500 11.200-8.500 11.200z"/></svg></button>`.replace(/(\.\d)00/g, '$1');
async function partilha(b, h) {
  const url = (CONFIG.base || location.href.split('#')[0]) + '#' + h, antes = b.textContent;
  try { await navigator.clipboard.writeText(url); b.textContent = t('Ligação copiada'); setTimeout(() => { if (b.isConnected) b.textContent = antes; }, 2500); }
  catch { let i = b.parentNode.querySelector('.lig'); if (!i) { i = document.createElement('input'); i.className = 'lig'; i.readOnly = true; i.setAttribute('aria-label', antes); b.after(i); } i.value = url; i.focus(); i.select(); }
}
// Ultimas escolhas e lojas guardadas, so neste navegador
function lembra() { if (!S.so && S.quer.length) guarda('escolhas', JSON.stringify({ quer: S.quer, orc: S.orc, ini: Object.hasOwn(INI, S.ini) ? S.ini : 'baixa', max: S.max, km: S.km })); }
function relembra() {
  const le = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, e = le('escolhas', {}), g = le('guardadas', []);
  if (Array.isArray(g)) S.guardadas = g.filter(x => typeof x === 'string');
  const q = Array.isArray(e?.quer) ? e.quer.filter(k => Object.hasOwn(TAGS, k)) : []; if (q.length) S.quer = q;
  if (Object.hasOwn(INI, e?.ini || '')) S.ini = e.ini; if (e?.orc >= 10 && e.orc <= 300) S.orc = +e.orc; if ([2, 3, 4, 5, 6, 8].includes(e?.max)) S.max = e.max; if (e?.km >= 1 && e.km <= 10) S.km = +e.km;
  S.cat = Math.max(0, CATEGORIAS.findIndex(c => c.tipos[S.quer[0]]));
}
async function arranca() {
  let l = new URLSearchParams(location.search).get('l'); if (!Object.hasOwn(LINGUAS, l || '')) try { l = localStorage.getItem('lingua'); } catch { l = null; }
  relembra(); saida(); tema();
  eventos(); idioma(l || navigator.language.slice(0, 2));
  try {
    lojas = await (await fetch('lojas.json')).json(); const hoje = agora().data;
    for (const l of lojas) if (l.fe) { if (l.fe >= hoje) l.h = DIAS.map(() => null); else l.av = ''; } // fe: fechada para ferias ate esse dia
    S.guardadas = S.guardadas.filter(i => lojas.some(l => l.id === i));
    if (location.hash.length > 1) { escrito = location.hash.slice(1); leEndereco(escrito); } controlos(); chegada($('want')); if (S.pag) abrePagina(S.pag); else vista();
    fetch('promocoes.json').then(r => r.ok ? r.json() : null).catch(() => null).then(dados => { Promocoes.liga({ lojas, lingua: () => lingua, dados }); vista(); });
    let n = 0; // o mapa vem em duas partes: ha alojamentos que nao aceitam ficheiros com mais de 5 MB
    const parte = async f => { const rd = (await fetch(f)).body.getReader(), pedacos = [];
      for (;;) { const { done, value } = await rd.read(); if (done) break; pedacos.push(value); n += value.length; $('wait').textContent = `${t('A carregar o mapa…')} ${(n / 1e6).toFixed(1).replace('.', virgula())} MB`; }
      return JSON.parse(await new Blob(pedacos).text()); };
    const por = {}; for (const [k, v] of (await Promise.all([parte('mapa-1.json'), parte('mapa-2.json')])).flat()) (por[k] ??= []).push(v);
    rede = new Rede(por.e); if (por.d) rede.prontas(...por.d[0]); calcula(true, true);
    const pol = a => fc((a || []).map(p => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: p.map(x => descodifica(x)) } })));
    dados = { agua: pol(por.w), verde: pol(por.p), vias: fc([0, 1, 2].flatMap(k => (por[k] || []).map(x => lin(descodifica(x), { k })))), ruas: fc(rede.a.filter(e => !e.morta).map(e => lin(e.g, { k: e.k }))), nomes: fc(por.n.map(x => lin(descodifica(x, 2), { n: x[0], k: x[1] }))) };
    try { fazMapa(); pintaPinos(); } catch (e) { console.error(e); $('wait').textContent = t('Este navegador não consegue mostrar o mapa. O trajeto continua disponível.'); }
  } catch (e) { console.error(e); $('wait').textContent = t('Não foi possível carregar os dados. Recarrega a página.'); }
}
arranca();
}
