import { ICONES_ESSENCIA, type NomeIconeEssencia, type PecaDoIcone } from './icones'

/** Ícone de forma ou efeito. A cor é a do texto em volta; sem título, é só enfeite. */
export function IconeEssencia({ nome, tamanho = 24, className, titulo }: { nome: NomeIconeEssencia; tamanho?: number | string; className?: string; titulo?: string }) {
  const desenho: readonly PecaDoIcone[] = ICONES_ESSENCIA[nome]
  return <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} className={className} fill="currentColor"
    focusable="false" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
    {desenho.map((peca, i) => typeof peca === 'string'
      ? <path key={i} d={peca} fillRule="evenodd" />
      : <path key={i} d={peca.d} fill="none" stroke="currentColor" strokeWidth={peca.traco} strokeLinecap="round" />)}
  </svg>
}
