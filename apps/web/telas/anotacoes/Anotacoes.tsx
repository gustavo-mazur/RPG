'use client'
import { useQuery } from '@tanstack/react-query'
import { Fichario } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Consulta } from '../moldura'
import { abrirCaderno, chaveDoCaderno, useAnotacoes, type Caderno } from './useAnotacoes'
import './anotacoes.css'

/** O caderno particular da ficha. Nem o mestre nem quem tem o link de leitura o vê. */
export function Anotacoes() {
  const { id } = useFichaAberta()
  const caderno = useQuery({ queryKey: chaveDoCaderno({ ficha: id }), queryFn: () => abrirCaderno({ ficha: id }) })
  if (caderno.data) return <CadernoAberto ficha={id} caderno={caderno.data} />
  return <MesaDaFicha titulo="Anotações" livre>
    <Consulta consulta={caderno} procurando="Abrindo anotações…" falha="Não foi possível abrir as anotações"
      semConexao="Reconecte o aparelho para ver as suas anotações.">{() => null}</Consulta>
  </MesaDaFicha>
}

function CadernoAberto({ ficha, caderno }: { ficha: string; caderno: Caderno }) {
  const { fichario, aviso } = useAnotacoes({ ficha }, caderno)
  return <MesaDaFicha titulo="Anotações" livre aviso={aviso}>
    <div className="anotacoes"><Fichario {...fichario} /></div>
  </MesaDaFicha>
}
