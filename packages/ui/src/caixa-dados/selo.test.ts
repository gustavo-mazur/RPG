import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {expect,it} from 'vitest'
import {CaixaDeDados} from './CaixaDeDados'
import {CORES_DO_DADO} from './cores'
import {MOTIVO_PADRAO,pesosDe,selo,type Conjuracao} from './selo'

const desenho=(custo:number,c:Conjuracao,motivo=MOTIVO_PADRAO)=>selo({custo,motivo,inscricao:'Nivaldo Epaminondas',pesos:pesosDe(c)})
const doAnel=(custo:number,c:Conjuracao)=>desenho(custo,c).filter(t=>/^M\S+ \S+L.*A(100\.5|101\.5) /.test(t.d))
const custos=Array.from({length:12},(_,i)=>i+1)

it('o anel tem um segmento por PE do custo',()=>{
  for(const n of custos)expect(doAnel(n,'pronto')).toHaveLength(n)
})
it('cada estado tem um desenho próprio em todos os custos',()=>{
  for(const n of custos){
    const formas=(['pronto','sucesso','falha','interrupcao'] as const).map(c=>JSON.stringify(desenho(n,c).map(({d,em})=>[d,em])))
    expect(new Set(formas).size).toBe(4)
  }
})
it('o motivo do personagem entra no centro',()=>{
  expect(desenho(3,'pronto','M1 1L5 5').at(-1)?.d).toBe('M1 1L5 5')
  expect(desenho(3,'pronto').some(t=>t.d.includes('NaN'))).toBe(false)
})
it('o Astrolábio também mostra a gema e os dois aros sem WebGL',()=>{
  const html=renderToStaticMarkup(createElement(CaixaDeDados,{conjunto:'astrolabio',lance:{id:1,dados:[{faces:8,valor:7,mantido:true}]}}))
  expect(html.match(/<ellipse/g)).toHaveLength(2)
  expect(html).not.toContain(CORES_DO_DADO.corpo)
})
it('antes do 3D a caixa sai em SVG, com os dados e o selo',()=>{
  const html=renderToStaticMarkup(createElement(CaixaDeDados,{custo:4,lance:{id:1,dados:[{faces:20,valor:17,mantido:true},{faces:6,valor:2,mantido:false}]}}))
  expect(html).toContain('<svg')
  expect(html).toContain(MOTIVO_PADRAO)
  expect(html).toContain(CORES_DO_DADO.corpo)
  expect(html).toContain(CORES_DO_DADO.fora)
})
