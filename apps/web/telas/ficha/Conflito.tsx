'use client'
import { useState } from 'react'
import { Botao, GavetaEmperrada } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import type { Resultado } from '../../ficha/sessao'
import type { Comparacao } from '../../ficha/versoes'
import { diferencas, nomesDosCampos, type Diferenca } from '../../traducao/versoes'
import { baixarFicha } from './baixar'
import { useTelaDaFicha } from './contexto'

function Lista({ itens, de, para }: { itens: readonly Diferenca[]; de: 'servidor' | 'aqui'; para: 'servidor' | 'aqui' }) {
  return <ul className="ficha-diferencas">{itens.map(({ nome, valores }) =>
    <li key={nome}><b>{nome}</b>{valores && <span>{valores[de]} → {valores[para]}</span>}</li>)}</ul>
}

const trocar = (c: Comparacao, emJogo: boolean) => <>
  {c.trocados.length ? <><p>O que muda no servidor:</p><Lista itens={diferencas(c.servidor, c.resultado, c.trocados)} de="servidor" para="aqui" /></>
    : <p>Nada muda no servidor.</p>}
  {!!c.ficam.length && <p>Ficam como estão no servidor: {nomesDosCampos(c.ficam)}.</p>}
  {emJogo && !!c.trocados.length && <p>Desfazer traz a versão do servidor de volta.</p>}
  <Botao tipo="pequeno" onClick={() => baixarFicha(c.servidor, 'servidor')}>Baixar a do servidor</Botao>
</>
const largar = (c: Comparacao) => {
  const campos = [...new Set([...c.trocados, ...c.ficam])]
  return <>
    {campos.length ? <><p>O que muda neste aparelho:</p><Lista itens={diferencas(c.servidor, c.minha, campos)} de="aqui" para="servidor" /></>
      : <p>As duas versões são iguais.</p>}
    <Botao tipo="pequeno" onClick={() => baixarFicha(c.minha, 'aparelho')}>Baixar a minha</Botao>
  </>
}

/** Duas versões da mesma ficha. Nenhuma sai sem a pessoa ver o que muda. */
export function Conflito() {
  const { sessao, estado } = useFichaAberta()
  const { perguntar, avisar } = useTelaDaFicha()
  const [ocupado, ocupar] = useState(false)
  const emJogo = !!estado.personagem?.active

  const fazer = async (escolha: () => Promise<Resultado>) => {
    avisar(''); ocupar(true)
    const resultado = await escolha()
    ocupar(false)
    // O conflito de novo já aparece aqui.
    if (!resultado.ok && !['cancelada', 'conflito'].includes(resultado.motivo)) avisar(resultado.mensagem)
  }
  const usarDoServidor = async (): Promise<Resultado> => {
    const lida = await sessao.comparar()
    // Uma ficha em criação aqui e já concluída lá não tem comparação: a pergunta explica o motivo.
    if (!lida.ok && lida.motivo !== 'recusada') return lida
    const texto = lida.ok ? largar(lida.comparacao)
      : <><p>{lida.mensagem}</p>{estado.ficha && <Botao tipo="pequeno" onClick={() => baixarFicha(estado.ficha!, 'aparelho')}>Baixar a minha</Botao>}</>
    return await perguntar({ titulo: 'Usar a do servidor?', texto, sim: 'Usar a do servidor', nao: 'Voltar', perde: true })
      ? sessao.descartar() : { ok: false, motivo: 'cancelada', mensagem: '' }
  }
  return <div className="conta-estado">
    <p role="alert" className="dv-oculto">A ficha mudou em outro aparelho. Escolha qual versão fica.</p>
    <GavetaEmperrada ocupado={ocupado} conflito={{
      aoManterMinha: () => void fazer(() => sessao.manterMinha(c =>
        perguntar({ titulo: 'Manter a minha versão?', texto: trocar(c, emJogo), sim: 'Manter a minha', nao: 'Voltar' }))),
      aoUsarDoServidor: () => void fazer(usarDoServidor),
    }} />
  </div>
}
