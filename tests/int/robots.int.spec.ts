import { describe, expect, it } from 'vitest'

import robots from '@/app/robots'

const rules = [robots().rules].flat()

describe('robots', () => {
  it('deixa buscadores verem a loja, mas não admin, API, sacola nem filtros do catálogo', () => {
    const everyone = rules.find((r) => r.userAgent === '*')
    expect(everyone?.allow).toBe('/')
    expect(everyone?.disallow).toEqual(
      expect.arrayContaining(['/admin', '/api/', '/carrinho', '/*?*club=', '/*?*q=']),
    )
    // Sem sitemap, a paginação é o caminho dos buscadores até as camisas.
    expect(everyone?.disallow).not.toContain('/*?*page=')
  })

  it('bloqueia robôs de treino de IA', () => {
    const blocked = rules.filter((r) => r.disallow === '/').flatMap((r) => r.userAgent)
    expect(blocked).toEqual(expect.arrayContaining(['GPTBot', 'ClaudeBot', 'CCBot']))
  })
})
