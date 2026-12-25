// Erzeugt spiel.html: eine einzige Datei ohne Netzwerkzugriffe.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
const font = async (pkg, file) => (await readFile(new URL(`node_modules/@fontsource/${pkg}/files/${file}.woff2`, import.meta.url))).toString('base64');
const AR = 'U+0600-06FF,U+0750-077F,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF', LA = 'U+0000-00FF,U+2000-206F,U+2190-2193,U+20AC,U+2122';
const faces = [];
for (const [name, pkg, w] of [['Lalezar', 'lalezar', [400]], ['Baloo Bhaijaan 2', 'baloo-bhaijaan-2', [500, 700]]]) for (const x of w) for (const [sub, range] of [['latin', LA], ['arabic', AR]])
  faces.push(`@font-face{font-family:"${name}";font-weight:${x === 500 ? '400 599' : x === 700 ? '600 800' : 400};font-display:block;unicode-range:${range};src:url(data:font/woff2;base64,${await font(pkg, `${pkg}-${sub}-${x}-normal`)}) format("woff2")}`);
const js = await build({ entryPoints: [new URL('src/main.js', import.meta.url).pathname], bundle: true, minify: true, format: 'esm', target: ['safari16', 'chrome110', 'firefox115'], write: false, legalComments: 'none' });
const css = await build({ stdin: { contents: await readFile(new URL('src/style.css', import.meta.url), 'utf8'), loader: 'css' }, minify: true, write: false });
const html = (await readFile(new URL('src/index.html', import.meta.url), 'utf8'))
  .replace('/*CSS*/', () => faces.join('') + css.outputFiles[0].text).replace('/*JS*/', () => js.outputFiles[0].text.replaceAll('</script', '<\\/script'));
await writeFile(new URL('spiel.html', import.meta.url), html);
console.log('spiel.html', Math.round(html.length / 1024), 'KB');
