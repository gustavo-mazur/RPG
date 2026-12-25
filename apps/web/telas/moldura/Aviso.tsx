import { Botao } from '@rpg/ui/src/dossie'
import { Moldura } from '@rpg/ui/src/dossie/moldura/Moldura'
import { ETIQUETA } from './formas'

export type PropsAviso = { texto: string; aoTentar?: () => void; aoFechar?: () => void }

/** Etiqueta âmbar com o que deu errado e a saída. */
export function Aviso({ texto, aoTentar, aoFechar }: PropsAviso) {
  return <div className="conta-aviso" role="alert">
    <Moldura desenho={ETIQUETA} />
    <p>{texto}</p>
    {aoTentar && <Botao tipo="pequeno" onClick={aoTentar}>Tentar novamente</Botao>}
    {aoFechar && <Botao tipo="pequeno" onClick={aoFechar}>Fechar</Botao>}
  </div>
}
