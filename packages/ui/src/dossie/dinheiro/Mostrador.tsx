import type { CSSProperties } from 'react'
import { Moldura } from '../moldura/Moldura'
import { useMudou } from '../movimento/useMudou'
import { janelas, numero } from './conta'
import { JANELA, VISOR } from './formas'
import { Tambor } from './Tambor'

/** Uma janela por algarismo, ligadas pelo eixo. O leitor de tela recebe o número inteiro. */
export function Mostrador({ saldo }: { saldo: number }) {
  const { anterior, atual, vez } = useMudou(saldo)
  const lista = janelas(saldo)
  const rodas = lista.filter(j => /\d/.test(j.c)).length
  let ordem = rodas
  return <span className="dv-dinheiro-mostrador" role="img" aria-label={numero(saldo)} data-longo={lista.length > 4 || undefined}>
    <span style={{ '--rodas': rodas, '--marcas': lista.length - rodas } as CSSProperties}>
      {lista.map(j => /\d/.test(j.c)
        ? <span key={j.chave} className="dv-dinheiro-janela">
          <Moldura desenho={JANELA} />
          {[0, 1, 2, 3].map(i => <b key={i} className="dv-dinheiro-rebite" />)}
          <span className="dv-dinheiro-visor">
            <Moldura desenho={VISOR} />
            <span className="dv-dinheiro-cilindro">
              <span className="dv-rolete"><Tambor algarismo={Number(j.c)} sobe={atual >= anterior} ordem={--ordem} entrando={vez > 0} /></span>
            </span>
          </span>
          <i className="dv-dinheiro-eixo" /><i className="dv-dinheiro-eixo" />
        </span>
        : <span key={j.chave} className="dv-dinheiro-marca">{j.c}</span>)}
    </span>
  </span>
}
