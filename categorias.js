// Categorias e tipos do site. Este e o unico sitio a mudar para juntar mais:
//  1. acrescenta aqui um tipo, ou uma categoria inteira, com o nome, uma cor que se leia com texto branco e um desenho (tracos SVG em 24x24)
//     (e, se quiseres, o desenho grande em PECAS)
//  2. acrescenta a traducao do nome em idiomas-site.js
//  3. poe a chave do tipo nas lojas (t: confirmado, e: estimativa) em lojas.json
// orcamento: false quer dizer que os precos dessa categoria nao entram nas contas do trajeto.
// Um tipo que ainda nenhuma loja tem nao aparece nos filtros, so no formulario de sugestoes.
const CATEGORIAS = [
  { nome: 'Roupa', orcamento: true, tipos: {
    calcas: ['Calças', '#2f6fb0', 'M7 3h10l1.5 18h-5L12 10l-1.5 11h-5zM6.8 6.5h10.4'],
    sweats: ['Sweats', '#cf3a6b', 'M8.5 4C8.5 9 15.5 9 15.5 4L19 6l3 9-3 1-2-4v9H7v-9l-2 4-3-1 3-9zM9.5 15.5h5l1 3h-7z'],
    vintage: ['Vintage', '#a8611a', 'M3 14a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M14 14a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M10 13.5c1-1.2 3-1.2 4 0M3 13l2-6M21 13l-2-6'],
    desporto: ['Desporto', '#1f8050', 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3v18M6 5.3c3.6 3.6 3.6 9.8 0 13.4M18 5.3c-3.6 3.6-3.6 9.8 0 13.4'],
    streetwear: ['Streetwear', '#7a55d6', 'M3 15.5C3 9.5 6.5 6 11 6s7.5 3.5 7.5 8.5c2 .2 3.5 1.2 4 3-4-1.5-7-2-10-2zM11 6V4.5M11 6c-2.5 2-3.5 5-3.5 9.5'],
    casacos: ['Casacos', '#6d7430', 'M9 3l3 4 3-4 4 2 3 10-3 1-2-4v9H7v-9l-2 4-3-1L5 5zM12 7v14M9.5 14v3M14.5 14v3'],
    vestidos: ['Vestidos', '#b341b5', 'M9 3v4l-1 4-4 10h16l-4-10-1-4V3M9 6c2 2 4 2 6 0M8 11h8'],
    basicos: ['Básicos', '#66727f', 'M8.5 4C9 7.5 15 7.5 15.5 4L22 7.5l-2.2 4.2L17 10.5V20H7v-9.5l-2.8 1.2L2 7.5z'],
    marcas: ['Marcas de luxo', '#8a6d12', 'M7 4h10l4 5-9 11L3 9zM3 9h18M9 9l3 11 3-11-3-5z'],
    calcado: ['Calçado', '#c2491f', 'M3 8v10h19v-2.5c0-2-2.5-2.3-4.5-3L12.5 8l-2 1.5C8 11 5 10.5 3 8zM3 15h19M13.5 12.5l1.5-1.8'],
    acessorios: ['Acessórios', '#147c8a', 'M5 9h14l1.5 11h-17zM8.5 12V7a3.5 3.5 0 0 1 7 0v5'],
    crianca: ['Criança', '#d03a3a', 'M5 14a7 6.5 0 1 0 14 0 7 6.5 0 1 0-14 0M7.3 9A2.7 2.7 0 1 1 9.7 7.5M16.7 9a2.7 2.7 0 1 0-2.4-1.5M9.5 13v.1M14.5 13v.1M10.5 16.5c1 .8 2 .8 3 0'],
  } },
  { nome: 'Casa e livros', orcamento: false, tipos: {
    moveis: ['Móveis', '#7a4a33', 'M6 11V7.5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3V11M3 12.5a2 2 0 0 1 4 0V15h10v-2.5a2 2 0 0 1 4 0V19H3zM6 19v2M18 19v2'],
    casa: ['Decoração', '#a63d5e', 'M8.5 3h7L19 12H5zM12 12v8M8 20.5h8'],
    'livros-discos': ['Livros e discos', '#3b5b8c', 'M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2zM12 6.5v14'],
  } },
];
const TIPOS = CATEGORIAS.flatMap(c => Object.entries(c.tipos));
const TAGS = Object.fromEntries(TIPOS.map(([k, v]) => [k, v[0]])), CORES = Object.fromEntries(TIPOS.map(([k, v]) => [k, v[1]]));
const DESENHOS = Object.fromEntries(TIPOS.map(([k, v]) => [k, v[2]]));
const desenho = k => `<svg class="d" viewBox="0 0 24 24" aria-hidden="true"><path d="${DESENHOS[k]}"/></svg>`;
// Desenho maior de cada tipo, pendurado no fio (64x64, o fio passa em cima ao meio): cor, sombra, tracos e o que o segura. Sem isto, usa-se o desenho pequeno
const PECAS = {
  calcas: ['M20 16h24l3 46H35.5L32 33l-3.5 29H17z', 'M20 16h24l.5 6h-25z', 'M32 22v11M25 22c0 4-2 6-5 6.5M39 22c0 4 2 6 5 6.5', 'M32 14v-4c3-.6 4.5-2.4 4.5-4.800a4.5 4.5 0 0 0-9 0M20 15h24'],
  sweats: ['M24 14c2 5 14 5 16 0l9 5 7 26-7 2-4-12v26H19V35l-4 12-7-2 7-26z', 'M24 14c-2 8 4 13 8 13s10-5 8-13c-2 5-14 5-16 0z', 'M25 45h14l3 9H22zM29 28v7M35 28v7', 'M32 14v-4c3-.6 4.5-2.4 4.5-4.800a4.5 4.5 0 0 0-9 0'],
  vintage: ['M8 40a11 11 0 1 0 22 0 11 11 0 1 0-22 0M34 40a11 11 0 1 0 22 0 11 11 0 1 0-22 0', 'M12 40a7 7 0 1 0 14 0 7 7 0 1 0-14 0M38 40a7 7 0 1 0 14 0 7 7 0 1 0-14 0', 'M29 38c2-2 4-2 6 0', 'M9 37L32 3l23 34'],
  desporto: ['M14 43a18 18 0 1 0 36 0 18 18 0 1 0-36 0', '', 'M14 43h36M32 25v36M20 30c7 7 7 19 0 26M44 30c-7 7-7 19 0 26', 'M32 3v22M24 27l8-14 8 14'],
  streetwear: ['M11 46C11 30 20 22 31 22s20 8 20 24z', 'M11 45h40c7 1 10 4 11 9-13-4-30-5-51-4z', 'M31 22c-6 6-8 14-8 23M31 22c6 6 8 14 8 23', 'M31 22L32 3'],
  casacos: ['M25 14l7 9 7-9 9 4 8 28-7 2-4-12v26H19V36l-4 12-7-2 8-28z', 'M25 14l7 9-5 13-7-20zM39 14l-7 9 5 13 7-20z', 'M32 24v38M25 46v7M39 46v7', 'M32 14v-4c3-.6 4.5-2.4 4.5-4.800a4.5 4.5 0 0 0-9 0'],
  vestidos: ['M25 14v5l-2 12-13 31h44L41 31l-2-12v-5c-2 6-12 6-14 0z', 'M23 30h18l1 4.5H22z', 'M26 37l-5 22M32 37v22M38 37l5 22', 'M32 14v-4c3-.6 4.5-2.4 4.5-4.800a4.5 4.5 0 0 0-9 0'],
  basicos: ['M23 14c2 7 16 7 18 0l15 8-5 12-6-3v30H19V31l-6 3-5-12z', 'M23 14c2 7 16 7 18 0l3 1.6c-3 9.5-21 9.5-24 0z', '', 'M32 14v-4c3-.6 4.5-2.4 4.5-4.800a4.5 4.5 0 0 0-9 0'],
  marcas: ['M20 22h24l10 12-22 27L10 34z', 'M25 34h14l-7 27z', 'M10 34h44M25 34l7-12 7 12', 'M32 3v19'],
  calcado: ['M10 30c3 5 9 5 13 2l4-3 12 12c6 2 15 3 15 11v3H10z', 'M10 52h44v4a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z', 'M29 38l5-5M34 43l5-5', 'M26 30L32 3'],
  acessorios: ['M14 30h36l4 31H10z', 'M14 30h36l1.4 11H12.6z', 'M29 41h6v5h-6zM22 30c0-22 20-22 20 0', 'M32 14v-4c3-.6 4.5-2.4 4.5-4.800a4.5 4.5 0 0 0-9 0'],
  crianca: ['M15 30a7 7 0 1 1 11-6c4-1.5 8-1.5 12 0a7 7 0 1 1 11 6c2 3 3 7 3 11 0 11-9 19-20 19s-20-8-20-19c0-4 1-8 3-11z', 'M24 49a8 6 0 1 0 16 0 8 6 0 1 0-16 0', 'M24 39v.1M40 39v.1M30 47h4M32 47v4', 'M32 3v20'],
  moveis: ['M18 38V27a7 7 0 0 1 7-7h14a7 7 0 0 1 7 7v11M10 40a5 5 0 0 1 10 0v5h24v-5a5 5 0 0 1 10 0v16H10z', 'M20 45h24v6H20z', 'M15 56v5M49 56v5', 'M24 20L32 3l8 17'],
  casa: ['M24 20h16l11 24H13z', 'M25 44a7 7 0 0 0 14 0z', 'M20 37h24', 'M32 3v17'],
  'livros-discos': ['M32 27c-5-4-12-5-22-5v32c10 0 17 1 22 5 5-4 12-5 22-5V22c-10 0-17 1-22 5z', 'M32 27c5-4 12-5 22-5v32c-10 0-17 1-22 5z', 'M32 27v32M16 30c4 0 7 .5 10 2M16 38c4 0 7 .5 10 2', 'M20 22L32 3l12 19'],
};
const peca = k => PECAS[k] ? `<svg class="p" viewBox="0 0 64 64" aria-hidden="true">${['g', 'f', 's', 'l'].map((c, i) => { const d = PECAS[k][[3, 0, 1, 2][i]]; return d ? `<path class="${c}" d="${d}"/>` : ''; }).join('')}</svg>` : desenho(k);
const LIVRES = CATEGORIAS.filter(c => !c.orcamento).flatMap(c => Object.keys(c.tipos)); // tipos fora do orcamento
