'use client'
import { Consulta, Folha, MolduraDeLeitura } from '../moldura'
import { LinkSemFicha } from './LinkSemFicha'
import { useLeitura } from './useLeitura'

/** A ficha aberta pelo link de leitura, sem conta e sem nada para editar. */
export function Ler() {
  const { ficha, semFicha, titulo, resumo, aviso, sair } = useLeitura()
  return <MolduraDeLeitura titulo={titulo} resumo={resumo} aviso={aviso}>
    {semFicha
      ? <LinkSemFicha motivo={semFicha} aoSair={sair} />
      : <Consulta consulta={ficha} procurando="Abrindo ficha…" falha="Não foi possível abrir a ficha"
        semConexao="Reconecte o aparelho para ler a ficha.">
        {/* Provisório: aqui entram, só para ler, as abas Jogar, Personagem, Essência, Mochila e Perfil. */}
        {() => <div className="conta-estado"><Folha titulo="Ficha em montagem"><p>As abas da ficha ainda não estão prontas.</p></Folha></div>}
      </Consulta>}
  </MolduraDeLeitura>
}
