// Metal das folhas 08 e 09. Tem tamanho fixo: quem estica é a placa.
const LETRA = { fontFamily: 'var(--dv-fonte-carimbo)', fontWeight: 800 } as const

/** Dobradiça da placa de ataque: pino, duas garras e a aba. */
export const Dobradica = () => <svg viewBox="0 0 84 37" width="84" height="37" className="dv-dobradica" aria-hidden>
  {[1, -1].map(lado => <g key={lado} transform={lado < 0 ? 'matrix(-1 0 0 1 84 0)' : undefined}>
    {/* Garra, com o pé que morde a folha. */}
    <path d="M8 13H16V32H11.5L8 28.5V27L6 25V22L8 20.5Z" fill="var(--dv-tinta)" />
    <path d="M10 14H12V27.5H10Z" fill="var(--dv-metal-luz)" /><path d="M12 14H14.5V27.5H12Z" fill="var(--dv-metal-sombra)" />
    <path d="M10 27.5H14.5V30.5H12.4L10 28Z" fill="var(--dv-chassi-face)" />
    {/* Ponta do pino. */}
    <path d="M0 6L2 4V3.5L5 .5H16V16.5H2L0 14.5Z" fill="var(--dv-tinta)" />
    <path d="M1.5 6.6L2.6 5.4V13H1.5Z" fill="var(--dv-metal-sombra)" />
    <path d="M4 4.4L6 2.3H15V6H4Z" fill="var(--dv-metal-luz)" /><path d="M4 6H15V9.5H4Z" fill="var(--dv-metal)" />
    <path d="M4 9.5H15V12.4H4Z" fill="var(--dv-metal-sombra)" /><path d="M4 12.4H15V14.6H5Z" fill="var(--dv-chassi-aresta)" />
  </g>)}
  <path d="M14 0H70V27.4L61 36.5H23L14 27.4Z" fill="var(--dv-tinta)" />
  <path d="M15.8 27.4V25H68.2V27.4L60.6 35H23.4Z" fill="var(--dv-chassi-face)" />
  <path d="M15.8 1.8H68.2V6H15.8Z" fill="var(--dv-metal-luz)" /><path d="M15.8 6H68.2V9.8H15.8Z" fill="var(--dv-metal)" />
  <path d="M15.8 9.8H68.2V13.4H15.8Z" fill="var(--dv-metal-sombra)" />
  <path d="M15.8 15.4H68.2V24.8L60.4 32.4H23.6L15.8 24.8Z" fill="var(--dv-metal)" /><path d="M15.8 15.4H68.2V17H15.8Z" fill="var(--dv-metal-luz)" />
  <path d="M15.8 24.8L23.6 32.4H60.4L68.2 24.8" fill="none" stroke="var(--dv-tinta)" strokeWidth="1.2" />
  <text x="42" y="28.8" textAnchor="middle" fontSize="14" textLength="25" lengthAdjust="spacingAndGlyphs" fill="var(--dv-tinta)" style={LETRA}>ECEE</text>
</svg>

/** Argola da etiqueta de reação: presilha com furo, em que a peça balança. */
export const Argola = () => <svg viewBox="0 0 80 48" width="80" height="48" className="dv-argola" aria-hidden>
  <path d="M5 18H22.2A18 18 0 0 1 57.8 18H75L80 23V40L73 47.5H7L0 40V23Z" fill="var(--dv-tinta)" />
  <path d="M2 38H78V39.4L72.2 45.8H7.8L2 39.4Z" fill="var(--dv-chassi-face)" />
  <path d="M5.8 19.8H23.8A16.3 16.3 0 0 1 56.2 19.8H74.2L78 23.7V38L72 43H8L2 38V23.7Z" fill="var(--dv-metal)" />
  {/* Fio de luz que acompanha o alto. */}
  <path d="M2.8 24.2L6.2 20.7H24.6A15.4 15.4 0 0 1 55.4 20.7H73.8L77.2 24.2" fill="none" stroke="var(--dv-metal-luz)" strokeWidth="1.6" />
  <path d="M8 43L2 38" stroke="var(--dv-metal-sombra)" strokeWidth="1" />
  <path d="M7.6 41H72.4L75.5 38.3" fill="none" stroke="var(--dv-metal-sombra)" strokeWidth="1" />
  <path d="M5.2 27V36.6L9 39.8H71L74.8 36.6V27" fill="none" stroke="var(--dv-tinta)" strokeWidth=".8" opacity=".7" />
  {/* Furo: borda escura funda em cima e a mesa aparecendo. */}
  <circle cx="40" cy="17" r="8.4" fill="var(--dv-metal-luz)" /><circle cx="40" cy="16" r="8.2" fill="var(--dv-tinta)" />
  <circle cx="40" cy="17.8" r="6" fill="var(--dv-furo, var(--dv-mesa))" />
  <text x="9" y="36" fontSize="13" textLength="21" lengthAdjust="spacingAndGlyphs" fill="var(--dv-tinta)" style={{ fontFamily: 'var(--dv-fonte-titulo)', fontWeight: 900 }}>ECEE</text>
  {[50, 57.5, 65].map(x => <g key={x}>
    <path d={`M${x} 26.6h6v10.8h-6Z`} fill="var(--dv-tinta)" /><path d={`M${x + 1.2} 27.8h3.6v8.4h-3.6Z`} fill="var(--dv-folha)" />
    <path d={`M${x + 1.2} 34.4h3.6v1.8h-3.6Z`} fill="var(--dv-folha-sombra)" />
  </g>)}
</svg>
