'use client'

import { Tecla } from '@rpg/ui/src/dossie/identidade/Tecla'
import { Coluna } from '@rpg/ui/src/dossie/distribuir/Coluna'

const nada = () => {}
// Os estados de baixo da folha 35, uma coluna de cada.
const ESTADOS = [
  { nome: 'Normal', valor: 2 },
  { nome: 'Mouse em cima', valor: 2, classe: 'gal-cima' },
  { nome: 'Somando', valor: 3, classe: 'gal-somando' },
  { nome: 'No máximo', valor: 3, motivo: 'No máximo' },
  { nome: 'No mínimo, sem dado', valor: 1, motivo: 'No mínimo' },
  { nome: 'Ligada à Sobrecarga', valor: 3, motivo: 'No máximo', ligada: true },
]

export const Estados = () => <div className="gal-distribuir-estados">
  {ESTADOS.map(({ nome, valor, classe = '', motivo = '', ligada = false }) => <figure key={nome} className={classe}>
    <ul className="dv-distribuir">
      <Coluna atributo="forca" valor={valor} dado={valor === 3 ? 6 : valor === 2 ? 4 : null} maximo={3} naSobrecarga={ligada} aoEscolherSobrecarga={nada}>
        <div className="dv-distribuir-teclas">
          <Tecla sinal="menos" rotulo="Tirar 1 de Força" disabled={valor <= 1} onClick={nada} />
          <Tecla sinal="mais" rotulo="Somar 1 em Força" disabled={valor >= 3} onClick={nada} />
        </div>
        <p className="dv-distribuir-motivo">{motivo}</p>
      </Coluna>
    </ul>
    <figcaption>{nome}</figcaption>
  </figure>)}
</div>
