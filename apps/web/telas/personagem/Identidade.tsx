'use client'
import type { Sheet } from '@rpg/schemas'
import { Cracha, MedidorPE, MedidorPV, MedidorSobrecarga } from '@rpg/ui/src/dossie'
import { medidores } from '../../traducao/combate'
import { cracha } from '../../traducao/identidade'
import { useFoto } from '../perfil/useFoto'

/** O crachá e os três recursos. A foto vem do Perfil; sem ele, o resto aparece do mesmo jeito. */
export function Identidade({ ficha }: { ficha: Sheet }) {
  const foto = useFoto(ficha)
  const { pv, pe, sobrecarga } = medidores(ficha)
  return <div className="personagem-identidade">
    <Cracha {...cracha(ficha, foto)} nivelTitulo={2} />
    <MedidorPV {...pv} /><MedidorPE {...pe} /><MedidorSobrecarga {...sobrecarga} />
  </div>
}
