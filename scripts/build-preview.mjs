// Gera um único preview.html (prévia web) a partir de dist/: JS e fontes embutidos, sem arquivos externos.
// Uso: npm run export:web && node scripts/build-preview.mjs
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const src = html.match(/<script src="([^"]+)" defer><\/script>/)[1];
let js = fs.readFileSync(path.join(dist, src), 'utf8');

const mime = { '.ttf': 'font/ttf', '.png': 'image/png' };
js = js.replace(/"\/assets\/[^"]+\.(ttf|png)"/g, (m) => {
  const file = path.join(dist, m.slice(1, -1));
  if (!fs.existsSync(file)) return m;
  return `"data:${mime[path.extname(file)]};base64,${fs.readFileSync(file).toString('base64')}"`;
});

const safeJs = js.replace(/<\/script/gi, '<\\/script');
html = html
  .replace('<html lang="en">', '<html lang="pt-BR">')
  .replace(/<link rel="icon"[^>]*>/, '<style>body{background:#E9DFD3}#root{max-width:430px;margin:0 auto;box-shadow:0 0 40px rgba(0,0,0,.12)}</style>')
  .replace('<title>Amena</title>', '<title>Amena · prévia do app</title>\n    <meta name="claude:search" content="Prévia navegável do app de bem-estar Amena: cadastro, check-in diário, planta do dia, tela Hoje, respiração guiada e tela de ajuda. Visual de app de celular em tons de quintal pela manhã e noite serena." />')
  .replace(/<script src="[^"]+" defer><\/script>/, () => `<script>${safeJs}</script>`);
fs.writeFileSync(path.join(dist, 'preview.html'), html);
console.log('dist/preview.html', (html.length / 1e6).toFixed(2), 'MB');
