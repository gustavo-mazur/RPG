import { Icone } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Rolete } from '../pecas/Rolete'
import { Encaixe } from './Bico'
import { JANELA, PLACA, TECLA_BASE, TECLA_TAMPA, type Aspecto } from './formas'

type Props = {
  aspecto: Aspecto; nome: string; valor: number; limite: number
  editavel: boolean; podeAumentar: boolean; motivo?: string
  aberta: boolean; aoMudar?: (valor: number) => void
}

/** Tecla volumosa de mais e menos. */
function Tecla({ sinal, rotulo, desligada, aoApertar }:
  { sinal: 'mais' | 'menos'; rotulo: string; desligada: boolean; aoApertar: () => void }) {
  return <button type="button" className="dv-nativo dv-roda-tecla" aria-label={rotulo} disabled={desligada} onClick={aoApertar}>
    <Moldura desenho={TECLA_BASE} />
    <span><Moldura desenho={TECLA_TAMPA} /><Icone nome={sinal} tamanho={28} /></span>
  </button>
}

/** Placa que sai de trás da roda. O trilho parado a recorta, para ela nunca passar por cima. */
export function Placa({ aspecto, nome, valor, limite, editavel, podeAumentar, motivo, aberta, aoMudar }: Props) {
  const aviso = motivo ?? (editavel && valor >= limite ? `Máximo de ${limite} pontos.` : undefined)
  return <div className="dv-roda-trilho">
    <div className="dv-roda-placa" data-aspecto={aspecto} inert={!aberta || undefined}>
      <div className="dv-roda-chapa">
        <Moldura desenho={PLACA} />
        {[35, -50, -40, 55].map((giro, i) => <ParafusoForte key={i} tipo="fenda" tamanho={16} giro={giro} className="dv-roda-rebite" />)}
        <div className="dv-roda-linha">
          <h3 className="dv-roda-nome" data-longo={nome.length > 8 || undefined}>{nome}</h3>
          <span className="dv-roda-janela">
            <Moldura desenho={JANELA} />
            <span className="dv-roda-tambor"><Rolete key={aspecto} valor={valor} rotulo={`${valor} de ${limite} pontos`} /></span>
          </span>
          {editavel && <span className="dv-roda-botoes">
            <Tecla sinal="menos" rotulo={`Diminuir ${nome}`} desligada={valor <= 0} aoApertar={() => aoMudar?.(valor - 1)} />
            <Tecla sinal="mais" rotulo={`Aumentar ${nome}`} desligada={valor >= limite || !podeAumentar} aoApertar={() => aoMudar?.(valor + 1)} />
          </span>}
        </div>
        {aviso && <p className="dv-roda-motivo">{aviso}</p>}
      </div>
      <Encaixe />
    </div>
  </div>
}
