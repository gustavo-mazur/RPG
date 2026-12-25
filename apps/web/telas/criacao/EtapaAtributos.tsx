'use client'
import { useState } from 'react'
import { Botao, DistribuirAtributos } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { distribuicao, escolherSobrecarga, mudarAtributo } from '../../traducao/atributos'
import { textoDoAspecto, totais } from '../../traducao/personagem'
import { AspectosEmEdicao } from '../personagem/AspectosEmEdicao'
import { Contas } from '../personagem/Contas'
import { Explicacao, type Assunto } from '../personagem/Explicacao'
import { useCriacao } from './contexto'
import { SobreOsAtributos } from './SobreOsAtributos'

/** Etapa 2: os atributos à esquerda, a roda à direita e, embaixo, o que eles já valem. */
export function EtapaAtributos() {
  const ficha = useFichaAberta().estado.ficha!
  const { mudar } = useCriacao()
  const [popup, abrir] = useState<'contas' | 'atributos' | null>(null)
  const [assunto, explicar] = useState<Assunto | null>(null)
  return <div className="criacao-atributos">
    <div className="criacao-lado">
      <DistribuirAtributos {...distribuicao(ficha)} aoMudar={(atributo, valor) => mudar(s => mudarAtributo(s, atributo, valor))}
        aoEscolherSobrecarga={atributo => mudar(() => escolherSobrecarga(atributo))} />
      <div className="criacao-valores">
        <dl aria-label="Valores calculados">{totais(ficha).map(({ nome, valor }) => <div key={nome}><dt>{nome}</dt><dd>{valor}</dd></div>)}</dl>
        <Botao tipo="pequeno" onClick={() => abrir('contas')}>Ver as contas</Botao>
        <Botao tipo="pequeno" onClick={() => abrir('atributos')}>O que cada atributo define</Botao>
      </div>
    </div>
    <AspectosEmEdicao ficha={ficha} mudar={mudar} rodape={aspecto => aspecto
      ? <><p>{textoDoAspecto(aspecto).texto}</p><Botao tipo="pequeno" onClick={() => explicar({ tipo: 'aspecto', aspecto })}>Perícias e habilidades</Botao></>
      : <p>Escolha um aspecto na roda.</p>} />
    <Contas ficha={ficha} aberta={popup === 'contas'} aoFechar={() => abrir(null)} />
    <SobreOsAtributos aberta={popup === 'atributos'} aoFechar={() => abrir(null)} />
    <Explicacao ficha={ficha} assunto={assunto} aoFechar={() => explicar(null)} />
  </div>
}
