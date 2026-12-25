'use client'
import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Fichario } from '@rpg/ui/src/dossie'
import { areasDoMestre } from '../../traducao/anotacoes'
import { abrirCaderno, chaveDoCaderno, useAnotacoes, type Caderno } from '../anotacoes/useAnotacoes'
import { Consulta } from '../moldura'
import { Aviso } from '../moldura/Aviso'

type Personagens = readonly { id: string; name: string }[]

/** O caderno particular do mestre. Cada nota pode falar de um personagem da campanha. Os jogadores não o veem. */
export function NotasDoMestre({ campanha, personagens }: { campanha: string; personagens: Personagens }) {
  const caderno = useQuery({ queryKey: chaveDoCaderno({ campanha }), queryFn: () => abrirCaderno({ campanha }) })
  return <section className="campanha-notas" aria-label="Anotações do mestre">
    <h2>Anotações</h2>
    {caderno.data ? <CadernoAberto campanha={campanha} personagens={personagens} caderno={caderno.data} />
      : <Consulta consulta={caderno} procurando="Abrindo anotações…" falha="Não foi possível abrir as anotações"
        semConexao="Reconecte o aparelho para ver as suas anotações.">{() => null}</Consulta>}
  </section>
}

function CadernoAberto({ campanha, personagens, caderno }: { campanha: string; personagens: Personagens; caderno: Caderno }) {
  const areas = useMemo(() => areasDoMestre(personagens), [personagens])
  const { fichario, aviso } = useAnotacoes({ campanha }, { areas: personagens as Caderno['areas'], notas: caderno.notas })
  return <>
    {aviso && <Aviso {...aviso} />}
    <Fichario {...fichario} areas={areas} dono="mestre" />
  </>
}
