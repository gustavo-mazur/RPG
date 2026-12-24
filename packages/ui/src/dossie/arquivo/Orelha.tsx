import { Moldura } from '../moldura/Moldura'
import { Furo } from '../pecas/Metal'
import { FOCO_ORELHA, ORELHA_ACAO } from './formas'

/** Duplicar e Excluir: plaquetas com um furo, que aparecem quando o crachá sobe. */
export function OrelhaDeAcao({ acao, quem, lado, desligada, aoEscolher }:
  { acao: 'Duplicar' | 'Excluir'; quem: string; lado: 'esquerda' | 'direita'; desligada?: boolean; aoEscolher: () => void }) {
  return <button type="button" className={`dv-nativo dv-arquivo-orelha ${desligada ? 'dv-desligada' : ''}`} data-lado={lado} data-acao={acao}
    aria-label={`${acao} ${quem}`} disabled={desligada} onClick={aoEscolher}>
    <Moldura desenho={FOCO_ORELHA} className="dv-foco" />
    <Moldura desenho={ORELHA_ACAO} />
    <Furo tamanho={7} /><span>{acao}</span>
  </button>
}
