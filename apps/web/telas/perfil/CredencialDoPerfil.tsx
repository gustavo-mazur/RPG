'use client'
import { useRef } from 'react'
import { Credencial, type PropsCredencial } from '@rpg/ui/src/dossie'

/** A credencial com a escolha do arquivo da imagem. Serve à aba Perfil e à criação. */
export function CredencialDoPerfil({ aoTrocarImagem, ...credencial }: Omit<PropsCredencial, 'aberta' | 'aoEscolherFoto'> & { aoTrocarImagem: (arquivo: File) => void }) {
  const arquivo = useRef<HTMLInputElement>(null)
  return <>
    <Credencial aberta {...credencial} aoEscolherFoto={() => arquivo.current?.click()} />
    <input ref={arquivo} type="file" hidden aria-label="Imagem do personagem" accept="image/jpeg,image/png,image/webp" onChange={e => {
      const escolhido = e.target.files?.[0]
      e.target.value = ''
      if (escolhido) aoTrocarImagem(escolhido)
    }} />
  </>
}
