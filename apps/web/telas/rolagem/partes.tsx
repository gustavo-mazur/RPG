'use client'
import { attributes } from '@rpg/catalog'
import type { Sheet } from '@rpg/schemas'
import {
  ATRIBUTOS, BotaoPlaca, CaixaDeMarcar, DadoDaRolagem, DadosDaRolagem, GrupoDaRolagem, Seletor, type Faces, type NomeAtributo,
} from '@rpg/ui/src/dossie'
import type { NoConjunto } from './campanha'
import { faltaEscolher, oQueMantem } from './texto'
import type { Teste } from './useTeste'

export const TRAVA = 'Descarte os dados para mudar as opções.'
export const NO_LUGAR = '“Pronto” joga novos dados no lugar destes.'
/** O que o chamado diz antes de qualquer outra frase. */
export const travaDoConjunto = (c: NoConjunto | null) => c?.pronto ? 'Você está pronto. Volte a preparar para mudar.' : c?.ocupado ? 'Enviando…' : undefined
export const travaDoTeste = (t: Teste) => travaDoConjunto(t.conjunta)
  ?? (t.digitando ? 'Volte para mudar as opções.' : t.conjunta && t.rolou && !t.rolando ? NO_LUGAR : t.travado ? TRAVA : undefined)
/** `perdeu`: os dados caíram em conjunto, mas a ficha mudou na espera e o teste já pede outros. */
export const esperaDoTeste = (c: NoConjunto | null, perdeu = false) => c?.pronto ? 'Esperando os outros' : perdeu ? 'A ficha mudou. Digite os dados que caíram.' : 'O resultado aparece aqui'
export const nomeDoAtributo = (id: string) => attributes.find(a => a.id === id)!.name
type Passos = '0' | '1' | '2'

/** O atributo do teste. Qualquer um serve se fizer sentido na situação (p. 14). */
export function AtributoDoTeste({ t }: { t: Teste }) {
  return <GrupoDaRolagem titulo="Atributo do teste">
    <Seletor compacto rotulo="Atributo do teste" valor={t.andamento.rolagem.attribute} aoMudar={attribute => t.opcoes({ attribute, opts: {} })}
      opcoes={attributes.map(a => ({ id: a.id, nome: ATRIBUTOS[a.id as NomeAtributo].sigla }))} />
  </GrupoDaRolagem>
}
/** Aumentar e manter o dado do atributo de Sobrecarga (p. 7). Só aparece quando o teste usa esse atributo. */
export function OpcoesDeSobrecarga({ t }: { t: Teste }) {
  if (!t.r.can.force) return null
  const { attribute, opts } = t.andamento.rolagem, nome = nomeDoAtributo(attribute)
  return <>
    <GrupoDaRolagem titulo={`Aumentar o dado de ${nome}`} custo="+1 Sobrecarga por passo">
      <Seletor<Passos> compacto rotulo={`Aumentar o dado de ${nome}`} valor={String(opts.boost ?? 0) as Passos} aoMudar={v => t.regras({ boost: Number(v) })}
        opcoes={[{ id: '0', nome: 'Não' }, { id: '1', nome: '+1 passo' }, { id: '2', nome: '+2 passos' }]} />
    </GrupoDaRolagem>
    <GrupoDaRolagem titulo={`Manter o dado de ${nome}`} custo="+1 Sobrecarga">
      <CaixaDeMarcar compacto rotulo="Além do limite" checked={!!opts.keepAttribute} onChange={e => t.regras({ keepAttribute: e.target.checked })} />
    </GrupoDaRolagem>
  </>
}

/** As fichas dos dados: a forma antes, os campos ao digitar e os números depois que a bandeja para. */
export function FichasDoTeste({ t, semTeste }: { t: Teste; /** Não há dados a rolar. */ semTeste?: string }) {
  const { r, digitando, rolando, so, rolou } = t
  const atributo = nomeDoAtributo(t.andamento.rolagem.attribute)
  if (semTeste) return <DadosDaRolagem titulo="Dados do teste" quantos={0} vazio={semTeste}>{null}</DadosDaRolagem>
  const primeiro = digitando ? digitando.so ?? 0 : -1
  return <DadosDaRolagem titulo="Dados do teste" quantos={r.plan.dice.length}
    nota={digitando ? 'Escreva o que saiu nos seus dados' : rolou && !rolando ? faltaEscolher(r) || (r.plan.dice.length > r.plan.keep ? 'Toque em um dado para trocar' : oQueMantem(r, atributo)) : oQueMantem(r, atributo)}>
    {r.plan.dice.map((d, i) => {
      const noAr = rolando && (so === null || so === i), valor = rolou && !noAr ? r.values[i] : null
      const digita = digitando && (digitando.so === null || digitando.so === i)
      const livre = rolou && !rolando && !digitando && !t.conjunta?.parado
      const doAtributo = d.source === 'Atributo', podeRerrolar = livre && (doAtributo ? r.can.rerollAttribute : d.source === 'Perícia' && r.can.rerollSkill)
      return <DadoDaRolagem key={i} faces={d.faces as Faces} origem={doAtributo ? atributo : d.source} valor={valor} mantido={r.selected.includes(i)}
        digitar={digita ? { valor: digitando.valores[i], aoMudar: v => t.escrever(i, v), primeiro: i === primeiro } : undefined}
        aoTrocar={livre && !r.plan.mandatory.includes(i) && r.plan.dice.length > r.plan.mandatory.length ? () => t.trocar(i) : undefined}
        aoRerrolar={podeRerrolar ? () => t.rerrolar(i) : undefined} custoDeRerrolar={doAtributo ? '+1 Sobrecarga' : undefined} />
    })}
  </DadosDaRolagem>
}

/** Quem está pronto só volta atrás pelo segundo botão: um toque repetido no lugar de "Pronto" não desfaz nada. */
export const AcoesDeQuemEspera = ({ conjunta: { pronto, ocupado, voltar }, aoFechar }: { conjunta: NoConjunto; aoFechar: () => void }) =>
  <Tres principal={['Pronto']} segundo={['Voltar a preparar', pronto && !ocupado ? voltar : undefined]} terceiro={['Fechar', ocupado ? undefined : aoFechar]} />

/** Os três botões. Os lugares não mudam, só os nomes; com os dados no ar, nenhum responde. */
export function AcoesDoTeste({ t, pode, confirmar, podeConfirmar, aoConfirmar, aoFechar }: {
  t: Teste
  /** Dá para pagar o que está marcado. */
  pode: boolean
  confirmar: string
  podeConfirmar: boolean
  aoConfirmar: () => void
  aoFechar: () => void
}) {
  const { rolando, rolou, digitando, conjunta } = t
  // Só a jogada inteira vira "Pronto": digitar uma rerrolagem ainda é da jogada que já estava na mesa.
  const aprontar: Acao | false = !!conjunta && digitando?.so == null && ['Pronto', pode && (!digitando || t.digitados) ? t.aprontar : undefined]
  if (rolando) return <Tres principal={['Rolando…']} segundo={['Rolar de novo']} terceiro={['Descartar']} />
  if (conjunta?.parado) return <AcoesDeQuemEspera conjunta={conjunta} aoFechar={aoFechar} />
  if (digitando) return <Tres principal={aprontar || ['Pôr na mesa', t.digitados ? t.usarDigitados : undefined]} segundo={['Voltar', t.pararDeDigitar]} terceiro={['Cancelar', aoFechar]} />
  // O botão grande é o que se desfaz: "Confirmar", que cobra, fica no segundo lugar.
  if (rolou && aprontar) return <Tres principal={aprontar} segundo={[confirmar, podeConfirmar ? aoConfirmar : undefined]} terceiro={['Descartar', t.descartar]} />
  if (rolou) return <Tres principal={[confirmar, podeConfirmar ? aoConfirmar : undefined]}
    segundo={t.andamento.rolagem.physical ? ['Digitar de novo', t.digitar] : ['Rolar de novo', t.rolar]} terceiro={['Descartar', t.descartar]} />
  return <Tres principal={aprontar || ['Rolar', pode ? t.rolar : undefined]} segundo={['Digitar dados', pode ? t.digitar : undefined]} terceiro={['Cancelar', aoFechar]} />
}
type Acao = [nome: string, fazer?: () => void]
/** Sem ação, o botão fica desligado no mesmo lugar. */
export const Tres = ({ principal: [nome, fazer], segundo, terceiro }: { principal: Acao; segundo: Acao; terceiro: Acao }) => <>
  <BotaoPlaca tom="escuro" data-longo={nome.length > 12 || undefined} disabled={!fazer} onClick={fazer}>{nome}</BotaoPlaca>
  <BotaoPlaca disabled={!segundo[1]} onClick={segundo[1]}>{segundo[0]}</BotaoPlaca>
  <BotaoPlaca disabled={!terceiro[1]} onClick={terceiro[1]}>{terceiro[0]}</BotaoPlaca>
</>

/** O que falta para seguir, na ordem de quem lê. */
export const primeiro = (...frases: (string | false | undefined | null)[]) => frases.find(Boolean) || undefined
export type PropsDoPainel = { aberto: boolean; aoFechar: () => void; s: Sheet }
export const nomeDaFicha = (s: Sheet) => s.name.trim() || 'Sem nome'
