// Desenhos dos implantes da folha 28, decalcados dela. Enfeite: o nome do implante sempre aparece por perto.
// Luz de cima à esquerda, três tons por material. O traço de fora é o dobro do traço entre as partes.
import type { ReactNode } from 'react'

const METAL = 'var(--dv-metal)', LUZ = 'var(--dv-metal-luz)', SOMBRA = 'var(--dv-metal-sombra)', TINTA = 'var(--dv-tinta)'
const FUNDO = 'var(--dv-chassi-fundo)', PETROLEO = 'var(--dv-chassi-face)', ARESTA = 'var(--dv-chassi-aresta)', CLARO = 'var(--dv-folha-luz)'

const Tela = ({ caixa, children }: { caixa: string; children: ReactNode }) =>
  <svg viewBox={caixa} width="100%" height="100%" aria-hidden stroke={TINTA} strokeWidth="22" strokeLinejoin="round" strokeLinecap="round">{children}</svg>

/** Risco de luz ou de sombra dentro de uma peça. */
const Risco = ({ d, cor = CLARO, l = 16 }: { d: string; cor?: string; l?: number }) => <path d={d} fill="none" stroke={cor} strokeWidth={l} />

/** Cabeça de parafuso: tinta grossa, três tons. */
const Cabeca = ({ x, y, r = 36 }: { x: number; y: number; r?: number }) => <g stroke="none">
  <circle cx={x} cy={y} r={r} fill={TINTA} /><circle cx={x} cy={y} r={r * .62} fill={SOMBRA} />
  <circle cx={x - r * .1} cy={y - r * .14} r={r * .42} fill={LUZ} />
</g>

/** Lente em carcaça de oito lados, em segmentos aparafusados, com três anéis. */
export const ArteOlho = () => <Tela caixa="24 20 1036 1036">
  <path d="M245 68L365 40H718L842 74L1040 282V842L866 1012L760 1038H318L226 1014L45 836V284Z" fill={PETROLEO} strokeWidth="40" />
  {/* Carcaça: placa de cima, cantos, travessas e placa de baixo */}
  <path d="M188 186L262 94L368 74L376 62H734L744 76L840 100L1004 284L1010 362H916L800 240L718 196L668 142H430L386 196L262 246Z" fill={METAL} />
  <path d="M70 298L188 188L258 262L150 366H70Z" fill={METAL} />
  <path d="M68 386H124V742H68Z M956 378H1010V736H956Z" fill={METAL} />
  <path d="M76 760H164L286 898L296 934L370 958L362 1006H252L76 836Z M1006 756H924L814 870L800 924L724 958L736 1006L860 1000L1006 852Z M398 940H690L720 1010H372Z" fill={METAL} />
  <Risco d="M392 86H720M762 100L838 118L976 272M90 300L180 208M82 402V724M970 394V718M96 778H156M412 958H676M940 774H990" />
  <Risco cor={SOMBRA} d="M262 224L380 180M720 178L812 228L922 338M108 400V724M994 394V718M160 812L270 932M390 992H702M822 960L984 836" />
  <Cabeca x={276} y={150} r={40} /><Cabeca x={826} y={154} r={40} /><Cabeca x={878} y={900} r={38} />
  <g fill={TINTA} stroke="none">{[[112, 328], [964, 298], [146, 800], [242, 930]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" />)}</g>
  {/* Três anéis e a lente */}
  <circle cx="540" cy="550" r="372" fill={CLARO} strokeWidth="30" />
  <path d="M185 610A360 360 0 0 0 895 610A362 325 0 0 1 185 610Z" fill="var(--dv-folha-sombra)" stroke="none" />
  <circle cx="540" cy="550" r="318" fill={LUZ} /><circle cx="540" cy="550" r="282" fill={CLARO} strokeWidth="14" />
  <path d="M272 600A272 272 0 0 0 808 600A276 242 0 0 1 272 600Z" fill={SOMBRA} stroke="none" />
  <circle cx="540" cy="550" r="255" fill={FUNDO} strokeWidth="28" /><circle cx="540" cy="550" r="222" fill={PETROLEO} stroke="none" />
  <circle cx="548" cy="548" r="180" fill={ARESTA} stroke="none" /><circle cx="550" cy="542" r="146" fill={FUNDO} strokeWidth="16" />
  <path d="M418 596Q434 660 492 670L482 694Q412 680 394 610Z" fill={LUZ} stroke="none" />
  <circle cx="590" cy="478" r="62" fill={CLARO} stroke="none" />
  <g fill={TINTA} stroke="none">{[[540, 232], [206, 552], [868, 550], [540, 880], [312, 298]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="12" />)}</g>
</Tela>

/** Antebraço de placas sobre o rolamento do cotovelo, com o punho fechado. */
export const ArteBraco = () => <Tela caixa="-8 8 1010 1140">
  {/* Contorno de fora, num traço só */}
  <g fill={TINTA} strokeWidth="44">
    <path d="M545 92Q570 32 650 34L705 38L748 72Q835 82 850 140Q930 170 926 232Q990 270 975 350L920 440L830 520Q780 585 715 575L655 550L590 455L520 450Q450 425 440 360Q405 300 418 245L445 205Q445 140 495 125Z" />
    <path d="M45 850Q40 790 100 745L295 585L460 500L480 460L695 602L665 645L575 815L480 990Q430 1070 340 1085L60 960Z" />
  </g>
  {/* Hastes e pistão, atrás da placa */}
  <path d="M46 856L62 790L108 742L292 586L332 596L346 624L240 724L202 790L106 808Z" fill={METAL} />
  <Risco d="M84 782L126 744L292 610" /><circle cx="112" cy="788" r="11" fill={TINTA} />
  <path d="M352 896L566 616L662 652L566 782L430 902Z" fill={PETROLEO} />
  <path d="M388 868L586 610L616 626L420 878Z" fill={SOMBRA} strokeWidth="16" />
  <path d="M598 650L646 668L560 790L522 770Z" fill={LUZ} />
  <path d="M302 1082L346 1040L362 962L440 918L504 796L548 786L580 816L576 840L480 990Q452 1040 398 1060L346 1086Z" fill={METAL} />
  <Risco d="M384 966L456 926L522 814" /><Risco cor={SOMBRA} d="M548 850L460 990Q430 1032 366 1056" l={22} /><circle cx="386" cy="1010" r="14" fill={SOMBRA} strokeWidth="14" />
  {/* Placa do antebraço */}
  <path d="M206 768L456 510L470 468L496 456L696 602L666 642L640 642L590 600L556 604L450 720L372 858L338 884L298 818L252 790Z" fill={LUZ} />
  <Risco d="M238 766L474 522L494 480" l={24} /><Risco cor={SOMBRA} d="M356 846L442 708L552 590L596 586L648 622" l={26} />
  <Cabeca x={500} y={546} r={32} /><Cabeca x={340} y={786} r={26} /><circle cx="648" cy="602" r="11" fill={TINTA} />
  {/* Rolamento do cotovelo */}
  <circle cx="182" cy="960" r="164" fill={METAL} strokeWidth="44" />
  <circle cx="178" cy="954" r="130" fill={LUZ} />
  <path d="M60 990A126 126 0 0 0 300 990A130 110 0 0 1 60 990Z" fill={SOMBRA} stroke="none" />
  <circle cx="178" cy="958" r="88" fill={SOMBRA} /><circle cx="178" cy="958" r="66" fill={METAL} strokeWidth="18" />
  <circle cx="178" cy="958" r="44" fill={LUZ} stroke="none" /><circle cx="166" cy="944" r="15" fill={CLARO} stroke="none" />
  {/* Punho: os dedos dobrados, a palma, as duas almofadas e o polegar por cima */}
  <g strokeWidth="19">
    <path d="M556 98Q570 46 650 48L716 58L692 124L640 154L564 126Z" fill={METAL} />
    <path d="M648 132Q690 64 770 76Q838 90 852 152L762 208L700 206Z" fill={LUZ} />
    <path d="M760 200L850 146Q932 154 936 234L826 298Z" fill={LUZ} />
    <path d="M834 290L934 236Q998 272 980 346L896 400Z" fill={LUZ} />
    <path d="M842 404L896 396L978 346Q978 422 908 450L860 476L826 442Z" fill={METAL} />
    <path d="M762 366Q766 316 826 290L896 396Q868 430 812 420Z" fill={METAL} />
    <path d="M690 276Q694 236 742 198L762 206L828 294L784 344Q736 366 702 322Z" fill={METAL} />
    <path d="M524 214L604 248L690 236L708 326L762 366L716 372L640 390L596 300L530 290Z" fill={SOMBRA} />
    <path d="M440 210Q462 174 506 176L530 218L562 242L544 298L472 328Q424 308 428 262Z" fill={LUZ} />
    <path d="M440 346Q460 304 532 294Q622 292 644 372Q646 430 600 456Q538 480 486 442Q442 400 440 346Z" fill={LUZ} />
    <path d="M622 460Q644 386 714 368Q792 360 832 432L866 474Q822 564 730 570Q638 558 622 460Z" fill={LUZ} />
    <path d="M500 144Q512 104 566 116L668 162Q718 200 688 244Q654 276 602 254L528 220Q490 188 500 144Z" fill={LUZ} />
  </g>
  <Risco cor={SOMBRA} l={22} d="M466 366Q486 430 556 434L608 418M646 484Q668 544 738 542L810 510M522 184Q556 218 634 234Q660 236 670 218M722 300Q742 330 772 316M790 388L852 390M870 444L934 414" />
  <Risco l={18} d="M532 142L604 160M590 76L660 74M694 116Q730 88 782 100M800 186L852 168M880 272L932 268M466 344Q494 316 548 318M664 420Q700 386 750 392M460 232L494 204" />
  <Risco cor={TINTA} l={14} d="M636 184Q668 186 664 216M716 130L742 150M820 206L840 232M908 290L920 318" />
</Tela>

/** Módulo sem desenho próprio: carcaça aparafusada, contatos dos quatro lados e o núcleo. */
export const ArteModulo = () => <Tela caixa="24 20 1036 1036">
  <g fill={METAL}>{[330, 500, 670].map(v => <path key={v} d={`M${v} 50H${v + 80}V200H${v}Z M${v} 880H${v + 80}V1030H${v}Z M50 ${v + 10}H200V${v + 90}H50Z M880 ${v + 10}H1030V${v + 90}H880Z`} />)}</g>
  <path d="M290 150H790L930 290V810L790 950H290L150 810V290Z" fill={SOMBRA} strokeWidth="40" />
  <path d="M290 150H790L930 290V760L790 900H290L150 760V290Z" fill={LUZ} />
  <path d="M320 210H760L868 318V734L760 842H320L212 734V318Z" fill={METAL} />
  <Risco d="M300 178H778L880 280M182 302V748" /><Risco cor={SOMBRA} d="M334 816H746L842 720V340" l={28} />
  <Cabeca x={318} y={246} /><Cabeca x={762} y={246} /><Cabeca x={318} y={806} /><Cabeca x={762} y={806} />
  <path d="M390 300H690L770 380V670L690 750H390L310 670V380Z" fill={PETROLEO} strokeWidth="30" />
  <circle cx="540" cy="525" r="164" fill={CLARO} /><circle cx="540" cy="525" r="124" fill={FUNDO} />
  <path d="M470 455H610V595H470Z" fill={ARESTA} /><path d="M502 487H578V563H502Z" fill={LUZ} strokeWidth="16" />
  <Risco d="M488 472H592" /><path d="M360 640L420 700M720 640L660 700" fill="none" stroke={ARESTA} strokeWidth="28" />
</Tela>
