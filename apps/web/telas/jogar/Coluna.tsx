'use client'
import { useQuery } from '@tanstack/react-query'
import type { Resource } from '@rpg/rules'
import { Atributo, Atributos, Cracha, MedidorPE, MedidorPV, MedidorSobrecarga } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { abrirPerfil } from '../../rede/perfil'
import { atributosDaFicha } from '../../traducao/atributos'
import { medidores } from '../../traducao/combate'
import { cracha, fotoInteira } from '../../traducao/identidade'
import { chaveDoPerfil } from '../perfil/usePerfil'
import { useJogo } from './contexto'

/** O crachá com a Defesa, os atributos e os três recursos. */
export function Coluna() {
  const { id } = useFichaAberta()
  const { s, somar } = useJogo()
  const { data } = useQuery({ queryKey: chaveDoPerfil(id), queryFn: () => abrirPerfil(id) })
  const { pv, pe, sobrecarga } = medidores(s)
  const teclas = (recurso: Resource) => ({ aoDiminuir: () => somar(recurso, -1), aoAumentar: () => somar(recurso, 1) })
  return <section className="jogar-coluna" aria-label="Personagem">
    <Cracha {...cracha(s, data && fotoInteira(id, data.portrait, s.name))} nivelTitulo={2} />
    <Atributos>{atributosDaFicha(s).map(a => <li key={a.atributo}><Atributo {...a} /></li>)}</Atributos>
    <MedidorPV {...pv} {...teclas('pv')} baixo={pv.valor <= pv.maximo / 4} />
    <MedidorPE {...pe} {...teclas('pe')} />
    <MedidorSobrecarga {...sobrecarga} {...teclas('overload')} />
  </section>
}
