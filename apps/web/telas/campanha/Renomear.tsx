'use client'
import { useId, useState } from 'react'
import { Botao, BotaoPlaca, CampoDeTexto, Janela } from '@rpg/ui/src/dossie'
import { renomearCampanha } from '../../rede/campanhas'
import { useAcao } from '../moldura'

/** Limite da API. */
const MAXIMO = 80

/** O nome novo, em uma janela. A falha aparece no próprio campo, e o que foi escrito fica. */
export function Renomear({ id, nome, ocupado, aoRenomear }: { id: string; nome: string; ocupado: boolean; aoRenomear: () => Promise<void> }) {
  const formulario = useId()
  const [aberta, abrir] = useState(false)
  const [novo, mudar] = useState(nome)
  const [falta, faltar] = useState(false)
  const { erro, ocupado: salvando, fazer, limpar } = useAcao()
  const fechar = () => { if (!salvando) abrir(false) }

  return <>
    <Botao tipo="pequeno" disabled={ocupado} onClick={() => { mudar(nome); faltar(false); limpar(); abrir(true) }}>Renomear</Botao>
    <Janela aberta={aberta} titulo="Renomear campanha" fecharNoFundo={false} aoFechar={fechar} acoes={<>
      <BotaoPlaca tom="escuro" type="submit" form={formulario} disabled={!!salvando}>{salvando || 'Salvar'}</BotaoPlaca>
      <BotaoPlaca disabled={!!salvando} onClick={fechar}>Cancelar</BotaoPlaca>
    </>}>
      <form id={formulario} noValidate onSubmit={e => {
        e.preventDefault()
        const pronto = novo.trim()
        if (!pronto) return faltar(true)
        if (pronto === nome) return fechar()
        void fazer('Salvando…', async () => {
          await renomearCampanha(id, pronto)
          await aoRenomear()
          abrir(false)
        })
      }}>
        <CampoDeTexto rotulo="Nome da campanha" value={novo} maxLength={MAXIMO} readOnly={!!salvando} data-foco-inicial
          erro={falta ? 'Informe o nome da campanha.' : erro || undefined} onChange={e => { mudar(e.target.value); faltar(false); limpar() }} />
      </form>
    </Janela>
  </>
}
