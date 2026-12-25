// Erzeugt je Besetzung eine einzige Datei ohne Netzwerkzugriffe (src/cast.js).
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { CASTS } from './src/cast.js';
const font = async (pkg, file) => (await readFile(new URL(`node_modules/@fontsource/${pkg}/files/${file}.woff2`, import.meta.url))).toString('base64');
const AR = 'U+0600-06FF,U+0750-077F,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF', LA = 'U+0000-00FF,U+2000-206F,U+2190-2193,U+20AC,U+2122';
const src = (f) => new URL('src/' + f, import.meta.url);
const css = await build({ stdin: { contents: await readFile(src('style.css'), 'utf8'), loader: 'css' }, minify: true, write: false });
for (const [id, cast] of Object.entries(CASTS)) {
  const faces = [], subs = [['latin', LA], ['arabic', AR]].filter(([k]) => k === 'latin' || cast.langs.includes('ar'));
  for (const [name, pkg, w] of [['Lalezar', 'lalezar', [400]], ['Baloo Bhaijaan 2', 'baloo-bhaijaan-2', [500, 700]]]) for (const x of w) for (const [sub, range] of subs)
    faces.push(`@font-face{font-family:"${name}";font-weight:${x === 500 ? '400 599' : x === 700 ? '600 800' : 400};font-display:block;unicode-range:${range};src:url(data:font/woff2;base64,${await font(pkg, `${pkg}-${sub}-${x}-normal`)}) format("woff2")}`);
  const js = await build({ entryPoints: [src('main.js').pathname], define: { __CAST__: JSON.stringify(id) }, bundle: true, minify: true, format: 'esm', target: ['safari16', 'chrome110', 'firefox115'], write: false, legalComments: 'none' });
  const html = (await readFile(src('index.html'), 'utf8')).replace('<!--BESETZUNG-->', cast.both[0].replace('&', '&amp;'))
    .replace(', auf Deutsch, Englisch und Ägyptisch-Arabisch', cast.langs.length > 1 ? '$&' : ', auf Deutsch')
    .replace('/*CSS*/', () => faces.join('') + css.outputFiles[0].text).replace('/*JS*/', () => js.outputFiles[0].text.replaceAll('</script', '<\\/script'));
  await writeFile(new URL(cast.file, import.meta.url), html); console.log(cast.file, Math.round(html.length / 1024), 'KB');
}
