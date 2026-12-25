'use client'

import { animate } from 'animejs/animation'
import { useId, useRef } from 'react'
import { Ligacao } from '../botoes/Ligacao'
import { Segmentos } from '../botoes/Segmentos'
import { Moldura } from '../moldura/Moldura'
import { TEMPO } from '../movimento/tempos'
import { useDeslize } from '../movimento/useDeslize'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Parafuso } from '../pecas/Metal'
import { Carimbo } from '../pecas/Papel'
import { PRANCHETA, QUADRO } from './formasFicha'
import { descreverLaudo, MioloDoLaudo, type LaudoDeTeste } from './Laudo'
import { AcaoDaFicha, PresilhaDaFicha, TrilhoDaFicha } from './PecasDaFicha'
import { CARIMBOS, DESFECHOS, etapaDe, type Desfecho } from './texto'

export type PropsFichaDeConjuracao = {
  /** Vazio quer dizer que nenhuma manifestação foi escolhida. */
  nome: string
  dt: number | null
  /** Parcelas do custo, já calculadas. A primeira é a técnica; as outras são as cartas. */
  parcelas: readonly { nome: string; valor: number }[]
  /** Quanto será pago com o desfecho marcado. */
  total: number
  desfecho: Desfecho
  aoMudarDesfecho: (desfecho: Desfecho) => void
  /** `depois` nulo quando não há como pagar. */
  pe: { antes: number; depois: number | null }
  aoRolar: () => void
  aoConjurar: () => void
  /** Qual ação é o botão grande. Com `rolar`, conjurar sem rolar fica como a segunda ação, em texto. */
  principal?: 'conjurar' | 'rolar'
  /** Motivo de não poder conjurar, como "Faltam 2 PE". Desliga o botão. */
  falta?: string
  /** O que já aconteceu com esta conjuração. */
  carimbo?: Desfecho | null
  /** Cresce a cada conjuração, para o carimbo bater. Em 0 ele já estava no papel. */
  vez?: number
  /** Com valor, a mesma folha mostra o teste no lugar da conjuração. */
  laudo?: LaudoDeTeste | null
  aoVoltar?: () => void
  nivel?: 2 | 3 | 4
}

/** Ficha com presilha, folha 16. O cursor desce no trilho conforme a etapa. Os números chegam prontos. */
export function FichaDeConjuracao({ nome, dt, parcelas, total, desfecho, aoMudarDesfecho, pe, aoRolar, aoConjurar, principal = 'conjurar', falta, carimbo = null, vez = 0, laudo = null, aoVoltar, nivel = 3 }: PropsFichaDeConjuracao) {
  const id = useId()
  const raiz = useRef<HTMLElement>(null)
  const Titulo = `h${nivel}` as const
  const [tecnica, ...cartas] = parcelas
  const vazia = !laudo && !nome.trim()
  const etapa = etapaDe({ laudo: !!laudo, falta: !!falta, carimbo: !!carimbo, cartas: cartas.length })
  const { vez: vezFolha } = useMudou(laudo?.id ?? null)

  useDeslize(raiz, '.dv-ficha-cursor', etapa, TEMPO.medio)
  useMovimento(raiz, () => {
    if (vezFolha) animate('.dv-ficha-miolo', { y: [-10, 0], duration: TEMPO.curto })
  }, [vezFolha])

  const anuncio = laudo ? descreverLaudo(laudo) : falta ?? (carimbo ? `${CARIMBOS[carimbo]}: ${nome}` : '')
  return <section ref={raiz} aria-labelledby={id} className="dv-ficha" data-principal={principal}>
    <Moldura desenho={PRANCHETA} />
    {[0, 1, 2, 3].map(i => <Parafuso key={i} tipo="cruz" tamanho={11} className="dv-ficha-parafuso" />)}
    <PresilhaDaFicha />
    <TrilhoDaFicha etapa={etapa} travado={etapa === 3} />
    <p className="dv-oculto" role="status">{anuncio}</p>
    <div className="dv-ficha-miolo">
      <header className="dv-ficha-topo">
        <Titulo id={id} data-longo={(laudo?.nome ?? nome).length > 14 || undefined}>{laudo ? laudo.nome : vazia ? 'Escolha uma manifestação' : nome}</Titulo>
        {!laudo && dt !== null && !vazia && <span>DT <b>{dt}</b></span>}
      </header>
      {laudo
        ? <><MioloDoLaudo {...laudo} />{aoVoltar && <AcaoDaFicha onClick={aoVoltar}>Voltar à conjuração</AcaoDaFicha>}</>
        : <>
          <p className="dv-ficha-linha">{tecnica && !vazia ? <><span>{tecnica.nome} <b>{tecnica.valor}</b></span><b>{total} PE</b></> : <span>Sem custo</span>}</p>
          <Segmentos rotulo="Resultado da conjuração" opcoes={DESFECHOS} valor={desfecho} aoMudar={aoMudarDesfecho} disabled={vazia} />
          <div className="dv-ficha-linha dv-ficha-pe"><span>PE <b>{pe.antes}</b>{pe.depois !== null && !vazia && ` para ${pe.depois}`}.</span>{principal === 'rolar'
            ? <Ligacao onClick={aoConjurar} disabled={vazia || !!falta}>Conjurar sem rolar</Ligacao>
            : <Ligacao onClick={aoRolar} disabled={vazia}>Rolar Conjuração</Ligacao>}</div>
          <div className="dv-ficha-quadro" data-falta={!!falta || undefined}>
            <Moldura desenho={QUADRO} />
            {cartas.length > 0 && <span className="dv-ficha-cartas" data-muitas={cartas.length > 2 || !!falta || !!carimbo || undefined}>{cartas.map((c, i) => <span key={i}>{`${c.nome}\u00a0+${c.valor}${i < cartas.length - 1 ? ', ' : ''}`}</span>)}</span>}
            {falta ? <strong>{falta}</strong> : carimbo && <Carimbo vez={vez}>{CARIMBOS[carimbo]}</Carimbo>}
          </div>
          {principal === 'rolar'
            ? <AcaoDaFicha onClick={aoRolar} disabled={vazia || !!falta}>Rolar Conjuração</AcaoDaFicha>
            : <AcaoDaFicha onClick={aoConjurar} disabled={vazia || !!falta}>{vazia ? 'Conjurar' : `Conjurar por ${total} PE`}</AcaoDaFicha>}
        </>}
    </div>
  </section>
}
