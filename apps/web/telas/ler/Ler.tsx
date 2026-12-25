'use client'
import { FichaEmLeitura } from '../leitura/FichaEmLeitura'
import { Consulta, MolduraDeLeitura } from '../moldura'
import { LinkSemFicha } from './LinkSemFicha'
import { useLeitura } from './useLeitura'

/** A ficha aberta pelo link de leitura, sem conta e sem nada para editar. */
export function Ler() {
  const { ficha, semFicha, lida, aviso, sair } = useLeitura()
  if (lida) return <FichaEmLeitura lida={lida} aviso={aviso} esquerda={<span className="conta-marca">A Convergência</span>} />
  return <MolduraDeLeitura titulo="Leitura da ficha">
    {semFicha
      ? <LinkSemFicha motivo={semFicha} aoSair={sair} />
      : <Consulta consulta={ficha} procurando="Abrindo ficha…" falha="Não foi possível abrir a ficha"
        semConexao="Reconecte o aparelho para ler a ficha.">{() => null}</Consulta>}
  </MolduraDeLeitura>
}
