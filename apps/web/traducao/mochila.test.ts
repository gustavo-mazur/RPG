import { describe, expect, it } from 'vitest'
import { vazia } from './fichas'
import { ataqueDaArma, dadosDoItem, efeitoDaMudanca, excluirItem, faltaProficiencia, guardarImplante, guardarItem, mudarItem, mudarTipo, novoImplante, novoItem, procurarItens, proficienciasDaFicha, proficienciasDoTipo } from './mochila'

const escudo = (id: string, defense: number, equipped = false) => novoItem(id, { name: 'Escudo ' + id, kind: 'shield', defense, equipped })
const ficha = () => ({ ...vazia(), items: [escudo('a', 3, true), escudo('b', 1), novoItem('c', { name: 'Ração', spaces: 1, quantity: 3 })] })

describe('edição da Mochila', () => {
  it('guarda o item novo no fim e o conhecido no lugar', () => {
    expect(guardarItem(ficha(), novoItem('d')).items.map(x => x.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(guardarItem(ficha(), novoItem('b', { name: 'Outro' })).items[1].name).toBe('Outro')
    expect(excluirItem(ficha(), 'b').items.map(x => x.id)).toEqual(['a', 'c'])
    expect(mudarItem(ficha(), 'c', { quantity: 4 }).items[2].quantity).toBe(4)
    expect(mudarItem(ficha(), 'x', { quantity: 4 }).items).toEqual(ficha().items)
  })
  it('um escudo em uso guarda o outro, também ao salvar a edição', () => {
    expect(guardarItem(ficha(), escudo('b', 1, true)).items.map(x => x.equipped)).toEqual([false, true, false])
    expect(guardarItem(ficha(), escudo('n', 1, true)).items.map(x => x.equipped)).toEqual([false, false, false, true])
  })
  it('diz o efeito na Defesa, na carga e no limite de Sobrecarga', () => {
    const s = ficha()
    expect(efeitoDaMudanca(s, guardarItem(s, escudo('b', 1, true)))).toEqual([{ nome: 'Defesa', antes: '14', depois: '12' }])
    expect(efeitoDaMudanca(s, excluirItem(s, 'c'))).toEqual([{ nome: 'Carga', antes: '3', depois: '0' }])
    const [limite] = efeitoDaMudanca(s, guardarImplante(s, novoImplante('i')))
    expect(limite.nome).toBe('Limite de Sobrecarga')
    expect(Number(limite.antes) - Number(limite.depois)).toBe(2)
  })
  it('arma: dano com o atributo, proficiência e troca de tipo', () => {
    const arma = novoItem('w', { name: 'Faca', kind: 'weapon', melee: true, damage: '1d4', proficiency: 'fogo', equipped: true })
    expect(ataqueDaArma(ficha(), arma)).toBe('1d4 +1')
    expect(faltaProficiencia(ficha(), arma)).toContain('Armas de fogo')
    expect(faltaProficiencia({ ...ficha(), trained: ['fogo'] }, arma)).toBeUndefined()
    expect(mudarTipo(arma, 'armor')).toMatchObject({ kind: 'armor', equipped: false, proficiency: '' })
    expect(proficienciasDoTipo('shield').map(p => p.id)).toEqual(['protecao-1'])
    expect(dadosDoItem(ficha(), arma)).toContainEqual({ rotulo: 'Dano', valor: '1d4 +1' })
  })
  it('busca sem acento e junta as proficiências', () => {
    expect(procurarItens(ficha(), 'racao').map(x => x.id)).toEqual(['c'])
    expect(procurarItens(ficha(), 'escudo')).toHaveLength(2)
    expect(proficienciasDaFicha({ ...ficha(), trained: ['fogo'], proficiencies: [' ', 'Cofres'] })).toEqual(['Armas de fogo', 'Cofres'])
  })
})
