import { Icone, IconeCombate, type AbaTopo, type CondicaoAtiva, type PropsGolpe, type PropsHabilidade } from '@rpg/ui/src/dossie'

/** Dados inventados. Existem só na galeria. */
export type Golpe = Pick<PropsGolpe, 'nome' | 'detalhe' | 'icone'>
export type Hab = Pick<PropsHabilidade, 'nome' | 'aspecto' | 'custo'> & { texto: string; acao?: string }

export const ABAS: AbaTopo[] = [
  { id: 'jogar', nome: 'Jogar', icone: 'jogar' }, { id: 'personagem', nome: 'Personagem', icone: 'personagem' }, { id: 'essencia', nome: 'Essência', icone: 'essencia' },
  { id: 'mochila', nome: 'Mochila', icone: 'mochila' }, { id: 'perfil', nome: 'Perfil', icone: 'perfil' }, { id: 'anotacoes', nome: 'Anotações', icone: 'anotacoes' },
]
export const ATAQUES: Golpe[] = [
  { nome: 'Desarmado', detalhe: 'Dano a definir', icone: <Icone nome="desarmado" /> },
  { nome: 'Machadinha', detalhe: '1d6 + 2 cortante', icone: <IconeCombate nome="machadinha" /> },
]
export const MUITOS_ATAQUES: Golpe[] = [
  ...ATAQUES,
  { nome: 'Espada longa', detalhe: '1d10 + 5 cortante', icone: <Icone nome="combate" /> },
  { nome: 'Fuzil de precisão adaptado', detalhe: '3d12 + 10 perfurante, crítico 18', icone: <Icone nome="combate" /> },
  { nome: 'Faca', icone: <Icone nome="combate" /> },
]
export const REACOES: Golpe[] = [
  { nome: 'Esquivar', detalhe: 'Reflexos, defesa ativa', icone: <IconeCombate nome="esquivar" /> },
  { nome: 'Bloquear', detalhe: 'Resistência, defesa ativa', icone: <IconeCombate nome="bloquear" /> },
]
export const TONTO: CondicaoAtiva = { id: 'tonto', nome: 'Tonto', efeito: 'Percepção −2', prazo: '2 rodadas', rodadas: 2 }
export const CONDICOES: CondicaoAtiva[] = [
  TONTO,
  { id: 'lento', nome: 'Lento', efeito: 'Deslocamento pela metade', prazo: '1 rodada', rodadas: 1 },
  { id: 'exposto', nome: 'Vulnerável', efeito: 'Sofre 2 a mais de dano e não pode usar reações enquanto estiver caído', prazo: 'Até o fim da cena' },
]
export const HABILIDADES: Hab[] = [
  { nome: 'Guardião', aspecto: 'defesa', custo: 'Reação, ou 1 PE', texto: 'Você se coloca na frente de um aliado que sofrerá um ataque para receber o ataque no lugar dele.', acao: 'Usar' },
  { nome: 'Artes Marciais', aspecto: 'combate', custo: 'Sem custo, uma vez por turno', texto: 'No ataque desarmado, dois golpes contra o mesmo alvo com um único teste, sem o menor dado de perícia.', acao: 'Usar' },
  { nome: 'Domínio Aprimorado', aspecto: 'introspeccao', custo: 'Sempre ativa', texto: 'Ensina 2 efeitos de Essência. Com ela, o recruta conhece 7 efeitos.', acao: 'Ajuste' },
]
export const MUITAS_HABILIDADES: Hab[] = [
  ...HABILIDADES,
  { nome: 'Estrategista', aspecto: 'manipulacao', custo: '1 PE', texto: 'Texto de exemplo para conferir a marca de Manipulação.', acao: 'Usar' },
  { nome: 'Reparo de Emergência', aspecto: 'criacao', custo: '2 PE', texto: 'Texto de exemplo para conferir a marca de Criação.', acao: 'Usar' },
  { nome: 'Aclimatação', aspecto: 'adaptacao', custo: 'Sempre ativa', texto: 'Texto de exemplo para conferir a marca de Adaptação.' },
]
