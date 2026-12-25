'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { BaiaDeImplantes, Janela } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { implantes, removerImplante } from '../../traducao/mochila'
import { contas } from '../../traducao/personagem'
import { useAgir } from './useAgir'
import type { EmEdicao } from './useEdicao'

/** Os implantes sobre a fita de Sobrecarga. Cada instalado cobre a parte do limite que toma (p. 23). */
export function Implantes({ ficha, edicao }: { ficha: Sheet; edicao: EmEdicao }) {
  const agir = useAgir(), lendo = useSoLeitura()
  const [vendo, ver] = useState<string>()
  const [removendo, pedir] = useState<string>()
  const [explicando, explicar] = useState(false)
  const conta = contas(ficha).find(c => c.id === 'overload')
  const baia = implantes(ficha), visto = ficha.implants.find(x => x.id === vendo)
  return <div className="mochila-implantes">
    {lendo ? <BaiaDeImplantes {...baia} semVaga aoAbrir={ver} aoExplicarLimite={() => explicar(true)} /> : <BaiaDeImplantes {...baia} removendo={removendo} aoAdicionar={edicao.novoImplante} aoAbrir={edicao.editarImplante}
      aoPedirRemocao={pedir} aoCancelar={() => pedir(undefined)} aoExplicarLimite={() => explicar(true)}
      aoRemover={id => { pedir(undefined); void agir('Remover implante: ' + (ficha.implants.find(x => x.id === id)?.name.trim() || 'Sem nome'), s => removerImplante(s, id)) }} />}
    <Janela aberta={!!visto} titulo={visto?.name.trim() || 'Sem nome'} aoFechar={() => ver(undefined)}>
      {visto && <div className="mochila-sobre"><p><b>{baia.implantes.find(x => x.id === visto.id)?.detalhe}</b></p><p className="mochila-texto">{visto.description.trim() || 'Sem descrição.'}</p></div>}
    </Janela>
    <Janela aberta={explicando} titulo="Limite de Sobrecarga" largura="pequena" aoFechar={() => explicar(false)}>
      <div className="mochila-conta">
        {conta && <ul>{conta.parcelas.map((p, i) => <li key={i}><span>{p.nome}{p.pagina && <small> p. {p.pagina}</small>}</span><b>{p.valor}</b></li>)}
          <li><span>Total</span><b>{conta.total}</b></li></ul>}
        <p>Cada implante instalado tira 2 do limite (p. 23). Com Implantes Adaptados, o cibernético com mais de sete dias tira 1 (p. 33).</p>
      </div>
    </Janela>
  </div>
}
