'use client'

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Icone } from '../icones/Icone'
import { fita } from '../identidade/formas'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { Divisoria } from '../pecas/Papel'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { deslizar } from './deslizar'
import { Camada } from './Erguido'
import { dividir } from './divisao'
import { Puxador } from './Encaixe'
import { BAIA, COBERTA, FOCO_LIMITE, PLACA_LIMITE } from './formas'
import { ModuloDeImplante, type Implante, type PropsModuloDeImplante } from './ModuloDeImplante'
import { Travas } from './Travas'

export type PropsBaiaDeImplantes = Pick<PropsModuloDeImplante, 'semEspaco' | 'disabled' | 'aoAdicionar' | 'aoAbrir' | 'aoPedirRemocao' | 'aoRemover' | 'aoCancelar'> & {
  implantes: readonly Implante[]
  /** Limite de Sobrecarga já com os implantes descontados. */
  limite: number
  /** Sobrecarga atual. Só as divisões usadas ficam amarelas. */
  usada: number
  /** Id do implante que espera a confirmação de remoção. */
  removendo?: string
  /** Por que a baia está desligada. */
  motivo?: string
  aoExplicarLimite?: () => void
  /** Só leitura: sem a vaga de adicionar. */
  semVaga?: boolean
}

export function BaiaDeImplantes({ implantes, limite, usada, removendo, motivo, aoExplicarLimite, semEspaco, semVaga = false, disabled, ...acoes }: PropsBaiaDeImplantes) {
  const [iniciais] = useState(() => new Set(implantes.map(i => i.id)))
  // Célula que sai ou entra muda o lugar das vizinhas: elas deslizam até lá em vez de pular.
  const raiz = useRef<HTMLElement>(null)
  const lugares = useRef(new Map<string, readonly [number, number]>())
  const ids = implantes.map(i => i.id).join('|')
  useMovimento(raiz, () => deslizar(raiz.current!, lugares.current), [ids])
  // Guarda onde cada peça está depois de cada desenho, para o próximo deslize partir daí.
  useLayoutEffect(() => {
    raiz.current?.querySelectorAll<HTMLElement>('[data-lugar]').forEach(el => lugares.current.set(el.dataset.lugar!, [el.offsetLeft, el.offsetTop]))
  })
  // Enquanto um módulo está solto, ele é desenhado nesta camada, por cima de tudo e fora da área que rola.
  const [camada, setCamada] = useState<HTMLDivElement | null>(null)
  // Remover nunca encolhe o painel: a área dos módulos guarda a altura que tinha quando o pedido começou.
  useLayoutEffect(() => {
    const grade = raiz.current?.querySelector<HTMLElement>('.dv-implantes-grade')
    if (!grade) return
    if (removendo && grade.offsetHeight) {
      grade.style.minHeight = `${grade.offsetHeight}px`
      // Célula cortada pela rolagem: entra inteira à vista, para os botões serem alcançáveis.
      const celula = grade.querySelector<HTMLElement>('[data-removendo]')?.closest('li')
      if (celula) {
        const c = celula.getBoundingClientRect(), g = grade.getBoundingClientRect()
        grade.scrollTop += c.bottom > g.bottom ? c.bottom - g.bottom : Math.min(0, c.top - g.top)
      }
    }
    const soltar = () => { grade.style.minHeight = '' }
    window.addEventListener('resize', soltar)
    return () => window.removeEventListener('resize', soltar)
  }, [removendo])
  const texto = <>Limite de Sobrecarga <b>{limite}</b></>
  return <section ref={raiz} className={`dv-implantes ${disabled ? 'dv-desligada' : ''}`} aria-label="Implantes">
    <Moldura desenho={BAIA} />
    <Travas />
    {[30, -45, -20, 55].map(giro => <ParafusoForte key={giro} tipo="fenda" giro={giro} tamanho={14} />)}
    <header className="dv-implantes-alto">
      <span className="dv-implantes-icone"><Icone nome="sobrecarga" tamanho={62} /></span>
      <Divisoria />
      <h2>Implantes</h2>
      {aoExplicarLimite
        ? <button type="button" className="dv-nativo dv-implantes-limite" onClick={aoExplicarLimite}><Moldura desenho={FOCO_LIMITE} className="dv-foco" /><Moldura desenho={PLACA_LIMITE} /><ParafusoForte tipo="liso" tamanho={14} /><span>{texto}</span><ParafusoForte tipo="liso" tamanho={14} /></button>
        : <p className="dv-implantes-limite"><Moldura desenho={PLACA_LIMITE} /><ParafusoForte tipo="liso" tamanho={14} /><span>{texto}</span><ParafusoForte tipo="liso" tamanho={14} /></p>}
    </header>
    {motivo && <p className="dv-implantes-motivo">{motivo}</p>}
    <Camada.Provider value={camada}><ul className="dv-implantes-grade">
      {implantes.map(i => <li key={i.id} data-lugar={i.id}><ModuloDeImplante {...acoes} disabled={disabled} implante={i} removendo={removendo === i.id} chegou={!iniciais.has(i.id)} /></li>)}
      {!semVaga && <li data-lugar="+"><ModuloDeImplante {...acoes} disabled={disabled} semEspaco={semEspaco} /></li>}
    </ul></Camada.Provider>
    <Fita implantes={implantes} limite={limite} usada={usada} removendo={removendo} iniciais={iniciais} />
    <div ref={setCamada} className="dv-implantes-camada" />
  </section>
}

/** A fita de lacre da folha 06, com as chapas dos módulos por cima das divisões que eles tomam. */
function Fita({ implantes, limite, usada, removendo, iniciais }: Pick<PropsBaiaDeImplantes, 'implantes' | 'limite' | 'usada' | 'removendo'> & { iniciais: ReadonlySet<string> }) {
  const { total, placas } = dividir(limite, implantes)
  const partes = Math.max(1, total)
  const cortes = Array.from({ length: partes - 1 }, (_, i) => (i + 1) / partes)
  const em = (de: number, n = 1): CSSProperties => ({ left: `${de / partes * 100}%`, width: `${n / partes * 100}%` })
  const excesso = Math.max(0, usada - Math.max(0, limite))
  const cobertas = total - Math.max(0, limite)
  return <div className="dv-implantes-sobrecarga">
    <div className="dv-implantes-fita" data-muitas={partes > 8 || undefined} aria-hidden>
      <Moldura desenho={fita(cortes)} />
      <span className="dv-fita-miolo">
        {Array.from({ length: total }, (_, i) => <span key={i} className="dv-implantes-divisao" data-usada={i < usada && i < limite || undefined} style={em(i)}>{partes <= 8 && <i />}</span>)}
        <svg className="dv-costura"><rect /></svg>
        {cortes.map(f => <i key={f} className="dv-picote" style={{ left: `${f * 100}%` }} />)}
        {placas.map(p => <span key={p.id} className="dv-implantes-coberta" data-id={p.id} data-saindo={removendo === p.id || undefined} data-nova={!iniciais.has(p.id) || undefined} style={em(p.inicio, p.tamanho)}>
          <Moldura desenho={COBERTA} />
          <Puxador />
          <ParafusoForte tipo="fenda" giro={-40} tamanho={14} /><ParafusoForte tipo="fenda" giro={30} tamanho={14} />
        </span>)}
      </span>
    </div>
    <p role="status" className={excesso ? 'dv-implantes-excesso' : 'dv-oculto'}>
      Sobrecarga {usada} de {limite}{cobertas > 0 && <span className="dv-oculto">, {cobertas} cobertas por implantes</span>}{excesso > 0 && `: ${excesso} acima do limite`}
    </p>
  </div>
}
