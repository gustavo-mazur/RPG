'use client'
import { useEffect, useRef } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Botao } from '@rpg/ui/src/dossie'
import { BancadaDeManifestacao } from '@rpg/ui/src/dossie/bancada'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { bancada } from '../../traducao/essencia'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { DoLivro } from './DoLivro'
import type { useBancada } from './useBancada'

/** Cria, edita e exclui uma manifestação, no lugar das outras peças da aba. */
export function Bancada({ ficha, aberta }: { ficha: Sheet; aberta: ReturnType<typeof useBancada> }) {
  const { estado } = useFichaAberta()
  const inicio = useRef<HTMLDivElement>(null)
  useEffect(() => { inicio.current?.focus({ preventScroll: true }) }, [])
  const { rascunho, nova, falta } = aberta
  if (!rascunho) return null
  const tecnica = rascunho.agora
  return <MesaDaFicha titulo="Essência" resumo={[nova ? 'Nova manifestação' : 'Editando manifestação']}
    acoes={estado.situacao !== 'conflito' && <div className="essencia-bancada-acoes">
      <Botao onClick={() => void aberta.cancelar()}>Cancelar</Botao>
      <Botao disabled={!falta || estado.ocupada} onClick={aberta.salvar}>Salvar</Botao>
    </div>}>
    <div ref={inicio} tabIndex={-1} role="group" aria-label={nova ? 'Nova manifestação' : 'Editando manifestação'} className="essencia-bancada">
      <BancadaDeManifestacao key={tecnica.id} {...bancada(ficha, tecnica)} aoMudar={aberta.mudar} aoUsar={estado.personagem?.active ? aberta.usar : undefined} aoExcluir={nova ? undefined : aberta.excluir} />
      <DoLivro ficha={ficha} tecnica={tecnica} />
    </div>
  </MesaDaFicha>
}
