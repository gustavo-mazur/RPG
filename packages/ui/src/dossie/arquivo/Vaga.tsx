import { PresilhaCracha } from '../identidade/metais'
import { Icone } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { CRACHA_ARQUIVO, FOCO_ARQUIVO } from './formas'

/** Lugar vazio do arquivo: o mesmo crachá, com a folha tracejada. */
export function VagaDeCriar({ desligada, aoCriar }: { desligada?: boolean; aoCriar: () => void }) {
  return <button type="button" className={`dv-nativo dv-arquivo-vaga ${desligada ? 'dv-desligada' : ''}`} data-criar disabled={desligada} onClick={aoCriar}>
    <Moldura desenho={FOCO_ARQUIVO} className="dv-foco" />
    <Moldura desenho={CRACHA_ARQUIVO} />
    <span className="dv-arquivo-presilha"><PresilhaCracha /></span>
    <i className="dv-arquivo-furos" aria-hidden />
    <span className="dv-arquivo-tracejado">
      <svg aria-hidden><rect /></svg>
      <Icone nome="mais" tamanho={56} />
      <b>Criar personagem</b>
    </span>
  </button>
}
