import type { Sheet } from '@rpg/schemas'
import { Botao, Painel } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { proficienciasDaFicha } from '../../traducao/mochila'

export function Proficiencias({ ficha, aoEditar }: { ficha: Sheet; aoEditar: () => void }) {
  const lista = proficienciasDaFicha(ficha), lendo = useSoLeitura()
  return <Painel titulo="Proficiências" className="mochila-proficiencias" acoes={!lendo && <Botao tipo="pequeno" aria-label="Editar proficiências" onClick={aoEditar}>Editar</Botao>}>
    {lista.length ? <ul className="dv-campos-rola">{lista.map((nome, i) => <li key={i}>{nome}</li>)}</ul> : <p>Nenhuma marcada.</p>}
  </Painel>
}
