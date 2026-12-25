'use client'
import { Botao } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { AjustesDoAlto } from '../mochila/AjustesDoAlto'
import { PartesDaMochila } from '../mochila/PartesDaMochila'
import { useEdicao } from '../mochila/useEdicao'

/** Etapa 6: as mesmas peças da aba Mochila. Sem extrato: ele começa quando a ficha entra em jogo. */
export function EtapaEquipamentos() {
  const ficha = useFichaAberta().estado.ficha!
  const edicao = useEdicao()
  return <div className="criacao-equipamentos">
    <PartesDaMochila ficha={ficha} edicao={edicao}>
      <div className="criacao-ajustes">
        <Botao tipo="pequeno" onClick={edicao.editarDinheiro}>{`Dinheiro: ${ficha.money.toLocaleString('pt-BR')}`}</Botao>
        <AjustesDoAlto ficha={ficha} edicao={edicao} tipo="pequeno" />
      </div>
    </PartesDaMochila>
  </div>
}
