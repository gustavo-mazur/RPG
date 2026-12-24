import { Condicao } from '../combate/Condicao'
import { Defesa } from '../identidade/Defesa'
import { JanelaFoto, type FotoCracha } from '../identidade/JanelaFoto'
import { MedidorPE } from '../identidade/MedidorPE'
import { MedidorPV } from '../identidade/MedidorPV'
import { MedidorSobrecarga } from '../identidade/MedidorSobrecarga'
import { Moldura } from '../moldura/Moldura'
import { CARTAO, FOCO_CARTAO, VIDRO } from './formas'

type Recurso = { valor: number; maximo: number }
export type PropsCartaoDoPersonagem = {
  nome: string
  jogador: string
  foto?: FotoCracha | null
  defesa: number
  pv: Recurso
  pe: Recurso
  sobrecarga: Recurso
  /** Nomes das condições em vigor. */
  condicoes?: readonly string[]
  /** Quem decide é a regra, na tela. O vidro da foto trinca. */
  critica?: boolean
  aoAbrir: () => void
}

/** Cartão do painel do mestre. Só monta peças prontas: foto, Defesa, medidores em leitura e condições. */
export function CartaoDoPersonagem({ nome, jogador, foto, defesa, pv, pe, sobrecarga, condicoes = [], critica = false, aoAbrir }: PropsCartaoDoPersonagem) {
  const etiquetas = critica ? ['Condição crítica', ...condicoes] : condicoes
  return <article className="dv-cartao" aria-label={nome}>
    <Moldura desenho={FOCO_CARTAO} className="dv-foco" />
    <Moldura desenho={CARTAO} />
    <div className="dv-cartao-pessoa">
      <div className="dv-cartao-foto">
        <JanelaFoto foto={foto} />
        {critica && <svg viewBox="0 0 100 100" preserveAspectRatio="xMinYMin slice" aria-hidden><path d={VIDRO.riscos} /><path d={VIDRO.riscos} /><path d={VIDRO.furo} /></svg>}
      </div>
      <h3 className="dv-cartao-nome"><button type="button" className="dv-nativo" onClick={aoAbrir} title={`Abrir a ficha de ${nome}`}>{nome}</button></h3>
      <div className="dv-cartao-base"><span>{jogador}</span><Defesa valor={defesa} /></div>
    </div>
    <div className="dv-cartao-medidores">
      <MedidorPV {...pv} /><MedidorPE {...pe} /><MedidorSobrecarga {...sobrecarga} />
    </div>
    {etiquetas.length > 0 && <ul className="dv-cartao-condicoes" aria-label="Condições">{etiquetas.map(c => <li key={c}><Condicao nome={c} /></li>)}</ul>}
  </article>
}
