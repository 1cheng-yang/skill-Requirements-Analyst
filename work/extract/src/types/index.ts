export interface Exif {
  aperture: string
  shutter: string
  iso: string
  lens: string
  film?: string
}

export interface Photo {
  id: string
  src: string
  title?: string
  caption?: string
  exif?: Exif
}

export interface Series {
  id: string
  title: string
  year: string
  startYear: number
  endYear: number
  cover: string
  description?: string
  tags: string[]
  photos: Photo[]
}

export interface SiteConfig {
  photographerName: string
  slogan: string
  email: string
  about: {
    portrait: string
    paragraphs: string[]
    signature?: string | null
  }
  series: Series[]
}
