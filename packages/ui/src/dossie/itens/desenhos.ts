// Um desenho por tipo de item, na folha 26, numa caixa de 240 × 130.
import { ARMA } from './arma'
import { ARMADURA } from './armadura'
import { ESCUDO } from './escudo'
import { KIT } from './kit'
import type { Desenho } from './partes'
import { TROUXA } from './trouxa'

export type TipoDeItem = 'arma' | 'armadura' | 'escudo' | 'kit' | 'item'
export const NOME_DO_TIPO: Record<TipoDeItem, string> = { arma: 'arma', armadura: 'armadura', escudo: 'escudo', kit: 'kit', item: 'item' }
export type { Desenho, Material, Parte } from './partes'

export const DESENHOS: Record<TipoDeItem, Desenho> = { arma: ARMA, armadura: ARMADURA, escudo: ESCUDO, kit: KIT, item: TROUXA }
