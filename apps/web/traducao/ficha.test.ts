import { calculate, emptyCast, prepareRoll, resetRoll, rollStart, setAspect, validateCreation } from '@rpg/rules'
import { sheetSchema, type Sheet } from '@rpg/schemas'
import { describe, expect, it } from 'vitest'
import { atributosDaFicha, distribuicao, escolherSobrecarga, mudarAspecto, mudarAtributo, rodaDeAspectos } from './atributos'
import { baralho, cartasSemNaipe, criarCarta, dominarNaipe, excluirCarta, mao, mudarCarta } from './cartas'
import { ataques, condicoes, laudo, medidores, reacoes, removerCondicao } from './combate'
import {
  alternarCarta, alternarEfeito, bancada, desfechoDaRegra, efeitosQueFaltam, excluirManifestacao, fichaDeConjuracao, guardarManifestacao, manifestacoes,
  mudancaDaTecnica, novaManifestacao, roleta, tecnica,
} from './essencia'
import { carta, completa, item, manifestacao, rascunho, recruta, TODAS, vazia } from './fichas'
import { aprender, esquecer, estante, habilidades, vincular } from './habilidades'
import { cracha, credencial, enquadramentoDaApi, enquadramentoDaPeca, fotoInteira, mudarCredencial } from './identidade'
import { acaoDoMovimento, carga, equipado, implantes, itens, movimentar, opcoesDoLugar, removerImplante, trocarNoLugar, usarItem } from './mochila'
import { ETAPAS, etapas, pendencias } from './pendencias'
import { mudarGrau, pericias, periciasParaEditar, porAtributo, vagasDePericia } from './pericias'

const com = (s: Sheet, mudanca: Partial<Sheet>) => sheetSchema.parse({ ...s, ...mudanca })
const achar = <T extends { id: string }>(lista: readonly T[], id: string) => lista.find(x => x.id === id)!

it('as fichas de teste são válidas', () => {
  for (const [, s] of TODAS) expect(sheetSchema.parse(s)).toEqual(s)
  expect(validateCreation(recruta())).toEqual([])
})

describe('Identidade', () => {
  it('deixa o vazio para a peça', () => {
    expect(cracha(vazia())).toMatchObject({ nome: '', nivel: 1, patente: 'Recruta', esquadrao: undefined, defesa: 11 })
    expect(cracha(completa())).toMatchObject({ patente: 'Sargento', defesa: 15 })
  })
  it('separa o que vai para a ficha do que vai para o Perfil', () => {
    expect(credencial(recruta(), { description: 'Alta', history: '' }).dados).toMatchObject({ jogador: 'Ana', descricao: 'Alta', historia: '' })
    expect(mudarCredencial('esquadrao', 'Nono')).toEqual({ ficha: { squad: 'Nono' } })
    expect(mudarCredencial('historia', 'Era')).toEqual({ perfil: { history: 'Era' } })
    for (const campo of Object.keys(credencial(vazia(), { description: '', history: '' }).dados) as Parameters<typeof mudarCredencial>[0][]) {
      const m = mudarCredencial(campo, 'x')
      expect(credencial({ ...vazia(), ...('ficha' in m ? m.ficha : {}) }, { description: '', history: '', ...('perfil' in m ? m.perfil : {}) }).dados[campo]).toBe('x')
    }
  })
  it('converte o enquadramento sem perda e dentro dos limites da API', () => {
    for (const x of [0, .07, .29, 1 / 3, .57, 1]) for (const zoom of [1, 1.8, 4]) {
      const volta = enquadramentoDaApi(enquadramentoDaPeca({ x, y: 1 - x, zoom }))
      expect(volta.x).toBeCloseTo(x, 5)
      expect(volta.y).toBeCloseTo(1 - x, 5)
      expect(volta.zoom).toBe(zoom)
    }
    expect(enquadramentoDaPeca({ x: .29, y: .57, zoom: 1 })).toEqual({ x: 29, y: 57, zoom: 1 })
    expect(enquadramentoDaApi({})).toEqual({ x: .5, y: .5, zoom: 1 })
    expect(enquadramentoDaApi({ x: 120, y: -3, zoom: 9 })).toEqual({ x: 1, y: 0, zoom: 4 })
  })
  it('monta a imagem inteira só quando há retrato', () => {
    expect(fotoInteira('p', null, 'Jade')).toBeNull()
    expect(fotoInteira('p', { version: 'v1', crop: { x: .5, y: .3, zoom: 2 } }, 'Jade'))
      .toEqual({ src: '/api/characters/p/portrait/full?v=v1', alt: 'Retrato de Jade', enquadramento: { x: 50, y: 30, zoom: 2 } })
  })
})

describe('Atributos e aspectos', () => {
  it('mostra o Ser calculado e os dados', () => {
    expect(atributosDaFicha(vazia()).every(a => a.valor === 1 && a.dado === null)).toBe(true)
    expect(achar(atributosDaFicha(recruta()).map(a => ({ ...a, id: a.atributo })), 'vigor')).toMatchObject({ valor: 3, dado: 6 })
    const d = distribuicao(recruta())
    expect(d).toMatchObject({ livres: 0, minimo: 1, maximo: 3, sobrecarga: 'vigor', ser: { valor: 2, dado: 4 } })
    expect(d.atributos).toHaveLength(5)
    expect(distribuicao(vazia())).toMatchObject({ livres: 4, sobrecarga: null })
  })
  it('edita pela regra', () => {
    expect(com(vazia(), { ...mudarAtributo(vazia(), 'brio', 3), ...escolherSobrecarga('brio') })).toMatchObject({ attributes: { brio: 3, ser: 2 }, overloadAttribute: 'brio' })
    expect(mudarAspecto(recruta(), 'combate', 0)).toEqual(setAspect(recruta(), 'combate', 0))
    expect(rodaDeAspectos(recruta(), 'combate')).toMatchObject({ podeAumentar: false, motivo: 'Não há pontos para distribuir.', limite: 2 })
    expect(rodaDeAspectos(com(vazia(), mudarAspecto(vazia(), 'defesa', 2)), 'defesa')).toMatchObject({ podeAumentar: false, motivo: 'No máximo.' })
    expect(rodaDeAspectos(vazia(), 'defesa')).toMatchObject({ podeAumentar: true, motivo: undefined })
  })
})

describe('Combate', () => {
  it('liga as teclas só quando o passo muda a ficha', () => {
    expect(medidores(vazia()).pe).toEqual({ valor: 0, maximo: 4, podeDiminuir: false, podeAumentar: true })
    expect(medidores(completa())).toMatchObject({ pv: { valor: 9, maximo: 17, podeDiminuir: true }, pe: { valor: 3, maximo: 6 }, defesa: 15 })
    expect(medidores({ ...completa(), pv: 17 }).pv.podeAumentar).toBe(false)
    expect(medidores({ ...completa(), overload: 99 }).sobrecarga.podeAumentar).toBe(true)
  })
  it('mostra só as condições em vigor', () => {
    expect(condicoes(completa())).toEqual([
      { id: 'tonto', nome: 'Tonto', efeito: 'Percepção −2', prazo: '2 rodadas', rodadas: 2 },
      { id: 'marca', nome: 'Sem nome', efeito: 'Brilha no escuro', prazo: 'Até ser removida', rodadas: undefined },
      { id: 'medo', nome: 'Medo', efeito: 'Luta −1', prazo: 'Até o fim da cena', rodadas: undefined },
    ])
    expect(removerCondicao(completa(), 'tonto').conditions).toHaveLength(3)
  })
  it('lista o desarmado, as armas em uso e as reações', () => {
    expect(ataques(vazia()).map(a => a.id)).toEqual(['desarmado'])
    expect(ataques(completa()).map(a => [a.id, a.detalhe])).toEqual([
      ['desarmado', 'Dano a definir, +2'], ['machadinha', '1d6 +2 cortante'], ['arco', '1d8'],
    ])
    expect(ataques(completa())[1].teste).toMatchObject({ id: 'luta', strike: 'melee', attack: true })
    expect(reacoes().map(r => r.detalhe)).toEqual(['Reflexos, defesa ativa', 'Resistência, defesa ativa'])
  })
  it('passa a rolagem para o laudo', () => {
    const s = completa(), teste = { id: 'conjuracao' }, inicio = rollStart('conjuracao')
    const { shape, plan } = prepareRoll(s, teste, inicio)
    expect(laudo(1, 'Conjuração', prepareRoll(s, teste, inicio))).toBeNull()
    const pronta = prepareRoll(s, teste, resetRoll(inicio, shape, { values: plan.dice.map((_, i) => i + 1) }))
    const l = laudo(1, 'Conjuração', pronta, pronta.total)!
    expect(l).toMatchObject({ total: pronta.total, veredito: 'Passou na DT ' + pronta.total })
    expect(l.dados.filter(d => d.conta).reduce((n, d) => n + d.valor, l.ajuste!)).toBe(l.total)
    expect(laudo(1, 'Conjuração', pronta, 99)!.veredito).toBe('Não passou na DT 99')
  })
})

describe('Perícias', () => {
  it('junta os dados da perícia e do atributo, sem o d20', () => {
    const luta = achar(pericias(completa()), 'luta')
    expect(luta).toMatchObject({ nome: 'Luta', atributo: 'For', grau: 2, dados: [4, 6, 4], ajuste: -1 })
    expect(pericias(vazia())).toHaveLength(26)
    expect(pericias(vazia()).every(p => p.grau === 0 && !p.dados.length)).toBe(true)
    expect(porAtributo(pericias(vazia())).flatMap(g => g.pericias)).toHaveLength(26)
  })
  it('na edição, a regra decide quem cabe e até que grau', () => {
    const cheia = periciasParaEditar(recruta())
    expect(achar(cheia, 'artes')).toMatchObject({ grau: 0, maximo: 0, motivo: 'Sem vaga' })
    expect(achar(cheia, 'medicina')).toMatchObject({ grau: 1, maximo: 1, motivo: 'Só duas perícias começam em grau 2.' })
    expect(achar(cheia, 'luta')).toMatchObject({ grau: 2, maximo: 2, motivo: undefined })
    const sobra = com(recruta(), { attributes: { ...recruta().attributes }, skills: [...recruta().skills, { id: 'artes', source: 'free', grade: 1 }] })
    expect(periciasParaEditar(sobra).filter(p => p.alerta)).toHaveLength(1)
  })
  it('marcar, subir e desmarcar gravam uma ficha válida', () => {
    let s = com(recruta(), { skills: [] })
    s = com(s, mudarGrau(s, 'reflexos', 1))
    s = com(s, mudarGrau(s, 'reflexos', 2))
    expect(s.skills).toEqual([{ id: 'reflexos', source: 'defense', grade: 2 }])
    expect(vagasDePericia(s)[1]).toEqual({ nome: 'Defesa obrigatória', usadas: 1, total: 1 })
    expect(mudarGrau(s, 'reflexos', 0).skills).toEqual([])
  })
})

describe('Habilidades', () => {
  it('escreve o custo e o impedimento pela regra', () => {
    const s = com(completa(), { pe: 0, abilities: [{ id: 'guardiao' }, { id: 'estrategista' }, { id: 'aclimatacao' }, { id: 'golpe-poderoso' }] })
    const [guardiao, estrategista, , golpe] = habilidades(s)
    expect(guardiao).toMatchObject({ aspecto: 'defesa', custo: 'Ativada, sem PE ou 1 PE', impedimento: undefined })
    expect(estrategista.impedimento).toBe('Faltam 2 PE')
    expect(golpe.naRolagem).toEqual({ kind: 'attack' })
    expect(habilidades(vazia())).toEqual([])
    expect(habilidades(com(vazia(), { abilities: [{ id: 'limite-expandido' }] }))[0]).toMatchObject({ usavel: false, custo: 'Sempre ativa' })
  })
  it('separa disponível, aprendida e bloqueada', () => {
    const s = com(recruta(), { abilities: [{ id: 'guardiao' }] })
    expect(estante(s, 'combate').pastas.map(p => p.estado)).toEqual(['disponivel', 'disponivel', 'disponivel', 'bloqueada', 'bloqueada', 'bloqueada'])
    expect(estante(s, 'combate').pastas.at(-1)).toMatchObject({ faltam: 2, falta: 'Faltam 2 pontos no aspecto' })
    expect(achar(estante(s, 'defesa').pastas, 'guardiao')).toMatchObject({ estado: 'aprendida', recusa: 'Guardião não permite repetição.' })
    expect(estante(recruta(), 'combate').pastas[1].recusa).toBe('Escolha no máximo três habilidades.')
    expect(estante(s, 'combate').pastas[1].recusa).toBeUndefined()
  })
  it('aprende, liga e esquece a aquisição certa', () => {
    let s = com(completa(), { abilities: [{ id: 'eficiencia' }] })
    s = com(s, aprender(s, 'eficiencia'))
    s = com(s, vincular(s, '0:eficiencia', 'a'))
    expect(habilidades(s).map(h => h.vinculo)).toEqual(['a', undefined])
    expect(esquecer(s, 'eficiencia').abilities).toEqual([{ id: 'eficiencia', target: 'a' }])
  })
})

describe('Essência', () => {
  it('a roleta fecha a íris sem efeito primário e conta as vagas', () => {
    expect(roleta(vazia())).toMatchObject({ conceito: undefined, motivo: undefined, formas: [], efeitos: [], vagasDeForma: 5, vagasDeEfeito: 5 })
    expect(roleta(recruta())).toMatchObject({ conceito: 'Luz', vagasDeForma: 4, vagasDeEfeito: 3 })
    expect(roleta(recruta()).motivo).toBeTruthy()
    expect(efeitosQueFaltam(recruta())).toHaveLength(15)
    expect(alternarEfeito(recruta(), 'dano').essence.effects).toEqual(['protecao'])
  })
  it('o custo que não fecha chega nulo, com o motivo', () => {
    const [clarao, muro, semCusto] = manifestacoes(completa())
    expect(clarao).toMatchObject({ custo: 5, falta: 'Faltam 2 PE', erros: [], campos: [{ rotulo: 'Alcance', valor: 'Médio (10 m)' }, { rotulo: 'Tempo', valor: 'Ação livre' }, { rotulo: 'Dano', valor: '1d6' }] })
    expect(muro).toMatchObject({ custo: 1, falta: undefined })
    expect(semCusto).toMatchObject({ custo: null, erros: ['Informe o subtotal dos efeitos em PE.'] })
    expect(manifestacoes(rascunho())[0]).toMatchObject({ custo: null, campos: [] })
  })
  it('a bancada vai e volta sem mudar a técnica', () => {
    for (const s of [completa(), rascunho()]) for (const t of s.manifestations) {
      expect(com(s, guardarManifestacao(s, { ...t, ...mudancaDaTecnica(tecnica(t)) }))).toEqual(s)
      const b = bancada(s, t)
      expect(b.efeitos).toHaveLength(3)
      t.effects.forEach((id, i) => expect(b.efeitos[i].map(e => e.id)).toContain(id))
    }
    expect(mudancaDaTecnica({ efeitos: [null, 'dano', null] })).toEqual({ effects: ['dano'] })
    expect(() => mudancaDaTecnica({ resolucao: 'outra' })).toThrow('outra')
  })
  it('a bancada mostra a conta da regra', () => {
    const s = completa()
    expect(bancada(s, s.manifestations[0])).toMatchObject({ custo: 5, dt: 15, conta: [{ rotulo: 'Tempo', valor: '+2' }, { rotulo: 'Alcance', valor: '+1' }] })
    expect(bancada(s, s.manifestations[0]).tempos.map(t => t.nome)).toEqual(['Livre', 'Movimento', 'Padrão', 'Completa', 'Duas rodadas'])
    const minimo = manifestacao('m', { subtotal: 1, time: 'completa' })
    expect(bancada(s, minimo).conta.at(-1)).toEqual({ rotulo: 'Mínimo', valor: '1 PE' })
    // Transmutação não se repete: some dos outros encaixes.
    const t = com(s, { essence: { ...s.essence, effects: ['transmutacao', 'dano'] }, manifestations: [manifestacao('x', { effects: ['transmutacao'] })] })
    expect(bancada(t, t.manifestations[0]).efeitos.map(l => l.map(e => e.id))).toEqual([['dano', 'transmutacao'], ['dano'], ['dano']])
  })
  it('cria e exclui', () => {
    const s = com(completa(), guardarManifestacao(completa(), novaManifestacao(completa(), 'nova')))
    expect(manifestacoes(s).at(-1)!.custo).toBeNull()
    expect(com(s, excluirManifestacao(s, 'nova'))).toEqual(completa())
    expect(novaManifestacao(vazia(), 'nova')).toMatchObject({ form: '', effects: [] })
  })
  it('prepara a ficha de conjuração', () => {
    const s = { ...completa(), pe: 6 }, [clarao, muro, semCusto] = s.manifestations
    expect(fichaDeConjuracao(s, undefined, emptyCast)).toMatchObject({ nome: '', parcelas: [], pe: { antes: 6, depois: null } })
    const form = { ...emptyCast, ...alternarCarta(emptyCast, 'a') }
    expect(fichaDeConjuracao(s, muro, form)).toMatchObject({ total: 3, parcelas: [{ nome: 'Técnica', valor: 1 }, { nome: 'a', valor: 2 }], pe: { antes: 6, depois: 3 }, falta: undefined })
    expect(fichaDeConjuracao(s, clarao, { ...emptyCast, ...desfechoDaRegra('interrupcao') })).toMatchObject({ total: 3, desfecho: 'interrupcao' })
    expect(fichaDeConjuracao({ ...s, pe: 4 }, clarao, emptyCast)).toMatchObject({ falta: 'Falta 1 PE', pe: { depois: null } })
    expect(fichaDeConjuracao(s, semCusto, emptyCast).falta).toBe('Informe o subtotal dos efeitos em PE.')
    expect(fichaDeConjuracao(s, muro, { ...emptyCast, cards: ['b'] }).falta).toBe('Falta o custo de b.')
  })
})

describe('Cartas', () => {
  it('na mão, trava o que a regra não deixa usar', () => {
    const { cartas, impedimentos } = mao(completa(), ['a'])
    expect(cartas.map(c => [c.id, c.naipe, c.custo, c.conhecida, c.escolhida])).toEqual([
      ['a', 'espadas', 2, true, true], ['b', 'copas', null, true, false], ['c', 'paus', null, false, false],
    ])
    expect(impedimentos).toEqual({ b: 'Falta o custo de b.', c: 'Carta desconhecida requer Versatilidade.' })
    const versatil = mao({ ...completa(), abilities: [{ id: 'versatilidade' }] })
    expect(achar(versatil.cartas, 'c')).toMatchObject({ custo: 3, conhecida: true })
    expect(cartasSemNaipe(completa()).map(c => c.id)).toEqual(['e'])
  })
  it('o baralho mostra o custo escrito e volta igual', () => {
    const s = completa(), b = baralho(s)
    expect(b).toMatchObject({ dominados: ['espadas', 'copas'], conhece: 0, leva: 0 })
    expect(b.cartas.map(c => c.custo)).toEqual([2, null, 1, 1])
    for (const { id, ...resto } of b.cartas) expect(com(s, mudarCarta(s, id, resto))).toEqual(s)
    expect(mudarCarta(s, 'a', { naipe: 'ouros', custo: null }).cards[0]).toMatchObject({ suit: 'utilidade', cost: null, name: 'a' })
  })
  it('cria, exclui e domina', () => {
    const s = com(completa(), criarCarta(completa(), 'nova', 'paus'))
    expect(s.cards.at(-1)).toEqual(carta('nova', { name: '', suit: 'efeitos', cost: null }))
    expect(com(s, excluirCarta(s, 'nova'))).toEqual(completa())
    expect(dominarNaipe(s, 'paus', true).essence.suits).toEqual(['ataque', 'controle', 'efeitos'])
    expect(dominarNaipe(s, 'espadas', false).essence.suits).toEqual(['controle'])
  })
})

describe('Mochila', () => {
  it('soma a carga como a regra', () => {
    for (const [, s] of TODAS)
      expect(carga(s).itens.reduce((n, i) => n + (i.espacos ?? 0), 0)).toBeCloseTo(calculate(s).load, 2)
    expect(carga(completa())).toMatchObject({ limite: 5 })
    expect(achar(itens(completa()), 'machadinha')).toMatchObject({ tipo: 'arma', espacos: 3, quantidade: 2, emUso: true, semProficiencia: undefined })
    expect(achar(itens(completa()), 'arco').semProficiencia).toBe(true)
    expect(achar(itens(completa()), 'kit').espacos).toBeNull()
  })
  it('pendura o que está em uso, com um lugar vago para arma', () => {
    expect(equipado(vazia()).lugares.map(l => l.id)).toEqual(['weapon', 'shield', 'armor'])
    expect(equipado(completa()).lugares.map(l => [l.id, l.item?.dados])).toEqual([
      ['weapon:machadinha', '1d6 +2 cortante'], ['shield:escudo', '+3 na Defesa'], ['armor', undefined], ['weapon:arco', '1d8'], ['weapon', undefined],
    ])
    expect(opcoesDoLugar(completa(), 'weapon').map(o => o.id)).toEqual(['faca'])
  })
  it('troca e guarda pela regra', () => {
    const s = completa(), emUso = (m: Partial<Sheet>) => com(s, m).items.filter(x => x.equipped).map(x => x.id)
    expect(emUso(trocarNoLugar(s, 'weapon:arco', 'faca'))).toEqual(['machadinha', 'faca', 'escudo'])
    expect(emUso(trocarNoLugar(s, 'shield:escudo'))).toEqual(['machadinha', 'arco'])
    expect(emUso(trocarNoLugar(s, 'armor', 'colete'))).toEqual(['machadinha', 'arco', 'escudo', 'colete'])
    const dois = com(s, { items: [...s.items, item('broquel', { kind: 'shield' })] })
    expect(usarItem(dois, 'broquel', true).items.filter(x => x.kind === 'shield' && x.equipped).map(x => x.id)).toEqual(['broquel'])
    expect(usarItem(s, 'sumiu', true).items).toEqual(s.items)
  })
  it('tira do limite o que a regra tira por implante', () => {
    expect(implantes(completa()).implantes).toEqual([
      { id: 'olho', nome: 'Olho', instalado: true, custo: 2, detalhe: 'Instalado há 12 dias, cibernético' },
      { id: 'placa', nome: 'Placa', instalado: false, custo: 0, detalhe: 'Fora do corpo' },
    ])
    expect(implantes({ ...completa(), abilities: [{ id: 'implantes-adaptados' }] }).implantes[0].custo).toBe(1)
    expect(removerImplante(completa(), 'olho').implants).toHaveLength(1)
  })
  it('movimenta o dinheiro e escreve a ação', () => {
    const s = completa()
    expect(movimentar(s, { tipo: 'saida', valor: 2.5, motivo: ' Café ', saldo: 10 })).toMatchObject({ ficha: { money: 10 }, acao: 'Saída de 2,5 · Café' })
    expect(acaoDoMovimento({ tipo: 'entrada', valor: 1250, motivo: '' })).toBe('Entrada de 1.250')
    expect(() => movimentar(s, { tipo: 'saida', valor: 20, motivo: '', saldo: 0 })).toThrow('Dinheiro insuficiente.')
  })
})

describe('Pendências', () => {
  it('leva cada uma à etapa dela, com ids distintos', () => {
    for (const [, s] of TODAS) {
      const lista = pendencias(s)
      expect(new Set(lista.map(p => p.id)).size).toBe(lista.length)
      expect(lista.every(p => p.etapa >= 1 && p.etapa < ETAPAS.length)).toBe(true)
    }
    expect(pendencias(recruta())).toEqual([])
    expect(pendencias(vazia())[0]).toMatchObject({ etapa: 1, lugar: 'identity', texto: 'Informe o nome do personagem.' })
  })
  it('o trilho não cobra o que a pessoa ainda não viu', () => {
    expect(etapas(vazia(), 1).map(e => e.situacao)).toEqual(['falta', ...Array(6).fill('a-fazer')])
    expect(etapas(recruta(), 7).every(e => e.situacao === 'completa')).toBe(true)
    const todas = etapas(rascunho(), 7)
    expect(todas.at(-1)!.situacao).toBe('a-fazer')
    expect(todas.reduce((n, e) => n + (e.faltam ?? 0), 0)).toBe(pendencias(rascunho()).length)
  })
})
