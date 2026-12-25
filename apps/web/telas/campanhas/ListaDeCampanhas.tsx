'use client'
import { useRef, useState } from 'react'
import { PastaDeCampanha } from '@rpg/ui/src/dossie'
import type { PastaDaLista } from '../../traducao/campanhas'
import { Folha } from '../moldura'

type Props = { pastas: readonly PastaDaLista[]; aoAbrir: (id: string) => void; aoSair: (id: string) => void }

/** Uma pasta por campanha. Convidar e levar ficha se resolvem dentro da campanha. */
export function ListaDeCampanhas({ pastas, aoAbrir, aoSair }: Props) {
  const raiz = useRef<HTMLElement>(null)
  const [recado, avisar] = useState('')
  return <section ref={raiz} tabIndex={-1} className="campanhas-lista" aria-label="Suas campanhas">
    {pastas.map(pasta => {
      const abrir = () => aoAbrir(pasta.id)
      if (pasta.tipo === 'mestre') return <PastaDeCampanha key={pasta.id} tipo="mestre" titulo={pasta.titulo} personagens={pasta.personagens}
        aoAbrir={abrir} aoConvidar={abrir} />
      // As outras fichas da própria pessoa aparecem com as do grupo: a pasta só tem um lugar grande.
      return <PastaDeCampanha key={pasta.id} tipo="jogador" titulo={pasta.titulo} mestre={pasta.mestre} eu={pasta.eu}
        colegas={[...pasta.outrasMinhas, ...pasta.colegas]} aoAbrir={abrir} aoLevarFicha={abrir} depoisDeSair="some" aoSair={() => {
          raiz.current?.focus()
          avisar(`Você saiu da campanha ${pasta.titulo}.`)
          aoSair(pasta.id)
        }} />
    })}
    {!pastas.length && <Folha titulo="Nenhuma campanha ainda">
      <p>Crie a sua, e você será o mestre, ou entre com o código de quem vai mestrar.</p>
    </Folha>}
    <p role="status" className="dv-oculto">{recado}</p>
  </section>
}
