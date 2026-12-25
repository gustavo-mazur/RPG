'use client'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { AjustesDoAlto } from './AjustesDoAlto'
import { Dinheiro } from './Dinheiro'
import { PartesDaMochila } from './PartesDaMochila'
import { useEdicao } from './useEdicao'

/** A Mochila: a carga, os itens, o que está em uso, os implantes e as proficiências. O dinheiro abre em popup. */
export function Mochila() {
  const { estado } = useFichaAberta()
  const edicao = useEdicao()
  const ficha = estado.ficha!
  return <MesaDaFicha titulo="Mochila" acoes={estado.situacao !== 'conflito' && <><Dinheiro /><AjustesDoAlto ficha={ficha} edicao={edicao} /></>}>
    <PartesDaMochila ficha={ficha} edicao={edicao} />
  </MesaDaFicha>
}
