'use client'
import { ETAPAS } from '../../../../_rotas/enderecos'
import { useEtapa, useFichaAberta, useLugarDaFicha } from '../../../../_rotas/ficha'

/** Provisório: troca as etapas de verdade, sem o conteúdo delas. */
export function Criacao() {
  const { estado } = useFichaAberta()
  const certo = useLugarDaFicha('criacao')
  const [etapa, trocar] = useEtapa()
  if (estado.situacao === 'nao-abriu') return <main><p role="alert">{estado.falha?.mensagem}</p></main>
  if (!certo) return <main><p role="status">Abrindo ficha…</p></main>
  return <main>
    <h1>Criação de personagem</h1>
    <nav aria-label="Etapas da criação">
      {Array.from({ length: ETAPAS }, (_, i) => i + 1).map(n =>
        <button key={n} aria-current={n === etapa ? 'step' : undefined} onClick={() => trocar(n)}>{n}</button>)}
    </nav>
    <h2>Etapa {etapa}</h2>
  </main>
}
