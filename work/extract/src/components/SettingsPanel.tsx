import type { Settings } from '../lib/settings.ts'
import { settingsPresets } from '../lib/settings.ts'
import { useFocusTrap } from '../hooks/useFocusTrap.ts'

interface SettingsPanelProps {
  settings: Settings
  onChange: (next: Settings) => void
  onClose: () => void
  importedCount: number
  onClearImports: () => void
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div>
      <p className="mb-2 font-mono text-[10px] tracking-[0.2em] text-charcoal/50">{label}</p>
      <div className="flex border border-charcoal/15">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={`flex-1 px-3 py-2 font-sans text-xs tracking-wide transition-colors ${
              value === option.value
                ? 'bg-charcoal text-cream'
                : 'bg-cream/60 text-charcoal/70 hover:text-charcoal'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function SettingsPanel({
  settings,
  onChange,
  onClose,
  importedCount,
  onClearImports,
}: SettingsPanelProps) {
  const panelRef = useFocusTrap<HTMLDivElement>()
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    onChange({ ...settings, [key]: value })
  }

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-charcoal/40" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(event) => event.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-cream shadow-2xl"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-charcoal/10 bg-cream/95 px-6 py-5 backdrop-blur-sm">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-film-brown">PREFERENCES</p>
            <h2 id="settings-title" className="mt-1 font-serif text-2xl font-light">
              设置
            </h2>
          </div>
          <button
            data-autofocus
            aria-label="关闭设置"
            onClick={onClose}
            className="font-mono text-xs tracking-widest text-charcoal/60 transition-colors hover:text-charcoal"
          >
            CLOSE
          </button>
        </header>

        <div className="flex-1 space-y-10 px-6 py-8">
          <section>
            <p className="mb-1 font-mono text-[10px] tracking-[0.25em] text-charcoal/50">
              预设方案
            </p>
            <p className="mb-4 font-sans text-xs leading-relaxed text-charcoal/60">
              这里先放三套可直接使用的预设，后续可以继续扩展具体设置项。
            </p>
            <div className="space-y-3">
              {settingsPresets.map((preset) => {
                const active = Object.keys(preset.value).every(
                  (key) => preset.value[key as keyof Settings] === settings[key as keyof Settings]
                )
                return (
                  <button
                    key={preset.id}
                    onClick={() => onChange(preset.value)}
                    className={`w-full border p-4 text-left transition-colors ${
                      active
                        ? 'border-charcoal bg-charcoal/5'
                        : 'border-charcoal/15 hover:border-charcoal/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-serif text-lg font-light">{preset.name}</p>
                      {active && (
                        <span className="font-mono text-[9px] tracking-widest text-film-brown">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-charcoal/60">
                      {preset.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="space-y-5">
            <p className="font-mono text-[10px] tracking-[0.25em] text-charcoal/50">外观与动效</p>
            <Segmented
              label="背景动效"
              value={settings.backgroundMotion}
              options={[
                { value: 'full', label: '完整' },
                { value: 'lite', label: '精简' },
                { value: 'off', label: '关闭' },
              ]}
              onChange={(value) => update('backgroundMotion', value)}
            />
            <label className="flex cursor-pointer items-center justify-between border-b border-charcoal/10 pb-3">
              <span className="font-sans text-sm text-charcoal/80">胶片颗粒</span>
              <input
                type="checkbox"
                checked={settings.filmGrain}
                onChange={(event) => update('filmGrain', event.target.checked)}
                className="h-4 w-4 accent-[#8b7355]"
              />
            </label>
          </section>

          <section className="space-y-5">
            <p className="font-mono text-[10px] tracking-[0.25em] text-charcoal/50">浏览偏好</p>
            <Segmented
              label="默认浏览方式"
              value={settings.defaultView}
              options={[
                { value: 'masonry', label: '瀑布流' },
                { value: 'horizontal', label: '横向' },
              ]}
              onChange={(value) => update('defaultView', value)}
            />
            <Segmented
              label="图片加载质量"
              value={settings.imageQuality}
              options={[
                { value: 'high', label: '高清优先' },
                { value: 'balanced', label: '均衡' },
                { value: 'dataSaver', label: '省流' },
              ]}
              onChange={(value) => update('imageQuality', value)}
            />
          </section>

          <section>
            <p className="font-mono text-[10px] tracking-[0.25em] text-charcoal/50">导入图片</p>
            <div className="mt-3 flex items-center justify-between border border-charcoal/15 p-4">
              <div>
                <p className="font-sans text-sm text-charcoal/80">已导入 {importedCount} 张</p>
                <p className="mt-1 font-sans text-xs text-charcoal/50">
                  图片保存在当前浏览器中
                </p>
              </div>
              <button
                onClick={onClearImports}
                disabled={importedCount === 0}
                className="font-mono text-[10px] tracking-widest text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-30"
              >
                清空
              </button>
            </div>
          </section>
        </div>

        <footer className="border-t border-charcoal/10 px-6 py-5 text-center font-mono text-[10px] tracking-wider text-charcoal/40">
          设置会自动保存在本机浏览器
        </footer>
      </div>
    </div>
  )
}
