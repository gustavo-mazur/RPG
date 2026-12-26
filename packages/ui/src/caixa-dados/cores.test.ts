import {diceColors} from '@rpg/schemas'
import {expect,it} from 'vitest'
import {CORES_DO_DADO,PALETA,corDosIcones,tintasDe} from './cores'
import {lugares,rotulos} from './lugares'

const luz=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
const contraste=(a:string,b:string)=>{const [x,y]=[luz(a),luz(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)}

it('são oito cores diferentes, e as de origem continuam iguais',()=>{
  expect(new Set(Object.values(PALETA)).size).toBe(8)
  expect(tintasDe('amarelo')).toBe(CORES_DO_DADO)
  expect([corDosIcones('circuito'),corDosIcones('astrolabio')]).toEqual([CORES_DO_DADO.corpo,'#FF51C8'])
})
it.each(diceColors)('no dado %s o número se lê no corpo e na face que venceu',cor=>{
  const t=tintasDe(cor)
  expect(contraste(t.corpo,t.gravacao)).toBeGreaterThan(5);expect(contraste(t.realce,t.gravacao)).toBeGreaterThan(5)
  expect(luz(t.fora)).toBeLessThan(luz(t.corpo))
})
it('de 1 a 12 pessoas, cada lugar fica dentro da caixa e longe dos outros',()=>{
  for(let n=1;n<=12;n++){
    const l=lugares(n)
    expect(l).toHaveLength(n)
    l.forEach((a,i)=>{
      expect(Math.hypot(a.x,a.z)+a.raio).toBeLessThan(1+1e-9)
      l.forEach((b,k)=>{if(k>i)expect(Math.hypot(a.x-b.x,a.z-b.z)).toBeGreaterThan(a.raio+b.raio)})
    })
    const t=rotulos(545/262,n)
    t.forEach((a,i)=>{
      expect(a.esquerda-a.largura/2).toBeGreaterThanOrEqual(0);expect(a.esquerda+a.largura/2).toBeLessThanOrEqual(100)
      expect(a.topo).toBeGreaterThan(4);expect(a.topo).toBeLessThan(96)
      t.forEach((b,k)=>{if(k>i&&Math.abs(a.topo-b.topo)<8)expect(Math.abs(a.esquerda-b.esquerda)).toBeGreaterThanOrEqual((a.largura+b.largura)/2)})
    })
  }
})
