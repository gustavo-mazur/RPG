import { Botao } from '@rpg/ui/src/dossie'
import { Folha } from '../moldura'

/** Quem já entrou não decide de novo: só segue para a campanha. */
export function JaParticipa({ campanha, mestre, aoAbrir }: { campanha: string; mestre: string; aoAbrir: () => void }) {
  return <Folha titulo={campanha}>
    <p>Você já participa desta campanha. Mestre {mestre}.</p>
    <div className="conta-folha-acoes"><Botao onClick={aoAbrir}>Abrir campanha</Botao></div>
  </Folha>
}
