export type BackgroundMotion = 'full' | 'lite' | 'off'
export type DefaultView = 'masonry' | 'horizontal'
export type ImageQuality = 'high' | 'balanced' | 'dataSaver'

export interface Settings {
  backgroundMotion: BackgroundMotion
  filmGrain: boolean
  defaultView: DefaultView
  imageQuality: ImageQuality
}

export const defaultSettings: Settings = {
  backgroundMotion: 'full',
  filmGrain: true,
  defaultView: 'masonry',
  imageQuality: 'balanced',
}

const STORAGE_KEY = 'photo-portfolio-settings'

export function loadSettings(): Settings {
  if (typeof window === 'undefined') return defaultSettings
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultSettings
    const parsed = JSON.parse(raw) as Partial<Settings>
    return { ...defaultSettings, ...parsed }
  } catch {
    return defaultSettings
  }
}

export function saveSettings(settings: Settings) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

export const settingsPresets: { id: string; name: string; description: string; value: Settings }[] = [
  {
    id: 'immersive',
    name: '完整体验',
    description: '保留背景动效与胶片颗粒，瀑布流浏览。',
    value: { ...defaultSettings },
  },
  {
    id: 'quiet',
    name: '静谧省流',
    description: '关闭动效与颗粒，优先加载小图。',
    value: {
      backgroundMotion: 'off',
      filmGrain: false,
      defaultView: 'masonry',
      imageQuality: 'dataSaver',
    },
  },
  {
    id: 'cinema',
    name: '沉浸浏览',
    description: '保留氛围动效，默认横向观看，优先高清。',
    value: {
      backgroundMotion: 'full',
      filmGrain: true,
      defaultView: 'horizontal',
      imageQuality: 'high',
    },
  },
]
