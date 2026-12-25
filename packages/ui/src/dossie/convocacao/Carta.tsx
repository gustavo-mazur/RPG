import { useId } from 'react'
import { carta, type Caixa, type Medidas } from './formas'
import { DESALINHO, Rolo } from './Rolo'
import { TAMANHO } from './codigo'

export const em = ([x, y, l, a]: Caixa) => ({
  left: `calc(${x} * var(--u))`, top: `calc(${y} * var(--u))`, width: `calc(${l} * var(--u))`, height: `calc(${a} * var(--u))`,
})

/** Uma parte da carta: aro de metal só por fora, papel e, depois de rasgada, a borda irregular contornada. */
function Papel({ m, parte }: { m: Medidas; parte: 'talao' | 'canhoto' }) {
  const d = carta(m), { picote, deitado } = m.carta, primeiro = parte === 'talao'
  const unico = useId()
  return <svg className="dv-convocacao-camada" viewBox={`0 0 ${m.w} ${m.h}`} aria-hidden overflow="visible">
    {([['', d[parte]], ['rasgado', d[`${parte}Rasgado`]]] as const).map(([estado, forma]) => {
      const id = `convocacao-${parte}${estado}${unico}`
      const corte = picote + (estado ? (primeiro ? -9 : 9) : 0)
      const [x, y, l, a] = deitado ? [0, primeiro ? 0 : corte, m.w, primeiro ? corte : m.h] : [primeiro ? 0 : corte, -20, primeiro ? corte : m.w, m.h]
      const [ix, iy, il, ia] = estado ? [x, y, l, a] : deitado ? [0, primeiro ? 0 : picote + 3, m.w, primeiro ? picote - 3 : m.h] : [primeiro ? 0 : picote + 3, -20, primeiro ? picote - 3 : m.w, m.h]
      return <g key={estado} className={estado ? 'dv-convocacao-rasgado' : 'dv-convocacao-inteiro'}>
        <clipPath id={id}><rect x={x} y={y} width={l} height={a} /></clipPath>
        <clipPath id={`${id}t`}><rect x={ix} y={iy} width={il} height={ia} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <path d={forma} className="dv-convocacao-linha" stroke="var(--dv-tinta)" strokeWidth="17" />
          <path d={forma} className="dv-convocacao-linha" stroke="var(--dv-metal)" strokeWidth="11" />
        </g>
        <path d={forma} fill="var(--dv-folha)" />
        <g clipPath={`url(#${id}t)`}><path d={forma} className="dv-convocacao-linha" stroke="var(--dv-tinta)" strokeWidth="3.5" /></g>
        {estado && <path d={d.rasgo} className="dv-convocacao-linha" stroke="var(--dv-tinta)" strokeWidth="4" />}
      </g>
    })}
    {!primeiro && <path d={d.picote} className="dv-convocacao-linha dv-convocacao-inteiro" stroke="var(--dv-tinta)" strokeWidth="3.5" strokeDasharray="13 10" />}
    {primeiro && m.furos.ys.map(y => <circle key={y} cx={m.furos.x} cy={y} r={deitado ? 7.5 : 11} fill="var(--dv-tinta)" />)}
  </svg>
}

export type PropsCarta = { campanha?: string; mestre?: string; codigo?: string; recado?: string; torto?: boolean }

export function Carta({ m, campanha, mestre, codigo = '', recado, torto }: PropsCarta & { m: Medidas }) {
  return <>
    <div className="dv-convocacao-talao">
      <Papel m={m} parte="talao" />
      <h2 className="dv-convocacao-titulo" style={em(m.titulo)}>{campanha ? 'Convocação' : 'Convite'}</h2>
      {campanha
        ? <>
          <dl className="dv-convocacao-dado" style={em(m.campanha)}>
            <dt>Campanha</dt><dd data-longo={campanha.length > 30 || undefined} title={campanha}>{campanha}</dd>
          </dl>
          <i className="dv-convocacao-risco" style={em(m.risco)} />
          <dl className="dv-convocacao-dado dv-convocacao-mestre" style={em(m.mestre)}>
            <dt>Mestre</dt><dd data-longo={(mestre?.length ?? 0) > 18 || undefined} title={mestre}>{mestre}</dd>
          </dl>
        </>
        : <p className="dv-convocacao-recado" style={em(m.campanha)}>{recado}</p>}
    </div>
    <div className="dv-convocacao-canhoto">
      <Papel m={m} parte="canhoto" />
      <span className="dv-convocacao-rolos" style={em(m.rolos)} role="img" aria-label={codigo ? `Código do convite: ${[...codigo].join(' ')}` : 'Código do convite'}>
        {Array.from({ length: TAMANHO }, (_, i) =>
          <span key={i} style={{ translate: `0 calc(${torto ? DESALINHO[i] : 0} * var(--u))` }}><Rolo letra={codigo[i] ?? ''} /></span>)}
      </span>
    </div>
  </>
}
