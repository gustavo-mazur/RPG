'use client'
import type { Sheet } from '@rpg/schemas'
import { BotaoPlaca, Janela } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { alternarEfeito, alternarForma, textoDaPeca, type TipoDePeca } from '../../traducao/essencia'
import type { Mudar } from './useMudar'

export type Peca = { tipo: TipoDePeca; id: string }
type Props = { ficha: Sheet; mudar: Mudar; peca: Peca | null; aoFechar: () => void }

/** O que o livro diz da forma ou do efeito, e a saída para tirar dos conhecidos. */
export function SobreAPeca({ ficha, mudar, peca, aoFechar }: Props) {
  const lendo = useSoLeitura()
  const sobre = peca && textoDaPeca(ficha, peca.tipo, peca.id)
  const tirar = () => { if (peca && mudar(s => (peca.tipo === 'forma' ? alternarForma : alternarEfeito)(s, peca.id))) aoFechar() }
  return <Janela aberta={!!peca} titulo={sobre?.nome ?? ''} aoFechar={aoFechar} acoes={<>
    {!lendo && <BotaoPlaca tom="vermelho" onClick={tirar}>{peca?.tipo === 'forma' ? 'Tirar forma' : 'Tirar efeito'}</BotaoPlaca>}
    <BotaoPlaca data-foco-inicial onClick={aoFechar}>Fechar</BotaoPlaca>
  </>}>{sobre && <div className="essencia-sobre">
    <p>{sobre.texto}</p>
    <p><b>Exemplos:</b> {sobre.exemplos}</p>
    {sobre.replicacao && <p><b>Replicação:</b> {sobre.replicacao}</p>}
    {sobre.emUso.length > 0 && <p><b>Em uso:</b> {sobre.emUso.join(', ')}.{!lendo && ' Ao tirar, confira a técnica.'}</p>}
    <p className="essencia-pagina">Livro, p. {sobre.pagina}</p>
  </div>}</Janela>
}
