/** Pino que afunda. O furo fica; o corpo sobe e desce por dentro de um recorte que acaba no furo. */
export const Pino = () => <span className="dv-trilho-pino" aria-hidden>
  <i className="dv-trilho-furo" />
  <span className="dv-trilho-pino-vao">
    <svg viewBox="0 0 46 46" width="46" height="46" className="dv-trilho-pino-corpo">
      <g stroke="var(--dv-tinta)" strokeWidth="3" strokeLinejoin="round">
        <path d="M13 10H33V44Q23 48 13 44Z" fill="var(--dv-metal)" />
        <path d="M2.500 7V12C2.500 19 43.500 19 43.500 12V7Z" fill="var(--dv-metal)" />
        <ellipse cx="23" cy="7.500" rx="20.500" ry="5.500" fill="var(--dv-metal-luz)" />
      </g>
      <path d="M17 18H21V43H17Z" fill="var(--dv-metal-luz)" />
      <path d="M28 18H31.500V43H28Z" fill="var(--dv-metal-sombra)" />
      <path d="M33 16.500Q39 15.500 42 13.500V11Q38 14 33 14.500Z" fill="var(--dv-metal-sombra)" />
    </svg>
  </span>
</span>
