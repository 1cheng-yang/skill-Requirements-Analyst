export interface ImportedImage {
  id: string
  name: string
  createdAt: number
  blob: Blob
  url: string
}

interface StoredImage {
  id: string
  name: string
  createdAt: number
  blob: Blob
}

const DB_NAME = 'photo-portfolio'
const STORE_NAME = 'imports'
const MAX_EDGE = 1600

let cachedUrls: string[] = []

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('图片解析失败'))
    image.src = src
  })
}

async function toWebpBlob(file: File): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const image = await loadImage(objectUrl)
    const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('无法创建画布')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('图片转换失败'))),
        'image/webp',
        0.82
      )
    })
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function releaseUrls(urls: string[]) {
  urls.forEach((url) => URL.revokeObjectURL(url))
}

export async function saveImportedFiles(files: File[]): Promise<number> {
  const images = files.filter((file) => file.type.startsWith('image/'))
  if (images.length === 0) return 0

  const db = await openDatabase()
  const records: StoredImage[] = []

  for (const file of images) {
    const blob = await toWebpBlob(file)
    records.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      createdAt: Date.now(),
      blob,
    })
  }

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    records.forEach((record) => store.put(record))
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
  db.close()
  return records.length
}

export async function listImportedImages(): Promise<ImportedImage[]> {
  releaseUrls(cachedUrls)
  cachedUrls = []

  const db = await openDatabase()
  const records = await new Promise<StoredImage[]>((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll()
    request.onsuccess = () => resolve(request.result as StoredImage[])
    request.onerror = () => reject(request.error)
  })
  db.close()

  cachedUrls = records.map((record) => URL.createObjectURL(record.blob))
  return records
    .map((record, index) => ({ ...record, url: cachedUrls[index] }))
    .sort((a, b) => b.createdAt - a.createdAt)
}

export async function clearImportedImages(): Promise<void> {
  const db = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).clear()
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
  db.close()
  releaseUrls(cachedUrls)
  cachedUrls = []
}
