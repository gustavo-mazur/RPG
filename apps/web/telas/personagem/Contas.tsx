import { Janela } from '@rpg/ui/src/dossie'
import type { Sheet } from '@rpg/schemas'
import { contas } from '../../traducao/personagem'

/** De onde vem cada número da ficha, parcela por parcela. */
export function Contas({ ficha, aberta, aoFechar }: { ficha: Sheet; aberta: boolean; aoFechar: () => void }) {
  return <Janela aberta={aberta} titulo="De onde vêm os números" largura="grande" aoFechar={aoFechar}>
    {aberta && <ul className="personagem-contas">{contas(ficha).map(({ id, nome, total, parcelas, nota }) => <li key={id}>
      <h3><span>{nome}</span> <b>{total}</b></h3>
      {parcelas.length > 0 && <ul>{parcelas.map((p, i) => <li key={i}>
        <span>{p.nome}{p.pagina && <small> p. {p.pagina}</small>}</span> <b>{p.valor}</b>
      </li>)}</ul>}
      {nota && <p>{nota}</p>}
    </li>)}</ul>}
  </Janela>
}
