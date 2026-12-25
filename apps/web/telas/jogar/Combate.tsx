'use client'
import { useState } from 'react'
import { Ataque, Golpes, Icone, IconeCombate, Janela, Reacao, type PropsGolpe } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { ataques, reacoes, type GolpeDaFicha } from '../../traducao/combate'
import type { PedidoDeRolagem } from '../rolagem'
import { useJogo } from './contexto'
import { temDados } from './pendente'
import { RodadaECondicoes } from './RodadaECondicoes'

/** Lugares da peça para ataques. O que passar disso abre em uma janela. */
const LUGARES = 2

export function Combate() {
  const { estado } = useFichaAberta()
  const { s, rolar } = useJogo()
  const [todos, verTodos] = useState(false)
  const lista = ataques(s), cabem = lista.length <= LUGARES
  const peca = (g: GolpeDaFicha<string>, pedido: PedidoDeRolagem): Pick<PropsGolpe, 'nome' | 'detalhe' | 'escolhido' | 'aoEscolher'> =>
    ({ nome: g.nome, detalhe: g.detalhe, escolhido: temDados(estado.espera, s, pedido), aoEscolher: () => { verTodos(false); rolar(pedido) } })
  const ataque = (g: (typeof lista)[number]) => <li key={g.id}><Ataque {...peca(g, { tipo: 'ataque', id: g.id })} icone={<Icone nome={g.icone} />} /></li>
  // Com muitas armas, a primeira em uso fica à mão.
  return <section className="jogar-combate" aria-label="Atacar e reagir">
    <Golpes
      ataques={cabem ? lista.map(ataque) : <>{ataque(lista[1])}
        <li><Ataque nome="Mais ataques" detalhe={`${lista.length} no total`} icone={<Icone nome="mais" />} aoEscolher={() => verTodos(true)} /></li></>}
      reacoes={reacoes().map(g => <li key={g.id}><Reacao {...peca(g, { tipo: 'reacao', id: g.id as 'reflexos' })} icone={<IconeCombate nome={g.icone} />} /></li>)} />
    <RodadaECondicoes />
    <Janela aberta={todos} titulo="Ataques" largura="grande" aoFechar={() => verTodos(false)}><ul className="jogar-ataques">{lista.map(ataque)}</ul></Janela>
  </section>
}
