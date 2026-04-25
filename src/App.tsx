import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ImageOff,
  Loader2,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import {
  getArtworkImageUrl,
  getArtworkPageUrl,
  searchArtworks,
  type Artwork,
} from './lib/artApi'

const STORAGE_KEY = 'react-art-curation-desk-selection'
const starterQueries = ['monet', 'textile', 'japan', 'night', 'architecture']

function readSavedSelection(): Artwork[] {
  if (typeof window === 'undefined') {
    return []
  }

  const saved = window.localStorage.getItem(STORAGE_KEY)

  if (!saved) {
    return []
  }

  try {
    return JSON.parse(saved) as Artwork[]
  } catch {
    return []
  }
}

function formatArtist(artist?: string) {
  return artist?.split('\n')[0] || 'Artist unknown'
}

function ArtworkImage({ artwork }: { artwork: Artwork }) {
  const imageUrl = getArtworkImageUrl(artwork.image_id, 843)

  if (!imageUrl) {
    return (
      <div className="grid aspect-[4/5] place-items-center bg-[#e7e1d2] text-[#786d5d]">
        <ImageOff aria-hidden="true" size={30} strokeWidth={1.6} />
      </div>
    )
  }

  return (
    <img
      alt={artwork.thumbnail?.alt_text || artwork.title}
      className="aspect-[4/5] w-full bg-[#e7e1d2] object-cover"
      loading="lazy"
      src={imageUrl}
    />
  )
}

function App() {
  const [query, setQuery] = useState('monet')
  const [submittedQuery, setSubmittedQuery] = useState('monet')
  const [publicDomainOnly, setPublicDomainOnly] = useState(true)
  const [page, setPage] = useState(1)
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [selected, setSelected] = useState<Artwork[]>(readSavedSelection)
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    searchArtworks({
      query: submittedQuery,
      page,
      publicDomainOnly,
      signal: controller.signal,
    })
      .then((result) => {
        setArtworks(result.artworks)
        setTotal(result.total)
        setTotalPages(Math.max(result.totalPages, 1))
        setActiveArtwork((current) => current ?? result.artworks[0] ?? null)
        setError('')
      })
      .catch((nextError) => {
        if (nextError instanceof DOMException && nextError.name === 'AbortError') {
          return
        }

        setError(
          nextError instanceof Error
            ? nextError.message
            : 'Unable to reach the Art Institute API.',
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })

    return () => controller.abort()
  }, [page, publicDomainOnly, submittedQuery])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selected))
  }, [selected])

  const selectedIds = useMemo(
    () => new Set(selected.map((artwork) => artwork.id)),
    [selected],
  )

  const publicDomainCount = artworks.filter(
    (artwork) => artwork.is_public_domain,
  ).length

  function prepareRequest() {
    setIsLoading(true)
    setError('')
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    prepareRequest()
    setPage(1)
    setActiveArtwork(null)
    setSubmittedQuery(query.trim() || 'modern')
  }

  function toggleArtwork(artwork: Artwork) {
    setSelected((current) => {
      if (current.some((item) => item.id === artwork.id)) {
        return current.filter((item) => item.id !== artwork.id)
      }

      return [artwork, ...current].slice(0, 8)
    })
  }

  function runStarterSearch(nextQuery: string) {
    prepareRequest()
    setQuery(nextQuery)
    setSubmittedQuery(nextQuery)
    setPage(1)
    setActiveArtwork(null)
  }

  const visiblePage = Math.min(page, totalPages)

  return (
    <main className="min-h-screen bg-[#f4f0e7] text-[#231f1a]">
      <header className="border-b border-[#d8cdbb] bg-[#fffaf0]">
        <div className="mx-auto flex max-w-[94rem] flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-lg border border-[#385c6b] bg-[#e1f1f4] text-[#224754]">
              <Palette aria-hidden="true" size={25} strokeWidth={1.7} />
            </div>
            <div>
              <p className="text-sm text-[#766c60]">React art workspace</p>
              <h1 className="text-3xl font-semibold sm:text-4xl">
                Curation Desk
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm sm:flex sm:flex-wrap">
            <span className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#c8b58f] bg-[#fff3c9] px-3 text-[#6a4c12]">
              <Sparkles aria-hidden="true" size={16} />
              {total.toLocaleString()} matches
            </span>
            <span className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#aec8bf] bg-[#e7f4ef] px-3 text-[#265a48]">
              <ShieldCheck aria-hidden="true" size={16} />
              {publicDomainCount} visible open images
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[94rem] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section className="min-w-0">
          <form
            className="grid gap-3 rounded-lg border border-[#d8cdbb] bg-[#fffaf0] p-4 shadow-[0_18px_70px_rgba(69,57,42,0.08)] sm:grid-cols-[minmax(0,1fr)_auto]"
            onSubmit={handleSearch}
          >
            <label className="relative min-w-0">
              <span className="sr-only">Search artworks</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#766c60]"
                size={19}
              />
              <input
                className="min-h-12 w-full rounded-md border border-[#cfc1ad] bg-white pl-10 pr-3 outline-none transition focus:border-[#385c6b] focus:ring-2 focus:ring-[#b7d0d6]"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by artist, subject, medium..."
                value={query}
              />
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#cfc1ad] bg-white px-3 text-sm font-medium">
                <input
                  checked={publicDomainOnly}
                  className="h-4 w-4 accent-[#385c6b]"
                  onChange={(event) => {
                    prepareRequest()
                    setPublicDomainOnly(event.target.checked)
                    setPage(1)
                    setActiveArtwork(null)
                  }}
                  type="checkbox"
                />
                Public domain
              </label>
              <button
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#385c6b] px-5 font-semibold text-white transition hover:bg-[#224754]"
                type="submit"
              >
                <Search aria-hidden="true" size={18} />
                Search
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {starterQueries.map((starterQuery) => (
              <button
                className={`min-h-10 rounded-md border px-3 text-sm font-medium transition ${
                  submittedQuery === starterQuery
                    ? 'border-[#385c6b] bg-[#e1f1f4] text-[#224754]'
                    : 'border-[#cfc1ad] bg-[#fffaf0] text-[#62584d] hover:border-[#9db7bd]'
                }`}
                key={starterQuery}
                onClick={() => runStarterSearch(starterQuery)}
                type="button"
              >
                {starterQuery}
              </button>
            ))}
          </div>

          <div className="mt-5 min-h-[720px]">
            {error ? (
              <div className="rounded-lg border border-[#e8b8a8] bg-[#fff1eb] p-5 text-[#82361f]">
                {error}
              </div>
            ) : null}

            {isLoading ? (
              <div className="grid min-h-[520px] place-items-center rounded-lg border border-[#d8cdbb] bg-[#fffaf0]">
                <div className="flex items-center gap-3 text-[#62584d]">
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Loading collection records
                </div>
              </div>
            ) : null}

            {!isLoading && !error && artworks.length === 0 ? (
              <div className="grid min-h-[520px] place-items-center rounded-lg border border-[#d8cdbb] bg-[#fffaf0] p-5 text-center">
                <div>
                  <ImageOff
                    aria-hidden="true"
                    className="mx-auto text-[#8a7b6b]"
                    size={34}
                  />
                  <h2 className="mt-4 text-xl font-semibold">
                    No artworks in this view
                  </h2>
                  <p className="mt-2 max-w-md text-[#766c60]">
                    Try a broader search term or turn off the public domain
                    filter.
                  </p>
                </div>
              </div>
            ) : null}

            {!isLoading && !error && artworks.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {artworks.map((artwork) => {
                  const isSelected = selectedIds.has(artwork.id)

                  return (
                    <article
                      className={`overflow-hidden rounded-lg border bg-[#fffaf0] transition ${
                        activeArtwork?.id === artwork.id
                          ? 'border-[#385c6b] shadow-[0_18px_50px_rgba(56,92,107,0.18)]'
                          : 'border-[#d8cdbb] hover:border-[#a7bfc4]'
                      }`}
                      key={artwork.id}
                    >
                      <button
                        className="block w-full text-left"
                        onClick={() => setActiveArtwork(artwork)}
                        type="button"
                      >
                        <ArtworkImage artwork={artwork} />
                        <div className="grid min-h-[178px] content-start gap-2 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <h2 className="line-clamp-2 text-lg font-semibold leading-snug">
                              {artwork.title}
                            </h2>
                            {artwork.is_public_domain ? (
                              <span className="shrink-0 rounded-md border border-[#aec8bf] bg-[#e7f4ef] px-2 py-1 text-xs font-medium text-[#265a48]">
                                Open
                              </span>
                            ) : null}
                          </div>
                          <p className="line-clamp-2 text-sm text-[#62584d]">
                            {formatArtist(artwork.artist_display)}
                          </p>
                          <p className="text-sm text-[#897c6d]">
                            {[artwork.date_display, artwork.place_of_origin]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                      </button>
                      <div className="flex items-center justify-between gap-2 border-t border-[#e3d8c9] p-3">
                        <button
                          className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition ${
                            isSelected
                              ? 'bg-[#231f1a] text-white'
                              : 'border border-[#cfc1ad] bg-white text-[#4f473f] hover:border-[#385c6b]'
                          }`}
                          onClick={() => toggleArtwork(artwork)}
                          type="button"
                        >
                          {isSelected ? (
                            <Check aria-hidden="true" size={16} />
                          ) : (
                            <Bookmark aria-hidden="true" size={16} />
                          )}
                          {isSelected ? 'Selected' : 'Add'}
                        </button>
                        <a
                          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium text-[#385c6b] hover:bg-[#e1f1f4]"
                          href={getArtworkPageUrl(artwork.id)}
                          rel="noreferrer"
                          target="_blank"
                        >
                          Source
                          <ExternalLink aria-hidden="true" size={15} />
                        </a>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-lg border border-[#d8cdbb] bg-[#fffaf0] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#766c60]">
              Page {visiblePage.toLocaleString()} of{' '}
              {totalPages.toLocaleString()} for "{submittedQuery}"
            </p>
            <div className="grid grid-cols-2 gap-3 sm:flex">
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-[#cfc1ad] bg-white px-3 font-medium text-[#4f473f] disabled:opacity-45"
                disabled={page <= 1 || isLoading}
                onClick={() => {
                  prepareRequest()
                  setPage((current) => Math.max(current - 1, 1))
                }}
                type="button"
              >
                <ChevronLeft aria-hidden="true" size={17} />
                Previous
              </button>
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-[#cfc1ad] bg-white px-3 font-medium text-[#4f473f] disabled:opacity-45"
                disabled={page >= totalPages || isLoading}
                onClick={() => {
                  prepareRequest()
                  setPage((current) => Math.min(current + 1, totalPages))
                }}
                type="button"
              >
                Next
                <ChevronRight aria-hidden="true" size={17} />
              </button>
            </div>
          </div>
        </section>

        <aside className="grid content-start gap-5">
          <section className="rounded-lg border border-[#d8cdbb] bg-[#fffaf0] p-4">
            <p className="text-sm text-[#766c60]">Focus record</p>
            {activeArtwork ? (
              <div className="mt-4">
                <ArtworkImage artwork={activeArtwork} />
                <h2 className="mt-4 text-2xl font-semibold">
                  {activeArtwork.title}
                </h2>
                <dl className="mt-4 grid gap-3 text-sm">
                  <div>
                    <dt className="text-[#766c60]">Artist</dt>
                    <dd className="mt-1 font-medium">
                      {formatArtist(activeArtwork.artist_display)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#766c60]">Date</dt>
                    <dd className="mt-1 font-medium">
                      {activeArtwork.date_display || 'Date unknown'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#766c60]">Medium</dt>
                    <dd className="mt-1 font-medium">
                      {activeArtwork.medium_display || 'Medium not listed'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#766c60]">Department</dt>
                    <dd className="mt-1 font-medium">
                      {activeArtwork.department_title || 'Not listed'}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#766c60]">
                Select an artwork to inspect its record.
              </p>
            )}
          </section>

          <section className="rounded-lg border border-[#d8cdbb] bg-[#231f1a] p-4 text-[#fffaf0]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-[#d5c7b6]">Exhibition tray</p>
                <h2 className="text-xl font-semibold">
                  {selected.length}/8 selected
                </h2>
              </div>
              <button
                aria-label="Clear selected artworks"
                className="grid h-10 w-10 place-items-center rounded-md border border-[#6f6458] text-[#f5d9ca] transition hover:bg-[#3a342d]"
                onClick={() => setSelected([])}
                type="button"
              >
                <Trash2 aria-hidden="true" size={18} />
              </button>
            </div>

            <div className="mt-4 grid gap-3">
              {selected.length === 0 ? (
                <p className="rounded-md border border-[#6f6458] p-3 text-sm text-[#d5c7b6]">
                  Add up to eight artworks to assemble a small curatorial set.
                </p>
              ) : null}

              {selected.map((artwork) => (
                <button
                  className="grid grid-cols-[64px_1fr] gap-3 rounded-md border border-[#6f6458] bg-[#2d2822] p-2 text-left transition hover:bg-[#3a342d]"
                  key={artwork.id}
                  onClick={() => setActiveArtwork(artwork)}
                  type="button"
                >
                  {artwork.image_id ? (
                    <img
                      alt=""
                      className="h-16 w-16 rounded object-cover"
                      loading="lazy"
                      src={getArtworkImageUrl(artwork.image_id, 200)}
                    />
                  ) : (
                    <span className="grid h-16 w-16 place-items-center rounded bg-[#463f37]">
                      <ImageOff aria-hidden="true" size={18} />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="line-clamp-2 block text-sm font-medium">
                      {artwork.title}
                    </span>
                    <span className="mt-1 block truncate text-xs text-[#d5c7b6]">
                      {artwork.date_display || 'Date unknown'}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  )
}

export default App
