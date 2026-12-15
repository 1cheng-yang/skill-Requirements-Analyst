import { useEffect, useRef, useState } from 'react'
import { useFocusTrap } from '../hooks/useFocusTrap.ts'

interface ImportDialogProps {
  busy: boolean
  onImport: (files: File[]) => Promise<boolean>
  onClose: () => void
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function fileKey(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`
}

export default function ImportDialog({ busy, onImport, onClose }: ImportDialogProps) {
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([])
  const [dragging, setDragging] = useState(false)
  const [notice, setNotice] = useState('')
  const dialogRef = useFocusTrap<HTMLDivElement>()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const items = files.map((file) => ({ file, url: URL.createObjectURL(file) }))
    setPreviews(items)
    return () => items.forEach((item) => URL.revokeObjectURL(item.url))
  }, [files])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [busy, onClose])

  const addFiles = (incoming: File[]) => {
    const images = incoming.filter((file) => file.type.startsWith('image/'))
    const rejected = incoming.length - images.length
    setFiles((prev) => {
      const seen = new Set(prev.map(fileKey))
      const unique = images.filter((file) => !seen.has(fileKey(file)))
      return [...prev, ...unique]
    })
    setNotice(rejected > 0 ? `已忽略 ${rejected} 个非图片文件` : '')
  }

  const handleConfirm = async () => {
    if (files.length === 0 || busy) return
    const success = await onImport(files)
    if (success) {
      setFiles([])
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-charcoal/50 p-4"
      onClick={() => {
        if (!busy) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-title"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden bg-cream shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-charcoal/10 px-6 py-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-film-brown">ADD WORKS</p>
            <h2 id="import-title" className="mt-1 font-serif text-2xl font-light">
              导入图片
            </h2>
            <p className="mt-1 font-sans text-xs text-charcoal/55">
              图片会转换为 WebP 并保存在当前浏览器，不会上传服务器
            </p>
          </div>
          <button
            data-autofocus
            aria-label="关闭导入窗口"
            onClick={onClose}
            disabled={busy}
            className="font-mono text-xs tracking-widest text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-40"
          >
            CLOSE
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div
            role="button"
            tabIndex={0}
            aria-label="选择图片或拖拽图片到此处"
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                inputRef.current?.click()
              }
            }}
            onDragEnter={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={(event) => {
              event.preventDefault()
              if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false)
            }}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              addFiles(Array.from(event.dataTransfer.files))
            }}
            className={`flex cursor-pointer flex-col items-center justify-center border border-dashed px-6 py-10 text-center outline-none transition-colors focus-visible:ring-1 focus-visible:ring-film-brown ${
              dragging
                ? 'border-film-brown bg-film-brown/5'
                : 'border-charcoal/25 hover:border-film-brown/70 hover:bg-charcoal/[0.02]'
            }`}
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              aria-hidden="true"
              className={dragging ? 'text-film-brown' : 'text-charcoal/45'}
            >
              <path d="M12 16V4m0 0L7 9m5-5 5 5" />
              <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </svg>
            <p className="mt-4 font-sans text-sm text-charcoal/80">
              {dragging ? '松开即可添加图片' : '拖拽图片到这里，或点击选择文件'}
            </p>
            <p className="mt-2 font-mono text-[10px] tracking-wider text-charcoal/40">
              支持 JPG / PNG / WebP / GIF 等格式，可一次选择多张
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => {
              addFiles(Array.from(event.target.files || []))
              event.target.value = ''
            }}
          />

          {notice && (
            <p className="mt-3 font-mono text-[10px] tracking-wider text-film-brown">{notice}</p>
          )}

          {files.length > 0 && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-mono text-[10px] tracking-[0.2em] text-charcoal/50">
                  待导入 {files.length} 张
                </p>
                <button
                  onClick={() => setFiles([])}
                  disabled={busy}
                  className="font-mono text-[10px] tracking-widest text-charcoal/50 transition-colors hover:text-charcoal disabled:opacity-40"
                >
                  全部移除
                </button>
              </div>
              <ul className="max-h-52 space-y-2 overflow-y-auto pr-1">
                {previews.map(({ file, url }) => (
                  <li
                    key={fileKey(file)}
                    className="flex items-center gap-3 border border-charcoal/10 p-2"
                  >
                    <img src={url} alt="" className="h-10 w-14 shrink-0 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-xs text-charcoal/80">{file.name}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-charcoal/40">
                        {formatSize(file.size)}
                      </p>
                    </div>
                    <button
                      aria-label={`移除 ${file.name}`}
                      onClick={() => setFiles((prev) => prev.filter((item) => item !== file))}
                      disabled={busy}
                      className="px-2 font-sans text-lg leading-none text-charcoal/40 transition-colors hover:text-charcoal disabled:opacity-40"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-end gap-3 border-t border-charcoal/10 px-6 py-4">
          <button
            onClick={onClose}
            disabled={busy}
            className="px-4 py-2 font-sans text-xs tracking-widest text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-40"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={busy || files.length === 0}
            className="bg-charcoal px-5 py-2 font-sans text-xs tracking-widest text-cream transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? '导入中…' : `导入 ${files.length} 张`}
          </button>
        </footer>
      </div>
    </div>
  )
}
