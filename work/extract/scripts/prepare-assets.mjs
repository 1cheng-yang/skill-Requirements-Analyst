import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const publicDir = path.join(root, 'public')
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'asset-map.json'), 'utf8'))

const sourceDir = process.env.PHOTO_SOURCE_DIR
  ? path.resolve(process.env.PHOTO_SOURCE_DIR)
  : path.resolve(root, '..', '..', '图片、视频存放库')

const variants = [
  { suffix: '-640', width: 640 },
  { suffix: '-1200', width: 1200 },
  { suffix: '', width: 1600 },
]

if (!fs.existsSync(sourceDir)) {
  console.error(`素材目录不存在：${sourceDir}`)
  console.error('可通过环境变量 PHOTO_SOURCE_DIR 指定素材目录。')
  process.exit(1)
}

function resolveTarget(target) {
  return path.join(publicDir, target.replace(/^\//, ''))
}

async function writeVariants(item, targetUrl) {
  const baseDir = item.sourceDir ? path.resolve(item.sourceDir) : sourceDir
  const sourcePath = path.isAbsolute(item.source)
    ? path.resolve(item.source)
    : path.join(baseDir, item.source)
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`素材文件不存在：${sourcePath}`)
  }

  const targetPath = resolveTarget(targetUrl)
  fs.mkdirSync(path.dirname(targetPath), { recursive: true })
  const basePath = targetPath.replace(/\.webp$/, '')
  const input = fs.readFileSync(sourcePath)

  for (const { suffix, width } of variants) {
    await sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toFile(suffix ? `${basePath}${suffix}.webp` : targetPath)
  }
}

async function main() {
  const targets = [
    ...config.assets.map((item) => item.target),
    ...config.hero.map((_, i) => `/gallery/hero/hero-${i + 1}.webp`),
  ]

  for (const target of targets) {
    fs.mkdirSync(path.dirname(resolveTarget(target)), { recursive: true })
  }

  for (const item of config.assets) {
    await writeVariants(item, item.target)
  }

  for (const [index, sourceFile] of config.hero.entries()) {
    await writeVariants({ source: sourceFile }, `/gallery/hero/hero-${index + 1}.webp`)
  }

  const manifest = {
    images: config.hero.map((_, i) => `/gallery/hero/hero-${i + 1}.webp`),
  }
  fs.writeFileSync(
    path.join(publicDir, 'gallery', 'hero', 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  )

  console.log(`已生成 ${targets.length} 组 WebP 资源（640 / 1200 / 1600）`)
  console.log(`素材目录：${sourceDir}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
