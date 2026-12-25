'use client'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Coluna } from './Coluna'
import { Combate } from './Combate'
import { Conjurar } from './Conjurar'
import { ContextoDoJogo, useMontarJogo } from './contexto'
import { HabilidadesDaMesa } from './HabilidadesDaMesa'
import { Tecnicas } from './Tecnicas'
import { Testar } from './Testar'
import './jogar.css'

/** A mesa de jogo, na composição da Tela A. Tudo que rola abre o painel com a bandeja 3D. */
export function Jogar() {
  const jogo = useMontarJogo()
  return <ContextoDoJogo value={jogo}><MesaDaFicha titulo="Jogar">
    <div className="jogar">
      <Coluna />
      <div className="jogar-mesa">
        <Tecnicas />
        <div className="jogar-meio"><Combate /><HabilidadesDaMesa /><Testar /></div>
        <Conjurar />
      </div>
    </div>
  </MesaDaFicha></ContextoDoJogo>
}
