const ARTIC_BASE_URL = 'https://api.artic.edu/api/v1'
const IIIF_BASE_URL = 'https://www.artic.edu/iiif/2'
const ARTWORK_FIELDS = [
  'id',
  'title',
  'artist_display',
  'date_display',
  'image_id',
  'thumbnail',
  'medium_display',
  'is_public_domain',
  'department_title',
  'place_of_origin',
].join(',')

export type Artwork = {
  id: number
  title: string
  artist_display?: string
  date_display?: string
  image_id?: string | null
  thumbnail?: {
    alt_text?: string | null
    lqip?: string | null
    width?: number
    height?: number
  } | null
  medium_display?: string
  is_public_domain?: boolean
  department_title?: string
  place_of_origin?: string
}

export type SearchResult = {
  artworks: Artwork[]
  total: number
  currentPage: number
  totalPages: number
}

type ArticSearchResponse = {
  pagination: {
    total: number
    current_page: number
    total_pages: number
  }
  data: Artwork[]
}

export function getArtworkImageUrl(imageId?: string | null, width = 843) {
  if (!imageId) {
    return ''
  }

  return `${IIIF_BASE_URL}/${imageId}/full/${width},/0/default.jpg`
}

export function getArtworkPageUrl(id: number) {
  return `https://www.artic.edu/artworks/${id}`
}

export async function searchArtworks({
  query,
  page,
  publicDomainOnly,
  signal,
}: {
  query: string
  page: number
  publicDomainOnly: boolean
  signal?: AbortSignal
}): Promise<SearchResult> {
  const trimmedQuery = query.trim() || 'modern'
  const url = new URL(`${ARTIC_BASE_URL}/artworks/search`)

  url.searchParams.set('q', trimmedQuery)
  url.searchParams.set('limit', '18')
  url.searchParams.set('page', String(page))
  url.searchParams.set('fields', ARTWORK_FIELDS)

  const response = await fetch(url, {
    headers: {
      'AIC-User-Agent': 'react-art-curation-desk',
    },
    signal,
  })

  if (!response.ok) {
    throw new Error(`Art API responded with ${response.status}`)
  }

  const data = (await response.json()) as ArticSearchResponse
  const artworks = publicDomainOnly
    ? data.data.filter((artwork) => artwork.is_public_domain)
    : data.data

  return {
    artworks,
    total: data.pagination.total,
    currentPage: data.pagination.current_page,
    totalPages: data.pagination.total_pages,
  }
}
