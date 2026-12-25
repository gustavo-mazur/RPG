'use client'
import { Credencial } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { credencial } from '../../traducao/identidade'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { useFoto } from './useFoto'
import './perfil.css'

/** A credencial só para ler. O Perfil já veio com a ficha; o que faltar aparece vazio. */
export function PerfilLido() {
  const { estado, lida } = useFichaAberta()
  const ficha = estado.ficha!, perfil = lida?.personagem.profile
  return <MesaDaFicha titulo="Perfil">
    <div className="perfil">
      <Credencial aberta {...credencial(ficha, { description: perfil?.description ?? '', history: perfil?.history ?? '' })} foto={useFoto(ficha)} />
    </div>
  </MesaDaFicha>
}
