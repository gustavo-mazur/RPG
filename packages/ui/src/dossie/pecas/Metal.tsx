// Peças pequenas de metal e furos. Têm tamanho fixo: quem estica é a moldura, nunca elas.
import type { ReactNode } from 'react'
import { entrePontas, recortar } from '../moldura/contorno'
import { metal } from '../moldura/materiais'
import { desenhar, Moldura } from '../moldura/Moldura'

type Props = { tamanho?: number; className?: string }

/** Parafuso de fenda, cruz ou só o rebite liso. */
export function Parafuso({ tipo = 'rebite', tamanho = 10, className = '' }: Props & { tipo?: 'fenda' | 'cruz' | 'rebite' }) {
  return <svg viewBox="0 0 20 20" width={tamanho} height={tamanho} className={`dv-parafuso ${className}`} aria-hidden>
    <circle cx="10" cy="10" r="10" fill="var(--dv-tinta)" />
    <circle cx="10" cy="10" r="7" fill="var(--dv-metal-sombra)" />
    <path d="M3.6 12.8A7 7 0 1 1 16.4 12.8A9.4 9.4 0 0 0 3.6 12.8Z" fill="var(--dv-metal)" />
    <path d="M4.4 8A6 6 0 0 1 12 4.4L11.4 6.4A4.4 4.4 0 0 0 6.3 8.7Z" fill="var(--dv-metal-luz)" />
    {tipo === 'fenda' && <path d="M5.4 12.6L12.6 5.4L14.6 7.4L7.4 14.6Z" fill="var(--dv-tinta)" />}
    {tipo === 'cruz' && <path d="M8.7 5.6H11.3V8.7H14.4V11.3H11.3V14.4H8.7V11.3H5.6V8.7H8.7Z" fill="var(--dv-tinta)" />}
    {tipo === 'rebite' && <circle cx="10" cy="10" r="2.2" fill="var(--dv-tinta)" />}
  </svg>
}

/** Furo de fixação: borda grossa, sombra dentro e o fundo da mesa aparecendo. */
export function Furo({ tamanho = 10, className = '' }: Props) {
  return <svg viewBox="0 0 20 20" width={tamanho} height={tamanho} className={`dv-furo ${className}`} aria-hidden>
    <circle cx="10" cy="10" r="10" fill="var(--dv-tinta)" />
    <circle cx="10" cy="11.6" r="5" fill="var(--dv-furo, var(--dv-metal))" />
  </svg>
}

/** Trava que prende a folha no trilho. */
export function Trava({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 76 28" width="76" height="28" className={`dv-trava ${className}`} aria-hidden>
    <path d="M3 3H73L76 6V19L73 22H64V25L61 28H15L12 25V22H3L0 19V6Z" fill="var(--dv-tinta)" />
    <path d="M4 5H72L74 7V18L72 20H4L2 18V7Z" fill="var(--dv-trilho)" />
    <path d="M4 5H72L74 7V8.5H2V7Z" fill="var(--dv-metal-luz)" /><path d="M2 16H74V18L72 20H4L2 18Z" fill="var(--dv-trilho-sombra)" />
    <path d="M13 1H63V25L61 27H15L13 25Z" fill="var(--dv-tinta)" />
    <path d="M15 3H61V24L60 25H16L15 24Z" fill="var(--dv-metal)" />
    <path d="M15 3H61V6.5H15Z" fill="var(--dv-metal-luz)" /><path d="M15 21.5H61V24L60 25H16L15 24Z" fill="var(--dv-metal-sombra)" />
    <path d="M19 20.5H57" stroke="var(--dv-tinta)" />
    {[7.5, 68.5].map(x => <g key={x}><circle cx={x} cy="12.5" r="3.4" fill="var(--dv-tinta)" /><circle cx={x} cy="12.5" r="2.2" fill="var(--dv-metal)" /><circle cx={x} cy="12.5" r=".9" fill="var(--dv-tinta)" /></g>)}
  </svg>
}

/** Trinco lateral que fecha a peça escolhida. */
export function Trinco({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 16 38" width="16" height="38" className={`dv-trinco ${className}`} aria-hidden>
    <path d="M3 0H7V9H9V0H13V9H16V35L14 38H2L0 35V9H3Z" fill="var(--dv-tinta)" />
    <path d="M4 1H6V9H4ZM10 1H12V9H10Z" fill="var(--dv-metal)" />
    <path d="M2 10H14V34.5L13 36H3L2 34.5Z" fill="var(--dv-metal)" />
    <path d="M2 10H14V12H4V36H3L2 34.5Z" fill="var(--dv-metal-luz)" /><path d="M12 12H14V34.5L13 36H4V34H12Z" fill="var(--dv-metal-sombra)" />
    <path d="M5 14H11V32H5Z" fill="var(--dv-tinta)" /><path d="M6.4 15.4H9.6V30.6H6.4Z" fill="var(--dv-metal-sombra)" />
    <path d="M6.4 15.4H9.6V19H6.4Z" fill="var(--dv-metal-luz)" /><path d="M7.2 22H8.8V28H7.2Z" fill="var(--dv-tinta)" />
  </svg>
}

const PRESILHA = desenhar(recortar({ corte: 1.5 }), metal())
/** Presilha que segura a tampa do botão. A largura vem do CSS. */
export const Presilha = ({ className = '' }: { className?: string }) =>
  <span className={`dv-presilha ${className}`} aria-hidden><Moldura desenho={PRESILHA} /></span>

const ORELHA = desenhar(recortar({ corte: 3 }), metal())
/** Placa com parafuso que prende a lateral do botão principal. */
export const Orelha = ({ className = '' }: { className?: string }) =>
  <span className={`dv-orelha ${className}`} aria-hidden><Moldura desenho={ORELHA} /><Parafuso tamanho={11} /></span>

const TRILHO = desenhar(recortar({ corte: 0 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'linear-gradient(var(--dv-trilho-luz) 0 3px, var(--dv-trilho-sombra) 3px 4px, var(--dv-trilho) 4px calc(100% - 2px), var(--dv-trilho-sombra) 0)', recuo: 1.5 },
])
/** Trilho onde a folha corre. */
export const Trilho = ({ className = '' }: { className?: string }) =>
  <span className={`dv-trilho ${className}`} aria-hidden><Moldura desenho={TRILHO} /></span>

const PLAQUETA = desenhar(recortar({ corte: 2, topo: entrePontas(11, -3), lados: entrePontas(11, -3), base: entrePontas(11, -3) }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'linear-gradient(var(--dv-folha-luz) 50%, var(--dv-folha-sombra) 0)', recuo: 1 }, { cor: 'var(--dv-folha)', recuo: 1, margem: [1, 0, 1, 0] },
])
/** Plaqueta clara do resultado, com um furo de cada lado. */
export const Plaqueta = ({ children, className = '' }: { children: ReactNode; className?: string }) =>
  <span className={`dv-plaqueta ${className}`}><Moldura desenho={PLAQUETA} /><Furo tamanho={6} /><b>{children}</b><Furo tamanho={6} /></span>
