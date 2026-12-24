import { DESENHOS, type Desenho, type Faces, type NomeIcone } from './geometria'

type Props = { tamanho?: number; className?: string; /** Sem título, o ícone é só enfeite. */ titulo?: string }

/** Ícone da folha 18. A cor é a do texto em volta. */
export function Icone({ nome, tamanho = 24, className, titulo }: Props & { nome: NomeIcone }) {
  const desenho: Desenho = DESENHOS[nome]
  return <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} className={className} fill="currentColor"
    focusable="false" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
    {desenho.map((peca, i) => typeof peca === 'string'
      ? <path key={i} d={peca} fillRule="evenodd" />
      : <path key={i} d={peca.d} fill="none" stroke="currentColor" strokeWidth={peca.traco} />)}
  </svg>
}

export const IconeDado = ({ faces, ...p }: Props & { faces: Faces }) => <Icone {...p} nome={`d${faces}`} />
