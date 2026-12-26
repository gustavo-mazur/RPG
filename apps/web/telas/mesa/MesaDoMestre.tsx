'use client'
import { useCallback, useRef, useState, type CSSProperties } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Botao, CaixaDaCampanha, ContextoDoConjunto, Painel, RolagensDoDia } from '@rpg/ui/src/dossie'
import { corDosIcones } from '@rpg/ui/src/caixa-dados/cores'
import { ApiError } from '../../app/client'
import { useConta } from '../../app/_rotas/conta'
import { useIr } from '../../app/_rotas/Ir'
import { abrirCampanha } from '../../rede/campanhas'
import { Consulta, Folha, MolduraDaConta } from '../moldura'
import { Chamados, Rodape, type Fichas } from './Rodape'
import { Montar } from './Montar'
import { VAZIA } from './montagem'
import { useCorDoMestre } from './useCorDoMestre'
import { useMesaDoMestre } from './useMesaDoMestre'
import './mesa.css'

const TITULO = 'Mesa de rolagens'

/** Quem decide se a mesa abre é o papel que a API devolve. A outra pessoa vê o motivo e por onde voltar. */
export function MesaDoMestre({ id }: { id: string }) {
  const ir = useIr(), conta = useConta()
  const campanha = useQuery({ queryKey: ['campanha', conta.id, id], queryFn: () => abrirCampanha(id) }), { refetch } = campanha
  const atualizar = useCallback(() => void refetch(), [refetch])
  const sumiu = campanha.error instanceof ApiError && campanha.error.status === 404, c = sumiu ? undefined : campanha.data
  if (c?.role === 'master') return <Mesa id={id} nome={c.name} fichas={{ lista: c.characters, atualizar, velhas: !!campanha.error }} />
  return <MolduraDaConta area="campanhas" titulo={TITULO}>
    {sumiu ? <div className="conta-estado"><Folha titulo="Campanha indisponível">
      <p role="alert">Ela foi excluída, ou você não participa dela.</p>
      <div className="conta-folha-acoes"><Botao onClick={() => ir({ tela: 'campanhas' })}>Ver campanhas</Botao></div>
    </Folha></div>
      : <Consulta consulta={campanha} procurando="Abrindo a mesa…" falha="Não foi possível abrir a mesa" semConexao="Reconecte o aparelho para abrir a mesa.">
        {() => <div className="conta-estado"><Folha titulo="Só para o mestre">
          <p role="alert">Só quem é mestre da campanha abre esta mesa. Os seus dados e os dos colegas aparecem na aba Jogar da sua ficha.</p>
          <div className="conta-folha-acoes"><Botao onClick={() => ir({ tela: 'campanha', id })}>Voltar à campanha</Botao></div>
        </Folha></div>}
      </Consulta>}
  </MolduraDaConta>
}

function Mesa({ id, nome, fichas }: { id: string; nome: string; fichas: Fichas }) {
  const ir = useIr(), mesa = useMesaDoMestre(id, fichas.atualizar), { dados, falha, limpar } = useCorDoMestre(id)
  const [montagem, montar] = useState(VAZIA)
  const bandeja = useRef<HTMLDivElement>(null)
  // No celular a bandeja pode estar fora da tela, e fora dela os dados não correm.
  const verBandeja = () => bandeja.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  const rolar = (emSegredo: boolean) => {
    verBandeja()
    mesa.rolar(montagem, dados.conjunto, emSegredo)
  }
  return <MolduraDaConta area="campanhas" titulo={TITULO} resumo={[nome]} aviso={mesa.aviso ?? (falha ? { texto: falha, aoFechar: limpar } : null)}
    acoes={<Botao tipo="pequeno" onClick={() => ir({ tela: 'campanha', id })}>Voltar à campanha</Botao>}>
    <div className="mesa-do-mestre" style={{ '--r-dado': corDosIcones(dados.conjunto, dados.cor) } as CSSProperties}>
      <section className="mesa-centro" aria-label="Bandeja">
        <div ref={bandeja} className="mesa-bandeja"><CaixaDaCampanha inscricao={nome} pessoas={mesa.pessoas} aoPararGrupo={mesa.aoParar} /></div>
        <Rodape mesa={mesa} fichas={fichas} aoSoltar={verBandeja} />
      </section>
      <ContextoDoConjunto value={dados}><Montar montagem={montagem} mudar={montar} rolando={mesa.rolando} aoRolar={rolar} /></ContextoDoConjunto>
      <div className="mesa-lado">
        {mesa.conjunto && <Chamados conjunto={mesa.conjunto} />}
        <Painel titulo="Rolagens do dia" className="mesa-dia">
          <RolagensDoDia itens={mesa.itens} aoRevelar={mesa.revelar} ocupado={mesa.revelando} vazio={mesa.procurando ? 'Procurando rolagens…' : 'Nenhuma rolagem nas últimas 12 horas.'} />
        </Painel>
      </div>
    </div>
  </MolduraDaConta>
}
