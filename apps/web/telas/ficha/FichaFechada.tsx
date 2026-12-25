'use client'
import { useEffect, useState } from 'react'
import { AvisoDeConexao, GavetaEmperrada } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { Mesa } from '../moldura'

/** Antes de a ficha abrir: abrindo, sem rede ou com erro. Sem rede, ela tenta de novo quando a conexão volta. */
export function FichaFechada() {
  const { sessao, estado: { situacao, falha } } = useFichaAberta()
  const fechada = situacao === 'nao-abriu', semRede = fechada && !falha?.codigo
  // A cena do erro continua na tela enquanto a nova tentativa corre.
  const [cena, mostrar] = useState<'abrindo' | 'rede' | 'erro'>('abrindo')
  const agora = fechada ? semRede ? 'rede' : 'erro' : cena
  if (agora !== cena) mostrar(agora)
  const [mensagem, guardar] = useState('')
  const texto = fechada && falha ? falha.mensagem : mensagem
  if (texto !== mensagem) guardar(texto)
  useEffect(() => {
    if (!semRede) return
    window.addEventListener('online', sessao.tentarDeNovo)
    return () => window.removeEventListener('online', sessao.tentarDeNovo)
  }, [semRede, sessao])

  return <Mesa titulo="Ficha"><div className="conta-estado">
    {cena === 'abrindo' && <p role="status" className="conta-procurando">Abrindo ficha…</p>}
    {cena === 'rede' && <AvisoDeConexao situacao={fechada ? 'sem' : 'reconectando'} frase="Reconecte o aparelho para abrir a ficha." aoTentar={sessao.tentarDeNovo} />}
    {cena === 'erro' && <><p role="alert" className="dv-oculto">{mensagem}</p>
      <GavetaEmperrada mensagem={mensagem} ocupado={!fechada} aoTentar={sessao.tentarDeNovo} /></>}
  </div></Mesa>
}
