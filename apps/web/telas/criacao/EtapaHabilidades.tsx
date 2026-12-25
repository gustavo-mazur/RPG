'use client'
import { useSyncExternalStore } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { Estantes } from '../personagem/EscolherHabilidade'
import { HabilidadesEmEdicao } from '../personagem/HabilidadesEmEdicao'
import { CatalogoDeHabilidades } from './CatalogoDeHabilidades'
import { useCriacao } from './contexto'

// Abaixo disto a página rola, e as estantes inteiras servem melhor que a lista ao lado do texto.
const LARGA = '(min-width: 1600px) and (min-height: 860px)'
const ouvir = (avisar: () => void) => {
  const consulta = matchMedia(LARGA)
  consulta.addEventListener('change', avisar)
  return () => consulta.removeEventListener('change', avisar)
}

/** Etapa 4: as três vagas e as 36 habilidades, todas à vista. */
export function EtapaHabilidades() {
  const ficha = useFichaAberta().estado.ficha!
  const { mudar } = useCriacao()
  const larga = useSyncExternalStore(ouvir, () => matchMedia(LARGA).matches, () => true)
  const aprendidas = <HabilidadesEmEdicao ficha={ficha} mudar={mudar} />
  return larga
    ? <CatalogoDeHabilidades ficha={ficha} mudar={mudar}>{aprendidas}</CatalogoDeHabilidades>
    : <div className="criacao-habilidades">{aprendidas}<Estantes ficha={ficha} mudar={mudar} /></div>
}
