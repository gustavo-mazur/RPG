'use client'

import { Botao, type FotoCracha } from '@rpg/ui/src/dossie'
import { Credencial, type DadosCredencial, type PropsCredencial } from '@rpg/ui/src/dossie/credencial'
import '@rpg/ui/src/dossie/credencial/credencial.css'
import { useState } from 'react'
import { FOTOS } from '../../exemplosIdentidade'
import './credencial.css'

const DADOS: DadosCredencial = {
  nome: 'Nivaldo Epaminondas', jogador: 'Duda', patente: 'Recruta', esquadrao: '', motivacao: 'Tédio',
  descricao: 'Alto, sempre com o mesmo casaco. Fala pouco e boceja no meio das reuniões.',
  historia: 'Alistou-se porque nada mais prendia sua atenção. Descobriu que se colocar na frente dos outros era a única coisa que o mantinha acordado.',
}
const LONGO: DadosCredencial = {
  ...DADOS, nome: 'Maximiliana Vasconcelos de Albuquerque e Sá Figueiredo Montenegro', jogador: 'Maria Eduarda de Albuquerque',
  motivacao: 'O tédio passou no dia em que a porta não abriu. Agora fica porque alguém precisa voltar com a lista de nomes completa.',
  descricao: Array(6).fill(DADOS.descricao).join('\n\n'), historia: Array(8).fill(DADOS.historia).join('\n\n'),
}

/** Uma credencial viva, com o estado guardado aqui. */
function Viva() {
  const [dados, setDados] = useState(DADOS)
  const [foto, setFoto] = useState<FotoCracha | null>(FOTOS.comum)
  const [aberta, setAberta] = useState(true)
  const [editando, setEditando] = useState(false)
  const [nivel, setNivel] = useState(1)
  return <>
    <div className="gal-credencial-tela">
      <Credencial aberta={aberta} aoAlternar={setAberta} editando={editando} aoEditar={setEditando} nivel={nivel}
        dados={dados} aoMudar={(k, v) => setDados(d => ({ ...d, [k]: v }))} foto={foto}
        aoEscolherFoto={() => setFoto(f => f === FOTOS.comum ? FOTOS.clara : FOTOS.comum)} aoRemoverFoto={() => setFoto(null)}
        aoEnquadrar={enquadramento => setFoto(f => f && { ...f, enquadramento })}
        situacao={editando ? 'Texto salvo' : undefined} />
    </div>
    <p><Botao disabled={nivel >= 10} onClick={() => setNivel(n => n + 1)} data-testid="subir">Subir de nível</Botao></p>
  </>
}

const Caso = ({ nome, ...p }: { nome: string } & Partial<PropsCredencial>) =>
  <figure className="gal-mostra gal-credencial-caso" data-caso={nome}>
    <Credencial aberta dados={DADOS} nivel={1} foto={FOTOS.comum} aoEscolherFoto={() => {}} aoEnquadrar={() => {}} {...p} />
    <figcaption>{nome}</figcaption>
  </figure>

export function GaleriaCredencial() {
  return <>
    <h1>Credencial</h1>
    <section id="viva" className="gal-bloco"><Viva /></section>
    <section className="gal-bloco"><h2>Estados</h2>
      <div className="gal-credencial">
        <Caso nome="Aberta em leitura" />
        <Caso nome="Sem foto" foto={null} />
        <Caso nome="Enquadrar" data-estado="enquadrando" />
        <Caso nome="Fechada" aberta={false} />
        <Caso nome="Abrindo" data-estado="abrindo" />
        <Caso nome="Nível novo" nivel={2} data-estado="virando" />
        <Caso nome="Aberta em edição" editando aoEditar={() => {}} aoRemoverFoto={() => {}} />
        <Caso nome="Vazia" foto={null} dados={{ ...DADOS, nome: '', jogador: '', motivacao: '', descricao: '', historia: '' }} />
      </div>
    </section>
    <section className="gal-bloco"><h2>Nome enorme e textos longos</h2>
      <div className="gal-credencial"><Caso nome="Nível 10" nivel={10} dados={LONGO} aoAlternar={() => {}} aoEditar={() => {}} /></div>
    </section>
  </>
}
