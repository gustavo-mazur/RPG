'use client'

import '@rpg/ui/src/dossie'
import { RoletaDaEssencia, type ItemDaRoleta, type PropsRoleta } from '@rpg/ui/src/dossie/roleta'
import '@rpg/ui/src/dossie/roleta/roleta.css'
import { useState } from 'react'
import { SINAIS } from '../../exemplosConjuracao'
import './galeriaRoleta.css'

const FORMAS: ItemDaRoleta[] = [
  { id: 'fortificacao-revestimento', nome: 'Fortificação / Revestimento', nomeCurto: 'Fortificação', icone: 'fortificacao-revestimento' },
  { id: 'emanacao', nome: 'Emanação', icone: 'emanacao' }, { id: 'conjuracao', nome: 'Conjuração', icone: 'conjuracao' },
  { id: 'manipulacao', nome: 'Manipulação', icone: 'manipulacao' }, { id: 'transformacao', nome: 'Transformação', icone: 'transformacao' },
]
const EFEITOS = ([
  ['protecao', 'Proteção'], ['dano', 'Dano'], ['condicao', 'Condição'], ['movimentacao', 'Movimentação'], ['acumulo', 'Acúmulo'],
  ['recuperacao', 'Recuperação'], ['duracao', 'Duração'], ['construcao', 'Construção'], ['fortificacao', 'Fortificação'], ['transmutacao', 'Transmutação'],
  ['percepcao', 'Percepção'], ['aceleracao', 'Aceleração'], ['espaco', 'Espaço'], ['aprimoramento', 'Aprimoramento'], ['conversao', 'Conversão'],
  ['transferencia', 'Transferência'], ['interrupcao', 'Interrupção'],
] as const).map(([id, nome]) => ({ id, nome, icone: id }))

type Exemplo = Omit<PropsRoleta, 'aoEscolherForma' | 'aoEscolherEfeito'>
const BASE: Exemplo = {
  conceito: 'Desinteresse', formaPrimaria: 'Bocejos', efeitoPrimario: 'Proteção', motivo: SINAIS.bocejo,
  formas: FORMAS.slice(0, 2), vagasDeForma: 3, efeitos: EFEITOS.slice(0, 5), vagasDeEfeito: 3, forma: 'fortificacao-revestimento', efeito: 'protecao',
}

/** Guarda a escolha, como a tela faria. */
function Viva({ id, ...props }: Exemplo & { id?: string }) {
  const [forma, setForma] = useState(props.forma)
  const [efeito, setEfeito] = useState(props.efeito)
  return <div id={id} className="gal-roleta"><RoletaDaEssencia {...props} forma={forma} efeito={efeito} aoEscolherForma={setForma} aoEscolherEfeito={setEfeito} /></div>
}

const ESTADOS: [string, string, Partial<Exemplo>][] = [
  ['alinhado', 'Alinhado', {}],
  ['girado', 'Outro item no ponteiro', { forma: 'emanacao', efeito: 'movimentacao' }],
  ['fechado', 'Fechado, desligada', { disabled: true, aviso: 'A Essência ainda não foi aprovada pelo mestre.' }],
  ['sem-escolha', 'Nada no ponteiro', { forma: undefined, efeito: undefined }],
  ['vazia', 'Vazia', { conceito: undefined, formaPrimaria: undefined, efeitoPrimario: undefined, motivo: undefined, formas: [], efeitos: [], vagasDeForma: 5, vagasDeEfeito: 5, aoAdicionarEfeito: () => {} }],
]
const LIMITES: [string, string, Partial<Exemplo>][] = [
  ['tres', '3 efeitos, 5 vagas', { efeitos: EFEITOS.slice(0, 3), vagasDeEfeito: 5 }],
  ['sete', '7 efeitos, 3 vagas', { efeitos: EFEITOS.slice(0, 7), vagasDeEfeito: 3, formas: FORMAS, vagasDeForma: 0 }],
  ['dezessete', 'Os 17 efeitos, 3 vagas, nome longo', { conceito: 'Gravidade das coisas esquecidas', formaPrimaria: 'Correntes quase invisíveis', efeitoPrimario: 'Transferência', formas: FORMAS, vagasDeForma: 0, efeitos: EFEITOS, vagasDeEfeito: 3, efeito: 'transferencia' }],
]

export function GaleriaRoleta() {
  return <>
    <h1>Roleta da Essência</h1>
    <section className="gal-bloco"><h2>Para mexer</h2><Viva id="roleta-viva" {...BASE} /></section>
    {[['Estados', ESTADOS], ['Casos extremos', LIMITES]].map(([titulo, lista]) => <section className="gal-bloco" key={titulo as string}>
      <h2>{titulo as string}</h2>
      <div className="gal-roletas">{(lista as typeof ESTADOS).map(([id, nome, muda]) =>
        <figure className="gal-mostra" key={id}><Viva id={id} {...BASE} {...muda} /><figcaption>{nome}</figcaption></figure>)}</div>
    </section>)}
  </>
}
