'use client'
import { useState } from 'react'
import { Botao, Janela, Painel } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { totais } from '../../traducao/personagem'
import { avisosDaFicha, comoComeca, revisao } from '../../traducao/revisao'
import { Contas } from '../personagem/Contas'
import { AvisoDaEtapa } from './AvisoDaEtapa'
import { BlocoDaRevisao } from './BlocoDaRevisao'
import { useCriacao } from './contexto'
import { edicaoPorSalvar } from './useConclusao'

/** Etapa 7: o resumo das outras seis, com o que falta em cada uma, e os números com que a ficha começa. A prensa fica no trilho. */
export function EtapaRevisao() {
  const { estado } = useFichaAberta()
  const { irPara, verPendencias, cancelarReabertura } = useCriacao()
  const [popup, abrir] = useState<'contas' | 'avisos' | null>(null)
  const ficha = estado.ficha!, blocos = revisao(ficha), avisos = avisosDaFicha(ficha), aberta = edicaoPorSalvar(estado)
  const pronta = blocos.every(b => !b.faltas.length)
  return <div className="criacao-revisao">
    <AvisoDaEtapa aviso={aberta ? { texto: `Há uma edição sem salvar em ${aberta.nome}.`, acoes: <Botao tipo="pequeno" onClick={() => irPara(aberta.etapa)}>Ver</Botao> } : null} />
    {blocos.map(b => <BlocoDaRevisao key={b.etapa} bloco={b} aoIr={() => irPara(b.etapa)} aoVerTudo={verPendencias} />)}
    <Painel titulo="Em jogo" className="revisao-fim">
      <div className="revisao-miolo">
        <dl className="revisao-totais" aria-label="Valores calculados">{totais(ficha).map(({ nome, valor }) => <div key={nome}><dt>{nome}</dt><dd>{valor}</dd></div>)}</dl>
        <Botao tipo="pequeno" onClick={() => abrir('contas')}>Ver as contas</Botao>
        {avisos.length > 0 && <Botao tipo="pequeno" onClick={() => abrir('avisos')}>{`Avisos (${avisos.length})`}</Botao>}
        <p>{pronta ? comoComeca(ficha, estado.reaberta) : 'Complete o que falta para concluir.'}</p>
        {estado.reaberta && <Botao tipo="pequeno" onClick={cancelarReabertura}>Cancelar edição</Botao>}
      </div>
    </Painel>
    <Contas ficha={ficha} aberta={popup === 'contas'} aoFechar={() => abrir(null)} />
    <Janela aberta={popup === 'avisos'} titulo="Avisos" aoFechar={() => abrir(null)}>
      <p>Não impedem concluir.</p>
      <ul className="revisao-avisos">{avisos.map(texto => <li key={texto}>{texto}</li>)}</ul>
    </Janela>
  </div>
}
