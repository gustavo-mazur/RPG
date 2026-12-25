'use client'
import { useMemo, type ReactNode } from 'react'
import { BarraTopo } from '@rpg/ui/src/dossie'
import { FichaLida, useAba, type Lida } from '../../app/_rotas/ficha'
import type { Aba } from '../../app/_rotas/enderecos'
import { ABAS_DO_TOPO, CONTEUDO } from '../ficha/abas'
import { ContextoDaFicha } from '../ficha/contexto'
import type { PropsAviso } from '../moldura'
import { BotaoDados, Rolagens } from '../rolagem'
import { Explicacoes } from './Explicacoes'
import '../moldura/moldura.css'
import '../ficha/ficha.css'
import './leitura.css'

/** Anotações são só de quem joga. */
const ABAS_LIDAS = ABAS_DO_TOPO.filter(a => a.id !== 'anotacoes')
type Props = {
  lida: Lida
  aviso?: PropsAviso | null
  /** No começo da barra: a volta à campanha, ou a marca do site. */
  esquerda: ReactNode
  /** No fim da barra. */
  direita?: ReactNode
  /** O botão "Dados", da rolagem livre, que não muda a ficha. */
  comDados?: boolean
}

/** As abas da ficha só para ler. É a mesma tela no link de leitura e na campanha do mestre. */
export function FichaEmLeitura({ lida, aviso = null, esquerda, direita, comDados = false }: Props) {
  const [pedida, irPara] = useAba(), aba = pedida === 'anotacoes' ? 'jogar' : pedida
  const contexto = useMemo(() => ({ perguntar: async () => false, avisar() {}, aviso, link: undefined, guardarLink() {} }), [aviso])
  const Conteudo = CONTEUDO[aba]
  const tela = <Explicacoes><div className="conta ficha ficha-lida">
    <BarraTopo rotulo="Abas da ficha" abas={ABAS_LIDAS} ativa={aba} aoMudar={id => irPara(id as Aba)}
      esquerda={<>{esquerda}<span className="ficha-lida-marca">Somente leitura</span></>}
      direita={<>{direita}{comDados && <span className="ficha-lugar-dos-dados"><BotaoDados /></span>}</>} />
    <Conteudo key={aba} />
  </div></Explicacoes>
  return <FichaLida key={lida.personagem.id} lida={lida}><ContextoDaFicha value={contexto}>
    {comDados ? <Rolagens>{tela}</Rolagens> : tela}
  </ContextoDaFicha></FichaLida>
}
