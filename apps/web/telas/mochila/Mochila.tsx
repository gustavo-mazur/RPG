'use client'
import { useFichaAberta, useSoLeitura } from '../../app/_rotas/ficha'
import { carga } from '../../traducao/mochila'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { AjustesDoAlto } from './AjustesDoAlto'
import { Dinheiro, dinheiro } from './Dinheiro'
import { PartesDaMochila } from './PartesDaMochila'
import { useEdicao } from './useEdicao'

/** A Mochila: a carga, os itens, o que está em uso, os implantes e as proficiências. O dinheiro abre em popup. */
export function Mochila() {
  const { estado } = useFichaAberta()
  const edicao = useEdicao()
  const ficha = estado.ficha!, lendo = useSoLeitura(), { limite } = carga(ficha)
  return <MesaDaFicha titulo="Mochila"
    resumo={lendo ? [`Dinheiro: ${dinheiro(ficha.money)}`, `Capacidade: ${limite === null ? 'pendente' : limite.toLocaleString('pt-BR')}`] : []}
    acoes={!lendo && estado.situacao !== 'conflito' && <><Dinheiro /><AjustesDoAlto ficha={ficha} edicao={edicao} /></>}>
    <PartesDaMochila ficha={ficha} edicao={edicao} />
  </MesaDaFicha>
}
