'use client'
import { useState } from 'react'
import { AcaoTopo, Botao, Icone, Janela } from '@rpg/ui/src/dossie'
import type { Basic } from '../../app/client'

/** Passa a outra ficha da campanha, na mesma aba, com um toque. Some quando não há outra. */
export function TrocarFicha({ fichas, atual, aoIr }: { fichas: readonly Basic[]; atual: string; aoIr: (id: string) => void }) {
  const [aberta, abrir] = useState(false)
  const outras = fichas.filter(f => f.id !== atual)
  if (!outras.length) return null
  return <>
    <AcaoTopo nome="Trocar ficha" icone={<Icone nome="personagem" tamanho={19} />} onClick={() => abrir(true)} />
    <Janela aberta={aberta} titulo="Outras fichas" aoFechar={() => abrir(false)}>
      <ul className="mestre-fichas">{outras.map(f => {
        const nome = f.name.trim() || 'Sem nome'
        return <li key={f.id}><div><b>{nome}</b><span>{f.player}</span></div><Botao aria-label={'Ler ' + nome} onClick={() => { abrir(false); aoIr(f.id) }}>Ler</Botao></li>
      })}</ul>
    </Janela>
  </>
}
