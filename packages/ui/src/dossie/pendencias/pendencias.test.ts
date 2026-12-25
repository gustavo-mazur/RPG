import { describe, expect, it } from 'vitest'
import { anuncio, linhasDe, mesclar, PASSO_DA_QUEDA, rotuloDaTira, type Pendencia } from './texto'
import { normalizar } from './useVirada'

const p = (id: string): Pendencia => ({ id, etapa: 3, texto: id })
const resumo = (l: ReturnType<typeof mesclar>) => l.map(x => `${x.p.id}:${x.estado}:${x.atraso}`)

describe('falta preencher', () => {
  const inicio = linhasDe([p('a'), p('b'), p('c')])
  it('mantém a resolvida no lugar e escalona as quedas', () => {
    expect(resumo(mesclar(inicio, [p('b')]))).toEqual(['a:caindo:0', 'b:viva:0', `c:caindo:${PASSO_DA_QUEDA}`])
  })
  it('outra resolvida no meio da queda não mexe na primeira', () => {
    const uma = mesclar(inicio, [p('b'), p('c')])
    expect(resumo(mesclar(uma, [p('c')]))).toEqual(['a:caindo:0', 'b:caindo:0', 'c:viva:0'])
  })
  it('a que volta fica pendurada de novo; o gancho vazio some quando há o que mostrar', () => {
    const uma = mesclar(inicio, [p('b'), p('c')])
    expect(resumo(mesclar(uma, [p('a'), p('b'), p('c')]))).toEqual(['a:viva:0', 'b:viva:0', 'c:viva:0'])
    const vazias = inicio.map(l => ({ ...l, estado: 'vazia' as const }))
    expect(resumo(mesclar(vazias, [p('d')]))).toEqual(['d:viva:0'])
    expect(mesclar(vazias, [])).toHaveLength(3)
  })
  it('descreve em texto', () => {
    expect(rotuloDaTira(p('Escolha três habilidades.'))).toBe('Etapa 3: Escolha três habilidades.')
    expect(anuncio(1)).toBe('Falta preencher: 1 pendência.')
    expect(anuncio(0)).toBe('Tudo pronto.')
  })
  it('a virada interrompida segue do ângulo atual', () => {
    expect(normalizar(0 + 180)).toBe(-180)
    expect(normalizar(60 + 180)).toBe(-120)
    expect(normalizar(-90 + 180)).toBe(90)
  })
})
