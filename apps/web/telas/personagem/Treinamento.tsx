import type { Sheet } from '@rpg/schemas'
import { Botao } from '@rpg/ui/src/dossie'
import { alternarTreino, treinamento } from '../../traducao/personagem'
import type { Mudar } from './useEdicao'

/** Os três aspectos que treinam perícias. Só o empate é escolha. */
export function Treinamento({ ficha, mudar }: { ficha: Sheet; mudar: Mudar }) {
  const { fixos, empatados, faltam } = treinamento(ficha)
  return <>
    <p data-falta={faltam > 0 || undefined}>Treinam perícias: {fixos.length > 0 && <b>{fixos.join(', ')}</b>}
      {empatados.length > 0 && <>{fixos.length > 0 && ' e '}{faltam ? `escolha mais ${faltam}` : 'no empate'}</>}</p>
    {empatados.length > 0 && <div role="group" aria-label="Desempate dos aspectos de treinamento" className="personagem-empate">
      {empatados.map(({ aspecto, nome, escolhido, pode }) => <Botao key={aspecto} tipo="pequeno" aria-pressed={escolhido} disabled={!pode}
        onClick={() => mudar(s => alternarTreino(s, aspecto))}>{escolhido ? '✓ ' : ''}{nome}</Botao>)}
    </div>}
  </>
}
