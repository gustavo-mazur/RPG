'use client'
import { ABAS } from '../../../_rotas/enderecos'
import { useAba, useFichaAberta, useLugarDaFicha } from '../../../_rotas/ficha'

const NOMES = { jogar: 'Jogar', personagem: 'Personagem', essencia: 'Essência', mochila: 'Mochila', perfil: 'Perfil', anotacoes: 'Anotações' }

/** Provisório: troca as abas de verdade, sem o conteúdo delas. */
export function Abas() {
  const { estado } = useFichaAberta()
  const certo = useLugarDaFicha('abas')
  const [aba, trocar] = useAba()
  if (estado.situacao === 'nao-abriu') return <main><p role="alert">{estado.falha?.mensagem}</p></main>
  if (!certo) return <main><p role="status">Abrindo ficha…</p></main>
  return <main>
    <h1>{estado.ficha?.name}</h1>
    <nav aria-label="Abas da ficha">
      {ABAS.map(nome => <button key={nome} aria-current={nome === aba ? 'page' : undefined} onClick={() => trocar(nome)}>{NOMES[nome]}</button>)}
    </nav>
    <h2>{NOMES[aba]}</h2>
  </main>
}
