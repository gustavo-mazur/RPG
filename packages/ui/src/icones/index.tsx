// Ícones autorais da ficha. A geometria está em geometria.mjs; aqui ficam os componentes e seus parâmetros.
import { Desenho, type PropsIcone, type PropsParametrico } from './Desenho'
import {
  abas, acoes, lateral, carta, dado, pericia, recurso, roda, rotulo, salvar, selos, simbolo, sobrecarga,
  type EstadoSalvar, type Faces, type Grau, type Indice, type Naipe, type NomeAba, type NomeLateral, type NomeFixo, type NomeSelo,
  type OpcoesRecurso, type OpcoesRoda, type Palavra,
} from './geometria.mjs'

export type { PropsIcone, PropsParametrico }
export type { Faces, Grau, Naipe, Palavra }
export type NomeIcone = NomeFixo | NomeAba | NomeLateral | NomeSelo

const fixos: Record<NomeIcone, string> = { ...acoes, ...abas, ...lateral, ...selos }

/** Ações, abas, lateral e selos. Decorativo, a menos que receba `titulo`. */
export function Icone({ nome, titulo, ...p }: PropsIcone & { nome: NomeIcone, titulo?: string }) {
  return <Desenho {...p} titulo={titulo} xml={fixos[nome]} />
}

export function Salvar({ estado = 'salvo', ...p }: PropsParametrico & { estado?: EstadoSalvar }) {
  return <Desenho {...p} xml={salvar({ estado })} />
}

export type PropsRecurso = PropsParametrico & Omit<OpcoesRecurso, 'tipo'> & { atual: number, maximo: number }
// Até 24 px o desenho usa a grade 20, sem os detalhes internos.
function Recurso({ tipo, atual, maximo, critico, variante, ...p }: PropsRecurso & { tipo: 'pv' | 'pe' }) {
  const grade = variante ?? (typeof p.tamanho === 'number' && p.tamanho <= 24 ? 20 : 32)
  return <Desenho {...p} xml={recurso({ tipo, atual, maximo, critico, variante: grade })} />
}
/** Pontos de Vida: enche conforme atual/máximo e parte em zero. */
export const Pv = (p: PropsRecurso) => <Recurso {...p} tipo="pv" />
/** Pontos de Esforço: enche conforme atual/máximo. */
export const Pe = (p: PropsRecurso) => <Recurso {...p} tipo="pe" />

/** Ás ou carta numerada, em 100×150: cheia quando o naipe é conhecido, em contorno quando não é. */
export function Carta({ naipe, indice, conhecida = true, cor, tamanho = 127.5, ...p }:
  PropsParametrico & { naipe: Naipe, indice?: Indice, conhecida?: boolean, cor?: string }) {
  // O traço interno engrossa nas cartas estreitas (menos de 80 px de largura).
  const largura = typeof tamanho === 'number' ? tamanho / 1.5 : undefined
  return <Desenho {...p} tamanho={tamanho} xml={carta({ naipe, indice, conhecida, cor, tamanho: largura })} />
}

/** Símbolo avulso do naipe. */
export function Simbolo({ naipe, ...p }: PropsParametrico & { naipe: Naipe }) {
  return <Desenho {...p} xml={simbolo(naipe)} />
}

export function Dado({ faces = 20, valor = null, selecionado = false, ...p }:
  PropsParametrico & { faces?: Faces, valor?: number | null, selecionado?: boolean }) {
  return <Desenho {...p} xml={dado({ faces, valor, selecionado })} />
}

/** Marcador de perícia: contorno, meio e cheio conforme o grau. */
export function Marcador({ grau, ...p }: PropsParametrico & { grau: Grau }) {
  return <Desenho {...p} xml={pericia({ grau })} />
}

/** Um segmento por ponto do limite (até 20), do amarelo ao laranja. */
export function TrilhaSobrecarga({ atual, limite, excedido, tamanho = 29, ...p }:
  PropsParametrico & { atual: number, limite: number, excedido?: boolean }) {
  return <Desenho {...p} tamanho={tamanho} xml={sobrecarga({ atual, limite, excedido })} />
}

/** Siglas de atributo e títulos de naipe. São texto desenhado: têm título por padrão. */
export function Rotulo({ palavra, titulo = true, ...p }: PropsParametrico & { palavra: Palavra }) {
  return <Desenho {...p} titulo={titulo} xml={rotulo(palavra)} />
}

/** Emblema da roda de aspectos. Abaixo de 48 px perde os anéis. */
export function Emblema({ valores, limite, simplificada, tamanho = 126, ...p }:
  PropsParametrico & Omit<OpcoesRoda, 'tamanho'>) {
  return <Desenho {...p} tamanho={tamanho}
    xml={roda({ valores, limite, simplificada, tamanho: typeof tamanho === 'number' ? tamanho : undefined })} />
}
