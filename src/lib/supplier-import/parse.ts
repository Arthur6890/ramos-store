export type FitLine = 'mens' | 'womens' | 'kids'
export type Edition = 'home' | 'away' | 'third' | 'especial'

export type ParsedModel =
  | {
      kind: 'jersey'
      name: string
      fitLine: FitLine
      edition: Edition
      season: string
      retro: boolean
    }
  | { kind: 'skip'; reason: string }

const EDITIONS: Record<string, Edition> = { home: 'home', away: 'away', third: 'third' }

export function parseSupplierModel(rawName: string): ParsedModel {
  const name = rawName
    .replace(/\s*-\s*Versão Torcedor\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (/^Conjunto Treino\b/i.test(name)) return { kind: 'skip', reason: 'treino' }
  if (/\bRegata\b/i.test(name)) return { kind: 'skip', reason: 'regata' }

  let fitLine: FitLine
  if (/^Conjunto Infantil\b/i.test(name)) fitLine = 'kids'
  else if (!/^Camisa\b/i.test(name)) return { kind: 'skip', reason: 'tipo desconhecido' }
  else fitLine = /\bFeminina\b/i.test(name) ? 'womens' : 'mens'

  const editionToken = name.match(/\b(Home|Away|Third)\b/i)?.[1].toLowerCase()
  const seasons = name.match(/\d{4}(?:\/\d{2})?/g)

  return {
    kind: 'jersey',
    name,
    fitLine,
    edition: editionToken ? EDITIONS[editionToken] : 'especial',
    season: seasons ? seasons[seasons.length - 1] : '',
    retro: /Retr[ôo](?![a-z])/i.test(name),
  }
}
