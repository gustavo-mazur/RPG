'use client'
import type { Manifestation, Sheet } from '@rpg/schemas'
import { Painel } from '@rpg/ui/src/dossie'
import { textoDaPeca, type TipoDePeca } from '../../traducao/essencia'

/** O que o livro diz da forma e dos efeitos encaixados. O custo dos efeitos é informado à mão: o texto fica à vista. */
export function DoLivro({ ficha, tecnica }: { ficha: Sheet; tecnica: Manifestation }) {
  const pecas: [TipoDePeca, string][] = [...tecnica.form ? [['forma', tecnica.form] as [TipoDePeca, string]] : [],
    ...[...new Set(tecnica.effects)].map((id): [TipoDePeca, string] => ['efeito', id])]
  return <Painel titulo="No livro" className="essencia-livro">
    {pecas.length ? <ul>{pecas.map(([tipo, id]) => {
      const { nome, texto, replicacao, pagina } = textoDaPeca(ficha, tipo, id)
      return <li key={tipo + id}>
        <h3>{nome}</h3>
        <p>{texto}</p>
        {replicacao && <p><b>Replicação:</b> {replicacao}</p>}
        <p className="essencia-pagina">{tipo === 'forma' ? 'Forma' : 'Efeito'}, p. {pagina}</p>
      </li>
    })}</ul> : <p>Escolha a forma e os efeitos.</p>}
  </Painel>
}
