import { envelope, espiada, type Medidas } from './formas'

const Folha = ({ m, className, children }: { m: Medidas; className: string; children: React.ReactNode }) =>
  <svg className={`dv-convocacao-camada ${className}`} viewBox={`0 0 ${m.w} ${m.h}`} aria-hidden overflow="visible">{children}</svg>

/** Linha clara entre duas tintas: a aresta do papel dobrado. */
const Vinco = ({ d, cor = 'var(--dv-trilho)', fino }: { d: string; cor?: string; fino?: boolean }) => <>
  <path d={d} className="dv-convocacao-linha" stroke="var(--dv-tinta)" strokeWidth={fino ? 9 : 13} />
  <path d={d} className="dv-convocacao-linha" stroke={cor} strokeWidth={fino ? 3.5 : 6} />
</>

export function Costas({ m }: { m: Medidas }) {
  const { costas } = envelope(m)
  return <Folha m={m} className="dv-convocacao-costas">
    <path d={costas} transform="translate(0 10)" className="dv-convocacao-forma" fill="var(--dv-tinta)" />
    <path d={costas} className="dv-convocacao-foco" />
    <path d={costas} className="dv-convocacao-forma" fill="var(--dv-chassi-fundo)" />
    <path d={costas} className="dv-convocacao-linha" stroke="var(--dv-chassi-aresta)" strokeWidth="4" transform="translate(0 7)" opacity=".8" />
    <path d={costas} className="dv-convocacao-linha" stroke="var(--dv-tinta)" strokeWidth="7" />
  </Folha>
}

export function Bolso({ m }: { m: Medidas }) {
  const { bolso, fio, dobras } = envelope(m)
  return <Folha m={m} className="dv-convocacao-bolso">
    <path d={bolso} transform="translate(0 10)" className="dv-convocacao-forma" fill="var(--dv-tinta)" />
    <path d={bolso} className="dv-convocacao-forma" fill="var(--dv-chassi)" />
    <Vinco d={dobras} cor="var(--dv-chassi-aresta)" fino />
    <Vinco d={fio} />
    <path d={bolso} className="dv-convocacao-linha" stroke="var(--dv-tinta)" strokeWidth="7" />
  </Folha>
}

/** A aba tem frente e verso; qual aparece depende do ângulo. */
export function Aba({ m }: { m: Medidas }) {
  const { aba, abaFio, verso, versoFio } = envelope(m)
  return <div className="dv-convocacao-aba" style={{ transformOrigin: `50% calc(${m.topo} * var(--u))` }} aria-hidden>
    {([['frente', aba, abaFio, 'var(--dv-chassi)', 'var(--dv-trilho)'], ['verso', verso, versoFio, 'var(--dv-chassi-face)', 'var(--dv-chassi-aresta)']] as const)
      .map(([face, d, fio, cor, linha]) => <Folha key={face} m={m} className={`dv-convocacao-${face}`}>
        <path d={d} className="dv-convocacao-forma" fill={cor} />
        <Vinco d={fio} cor={linha} fino />
        <path d={d} className="dv-convocacao-linha" stroke="var(--dv-tinta)" strokeWidth="7" />
      </Folha>)}
  </div>
}

export function Espiada({ m }: { m: Medidas }) {
  const e = espiada(m)
  return <Folha m={m} className="dv-convocacao-espiada">
    <path d={e.buraco} fill="var(--dv-chassi-fundo)" stroke="var(--dv-tinta)" strokeWidth="6" strokeLinejoin="round" />
    <path d={e.papel} fill="var(--dv-folha)" stroke="var(--dv-tinta)" strokeWidth="5" strokeLinejoin="round" />
    <path d={e.picote} className="dv-convocacao-linha" stroke="var(--dv-tinta)" strokeWidth="3" strokeDasharray="7 5" />
    <path d={e.ponta} fill="var(--dv-chassi-face)" stroke="var(--dv-tinta)" strokeWidth="8" strokeLinejoin="round" />
    <path d={e.fio} className="dv-convocacao-linha" stroke="var(--dv-trilho)" strokeWidth="4" />
  </Folha>
}
