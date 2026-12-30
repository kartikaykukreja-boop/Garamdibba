// Turns heavy source photos into web-sized WebP files next to the originals.
// Usage: node scripts/optimize-images.mjs public/gallery/new-dish.jpg [more files…]
// Then import the .webp in src/images.js and delete the original.
// Phone EXIF data (including GPS location) is dropped on the way.
import sharp from 'sharp'
import { stat } from 'node:fs/promises'

const MAX_WIDTH = 2000
const files = process.argv.slice(2)
if (!files.length) {
  console.error('Pass one or more image files.')
  process.exit(1)
}

const kb = (n) => `${Math.round(n / 1024).toLocaleString('en-IN')} KB`

await Promise.all(
  files.map(async (file) => {
    const out = file.replace(/\.(jpe?g|png)$/i, '.webp')
    if (out === file) return console.warn(`skipped ${file}: not a JPEG or PNG`)
    const info = await sharp(file)
      .rotate() // bake in the phone's orientation before EXIF is dropped
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 84, effort: 5 })
      .toFile(out)
    console.log(`${out}  ${info.width}×${info.height}  ${kb((await stat(file)).size)} → ${kb(info.size)}`)
  }),
)
