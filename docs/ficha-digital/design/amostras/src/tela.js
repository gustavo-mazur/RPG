// Tela Jogar comum às três amostras: conteúdo e posição vêm do wireframe. Cada direção entrega as peças.
import { icone, naipe, dado, sinal, circulo } from './escrita.js'

export const S = { man: 'absorver', mao: [], pv: 17, pe: 5, so: 0, res: 'Sucesso', teste: null, efeito: null, recibo: '', parado: matchMedia('(prefers-reduced-motion: reduce)').matches }
export const MAX = { pv: 17, pe: 6, so: 3 }
export const MAN = [
  { id: 'absorver', nome: 'Absorver', pe: 2, texto: 'Puxa para si o que atinge um aliado próximo.', dados: ['Pessoal', 'Ação padrão'] },
  { id: 'peso', nome: 'Peso morto', pe: 3, texto: 'O ar em volta do alvo fica pesado e lento.', dados: ['1d6 de dano', 'Curto (6 m)', 'Ação padrão'] },
  { id: 'bocejo', nome: 'Bocejo', pe: 1, texto: 'Uma onda de desinteresse passa pela sala.', dados: ['Médio (10 m)', 'Ação completa'] },
]
const ATR = [['For', 'Força', 2, 4, 7], ['Des', 'Destreza', 1, 0, 11], ['Vig', 'Vigor', 3, 6, 13], ['Cog', 'Cognição', 1, 0, 14], ['Brio', 'Brio', 2, 4, 3], ['Ser', 'Ser', 2, 4, 8]]
const ATQ = [['Desarmado', 'Dano a definir', 'punho', 'Luta'], ['Machadinha', '1d6 + 2 cortante', 'machadinha', 'Luta'], ['Esquivar', 'Reflexos, defesa ativa', 'esquivar', 'Reflexos'], ['Bloquear', 'Resistência, defesa ativa', 'bloquear', 'Resistência']]
const HAB = [
  ['Guardião', 'defesa', 'Reação, ou 1 PE', 'Você se coloca na frente de um aliado que sofrerá um ataque para receber o ataque no lugar dele.', 'Usar'],
  ['Artes Marciais', 'combate', 'Sem custo, uma vez por turno', 'No ataque desarmado, dois golpes contra o mesmo alvo com um único teste, sem o menor dado de perícia.', 'Usar'],
  ['Domínio Aprimorado', 'introspeccao', 'Sempre ativa', 'Ensina 2 efeitos de Essência. Com ela, o recruta conhece 7 efeitos.', 'Ajuste'],
]
const PER = [['Luta', 'For', 2, 0], ['Resistência', 'Vig', 2, 0], ['Reflexos', 'Des', 1, 0], ['Percepção', 'Brio', 1, -2], ['Determinação', 'Brio', 1, 0], ['Conjuração', 'Ser', 1, 0], ['Misticismo', 'Ser', 1, 0], ['Atletismo', 'For', 1, 0]]
const CARTAS = [['superacao', 'Superação', 'espadas'], ['intensificar', 'Intensificar', 'espadas'], ['erosao', 'Erosão', 'paus'], ['aceleracao', 'Aceleração', 'ouros']]
const ABAS = [['jogar', 'Jogar'], ['personagem', 'Personagem'], ['essencia', 'Essência'], ['mochila', 'Mochila'], ['perfil', 'Perfil'], ['anotacoes', 'Anotações']]

const dadosDe = p => [ATR.find(a => a[0] === p[1])[3], ...(p[2] === 2 ? [4, 6] : [4, 4])].filter(Boolean)
export const custo = () => MAN.find(m => m.id === S.man).pe + S.mao.length
const paga = () => (S.res === 'Interrupção' ? Math.ceil(custo() / 2) : custo())
const comSinal = n => (n < 0 ? '−' + -n : '+' + n)

const bt = (acao, dentro, classe = '', mais = '') => `<button type="button" data-do="${acao}" class="${classe}" ${mais}>${dentro}</button>`

function topo() {
  return `<header class="topo"><div class="t-esq"><a href="#">${icone('voltar', 16)}Fichas</a><span>${icone('salvo', 15)}Salvo</span><b class="pend">1 pendência</b></div>
  <nav aria-label="Partes da ficha">${ABAS.map(([i, n]) => `<a href="#" ${i === 'jogar' ? 'aria-current="page"' : ''}>${icone(i, 20)}<span>${n}</span></a>`).join('')}</nav>
  <div class="t-dir"><span class="off">${icone('desfazer', 16)}Desfazer</span><a href="#">${icone('historico', 16)}Histórico</a><a href="#">${icone('compartilhar', 16)}Compartilhar</a><a href="#" class="anotar">Anotar</a></div></header>`
}
function recurso(D, k, nome) {
  const v = S[k], m = MAX[k]
  return `<div class="rec r-${k}"><div class="r-topo">${icone(k, 24)}<span class="r-nome">${nome}</span><b>${v}</b><span class="r-max">de ${m}</span>
  ${bt(`muda:${k}:-1`, icone('menos', 16), 'pm', `aria-label="Diminuir ${nome}"`)}${bt(`muda:${k}:1`, icone('mais', 16), 'pm', `aria-label="Aumentar ${nome}"`)}</div><div class="r-arte" aria-hidden="true">${D.recurso(k, v, m)}</div></div>`
}
function lado(D) {
  return `<aside class="lado"><div class="retrato">${D.retrato()}</div>
  <div class="quem"><h1>Nivaldo Epaminondas</h1><p>Recruta, nível 1</p></div><div class="def">${D.defesa()}<b>16</b><span>Defesa</span></div>
  <div class="atrs">${ATR.map(([s, n, v, d, g]) => `<div class="atr" title="${n}">${sinal(g, 20, 2.2)}<span>${s}</span><small>${d ? 'd' + d : '—'}</small><b>${v}</b></div>`).join('')}</div>
  <div class="recs">${recurso(D, 'pv', 'PV')}${recurso(D, 'pe', 'PE')}${recurso(D, 'so', 'Sobrecarga')}</div></aside>`
}
const manif = D => m => {
  const sel = S.man === m.id
  return bt('man:' + m.id, `<span class="m-arte">${D.manArte(m, sel)}</span><span class="m-corpo"><b>${m.nome}</b><span>${m.texto}</span><span class="m-dados">${m.dados.map(d => `<i>${d}</i>`).join('')}</span></span><span class="m-custo"><b>${m.pe}</b>PE</span>`, 'man' + (sel ? ' sel' : ''), `aria-pressed="${sel}"`)
}
function meio() {
  return `<div class="blocos"><div class="col"><section><h2>Atacar e reagir</h2><div class="atq">${ATQ.map(([n, t, i, p], k) => bt('teste:' + p + ':' + n, `${icone(i, 32)}<span><b>${n}</b><small>${t}</small></span>`, k > 1 ? 'reage' : 'ataca')).join('')}</div></section>
  <section class="rodada"><div class="tit"><h2>Rodada 1</h2><button type="button">Nova rodada</button><button type="button">Nova cena</button></div>
  <div class="cond">${sinal(2, 26, 2.4)}<b>Tonto</b><span>Percepção −2</span><small>2 rodadas</small></div><button type="button" class="nova">${icone('mais', 14)}Condição</button></section></div>
  <section class="habs"><h2>Habilidades</h2>${HAB.map(([n, a, q, t, u]) => `<article class="hab h-${a}"><span class="h-marca">${icone(a, 26)}</span><div><b>${n}</b><small>${q}</small><p>${t}</p></div><button type="button" aria-label="${u} ${n}">${u}</button></article>`).join('')}</section>
  <section class="testar"><div class="tit"><h2>Testar</h2><button type="button">Ver todas</button><input type="search" aria-label="Buscar perícia" placeholder="Buscar perícia"></div>
  <div class="pers">${PER.map(p => bt('teste:' + p[0], `<span class="grau g${p[2]}" role="img" aria-label="Grau ${p[2]}"></span><b>${p[0]}</b>${p[3] ? `<em>${comSinal(p[3])}</em>` : ''}<small>${p[1]}</small><span class="dds">${dadosDe(p).map(f => dado(f)).join('')}</span>`, 'per' + (S.teste?.per === p[0] ? ' sel' : ''))).join('')}</div></section></div>`
}
const carta = D => ([id, nome, np], i) => {
  const t = (i / (CARTAS.length - 1)) * 2 - 1, sel = S.mao.includes(id)
  return `<span class="vaga" style="--g:${(t * 6).toFixed(1)}deg;--y:${(t * t * 8).toFixed(1)}px">${bt('carta:' + id, `<span class="c-ind"><b>1</b><small>PE</small>${naipe(np, 18)}</span><b class="c-nome">${nome}</b><span class="c-arte">${D.cartaArte(np)}${naipe(np, 64)}</span><span class="c-texto">Texto da carta escrito pelo jogador.</span>`, `carta n-${np}${sel ? ' sel' : ''}`, `aria-pressed="${sel}"`)}</span>`
}
function direita() {
  if (S.teste) {
    const t = S.teste
    return `<div class="conj teste"><p class="somas"><b>${t.nome}</b></p><div class="saiu">${t.dados.map(d => `<span class="${d.fica ? 'fica' : ''}">${dado(d.f, 30)}<b>${d.v}</b></span>`).join('')}</div>
    <p class="dica">Ficam o d20 e o maior dos outros${t.bonus ? `, com ${comSinal(t.bonus)} de Tonto` : ''}.</p><div class="fim"><p class="total" role="status">Total <b>${t.total}</b></p>${bt('volta', 'Voltar à conjuração', 'forte')}</div></div>`
  }
  const c = custo(), p = paga(), ok = c <= S.pe
  return `<div class="conj"><p class="somas"><span><b>${MAN.find(m => m.id === S.man).nome}</b> ${MAN.find(m => m.id === S.man).pe}</span>${S.mao.map(id => { const x = CARTAS.find(k => k[0] === id); return `<span>${naipe(x[2], 13)}${x[1]} +1</span>` }).join('')}</p>
  <p class="dica" role="status">${S.recibo || `DT ${10 + c}. Superar ou alcançar.`} ${bt('teste:Conjuração', 'Rolar Conjuração', 'lk')}</p>
  <div class="seg" role="group" aria-label="Resultado da conjuração">${['Sucesso', 'Falha', 'Interrupção'].map(r => bt('res:' + r, r, S.res === r ? 'sel' : '', `aria-pressed="${S.res === r}"`)).join('')}</div>
  <div class="fim"><p>${ok ? `PE ${S.pe} para ${S.pe - p}` : `Faltam ${c - S.pe} PE`}</p>${bt('conjurar', `Conjurar por ${p} PE`, 'forte', ok ? '' : 'disabled')}</div></div>`
}
const barra = D => `<footer class="amostra"><b>Amostra</b>${[['a', 'A. Relicário'], ['b', 'B. Vitral'], ['c', 'C. Risco']].map(([l, n]) => `<a href="${l}.html" ${D.letra === l ? 'aria-current="page"' : ''}>${n}</a>`).join('')}<span>Clique em manifestações, cartas, perícias e em Conjurar</span>${bt('parar', S.parado ? 'Ligar movimento' : 'Parar movimento')}</footer>`

let D
export function render() {
  const foco = document.activeElement?.dataset?.do
  document.body.classList.toggle('parado', S.parado)
  document.getElementById('app').innerHTML = `${topo()}<main>${lado(D)}<div class="mesa"><section class="mans" aria-label="Manifestações">${MAN.map(manif(D)).join('')}</section>${meio()}
  <section class="faixa"><div class="leque">${CARTAS.map(carta(D)).join('')}</div><div class="rito ${S.efeito ? 'fez-' + { Sucesso: 'sucesso', Falha: 'falha', Interrupção: 'interrupcao' }[S.efeito.res] : ''}" aria-hidden="true">${D.rito(custo())}</div>${direita()}</section></div></main>${barra(D)}`
  if (foco) document.querySelector(`[data-do="${CSS.escape(foco)}"]`)?.focus()
}
const sorteia = f => 1 + Math.floor(Math.random() * f)
const FAZ = {
  man: id => { S.man = id; S.teste = S.efeito = null; S.recibo = '' },
  carta: id => { S.mao = S.mao.includes(id) ? S.mao.filter(x => x !== id) : [...S.mao, id]; S.teste = S.efeito = null; S.recibo = '' },
  res: r => { S.res = r; S.efeito = null; S.recibo = '' },
  muda: (k, n) => { S[k] = Math.max(0, Math.min(k === 'so' ? MAX.so + 3 : MAX[k], S[k] + +n)) },
  parar: () => { S.parado = !S.parado },
  volta: () => { S.teste = null },
  teste: (per, nome) => {
    const p = PER.find(x => x[0] === per), dados = [20, ...dadosDe(p)].map(f => ({ f, v: sorteia(f) }))
    const maior = dados.slice(1).reduce((a, b) => (b.v > a.v ? b : a)); dados[0].fica = maior.fica = true
    S.efeito = null; S.teste = { per, nome: nome || per, dados, bonus: p[3], total: dados[0].v + maior.v + p[3], t0: performance.now() }
  },
  conjurar: () => {
    const p = paga(); S.pe -= p; S.efeito = { res: S.res, custo: custo(), t0: performance.now() }
    S.recibo = { Sucesso: 'Conjurou', Falha: 'Falhou', Interrupção: 'Foi interrompida' }[S.res] + `. Gastou ${p} PE.`
  },
}
export function inicia(direcao) {
  D = direcao; document.documentElement.dataset.direcao = D.letra
  document.addEventListener('click', e => {
    if (e.target.closest('a[href="#"]')) e.preventDefault()
    const b = e.target.closest('[data-do]'); if (!b) return
    const [f, ...p] = b.dataset.do.split(':'); FAZ[f](...p); render()
  })
  render(); D.cena?.()
}
export { circulo }
