import { Botao } from '@rpg/ui/src/dossie'
import { Folha } from '../moldura'

const MOTIVOS = {
  incompleto: ['Link incompleto', 'Peça outro a quem o enviou.'],
  revogado: ['Link inválido ou revogado', 'Peça um link novo a quem compartilhou a ficha.'],
} as const
export type Motivo = keyof typeof MOTIVOS

export function LinkSemFicha({ motivo, aoSair }: { motivo: Motivo; aoSair: () => void }) {
  const [titulo, texto] = MOTIVOS[motivo]
  return <div className="conta-estado"><div role="alert">
    <Folha titulo={titulo}>
      <p>{texto}</p>
      <div className="conta-folha-acoes"><Botao onClick={aoSair}>Início</Botao></div>
    </Folha>
  </div></div>
}
