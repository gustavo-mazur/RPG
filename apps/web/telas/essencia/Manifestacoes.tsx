'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Botao, Janela, Manifestacao, Manifestacoes as Grade, Painel } from '@rpg/ui/src/dossie'
import { manifestacoes, type ManifestacaoDaFicha } from '../../traducao/essencia'
import { calculate } from '@rpg/rules'
import { useFichaAberta, useSoLeitura } from '../../app/_rotas/ficha'
import { useAbrirRolagem } from '../rolagem'
import { DoLivro } from './DoLivro'
import type { Montagem } from './useBancada'

/** Quantas cabem em duas colunas ao lado da escolhida. Acima disso, "Ver todas" abre um popup. */
const CABEM = 6

/** Só existe na ficha em jogo, onde há painel de rolagem. */
function Conjurar({ id, disabled }: { id: string; disabled: boolean }) {
  const rolar = useAbrirRolagem()
  return <Botao disabled={disabled} onClick={() => rolar({ tipo: 'manifestacao', id })}>Conjurar</Botao>
}

/** A escolhida inteira, com as ações dela, e todas ao lado. Conjurar abre o painel de rolagem; editar, a bancada. */
export function Manifestacoes({ ficha, aoMontar }: { ficha: Sheet; aoMontar: (montagem: Montagem) => void }) {
  const emJogo = useFichaAberta().estado.personagem?.active
  const lendo = useSoLeitura(), [noLivro, abrirLivro] = useState(false)
  const [marcada, marcar] = useState('')
  const [todas, verTodas] = useState(false)
  const lista = manifestacoes(ficha, emJogo ? undefined : calculate(ficha).maxPe), atual = lista.find(m => m.id === marcada) ?? lista[0]
  const falta = !ficha.essence.forms.length || !ficha.essence.effects.length
  const nova = !lendo && <Botao tipo="pequeno" disabled={falta} onClick={() => aoMontar({ tipo: 'criar' })}>Nova manifestação</Botao>
  if (!atual) return <Painel titulo="Manifestações" acoes={nova}>
    <p className="essencia-nada">{falta && !lendo ? 'Indique as formas e os efeitos conhecidos para montar uma manifestação.' : 'Nenhuma manifestação.'}</p>
  </Painel>

  const { erros, id, ...inteira } = atual, sobram = lista.length > CABEM
  // No rascunho não há o que conjurar: só a lista, e tocar em uma abre a bancada.
  if (!emJogo) {
    const linhas = (quais: typeof lista) => quais.map(({ id: qual, erros: _, ...m }) => <li key={qual}>
      <Manifestacao {...m} compacta travaSemCusto={false} aoEscolher={() => { verTodas(false); aoMontar({ tipo: 'editar', id: qual }) }} />
    </li>)
    return <Painel titulo="Manifestações" acoes={<>
      {sobram && <Botao tipo="pequeno" onClick={() => verTodas(true)}>{`Ver todas (${lista.length})`}</Botao>}
      {nova}
    </>}>
      <div className="essencia-montadas"><Grade rotulo="Manifestações" compactas>{linhas(lista.slice(0, CABEM))}</Grade></div>
      <Janela aberta={todas} titulo="Manifestações" largura="grande" aoFechar={() => verTodas(false)}>
        <Grade rotulo="Todas as manifestações" compactas>{linhas(lista)}</Grade>
      </Janela>
    </Painel>
  }
  // A escolhida nunca some da lista curta.
  const curta = sobram ? [...lista.slice(0, CABEM - 1), ...(lista.indexOf(atual) >= CABEM - 1 ? [atual] : lista.slice(CABEM - 1, CABEM))] : lista
  const linha = ({ id: qual, erros: _, ...m }: ManifestacaoDaFicha) => <li key={qual}>
    <Manifestacao {...m} compacta travaSemCusto={false} escolhida={qual === id} aoEscolher={() => { marcar(qual); verTodas(false) }} />
  </li>
  return <Painel titulo="Manifestações" acoes={<>
    {sobram && <Botao tipo="pequeno" onClick={() => verTodas(true)}>{`Ver todas (${lista.length})`}</Botao>}
    {nova}
  </>}>
    <div className="essencia-lista" data-uma={lista.length === 1 || undefined}>
      <div className="essencia-escolhida" role="group" aria-label={'Escolhida: ' + (inteira.nome.trim() || 'Sem nome')}>
        <Manifestacao {...inteira} travaSemCusto={false} aoEscolher={() => lendo ? abrirLivro(true) : aoMontar({ tipo: 'editar', id })} />
        <div className="essencia-acoes">
          {lendo ? <Botao onClick={() => abrirLivro(true)}>No livro</Botao> : <>
            <Conjurar id={id} disabled={inteira.custo === null} />
            <Botao onClick={() => aoMontar({ tipo: 'editar', id })}>Editar</Botao>
            {erros[0] && <p data-falta>{erros[0]}</p>}
          </>}
        </div>
      </div>
      {lista.length > 1 && <Grade rotulo="Manifestações" compactas>{curta.map(linha)}</Grade>}
    </div>
    <Janela aberta={todas} titulo="Manifestações" largura="grande" aoFechar={() => verTodas(false)}>
      <Grade rotulo="Todas as manifestações" compactas>{lista.map(linha)}</Grade>
    </Janela>
    {lendo && <Janela aberta={noLivro} titulo={inteira.nome.trim() || 'Sem nome'} largura="grande" aoFechar={() => abrirLivro(false)}>
      <DoLivro ficha={ficha} tecnica={ficha.manifestations.find(m => m.id === id)!} />
    </Janela>}
  </Painel>
}
