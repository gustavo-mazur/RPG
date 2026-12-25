'use client'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { TodasAsPericias } from '../personagem/EscolherPericias'
import { Treinamento } from '../personagem/Treinamento'
import { useCriacao } from './contexto'

/** Etapa 3: os aspectos que treinam, as vagas e as 26 perícias à vista, por atributo. */
export function EtapaPericias() {
  const ficha = useFichaAberta().estado.ficha!
  const { mudar } = useCriacao()
  return <div className="criacao-pericias">
    <TodasAsPericias ficha={ficha} mudar={mudar}>
      <div className="criacao-treinamento"><Treinamento ficha={ficha} mudar={mudar} /></div>
    </TodasAsPericias>
  </div>
}
