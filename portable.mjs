// Optional single HTML package for offline demonstrations, including attributions.
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
const read = (name) => fs.readFileSync(name, 'utf8')
const licenses = [
  'docs/THIRD_PARTY.txt',
  'assets/fonts/GUST-FONT-LICENSE.txt',
  'assets/fonts/README-TeX-Gyre-Pagella.txt',
  'assets/fonts/MANIFEST-TeX-Gyre-Pagella.txt',
  'assets/fonts/OFL-Sans.txt',
  'assets/fonts/OFL-Serif.txt',
]
  .map(read)
  .join('\n')
const js = read('island.js').replace(/<\/script/gi, '<\\/script')
const hash = createHash('sha256').update(js).digest('base64')
const css = read('island.css').replaceAll('.webp)', '.png)').replace(
  /url\(['"]?(assets\/\w+.png)['"]?\)/g,
  (_, img) =>
    'url(data:image/png;base64,' +
    fs.readFileSync(img).toString('base64') +
    ')',
)
if (css.includes('assets/')) throw Error('unbundled image')
const page = read('index.html')
  .replace('connect-src', "script-src 'sha256-" + hash + "'; connect-src")
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(
    '<script src="./island.js"></script>',
    () =>
      '<script>' +
      js +
      '</script><pre hidden>' +
      licenses.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</pre>',
  )
fs.writeFileSync(path.resolve(process.argv[2] || 'Island-Offline.html'), page)
