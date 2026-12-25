'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Botao, Habilidade, Habilidades, JanelaDeEscolha, Painel } from '@rpg/ui/src/dossie'
import { habilidades, vincular } from '../../traducao/habilidades'
import { faltaNaHabilidade, vinculos } from '../../traducao/personagem'
import type { Mudar } from './useEdicao'

const TOTAL = 3
/** As três vagas de habilidade: retirar, ligar a uma carta ou manifestação e preencher a que falta. */
export function HabilidadesEmEdicao({ ficha, mudar, aoEscolher }: { ficha: Sheet; mudar: Mudar; /** Abre a escolha. Sem ela, as estantes já estão na tela. */ aoEscolher?: () => void }) {
  const [ligando, ligar] = useState<string | null>(null)
  const lista = habilidades(ficha), ligacao = ligando ? vinculos(ficha, ligando) : null
  return <Painel titulo="Habilidades" className="personagem-aprendidas" acoes={<>
    <span className="personagem-conta" data-falta={lista.length < TOTAL || undefined}>{lista.length} de {TOTAL}</span>
    {aoEscolher && <Botao tipo="pequeno" onClick={aoEscolher}>Escolher habilidade</Botao>}
  </>}>
    <Habilidades rotulo="Habilidades aprendidas">
      {lista.map((h, i) => {
        const pode = vinculos(ficha, h.chave)
        return <li key={h.chave} className="personagem-aprendida">
          <Habilidade nome={h.nome} aspecto={h.aspecto} custo={h.custo} nivel={3} compacta impedimento={faltaNaHabilidade(ficha, h.nome)}><p>{h.texto}</p></Habilidade>
          {pode && <Botao tipo="pequeno" disabled={!pode.opcoes.length} aria-label={`Vincular ${h.nome}: ${h.vinculo ?? 'nada escolhido'}`} onClick={() => ligar(h.chave)}>
            {!pode.opcoes.length ? `Sem ${pode.alvo}` : h.vinculo ?? `Vincular ${pode.alvo}`}</Botao>}
          <Botao tipo="pequeno" aria-label={`Retirar ${h.nome}`} onClick={() => mudar(s => ({ abilities: s.abilities.filter((_, n) => n !== i) }))}>Retirar</Botao>
        </li>
      })}
      {Array.from({ length: Math.max(0, TOTAL - lista.length) }, (_, i) => <li key={'vaga' + i} className="personagem-aprendida">
        {aoEscolher ? <button type="button" className="dv-nativo personagem-vaga" onClick={aoEscolher}>+ Vaga de habilidade</button>
          : <span className="personagem-vaga">Vaga de habilidade</span>}
      </li>)}
    </Habilidades>
    <JanelaDeEscolha aberta={!!ligacao} titulo={ligacao?.alvo === 'manifestação' ? 'Escolher manifestação' : 'Escolher carta'}
      opcoes={ligacao?.opcoes ?? []} valor={ligacao?.atual} aoEscolher={alvo => mudar(s => vincular(s, ligando!, alvo))} aoFechar={() => ligar(null)} />
  </Painel>
}
