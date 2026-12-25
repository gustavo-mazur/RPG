import { Condicao } from '../combate/Condicao'
import { Defesa } from '../identidade/Defesa'
import { JanelaFoto, type FotoCracha } from '../identidade/JanelaFoto'
import { MedidorPE } from '../identidade/MedidorPE'
import { MedidorPV } from '../identidade/MedidorPV'
import { MedidorSobrecarga } from '../identidade/MedidorSobrecarga'
import { Moldura } from '../moldura/Moldura'
import { Carimbo } from '../pecas/Papel'
import { CARTAO, FOCO_CARTAO, VIDRO } from './formas'

type Recurso = { valor: number; maximo: number }
type EmJogo = {
  situacao?: 'em-jogo'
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
/** Rascunho levado para a campanha: ainda não há números para mostrar. */
type EmCriacao = { situacao: 'em-criacao'; nome: string; jogador: string; foto?: FotoCracha | null; /** Sem ação, o cartão não abre. */ aoAbrir?: () => void }
/** Quem entrou na campanha e ainda não levou ficha. */
type SemFicha = { situacao: 'sem-ficha'; jogador: string }
export type PropsCartaoDoPersonagem = EmJogo | EmCriacao | SemFicha

/** Cartão do painel do mestre. Só monta peças prontas: foto, Defesa, medidores em leitura e condições. */
export function CartaoDoPersonagem(props: PropsCartaoDoPersonagem) {
  if (props.situacao === 'sem-ficha') return <CartaoSemFicha {...props} />
  if (props.situacao === 'em-criacao') return <CartaoEmCriacao {...props} />
  return <CartaoEmJogo {...props} />
}

/** O lugar de cada medidor, tracejado, e o carimbo por cima. */
function CartaoEmCriacao({ nome, jogador, foto, aoAbrir }: EmCriacao) {
  const titulo = nome.trim() || 'Novo personagem'
  return <article className="dv-cartao" data-situacao="em-criacao" data-abre={!!aoAbrir || undefined} aria-label={`${titulo}, em criação`}>
    <Moldura desenho={FOCO_CARTAO} className="dv-foco" />
    <Moldura desenho={CARTAO} />
    <div className="dv-cartao-pessoa">
      <div className="dv-cartao-foto"><JanelaFoto foto={foto} /></div>
      <h3 className="dv-cartao-nome">{aoAbrir ? <button type="button" className="dv-nativo" onClick={aoAbrir} title={`Abrir a ficha de ${titulo}`}>{titulo}</button> : titulo}</h3>
      <div className="dv-cartao-base"><span>{jogador}</span></div>
    </div>
    <div className="dv-cartao-medidores">
      {[0, 1, 2].map(i => <svg key={i} className="dv-cartao-vaga" aria-hidden><rect /></svg>)}
      <span className="dv-cartao-carimbo"><Carimbo>Em criação</Carimbo></span>
    </div>
  </article>
}

/** Vaga: o contorno do cartão, tracejado, com o nome de quem falta. */
const CartaoSemFicha = ({ jogador }: SemFicha) => <article className="dv-cartao" data-situacao="sem-ficha" aria-label={`${jogador}, sem ficha`}>
  <svg className="dv-cartao-vaga" aria-hidden><rect /></svg>
  <h3 className="dv-cartao-nome">{jogador}</h3>
  <p><b>Sem ficha</b>Entrou na campanha e ainda não levou uma ficha.</p>
</article>

function CartaoEmJogo({ nome, jogador, foto, defesa, pv, pe, sobrecarga, condicoes = [], critica = false, aoAbrir }: EmJogo) {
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
