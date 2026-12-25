'use client'
import { useState, type ReactNode } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Botao, EstanteDeHabilidades, NOME_ASPECTO, Painel, PastaDeHabilidade } from '@rpg/ui/src/dossie'
import { aprender, estante, porNivel, type PastaDaEstante } from '../../traducao/habilidades'
import { ASPECTOS_DA_PECA } from '../../traducao/vocabulario'
import type { Mudar } from '../personagem/useEdicao'

const marca = ({ vezes, faltam }: PastaDaEstante) => vezes ? '✓' + (vezes > 1 ? ' ' + vezes : '') : faltam ? 'falta ' + faltam : ''

/** As 36 habilidades por aspecto, e a pasta da escolhida aberta ao lado, com o texto e "Aprender". */
export function CatalogoDeHabilidades({ ficha, mudar, children }: { ficha: Sheet; mudar: Mudar; /** Fica em cima da pasta. */ children: ReactNode }) {
  const estantes = ASPECTOS_DA_PECA.daPeca.map(a => estante(ficha, a)).sort((a, b) => b.valor - a.valor)
    .map(e => ({ ...e, pastas: porNivel(e.pastas) }))
  const [escolhida, escolher] = useState(() => estantes[0].pastas[0].id)
  const { aspecto, valor, pastas } = estantes.find(e => e.pastas.some(p => p.id === escolhida))!
  const { id, vezes, recusa, ...pasta } = pastas.find(p => p.id === escolhida)!
  return <div className="criacao-habilidades" data-larga>
    <div className="criacao-leitura">
      {children}
      <EstanteDeHabilidades aspecto={aspecto} valor={valor} semPlaca>
        <PastaDeHabilidade key={id} {...pasta} abertaDeInicio />
      </EstanteDeHabilidades>
      {/* O botão da pasta só aprende depois de ela fechar: trocar de habilidade nesse meio-tempo perderia o toque. */}
      <div className="criacao-aprender">
        {recusa && <p>{pasta.falta ? pasta.falta + '.' : recusa}</p>}
        <Botao disabled={!!recusa} aria-label={`Aprender ${pasta.nome}${vezes ? ' de novo' : ''}`} onClick={() => mudar(s => aprender(s, id))}>{vezes && !recusa ? 'Aprender de novo' : 'Aprender'}</Botao>
      </div>
    </div>
    <div className="criacao-catalogo">{estantes.map(e => <Painel key={e.aspecto} titulo={`${NOME_ASPECTO[e.aspecto]} ${e.valor}`}>
      <ul>{e.pastas.map(p => <li key={p.id}>
        <button type="button" className="dv-nativo criacao-habilidade" data-situacao={p.estado} aria-pressed={p.id === id}
          aria-label={[p.nome, `nível ${p.nivel}`, p.vezes ? 'aprendida' : p.falta].filter(Boolean).join(', ')} onClick={() => escolher(p.id)}>
          <i>{p.nivel}</i><span>{p.nome}</span><i>{marca(p)}</i>
        </button>
      </li>)}</ul>
    </Painel>)}</div>
  </div>
}
