// Desenhos que só este grupo usa, na mesma grade de 24 e com o mesmo corte interno dos ícones da base.
import { Icone } from '../icones/Icone'
import type { NomeIcone } from '../icones/geometria'

export type Aspecto = 'combate' | 'defesa' | 'introspeccao' | 'manipulacao' | 'criacao' | 'adaptacao'

const DO_GRUPO = {
  /** Folha 09. A folha 18 traz outros desenhos para estas duas reações. */
  esquivar: 'M12.4 3.1H17.5L24 12L17.5 20.9H12.4L18.5 12ZM3.7 6.3H10.6V8.5H3.7ZM0 10.8H12.6V13.2H0ZM3.7 15.5H10.6V17.7H3.7Z',
  bloquear: 'M3.5 .4H20.5V20.4L17.4 23.6H6.6L3.5 20.4ZM10 5V18.8H14V5Z',
  /** Folha 08, com o corte na lâmina. */
  machadinha: 'M3.6 .6H8.8V23.6H3.6ZM8.8 3.2Q13.6 3 17.2 .2C19.4 2.6 20.4 5.2 20.4 7.8C20.4 10.6 19.4 13.4 17.3 15.6Q13.6 12 8.8 11.8ZM16.6 3.9L15 4.8Q16.4 7.7 15 10.6L16.6 11.5Q18.6 7.7 16.6 3.9Z',
  /** Cavalo do xadrez: ler as pessoas e mover as peças. */
  manipulacao: 'M4.6 20.6H19.4V23.6H4.6ZM11.4 .4L12.2 2.8L16.4 5.4L18.8 11V19.2H6V16.8L10.6 13.4L11 11.2L7.8 13L5.2 13.6L3.2 10.4L8.6 3.6ZM9.4 6.2L8.2 7.8L10.2 8.4L11 6.8Z',
  /** Bigorna: fazer, consertar, modificar. */
  criacao: 'M5.6 4H23.6V8.2L17.4 11.6V15.4L20.6 18.4V22H4.6V18.4L7.8 15.4V12.4C4 12 1.2 9.8 .4 6.2H5.6ZM8 6.2V8.4H19.4V6.2Z',
  /** Uma peça que troca de forma: metade em quina, metade redonda. */
  adaptacao: 'M11 .6V18.4H5.2L.8 14V5L5.2 .6ZM13 5.6A8.9 8.9 0 0 1 13 23.4Z',
  /** Barra do topo, folha 01. */
  pasta: 'M1 3.6H9.4L11.8 6.2H23V20.8H1ZM3.4 6V18.4H20.6V8.6H10.8L8.4 6Z',
  salvo: 'M2.2 12.6L4.4 10.4L9.4 15.4L20 3.8L22.2 5.8L9.4 19.8Z',
  erro: 'M12 1L23.6 22.6H.4ZM10.7 8.6V15.6H13.3V8.6ZM10.7 17.4V19.8H13.3V17.4Z',
  /** Três marcas de tamanhos diferentes: gravando. */
  salvando: 'M1 9H6V15H1ZM9.5 7H14.5V17H9.5ZM18 5H23V19H18Z',
  remover: 'M4 1.8L12 9.8L20 1.8L22.2 4L14.2 12L22.2 20L20 22.2L12 14.2L4 22.2L1.8 20L9.8 12L1.8 4Z',
  abrir: 'M3 7H8L12 12.4L16 7H21L12 18.6Z',
} as const

export type NomeIconeCombate = keyof typeof DO_GRUPO

export const IconeCombate = ({ nome, tamanho = 24, className }: { nome: NomeIconeCombate; tamanho?: number; className?: string }) =>
  <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} className={className} fill="currentColor" aria-hidden focusable="false">
    <path d={DO_GRUPO[nome]} fillRule="evenodd" />
  </svg>

const ASPECTOS = { combate: 'combate', defesa: 'guardiao', introspeccao: 'introspeccao' } as const satisfies Partial<Record<Aspecto, NomeIcone>>
export const NOME_ASPECTO: Record<Aspecto, string> = {
  combate: 'Combate', defesa: 'Defesa', introspeccao: 'Introspecção', manipulacao: 'Manipulação', criacao: 'Criação', adaptacao: 'Adaptação',
}

/** Marca do aspecto. Distingue pela forma: a cor dos aspectos ainda não foi decidida. */
export const MarcaAspecto = ({ aspecto, tamanho = 30 }: { aspecto: Aspecto; tamanho?: number }) =>
  aspecto in ASPECTOS
    ? <Icone nome={ASPECTOS[aspecto as keyof typeof ASPECTOS]} tamanho={tamanho} />
    : <IconeCombate nome={aspecto as Exclude<Aspecto, keyof typeof ASPECTOS>} tamanho={tamanho} />
