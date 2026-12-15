import { useEffect, useMemo, useState } from 'react'
import AeroShards from './components/AeroShards.tsx'
import CardSpreadHero from './components/CardSpreadHero.tsx'
import Navbar from './components/Navbar.tsx'
import GallerySection from './components/GallerySection.tsx'
import GalleryView from './components/GalleryView.tsx'
import AboutSection from './components/AboutSection.tsx'
import BookingBar from './components/BookingBar.tsx'
import SettingsPanel from './components/SettingsPanel.tsx'
import ImportDialog from './components/ImportDialog.tsx'
import { useReducedMotion } from './hooks/useReducedMotion.ts'
import siteData from './data/site.ts'
import type { Series } from './types'
import { loadSettings, saveSettings } from './lib/settings.ts'
import type { Settings } from './lib/settings.ts'
import {
  clearImportedImages,
  listImportedImages,
  saveImportedFiles,
} from './lib/importedImages.ts'
import type { ImportedImage } from './lib/importedImages.ts'

function App() {
  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null)
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [importedImages, setImportedImages] = useState<ImportedImage[]>([])
  const [importing, setImporting] = useState(false)
  const [toast, setToast] = useState('')
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    listImportedImages()
      .then(setImportedImages)
      .catch(() => setImportedImages([]))
  }, [])

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  useEffect(() => {
    document.documentElement.classList.toggle('no-grain', !settings.filmGrain)
  }, [settings.filmGrain])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const handleImport = async (files: File[]): Promise<boolean> => {
    if (files.length === 0) return false
    setImporting(true)
    try {
      const count = await saveImportedFiles(files)
      const list = await listImportedImages()
      setImportedImages(list)
      setToast(count > 0 ? `已导入 ${count} 张图片` : '没有可导入的图片')
      return count > 0
    } catch {
      setToast('导入失败，请重试')
      return false
    } finally {
      setImporting(false)
    }
  }

  const handleClearImports = async () => {
    try {
      await clearImportedImages()
      setImportedImages([])
      setToast('已清空导入图片')
    } catch {
      setToast('清空失败，请重试')
    }
  }

  const importedSeries = useMemo<Series | null>(() => {
    if (importedImages.length === 0) return null
    const year = new Date().getFullYear()
    return {
      id: 'imports',
      title: '我的导入',
      year: String(year),
      startYear: year,
      endYear: year,
      cover: importedImages[0].url,
      description: '从本机导入的图片，保存在当前浏览器中',
      tags: ['导入'],
      photos: importedImages.map((image) => ({
        id: image.id,
        src: image.url,
        title: image.name.replace(/\.[^.]+$/, ''),
      })),
    }
  }, [importedImages])

  const allSeries = importedSeries
    ? [importedSeries, ...siteData.series]
    : siteData.series

  return (
    <div className="relative min-h-screen bg-cream pb-12 text-charcoal">
      <div className="relative z-10">
        <Navbar
          photographerName={siteData.photographerName}
          onOpenImport={() => {
            setSettingsOpen(false)
            setImportOpen(true)
          }}
          onOpenSettings={() => {
            setImportOpen(false)
            setSettingsOpen(true)
          }}
        />

        {!reducedMotion && settings.backgroundMotion !== 'off' && (
          <AeroShards
            density={settings.backgroundMotion === 'lite' ? 0.35 : 0.75}
            speed={settings.backgroundMotion === 'lite' ? 0.4 : 0.8}
          />
        )}

        <CardSpreadHero
          slogan={siteData.slogan}
          photographerName={siteData.photographerName}
        />

        <GallerySection
          series={allSeries}
          onSelectSeries={(series) => setSelectedSeries(series)}
        />

        <AboutSection
          portrait={siteData.about.portrait}
          paragraphs={siteData.about.paragraphs}
          signature={siteData.about.signature}
          photographerName={siteData.photographerName}
        />

        {selectedSeries && (
          <GalleryView
            series={selectedSeries}
            initialMode={settings.defaultView}
            onClose={() => setSelectedSeries(null)}
          />
        )}

        <BookingBar email={siteData.email} />

        {settingsOpen && (
          <SettingsPanel
            settings={settings}
            onChange={setSettings}
            onClose={() => setSettingsOpen(false)}
            importedCount={importedImages.length}
            onClearImports={handleClearImports}
          />
        )}

        {importOpen && (
          <ImportDialog
            busy={importing}
            onImport={handleImport}
            onClose={() => setImportOpen(false)}
          />
        )}

        {toast && (
          <div
            role="status"
            className="fixed bottom-16 left-1/2 z-[80] -translate-x-1/2 bg-charcoal px-5 py-2 font-mono text-[11px] tracking-wider text-cream shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
