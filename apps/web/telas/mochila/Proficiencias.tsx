import type { Sheet } from '@rpg/schemas'
import { Botao, Painel } from '@rpg/ui/src/dossie'
import { proficienciasDaFicha } from '../../traducao/mochila'

export function Proficiencias({ ficha, aoEditar }: { ficha: Sheet; aoEditar: () => void }) {
  const lista = proficienciasDaFicha(ficha)
  return <Painel titulo="Proficiências" className="mochila-proficiencias" acoes={<Botao tipo="pequeno" aria-label="Editar proficiências" onClick={aoEditar}>Editar</Botao>}>
    {lista.length ? <ul className="dv-campos-rola">{lista.map((nome, i) => <li key={i}>{nome}</li>)}</ul> : <p>Nenhuma marcada.</p>}
  </Painel>
}
