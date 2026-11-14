// Percorre os HTML de dist/ e confere se cada href/src interno aponta para um arquivo que existe.
// Sai com código 1 listando os quebrados. Uso: npm run verificar:links (depois do build).
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const SITE = 'https://maonarodaweb.com.br';

if (!fs.existsSync(DIST)) {
  console.error('Pasta dist/ não encontrada. Rode "npm run build" antes.');
  process.exit(1);
}

function arquivosHtml(pasta) {
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap((item) => {
    const caminho = path.join(pasta, item.name);
    if (item.isDirectory()) return arquivosHtml(caminho);
    return item.name.endsWith('.html') ? [caminho] : [];
  });
}

/** O endereço vira um arquivo de dist/: "/trabalho/" → dist/trabalho/index.html. */
function existe(endereco) {
  const semAncora = endereco.split('#')[0].split('?')[0];
  if (semAncora === '') return true;
  const alvo = path.join(DIST, decodeURIComponent(semAncora));
  if (semAncora.endsWith('/')) return fs.existsSync(path.join(alvo, 'index.html'));
  return fs.existsSync(alvo) || fs.existsSync(path.join(alvo, 'index.html'));
}

const quebrados = [];
let conferidos = 0;
for (const arquivo of arquivosHtml(DIST)) {
  const html = fs.readFileSync(arquivo, 'utf8');
  const pagina = '/' + path.relative(DIST, arquivo).split(path.sep).join('/').replace(/index\.html$/, '');
  for (const [, , endereco] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    let interno = endereco;
    if (interno.startsWith(SITE)) interno = interno.slice(SITE.length) || '/';
    if (!interno.startsWith('/') || interno.startsWith('//')) continue; // externo, âncora, data:, mailto:
    conferidos++;
    if (!existe(interno)) quebrados.push(`${pagina} → ${endereco}`);
  }
}

if (quebrados.length > 0) {
  console.error(`${quebrados.length} link(s) interno(s) quebrado(s):`);
  for (const q of [...new Set(quebrados)]) console.error(`  ${q}`);
  process.exit(1);
}
console.log(`Links internos ok: ${conferidos} conferidos em ${arquivosHtml(DIST).length} páginas.`);
