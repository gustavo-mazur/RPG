'use client'
import { useMemo, useState } from 'react'
import { advanceRound, advanceScene } from '@rpg/rules'
import { Botao, Condicoes, Rodada, type CondicaoAtiva } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { condicoes, removerCondicao } from '../../traducao/combate'
import { useJogo } from './contexto'
import { JanelaDeCondicoes } from './JanelaDeCondicoes'

/** Lado a lado cabem duas. As outras ficam na janela, com o efeito de todas. */
const CABEM = 2

/** Metade da largura: sai o efeito, e o prazo encolhe. */
const curta = ({ efeito: _, ...c }: CondicaoAtiva): CondicaoAtiva => ({ ...c, prazo: c.prazo === 'Até ser removida' ? undefined : c.prazo === 'Até o fim da cena' ? '1 cena' : c.prazo })

export function RodadaECondicoes() {
  const { s, fazer } = useJogo()
  const lendo = useSoLeitura()
  const [janela, abrir] = useState<'lista' | 'nova' | null>(null)
  const lista = condicoes(s), varias = lista.length > 1
  // A peça compara a lista para saber quem saiu: a mesma ficha dá sempre a mesma lista.
  const aVista = useMemo(() => condicoes(s).slice(0, CABEM).map((c, _, todas) => todas.length > 1 ? curta(c) : c), [s])
  const remover = (id: string) => fazer('Remover ' + (lista.find(c => c.id === id)?.nome ?? 'condição'), f => ({ ...f, ...removerCondicao(f, id) }))
  return <>
    <Rodada valor={s.round} {...!lendo && { aoNovaRodada: () => fazer('Nova rodada', advanceRound), aoNovaCena: () => fazer('Nova cena', advanceScene) }} />
    <div className="jogar-condicoes" data-varias={varias || undefined}>
      {lendo && !lista.length ? <p className="jogar-nada">Nenhuma condição.</p>
        : <Condicoes condicoes={aVista} {...!lendo && { aoRemover: remover, aoAdicionar: () => abrir('nova') }} />}
      {lista.length > 0 && <Botao tipo="pequeno" onClick={() => abrir('lista')}>{varias ? `Ver todas (${lista.length})` : lendo ? 'Ler' : 'Editar'}</Botao>}
    </div>
    <JanelaDeCondicoes modo={janela} aoFechar={() => abrir(null)} />
  </>
}
