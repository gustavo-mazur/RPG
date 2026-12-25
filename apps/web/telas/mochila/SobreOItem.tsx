'use client'
import type { Sheet } from '@rpg/schemas'
import { Botao, BotaoExcluir, BotaoMetal, BotaoPlaca, Campo, Janela } from '@rpg/ui/src/dossie'
import { dadosDoItem, efeitoDaMudanca, excluirItem, faltaProficiencia, mudarItem, usarItem } from '../../traducao/mochila'
import { useAbrirRolagem } from '../rolagem'
import { Efeito } from './Efeito'
import { useAgir } from './useAgir'

type Props = { ficha: Sheet; id: string | null; aoFechar: () => void; aoEditar: (id: string) => void }

/** O item tocado: o que ele tem, quantos são, onde está e o uso dele. */
export function SobreOItem({ ficha, id, aoFechar, aoEditar }: Props) {
  const agir = useAgir()
  const rolar = useAbrirRolagem()
  const item = ficha.items.find(x => x.id === id)
  const nome = item?.name.trim() || 'Sem nome'
  if (!item) return <Janela aberta={false} titulo="" aoFechar={aoFechar}>{null}</Janela>

  const { equipped, prepared, quantity } = item
  const trocarUso = usarItem(ficha, item.id, !equipped), semProficiencia = faltaProficiencia(ficha, item)
  const contar = (passo: 1 | -1) => void agir(`${nome}: quantidade ${quantity + passo}`, s => {
    const atual = s.items.find(x => x.id === item.id)
    return atual ? mudarItem(s, item.id, { quantity: Math.max(1, atual.quantity + passo) }) : {}
  })
  const usar = (pedido: Parameters<typeof rolar>[0]) => { aoFechar(); rolar(pedido) }
  // O livro só dá rolagem à arma em uso e ao kit de quem tem Primeiros Socorros (p. 29).
  const socorre = item.kind === 'kit' && ficha.abilities.some(a => a.id === 'primeiro-socorros')
  return <Janela aberta titulo={nome} largura="media" aoFechar={aoFechar} acoes={<>
    {item.kind === 'weapon' && equipped && <BotaoPlaca tom="escuro" onClick={() => usar({ tipo: 'ataque', id: item.id })}>Atacar</BotaoPlaca>}
    {socorre && <BotaoPlaca tom="escuro" onClick={() => usar({ tipo: 'habilidade', id: 'primeiro-socorros' })}>Primeiro Socorros</BotaoPlaca>}
    <BotaoPlaca onClick={() => aoEditar(item.id)}>Editar</BotaoPlaca>
    <BotaoPlaca onClick={aoFechar}>Fechar</BotaoPlaca>
  </>}>
    <div className="mochila-sobre">
      <dl className="dv-campos">{dadosDoItem(ficha, item).map(({ rotulo, valor }) => <Campo key={rotulo} rotulo={rotulo}>{valor}</Campo>)}</dl>
      {semProficiencia && <p className="mochila-alerta">{semProficiencia}</p>}
      <p className="mochila-texto">{item.description.trim() || 'Sem descrição.'}</p>
      <div className="mochila-acoes">
        <Botao aria-pressed={equipped} onClick={() => void agir((equipped ? 'Guardar ' : 'Equipar ') + nome, s => usarItem(s, item.id, !equipped))}>{equipped ? 'Guardar' : 'Pôr em uso'}</Botao>
        <Botao onClick={() => void agir((prepared ? 'Levar na mochila: ' : 'Preparar ') + nome, s => mudarItem(s, item.id, { prepared: !prepared }))}>{prepared ? 'Levar na mochila' : 'Preparar'}</Botao>
        <div className="mochila-quantidade" role="group" aria-label="Quantidade">
          <BotaoMetal sinal="menos" rotulo="Diminuir quantidade" disabled={quantity <= 1} onClick={() => contar(-1)} />
          <output>{quantity}</output>
          <BotaoMetal sinal="mais" rotulo="Aumentar quantidade" disabled={quantity >= 9999} onClick={() => contar(1)} />
        </div>
      </div>
      <Efeito titulo={equipped ? 'Ao guardar' : 'Em uso'} mudancas={efeitoDaMudanca(ficha, trocarUso)} />
      <BotaoExcluir nome="item" aoExcluir={() => { aoFechar(); void agir('Excluir item: ' + nome, s => excluirItem(s, item.id)) }} />
    </div>
  </Janela>
}
