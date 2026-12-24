// Tipos de geometria.mjs. O desenho fica só no .mjs, que também roda direto no Node.
export type NomeFixo =
  | 'voltar' | 'seta-direita' | 'chevron-esquerda' | 'chevron-direita' | 'fechar' | 'menu' | 'confirmado'
  | 'copiar' | 'compartilhar' | 'historico' | 'desfazer' | 'tentar-novamente' | 'instalar' | 'sair'
  | 'adicionar' | 'diminuir' | 'excluir' | 'livro-aberto'
export type NomeAba = 'nav-resumo' | 'ico-dados' | 'nav-combate' | 'ico-essencia' | 'nav-mochila' | 'nav-perfil' | 'nav-anotacoes'
export type NomeSelo = 'selo-habilidades' | 'selo-habilidades-gerais' | 'selo-habilidades-esquadrao'
export type NomeLateral = 'ico-defesa' | 'ico-sobrecarga'
export type Naipe = 'espadas' | 'copas' | 'paus' | 'ouros'
export type Palavra = 'For' | 'Des' | 'Vig' | 'Cog' | 'Brio' | 'Ser' | 'Ataque' | 'Controle' | 'Efeitos' | 'Utilidade'
export type Faces = 4 | 6 | 8 | 10 | 12 | 20
export type Indice = 'A' | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
export type Grau = 0 | 1 | 2
export type EstadoSalvar = 'salvo' | 'salvando' | 'falhou'
export type Aspecto = 'defesa' | 'criacao' | 'introspeccao' | 'manipulacao' | 'adaptacao' | 'combate'
export type OpcoesRecurso = { tipo?: 'pv' | 'pe', variante?: 20 | 32, maximo?: number, atual?: number, critico?: boolean }
export type OpcoesRoda = { limite?: number, valores?: number[], simplificada?: boolean, tamanho?: number }

export const cores: Readonly<Record<'papel' | 'claro' | 'lilas' | 'tinta' | 'tarja' | 'sinal' | 'alerta' | Aspecto, string>>
export const aspectos: Aspecto[]
export const acoes: Record<NomeFixo, string>
export const abas: Record<NomeAba, string>
export const selos: Record<NomeSelo, string>
export const lateral: Record<NomeLateral, string>
export function seta(op?: { direcao?: 'direita' | 'baixo' | 'esquerda' | 'cima', chevron?: boolean }): string
export function salvar(op?: { estado?: EstadoSalvar }): string
export function dado(op?: { faces?: number, valor?: number | null, selecionado?: boolean }): string
export function recurso(op?: OpcoesRecurso): string
export function pv(op?: OpcoesRecurso): string
export function pe(op?: OpcoesRecurso): string
export function rotulo(palavra: Palavra): string
export function simbolo(naipe: Naipe): string
export function carta(op?: { naipe?: Naipe, indice?: Indice, conhecida?: boolean, cor?: string, tamanho?: number }): string
export function roda(op?: OpcoesRoda): string
export function app(op?: OpcoesRoda & { variante?: 'principal' | 'maskable' | 'monocromatico' | 'apple-touch' | 'favicon', margem?: number }): string
export function pericia(op?: { grau?: Grau }): string
export function sobrecarga(op?: { limite?: number, atual?: number, excedido?: boolean }): string
export function checkbox(op?: { marcado?: boolean, desabilitado?: boolean }): string
export function detalhes(op?: { aberto?: boolean }): string
export function textura(): string
export function traco(d: string, p?: number, c?: string): string
export function chanfro(x: number, y: number, w: number, h: number, c: number): string
export function estrela(x: number, y: number, r: number, h?: number, k?: number): string
export function catalogo(): { familia: string, id: string, xml: string, medidas: number[], ampliado: number, eixo: string }[]
