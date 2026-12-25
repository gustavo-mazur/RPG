'use client'

import { useId, useState, type Ref } from 'react'
import { Moldura } from '../moldura/Moldura'
import { BOTAO, FOCO_BOTAO } from './formas'
import { NOME_MAXIMO, nomeValido } from './logica'

export type PropsNova = {
  aoCriar: (nome: string) => void
  /** O pedido está a caminho: nada muda de lugar e não se envia de novo. */
  criando?: boolean
  /** Por que a campanha não foi criada. */
  erro?: string
}

/** Miolo da pasta nova: o nome sobre a linha e o botão de criar. */
export function Nova({ aoCriar, criando = false, erro, campo }: PropsNova & { campo: Ref<HTMLInputElement> }) {
  const id = useId()
  const [nome, setNome] = useState('')
  const [falta, setFalta] = useState(false)
  const aviso = falta ? 'Informe o nome da campanha.' : erro
  return <form className="dv-campanha-form" noValidate aria-busy={criando || undefined} onSubmit={e => {
    e.preventDefault()
    const pronto = nomeValido(nome)
    if (criando) return
    if (!pronto) return setFalta(true)
    aoCriar(pronto)
  }}>
    <input ref={campo} className="dv-campanha-campo" value={nome} maxLength={NOME_MAXIMO} readOnly={criando} autoComplete="off"
      placeholder="Nome da campanha" aria-label="Nome da campanha" aria-invalid={aviso ? true : undefined} aria-describedby={aviso ? `${id}e` : undefined}
      onChange={e => { setNome(e.target.value); setFalta(false) }} />
    <p id={`${id}e`} className="dv-campanha-erro" role="alert">{aviso}</p>
    <button type="submit" className="dv-nativo dv-campanha-criar" disabled={criando}>
      <Moldura desenho={FOCO_BOTAO} className="dv-foco" />
      <span className="dv-campanha-tecla"><Moldura desenho={BOTAO} /><span>{criando ? 'Criando…' : 'Criar campanha'}</span></span>
    </button>
  </form>
}
