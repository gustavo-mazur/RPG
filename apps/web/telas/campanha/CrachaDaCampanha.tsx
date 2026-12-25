import type { ReactNode } from 'react'
import type { FotoCracha } from '@rpg/ui/src/dossie'
import { CRACHA_ARQUIVO } from '@rpg/ui/src/dossie/arquivo/formas'
import { JanelaFoto } from '@rpg/ui/src/dossie/identidade/JanelaFoto'
import { PresilhaCracha } from '@rpg/ui/src/dossie/identidade/metais'
import { tamanhoDoNome } from '@rpg/ui/src/dossie/identidade/nome'
import { Moldura } from '@rpg/ui/src/dossie/moldura/Moldura'

type Props = { nome: string; jogador?: string; foto?: FotoCracha | null; /** Foto e nome também abrem a ficha. No teclado e no leitor de tela, quem abre é o botão dos filhos. */ aoAbrir?: () => void; /** Só nas fichas da própria pessoa. */ children?: ReactNode }

/** O que todos podem ver de um personagem: a miniatura, o nome dele e o de quem joga. */
export function CrachaDaCampanha({ nome, jogador, foto, aoAbrir, children }: Props) {
  const escrito = nome.trim() || 'Novo personagem'
  return <article className="campanha-cracha" aria-label={escrito} data-abre={!!aoAbrir || undefined}>
    <Moldura desenho={CRACHA_ARQUIVO} />
    <PresilhaCracha />
    <div className="campanha-foto" onClick={aoAbrir}><JanelaFoto foto={foto} /></div>
    <div className="campanha-quem">
      <h3 data-tamanho={tamanhoDoNome(escrito, 210)} title={escrito} onClick={aoAbrir}><span>{escrito}</span></h3>
      {jogador && <p title={jogador}>{jogador}</p>}
      {children}
    </div>
  </article>
}
