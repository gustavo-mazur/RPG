'use client'
import type { Manifestation, Sheet } from '@rpg/schemas'
import { applyResources, cardUse, confirmCast, prepareCast, succeeds, usedForce, type CastForm } from '@rpg/rules'
import { AlvoDaRolagem, CaixaDeMarcar, CustoDaRolagem, GrupoDaRolagem, MaoDeCartas, PainelDeRolagem, Selo, type ResultadoDaRolagem } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { mao } from '../../traducao/cartas'
import { alternarCarta, motivoDaManifestacao } from '../../traducao/essencia'
import { faltaPe } from '../../traducao/texto'
import { andamentoAtual } from './andamento'
import { QuemVe, useMostrar } from './campanha'
import { danoDaManifestacao } from './dano'
import { conjurada, FEITA } from './feita'
import { FORCAR } from './forcar'
import { AcoesDoTeste, AtributoDoTeste, esperaDoTeste, FichasDoTeste, nomeDaFicha, OpcoesDeSobrecarga, primeiro, travaDoTeste, Tres, type PropsDoPainel } from './partes'
import { sobrecarga } from './PainelDoTeste'
import { chaveDaManifestacao, periciaEGrau, TESTE_DA_CONJURACAO } from './pedido'
import { conta, faltaEscolher, fraseDosDados } from './texto'
import { useDano } from './useDano'
import { usePagar } from './usePagar'
import { useTeste } from './useTeste'

/** Como cada manifestação se compara (pp. 51 a 53). Na trajetória é preciso superar; nas outras, alcançar basta. */
const ALVOS: Record<Manifestation['resolution'], { titulo: string; nota: string; sim: string; nao: string }> = {
  passive: { titulo: 'DT', nota: 'Alcançar ou superar', sim: 'Passou', nao: 'Não passou' },
  trajectory: { titulo: 'Defesa do alvo', nota: 'Precisa superar', sim: 'Acertou', nao: 'Errou' },
  direct: { titulo: 'Resistência do alvo', nota: 'O alvo resiste se superar', sim: 'Não resistiu', nao: 'O alvo resistiu' },
}
const INTERROMPIDA = 'Interrupção'

/** Conjurar com cartas: o teste e o custo na mesma confirmação. Se deu certo e há dano em dados, ele vem a seguir. */
export function PainelDaConjuracao({ s, tecnica, aberto, aoFechar }: PropsDoPainel & { tecnica: Manifestation }) {
  const nome = tecnica.name.trim() || 'Sem nome'
  const t = useTeste(s, {
    chave: chaveDaManifestacao(tecnica.id), teste: TESTE_DA_CONJURACAO, titulo: 'Conjurar ' + nome, pedido: { tipo: 'manifestacao', id: tecnica.id },
  }), { r } = t
  const { sessao } = useFichaAberta()
  const { pagar, recusa, ocupada } = usePagar(aoFechar)
  const { comecar, etapa } = useDano(chaveDaManifestacao(tecnica.id), aoFechar)
  const form = t.andamento.conjuracao, c = prepareCast(s, tecnica, form)
  const mudar = (mudanca: Partial<CastForm>) => t.mudar(a => ({ ...a, conjuracao: { ...a.conjuracao, ...mudanca } }))

  useMostrar(t.jogada)
  const alvo = ALVOS[tecnica.resolution], passiva = tecnica.resolution === 'passive'
  const valorDoAlvo = passiva ? c.dt : t.andamento.rolagem.target
  const passou = r.total === null || valorDoAlvo === null ? null : succeeds(tecnica.resolution, r.total, valorDoAlvo)
  // Interrompida antes do fim, não há teste: o que estava marcado para ele não é cobrado.
  const doTeste = c.interrupted ? 0 : r.overload
  const { cartas, motivo, impedimentos } = mao(s, c.cards, form.awake)
  const podeDespertar = s.abilities.some(a => a.id === 'despertar-simples' && a.target === tecnica.id)

  // Sem alvo para comparar, vale o que a pessoa marcou na ficha de conjuração.
  const falhou = !c.interrupted && (passou === null ? form.outcome === 'Falha' : !passou)
  const dano = c.interrupted || falhou ? null : danoDaManifestacao(tecnica)
  const confirmar = () => {
    const desfecho = c.interrupted ? INTERROMPIDA : falhou ? 'Falha' : 'Sucesso'
    const feito = confirmCast(s, tecnica, { ...form, outcome: desfecho })
    const resultado = c.interrupted ? ['interrompida'] : [`${r.total} (${conta(r)})`, passou === null && !falhou ? '' : falhou ? alvo.nao : alvo.sim]
    const ficha = doTeste ? applyResources(feito.sheet, { overload: doTeste }) : feito.sheet
    pagar({
      ficha,
      acao: ['Conjurar ' + nome, ...resultado, `−${c.spend} PE`].filter(Boolean).join(' · '),
      // A API confere o custo exato da manifestação. Com Sobrecarga do teste na mesma conta, ela recusaria: aí vai como ação comum.
      conjuracao: doTeste ? undefined : feito.cast,
    }, () => {
      if (!c.interrupted && usedForce(r, t.andamento.rolagem)) sessao.esperar(FORCAR, () => ({ round: s.round, overload: ficha.overload }))
      sessao.esperar(FEITA, conjurada({ id: tecnica.id, desfecho, cartas: c.cards, total: c.spend!, antes: s.pe, depois: ficha.pe }))
      t.mudar(() => ({ ...andamentoAtual(TESTE_DA_CONJURACAO, undefined), vez: t.andamento.vez }))
      if (dano) comecar(dano)
    }, !!dano)
  }
  const resultado: ResultadoDaRolagem | null = !t.rolou || c.interrupted ? null : {
    total: r.total, veredito: falhou ? alvo.nao : passou ? alvo.sim : undefined, conta: conta(r),
    nota: faltaEscolher(r) || (falhou ? 'Gasta todos os PE' : tecnica.damage.trim() ? 'Dano ' + tecnica.damage.trim() + (dano ? '. Confirme para rolar' : '. Combine com o mestre') : undefined),
    fala: `Conjurar ${nome}: total ${r.total ?? 'incompleto'}. ${falhou ? alvo.nao + '. ' : passou ? alvo.sim + '. ' : ''}${fraseDosDados(r)}.`,
  }
  const podeConfirmar = c.ready && !ocupada && (c.interrupted || r.total !== null)

  const lugar = { custo: Math.min(12, Math.max(1, c.total ?? 1)), motivo: motivoDaManifestacao(tecnica), inscricao: nome }
  return <PainelDeRolagem aberto={aberto} aoFechar={aoFechar} titulo={'Conjurar ' + nome} quem={nomeDaFicha(s)} detalhe={periciaEGrau(s, 'conjuracao')}
    icone={<span className="rolagem-magia"><Selo custo={c.total} motivo={motivoDaManifestacao(tecnica)} tamanho={54} /></span>}
    trava={travaDoTeste(t)}
    opcoes={<>
      <QuemVe chave={chaveDaManifestacao(tecnica.id)} jogada={t.jogado || !!etapa} conjunta={!!t.conjunta} />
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
      {tecnica.description.trim() && <GrupoDaRolagem titulo="Descrição" nota={tecnica.description} />}
    </>}
    mesa={{
      ...t.mesa, ...lugar,
      conjuracao: c.interrupted ? 'interrupcao' : t.rolando || passou === null ? 'pronto' : passou ? 'sucesso' : 'falha',
    }}
    espera={c.interrupted ? 'Interrompida: não há teste' : esperaDoTeste(t.conjunta, !!t.andamento.conjunta && !t.rolou)} resultado={resultado}
    dados={<FichasDoTeste t={t} semTeste={c.interrupted ? 'Nenhum dado a rolar' : undefined} />}
    lado={<>
      <AlvoDaRolagem titulo={alvo.titulo} nota={alvo.nota} valor={valorDoAlvo} aoMudar={passiva ? undefined : t.alvo} />
      <CustoDaRolagem total={c.spend} parcelas={parcelas(s, c.total, c.cardCost, c.cards, form.awake)}
        pe={{ antes: s.pe, depois: c.ready ? s.pe - c.spend! : null }} sobrecarga={sobrecarga(s, c.overload + doTeste)}
        falta={primeiro(t.conjunta?.falha, recusa, c.errors[0], !c.affordable && faltaPe(c.total! - s.pe), (t.rolou || c.interrupted) && ocupada)} />
    </>}
    acoes={c.interrupted && !t.travado
      ? <Tres principal={['Confirmar', podeConfirmar ? confirmar : undefined]} segundo={['Digitar dados']} terceiro={['Cancelar', aoFechar]} />
      : <AcoesDoTeste t={t} pode={c.ready && !(t.conjunta && c.interrupted)} confirmar="Conjurar" podeConfirmar={podeConfirmar} aoConfirmar={confirmar} aoFechar={aoFechar} />}
    {...etapa && { ...etapa, mesa: { ...etapa.mesa, ...lugar, conjuracao: 'sucesso' as const } }} />
}

const parcelas = (s: Sheet, total: number | null, dasCartas: number, ids: readonly string[], despertar: boolean) => total === null ? [] : [
  { nome: 'Técnica', valor: total - dasCartas },
  ...ids.map(id => s.cards.find(c => c.id === id)!).map(c => ({ nome: c.name.trim() || 'Sem nome', valor: cardUse(s, c, despertar).cost ?? 0 })),
]
