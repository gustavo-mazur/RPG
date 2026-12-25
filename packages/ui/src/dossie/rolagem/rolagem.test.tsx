import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AlvoDaRolagem, CustoDaRolagem, DadoDaRolagem, UltimasRolagens } from '.'
import { PlacaDoResultado } from './PlacaDoResultado'

const nada = () => {}

describe('painel de rolagem', () => {
  it('o valor calculado não tem menos nem mais', () => {
    expect(renderToStaticMarkup(<AlvoDaRolagem titulo="DT" valor={13} />)).not.toContain('<button')
    const solto = renderToStaticMarkup(<AlvoDaRolagem titulo="Defesa do alvo" valor={null} aoMudar={nada} />)
    expect(solto).toContain('Aumentar: Defesa do alvo')
    expect(solto).toContain('placeholder="?"')
  })
  it('a ficha só diz se conta depois de o dado parar', () => {
    const antes = renderToStaticMarkup(<DadoDaRolagem faces={6} origem="Perícia" valor={null} mantido />)
    expect(antes).not.toContain('Mantido')
    const depois = renderToStaticMarkup(<DadoDaRolagem faces={6} origem="Perícia" valor={5} mantido={false} aoTrocar={nada} aoRerrolar={nada} custoDeRerrolar="+1 Sobrecarga" />)
    expect(depois).toContain('aria-pressed="false"')
    expect(depois).toContain('Rerrolar o d6, Perícia, +1 Sobrecarga')
  })
  it('enquanto os dados correm há como pular e não há resultado', () => {
    const html = renderToStaticMarkup(<PlacaDoResultado resultado={null} rolando espera="" aoPular={nada} />)
    expect(html).toContain('Pular')
    expect(html).not.toContain('<strong')
  })
  it('a falta ganha do aviso de excesso, e o lugar da frase existe sempre', () => {
    const custo = (falta?: string, excesso = 0) => renderToStaticMarkup(<CustoDaRolagem total={2} pe={{ antes: 1, depois: null }} sobrecarga={{ antes: 3, depois: 4, excesso }} falta={falta} />)
    expect(custo('Falta 1 PE', 1)).not.toContain('acima do limite')
    expect(custo(undefined, 1)).toContain('Sobrecarga 1 acima do limite')
    expect(custo()).toContain('dv-rolagem-falta')
  })
  it('as últimas rolagens guardam o lugar das que faltam', () => {
    expect(renderToStaticMarkup(<UltimasRolagens itens={[{ id: 1, formula: '1d6', total: 4 }]} />).match(/<li/g)).toHaveLength(3)
  })
})
