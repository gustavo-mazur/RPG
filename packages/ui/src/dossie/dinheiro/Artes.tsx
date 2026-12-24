// Desenhos fixos da caixa: quinas de metal, boca do recibo, punho e carro da alavanca.
const traco = { stroke: 'var(--dv-tinta)', strokeLinejoin: 'round' as const }

/** Chapa de metal sobre o canto cortado do chassi. Desenhada no alto à esquerda; o CSS espelha as outras. */
export function Quina() {
  return <svg className="dv-dinheiro-quina" viewBox="0 0 34 34" width="34" height="34" aria-hidden>
    <path d="M2 24.5L24.5 2L31 2L31 8L8 31L2 31Z" fill="var(--dv-metal)" strokeWidth="3" {...traco} />
    <path d="M4 25L25 4H29L4 29Z" fill="var(--dv-metal-luz)" />
    <path d="M8 29L29 8V6L6 29Z" fill="var(--dv-metal-sombra)" />
  </svg>
}

/** Placa de metal com a fenda em U: o escuro é o lado de dentro, de onde o papel sai. */
export function Boca() {
  return <svg className="dv-dinheiro-boca-arte" viewBox="0 0 268 46" width="268" height="46">
    <path d="M17 2H251L266 17V30L253 43H15L2 30V17Z" fill="var(--dv-metal-sombra)" strokeWidth="3.5" {...traco} />
    <path d="M17 4H251L264 17V28L252 39H16L4 28V17Z" fill="var(--dv-metal)" />
    <path d="M17 4H251L256 9H12Z" fill="var(--dv-metal-luz)" />
    <path d="M38 15H230L236 22L239 43H29L32 22Z" fill="var(--dv-tinta)" strokeWidth="2" {...traco} />
    <path d="M33 39H37L35 42H32ZM235 39H231L233 42H236Z" fill="var(--dv-metal-luz)" />
  </svg>
}

export function Punho() {
  return <svg className="dv-dinheiro-punho" viewBox="0 0 40 46" width="38" height="44" aria-hidden>
    <path d="M10 2H30Q37 3 38 12L31 37Q30 44 24 44H16Q10 44 9 37L2 12Q3 3 10 2Z" fill="var(--dv-chassi-face)" strokeWidth="4" {...traco} />
    <path d="M5 11Q5 5 11 4.5H29Q35 5 35 11L34.5 14H5.5Z" fill="var(--dv-metal)" />
    <path d="M7 8Q8 5 12 4.5H28Q32 5 33 8Z" fill="var(--dv-metal-luz)" />
    <path d="M5.5 14H34.5" fill="none" strokeWidth="2" {...traco} />
    <path d="M9 30H31L29.5 37Q29 42 24 42H16Q11 42 10.5 37Z" fill="var(--dv-chassi)" />
  </svg>
}

/** Carro que corre na fenda e segura a haste. */
export function Carro() {
  return <svg className="dv-dinheiro-gola" viewBox="0 0 38 34" width="38" height="34" aria-hidden>
    <path d="M6 2H11V9L14 12H24L27 9V2H32L36 6V28L32 32H6L2 28V6Z" fill="var(--dv-metal)" strokeWidth="3.5" {...traco} />
    <path d="M6.5 4H9.5V10L13.5 14H24.5L28.5 10V4H31.5L34 6.5V13H4V6.5Z" fill="var(--dv-metal-luz)" />
    <path d="M4 25H34V27.5L31.5 30H6.5L4 27.5Z" fill="var(--dv-metal-sombra)" />
    <circle cx="19" cy="21" r="5.5" fill="var(--dv-metal-sombra)" strokeWidth="2.5" {...traco} />
    <path d="M15.5 20.5A3.6 3.6 0 0 1 20 17.5Q17 18.5 15.5 20.5Z" fill="var(--dv-metal-luz)" stroke="var(--dv-metal-luz)" strokeWidth="1.5" />
  </svg>
}
