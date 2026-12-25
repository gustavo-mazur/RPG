'use client'
import type { Manifestation, Sheet } from '@rpg/schemas'
import { applyResources, cardUse, confirmCast, prepareCast, succeeds, type CastForm, type RollTest } from '@rpg/rules'
import { AlvoDaRolagem, CaixaDeMarcar, CustoDaRolagem, GrupoDaRolagem, MaoDeCartas, PainelDeRolagem, Selo, type ResultadoDaRolagem } from '@rpg/ui/src/dossie'
import { mao } from '../../traducao/cartas'
import { alternarCarta, motivoDaManifestacao } from '../../traducao/essencia'
import { faltaPe } from '../../traducao/texto'
import { andamentoAtual } from './andamento'
import { AcoesDoTeste, AtributoDoTeste, FichasDoTeste, nomeDaFicha, OpcoesDeSobrecarga, primeiro, TRAVA, Tres, type PropsDoPainel } from './partes'
import { sobrecarga } from './PainelDoTeste'
import { chaveDaManifestacao, periciaEGrau } from './pedido'
import { conta, faltaEscolher, fraseDosDados } from './texto'
import { usePagar } from './usePagar'
import { useTeste } from './useTeste'

const TESTE: RollTest = { id: 'conjuracao', initial: 'ser' }
/** Como cada manifestação se compara (pp. 51 a 53). Na trajetória é preciso superar; nas outras, alcançar basta. */
const ALVOS: Record<Manifestation['resolution'], { titulo: string; nota: string; sim: string; nao: string }> = {
  passive: { titulo: 'DT', nota: 'Alcançar ou superar', sim: 'Passou', nao: 'Não passou' },
  trajectory: { titulo: 'Defesa do alvo', nota: 'Precisa superar', sim: 'Acertou', nao: 'Errou' },
  direct: { titulo: 'Resistência do alvo', nota: 'O alvo resiste se superar', sim: 'Não resistiu', nao: 'O alvo resistiu' },
}
const INTERROMPIDA = 'Interrupção'

/** Conjurar com cartas: o teste e o custo na mesma confirmação. */
export function PainelDaConjuracao({ s, tecnica, aberto, aoFechar }: PropsDoPainel & { tecnica: Manifestation }) {
  const t = useTeste(s, chaveDaManifestacao(tecnica.id), TESTE), { r } = t
  const { pagar, recusa, ocupada } = usePagar(aoFechar)
  const form = t.andamento.conjuracao, c = prepareCast(s, tecnica, form)
  const mudar = (mudanca: Partial<CastForm>) => t.mudar(a => ({ ...a, conjuracao: { ...a.conjuracao, ...mudanca } }))

  const nome = tecnica.name.trim() || 'Sem nome', alvo = ALVOS[tecnica.resolution], passiva = tecnica.resolution === 'passive'
  const valorDoAlvo = passiva ? c.dt : t.andamento.rolagem.target
  const passou = r.total === null || valorDoAlvo === null ? null : succeeds(tecnica.resolution, r.total, valorDoAlvo)
  // Interrompida antes do fim, não há teste: o que estava marcado para ele não é cobrado.
  const doTeste = c.interrupted ? 0 : r.overload
  const { cartas, motivo, impedimentos } = mao(s, c.cards, form.awake)
  const podeDespertar = s.abilities.some(a => a.id === 'despertar-simples' && a.target === tecnica.id)

  const confirmar = () => {
    const feito = confirmCast(s, tecnica, { ...form, outcome: c.interrupted ? INTERROMPIDA : passou === false ? 'Falha' : 'Sucesso' })
    const resultado = c.interrupted ? ['interrompida'] : [`${r.total} (${conta(r)})`, passou === null ? '' : passou ? alvo.sim : alvo.nao]
    pagar({
      ficha: doTeste ? applyResources(feito.sheet, { overload: doTeste }) : feito.sheet,
      acao: ['Conjurar ' + nome, ...resultado, `−${c.spend} PE`].filter(Boolean).join(' · '),
      // A API confere o custo exato da manifestação. Com Sobrecarga do teste na mesma conta, ela recusaria: aí vai como ação comum.
      conjuracao: doTeste ? undefined : feito.cast,
    }, () => t.mudar(() => ({ ...andamentoAtual(TESTE, undefined), vez: t.andamento.vez })))
  }
  const resultado: ResultadoDaRolagem | null = !t.rolou || c.interrupted ? null : {
    total: r.total, veredito: passou === null ? undefined : passou ? alvo.sim : alvo.nao, conta: conta(r),
    nota: faltaEscolher(r) || (passou === false ? 'Gasta todos os PE' : tecnica.damage.trim() ? 'Dano ' + tecnica.damage.trim() : undefined),
    fala: `Conjurar ${nome}: total ${r.total ?? 'incompleto'}. ${passou === null ? '' : (passou ? alvo.sim : alvo.nao) + '. '}${fraseDosDados(r)}.`,
  }
  const podeConfirmar = c.ready && !ocupada && (c.interrupted || r.total !== null)

  return <PainelDeRolagem aberto={aberto} aoFechar={aoFechar} titulo={'Conjurar ' + nome} quem={nomeDaFicha(s)} detalhe={periciaEGrau(s, 'conjuracao')}
    icone={<span className="rolagem-magia"><Selo custo={c.total} motivo={motivoDaManifestacao(tecnica)} tamanho={54} /></span>}
    trava={t.travado ? t.digitando ? 'Volte para mudar as opções.' : TRAVA : undefined}
    opcoes={<>
      <AtributoDoTeste t={t} />
      <GrupoDaRolagem titulo="Cartas" nota={cartas.length ? Object.values(impedimentos)[0] : 'Nenhuma carta transportada.'}>
        {cartas.length > 0 && <div className="dv-rolagem-cartas"><MaoDeCartas cartas={cartas} motivo={motivo} aoEscolher={id => mudar(alternarCarta({ ...form, cards: c.cards }, id))} /></div>}
      </GrupoDaRolagem>
      {podeDespertar && <GrupoDaRolagem titulo="Despertar Simples" custo="+3 Sobrecarga">
        <CaixaDeMarcar compacto rotulo="−2 PE em cada parte" checked={form.awake} onChange={e => mudar({ awake: e.target.checked })} />
      </GrupoDaRolagem>}
      <GrupoDaRolagem titulo="Interrompida" nota="Sem teste. Gasta metade dos PE, para cima.">
        <CaixaDeMarcar compacto rotulo="Foi interrompida" checked={c.interrupted} onChange={e => mudar({ outcome: e.target.checked ? INTERROMPIDA : 'Sucesso' })} />
      </GrupoDaRolagem>
      <OpcoesDeSobrecarga t={t} />
    </>}
    mesa={{
      ...t.mesa, custo: Math.min(12, Math.max(1, c.total ?? 1)), motivo: motivoDaManifestacao(tecnica), inscricao: nome,
      conjuracao: c.interrupted ? 'interrupcao' : t.rolando || passou === null ? 'pronto' : passou ? 'sucesso' : 'falha',
    }}
    espera={c.interrupted ? 'Interrompida: não há teste' : 'O resultado aparece aqui'} resultado={resultado}
    dados={<FichasDoTeste t={t} semTeste={c.interrupted ? 'Nenhum dado a rolar' : undefined} />}
    lado={<>
      <AlvoDaRolagem titulo={alvo.titulo} nota={alvo.nota} valor={valorDoAlvo} aoMudar={passiva ? undefined : t.alvo} />
      <CustoDaRolagem total={c.spend} parcelas={parcelas(s, c.total, c.cardCost, c.cards, form.awake)}
        pe={{ antes: s.pe, depois: c.ready ? s.pe - c.spend! : null }} sobrecarga={sobrecarga(s, c.overload + doTeste)}
        falta={primeiro(recusa, c.errors[0], !c.affordable && faltaPe(c.total! - s.pe), (t.rolou || c.interrupted) && ocupada)} />
    </>}
    acoes={c.interrupted && !t.travado
      ? <Tres principal={['Confirmar', podeConfirmar ? confirmar : undefined]} segundo={['Digitar dados']} terceiro={['Cancelar', aoFechar]} />
      : <AcoesDoTeste t={t} pode={c.ready} confirmar="Conjurar" podeConfirmar={podeConfirmar} aoConfirmar={confirmar} aoFechar={aoFechar} />} />
}

const parcelas = (s: Sheet, total: number | null, dasCartas: number, ids: readonly string[], despertar: boolean) => total === null ? [] : [
  { nome: 'Técnica', valor: total - dasCartas },
  ...ids.map(id => s.cards.find(c => c.id === id)!).map(c => ({ nome: c.name.trim() || 'Sem nome', valor: cardUse(s, c, despertar).cost ?? 0 })),
]
