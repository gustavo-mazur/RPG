'use client'
import { useState } from 'react'
import { Botao, Janela, Manifestacao, Manifestacoes } from '@rpg/ui/src/dossie'
import { useAba, useSoLeitura } from '../../app/_rotas/ficha'
import type { ManifestacaoDaFicha } from '../../traducao/essencia'
import { useConjuracao } from './useConjuracao'

/** Inteiras, cabem três. Acima disso, a escolhida fica inteira e todas aparecem compactas ao lado, em duas fileiras. */
const INTEIRAS = 3, COMPACTAS = 8
/** Letras dos campos que cabem em uma linha do bilhete. */
const LARGO = 28

export function Tecnicas() {
  const { lista, id, feita, escolher } = useConjuracao()
  const [, irPara] = useAba(), lendo = useSoLeitura()
  const [todas, verTodas] = useState(false)
  const peca = ({ id: qual, erros: _, ...m }: ManifestacaoDaFicha, compacta = false) => <li key={qual} data-apertada={!compacta && (m.campos ?? []).reduce((n, c) => n + c.valor.length, 0) > LARGO || undefined}>
    <Manifestacao {...m} compacta={compacta} escolhida={qual === id} usada={feita?.id === qual} aoEscolher={() => { verTodas(false); escolher(qual) }} />
  </li>
  if (!lista.length) return <section className="jogar-tecnicas" data-vazia aria-label="Manifestações">
    <p>Nenhuma manifestação.</p>{!lendo && <Botao tipo="pequeno" onClick={() => irPara('essencia')}>Criar em Essência</Botao>}
  </section>
  if (lista.length <= INTEIRAS) return <section className="jogar-tecnicas" aria-label="Manifestações"><Manifestacoes rotulo="Manifestações">{lista.map(m => peca(m))}</Manifestacoes></section>
  const escolhida = lista.find(m => m.id === id), sobram = lista.length > COMPACTAS
  return <section className="jogar-tecnicas" data-muitas aria-label="Manifestações">
    <ul aria-label="Manifestação escolhida">{escolhida && peca(escolhida)}</ul>
    <div>
      <Manifestacoes rotulo="Manifestações" compactas>{(sobram ? lista.slice(0, COMPACTAS - 1) : lista).map(m => peca(m, true))}
        {sobram && <li className="jogar-ver-todas"><Botao tipo="pequeno" onClick={() => verTodas(true)}>Ver todas as {lista.length}</Botao></li>}</Manifestacoes>
    </div>
    <Janela aberta={todas} titulo="Manifestações" largura="grande" aoFechar={() => verTodas(false)}><Manifestacoes rotulo="Todas as manifestações">{lista.map(m => peca(m))}</Manifestacoes></Janela>
  </section>
}
