'use client'
import { useState } from 'react'
import { EntrarComCodigo } from '@rpg/ui/src/dossie'
import { ApiError } from '../../app/client'
import { abrirConvite } from '../../rede/campanhas'
import { useAcao } from '../moldura'

/** Confere o código aqui mesmo: o errado fica nos roletes para corrigir, e o certo leva ao convite. */
export function EntrarNaCampanha() {
  const { erro, ocupado, fazer, limpar } = useAcao()
  const [codigo, mudar] = useState('')
  return <div id="entrar-na-campanha">
    <EntrarComCodigo valor={codigo} erro={erro || undefined} aoMudar={novo => { if (!ocupado) { mudar(novo); limpar() } }}
      aoCompletar={completo => void fazer('Abrindo o convite…', async () => {
        try {
          const { id, role } = await abrirConvite(completo)
          return role ? { tela: 'campanha', id } : { tela: 'convite', codigo: completo }
        } catch (e) {
          throw e instanceof ApiError && e.status === 404 ? new Error('Convite inválido ou trocado pelo mestre.') : e
        }
      })} />
    <p role="status" className="dv-oculto">{ocupado}</p>
  </div>
}
