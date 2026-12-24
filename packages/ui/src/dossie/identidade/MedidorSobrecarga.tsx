'use client'

import { animate } from 'animejs/animation'
import { useMemo, useRef, type CSSProperties } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { CaixaMedidor, useNivel, type PropsMedidor } from './CaixaMedidor'
import { marcas, parte } from './escala'
import { fita, TAMPA_LIMITE } from './formas'
import { Rebite } from './metais'

const Manometro = () => <svg viewBox="0 0 36 22" width="33" height="20" aria-hidden>
  <path d="M0 22V18A18 18 0 0 1 36 18V22Z" fill="currentColor" />
  <path d="M4.4 18.2H8M6.7 10.4L9.6 12.4M11.6 5.6L13.4 8.6M18 3.6V7M29.4 12.4L32 10.8" stroke="var(--dv-folha)" strokeWidth="1.9" />
  <path d="M16.2 17.2L24.4 7.4L26.6 9L20 19.6Z" fill="var(--dv-folha)" /><circle cx="18" cy="18.4" r="2.4" fill="var(--dv-folha)" />
</svg>

/** Rasgo da folha 06. O papel claro aparece na beirada, e o buraco mostra quanto passou. */
const Rasgo = ({ excesso }: { excesso: number }) => <span className="dv-rasgo">
  <svg viewBox="0 0 360 200" preserveAspectRatio="none" aria-hidden>
    <path fill="var(--dv-tinta)" stroke="var(--dv-folha-luz)" strokeWidth="24" paintOrder="stroke"
      d="M150 26L172 34L212 24L262 26L350 8L322 40L300 50L286 74L262 84L250 108L226 116L214 144L196 150L176 188L128 178L98 182L62 170L10 176L48 150L62 152L88 126L112 120L118 92L138 80L134 54Z" />
  </svg>
  <b>+{excesso}</b>
</span>

/** Sobrecarga, folha 06. Pode passar do limite, e o limite pode ser 0. */
export function MedidorSobrecarga(p: PropsMedidor) {
  const { valor, maximo } = p
  const excesso = Math.max(0, valor - Math.max(0, maximo))
  return <CaixaMedidor {...p} tipo="sobrecarga" nome="Sobrecarga" icone={<Manometro />}
    detalhe={excesso ? `${excesso} acima do limite` : undefined}>
    {maximo <= 0 && !excesso ? <TampaLimite /> : <Fita valor={valor} maximo={maximo} excesso={excesso} />}
  </CaixaMedidor>
}

/** Limite 0: não há fita para gastar, só a tampa parafusada no lugar dela. */
const TampaLimite = () => <span className="dv-tampa-limite">
  <Moldura desenho={TAMPA_LIMITE} /><Rebite /><span>Qualquer ponto passa do limite</span><Rebite />
</span>

function Fita({ valor, maximo, excesso }: { valor: number; maximo: number; excesso: number }) {
  const raiz = useRef<HTMLDivElement>(null)
  const { vez } = useMudou(excesso > 0)
  // Com limite 0, a fita rasgada tem um segmento só, cheio.
  const total = Math.max(1, maximo)
  const cortes = useMemo(() => marcas(total, 12).map(v => v / total), [total])
  const desenho = useMemo(() => fita(cortes), [cortes])
  const segmentos = cortes.length + 1
  const rasgado = excesso ? Math.floor((segmentos - 1) / 2) : -1
  const meio = (i: number) => ((cortes[i - 1] ?? 0) + (cortes[i] ?? 1)) / 2

  useNivel(raiz, '.dv-nivel', maximo > 0 ? valor : 1, total)
  useMovimento(raiz, () => {
    if (vez && excesso) animate('.dv-rasgo', { scaleX: [.1, 1], duration: TEMPO.curto, ease: CURVA.assentar })
  }, [vez])

  return <div ref={raiz} className="dv-fita">
    <Moldura desenho={desenho} />
    <span className="dv-fita-miolo" style={{ '--parte': maximo > 0 ? parte(valor, maximo) : 1 } as CSSProperties}>
      <span className="dv-canal"><i className="dv-nivel" /></span>
      <svg className="dv-costura"><rect /></svg>
      {segmentos <= 6 && Array.from({ length: segmentos }, (_, i) => valor > i && i !== rasgado &&
        <svg key={i} className="dv-lacre" style={{ left: `${meio(i) * 100}%` }} viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="10" r="9.2" /><circle cx="10" cy="10" r="6.6" strokeDasharray="2 1.6" /></svg>)}
      {cortes.map(f => <i key={f} className="dv-picote" style={{ left: `${f * 100}%` }} />)}
      {excesso > 0 && <span className="dv-rasgo-lugar" style={{ left: `${meio(rasgado) * 100}%` }}><Rasgo excesso={excesso} /></span>}
    </span>
  </div>
}
