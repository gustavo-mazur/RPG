'use client'
import { useEffect } from 'react'
import { Botao, BotaoPlaca, Janela } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'

const QUANDO = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const quando = (iso: string) => { const data = new Date(iso); return Number.isNaN(data.getTime()) ? '' : QUANDO.format(data) }

/** As ações da ficha, da mais nova para a mais antiga. A que pode ser desfeita leva o botão. */
export function Historico({ aberto, aoFechar, aoDesfazer }: { aberto: boolean; aoFechar: () => void; aoDesfazer: () => void }) {
  const { sessao, estado: { historico, ocupada } } = useFichaAberta()
  useEffect(() => aberto ? sessao.verHistorico() : undefined, [aberto, sessao])
  const { registros, situacao, desfazivel } = historico
  return <Janela aberta={aberto} titulo="Histórico" aoFechar={aoFechar} acoes={<BotaoPlaca onClick={aoFechar}>Fechar</BotaoPlaca>}>
    {situacao === 'falhou' && <div className="ficha-historico-falha">
      <p role="alert">{registros.length ? 'Esta lista pode estar desatualizada.' : 'Não foi possível abrir o histórico.'}</p>
      <Botao tipo="pequeno" onClick={() => { sessao.verHistorico()() }}>Tentar novamente</Botao>
    </div>}
    {registros.length > 0 && <ol className="ficha-historico">{registros.map(r => <li key={r.id}>
      <div><b>{r.action}</b><time dateTime={r.createdAt}>{quando(r.createdAt)}</time></div>
      {r.id === desfazivel?.id && <Botao tipo="pequeno" disabled={ocupada} onClick={aoDesfazer}>Desfazer</Botao>}
    </li>)}</ol>}
    {!registros.length && situacao !== 'falhou' && <p role="status">{situacao === 'atual' ? 'Nenhuma ação registrada.' : 'Abrindo o histórico…'}</p>}
  </Janela>
}
