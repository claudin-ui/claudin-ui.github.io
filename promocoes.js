// Promocoes na Rackhop. Sem dependencias. Ver README.md para juntar ao site.
//   Promocoes.liga({ lojas, lingua: () => 'pt', dados })   dados = conteudo de promocoes.json
//   Promocoes.lista(elemento)   desenha a lista (a acontecer, a chegar, terminadas)
//   Promocoes.selo(idLoja)      etiqueta curta, ou '' se nao houver
//   Promocoes.daLoja(idLoja)    bloco para a ficha da loja, ou ''
//   Promocoes.quantas()         promocoes a acontecer hoje
// Os botoes das lojas levam data-loja="id", como no resto da aplicacao.
globalThis.Promocoes = (() => {
  const IDI = ['pt', 'en', 'fr', 'es', 'de'], LOC = { pt: 'pt-PT', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', de: 'de-DE' };
  const T = {
    titulo: ['Promoções', 'Sales', 'Promotions', 'Promociones', 'Aktionen'],
    agora: ['A acontecer', 'On now', 'En ce moment', 'Ahora mismo', 'Jetzt'],
    breve: ['A chegar', 'Coming up', 'À venir', 'Próximamente', 'Demnächst'],
    fim: ['Terminaram há pouco', 'Recently ended', 'Terminées récemment', 'Terminadas hace poco', 'Kürzlich beendet'],
    nada: ['Hoje não encontrámos promoções anunciadas. Voltamos a procurar várias vezes por dia.', 'We found no announced sales today. We look again several times a day.', 'Aucune promotion annoncée aujourd’hui. Nous cherchons plusieurs fois par jour.', 'Hoy no hemos encontrado promociones anunciadas. Volvemos a buscar varias veces al día.', 'Heute haben wir keine angekündigten Aktionen gefunden. Wir suchen mehrmals täglich.'],
    erro: ['Não conseguimos carregar as promoções. Tenta outra vez daqui a pouco.', 'We couldn’t load the sales. Try again in a moment.', 'Impossible de charger les promotions. Réessaie dans un instant.', 'No hemos podido cargar las promociones. Inténtalo de nuevo en un momento.', 'Die Aktionen konnten nicht geladen werden. Versuch es gleich noch einmal.'],
    aviso: ['Recolhidas automaticamente dos anúncios das lojas e da imprensa. Confirma no anúncio antes de ires.', 'Collected automatically from shop announcements and the press. Check the announcement before you go.', 'Recueillies automatiquement dans les annonces des boutiques et la presse. Vérifie l’annonce avant d’y aller.', 'Recogidas automáticamente de los anuncios de las tiendas y la prensa. Confirma en el anuncio antes de ir.', 'Automatisch aus Ankündigungen der Läden und der Presse gesammelt. Prüf die Ankündigung, bevor du losgehst.'],
    visto: ['Última procura: {d}', 'Last checked: {d}', 'Dernière recherche : {d}', 'Última búsqueda: {d}', 'Zuletzt geprüft: {d}'],
    tudo: ['Tudo a {v}', 'All {v}', 'Tout à {v}', 'Todo a {v}', 'Alles {v}'],
    leve: ['Leve {a}, pague {b}', '{a} for {b}', '{a} pour {b}', '{a} por {b}', '{a} für {b}'],
    geral: ['Promoção', 'Sale', 'Promo', 'Promoción', 'Aktion'],
    ate: ['Até {v}', 'Up to {v}', 'Jusqu’à {v}', 'Hasta {v}', 'Bis {v}'],
    varios: ['O desconto muda ao longo da campanha: {l}.', 'The discount changes during the sale: {l}.', 'La remise change pendant l’opération : {l}.', 'El descuento cambia durante la campaña: {l}.', 'Der Rabatt ändert sich während der Aktion: {l}.'],
    condicao: ['Tem condições. Vê no anúncio.', 'Conditions apply. See the announcement.', 'Sous conditions. Voir l’annonce.', 'Tiene condiciones. Míralas en el anuncio.', 'Es gelten Bedingungen. Siehe Ankündigung.'],
    entre: ['De {a} a {b}', '{a} to {b}', 'Du {a} au {b}', 'Del {a} al {b}', '{a} bis {b}'],
    ateDia: ['Até {b}', 'Until {b}', 'Jusqu’au {b}', 'Hasta el {b}', 'Bis {b}'],
    desde: ['A partir de {a}', 'From {a}', 'À partir du {a}', 'Desde el {a}', 'Ab {a}'],
    dia: ['Só {a}', '{a} only', 'Le {a} seulement', 'Solo el {a}', 'Nur {a}'],
    hoje: ['Último dia', 'Last day', 'Dernier jour', 'Último día', 'Letzter Tag'],
    sem: ['Sem data de fim. Anunciado a {a}', 'No end date given. Announced {a}', 'Sans date de fin. Annoncé le {a}', 'Sin fecha de fin. Anunciado el {a}', 'Ohne Enddatum. Angekündigt am {a}'],
    site: ['Sem data de fim. Vista no site da loja', 'No end date given. Seen on the shop’s website', 'Sans date de fin. Vue sur le site de la boutique', 'Sin fecha de fin. Vista en la web de la tienda', 'Ohne Enddatum. Auf der Website des Ladens gesehen'],
    rede: ['{n} lojas na nossa lista. Confirma se a tua participa.', '{n} shops on our list. Check that yours takes part.', '{n} boutiques dans notre liste. Vérifie que la tienne participe.', '{n} tiendas en nuestra lista. Confirma si la tuya participa.', '{n} Läden auf unserer Liste. Prüf, ob deiner mitmacht.'],
    ver: ['Ver o anúncio ({n})', 'See the announcement ({n})', 'Voir l’annonce ({n})', 'Ver el anuncio ({n})', 'Zur Ankündigung ({n})'],
    tambem: ['Também em {n}', 'Also on {n}', 'Aussi sur {n}', 'También en {n}', 'Auch bei {n}'],
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  let lojas = [], qual = () => 'pt', dados = null, falhou = false;
  const li = () => Math.max(0, IDI.indexOf(qual()));
  const t = (k, v = {}) => T[k][li()].replace(/\{(\w+)\}/g, (_, n) => v[n]);
  const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const data = s => new Date(s + 'T12:00:00Z').toLocaleDateString(LOC[IDI[li()]], { day: 'numeric', month: 'short', timeZone: 'Europe/Lisbon' });
  const DATA = /^\d{4}-\d\d-\d\d$/;
  const preco = v => { const n = Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', IDI[li()] === 'en' ? '.' : ','); return IDI[li()] === 'en' ? '€' + n : n + '\u00a0€'; };
  const oferta = o => o.tipo === 'pct' ? '−' + Number(o.valor) + '%' : o.tipo === 'preco' ? t('tudo', { v: preco(Number(o.valor)) }) : o.tipo === 'leve' ? t('leve', { a: String(o.valor).split('x')[0], b: String(o.valor).split('x')[1] }) : t('geral');
  // A etiqueta grande: se houver varios descontos nao promete o maior como se fosse certo
  const grande = p => { const pc = p.ofertas.filter(o => o.tipo === 'pct').map(o => o.valor), pr = p.ofertas.filter(o => o.tipo === 'preco'); return p.ofertas.length === 1 ? oferta(p.ofertas[0]) : pr.length ? t('geral') : pc.length === p.ofertas.length ? t('ate', { v: '−' + Math.max(...pc) + '%' }) : t('geral'); };
  const boa = p => p && Array.isArray(p.lojas) && Array.isArray(p.ofertas) && p.ofertas.length && DATA.test(p.ate) && DATA.test(p.anunciado) && /^https:\/\//.test(p.link) && (!p.inicio || DATA.test(p.inicio)) && (!p.fim || DATA.test(p.fim));
  const estado = p => { const h = hoje(); return p.ate < h ? 'fim' : p.inicio && p.inicio > h ? 'breve' : 'agora'; };
  const todas = () => (dados?.promocoes || []).filter(boa).map(p => ({ ...p, sitios: lojas.filter(l => p.lojas.includes(l.id)) })).filter(p => p.sitios.length);
  const quando = p => p.fim === hoje() && estado(p) === 'agora' ? t('hoje') : p.inicio && p.fim ? p.inicio === p.fim ? t('dia', { a: data(p.inicio) }) : t('entre', { a: data(p.inicio), b: data(p.fim) }) : p.fim ? t('ateDia', { b: data(p.fim) }) : p.inicio && p.inicio > hoje() ? t('desde', { a: data(p.inicio) }) : p.onde === 'site' ? t('site') : t('sem', { a: data(p.anunciado) });
  const valor = o => o.tipo === 'pct' ? 100 - o.valor : o.tipo === 'preco' ? 1000 - o.valor : 2000;
  const miolo = p => {
    const varios = p.ofertas.length > 1 ? `<p>${esc(t('varios', { l: [...p.ofertas].sort((a, b) => (a.tipo === 'pct' ? a.valor : valor(a)) - (b.tipo === 'pct' ? b.valor : valor(b))).map(oferta).join(', ') }))}</p>` : '';
    return `${varios}${p.condicao ? `<p>${esc(t('condicao'))}</p>` : ''}<p class="pr-fontes"><a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(t('ver', { n: p.nome }))}</a>${(p.tambem || []).filter(x => /^https:\/\//.test(x.link)).map(x => `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(t('tambem', { n: x.nome }))}</a>`).join('')}</p>`;
  };
  // Uma rede com varias lojas mostra o nome comum; cada loja abre a sua ficha
  const comum = s => { const n = [...new Set(s.map(l => l.n))]; if (n.length === 1) return n[0]; let c = n[0]; while (c && !n.every(x => x.startsWith(c))) c = c.slice(0, -1); return c.replace(/[\s(]+$/, '') || n.slice(0, 2).join(', '); };
  const cartao = p => {
    const s = p.sitios, um = s.length === 1;
    return `<li class="pr pr-${estado(p)}"><span class="pr-tag"><b>${esc(grande(p))}</b></span><div><${um ? `button type="button" class="loja" data-loja="${esc(s[0].id)}"` : 'div class="loja"'}><strong>${esc(comum(s))}</strong><small>${esc(um ? [s[0].m, s[0].z].filter(Boolean).join(', ') : t('rede', { n: s.length }))}</small></${um ? 'button' : 'div'}><p class="pr-quando">${esc(quando(p))}</p>${miolo(p)}</div></li>`;
  };
  const CSS = `.pr-lista{list-style:none;margin:0 0 8px;padding:0}.pr{display:grid;grid-template-columns:112px minmax(0,1fr);gap:4px 16px;padding:18px 0;border-top:1px solid var(--line)}.pr>div{min-width:0}
.pr-tag{align-self:start;position:relative;display:grid;place-items:center;min-height:92px;padding:26px 8px 12px;background:var(--tag,#ffd94d);color:#15161c;text-align:center;border-radius:4px 4px 10px 10px;clip-path:polygon(22% 0,78% 0,100% 20px,100% 100%,0 100%,0 20px);transform:rotate(-2deg)}
.pr-tag::before{content:"";position:absolute;top:8px;left:50%;width:11px;height:11px;margin-left:-5.5px;border-radius:50%;background:var(--bg)}
.pr-tag b{font-size:19px;line-height:1.05;letter-spacing:-.03em;font-weight:700;max-width:100%;overflow-wrap:anywhere}.pr-fim .pr-tag{background:var(--fill);color:var(--soft)}
.pr p{margin:4px 0 0;font-size:15px}.pr .pr-quando{font-weight:600}.pr-fontes{display:flex;flex-wrap:wrap;gap:0 18px}.pr-fontes a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;color:var(--cor)}
.pr-selo{display:inline-block;background:var(--tag,#ffd94d);color:#15161c;font-size:13px;font-weight:700;border-radius:4px;padding:2px 8px;margin-top:4px}.pr-bloco{border-left:4px solid var(--tag,#ffd94d);padding-left:14px;margin:16px 0}.pr-bloco p{margin:2px 0;font-size:15px}.pr-bloco strong{font-size:18px}`;
  const estilo = () => { if (!document.getElementById('pr-css')) { const e = document.createElement('style'); e.id = 'pr-css'; e.textContent = CSS; document.head.append(e); } };
  return {
    liga(o) { lojas = o.lojas; qual = o.lingua || qual; dados = o.dados || null; falhou = !o.dados; estilo(); },
    quantas: () => todas().filter(p => estado(p) === 'agora').length,
    titulo: () => t('titulo'),
    selo(id) { const p = todas().find(p => p.lojas.includes(id) && estado(p) === 'agora'); return p ? `<span class="pr-selo">${esc(grande(p))}</span>` : ''; },
    daLoja(id) { return todas().filter(p => p.lojas.includes(id) && estado(p) !== 'fim').map(p => `<div class="pr-bloco"><strong>${esc(grande(p))}</strong><p>${esc(quando(p))}</p>${p.sitios.length > 1 ? `<p>${esc(t('rede', { n: p.sitios.length }))}</p>` : ''}${miolo(p)}</div>`).join(''); },
    lista(el) {
      if (falhou) { el.innerHTML = `<h2>${esc(t('titulo'))}</h2><p>${esc(t('erro'))}</p>`; return; }
      const v = todas(), g = k => v.filter(p => estado(p) === k), parte = (k, x) => x.length ? `<h3>${esc(t(k))}</h3><ul class="pr-lista">${x.map(cartao).join('')}</ul>` : '';
      const q = new Date(dados.atualizado);
      el.innerHTML = `<h2>${esc(t('titulo'))}</h2>${g('agora').length ? '' : `<p>${esc(t('nada'))}</p>`}${parte('agora', g('agora'))}${parte('breve', g('breve').sort((a, b) => a.inicio.localeCompare(b.inicio)))}${parte('fim', g('fim').sort((a, b) => b.ate.localeCompare(a.ate)).slice(0, 5))}<small>${esc(t('aviso'))}${isNaN(q) ? '' : ' ' + esc(t('visto', { d: q.toLocaleString(LOC[IDI[li()]], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Lisbon' }) }))}</small>`;
    },
  };
})();
