// Gancho, chave, etiqueta e mandíbulas da folha 39, na caixa de 156 × 330 de um nicho.
// As partes que se movem levam `data-p`; o resto é fixo.
const DENTES = 'V312L68 322H63L56 316V314H40V300H48V293H40V283H48V276H40V264H56Z'
const INTEIRA = `M56 186H75${DENTES}`
const CIMA = 'M56 186H75V239L70 248L65 237L61 245L56 235Z'
const BAIXO = `M56 235L61 245L65 237L70 248L75 239${DENTES}`

const Rebite = ({ x, y, r = 4 }: { x: number; y: number; r?: number }) => <g stroke="none">
  <circle cx={x} cy={y} r={r} fill="var(--dv-tinta)" />
  <circle cx={x} cy={y} r={r * .55} fill="var(--dv-metal-sombra)" />
  <circle cx={x - r * .2} cy={y - r * .2} r={r * .28} fill="var(--dv-metal-luz)" />
</g>

const Haste = ({ d, luz, sombra }: { d: string; luz: string; sombra: string }) => <>
  <path fill="var(--dv-metal)" strokeWidth="4.5" d={d} />
  <path stroke="none" fill="var(--dv-metal-luz)" d={luz} />
  <path stroke="none" fill="var(--dv-metal-sombra)" d={sombra} />
</>

const Cabeca = () => <>
  <path fill="var(--dv-folha)" strokeWidth="4.5" d="M45 138H87L104 153V177L90 192H42L28 177V153Z" />
  <path stroke="none" fill="var(--dv-folha-luz)" d="M46 141H86L96 150H36Z" />
  <path stroke="none" fill="var(--dv-folha-sombra)" d="M31 172H101V176L89 189H43L31 176Z" />
  <path fill="none" strokeWidth="1.75" d="M48 147H84L95 156V172L85 182H47L37 172V156Z" />
  <path fill="var(--dv-metal)" strokeWidth="3" d="M52 189H80V199H52Z" />
</>

export const Chave = ({ dia, hora }: { dia: string; hora: string }) => <g data-p="chave" className="dv-chaves-chave">
  <g data-p="argola">
    <path fill="none" strokeWidth="14" d="M71 90a25 25 0 1 1-.1 0Z" />
    <path fill="none" stroke="var(--dv-metal)" strokeWidth="7" d="M71 90a25 25 0 1 1-.1 0Z" />
    <path fill="none" stroke="var(--dv-metal-luz)" strokeWidth="2.5" d="M50 110a21 21 0 0 1 17-18" />
  </g>
  <g data-p="baixo"><Haste d={BAIXO} luz="M59 252H63V310H59Z" sombra="M69 252H73V310L69 314Z" /></g>
  <g data-p="cima">
    <Haste d={CIMA} luz="M59 196H63V236H59Z" sombra="M69 196H73V238L69 242Z" />
    <Cabeca />
  </g>
  <g data-p="inteira">
    <Haste d={INTEIRA} luz="M59 196H63V310H59Z" sombra="M69 196H73V310L69 314Z" />
    <Cabeca />
  </g>
  <g data-p="etiqueta" className="dv-chaves-etiqueta">
    <path fill="none" strokeWidth="10" d="M93 176C115 172 125 196 113 216" />
    <path fill="none" stroke="var(--dv-metal)" strokeWidth="4" d="M93 176C115 172 125 196 113 216" />
    <g className="dv-chaves-frente">
      <Placa />
      <text x="111" y="248" fontSize="15">Criado em</text>
      <text x="111" y="273" fontSize="22">{dia},</text>
      <text x="111" y="297" fontSize="22">{hora}</text>
    </g>
    <g className="dv-chaves-costas">
      <Placa />
      <path fill="var(--dv-tinta)" stroke="none" d="M92 263L102 253L109 260L125 241L134 250L109 281Z" />
    </g>
    <circle cx="111" cy="218" r="5" fill="var(--dv-tinta)" stroke="none" />
  </g>
</g>

const Placa = () => <>
  <path fill="var(--dv-folha)" strokeWidth="4.5" d="M90 206H132L146 220V308L134 320H88L76 308V220Z" />
  <path stroke="none" fill="var(--dv-folha-sombra)" d="M79 303H143V307L133 317H89L79 307Z" />
  <path fill="none" strokeWidth="1.25" d="M92 211H130L141 222V305L132 315H90L81 305V222Z" />
  <Rebite x={88} y={225} r={3.4} /><Rebite x={134} y={225} r={3.4} />
  <Rebite x={88} y={307} r={3.4} /><Rebite x={134} y={307} r={3.4} />
</>

/** A ponta do braço, na frente da argola: é por aqui que a chave passa. Não balança com ela. */
export const Beico = () => <g data-p="gancho" className="dv-chaves-gancho">
  <path fill="var(--dv-metal)" strokeWidth="3.5" d="M64 82H78V100L74 105H68L64 100Z" />
  <path stroke="none" fill="var(--dv-metal-luz)" d="M67 84H70V100H67Z" />
</g>

/** A sapata parafusada e o braço. O braço (`data-p="gancho"`) balança quando fica vazio. */
export const Gancho = ({ vazio }: { vazio: boolean }) => <>
  <g data-p="gancho" className="dv-chaves-gancho">
    <path fill="var(--dv-metal)" strokeWidth="3.5" d={vazio ? 'M64 40H78V96L74 101H68L64 96Z' : 'M64 40H78V88H64Z'} />
    <path stroke="none" fill="var(--dv-metal-luz)" d="M67 50H70V84H67Z" />
  </g>
  <path fill="var(--dv-metal)" strokeWidth="3.5" d="M56 24H86L91 29V47L86 52H56L51 47V29Z" />
  <path stroke="none" fill="var(--dv-metal-luz)" d="M57 26H85L88 30H54Z" />
  <path stroke="none" fill="var(--dv-metal-sombra)" d="M53 45H89V46L85 50H57L53 46Z" />
  <Rebite x={61} y={38} r={4.6} /><Rebite x={81} y={38} r={4.6} />
</>

const Mandibula = () => <>
  <path fill="var(--dv-chassi)" strokeWidth="4.5" d="M6 196H28L36 204V280L28 288H6L0 282V202Z" />
  <path stroke="none" fill="var(--dv-chassi-aresta)" d="M7 199H27L31 203H3Z" />
  <path fill="var(--dv-metal)" strokeWidth="4.5" d="M24 189H48L60 201V222L50 229L61 236L50 243L61 251L50 257L60 264V282L48 294H24Z" />
  <path stroke="none" fill="var(--dv-metal-luz)" d="M27 192H47L55 200H27Z" />
  <path stroke="none" fill="var(--dv-metal-sombra)" d="M27 283H55L47 291H27Z" />
  <path fill="var(--dv-chassi-face)" strokeWidth="3" d="M51 226H37L30 233V252L37 259H51L43 252L51 243L43 233Z" />
  <Rebite x={37} y={207} r={5} /><Rebite x={37} y={276} r={5} />
</>

export const Mandibulas = () => <>
  <g data-p="mand-e" className="dv-chaves-mand"><Mandibula /></g>
  <g transform="translate(131 0) scale(-1 1)"><g data-p="mand-d" className="dv-chaves-mand"><Mandibula /></g></g>
</>
