'use client'
import { useEffect } from 'react'
import { traduzirAntigo } from '../_rotas/enderecos'

/** A raiz do site. Leva a Personagens, ou à tela de um link antigo: convites, links de leitura e o e-mail da nova senha usam `/#…`. */
export default function Raiz() {
  useEffect(() => { location.replace(traduzirAntigo(location.hash)) }, [])
  return <main><p role="status">Abrindo…</p></main>
}
