import { attributes } from '@rpg/catalog'
import { Janela } from '@rpg/ui/src/dossie'

/** O texto do livro para os seis atributos, juntos, para comparar antes de distribuir. */
export function SobreOsAtributos({ aberta, aoFechar }: { aberta: boolean; aoFechar: () => void }) {
  return <Janela aberta={aberta} titulo="O que cada atributo define" largura="grande" aoFechar={aoFechar}>
    <dl className="criacao-sobre">{attributes.map(({ id, name, description, page }) =>
      <div key={id}><dt>{name} <small>p. {page}</small></dt><dd>{description}</dd></div>)}</dl>
  </Janela>
}
