'use client'
import type { Resource } from '@rpg/rules'
import { Atributo, Atributos, Cracha, MedidorPE, MedidorPV, MedidorSobrecarga } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { atributosDaFicha } from '../../traducao/atributos'
import { medidores } from '../../traducao/combate'
import { cracha } from '../../traducao/identidade'
import { useFoto } from '../perfil/useFoto'
import { useJogo } from './contexto'

/** O crachá com a Defesa, os atributos e os três recursos. */
export function Coluna() {
  const { s, somar } = useJogo()
  const foto = useFoto(s), lendo = useSoLeitura()
  const { pv, pe, sobrecarga } = medidores(s)
  const teclas = (recurso: Resource) => lendo ? {} : ({ aoDiminuir: () => somar(recurso, -1), aoAumentar: () => somar(recurso, 1) })
  return <section className="jogar-coluna" aria-label="Personagem">
    <Cracha {...cracha(s, foto)} nivelTitulo={2} />
    <Atributos>{atributosDaFicha(s).map(a => <li key={a.atributo}><Atributo {...a} /></li>)}</Atributos>
    <MedidorPV {...pv} {...teclas('pv')} baixo={pv.valor <= pv.maximo / 4} />
    <MedidorPE {...pe} {...teclas('pe')} />
    <MedidorSobrecarga {...sobrecarga} {...teclas('overload')} />
  </section>
}
