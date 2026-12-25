import type { CartaDaMao, LaudoDeTeste, PropsManifestacao } from '@rpg/ui/src/dossie'

/** Dados inventados. Existem só na galeria. */
const no = (x: number, y: number, r = 2) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
const cheio = (x: number, y: number) => no(x, y, 1.9) + no(x, y, .9)
export const SINAIS = {
  absorver: `${no(7, 3.8)}M5.7 5C2.6 8.6 5 12 10.2 12${no(12, 12)}M13.8 12C19 12 21.4 15.4 18.3 19${no(17, 20.2)}`,
  peso: `${no(6.4, 7.4)}M8.2 7.9C13 9 16.6 12 17.3 16.2${cheio(17.8, 17.8)}`,
  bocejo: `${no(4.4, 16)}M6.1 15.4C9 14.2 8.4 8.8 10.5 8.3${no(12, 7.4)}M13.5 8.3C15.6 8.8 15 14.2 17.9 15.4${no(19.6, 16)}`,
}
type Tecnica = Pick<PropsManifestacao, 'nome' | 'frase' | 'motivo'> & { custo: number; campos: NonNullable<PropsManifestacao['campos']> }
export const TECNICAS: Tecnica[] = [
  { nome: 'Absorver', frase: 'Puxa para si o que atinge um aliado próximo.', motivo: SINAIS.absorver, custo: 2, campos: [{ rotulo: 'Alcance', valor: 'Pessoal' }, { rotulo: 'Tempo', valor: 'Ação padrão' }] },
  { nome: 'Peso morto', frase: 'O ar em volta do alvo fica pesado e lento.', motivo: SINAIS.peso, custo: 3, campos: [{ rotulo: 'Alcance', valor: 'Curto (6 m)' }, { rotulo: 'Tempo', valor: 'Ação padrão' }, { rotulo: 'Dano', valor: '1d6' }] },
  { nome: 'Bocejo', frase: 'Uma onda de desinteresse passa pela sala.', motivo: SINAIS.bocejo, custo: 1, campos: [{ rotulo: 'Alcance', valor: 'Médio (10 m)' }, { rotulo: 'Tempo', valor: 'Ação completa' }] },
]
export const LONGA: Tecnica = {
  nome: 'Desmaterialização progressiva do corredor', motivo: SINAIS.bocejo, custo: 12,
  frase: 'Todo objeto sólido entre o conjurador e a parede do fundo perde o peso, depois a cor e por último a forma, até o fim da cena ou até alguém dizer o nome dele.',
  campos: [{ rotulo: 'Alcance', valor: 'Extremo (120 m)' }, { rotulo: 'Tempo', valor: 'Três ações completas' }, { rotulo: 'Dano', valor: '12d12 + 24' }],
}
const TEXTO = 'Texto da carta escrito pelo jogador.'
export const CARTAS: (CartaDaMao & { custo: number })[] = [
  { id: 'superacao', nome: 'Superação', naipe: 'espadas', custo: 1, texto: TEXTO }, { id: 'intensificar', nome: 'Intensificar', naipe: 'espadas', custo: 1, texto: TEXTO },
  { id: 'erosao', nome: 'Erosão', naipe: 'paus', custo: 1, texto: TEXTO }, { id: 'aceleracao', nome: 'Aceleração', naipe: 'ouros', custo: 1, texto: TEXTO },
  { id: 'controle', nome: 'Controle', naipe: 'copas', custo: 2, texto: TEXTO }, { id: 'eco', nome: 'Eco', naipe: 'paus', custo: 1, texto: TEXTO },
  { id: 'fortificacao', nome: 'Fortificação corporal', naipe: 'ouros', custo: 3, texto: TEXTO }, { id: 'laco', nome: 'Laço', naipe: 'copas', custo: 1, texto: TEXTO },
  { id: 'ruptura', nome: 'Ruptura', naipe: 'espadas', custo: 10, texto: TEXTO },
]
export const TEXTO_MEDIO = 'O alvo perde a próxima reação e não pode se afastar de você até o fim da rodada.'
export const TEXTO_LONGO = `${TEXTO_MEDIO} Se ele tentar mesmo assim, faz um teste de Determinação contra a sua DT; quando falha, cai e larga o que estiver segurando. Aliados que virem a cena podem gastar uma reação para ajudar.`
export const LAUDO: LaudoDeTeste = {
  id: 'exemplo', nome: 'Determinação', total: 18, veredito: 'Passou na DT 12',
  dados: [{ faces: 20, valor: 15, conta: true }, { faces: 4, valor: 3, conta: true }, { faces: 4, valor: 1, conta: false }],
}
