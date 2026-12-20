import { build } from 'esbuild'
import fs from 'node:fs'
await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  minify: true,
  legalComments: 'eof',
  outfile: 'island.js',
  target: 'es2020',
})
// Embed local font files so that file:// and HTTP use exactly the same typography.
const fonts = [
  ['TeX Gyre Pagella', 400, 'texgyrepagella-regular.otf'],
  ['TeX Gyre Pagella', 700, 'texgyrepagella-bold.otf'],
  ['Island Song', 700, 'IslandSong-Bold.woff2'],
  ['Island Hei', 400, 'IslandHei-Regular.woff2'],
  ['Island Hei', 600, 'IslandHei-Medium.woff2'],
]
const faces = fonts.map(([family, weight, file]) => {
  const bytes = fs.readFileSync('assets/fonts/' + file).toString('base64')
  const type = file.endsWith('.otf') ? 'otf' : 'woff2'
  return (
    "@font-face{font-family:'" +
    family +
    "';font-weight:" +
    weight +
    ';font-display:swap;src:url(data:font/' +
    type +
    ';base64,' +
    bytes +
    ');}'
  )
})
// Use full-resolution WebP assets for the website. The offline builder uses the PNG masters.
const theme = fs.readFileSync('src/theme.css', 'utf8').replace(
  /assets\/(\w+)\.png/g,
  (original, name) => {
    const web = 'assets/' + name + '.webp'
    return fs.existsSync(web) ? web : original
  },
)
fs.writeFileSync(
  'island.css',
  faces.join('\n') + '\n' + theme,
)
