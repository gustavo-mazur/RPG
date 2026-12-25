'use client'

import { useEffect, useRef, useState } from 'react'
import { Botao } from '../botoes/Botao'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { cortar, pendurar } from './animacoes'
import { Beico, Chave, Gancho, Mandibulas } from './Chave'
import { PERGUNTA } from './formas'
import { partesDaData, quando, type ChaveNoQuadro } from './logica'

export type EstadoDaChave = 'ativa' | 'cima' | 'copiado' | 'revogar' | 'revogada'

/** O desenho de um nicho. A galeria usa sozinho para mostrar cada estado da folha. */
export const ArteDaChave = ({ criadoEm }: { criadoEm?: string }) =>
  <svg className="dv-chaves-arte" viewBox="18 20 140 306" aria-hidden stroke="var(--dv-tinta)" strokeLinejoin="round">
    <Gancho vazio={!criadoEm} />
    {criadoEm && <><Chave {...partesDaData(criadoEm)} /><Beico /><Mandibulas /></>}
  </svg>

/** Um gancho do quadro: vazio, ou com a chave de um link. */
export function Nicho({ link, nova, copiada, ocupada, aoRevogar, aoCair }: {
  link?: ChaveNoQuadro
  /** Acabou de ser criada: desce até o gancho. */
  nova?: boolean
  copiada?: boolean
  ocupada?: boolean
  aoRevogar: (id: string) => void
  aoCair: (id: string) => void
}) {
  const raiz = useRef<HTMLLIElement>(null)
  const [perguntando, setPerguntando] = useState(false)
  const voltar = useRef(false)
  const saindo = !!link?.saindo

  useMovimento(raiz, () => {
    if (saindo) cortar(() => aoCair(link!.id))
    else if (nova) pendurar()
  }, [saindo, nova], () => { if (saindo) aoCair(link!.id) })

  // O foco vai para Cancelar, o gesto seguro, e volta para Revogar ao desistir.
  useEffect(() => {
    const alvo = perguntando ? '.dv-chaves-nao' : voltar.current ? '.dv-chaves-revogar' : ''
    voltar.current = false
    if (alvo) raiz.current?.querySelector<HTMLElement>(alvo)?.focus({ preventScroll: true })
  }, [perguntando])
  const desistir = () => { voltar.current = true; setPerguntando(false) }

  if (!link) return <li ref={raiz} className="dv-chaves-nicho" data-vazio aria-hidden><ArteDaChave /></li>
  const data = quando(link.criadoEm)
  return <li ref={raiz} className="dv-chaves-nicho" data-id={link.id} data-saindo={saindo || undefined}
    data-copiada={copiada || undefined} data-perguntando={perguntando || undefined}
    onKeyDown={e => { if (perguntando && e.key === 'Escape') { e.stopPropagation(); desistir() } }}
    // Sair da chave com o foco também desiste.
    onBlur={e => { if (perguntando && !e.currentTarget.contains(e.relatedTarget)) setPerguntando(false) }}>
    <span className="dv-oculto">Link criado em {data}{copiada && ', copiado'}</span>
    <ArteDaChave criadoEm={link.criadoEm} />
    {!saindo && <Botao tipo="pequeno" className="dv-chaves-revogar" disabled={ocupada} inert={perguntando}
      aria-label={`Revogar o link criado em ${data}`} onClick={() => setPerguntando(true)}>Revogar</Botao>}
    {perguntando && !saindo && <div className="dv-chaves-pergunta" role="group" aria-label={`Confirmar a revogação do link de ${data}`}
      // Tocar na pergunta não pode tirar o foco antes do clique.
      onMouseDown={e => e.preventDefault()}>
      <Moldura desenho={PERGUNTA} />
      <p>Quem usa este endereço perde o acesso.</p>
      {/* `detail > 1` é o segundo clique de um clique duplo: não conta como confirmação. */}
      <Botao tipo="pequeno" className="dv-chaves-sim" aria-label={`Confirmar: revogar o link de ${data}`}
        onClick={e => { if (e.detail > 1) return; setPerguntando(false); aoRevogar(link.id) }}>Revogar</Botao>
      <Botao tipo="pequeno" className="dv-chaves-nao" onClick={desistir}>Cancelar</Botao>
    </div>}
  </li>
}
