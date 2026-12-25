'use client'
import type { Sheet } from '@rpg/schemas'
import { BotaoPlaca, Janela } from '@rpg/ui/src/dossie'
import { aplicar, type Edicao } from './edicao'
import { EditarAjustes } from './EditarAjustes'
import { EditarImplante } from './EditarImplante'
import { EditarItem } from './EditarItem'
import { EditarProficiencias } from './EditarProficiencias'
import { CampoNumero } from './CampoNumero'
import { Efeito } from './Efeito'
import { efeitoDaMudanca } from '../../traducao/mochila'
import type { EmEdicao } from './useEdicao'

const titulo = (e: Edicao) => e.tipo === 'item' ? e.novo ? 'Novo item' : 'Editar item'
  : e.tipo === 'implante' ? e.novo ? 'Novo implante' : 'Editar implante'
    : e.tipo === 'proficiencias' ? 'Proficiências' : e.tipo === 'ajustes' ? 'Ajustes da mesa' : e.tipo === 'dinheiro' ? 'Dinheiro inicial' : 'Capacidade da mochila'

/** O popup de edição. Um por vez, e nada muda na ficha antes de "Salvar". */
export function Edicoes({ ficha, edicao: { edicao: e, mudar, salvar, cancelar, salvando, erro } }: { ficha: Sheet; edicao: EmEdicao }) {
  return <Janela aberta={!!e} titulo={e ? titulo(e) : ''} largura={e?.tipo === 'item' ? 'grande' : e?.tipo === 'capacidade' || e?.tipo === 'dinheiro' ? 'pequena' : 'media'}
    fecharNoFundo={false} aoFechar={() => void cancelar()} acoes={<>
      <BotaoPlaca tom="escuro" disabled={salvando} onClick={() => void salvar()}>{salvando ? 'Salvando…' : 'Salvar'}</BotaoPlaca>
      <BotaoPlaca disabled={salvando} onClick={() => void cancelar()}>Cancelar</BotaoPlaca>
    </>}>
    {e && <div className="mochila-editar">
      {e.tipo === 'item' && <EditarItem ficha={ficha} item={e.agora} mudar={m => mudar('item', m)} />}
      {e.tipo === 'implante' && <EditarImplante implante={e.agora} mudar={m => mudar('implante', m)} />}
      {e.tipo === 'proficiencias' && <EditarProficiencias valores={e.agora} mudar={m => mudar('proficiencias', m)} />}
      {e.tipo === 'ajustes' && <EditarAjustes valores={e.agora} mudar={m => mudar('ajustes', m)} />}
      {e.tipo === 'capacidade' && <>
        <p>O livro não diz quantos espaços cabem (p. 35). Combine com o mestre.</p>
        <CampoNumero opcional decimal rotulo="Espaços" valor={e.agora.capacity} aoMudar={capacity => mudar('capacidade', { capacity })} />
      </>}
      {e.tipo === 'dinheiro' && <CampoNumero decimal rotulo="Dinheiro" max={999999999} valor={e.agora.money} aoMudar={money => mudar('dinheiro', { money })} />}
      <Efeito titulo="Ao salvar" mudancas={efeitoDaMudanca(ficha, aplicar(ficha, e))} />
      {erro && <p role="alert" className="mochila-alerta">{erro}</p>}
    </div>}
  </Janela>
}
