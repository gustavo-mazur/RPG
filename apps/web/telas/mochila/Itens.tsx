'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Botao, Busca, Item, Janela, Painel, VagaDeItem } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { itens, procurarItens } from '../../traducao/mochila'

type Lista = ReturnType<typeof itens>
const GRUPOS = [{ preparado: true, nome: 'Preparados', novo: 'Novo item preparado' }, { preparado: false, nome: 'Carregados', novo: 'Novo item carregado' }]
/** Quantos cartões de cada grupo aparecem sem rolar no computador. */
const A_VISTA = 2

/** O nome inteiro e a descrição ficam no popup do item. */
const cartoes = (lista: Lista, vendo: string | null, aoVer: (id: string) => void) =>
  lista.map(({ id, preparado: _, descricao: __, ...x }) => <li key={id}><Item {...x} escolhido={vendo === id} onClick={() => aoVer(id)} /></li>)

/** Os itens em dois grupos, com busca. Tocar em um abre o que ele tem e o que dá para fazer com ele. */
export function Itens({ ficha, vendo, aoVer, aoCriar }: { ficha: Sheet; vendo: string | null; aoVer: (id: string) => void; aoCriar: (preparado: boolean) => void }) {
  const lendo = useSoLeitura()
  const [busca, buscar] = useState('')
  const [todos, verTodos] = useState(false)
  const tudo = itens(ficha), achados = procurarItens(ficha, busca)
  const doGrupo = (lista: Lista, preparado: boolean) => lista.filter(x => x.preparado === preparado)
  const sobra = GRUPOS.some(g => doGrupo(tudo, g.preparado).length > A_VISTA)
  return <Painel titulo="Itens" className="mochila-itens">
    <div className="mochila-grupos">
      <div className="mochila-busca"><Busca rotulo="Buscar item" valor={busca} aoMudar={buscar} /></div>
      {GRUPOS.map(({ preparado, nome, novo }) => {
        const lista = doGrupo(achados, preparado)
        return <section key={nome} className="mochila-grupo" aria-label={nome}>
          <header>
            <h3>{nome}</h3>
            {preparado && sobra && <Botao tipo="pequeno" onClick={() => verTodos(true)}>{`Ver todos (${tudo.length})`}</Botao>}
            {!lendo && <Botao tipo="pequeno" aria-label={novo} onClick={() => aoCriar(preparado)}>Novo</Botao>}
          </header>
          <ul className="dv-campos-rola">
            {cartoes(lista, vendo, aoVer)}
            {!lista.length && (busca.trim()
              ? <li className="mochila-nada">Nada encontrado aqui.</li>
              : lendo ? <li className="mochila-nada">Nenhum item.</li> : <li><VagaDeItem rotulo={preparado ? 'Item preparado' : 'Item carregado'} onClick={() => aoCriar(preparado)} /></li>)}
          </ul>
        </section>
      })}
    </div>
    <Janela aberta={todos} titulo="Todos os itens" largura="grande" aoFechar={() => verTodos(false)}>
      {todos && GRUPOS.map(({ preparado, nome }) => <section key={nome} className="mochila-grupo mochila-todos" aria-label={nome}>
        <h3>{nome}</h3>
        <ul>{cartoes(doGrupo(tudo, preparado), vendo, id => { verTodos(false); aoVer(id) })}</ul>
      </section>)}
    </Janela>
  </Painel>
}
