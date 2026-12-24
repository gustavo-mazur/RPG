import { Icone } from '../icones/Icone'
import { recortar } from '../moldura/contorno'
import { chassi, foco, folha, metal } from '../moldura/materiais'
import { desenhar, Moldura } from '../moldura/Moldura'
import { Parafuso } from '../pecas/Metal'

const contorno = recortar({ corte: 10 })
const CAIXA = desenhar(contorno, [...chassi(2), ...folha({ margem: [0, 0, 4, 0], fio: 4 })])
const FOCO = desenhar(contorno, foco)
const FENDA = desenhar(recortar({ corte: 3 }), [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-chassi)', recuo: 1, margem: [3, 0, 0, 0] }])
const CURSOR = desenhar(recortar({ corte: 4 }), metal())

/** Campo de busca. A lupa corre na fenda: à esquerda vazio, no meio em foco, à direita com texto. */
export function Busca({ rotulo, dica = rotulo, valor, aoMudar, disabled = false, 'data-estado': estado }: {
  /** Nome do campo para leitor de tela. */
  rotulo: string
  dica?: string
  valor: string
  aoMudar: (valor: string) => void
  disabled?: boolean
  /** Só para a galeria: `foco`. */
  'data-estado'?: string
}) {
  return <label className={`dv-busca ${disabled ? 'dv-desligada' : ''}`} data-estado={estado} data-preenchida={valor !== '' || undefined}>
    <Moldura desenho={FOCO} className="dv-foco" />
    <Moldura desenho={CAIXA} />
    <span className="dv-fenda" aria-hidden>
      <Moldura desenho={FENDA} />
      <span className="dv-cursor"><Moldura desenho={CURSOR} />{[0, 1, 2, 3].map(i => <Parafuso key={i} tamanho={5} />)}<Icone nome="buscar" tamanho={16} /></span>
    </span>
    <span className="dv-oculto">{rotulo}</span>
    <input type="search" className="dv-nativo" value={valor} placeholder={dica} disabled={disabled}
      autoComplete="off" onChange={e => aoMudar(e.target.value)} />
  </label>
}
