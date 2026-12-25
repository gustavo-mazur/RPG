'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Botao, Janela, RoletaDaEssencia } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { roleta, type TipoDePeca } from '../../traducao/essencia'
import { EditarIdentidade } from './EditarIdentidade'
import type { Mudar } from './useMudar'

type Props = { ficha: Sheet; mudar: Mudar; aoAdicionar: (tipo: TipoDePeca) => void; /** Na criação, o botão é pequeno e fica no canto da roleta. */ compacta?: boolean }

/** A roleta com o conceito, a forma e o efeito primários e o sinal. Girar só aponta: nada muda na ficha. */
export function Identidade({ ficha, mudar, aoAdicionar, compacta = false }: Props) {
  const lendo = useSoLeitura()
  const [apontada, apontar] = useState<{ forma?: string; efeito?: string }>({})
  const [editando, editar] = useState(false)
  const r = roleta(ficha), descricao = ficha.essence.description.trim()
  const noPonteiro = (itens: readonly { id: string }[], id?: string) => itens.some(i => i.id === id) ? id : itens[0]?.id
  return <section className="essencia-identidade" aria-label="Identidade da Essência">
    <RoletaDaEssencia {...r} forma={noPonteiro(r.formas, apontada.forma)} efeito={noPonteiro(r.efeitos, apontada.efeito)}
      aoEscolherForma={forma => apontar(a => ({ ...a, forma }))} aoEscolherEfeito={efeito => apontar(a => ({ ...a, efeito }))}
      {...!lendo && { aoAdicionarForma: () => aoAdicionar('forma'), aoAdicionarEfeito: () => aoAdicionar('efeito') }} />
    <div className="essencia-descricao">
      <p>{descricao || 'Sem descrição.'}</p>
      {lendo ? descricao && <Botao tipo="pequeno" aria-label="Ler a descrição" onClick={() => editar(true)}>Ler</Botao>
        : <Botao tipo={compacta ? 'pequeno' : undefined} aria-label="Editar Essência" onClick={() => editar(true)}>{compacta ? 'Editar' : 'Editar Essência'}</Botao>}
    </div>
    {lendo ? <Janela aberta={editando} titulo={ficha.essence.concept.trim() || 'Essência'} aoFechar={() => editar(false)}><p>{descricao}</p></Janela>
      : <EditarIdentidade ficha={ficha} mudar={mudar} aberta={editando} aoFechar={() => editar(false)} />}
  </section>
}
