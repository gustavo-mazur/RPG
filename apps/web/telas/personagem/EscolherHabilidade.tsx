'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Busca, EstanteDeHabilidades, Janela, PastaDeHabilidade } from '@rpg/ui/src/dossie'
import { aprender, estante, porNivel } from '../../traducao/habilidades'
import { semAcento } from '../../traducao/texto'
import { ASPECTOS_DA_PECA } from '../../traducao/vocabulario'
import type { Mudar } from './useEdicao'

type Props = { ficha: Sheet; mudar: Mudar; aberta: boolean; aoFechar: () => void }

/** Todas as habilidades, uma estante por aspecto, com busca. Os aspectos mais altos vêm primeiro. */
export function EscolherHabilidade({ ficha, mudar, aberta, aoFechar }: Props) {
  return <Janela aberta={aberta} titulo="Escolher habilidade" largura="grande" aoFechar={aoFechar}>
    {aberta && <Miolo ficha={ficha} mudar={mudar} />}
  </Janela>
}

function Miolo({ ficha, mudar }: Pick<Props, 'ficha' | 'mudar'>) {
  const [busca, buscar] = useState('')
  const total = ficha.abilities.length
  return <div className="personagem-popup">
    <div className="personagem-popup-alto">
      <Busca rotulo="Buscar habilidade" valor={busca} aoMudar={buscar} />
      <p role="status"><b>{total} de 3.</b> {total < 3 ? 'Abra uma pasta para ler e aprender.' : 'Retire uma para aprender outra.'}</p>
    </div>
    <Estantes ficha={ficha} mudar={mudar} busca={busca} />
  </div>
}

/** As estantes com o que a busca encontra. Sem busca, as 36 habilidades. */
export function Estantes({ ficha, mudar, busca = '' }: Pick<Props, 'ficha' | 'mudar'> & { busca?: string }) {
  const procurada = semAcento(busca)
  const estantes = ASPECTOS_DA_PECA.daPeca.map(a => estante(ficha, a)).sort((a, b) => b.valor - a.valor)
    .map(e => ({ ...e, pastas: porNivel(e.pastas).filter(p => semAcento(p.nome + ' ' + p.texto).includes(procurada)) })).filter(e => e.pastas.length)
  return <>
    <div className="personagem-estantes">{estantes.map(({ aspecto, valor, pastas }) => <EstanteDeHabilidades key={aspecto} aspecto={aspecto} valor={valor}>
      {pastas.flatMap(({ id, vezes, recusa, ...p }) => {
        const pegar = recusa ? undefined : () => mudar(s => aprender(s, id))
        return [
          <PastaDeHabilidade key={id} {...p} aoAprender={pegar} />,
          // A que pode repetir ganha outra pasta, igual às que ainda não foram aprendidas.
          vezes > 0 && pegar && <PastaDeHabilidade key={id + '-de-novo'} {...p} nome={p.nome + ', de novo'} estado="disponivel" aoAprender={pegar} />,
        ].filter(Boolean)
      })}
    </EstanteDeHabilidades>)}</div>
    {!estantes.length && <p>Nenhuma habilidade encontrada.</p>}
  </>
}
