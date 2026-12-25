'use client'

import { animate } from 'animejs/animation'
import { useRef, type ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Parafuso } from '../pecas/Metal'
import { Divisoria } from '../pecas/Papel'
import { BILHETE, COMPACTO, RECORTE_RASGADO, TRACO_RASGADO } from './formasBilhete'
import { SEM_CUSTO } from './arcos'
import { Selo } from './Selo'
import { descreverManifestacao } from './texto'

export type PropsManifestacao = {
  nome: string
  frase?: string
  /** Sinal da Essência: caminho de traço em caixa de 24 × 24. */
  motivo: string
  /** Custo em PE, de 1 a 12. Nulo mostra "?" e não deixa usar até ser preenchido. */
  custo: number | null
  /** Alcance, Tempo e, quando houver, Dano. Até três cabem em uma linha. */
  campos?: readonly { rotulo: string; valor: string }[]
  escolhida?: boolean
  /** O canhoto já foi arrancado. */
  usada?: boolean
  /** Motivo curto de não poder pagar, como "Faltam 2 PE". Ela continua podendo ser escolhida. */
  falta?: string
  /** Só selo, nome e custo, para listas longas. */
  compacta?: boolean
  /** Sem custo, ela não aceita clique. Falso libera, para a lista de quem edita. */
  travaSemCusto?: boolean
  aoEscolher: () => void
  disabled?: boolean
  /** Força um estado visual (`cima` ou `foco`). Só a galeria usa. */
  'data-estado'?: string
}
/** Mantém "2 PE" na mesma linha. */
const juntarPe = (texto: string) => texto.replace(/(\d+) PE/g, '$1\u00a0PE')
const SEM_CAMPOS: NonNullable<PropsManifestacao['campos']> = []

/** Bilhete com canhoto, folha 07. Corpo e canhoto são o mesmo desenho, cada um recortado no seu lado do picote. */
export function Manifestacao({ nome, frase, motivo, custo, campos = SEM_CAMPOS, escolhida = false, usada = false, falta: motivoDaFalta, compacta = false, travaSemCusto = true, aoEscolher, disabled = false, 'data-estado': estado }: PropsManifestacao) {
  const raiz = useRef<HTMLButtonElement>(null)
  const { vez: vezUso } = useMudou(usada)
  const { vez: vezEscolha } = useMudou(escolhida)
  const semCusto = custo === null
  const parada = semCusto && travaSemCusto
  const falta = semCusto ? SEM_CUSTO : motivoDaFalta
  const travada = !usada && (escolhida || !!falta)
  const forma = compacta ? COMPACTO : BILHETE
  const titulo = nome.trim() || 'Sem nome'

  useMovimento(raiz, () => {
    if (vezUso === 0 || !usada) return
    animate('.dv-bilhete-canhoto', { x: [0, 46], y: [0, 20], rotate: [0, 16], opacity: [{ from: 1, to: 1, duration: TEMPO.medio }, { to: 0, duration: TEMPO.curto }], duration: TEMPO.longo })
  }, [vezUso])
  useMovimento(raiz, () => {
    if (vezEscolha === 0 || !escolhida) return
    animate('.dv-bilhete-grampo', { y: [-9, 0], duration: TEMPO.toque, ease: CURVA.bater })
  }, [vezEscolha])

  return <button type="button" ref={raiz} disabled={disabled} aria-pressed={escolhida} aria-disabled={parada || undefined} onClick={() => { if (!parada) aoEscolher() }}
    aria-label={descreverManifestacao({ nome: titulo, frase: compacta ? undefined : frase, campos: compacta ? SEM_CAMPOS : campos, custo, usada, falta: motivoDaFalta })}
    data-estado={estado} data-usada={usada || undefined} data-falta={!!falta || undefined} data-travada={travada || undefined} data-compacta={compacta || undefined}
    className={`dv-nativo dv-manifestacao ${disabled ? 'dv-desligada' : ''}`}>
    <Moldura desenho={forma.foco} className="dv-foco" />
    <span className="dv-bilhete" style={usada ? { clipPath: RECORTE_RASGADO } : undefined}><Moldura desenho={forma.desenho} /></span>
    {usada
      ? <svg className="dv-bilhete-rasgo" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden><polyline points={TRACO_RASGADO} /></svg>
      : <i className="dv-bilhete-picote" />}
    <i className="dv-bilhete-canhoto-lado" />
    <span className="dv-bilhete-canhoto">
      <Moldura desenho={forma.desenho} />
      <span className="dv-bilhete-canhoto-texto" data-largo={(custo ?? 0) > 9 || undefined}><b>{custo ?? '?'}</b><span>PE</span>{falta && <small>{juntarPe(falta)}</small>}</span>
    </span>
    {travada && <span className="dv-bilhete-grampo"><Parafuso tamanho={5} /><Parafuso tamanho={5} /></span>}
    <span className="dv-bilhete-miolo">
      {!compacta && <span className="dv-bilhete-furos"><i /><i /><i /><i /></span>}
      <Selo custo={custo} motivo={motivo} tamanho="100%" />
      <Divisoria />
      <span className="dv-bilhete-texto">
        <strong data-longo={titulo.length > 22 ? 'muito' : titulo.length > (compacta ? 12 : 14) || undefined}>{titulo}</strong>
        {!compacta && <>
          {frase && <span className="dv-bilhete-frase">{frase}</span>}
          {campos.length > 0 && <span className="dv-bilhete-campos">{campos.map(c => <span key={c.rotulo}><small>{c.rotulo}</small><b>{c.valor}</b></span>)}</span>}
        </>}
      </span>
    </span>
  </button>
}

/** Grade de manifestações. Cada filho é um `<li>`. Três por linha, ou quantas compactas couberem. */
export const Manifestacoes = ({ rotulo, compactas = false, children }: { rotulo: string; compactas?: boolean; children: ReactNode }) =>
  <div className="dv-manifestacoes" data-compactas={compactas || undefined}><ul aria-label={rotulo}>{children}</ul></div>
