import type { ComponentProps, ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { Presilha } from '../pecas/Metal'
import { REGUA } from './formas'

type Comum = { children: ReactNode; disabled?: boolean; 'data-estado'?: string }
type ComoLink = Comum & { href: string } & Omit<ComponentProps<'a'>, 'children' | 'href'>
type ComoBotao = Comum & { href?: undefined } & Omit<ComponentProps<'button'>, 'children'>

/** Ação em texto, sobre uma régua de metal. Com `href` é um link; sem, é um botão. */
export function Ligacao({ children, disabled = false, className = '', ...nativo }: ComoLink | ComoBotao) {
  const classe = `dv-nativo dv-botao dv-ligacao ${disabled ? 'dv-desligada' : ''} ${className}`
  const miolo = <>
    <Moldura desenho={REGUA.foco} className="dv-foco" />
    <span className="dv-ligacao-texto">{children}</span>
    <span className="dv-regua"><Moldura desenho={REGUA.barra} /><Presilha /></span>
  </>
  if (nativo.href !== undefined && !disabled) return <a {...nativo} className={classe}>{miolo}</a>
  const { href: _, ...botao } = nativo as ComoBotao
  return <button type="button" {...botao} disabled={disabled} className={classe}>{miolo}</button>
}
