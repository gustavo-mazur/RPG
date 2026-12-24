import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import {ALTO_CHASSI,desenhoDaCaixa} from './desenho'
import {enquadrar} from './enquadro'
import {CORES_DA_CAIXA} from './cores'

it('as cores da caixa são as dos tokens',()=>{
  const tokens=readFileSync(new URL('../dossie/tokens.css',import.meta.url),'utf8')
  for(const [nome,cor] of Object.entries(CORES_DA_CAIXA))expect(tokens.toLowerCase(),nome).toContain(`--dv-${nome}: ${cor};`)
})
it.each([['larga',545/262],['quadrada',1],['em pé',260/380]])('na caixa %s nada sai do chassi, e a trava não entra no espaço dos dados',(_,aspecto)=>{
  const {oval,arena}=enquadrar(aspecto)
  for(const {pontos,de} of desenhoDaCaixa(oval))for(const [x,z] of pontos){
    expect(Number.isFinite(x+z)).toBe(true)
    expect(Math.abs(x)).toBeLessThanOrEqual(oval.x+1e-6);expect(Math.abs(z)).toBeLessThanOrEqual(oval.z+1e-6)
    if(de>=ALTO_CHASSI)expect(Math.hypot(x/arena.x,z/arena.z)).toBeGreaterThan(.99)
  }
})
