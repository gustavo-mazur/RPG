/** Garra que sai do trilho do compartimento e morde a borda da carta. A haste estica; as pontas não. */
export function Garra() {
  return <span className="dv-baralho-garra">
    <svg viewBox="0 0 12 44" width="9" height="36">
      <path d="M1.5 1.5H8L10.5 4V40L8 42.5H1.5Z" fill="var(--dv-metal)" stroke="var(--dv-tinta)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M3 3H7.5L9 4.5V7H3Z" fill="var(--dv-metal-luz)" /><path d="M3 37H9V39.5L7.5 41H3Z" fill="var(--dv-metal-sombra)" />
      {[10, 34].map(y => <g key={y}><circle cx="6" cy={y} r="3" fill="var(--dv-tinta)" /><circle cx="5.4" cy={y - .6} r="1.3" fill="var(--dv-metal-luz)" /></g>)}
    </svg>
    <i />
    <svg viewBox="0 0 18 44" width="16" height="40">
      <path d="M1.5 9H8L11 4H16.5V13H13.5V31H16.5V40H11L8 35H1.5Z" fill="var(--dv-metal)" stroke="var(--dv-tinta)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M3 10.5H8.5L11.5 5.5H15V8H12L9 13H3Z" fill="var(--dv-metal-luz)" />
      <path d="M3 29.5H9L12 34H15V38.5H11.5L8.5 33.5H3Z" fill="var(--dv-metal-sombra)" />
      <path d="M8 13.5V30.5" stroke="var(--dv-tinta)" strokeWidth="1.75" />
      <path d="M11 14.5H13V29.5H11Z" fill="var(--dv-chassi)" />
    </svg>
  </span>
}
