'use client'

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Simbolo } from '../../icones'
import { Botao } from '../botoes/Botao'
import { Carta } from '../conjuracao/Carta'
import type { NomeNaipe } from '../conjuracao/naipes'
import { Moldura } from '../moldura/Moldura'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { PLACA, VAGA, VAO } from './formas'
import { Garra } from './Garra'
import { guardadas, nomeDoNaipe, type CartaDoBaralho } from './logica'
import { Persiana } from './Persiana'
import { Vao } from './Vao'

export type PropsCompartimento = {
  naipe: NomeNaipe
  cartas: readonly CartaDoBaralho[]
  dominado: boolean
  /** Sinal da Essência, do verso das cartas. */
  motivo: string
  /** Por que a persiana está fechada. */
  porque?: string
  escolhida?: string | null
  aoEscolher?: (id: string) => void
  aoCriar?: () => void
  aoDominar?: (dominado: boolean) => void
  /** Só a galeria: força o estado de uma carta ou o meio do caminho da persiana. */
  forcar?: { id: string; estado: 'cima' | 'foco' }
  abrindo?: boolean
}

const PORQUE = 'Você não domina este naipe.'

export function Compartimento({ naipe, cartas, dominado, motivo, porque = PORQUE, escolhida, aoEscolher, aoCriar, aoDominar, forcar, abrindo }: PropsCompartimento) {
  const raiz = useRef<HTMLLIElement>(null)
  const id = useId()
  const nome = nomeDoNaipe(naipe)
  const { vez } = useMudou(dominado)
  // A pilha continua atrás da persiana até ela terminar de descer.
  const [coberto, setCoberto] = useState(!dominado)
  if (dominado && coberto) setCoberto(false)
  // A carta da frente é a escolhida; escolher em outro naipe não embaralha este.
  const aqui = cartas.find(c => c.id === escolhida)
  const [memoria, setMemoria] = useState(aqui?.id)
  if (aqui && aqui.id !== memoria) setMemoria(aqui.id)
  const frente = (aqui ?? cartas.find(c => c.id === memoria) ?? cartas[cartas.length - 1])?.id
  // O botão que abre ou fecha some junto com o estado: o foco passa para o que ficou no lugar.
  useEffect(() => {
    if (vez && document.activeElement === document.body) raiz.current?.querySelector<HTMLElement>('button[data-volta], [data-volta] button')?.focus()
  }, [vez])

  const n = cartas.length
  // Na pilha a carta encolhe para sobrar a faixa de título das de trás; acima de três, a pilha rola.
  const medidas = { '--fz': n < 2 ? 1 : n === 2 ? .83 : .76, '--ns': Math.min(Math.max(n - 1, 1), 2) } as CSSProperties
  // Em duas camadas: haste e sapata atrás de todas as cartas; só a garra por cima. As duas se movem juntas.
  const garras = (atras?: boolean) => dominado && n > 0 &&
    <span className="dv-baralho-garras" data-atras={atras || undefined} data-fechadas={aqui ? true : undefined} aria-hidden><Garra /><Garra /></span>
  const vaga = <svg viewBox="0 0 150 235" preserveAspectRatio="none" aria-hidden><path d={VAGA} /></svg>

  return <li ref={raiz} className="dv-baralho-naipe" data-naipe={naipe} data-abrindo={abrindo || undefined} aria-labelledby={id}>
    <h3 className="dv-baralho-placa" id={id}>
      <Moldura desenho={PLACA} /><ParafusoForte tipo="fenda" tamanho={14} giro={-35} /><Simbolo naipe={naipe} tamanho={24} /><span>{nome}</span><ParafusoForte tipo="fenda" tamanho={14} giro={40} />
    </h3>
    {[0, 1, 2, 3].map(i => <ParafusoForte key={i} tipo="liso" tamanho={14} className="dv-baralho-rebite" />)}
    <Vao ids={cartas.map(c => c.id)} frente={frente} escolhida={aqui?.id}>
      <Moldura desenho={VAO} />
      {garras(true)}
      <div className="dv-baralho-poco">
        {(dominado || !coberto) && (cartas.length
          ? <ul className="dv-baralho-pilha" aria-label={`Cartas de ${nome}`} inert={!dominado} style={medidas} data-pilha={n > 1 || undefined} data-curta={n > 2 || undefined} data-rola={n > 3 || undefined}>
            {cartas.map(c => {
              const marcas = [c.custo === null && 'não pode ser usada', c.naMao && 'na mão', c.conhecida === false && 'não conhecida'].filter(Boolean).join(', ')
              return <li key={c.id} data-carta={c.id} data-frente={c.id === frente || undefined} data-escolhida={c.id === escolhida || undefined} data-nova={c.conhecida === false || undefined}>
                <div className="dv-baralho-peca">
                  <Carta nome={c.nome} naipe={c.naipe} custo={c.custo} texto={c.texto} motivo={motivo} travaSemCusto={false}
                    data-estado={forcar?.id === c.id ? forcar.estado : undefined} aria-current={c.id === escolhida || undefined}
                    aria-describedby={marcas ? `${id}-${c.id}` : undefined} onClick={() => aoEscolher?.(c.id)} />
                  {c.naMao && <svg className="dv-baralho-fita" viewBox="0 0 34 16" width="34" height="16" aria-hidden>
                    <path d="M2 2H32V14.5L17 10.5L2 14.5Z" /><path d="M3.5 3.5H30.5V6H3.5Z" /><path d="M5 9H29" />
                  </svg>}
                  {c.conhecida === false && <span className="dv-baralho-etiqueta" aria-hidden>Não conhecida</span>}
                </div>
                {marcas && <span className="dv-oculto" id={`${id}-${c.id}`}>{marcas}</span>}
              </li>
            })}
          </ul>
          : aoCriar
            ? <button type="button" className="dv-nativo dv-baralho-vazia" data-volta={dominado || undefined} aria-label={`Nova carta de ${nome}`} onClick={aoCriar}>{vaga}<b aria-hidden>+</b><span>Nova carta</span></button>
            : <p className="dv-baralho-vazia">{vaga}<span>Nenhuma carta</span></p>)}
        <Persiana naipe={naipe} fechada={!dominado} aoFim={setCoberto}>
          <p>{porque}{n > 0 && <small>{guardadas(n)}</small>}</p>
          {aoDominar && <span data-volta={!dominado || undefined}><Botao tipo="pequeno" aria-label={`Dominar ${nome}`} onClick={() => aoDominar(true)}>Dominar</Botao></span>}
        </Persiana>
      </div>
      {garras()}
    </Vao>
    <div className="dv-baralho-labio">
      {dominado && aoCriar && cartas.length > 0 && <button type="button" className="dv-nativo dv-baralho-nova" data-volta aria-label={`Nova carta de ${nome}`} onClick={aoCriar}>+ Nova carta</button>}
      {dominado && aoDominar && <button type="button" className="dv-nativo dv-baralho-fechar" aria-label={`Deixar de dominar ${nome}`} onClick={() => aoDominar(false)}>Fechar</button>}
    </div>
  </li>
}
