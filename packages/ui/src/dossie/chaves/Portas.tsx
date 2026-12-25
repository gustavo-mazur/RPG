// As duas janelas do painel: o que o link mostra (venezianas) e o que ele não mostra (portas trancadas).
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Simbolo } from './Ferragens'
import { CAIXA, PLACA } from './formas'

const Folha = ({ lado, texto }: { lado: 'e' | 'd'; texto?: string }) =>
  <span className="dv-chaves-porta" data-lado={lado}>
    {Array.from({ length: texto ? 4 : 7 }, (_, i) => <i key={i} />)}
    {texto && <>
      <b>{texto}</b>
      {[0, 1, 2, 3].map(i => <ParafusoForte key={i} tipo="liso" tamanho={11} />)}
    </>}
  </span>

const Nome = ({ children }: { children: string }) => <h3>
  <Moldura desenho={PLACA} />
  <ParafusoForte tipo="liso" tamanho={10} /><span>{children}</span><ParafusoForte tipo="liso" tamanho={10} />
</h3>

/** `aberta` quando há link ativo: as venezianas giram na dobradiça. */
export const Ve = ({ aberta }: { aberta: boolean }) =>
  <section className="dv-chaves-ve" data-aberta={aberta || undefined} aria-label={aberta ? 'Quem tem o link vê' : 'Sem link ativo, ninguém vê'}>
    <Moldura desenho={CAIXA} />
    <Nome>Vê</Nome>
    <div className="dv-chaves-janela">
      <ul>
        <li><Simbolo nome="ficha" tamanho={82} /><b>A ficha</b></li>
        <li title="Imagem, descrição e história"><Simbolo nome="pessoa" tamanho={82} /><b>O Perfil</b></li>
      </ul>
      <Folha lado="e" /><Folha lado="d" />
    </div>
  </section>

export const NaoVe = () => <section className="dv-chaves-naove" aria-label="Quem tem o link não vê">
  <Moldura desenho={CAIXA} />
  <Nome>Não vê</Nome>
  <div className="dv-chaves-janela">
    <span className="dv-oculto">Anotações e Histórico</span>
    <span aria-hidden><Folha lado="e" texto="Anotações" /><Folha lado="d" texto="Histórico" /></span>
    <span className="dv-chaves-fecho" aria-hidden><ParafusoForte tipo="fenda" tamanho={14} giro={90} /><ParafusoForte tipo="fenda" tamanho={14} giro={90} /></span>
  </div>
</section>
