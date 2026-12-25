/** As cores do dado ficam só aqui. A cena e a versão plana leem daqui; trocar uma cor não refaz textura. */
export const CORES_DO_DADO={
  /** Plástico do dado. */
  corpo:'#F6DB08',
  /** Fundo do entalhe: algarismos, molduras e circuitos. */
  gravacao:'#14120C',
  /** Corpo da face que venceu, depois que o dado para. */
  realce:'#FFE81A',
  /** Entalhe das outras faces, depois que o dado para. */
  recuo:'#8F6A00',
  /** Corpo do dado que não conta no resultado. */
  fora:'#938A68',
  /** Lateral dele, só na versão plana. */
  foraMeia:'#746D52',
  /** Fio de luz nas arestas voltadas para cima. */
  fio:'#FFF694',
  /** Faixas chapadas das faces inclinadas, da menos à mais escura. */
  meia:'#E3C000',
  sombra:'#CDA400',
}

/** Uma cor só para cada conjunto, nos ícones em volta da bandeja. */
export const COR_DO_CONJUNTO={circuito:CORES_DO_DADO.corpo,astrolabio:'#FF51C8'}

/** Cópia dos tokens de `dossie/tokens.css`, porque a cena não lê variável CSS. Um teste confere. */
export const CORES_DA_CAIXA={
  tinta:'#05171a',
  folha:'#edebde',
  'folha-sombra':'#cfcdbd',
  chassi:'#07262a',
  'chassi-face':'#0f363b',
  'chassi-aresta':'#3f6568',
  'chassi-fundo':'#021316',
  metal:'#b9c6c8',
  'metal-luz':'#e6ecec',
  'metal-sombra':'#869a9d',
  trilho:'#95acab',
  'trilho-luz':'#cbd6d3',
}
export type CorDaCaixa=keyof typeof CORES_DA_CAIXA
