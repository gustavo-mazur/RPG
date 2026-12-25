'use client'
import { useState } from 'react'
import { Botao } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { cartasSemNaipe } from '../../traducao/cartas'
import { resumoDaEssencia } from '../../traducao/essencia'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Bancada } from './Bancada'
import { CartasSemNaipe } from './CartasSemNaipe'
import { PartesDaEssencia } from './PartesDaEssencia'
import { useBancada } from './useBancada'
import { useMudar } from './useMudar'
import { useVoltaDaBancada } from './useVoltaDaBancada'

/** A Essência: a roleta, o que é conhecido, as manifestações e o baralho. A bancada abre no lugar de tudo isso. */
export function Essencia() {
  const { estado } = useFichaAberta()
  const mudar = useMudar()
  const naBancada = useBancada(), montando = !!naBancada.rascunho
  const [soltas, verSoltas] = useState(false)
  const ficha = estado.ficha!, semNaipe = cartasSemNaipe(ficha)
  useVoltaDaBancada(montando)

  if (montando) return <Bancada ficha={ficha} aberta={naBancada} />
  return <MesaDaFicha titulo="Essência" resumo={resumoDaEssencia(ficha)}
    acoes={semNaipe.length > 0 && estado.situacao !== 'conflito' && <Botao onClick={() => verSoltas(true)}>{`Cartas sem naipe (${semNaipe.length})`}</Botao>}>
    <PartesDaEssencia ficha={ficha} mudar={mudar} aoMontar={naBancada.abrir} />
    <CartasSemNaipe cartas={semNaipe} mudar={mudar} aberta={soltas && semNaipe.length > 0} aoFechar={() => verSoltas(false)} />
  </MesaDaFicha>
}
