'use client'
import { GavetaDePersonagens } from '@rpg/ui/src/dossie'
import { Consulta, MolduraDaConta } from '../moldura'
import { usePersonagens } from './usePersonagens'

/** As fichas da conta na gaveta do arquivo: crachás em jogo, rascunhos ao lado e a vaga de criar. */
export function Personagens() {
  const { lista, abrindo, ocupado, resumo, aviso, abrir, continuar, criar, duplicar, excluir } = usePersonagens()
  return <MolduraDaConta area="personagens" titulo="Personagens" resumo={resumo} aviso={aviso}>
    <Consulta consulta={lista} procurando="Procurando fichas…" falha="Não foi possível abrir as fichas"
      semConexao="Reconecte o aparelho para ver os seus personagens.">
      {arquivo => <GavetaDePersonagens {...arquivo} ocupado={ocupado} abrindo={abrindo}
        aoCriar={criar} aoAbrir={abrir} aoContinuar={continuar} aoDuplicar={duplicar} aoExcluir={excluir} />}
    </Consulta>
  </MolduraDaConta>
}
