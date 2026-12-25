import { Folha } from '../moldura'
import { MesaDaFicha } from './MesaDaFicha'

/** Provisório: o lugar de uma aba que ainda não foi montada. */
export function EmMontagem({ titulo }: { titulo: string }) {
  return <MesaDaFicha titulo={titulo}>
    <div className="conta-estado"><Folha titulo="Aba em montagem"><p>Esta parte da ficha ainda não está pronta.</p></Folha></div>
  </MesaDaFicha>
}
