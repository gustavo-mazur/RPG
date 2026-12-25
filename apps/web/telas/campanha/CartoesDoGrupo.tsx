'use client'
import { CartaoDoPersonagem } from '@rpg/ui/src/dossie'
import { useIr } from '../../app/_rotas/Ir'
import { cartoesDoMestre, type PainelDoMestre } from '../../traducao/campanhas'
import { Folha } from '../moldura'

/** Um cartão por ficha levada e, no fim, quem ainda não levou. O cartão abre a ficha em leitura. */
export function CartoesDoGrupo({ campanha }: { campanha: PainelDoMestre & { id: string } }) {
  const ir = useIr()
  const cartoes = cartoesDoMestre(campanha)
  if (!cartoes.length) return <div className="conta-estado"><Folha titulo="Ninguém entrou ainda">
    <p>Passe o código ou o link do convite aos jogadores. Os personagens que eles levarem aparecem aqui.</p>
  </Folha></div>
  return <ul className="campanha-cartoes" aria-label="Personagens" data-muitos={cartoes.length > 6 || undefined}>
    {cartoes.map(({ id, props }) => {
      const aoAbrir = () => ir({ tela: 'mestre', campanha: campanha.id, ficha: id })
      return <li key={id}>{props.situacao === 'sem-ficha' ? <CartaoDoPersonagem {...props} />
        : props.situacao === 'em-criacao' ? <CartaoDoPersonagem {...props} aoAbrir={aoAbrir} />
        : <CartaoDoPersonagem {...props} aoAbrir={aoAbrir} />}</li>
    })}
  </ul>
}
