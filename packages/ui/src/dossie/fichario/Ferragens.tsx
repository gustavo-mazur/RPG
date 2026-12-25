import { ICONES } from './formas'

export const Desenho = ({ nome, tamanho = 42 }: { nome: keyof typeof ICONES; tamanho?: number }) =>
  <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} fill="currentColor" aria-hidden><path d={ICONES[nome]} fillRule="evenodd" /></svg>

/** Ilhó na folha e o tubo grosso que sai dele, passa sobre a régua e volta para trás dela. Medidas da folha 31. */
export function Argola() {
  const tubo = 'M1001 196C991 187 975 186 961 189C946 192 938 198 938 205C938 212 946 216 957 215'
  return <svg className="dv-fichario-argola" viewBox="925 170 100 60" width="97" height="58" aria-hidden fill="none">
    <circle cx="1003" cy="196" r="18.500" fill="var(--dv-tinta)" />
    <circle cx="1003" cy="196" r="15" fill="var(--dv-metal-sombra)" />
    <path d="M990 196A13 13 0 0 1 1016 196" stroke="var(--dv-metal)" strokeWidth="4" />
    <path d="M992 204A13.500 13.500 0 0 0 1015 203" stroke="var(--dv-metal-luz)" strokeWidth="3" />
    <circle cx="1003" cy="196" r="9.500" fill="var(--dv-tinta)" />
    <path d={tubo} stroke="var(--dv-tinta)" strokeWidth="20" transform="translate(0 6)" />
    <path d={tubo} stroke="var(--dv-tinta)" strokeWidth="21" />
    <path d={tubo} stroke="var(--dv-metal-sombra)" strokeWidth="14" />
    <path d={tubo} stroke="var(--dv-metal)" strokeWidth="9" transform="translate(0 -2)" />
    <path d={tubo} stroke="var(--dv-metal-luz)" strokeWidth="3.500" transform="translate(0 -3.500)" />
  </svg>
}

const tinta = { stroke: 'var(--dv-tinta)', strokeWidth: 22, strokeLinejoin: 'round' as const }

/**
 * Prendedor da folha 31, nas coordenadas do recorte ampliado: cabeça redonda com furo, pescoço curto
 * e corpo largo de dois cilindros, inclinado. A de baixo fica na placa; a de cima sobe
 * com a alça e mostra o vão escuro, sem nunca descer sobre o texto.
 */
export function DesenhoDoPrendedor() {
  return <svg viewBox="88 110 624 582" width="100%" height="100%" overflow="visible" aria-hidden>
    <g className="dv-fichario-alca">
      <path d="M322 455C345 420 356 372 358 325C340 290 345 225 375 182C410 130 495 122 545 160C590 195 602 255 578 305C567 328 552 338 540 360L534 480Z" fill="var(--dv-metal)" {...tinta} />
      <path d="M372 300C350 240 375 170 440 148C490 135 535 152 555 190" fill="none" stroke="var(--dv-metal-luz)" strokeWidth="22" strokeLinecap="round" />
      <path d="M572 205C592 250 582 300 540 345L534 455" fill="none" stroke="var(--dv-metal-sombra)" strokeWidth="24" />
      <circle cx="465" cy="238" r="54" fill="var(--dv-tinta)" />
      <path d="M435 262A36 36 0 0 1 470 207" fill="none" stroke="var(--dv-metal-sombra)" strokeWidth="14" strokeLinecap="round" />
    </g>
    <g transform="rotate(10 400 520)">
      <path className="dv-fichario-vao-da-boca" d="M135 505H665V540H135Z" fill="var(--dv-tinta)" />
      <path d="M121 522H679L672 590Q670 604 654 604H142Q126 604 125 590Z" fill="var(--dv-metal)" {...tinta} />
      <path d="M130 548H668" stroke="var(--dv-metal-luz)" strokeWidth="24" />
      <path d="M128 586H670" stroke="var(--dv-metal-sombra)" strokeWidth="26" />
      <g className="dv-fichario-cima">
        <path d="M152 412Q158 400 176 400H626Q644 400 650 412L679 520H121Z" fill="var(--dv-metal)" {...tinta} />
        <path d="M140 462H660" stroke="var(--dv-metal-luz)" strokeWidth="30" />
        <path d="M128 505H672" stroke="var(--dv-metal-sombra)" strokeWidth="18" />
      </g>
    </g>
  </svg>
}
