'use client'
import { createPortal } from 'react-dom'
import { Aviso, type PropsAviso } from '../moldura/Aviso'
import { useCriacao } from './contexto'

/** O que a etapa tem a dizer, no lugar de sempre: ao lado do título. */
export function AvisoDaEtapa({ aviso }: { aviso: PropsAviso | null }) {
  const { lugarDoAviso } = useCriacao()
  return aviso && lugarDoAviso && createPortal(<Aviso {...aviso} />, lugarDoAviso)
}
