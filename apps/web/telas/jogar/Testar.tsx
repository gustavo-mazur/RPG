'use client'
import { useState } from 'react'
import { Botao, Busca, Janela, Painel, Pericia, Pericias } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { pericias, porAtributo, type PericiaDaFicha } from '../../traducao/pericias'
import { semAcento } from '../../traducao/texto'
import type { PedidoDeRolagem } from '../rolagem'
import { useJogo } from './contexto'
import { temDados } from './pendente'

/** Placas inteiras que cabem no painel. Acima disso, a versão compacta. */
const INTEIRAS = 8, COMPACTAS = 14

/** As perícias treinadas, a busca em todas e a janela com a lista inteira. */
export function Testar() {
  const { estado } = useFichaAberta()
  const { s, rolar } = useJogo()
  const [busca, buscar] = useState('')
  const [todas, verTodas] = useState(false)
  const lista = pericias(s), procura = semAcento(busca)
  const achadas = (procura ? lista.filter(p => semAcento(p.nome).includes(procura)) : lista.filter(p => p.grau)).toSorted((a, b) => b.grau - a.grau)
  const compacta = achadas.length > INTEIRAS, sobram = achadas.length - COMPACTAS
  const peca = ({ id, doAtributo: _, ...p }: PericiaDaFicha, curta: boolean) => {
    const pedido: PedidoDeRolagem = { tipo: 'pericia', id }
    return <li key={id}><Pericia {...p} compacta={curta} escolhida={temDados(estado.espera, s, pedido)} aoEscolher={() => { verTodas(false); rolar(pedido) }} /></li>
  }
  return <Painel titulo="Testar" className="jogar-testar" acoes={<>
    <Botao tipo="pequeno" onClick={() => verTodas(true)}>Ver todas</Botao><Busca rotulo="Buscar perícia" valor={busca} aoMudar={buscar} />
  </>}>
    {achadas.length ? <Pericias rotulo="Perícias" compactas={compacta}>{achadas.slice(0, COMPACTAS).map(p => peca(p, compacta))}</Pericias>
      : <p className="jogar-nada">{procura ? 'Nenhuma perícia com esse nome.' : 'Nenhuma perícia treinada.'}</p>}
    {sobram > 0 && <p className="jogar-nada">Mais {sobram} em “Ver todas”.</p>}
    <Janela aberta={todas} titulo="Perícias" largura="grande" aoFechar={() => verTodas(false)}><div className="jogar-pericias">
      {porAtributo(lista).map(g => <section key={g.atributo}><h3>{g.nome}</h3><Pericias rotulo={g.nome} compactas>{g.pericias.map(p => peca(p, true))}</Pericias></section>)}
    </div></Janela>
  </Painel>
}
