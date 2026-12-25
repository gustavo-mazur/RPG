'use client'
import { useQuery } from '@tanstack/react-query'
import type { Sheet } from '@rpg/schemas'
import { Cracha, MedidorPE, MedidorPV, MedidorSobrecarga } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { abrirPerfil } from '../../rede/perfil'
import { medidores } from '../../traducao/combate'
import { cracha, fotoInteira } from '../../traducao/identidade'
import { chaveDoPerfil } from '../perfil/usePerfil'

/** O crachá e os três recursos. A foto vem do Perfil; sem ele, o resto aparece do mesmo jeito. */
export function Identidade({ ficha }: { ficha: Sheet }) {
  const { id } = useFichaAberta()
  const { data } = useQuery({ queryKey: chaveDoPerfil(id), queryFn: () => abrirPerfil(id) })
  const { pv, pe, sobrecarga } = medidores(ficha)
  return <div className="personagem-identidade">
    <Cracha {...cracha(ficha, data && fotoInteira(id, data.portrait, ficha.name))} nivelTitulo={2} />
    <MedidorPV {...pv} /><MedidorPE {...pe} /><MedidorSobrecarga {...sobrecarga} />
  </div>
}
