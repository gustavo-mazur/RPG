'use client'

import { CartaoDoPersonagem } from '@rpg/ui/src/dossie'
import { FOTOS } from './exemplosIdentidade'
import './galeriaMestre.css'

const nada = () => {}
const r = (valor: number, maximo: number) => ({ valor, maximo })

export const GaleriaMestre = () => <section id="mestre" className="gal-bloco">
  <h2>Painel do mestre, em 440 de largura</h2>
  <div className="gal-mestre">
    <CartaoDoPersonagem nome="Nivaldo Epaminondas" jogador="Duda" foto={FOTOS.comum} defesa={16} pv={r(17, 17)} pe={r(5, 6)} sobrecarga={r(0, 3)} aoAbrir={nada} />
    <CartaoDoPersonagem nome="Irene Salgado" jogador="Lia" foto={FOTOS.clara} defesa={13} pv={r(6, 14)} pe={r(4, 8)} sobrecarga={r(2, 4)} condicoes={['Sangrando']} aoAbrir={nada} />
    <CartaoDoPersonagem nome="Tomé Quadros" jogador="Rafa" foto={FOTOS.zoom} defesa={12} pv={r(0, 15)} pe={r(2, 5)} sobrecarga={r(4, 3)} critica condicoes={['Caído']} aoAbrir={nada} />
  </div>
</section>
