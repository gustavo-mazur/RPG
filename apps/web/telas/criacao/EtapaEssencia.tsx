'use client'
import { useState } from 'react'
import { Botao } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { cartasSemNaipe } from '../../traducao/cartas'
import { CartasSemNaipe } from '../essencia/CartasSemNaipe'
import { PartesDaEssencia } from '../essencia/PartesDaEssencia'
import { useBancada } from '../essencia/useBancada'
import { AvisoDaEtapa } from './AvisoDaEtapa'
import { useCriacao } from './contexto'

/** Etapa 5: as mesmas peças da aba Essência. A bancada abre no lugar da etapa inteira, em `Criacao`. */
export function EtapaEssencia() {
  const ficha = useFichaAberta().estado.ficha!
  const { mudar } = useCriacao()
  const { abrir } = useBancada()
  const [soltas, verSoltas] = useState(false)
  const semNaipe = cartasSemNaipe(ficha)
  return <div className="criacao-essencia">
    <AvisoDaEtapa aviso={semNaipe.length ? { texto: `Cartas sem naipe: ${semNaipe.length}.`, acoes: <Botao tipo="pequeno" onClick={() => verSoltas(true)}>Escolher</Botao> } : null} />
    <PartesDaEssencia ficha={ficha} mudar={mudar} aoMontar={abrir} compacta />
    <CartasSemNaipe cartas={semNaipe} mudar={mudar} aberta={soltas && semNaipe.length > 0} aoFechar={() => verSoltas(false)} />
  </div>
}
