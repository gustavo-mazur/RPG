// Kit aberto: tampa, três divisórias, rolo de bandagem, tesoura e frasco. Coordenadas do recorte da folha.
import { oval, type Desenho, type Parte } from './partes'

const ESCALA = .185
const TAMPA = 'M80 232V104Q84 44 158 40H1048Q1118 44 1122 104V232Z'
const BOLSA = 'M160 222H1046Q1148 228 1152 330V700Q1148 790 1056 796H148Q58 790 54 700V330Q58 228 160 222Z'
const FUNDO = 'M168 250H1038Q1112 254 1114 326V692Q1110 758 1040 762H164Q96 758 92 692V326Q96 254 168 250Z'
const anel = (x: number) => `${oval(x, 344, 66, 82)}${oval(x, 344, 32, 48)}`
const TESOURA: Parte[] = [
  ['M520 404L566 388L630 494L618 540L592 544Z', 'metal'], ['M686 404L640 388L576 494L588 540L614 544Z', 'metal'],
  [anel(537), 'metal'], [anel(669), 'metal'], ['M480 330a58 72 0 0 1 60-56a44 62 0 0 0-46 62ZM612 330a58 72 0 0 1 60-56a44 62 0 0 0-46 62Z', 'metal-luz', 0],
  ['M570 520L600 512L602 752Q576 718 570 660Z', 'metal-luz'], ['M636 520L606 512L604 752Q630 718 636 660Z', 'metal-sombra'], [oval(603, 512, 17), 'metal-sombra'],
]

export const KIT: Desenho = {
  giro: `translate(120 65) scale(${ESCALA}) translate(-603 -418)`, escala: ESCALA,
  cinta: { x: 120, y: 93, angulo: -90, acima: 93, abaixo: 93 },
  silhueta: [TAMPA, BOLSA],
  pecas: [
    [TAMPA, 'lona'], ['M84 110Q90 48 158 44H1048Q1112 48 1118 110Q1096 72 1040 70H164Q108 72 84 110Z', 'lona-luz', 0],
    ['M160 82H1044L1062 100V190H142V100Z', 'lona-sombra'], ['M146 190H1058', 'lona-luz', 2], ['M136 192H1068L1080 240H124Z', 'lona-sombra'],
    [BOLSA, 'lona-luz', 2.4], ['M60 700Q66 786 148 792H1056Q1140 786 1146 700Q1120 758 1040 764H164Q86 758 60 700Z', 'lona', 0],
    [FUNDO, 'lona-sombra'], ['M168 254H1038Q1100 256 1110 312Q1080 286 1030 284H172Q124 286 96 312Q106 256 168 254Z', 'fita-sombra', 0],
    ['M430 260V756M780 260V756', 'tinta', 3], ['M446 266V750M796 266V750', 'lona', 1.5],
    // Rolo de bandagem.
    ['M116 348V684Q120 726 254 728Q388 726 392 684V348Z', 'folha', 2.4], ['M334 372Q380 362 392 348V684Q386 712 334 724Z', 'creme', 0], ['M130 376V690Q142 704 164 710V390Z', 'luz', 0],
    [oval(254, 348, 138, 50), 'luz', 2.4], [oval(254, 346, 92, 30), 'creme', 1.75], [oval(254, 344, 48, 13), 'tinta', 0], ['M118 640Q254 690 390 640', 'creme-sombra', 1.25],
    ...TESOURA,
    // Frasco de antisséptico.
    ['M872 250Q874 238 888 238H996Q1010 240 1010 252V326H872Z', 'folha', 2.4], ['M890 254V316M912 254V316M934 254V316M956 254V316M978 254V316', 'metal-sombra', 2.2],
    ['M886 326H996L1000 356Q1064 376 1064 430V716Q1062 746 1030 748H852Q820 746 818 716V430Q820 376 884 356Z', 'metal-luz', 2.4],
    ['M822 394H1060V436H822Z', 'metal-sombra', 1.5], ['M1018 440L1060 430V716Q1056 742 1018 746Z', 'metal', 0], ['M834 446H858V728H840L834 714Z', 'luz', 0],
    ['M838 480H1044V640H838Z', 'folha', 1.5], ['M866 522h150v14H866ZM866 556h112v12H866ZM866 586h132v12H866Z', 'metal-sombra', 0],
  ],
}
