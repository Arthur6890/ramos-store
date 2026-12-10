import { and, inArray, or, sql, type SQL } from '@payloadcms/db-postgres/drizzle'
import type { Payload, Where } from 'payload'

/** Sem acento e em minúsculas, para comparar o que a pessoa digitou com os nomes. */
export function normalizeSearch(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

const MAX_WORDS = 8

// translate() é nativo do Postgres; unaccent precisaria de extensão no Neon.
// shortcut: só os acentos latinos mais comuns; acrescentar aqui se o catálogo ganhar outros (ł, ő...).
const ACCENTED = 'ÁÀÂÃÄÅÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑÝáàâãäåéèêëíìîïóòôõöúùûüçñýÿ'
const PLAIN = 'AAAAAAEEEEIIIIOOOOOUUUUCNYaaaaaaeeeeiiiiooooouuuucnyy'

/**
 * Filtro do catálogo para a busca `q`: cada palavra precisa aparecer no nome da camisa
 * ou no nome do clube dela, sem diferenciar acento nem maiúscula.
 * Devolve um `Where` comum do Payload (lista de ids), então paginação e contagem seguem com o find.
 */
export async function catalogSearchWhere(
  payload: Payload,
  q: string,
  clubs: { id: string | number; name: string }[],
): Promise<Where> {
  // Poucas palavras distintas bastam; o limite evita uma URL gigante virar uma query enorme.
  const words = [...new Set(normalizeSearch(q).split(/\s+/).filter(Boolean))].slice(0, MAX_WORDS)
  if (!words.length) return {}

  const table = payload.db.tables.jerseys
  const name = sql`lower(translate(${table.name}, ${ACCENTED}, ${PLAIN}))`
  const conditions = words.map((word): SQL | undefined => {
    const pattern = `%${word.replace(/[\\%_]/g, '\\$&')}%`
    const clubIds = clubs.filter((c) => normalizeSearch(c.name).includes(word)).map((c) => Number(c.id))
    const byName = sql`${name} like ${pattern}`
    return clubIds.length ? or(byName, inArray(table.club, clubIds)) : byName
  })

  const rows: { id: number }[] = await payload.db.drizzle
    .select({ id: table.id })
    .from(table)
    .where(and(...conditions))
  // shortcut: a lista de ids vira parâmetros do SQL (limite de 65 mil); trocar por coluna normalizada se o catálogo chegar perto disso.
  return { id: { in: rows.map((r) => r.id) } }
}
