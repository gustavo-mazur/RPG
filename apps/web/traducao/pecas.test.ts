import { emptyCast } from '@rpg/rules'
import * as d from '@rpg/ui/src/dossie'
import { createElement as el, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { atributosDaFicha, distribuicao, rodaDeAspectos } from './atributos'
import { baralho, mao } from './cartas'
import { condicoes, medidores } from './combate'
import { bancada, fichaDeConjuracao, manifestacoes, roleta } from './essencia'
import { completa, TODAS } from './fichas'
import { estante, habilidades } from './habilidades'
import { cracha, credencial } from './identidade'
import { carga, equipado, implantes, itens } from './mochila'
import { etapas, pendencias } from './pendencias'
import { pericias, periciasParaEditar } from './pericias'

// As peças de verdade recebem as traduções: o React acusa propriedade estranha e chave repetida.
const nada = () => {}
beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(nada) })
afterEach(() => { vi.restoreAllMocks() })
const desenhar = (peca: ComponentType<any>, props: object) => renderToStaticMarkup(el(peca, props))

it.each(TODAS)('a ficha %s desenha em todas as peças', (_, s) => {
  const m = medidores(s)
  desenhar(d.Cracha, cracha(s))
  desenhar(d.Credencial, { ...credencial(s, { description: '', history: '' }), aberta: true })
  desenhar(d.MedidorPV, m.pv); desenhar(d.MedidorPE, m.pe); desenhar(d.MedidorSobrecarga, m.sobrecarga)
  for (const a of atributosDaFicha(s)) desenhar(d.Atributo, a)
  desenhar(d.DistribuirAtributos, { ...distribuicao(s), aoMudar: nada })
  desenhar(d.RodaDeAspectos, { ...rodaDeAspectos(s), aoEscolher: nada })
  desenhar(d.Condicoes, { condicoes: condicoes(s), rotulo: 'Condições' })
  for (const { id, doAtributo, ...p } of pericias(s)) desenhar(d.Pericia, { ...p, aoEscolher: nada })
  for (const { id, doAtributo, ...p } of periciasParaEditar(s)) desenhar(d.PericiaEditavel, { ...p, aoMudarGrau: nada })
  for (const h of habilidades(s)) desenhar(d.Habilidade, { nome: h.nome, aspecto: h.aspecto, custo: h.custo, children: h.texto })
  for (const p of estante(s, 'combate').pastas) desenhar(d.PastaDeHabilidade, p)
  desenhar(d.RoletaDaEssencia, { ...roleta(s), aoEscolherForma: nada, aoEscolherEfeito: nada })
  for (const x of manifestacoes(s)) desenhar(d.Manifestacao, { ...x, aoEscolher: nada })
  for (const t of s.manifestations) {
    desenhar(d.BancadaDeManifestacao, { ...bancada(s, t), aoMudar: nada, aoUsar: nada, aoExcluir: nada })
    desenhar(d.FichaDeConjuracao, { ...fichaDeConjuracao(s, t, emptyCast), aoMudarDesfecho: nada, aoRolar: nada, aoConjurar: nada })
  }
  const { cartas, motivo } = mao(s)
  desenhar(d.MaoDeCartas, { cartas, motivo, aoEscolher: nada })
  desenhar(d.CaixaDoBaralho, baralho(s))
  for (const { id, preparado, ...i } of itens(s)) desenhar(d.Item, i)
  desenhar(d.EstojoDeCarga, carga(s))
  const { lugares, defesa } = equipado(s)
  desenhar(d.SuporteDoEquipado, { lugares, defesa, aoEscolher: nada, aoTrocar: nada, aoGuardar: nada })
  desenhar(d.BaiaDeImplantes, implantes(s))
  desenhar(d.QuadroDePendencias, { pendencias: pendencias(s), aoEscolher: nada })
  desenhar(d.TrilhoDeEtapas, { etapas: etapas(s, 7), atual: 'perfil' })
  expect(vi.mocked(console.error).mock.calls).toEqual([])
})

it('as condições chegam à etiqueta', () => {
  const html = desenhar(d.Condicoes, { condicoes: condicoes(completa()), rotulo: 'Condições' })
  for (const escrito of ['Tonto', 'Percepção −2', '2 rodadas', 'Até o fim da cena']) expect(html).toContain(escrito)
})

it('o custo que falta aparece como "?" e não aceita clique', () => {
  const s = completa(), { cartas, motivo } = mao(s)
  const semCusto = desenhar(d.Manifestacao, { ...manifestacoes(s)[2], aoEscolher: nada })
  expect(semCusto).toContain('<b>?</b>')
  expect(semCusto).toContain('aria-disabled="true"')
  expect(desenhar(d.Carta, { ...cartas[1], motivo })).toContain('aria-disabled="true"')
})
