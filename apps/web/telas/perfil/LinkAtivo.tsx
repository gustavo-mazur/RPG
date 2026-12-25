import { Botao } from '@rpg/ui/src/dossie'
import { Moldura } from '@rpg/ui/src/dossie/moldura/Moldura'
import { ETIQUETA } from '../moldura/formas'

/** Lembra que o Perfil também aparece para quem tem o link de leitura. */
export function LinkAtivo({ aoVer }: { aoVer: () => void }) {
  return <div className="perfil-link">
    <Moldura desenho={ETIQUETA} />
    <p>Quem tem o link de leitura vê este Perfil</p>
    <Botao tipo="pequeno" onClick={aoVer}>Ver links</Botao>
  </div>
}
