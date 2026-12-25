'use client'
import { useEffect, useRef, useState } from 'react'
import { Botao } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { cartasSemNaipe } from '../../traducao/cartas'
import { resumoDaEssencia, type TipoDePeca } from '../../traducao/essencia'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Bancada, type Montagem } from './Bancada'
import { Baralho } from './Baralho'
import { CartasSemNaipe } from './CartasSemNaipe'
import { Conhecidos } from './Conhecidos'
import { EscolherPeca } from './EscolherPeca'
import { Identidade } from './Identidade'
import { Manifestacoes } from './Manifestacoes'
import { SobreAPeca, type Peca } from './SobreAPeca'
import { useMudar } from './useMudar'
import './essencia.css'

/** A Essência: a roleta, o que é conhecido, as manifestações e o baralho. A bancada abre no lugar de tudo isso. */
export function Essencia() {
  const { estado } = useFichaAberta()
  const mudar = useMudar()
  const [montagem, montar] = useState<Montagem | null>(null)
  const [peca, ver] = useState<Peca | null>(null)
  const [adicionando, adicionar] = useState<TipoDePeca | null>(null)
  const [soltas, verSoltas] = useState(false)
  const ficha = estado.ficha!, semNaipe = cartasSemNaipe(ficha)

  // Ao voltar da bancada, o foco fica nas manifestações, de onde ela foi aberta.
  const antes = useRef(false), tecnicas = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (antes.current && !montagem) tecnicas.current?.focus({ preventScroll: true })
    antes.current = !!montagem
  }, [montagem])

  if (montagem) return <MesaDaFicha titulo="Essência"><Bancada montagem={montagem} aoFechar={() => montar(null)} /></MesaDaFicha>
  return <MesaDaFicha titulo="Essência" resumo={resumoDaEssencia(ficha)}
    acoes={semNaipe.length > 0 && estado.situacao !== 'conflito' && <Botao onClick={() => verSoltas(true)}>{`Cartas sem naipe (${semNaipe.length})`}</Botao>}>
    <div className="essencia">
      <Identidade ficha={ficha} mudar={mudar} aoAdicionar={adicionar} />
      <Conhecidos ficha={ficha} aoVer={ver} aoAdicionar={adicionar} />
      <div className="essencia-tecnicas" ref={tecnicas} tabIndex={-1} role="group" aria-label="Manifestações da ficha"><Manifestacoes ficha={ficha} aoMontar={montar} /></div>
      <Baralho ficha={ficha} mudar={mudar} />
    </div>
    <CartasSemNaipe cartas={semNaipe} mudar={mudar} aberta={soltas && semNaipe.length > 0} aoFechar={() => verSoltas(false)} />
    <SobreAPeca ficha={ficha} mudar={mudar} peca={peca} aoFechar={() => ver(null)} />
    <EscolherPeca ficha={ficha} mudar={mudar} tipo={adicionando} aoFechar={() => adicionar(null)} />
  </MesaDaFicha>
}
