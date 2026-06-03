#!/usr/bin/env node
/**
 * Generates PWA icons from favicon.svg. Run: node scripts/generate-icons.mjs
 * Requires: npm install sharp (dev)
 */
import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = join(__dirname, '..', 'public')

async function main() {
  let sharp
  try {
    sharp = (await import('sharp')).default
  } catch {
    console.log('Install sharp to generate PNG icons: npm i -D sharp && node scripts/generate-icons.mjs')
    process.exit(0)
  }

  const svg = readFileSync(join(publicDir, 'favicon.svg'))

  for (const size of [192, 512]) {
    const buf = await sharp(svg).resize(size, size).png().toBuffer()
    writeFileSync(join(publicDir, `pwa-${size}x${size}.png`), buf)
    console.log(`Created pwa-${size}x${size}.png`)
  }
}

main()
