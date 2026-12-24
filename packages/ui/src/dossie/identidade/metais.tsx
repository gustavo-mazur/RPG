// Metais que só existem neste grupo. Tamanho fixo, como os de ../pecas/Metal.

/** Rebite liso dos cantos, com meia-lua de luz. */
export const Rebite = ({ tamanho = 7, className = '' }: { tamanho?: number; className?: string }) =>
  <svg viewBox="0 0 14 14" width={tamanho} height={tamanho} className={`dv-rebite ${className}`} aria-hidden>
    <circle cx="7" cy="7" r="7" fill="var(--dv-tinta)" /><circle cx="7" cy="7" r="4.8" fill="var(--dv-metal-sombra)" />
    <path d="M2.3 7.6A4.8 4.8 0 1 1 11.7 7.6Z" fill="var(--dv-metal)" />
  </svg>

/** Trava em pé, metade para fora da caixa. A direita é a mesma peça espelhada. */
export const TravaLateral = ({ className = '' }: { className?: string }) =>
  <svg viewBox="0 0 15 38" width="15" height="38" className={`dv-trava-lateral ${className}`} aria-hidden>
    <path d="M3 0H12L15 3V35L12 38H3L0 35V3Z" fill="var(--dv-tinta)" />
    <path d="M3.6 1.8H11.4L13.2 3.6V34.4L11.4 36.2H3.6L1.8 34.4V3.6Z" fill="var(--dv-metal)" />
    <path d="M3.6 1.8H11.4L13.2 3.6V4.4H3.6V34.4H1.8V3.6Z" fill="var(--dv-metal-luz)" />
    <path d="M11.6 4.4H13.2V34.4L11.4 36.2H3.6L1.8 34.4H11.6Z" fill="var(--dv-metal-sombra)" />
    {[9, 29].map(y => <g key={y}><circle cx="7.6" cy={y} r="2.5" fill="var(--dv-tinta)" /><circle cx="7.6" cy={y} r="1.4" fill="var(--dv-metal-sombra)" /></g>)}
  </svg>

/** Presilha larga do crachá, com a fenda do cordão. */
export const PresilhaCracha = () =>
  <svg viewBox="0 0 126 48" width="110" height="42" className="dv-cracha-presilha" aria-hidden>
    <path d="M8 0H118L120 2L126 36V42L120 48H6L0 42V36L6 2Z" fill="var(--dv-tinta)" />
    <path d="M8.6 2.4H117.4L123.6 36.4V41L119 45.6H7L2.4 41V36.4Z" fill="var(--dv-metal)" />
    <path d="M8.6 2.4H117.4L117.9 5H8.1Z" fill="var(--dv-metal-luz)" /><path d="M8.1 5L2.4 36.4V41L4 42.2V37L10 5Z" fill="var(--dv-metal-luz)" />
    <path d="M2.4 40.4H123.6V41L119 45.6H7L2.4 41Z" fill="var(--dv-metal-sombra)" />
    <path d="M29 13H97V32H29Z" fill="var(--dv-tinta)" /><path d="M31 19H95V30H31Z" fill="var(--dv-chassi-face)" />
    {[15, 111].map(x => <g key={x}><circle cx={x} cy="33.4" r="5.8" fill="var(--dv-tinta)" /><circle cx={x} cy="33.4" r="3.9" fill="var(--dv-metal-sombra)" /><path d={`M${x - 3.8} 34A3.9 3.9 0 1 1 ${x + 3.8} 34Z`} fill="var(--dv-metal-luz)" /></g>)}
  </svg>

/** Clipe onde a plaqueta do atributo gira. */
export const ClipeAtributo = () =>
  <svg viewBox="0 0 76 30" width="32" height="12.6" className="dv-atributo-clipe" aria-hidden>
    <path d="M4 0H72L76 4V21L71 26H54L51 30H25L22 26H5L0 21V4Z" fill="var(--dv-tinta)" />
    <path d="M3 16H73V20L70 23.4H6L3 20Z" fill="var(--dv-metal-sombra)" />
    <path d="M5 2.6H71L73.4 5V13L68 17.6H8L2.6 13V5Z" fill="var(--dv-metal)" /><path d="M5 2.6H71L73.4 5V6H2.6V5Z" fill="var(--dv-metal-luz)" />
    <path d="M8 17.6H68" stroke="var(--dv-tinta)" strokeWidth="1.4" />
    <path d="M22 16.6H54L50 27.6H26Z" fill="var(--dv-tinta)" /><path d="M24.6 18.6H51.4L48.8 25.8H27.2Z" fill="var(--dv-trilho-sombra)" />
    {[13, 63].map(x => <g key={x}><circle cx={x} cy="10" r="3.8" fill="var(--dv-tinta)" /><circle cx={x} cy="10" r="2" fill="var(--dv-metal-sombra)" /></g>)}
  </svg>
