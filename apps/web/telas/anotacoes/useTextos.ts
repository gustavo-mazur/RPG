'use client'
import { useEffect, useMemo, useReducer, useRef } from 'react'
import { textoDe } from '../../app/autosave'
import type { Caderno, Nota } from '../../rede/anotacoes'
import type { TextoDaNota } from './enviar'

/** A mesma chave do site antigo: os rascunhos guardados no aparelho continuam valendo. */
const chaveDe = (onde: Caderno) => 'ficha' in onde ? `/characters/${encodeURIComponent(onde.ficha)}` : `/campaigns/${encodeURIComponent(onde.campanha)}`
const guardada = ({ title, body, areaId, pinned, revision }: Nota) => ({ title, body, areaId, pinned, revision })
type Enviar = (id: string, texto: TextoDaNota, revision: number) => Promise<Nota>

/**
 * O salvamento automático de todas as notas, e não só da aberta: um rascunho que ficou no aparelho é enviado
 * ao abrir o caderno, sem esperar a pessoa voltar àquela nota.
 */
export function useTextos(onde: Caderno, notas: readonly Nota[], enviar: Enviar) {
  const [, redesenhar] = useReducer((n: number) => n + 1, 0)
  const lugar = chaveDe(onde)
  const envio = useRef(enviar)
  useEffect(() => { envio.current = enviar })

  const ids = notas.map(n => n.id).join('|')
  const textos = useMemo(() => new Map(notas.map(n => {
    const mandar = (texto: TextoDaNota, revision: number) => envio.current(n.id, texto, revision)
    return [n.id, { mandar, texto: textoDe<TextoDaNota>(`texto:${lugar}/notes/${n.id}`, guardada(n), mandar) }]
  // Só quando uma nota entra ou sai: a versão do servidor vai pelo efeito abaixo.
  })), [lugar, ids])

  useEffect(() => {
    const parar = [...textos.values()].map(({ mandar, texto }) => { texto.use(mandar); return texto.subscribe(redesenhar) })
    redesenhar()
    return () => parar.forEach(fim => fim())
  }, [textos])
  useEffect(() => { for (const nota of notas) textos.get(nota.id)?.texto.server(guardada(nota)) }, [textos, notas])
  // Ao sair da tela, o que falta é enviado na hora.
  useEffect(() => () => textos.forEach(({ texto }) => texto.flush()), [textos])
  return (id: string) => textos.get(id)?.texto
}
