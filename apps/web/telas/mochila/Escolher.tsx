'use client'
import { useState } from 'react'
import { CampoDeEscolha, JanelaDeEscolha } from '@rpg/ui/src/dossie'

type Props = { rotulo: string; valor: string | undefined; opcoes: readonly { id: string; nome: string }[]; vazio?: string; aoMudar: (id: string) => void }

/** Uma entre várias, com busca. Com `vazio`, dá para voltar a não ter nenhuma. */
export function Escolher({ rotulo, valor = '', opcoes, vazio, aoMudar }: Props) {
  const [aberta, abrir] = useState(false)
  return <>
    <CampoDeEscolha compacto rotulo={rotulo} vazio={vazio} valor={opcoes.find(o => o.id === valor)?.nome} onClick={() => abrir(true)} />
    <JanelaDeEscolha aberta={aberta} titulo={rotulo} valor={valor} aoFechar={() => abrir(false)} aoEscolher={aoMudar}
      opcoes={[...vazio ? [{ id: '', nome: vazio }] : [], ...opcoes]} />
  </>
}
