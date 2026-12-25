'use client'
import { Botao, ChavesDeLeitura } from '@rpg/ui/src/dossie'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Consulta } from '../moldura'
import { useLinks } from './useLinks'
import './compartilhar.css'

/** Links que deixam alguém ler a ficha e o Perfil, sem conta e sem editar, até serem revogados. */
export function Compartilhar({ aoVoltar }: { aoVoltar: () => void }) {
  const { consulta, links, endereco, criando, revogando, erro, criar, revogar } = useLinks()
  const valido = endereco && links.some(l => l.id === endereco.id)
  return <MesaDaFicha titulo="Compartilhar" livre acoes={<>
    {valido && <Botao tipo="pequeno" onClick={() => window.open(endereco.url, '_blank', 'noopener')}>Abrir a leitura</Botao>}
    <Botao tipo="pequeno" onClick={aoVoltar}>Voltar à ficha</Botao>
  </>}>
    <Consulta consulta={consulta} procurando="Procurando links…" falha="Não foi possível abrir os links"
      semConexao="Reconecte o aparelho para ver os links.">
      {() => <div className="compartilhar">
        <ChavesDeLeitura links={links} endereco={endereco} criando={criando} revogando={revogando} erro={erro}
          aoCriar={() => void criar()} aoRevogar={id => void revogar(id)} aoCopiar={url => navigator.clipboard.writeText(url)} />
      </div>}
    </Consulta>
  </MesaDaFicha>
}
