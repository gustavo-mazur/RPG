'use client'
import type { Sheet } from '@rpg/schemas'
import { Cartucho, EstojoDeCartuchos, VagaDeCartucho } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { roleta, type TipoDePeca } from '../../traducao/essencia'
import type { Peca } from './SobreAPeca'

type Props = { ficha: Sheet; aoVer: (peca: Peca) => void; aoAdicionar: (tipo: TipoDePeca) => void }

/** Formas e efeitos conhecidos. Tocar abre o que o livro diz; a vaga abre a escolha. Os efeitos têm limite e mostram todas as vagas; as formas, só uma. */
export function Conhecidos({ ficha, aoVer, aoAdicionar }: Props) {
  const { formas, efeitos, vagasDeForma = 0, vagasDeEfeito = 0 } = roleta(ficha)
  const lendo = useSoLeitura()
  const grupo = (tipo: TipoDePeca, itens: typeof formas, vagas: number) => [
    ...itens.map(i => <Cartucho key={i.id} compacta tipo={tipo} nome={i.nomeCurto ?? i.nome} rotulo={`${i.nome}, ${tipo}`} icone={i.icone} aoEscolher={() => aoVer({ tipo, id: i.id })} />),
    ...Array.from({ length: lendo ? 0 : vagas }, (_, i) => <VagaDeCartucho key={`vaga-${tipo}-${i}`} compacta tipo={tipo} aoEscolher={() => aoAdicionar(tipo)} />),
  ]
  const cartuchos = [...grupo('forma', formas, Math.min(1, vagasDeForma)), ...grupo('efeito', efeitos, vagasDeEfeito)]
  return <div className="essencia-conhecidos" data-tamanho={cartuchos.length > 12 ? 'muitos' : cartuchos.length < 7 ? 'poucos' : undefined}>
    <EstojoDeCartuchos titulo="Formas e efeitos" compacto>{cartuchos.length ? cartuchos : <p>Nada conhecido.</p>}</EstojoDeCartuchos>
  </div>
}
