'use client'

import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState, useTransition } from 'react'

import styles from './CatalogFilters.module.scss'

const FIT_LINES = [
  { label: 'Masculina', value: 'mens' },
  { label: 'Feminina', value: 'womens' },
  { label: 'Infantil', value: 'kids' },
]

type ClubOption = { id: string; name: string; league: string }

export function CatalogFilters({ leagues, clubs }: { leagues: string[]; clubs: ClubOption[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()

  const selectedFitLines = searchParams.get('fitLine')?.split(',').filter(Boolean) ?? []
  const selectedLeagues = searchParams.get('league')?.split(',').filter(Boolean) ?? []
  const selectedClubIds = searchParams.get('club')?.split(',').filter(Boolean) ?? []
  const [q, setQ] = useState(searchParams.get('q') ?? '')

  // Navigating within /catalogo (header link, back button) keeps this mounted.
  const urlQ = searchParams.get('q') ?? ''
  const [syncedQ, setSyncedQ] = useState(urlQ)
  if (urlQ !== syncedQ) {
    setSyncedQ(urlQ)
    setQ(urlQ)
  }

  // Facets apply at once; the text search only on submit, so other filters keep the last submitted `q`.
  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page') // a new filter starts from the first page
    const query = params.toString()
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    })
  }

  function submitSearch() {
    const value = q.trim()
    // Our own search update must not reset what the user types while it loads.
    setSyncedQ(value)
    updateParam('q', value)
  }

  function toggle(key: string, selected: string[], value: string) {
    const next = selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]
    updateParam(key, next.join(','))
  }

  const activeCount = selectedFitLines.length + selectedLeagues.length + selectedClubIds.length
  const [open, setOpen] = useState(false)
  const clubOptions = useMemo(
    () => [...clubs].sort((a, b) => a.league.localeCompare(b.league) || a.name.localeCompare(b.name)),
    [clubs],
  )

  return (
    <aside className={styles.aside} aria-busy={pending} data-pending={pending || undefined}>
      <form
        className={styles.search}
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          submitSearch()
        }}
      >
        <label htmlFor="filtro-busca" className={styles.label}>
          Buscar
        </label>
        <div className={styles.searchRow}>
          <input
            id="filtro-busca"
            type="search"
            enterKeyHint="search"
            placeholder="Clube, seleção ou modelo"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" className={styles.searchButton}>
            Buscar
          </button>
        </div>
      </form>

      {/* On phones the facets fold away under one toggle so results stay near the top. */}
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="filtros-facetas"
        onClick={() => setOpen((v) => !v)}
      >
        Filtrar por linha, liga e clube{activeCount > 0 ? ` (${activeCount})` : ''}
      </button>

      <div id="filtros-facetas" className={styles.facets} data-open={open || undefined}>
      <fieldset className={styles.group}>
        <legend className={styles.label}>Linha</legend>
        <div className={styles.chips}>
          {FIT_LINES.map((option) => (
            <button
              key={option.value}
              type="button"
              className={styles.chip}
              aria-pressed={selectedFitLines.includes(option.value)}
              onClick={() => toggle('fitLine', selectedFitLines, option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Liga</legend>
        <div className={styles.chips}>
          {leagues.map((league) => (
            <button
              key={league}
              type="button"
              className={styles.chip}
              aria-pressed={selectedLeagues.includes(league)}
              onClick={() => toggle('league', selectedLeagues, league)}
            >
              {league}
            </button>
          ))}
        </div>
      </fieldset>

      <div className={styles.group}>
        <Autocomplete
          multiple
          options={clubOptions}
          getOptionLabel={(option) => option.name}
          groupBy={(option) => option.league}
          value={clubs.filter((c) => selectedClubIds.includes(c.id))}
          onChange={(_, next) => updateParam('club', next.map((c) => c.id).join(','))}
          noOptionsText="Nenhum clube com esse nome"
          renderInput={(params) => <TextField {...params} label="Clube" placeholder="Escolha um ou mais" />}
        />
      </div>
      </div>

      {(activeCount > 0 || q) && (
        <button
          type="button"
          className={styles.clear}
          onClick={() => {
            setQ('')
            setSyncedQ('')
            startTransition(() => router.replace(pathname, { scroll: false }))
          }}
        >
          Limpar filtros
        </button>
      )}
    </aside>
  )
}
