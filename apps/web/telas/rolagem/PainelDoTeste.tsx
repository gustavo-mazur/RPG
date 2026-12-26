'use client'
import { skills } from '@rpg/catalog'
import { applyResources, calculate, confirmRoll, type RollOptions } from '@rpg/rules'
import { AlvoDaRolagem, Botao, CaixaDeMarcar, CustoDaRolagem, GrupoDaRolagem, Icone, IconeCombate, PainelDeRolagem, Seletor, type ResultadoDaRolagem } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { motivoDaFicha } from '../../traducao/essencia'
import { faltaPe } from '../../traducao/texto'
import { QuemVe, useMostrar } from './campanha'
import { danoDoAtaque } from './dano'
import { FORCAR } from './forcar'
import { AcoesDoTeste, AtributoDoTeste, esperaDoTeste, FichasDoTeste, nomeDaFicha, OpcoesDeSobrecarga, primeiro, travaDoTeste, type PropsDoPainel } from './partes'
import { defesaSemRolar, nomeDaHabilidade, periciaEGrau, type PedidoDeRolagem, type TesteDaMesa } from './pedido'
import { conta, faltaEscolher, fraseDosDados } from './texto'
import { useDano } from './useDano'
import { usePagar } from './usePagar'
import { useTeste, type Teste } from './useTeste'

const REACOES = { reflexos: 'esquivar', resistencia: 'bloquear' } as const
const pedidoDo = ({ tipo, teste, arma, reacao }: TesteDaMesa): PedidoDeRolagem =>
  reacao ? { tipo: 'reacao', id: reacao } : { tipo, id: tipo === 'ataque' ? arma?.id ?? 'desarmado' : teste.id }

/** Teste de perícia, ataque ou defesa ativa. Um acerto confirmado leva ao dano, no mesmo painel. */
export function PainelDoTeste({ s, alvo, aberto, aoFechar }: PropsDoPainel & { alvo: TesteDaMesa }) {
  const { teste, chave } = alvo
  const t = useTeste(s, { chave, teste, titulo: alvo.titulo, pedido: pedidoDo(alvo) }), { r } = t
  const { sessao } = useFichaAberta()
  const { pagar, recusa, ocupada } = usePagar(aoFechar)
  const { comecar, etapa } = useDano(chave, aoFechar)
  useMostrar(t.jogada)
  const ataque = alvo.tipo === 'ataque', defende = r.can.activeDefense && !!t.andamento.rolagem.opts.activeDefense
  const semRolar = defesaSemRolar(s, teste.id)

  const confirmar = () => {
    const feito = confirmRoll(s, teste, t.andamento.rolagem)
    const dano = r.hit !== false && alvo.arma ? danoDoAtaque(alvo.arma, r.power) : null
    pagar({ ficha: feito.sheet, acao: feito.description }, () => {
      t.mudar(a => ({ ...a, digitando: null, rolagem: feito.state }))
      if (feito.forced) sessao.esperar(FORCAR, () => feito.forced)
      if (dano) comecar(dano)
    }, !!dano)
  }
  const defender = () => pagar({ ficha: applyResources(s, { pe: -1 }), acao: `${semRolar!.nome} · defesa sem rolar · −1 PE` })

  const lugar = { custo: Math.max(1, r.pe), motivo: motivoDaFicha(s), inscricao: nomeDaFicha(s) }
  return <PainelDeRolagem aberto={aberto} aoFechar={aoFechar} titulo={alvo.titulo} quem={nomeDaFicha(s)} detalhe={periciaEGrau(s, teste.id)}
    icone={ataque ? <Icone nome={teste.weapon ? 'combate' : 'desarmado'} tamanho={44} /> : alvo.reacao && <span className="rolagem-pe"><IconeCombate nome={REACOES[alvo.reacao]} tamanho={42} /></span>}
    trava={travaDoTeste(t)}
    opcoes={<>
      <QuemVe chave={chave} jogada={t.jogado || !!etapa} conjunta={!!t.conjunta} />
      <AtributoDoTeste t={t} />
      <OpcoesDaPericia t={t} />
      {ataque && <OpcoesDoAtaque t={t} />}
      <OpcoesDeSobrecarga t={t} />
      {semRolar && <GrupoDaRolagem titulo={semRolar.nome} nota={semRolar.efeito + '. Gasta a reação.'}>
        <Botao tipo="pequeno" disabled={s.pe < 1 || !!ocupada} onClick={defender}>Defender sem rolar · 1 PE</Botao>
      </GrupoDaRolagem>}
      {!ataque && <GrupoDaRolagem titulo="No livro" nota={skills.find(x => x.id === teste.id)!.description} />}
    </>}
    mesa={{ ...t.mesa, ...lugar }}
    espera={esperaDoTeste(t.conjunta, !!t.andamento.conjunta && !t.rolou)} resultado={resultadoDoTeste(t, alvo, defende)}
    dados={<FichasDoTeste t={t} />}
    lado={<>
      {ataque ? <AlvoDaRolagem titulo="Defesa do alvo" valor={t.andamento.rolagem.target} aoMudar={t.alvo} nota="Alcançar já acerta" />
        : <GrupoDaRolagem titulo="Alvo" nota={defende ? 'O mestre compara o total com o ataque.' : 'O mestre diz se o total basta.'} />}
      <CustoDaRolagem total={r.pe} pe={{ antes: s.pe, depois: r.affordable ? s.pe - r.pe : null }} sobrecarga={sobrecarga(s, r.overload)}
        falta={primeiro(t.conjunta?.falha, recusa, !r.affordable && faltaPe(r.pe - s.pe), t.rolou && ocupada)} />
    </>}
    acoes={<AcoesDoTeste t={t} pode={r.affordable} confirmar={ataque ? 'Confirmar ataque' : 'Confirmar'} podeConfirmar={r.ready && !ocupada} aoConfirmar={confirmar} aoFechar={aoFechar} />}
    {...etapa && { ...etapa, mesa: { ...etapa.mesa, ...lugar } }} />
}

export const sobrecarga = (s: PropsDoPainel['s'], mais: number) => {
  const depois = s.overload + mais
  return { antes: s.overload, depois, excesso: Math.max(0, depois - calculate(s).maxOverload) }
}

/** Defesa ativa e as situações em que uma habilidade mantém um dado a mais. */
function OpcoesDaPericia({ t }: { t: Teste }) {
  const { can, defense } = t.r, { opts } = t.andamento.rolagem
  if (!can.activeDefense && !can.triggers.length) return null
  return <GrupoDaRolagem titulo={can.activeDefense ? 'Defesa' : 'Situação'}>
    {can.activeDefense && <CaixaDeMarcar compacto rotulo="Defesa ativa" checked={!!opts.activeDefense} onChange={e => t.regras({ activeDefense: e.target.checked })} />}
    {can.guard && <CaixaDeMarcar compacto rotulo={`${nomeDaHabilidade(can.guard)} · 1 PE`} checked={defense} onChange={e => t.opcoes({ defense: e.target.checked })} />}
    {can.triggers.map(g => <CaixaDeMarcar key={g.key} compacto rotulo={g.label} checked={!!opts[g.key as keyof RollOptions]} onChange={e => t.regras({ [g.key]: e.target.checked })} />)}
  </GrupoDaRolagem>
}

function OpcoesDoAtaque({ t }: { t: Teste }) {
  const { can, power, removeSmallest, raiseSmallest, unproficient, needsCategory } = t.r
  return <>
    {unproficient && <GrupoDaRolagem titulo="Sem proficiência" nota="Usar esta arma é mais difícil. O mestre define quanto." />}
    {can.power && <GrupoDaRolagem titulo={nomeDaHabilidade('golpe-poderoso')} nota="+1 dado de dano">
      <Seletor compacto rotulo={nomeDaHabilidade('golpe-poderoso')} valor={power} aoMudar={novo => t.opcoes({ power: novo })}
        opcoes={[{ id: 'none', nome: 'Não' }, { id: 'pe', nome: '2 PE' }, { id: 'die', nome: 'Sem o maior dado' }]} />
    </GrupoDaRolagem>}
    {can.twoBlows && <GrupoDaRolagem titulo={nomeDaHabilidade('atualidade-marcial')} nota="Tira o menor dado de perícia">
      <CaixaDeMarcar compacto rotulo="Dois golpes" checked={removeSmallest} onChange={e => t.regras({ removeSmallest: e.target.checked })} />
    </GrupoDaRolagem>}
    {can.aim && <GrupoDaRolagem titulo={nomeDaHabilidade('atualidade-com-armas-de-fogo')} nota="Gasta a ação de movimento">
      <CaixaDeMarcar compacto rotulo="Aumentar o menor dado" checked={raiseSmallest} onChange={e => t.regras({ raiseSmallest: e.target.checked })} />
    </GrupoDaRolagem>}
    {needsCategory && <GrupoDaRolagem titulo={nomeDaHabilidade('atualidade-com-armas-de-fogo')} nota="Defina a categoria da arma na Mochila para usar." />}
  </>
}

export function resultadoDoTeste(t: Pick<Teste, 'r' | 'rolou'>, alvo: Pick<TesteDaMesa, 'tipo' | 'titulo' | 'dano' | 'arma'>, defende: boolean): ResultadoDaRolagem | null {
  const { r, rolou } = t
  if (!rolou) return null
  const veredito = r.hit === null ? undefined : r.hit ? 'Acertou' : 'Errou'
  const rola = alvo.arma && danoDoAtaque(alvo.arma, r.power)
  const dano = 'Dano ' + alvo.dano + (r.power !== 'none' ? ', mais 1 dado' : '') + (r.removeSmallest ? '. Role o dano duas vezes' : '')
    + (rola ? '. Confirme para rolar' : alvo.arma ? '. Combine com o mestre' : '')
  const nota = faltaEscolher(r) || (alvo.tipo === 'ataque' ? r.hit === false ? undefined : dano : defende ? 'Compare com o ataque' : undefined)
  return {
    total: r.total, veredito, conta: conta(r), nota,
    fala: [`${alvo.titulo}: total ${r.total ?? 'incompleto'}`, veredito, fraseDosDados(r), nota].filter(Boolean).join('. ') + '.',
  }
}
