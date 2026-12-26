'use client'
import { abilities } from '@rpg/catalog'
import { confirmAbility, emptyAbilityForm, prepareAbility, type AbilityForm } from '@rpg/rules'
import { AlvoDaRolagem, CampoDeTexto, CustoDaRolagem, DadoDaRolagem, DadosDaRolagem, GrupoDaRolagem, OpcoesDaRolagem, PainelDeRolagem, type Faces } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { motivoDaFicha } from '../../traducao/essencia'
import { faltaPe } from '../../traducao/texto'
import { prontos } from './andamento'
import { QuemVe, useMostrar } from './campanha'
import { nomeDaFicha, primeiro, TRAVA, Tres, type PropsDoPainel } from './partes'
import { sobrecarga } from './PainelDoTeste'
import { chaveDaHabilidade, dadosDoUso, destinos, type Destino } from './pedido'
import { sortearTodos } from './sorteio'
import { useMesa } from './useMesa'
import { usePagar } from './usePagar'

type Uso = { form: AbilityForm; destino: number; valores: number[]; digitando: (number | null)[] | null; vez: number }
const INICIAL: Uso = { form: emptyAbilityForm, destino: 0, valores: [], digitando: null, vez: 0 }
const DA_MESA = 'manual'

/** Usar uma habilidade: escolher o uso, jogar os dados dela, se houver, e pagar. As pagas na rolagem levam ao teste. */
export function PainelDaHabilidade({ s, id, aberto, aoFechar, aoIr }: PropsDoPainel & { id: string; aoIr: (destino: Destino) => void }) {
  const { sessao, estado } = useFichaAberta()
  const chave = chaveDaHabilidade(id)
  const uso = estado.espera[chave] as Uso | undefined ?? INICIAL
  const mudar = (m: Partial<Uso>) => sessao.esperar(chave, a => ({ ...a as Uso | undefined ?? INICIAL, ...m }))
  const formar = (m: Partial<AbilityForm>) => mudar({ form: { ...uso.form, ...m } })
  const { pagar, recusa, ocupada } = usePagar(aoFechar)

  const { form, digitando } = uso, habilidade = abilities.find(a => a.id === id)!
  const p = prepareAbility(s, id, form), opcao = p.preset ? Number(form.pick) : -1
  const testes = destinos(s, id, opcao), destino = testes[uso.destino] ?? testes[0]
  const naRolagem = !!p.roll || id === 'forcar-limites'
  const faces = naRolagem ? [] : dadosDoUso(id, opcao)
  const naMesa = uso.valores.map((valor, i) => ({ faces: faces[i], valor, mantido: true }))
  const { mesa, rolando, correr } = useMesa({ vez: uso.vez, dados: naMesa })
  const rolou = uso.valores.length > 0, total = uso.valores.reduce((a, b) => a + b, 0)
  useMostrar({ chave, titulo: habilidade.name, dados: naMesa, total, rolando, so: null })
  const digitados = digitando && prontos(digitando, faces)

  const jogar = (valores: number[]) => { if (correr()) mudar({ valores, digitando: null, vez: uso.vez + 1 }) }
  const rolar = () => jogar(sortearTodos(faces))
  const confirmar = () => {
    const feito = confirmAbility(s, id, form)
    pagar({ ficha: feito.sheet, acao: feito.description + (rolou ? ` · ${total} (${uso.valores.join(' + ')})` : '') }, () => sessao.esperar(chave, () => ({ ...INICIAL, vez: uso.vez })))
  }
  const cobre = (p.roll ? p.preset?.pe ?? 0 : p.pe) <= s.pe, pode = p.ready && !ocupada
  // O que é pago na rolagem já mostra o preço aqui, mas quem cobra é o teste. O de Forçar Limites depende do que ela fizer.
  const custo = p.roll && p.preset ? { pe: p.preset.pe, sobrecarga: p.preset.overload } : naRolagem || destino ? { pe: 0, sobrecarga: 0 } : { pe: p.pe, sobrecarga: p.overload }

  const usos = p.options.map((o, i) => ({ id: String(i), nome: o.name }))
  return <PainelDeRolagem aberto={aberto} aoFechar={aoFechar} titulo={habilidade.name} quem={nomeDaFicha(s)} detalhe="Usar habilidade"
    trava={rolou || rolando ? TRAVA : digitando ? 'Volte para mudar as opções.' : undefined}
    opcoes={<>
      {faces.length > 0 && <QuemVe chave={chave} jogada={rolou} />}
      {id !== 'forcar-limites' && <GrupoDaRolagem titulo="Uso">
        <OpcoesDaRolagem rotulo="Uso" valor={p.preset ? form.pick : DA_MESA} aoMudar={pick => mudar({ destino: 0, form: { ...form, pick } })}
          opcoes={naRolagem ? usos : [...usos, { id: DA_MESA, nome: 'Outro, com a mesa' }]} />
      </GrupoDaRolagem>}
      {testes.length > 0 && <GrupoDaRolagem titulo="Onde rolar">
        <OpcoesDaRolagem rotulo="Onde rolar" valor={String(testes.indexOf(destino))} aoMudar={i => mudar({ destino: Number(i) })} opcoes={testes.map((d, i) => ({ id: String(i), nome: d.nome }))} />
      </GrupoDaRolagem>}
      {id === 'modulador' && <AlvoDaRolagem titulo="Complexidade" valor={form.complexity} partida={0} aoMudar={v => formar({ complexity: v ?? 0 })} />}
      {!naRolagem && !p.preset && <>
        <AlvoDaRolagem titulo="Gasto de PE" valor={form.pe} aoMudar={v => formar({ pe: v ?? 0 })} />
        <AlvoDaRolagem titulo="Sobrecarga" valor={form.strain} aoMudar={v => formar({ strain: v ?? 0 })} />
        <GrupoDaRolagem><CampoDeTexto compacto rotulo="O que a mesa decidiu" maxLength={240} value={form.note} onChange={e => formar({ note: e.target.value })} /></GrupoDaRolagem>
      </>}
      <GrupoDaRolagem titulo="No livro" nota={habilidade.description} />
    </>}
    mesa={{ ...mesa, custo: Math.max(1, custo.pe), motivo: motivoDaFicha(s), inscricao: nomeDaFicha(s) }}
    espera={destino ? 'O teste vem a seguir' : faces.length ? 'O resultado aparece aqui' : 'Este uso não rola dados'}
    resultado={rolou ? { total, conta: uso.valores.join(' + '), nota: 'PV curados', fala: `${habilidade.name}: total ${total}. ${uso.valores.join(' e ')}. PV curados.` } : null}
    dados={<DadosDaRolagem titulo="Dados" quantos={faces.length} vazio={destino ? 'Os dados são os do teste' : 'Nenhum dado a rolar'} baixas nota={digitando ? 'Escreva o que saiu nos seus dados' : undefined}>
      {faces.map((f, i) => <DadoDaRolagem key={i} faces={f as Faces} valor={rolou && !rolando ? uso.valores[i] : null}
        digitar={digitando ? { valor: digitando[i], primeiro: !i, aoMudar: v => mudar({ digitando: digitando.map((x, k) => k === i ? v : x) }) } : undefined} />)}
    </DadosDaRolagem>}
    lado={<>
      <GrupoDaRolagem titulo="Pagamento" nota={id === 'forcar-limites' ? 'Sobrecarga cobrada só na rolagem, se você rerrolar ou aumentar.' : naRolagem ? 'Cobrado só ao confirmar a rolagem.' : destino ? 'O teste não gasta PE.' : 'Cobrado ao confirmar.'} />
      <CustoDaRolagem total={custo.pe} pe={{ antes: s.pe, depois: cobre ? s.pe - custo.pe : null }} sobrecarga={sobrecarga(s, custo.sobrecarga)}
        falta={primeiro(recusa, id === 'forcar-limites' && !testes.length && 'Escolha o atributo de Sobrecarga em Personagem.', !destino && (cobre ? !naRolagem && !p.preset && !form.note.trim() && 'Escreva o que a mesa decidiu.' : faltaPe(p.pe - s.pe)), !destino && ocupada)} />
    </>}
    acoes={rolando ? <Tres principal={['Rolando…']} segundo={['Rolar de novo']} terceiro={['Descartar']} />
      : destino ? <Tres principal={['Abrir o teste', () => aoIr(destino)]} segundo={['Digitar dados']} terceiro={['Cancelar', aoFechar]} />
      : digitando ? <Tres principal={['Pôr na mesa', digitados ? () => jogar(digitados) : undefined]} segundo={['Voltar', () => mudar({ digitando: null })]} terceiro={['Cancelar', aoFechar]} />
      : rolou ? <Tres principal={['Confirmar', pode ? confirmar : undefined]} segundo={['Rolar de novo', rolar]} terceiro={['Descartar', () => mudar({ valores: [] })]} />
      : faces.length ? <Tres principal={['Rolar', cobre ? rolar : undefined]} segundo={['Digitar dados', cobre ? () => mudar({ digitando: faces.map(() => null) }) : undefined]} terceiro={['Cancelar', aoFechar]} />
      : <Tres principal={['Usar', pode ? confirmar : undefined]} segundo={['Digitar dados']} terceiro={['Cancelar', aoFechar]} />} />
}
