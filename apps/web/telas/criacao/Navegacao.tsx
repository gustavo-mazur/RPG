import { Botao } from '@rpg/ui/src/dossie'
import { NOMES_DAS_ETAPAS } from '../../traducao/pendencias'

/** A etapa anterior e a próxima. Nada impede avançar: o que falta fica marcado no trilho. */
export function Navegacao({ etapa, aoIr }: { etapa: number; aoIr: (etapa: number) => void }) {
  const antes = NOMES_DAS_ETAPAS[etapa - 2], depois = NOMES_DAS_ETAPAS[etapa]
  return <nav className="criacao-nav" aria-label="Mudar de etapa">
    <Botao disabled={!antes} aria-label={antes && `Voltar para ${antes}`} onClick={() => aoIr(etapa - 1)}>Voltar</Botao>
    {depois && <Botao aria-label={`Continuar para ${depois}`} onClick={() => aoIr(etapa + 1)}>Continuar</Botao>}
  </nav>
}
