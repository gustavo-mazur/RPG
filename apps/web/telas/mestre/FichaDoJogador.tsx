'use client'
import type { MouseEvent } from 'react'
import { AcaoTopo, BarraTopo, Botao, IconeCombate } from '@rpg/ui/src/dossie'
import { useAba } from '../../app/_rotas/ficha'
import { endereco } from '../../app/_rotas/enderecos'
import { useIr } from '../../app/_rotas/Ir'
import { comum } from '../ficha/BarraDaFicha'
import { FichaEmLeitura } from '../leitura/FichaEmLeitura'
import { Consulta, Folha, Mesa } from '../moldura'
import { TrocarFicha } from './TrocarFicha'
import { useFichaDoJogador } from './useFichaDoJogador'
import '../moldura/moldura.css'

/** A ficha de um jogador na campanha, só para o mestre ler. */
export function FichaDoJogador({ campanha, ficha }: { campanha: string; ficha: string }) {
  const ir = useIr()
  const [aba] = useAba()
  const { consulta, saiu, lida, aviso, fichas } = useFichaDoJogador(campanha, ficha)
  const voltar = () => ir({ tela: 'campanha', id: campanha })
  const volta = <AcaoTopo nome="Campanha" icone={<IconeCombate nome="pasta" tamanho={19} />} href={endereco({ tela: 'campanha', id: campanha })}
    onClick={(e: MouseEvent) => { if (comum(e)) { e.preventDefault(); voltar() } }} />
  const trocar = <TrocarFicha fichas={fichas} atual={ficha} aoIr={outra => ir({ tela: 'mestre', campanha, ficha: outra, aba }, { trocar: true })} />

  if (lida) return <FichaEmLeitura lida={lida} aviso={aviso} esquerda={volta} direita={trocar} comDados />
  return <div className="conta">
    <BarraTopo abas={[]} ativa="" esquerda={volta} direita={trocar} />
    <Mesa titulo="Ficha do jogador">{saiu
      ? <div className="conta-estado"><Folha titulo="Ficha indisponível">
        <p role="alert">Esta ficha não está mais na campanha.</p>
        <div className="conta-folha-acoes"><Botao onClick={voltar}>Ver campanha</Botao></div>
      </Folha></div>
      : <Consulta consulta={consulta} procurando="Abrindo ficha…" falha="Não foi possível abrir a ficha"
        semConexao="Reconecte o aparelho para ler a ficha.">{() => null}</Consulta>}</Mesa>
  </div>
}
