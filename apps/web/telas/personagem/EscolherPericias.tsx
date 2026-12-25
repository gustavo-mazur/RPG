'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Busca, Janela, PericiaEditavel } from '@rpg/ui/src/dossie'
import { mudarGrau, periciasParaEditar, porAtributo } from '../../traducao/pericias'
import { textoDaPericia } from '../../traducao/personagem'
import { semAcento } from '../../traducao/texto'
import { Vagas } from './PericiasEmEdicao'
import type { Mudar } from './useEdicao'

type Props = { ficha: Sheet; mudar: Mudar; aberta: boolean; aoFechar: () => void }

/** Todas as perícias, por atributo, com busca. A explicação embaixo acompanha a perícia apontada. */
export function EscolherPericias({ ficha, mudar, aberta, aoFechar }: Props) {
  return <Janela aberta={aberta} titulo="Escolher perícias" largura="grande" aoFechar={aoFechar}>
    {aberta && <Miolo ficha={ficha} mudar={mudar} />}
  </Janela>
}

function Miolo({ ficha, mudar }: Pick<Props, 'ficha' | 'mudar'>) {
  const [busca, buscar] = useState('')
  const [apontada, apontar] = useState('')
  const grupos = porAtributo(periciasParaEditar(ficha).filter(p => semAcento(p.nome).includes(semAcento(busca))))
  const sobre = apontada ? textoDaPericia(apontada) : null
  return <div className="personagem-popup">
    <div className="personagem-popup-alto"><Busca rotulo="Buscar perícia" valor={busca} aoMudar={buscar} /><Vagas ficha={ficha} /></div>
    <div className="personagem-grupos">{grupos.map(({ atributo, nome, pericias }) => <section key={atributo} aria-label={nome}>
      <h3>{nome}</h3>
      <ul>{pericias.map(({ id, doAtributo, ...p }) => <li key={id} onPointerEnter={() => apontar(id)} onFocus={() => apontar(id)}>
        <PericiaEditavel {...p} compacta aoMudarGrau={grau => mudar(s => mudarGrau(s, id, grau))} />
      </li>)}</ul>
    </section>)}</div>
    {!grupos.length && <p role="status">Nenhuma perícia encontrada.</p>}
    <p className="personagem-sobre">{sobre ? <><b>{sobre.nome}.</b> {sobre.texto} <b>Aspectos:</b> {sobre.aspectos.join(', ') || 'nenhum'}.</> : 'Aponte uma perícia para ler sobre ela.'}</p>
  </div>
}
