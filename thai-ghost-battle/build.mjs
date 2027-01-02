// รวมทุกอย่างเป็นไฟล์เดียว dist/index.html
import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none' });
const b64 = p => fs.readFileSync(p).toString('base64'), F = (fam, w, sub, rg) => `@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(`node_modules/@fontsource/${fam.toLowerCase().replace(/ /g, '-')}/files/${fam.toLowerCase().replace(/ /g, '-')}-${sub}-${w}-normal.woff2`)}) format("woff2");unicode-range:${rg}}`;
const TH = 'U+0E00-0E7F,U+200C-200D,U+25CC', LA = 'U+0000-00FF,U+2000-206F'; const css = [F('Chonburi', 400, 'thai', TH), F('Chonburi', 400, 'latin', LA), ...[500, 700].flatMap(w => [F('Bai Jamjuree', w, 'thai', TH), F('Bai Jamjuree', w, 'latin', LA)])].join('');
let h = fs.readFileSync('src/index.html', 'utf8'); const img = {}; for (const f of fs.readdirSync('assets')) if (/webp$/.test(f)) img[f.replace('.webp', '')] = 'data:image/webp;base64,' + b64('assets/' + f);
const vox = fs.existsSync('voice/clips') ? fs.readdirSync('voice/clips').filter(f => /mp3$/.test(f)).map(f => f.slice(0, -4)) : [];
h = h.replace('/*FONTS*/', () => css).replace('/*CSS*/', () => fs.readFileSync('src/style.css', 'utf8')).replace('/*IMG*/', () => 'window.IMG=' + JSON.stringify(img) + ';window.VOX=' + JSON.stringify(vox)).replace('/*JS*/', () => r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
fs.rmSync('dist/voice', { recursive: true, force: true }); if (vox.length) fs.cpSync('voice/clips', 'dist/voice', { recursive: true }); fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/index.html', h); console.log('dist/index.html', (h.length / 1024 | 0) + ' KB');
