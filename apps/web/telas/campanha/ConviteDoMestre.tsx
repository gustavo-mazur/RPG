'use client'
import { useState } from 'react'
import { Botao, Painel } from '@rpg/ui/src/dossie'
import { endereco } from '../../app/_rotas/enderecos'
import { trocarConvite } from '../../rede/campanhas'
import { Confirmar } from './Confirmar'
import type { Mudar } from './useCampanha'

/** O código para ditar, o link para mandar e a troca dos dois. */
export function ConviteDoMestre({ id, codigo, ocupado, mudar }: { id: string; codigo: string; ocupado: boolean; mudar: Mudar }) {
  /** O recado vale para o código que foi copiado: trocado o convite, ele some. */
  const [recado, avisar] = useState({ codigo, texto: '' })
  const copiar = (texto: string, copiado: string) => {
    const dizer = (texto: string) => avisar({ codigo, texto })
    // Sem HTTPS o navegador não oferece a área de transferência.
    Promise.resolve().then(() => navigator.clipboard.writeText(texto))
      .then(() => dizer(copiado), () => dizer('Não copiou. Selecione o código e copie.'))
  }
  return <section id="convite-da-campanha" className="campanha-convite" aria-label="Convite">
    <Painel titulo="Convite">
      <p className="campanha-codigo" aria-label={'Código do convite: ' + [...codigo].join(' ')}>
        <span>{codigo.slice(0, 4)}</span><span>{codigo.slice(4)}</span>
      </p>
      <div className="campanha-botoes">
        <Botao tipo="pequeno" onClick={() => copiar(codigo, 'Código copiado.')}>Copiar código</Botao>
        <Botao tipo="pequeno" onClick={() => copiar(location.origin + endereco({ tela: 'convite', codigo }), 'Link copiado.')}>Copiar link</Botao>
        <Confirmar acao="Trocar" rotulo="Trocar convite" pergunta="Trocar o convite?" confirma="Trocar" ocupado={ocupado}
          aoConfirmar={() => mudar('Trocando o convite…', () => trocarConvite(id))}>
          <p>O código e o link atuais deixam de funcionar. Quem já entrou continua na campanha.</p>
        </Confirmar>
      </div>
      <p role="status" className="campanha-recado">{recado.codigo === codigo ? recado.texto : ''}</p>
    </Painel>
  </section>
}
