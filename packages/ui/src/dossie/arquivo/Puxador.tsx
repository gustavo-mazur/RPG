/** Puxador da gaveta: placa de metal com a fenda e dois rebites. */
export const Puxador = () => <svg className="dv-arquivo-puxador" viewBox="0 0 216 46" width="216" height="46" aria-hidden>
  <path fill="var(--dv-tinta)" d="M5 0H211L216 5V41L211 46H5L0 41V5Z" />
  <path fill="var(--dv-metal)" d="M6 2.5H210L213.5 6V40L210 43.5H6L2.5 40V6Z" />
  <path fill="var(--dv-metal-luz)" d="M6 2.5H210L213.5 6V9H2.5V6Z" /><path fill="var(--dv-metal-sombra)" d="M2.5 36H213.5V40L210 43.5H6L2.5 40Z" />
  <path fill="var(--dv-tinta)" d="M42 12H174L177 15V29L174 32H42L39 29V15Z" /><path fill="var(--dv-chassi-face)" d="M43 20H173V28H43Z" />
  {[19, 197].map(x => <g key={x}><circle cx={x} cy="23" r="8" fill="var(--dv-tinta)" /><circle cx={x} cy="23" r="5.4" fill="var(--dv-metal-sombra)" /><circle cx={x} cy="21.8" r="3.4" fill="var(--dv-metal-luz)" /></g>)}
</svg>

/** Capa de aço da quina levantada da frente, chanfrada. A direita é espelhada. */
export const Quina = () => <svg className="dv-arquivo-quina" viewBox="0 0 76 46" width="76" height="46" aria-hidden>
  <path fill="var(--dv-trilho-sombra)" stroke="var(--dv-tinta)" strokeWidth="3.5" strokeLinejoin="round" d="M2 9L9 2H45L71 28L62 37L40 15H13L2 27Z" />
  <path fill="var(--dv-trilho-luz)" d="M5 10L10 4.5H44L50 10.5H12L5 17Z" />
  <path fill="none" stroke="var(--dv-tinta)" strokeWidth="1.75" d="M5 17L12 10.5H42L66 33" />
</svg>

/** Parede lateral em perspectiva: borda clara grossa que abre para a frente, face de dentro e o chão. A direita é espelhada. */
export const Parede = () => <svg className="dv-arquivo-parede" viewBox="0 0 72 400" preserveAspectRatio="none" aria-hidden>
  <path fill="var(--dv-trilho)" d="M50 8H72V400H3Z" />
  <path fill="var(--dv-metal-sombra)" d="M63 12H72V318L26 398Z" />
  <path fill="var(--dv-trilho-sombra)" d="M72 318V400H26Z" />
  <path fill="none" stroke="var(--dv-tinta)" strokeWidth="2" vectorEffect="non-scaling-stroke" d="M63 12L27 397M72 318L27 397M72 0V400" />
  <path fill="var(--dv-folha)" stroke="var(--dv-tinta)" strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" d="M45 9L53 1H71L67 10L26 399H2Z" />
  <path fill="none" stroke="var(--dv-folha-luz)" strokeWidth="4" vectorEffect="non-scaling-stroke" d="M51 9L8 397" />
  <path fill="none" stroke="var(--dv-folha-sombra)" strokeWidth="4" vectorEffect="non-scaling-stroke" d="M62 10L20 397" />
</svg>
