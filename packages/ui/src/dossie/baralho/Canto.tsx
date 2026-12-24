/** Canto de metal chanfrado, parafusado sobre a chapa. A posição e o espelho vêm do CSS. */
export function Canto() {
  return <svg className="dv-baralho-canto" viewBox="0 0 40 40" aria-hidden>
    <path d="M15 2H38V16H24L16 24V38H2V15Z" fill="var(--dv-metal)" stroke="var(--dv-tinta)" strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M15.8 3.8H36.2V7.5H17.3L7.5 17.3V36.2H3.8V15.8Z" fill="var(--dv-metal-luz)" />
    <path d="M36.2 10.5V14.2H23.2L14.2 23.2V36.2H10.5V21.7L21.7 10.5Z" fill="var(--dv-metal-sombra)" />
    <circle cx="14" cy="14" r="6.5" fill="var(--dv-tinta)" /><circle cx="14" cy="14" r="4.2" fill="var(--dv-metal)" />
    <path d="M10.6 15.6L15.6 10.6L17.4 12.4L12.4 17.4Z" fill="var(--dv-tinta)" />
  </svg>
}
