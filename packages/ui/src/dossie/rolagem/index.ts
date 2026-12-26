// Painel de rolagem, proposta 1 de docs/ficha-digital/design/painel-rolagem.
import '../comum.css'
import '../campos/campos.css'
import './rolagem.css'

export { PainelDeRolagem, type MesaDaRolagem, type PropsPainelDeRolagem } from './PainelDeRolagem'
export { CaixaDaCampanha, type PessoaNaCaixa } from './CaixaDaCampanha'
export { ProntosDaRolagem, type PessoaChamada } from './ProntosDaRolagem'
export { RolagensDoDia, type LinhaDoDia } from './RolagensDoDia'
export { CONJUNTOS, ContextoDoConjunto, EscolhaDoConjunto, type Conjunto } from './ConjuntoDeDados'
export type { ResultadoDaRolagem } from './PlacaDoResultado'
export { DadoDaRolagem, DadosDaRolagem, type PropsDadoDaRolagem } from './DadosDaRolagem'
export { AlvoDaRolagem, ContadorDeDado, CustoDaRolagem, FormulaDaRolagem, GrupoDaRolagem, OpcoesDaRolagem, UltimasRolagens, type PropsCustoDaRolagem } from './Grupos'
