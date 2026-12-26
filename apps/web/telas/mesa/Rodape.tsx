'use client'
import { useRef, useState } from 'react'
import { Botao, BotaoPlaca, CaixaDeMarcar, CampoDeEscolha, Janela, JanelaDeEscolha, Painel, ProntosDaRolagem } from '@rpg/ui/src/dossie'
import type { Basic } from '../../app/client'
import type { RolagemEmConjunto } from '../../rede/rolagens'
import { LIVRE, nomeDoTeste, PERICIAS, periciaPedida, resumo } from './conjunto'
import type { useMesaDoMestre } from './useMesaDoMestre'

export type Fichas = { lista: readonly Basic[]; atualizar: () => void; /** A última busca falhou. */ velhas: boolean }
type Props = { mesa: ReturnType<typeof useMesaDoMestre>; fichas: Fichas; aoSoltar: () => void }

const nomeDe = (nome: string) => nome.trim() || 'Sem nome'

/** Embaixo da bandeja: o suspense e a rolagem em conjunto. Quem foi chamado fica na coluna da lista, que tem espaço de sobra. A altura é a mesma com e sem chamado, porque mudar o tamanho da bandeja joga os dados de novo. */
export function Rodape({ mesa, fichas, aoSoltar }: Props) {
  const { conjunto, chamada } = mesa, lugar = useRef<HTMLDivElement>(null)
  const [aberta, abrir] = useState(false)
  // O chamado saiu, daqui ou de outra aba.
  if (aberta && conjunto) abrir(false)
  return <div className="mesa-rodape">
    <div ref={lugar} tabIndex={-1} className="mesa-lugar">
      {conjunto ? <EmAndamento conjunto={conjunto} mesa={mesa} aoSoltar={aoSoltar} /> : <div className="mesa-suspense">
        <Botao disabled={mesa.ocupada} onClick={mesa.criarSuspense}>Fazer suspense</Botao>
        <Botao aria-haspopup="dialog" onClick={() => { chamada.limpar(); fichas.atualizar(); abrir(true) }}>Rolagem em conjunto</Botao>
        <p>{!mesa.suspense && 'Os jogadores veem só “O mestre rolou em segredo...”, com ou sem rolagem.'}
          <b role="status">{mesa.suspense && SUSPENSE_FEITO}</b></p>
      </div>}
    </div>
    <Chamar aberta={aberta && !conjunto} fichas={fichas} chamada={chamada} aoChamar={mesa.chamar}
      aoFechar={() => { if (!chamada.ocupado) { chamada.limpar(); abrir(false) } }} seQuemAbriuSumiu={() => lugar.current?.focus({ preventScroll: true })} />
  </div>
}
const SUSPENSE_FEITO = 'Pronto: o aviso apareceu para quem está na aba Jogar.'

function EmAndamento({ conjunto, mesa, aoSoltar }: { conjunto: RolagemEmConjunto; mesa: Props['mesa']; aoSoltar: () => void }) {
  const { prontos, frase } = resumo(conjunto)
  return <section className="mesa-chamado" aria-label="Rolagem em conjunto">
    <div className="mesa-chamado-texto"><b>{nomeDoTeste(conjunto.skill)}</b><p role="status">{mesa.suspense ? SUSPENSE_FEITO : frase}</p></div>
    <div className="mesa-chamado-acoes">
      <Botao disabled={!prontos || mesa.encerrando} onClick={() => { aoSoltar(); mesa.soltar(conjunto.id) }}>Soltar os dados</Botao>
      <Botao tipo="pequeno" aria-label="Cancelar a rolagem em conjunto" disabled={mesa.encerrando} onClick={() => mesa.cancelar(conjunto.id)}>Cancelar</Botao>
      <Botao tipo="pequeno" disabled={mesa.ocupada} onClick={mesa.criarSuspense}>Fazer suspense</Botao>
    </div>
  </section>
}

/** Quem foi chamado e quem já está pronto. */
export function Chamados({ conjunto }: { conjunto: RolagemEmConjunto }) {
  return <Painel titulo="Quem foi chamado" className="mesa-chamados">
    <div className="mesa-chamados-lista dv-campos-rola">
      <ProntosDaRolagem pessoas={conjunto.characters.map(c => ({ id: c.characterId, nome: nomeDe(c.name), cor: c.color, pronto: c.ready }))} />
    </div>
  </Painel>
}

type PropsChamar = {
  aberta: boolean; fichas: Fichas; chamada: Props['mesa']['chamada']; aoChamar: Props['mesa']['chamar']
  aoFechar: () => void; seQuemAbriuSumiu: () => void
}
function Chamar({ aberta, fichas, chamada, aoChamar, aoFechar, seQuemAbriuSumiu }: PropsChamar) {
  const [pericia, pedir] = useState(LIVRE), [escolhendo, escolher] = useState(false)
  // Guarda quem saiu, e não quem ficou: a ficha que chega com a lista nova já vem marcada.
  const [fora, tirar] = useState<readonly string[]>([])
  const [antes, lembrar] = useState(aberta)
  if (antes !== aberta) { lembrar(aberta); escolher(false); if (aberta) { pedir(LIVRE); tirar([]) } }
  const { lista, velhas } = fichas, parada = !!chamada.ocupado, chamadas = lista.filter(f => !fora.includes(f.id)).map(f => f.id)

  return <Janela aberta={aberta} titulo="Rolagem em conjunto" fecharNoFundo={false} aoFechar={aoFechar} seQuemAbriuSumiu={seQuemAbriuSumiu}
    acoes={lista.length ? <>
      <BotaoPlaca tom="escuro" disabled={!chamadas.length || parada} onClick={() => aoChamar(periciaPedida(pericia), chamadas)}>{chamada.ocupado || 'Chamar'}</BotaoPlaca>
      <BotaoPlaca disabled={parada} onClick={aoFechar}>Cancelar</BotaoPlaca>
    </> : undefined}>
    {lista.length ? <div className="mesa-chamar">
      <p>Cada pessoa prepara o teste na própria ficha, e os dados de todas caem juntos.</p>
      <CampoDeEscolha compacto rotulo="Perícia" valor={PERICIAS.find(p => p.id === pericia)!.nome} disabled={parada} onClick={() => escolher(true)} />
      <div className="mesa-chamar-quem" role="group" aria-label="Quem rola">
        <header><b>Quem rola</b>
          <Botao tipo="pequeno" aria-label="Marcar todas" disabled={parada || !fora.length} onClick={() => tirar([])}>Todas</Botao>
          <Botao tipo="pequeno" aria-label="Marcar nenhuma" disabled={parada || !chamadas.length} onClick={() => tirar(lista.map(f => f.id))}>Nenhuma</Botao></header>
        <div>{lista.map(f => <CaixaDeMarcar key={f.id} compacto rotulo={[nomeDe(f.name), f.player.trim()].filter(Boolean).join(' · ')} disabled={parada}
          checked={!fora.includes(f.id)} onChange={e => tirar(e.target.checked ? fora.filter(id => id !== f.id) : [...fora, f.id])} />)}</div>
      </div>
      {!chamadas.length && <p>Marque pelo menos uma ficha.</p>}
      {velhas && <p>A lista de fichas pode estar desatualizada.</p>}
      {chamada.erro && <p role="alert"><b>{chamada.erro}</b></p>}
      <JanelaDeEscolha aberta={escolhendo} titulo="Qual perícia?" rotuloBusca="Buscar perícia" opcoes={PERICIAS} valor={pericia} aoEscolher={pedir} aoFechar={() => escolher(false)} />
    </div> : <p>Esta campanha ainda não tem fichas. Quando um jogador levar a dele, você poderá chamar para uma rolagem em conjunto.</p>}
  </Janela>
}
