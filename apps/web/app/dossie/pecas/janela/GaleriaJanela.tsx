'use client'

import { useState } from 'react'
import '@rpg/ui/src/dossie'
import { Botao, BotaoPlaca, CampoDeEscolha, CampoDeTexto, Janela, JanelaDeEscolha } from '@rpg/ui/src/dossie'
import '../../galeria.css'

type Qual = 'parcelas' | 'atalhos' | 'historico' | 'ajuste' | 'conflito' | null
const CONDICOES = ['Caído', 'Lento', 'Sangrando'].map(nome => ({ id: nome, nome }))

/** Uma janela por uso. Textos e números são de exemplo. */
export function GaleriaJanela() {
  const [qual, setQual] = useState<Qual>(null)
  const [quantidade, setQuantidade] = useState('1')
  const [condicao, setCondicao] = useState<string>()
  const [escolhendo, setEscolhendo] = useState(false)
  const [aviso, setAviso] = useState('')
  const fechar = () => setQual(null)
  const abrir = (q: Qual, nome: string) => <Botao tipo="secundario" data-abre={q} onClick={() => setQual(q)}>{nome}</Botao>
  return <>
    <h1>Janela comum</h1>
    <section className="gal-bloco">
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
        {abrir('parcelas', 'Parcelas')}{abrir('atalhos', 'Atalhos')}{abrir('historico', 'Histórico')}{abrir('ajuste', 'Ajuste')}{abrir('conflito', 'Conflito')}
      </p>
      <p role="status">{aviso}</p>
    </section>
    <Janela aberta={qual === 'parcelas'} titulo="Defesa 16" largura="pequena" aoFechar={fechar}>
      <ul><li>Base: 10</li><li>Destreza: 3</li><li>Proteção: 3</li></ul>
    </Janela>
    <Janela aberta={qual === 'atalhos'} titulo="Atalhos" aoFechar={fechar}>
      <ul><li>Esc fecha a janela</li><li>Tab passa pelos controles</li></ul>
    </Janela>
    <Janela aberta={qual === 'historico'} titulo="Histórico" largura="grande" aoFechar={fechar}>
      <ol>{Array.from({ length: 60 }, (_, i) => <li key={i}>Alteração de exemplo {i + 1}</li>)}</ol>
    </Janela>
    <Janela aberta={qual === 'ajuste'} titulo="Receber dano" largura="pequena" aoFechar={fechar} acoes={<>
      <BotaoPlaca tom="escuro" onClick={() => { setAviso(`Ajuste de ${quantidade}`); fechar() }}>Aplicar</BotaoPlaca>
      <BotaoPlaca onClick={fechar}>Cancelar</BotaoPlaca>
    </>}>
      <CampoDeTexto compacto data-foco-inicial rotulo="Quantidade" type="number" min={0} value={quantidade} onChange={e => setQuantidade(e.target.value)} />
      <div style={{ marginTop: 10 }}><CampoDeEscolha compacto rotulo="Condição" valor={condicao} onClick={() => setEscolhendo(true)} /></div>
      <JanelaDeEscolha aberta={escolhendo} titulo="Condição" opcoes={CONDICOES} valor={condicao} aoEscolher={setCondicao} aoFechar={() => setEscolhendo(false)} />
    </Janela>
    <Janela aberta={qual === 'conflito'} titulo="A ficha mudou em outro aparelho" fecharNoFundo={false} aoFechar={fechar} acoes={<>
      <BotaoPlaca tom="escuro" onClick={() => { setAviso('Ficou a sua'); fechar() }}>Manter a minha</BotaoPlaca>
      <BotaoPlaca onClick={() => { setAviso('Ficou a do servidor'); fechar() }}>Usar a outra</BotaoPlaca>
    </>}>
      <p>Escolha qual versão fica. A outra é descartada.</p>
    </Janela>
  </>
}
