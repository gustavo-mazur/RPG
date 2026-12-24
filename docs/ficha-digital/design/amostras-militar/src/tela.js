// Tela Jogar nas três dosagens. A posição e o conteúdo vêm do wireframe; o texto da ficha vem das regras.
import { icone, naipe, dado } from '../../amostras/src/escrita.js'
import { lacre, inscricao, sinal } from './lacre.js'
import * as P from './pecas.js'

export const DOSE = +document.documentElement.dataset.dose
export const S = { man: 'absorver', mao: [], pv: 17, pe: 5, so: 2, res: 'Sucesso', teste: null, efeito: null, conds: 1, rodada: 1, parado: matchMedia('(prefers-reduced-motion: reduce)').matches }
const MAX = { pv: 17, pe: 6, so: 3 }
export const MAN = [
  { id: 'absorver', nome: 'Absorver', pe: 2, texto: 'Puxa para si o que atinge um aliado próximo.', campos: [['Alcance', 'Pessoal'], ['Tempo', 'Ação padrão']] },
  { id: 'peso', nome: 'Peso morto', pe: 3, texto: 'O ar em volta do alvo fica pesado e lento.', campos: [['Alcance', 'Curto (6 m)'], ['Tempo', 'Ação padrão'], ['Dano', '1d6']] },
  { id: 'bocejo', nome: 'Bocejo', pe: 1, texto: 'Uma onda de desinteresse passa pela sala.', campos: [['Alcance', 'Médio (10 m)'], ['Tempo', 'Ação completa']] },
]
const ATR = [['For', 'Força', 2, 4, 'o'], ['Des', 'Destreza', 1, 0, 'e'], ['Vig', 'Vigor', 3, 6, 'w'], ['Cog', 'Cognição', 1, 0, 'y'], ['Brio', 'Brio', 2, 4, 'g'], ['Ser', 'Ser', 2, 4, 's']]
const ATQ = [['Desarmado', 'Dano a definir', 'punho', 'Luta'], ['Machadinha', '1d6 + 2 cortante', 'machadinha', 'Luta'], ['Esquivar', 'Reflexos, defesa ativa', 'esquivar', 'Reflexos'], ['Bloquear', 'Resistência, defesa ativa', 'bloquear', 'Resistência']]
const HAB = [
  ['Guardião', 'defesa', 'Reação, ou 1 PE', 'Você se coloca na frente de um aliado que sofrerá um ataque para receber o ataque no lugar dele.', 'Usar', 'Defesa'],
  ['Artes Marciais', 'combate', 'Sem custo, uma vez por turno', 'No ataque desarmado, dois golpes contra o mesmo alvo com um único teste, sem o menor dado de perícia.', 'Usar', 'Combate'],
  ['Domínio Aprimorado', 'introspeccao', 'Sempre ativa', 'Ensina 2 efeitos de Essência. Com ela, o recruta conhece 7 efeitos.', 'Ajuste', 'Introspecção'],
]
const PER = [['Luta', 'For', 2], ['Resistência', 'Vig', 2], ['Reflexos', 'Des', 1], ['Percepção', 'Brio', 1], ['Determinação', 'Brio', 1], ['Conjuração', 'Ser', 1], ['Misticismo', 'Ser', 1], ['Atletismo', 'For', 1]]
const CARTAS = [['superacao', 'Superação', 'espadas'], ['intensificar', 'Intensificar', 'espadas'], ['erosao', 'Erosão', 'paus'], ['aceleracao', 'Aceleração', 'ouros']]
const ABAS = [['jogar', 'Jogar'], ['personagem', 'Personagem'], ['essencia', 'Essência'], ['mochila', 'Mochila'], ['perfil', 'Perfil'], ['anotacoes', 'Anotações']]

const atual = () => MAN.find(m => m.id === S.man)
export const custo = () => atual().pe + S.mao.length
const paga = () => (S.res === 'Interrupção' ? Math.ceil(custo() / 2) : custo())
const ajuste = p => (p === 'Percepção' && S.conds ? -2 : 0)
const dadosDe = p => [ATR.find(a => a[0] === p[1])[3], ...(p[2] === 2 ? [4, 6] : [4, 4])].filter(Boolean)
const bt = (acao, dentro, classe = '', mais = '') => `<button type="button" data-do="${acao}" class="${classe}" ${mais}>${dentro}</button>`
const campo = (r, v, classe = '') => `<span class="campo ${classe}"><small>${r}</small><b>${v}</b></span>`

const topo = () => `<header class="topo"><div class="t-esq"><a href="#">${icone('voltar', 16)}Fichas</a><span>${icone('salvo', 15)}Salvo</span><b class="pend">1 pendência</b></div>
  <nav aria-label="Folhas da ficha">${ABAS.map(([i, n], k) => `<a href="#" ${i === 'jogar' ? 'aria-current="page"' : ''}>${icone(i, 20)}<span>${n}</span><small aria-hidden="true">${k + 1}</small></a>`).join('')}</nav>
  <div class="t-dir"><span class="off">${icone('desfazer', 16)}Desfazer</span><a href="#">${icone('historico', 16)}Histórico</a><a href="#">${icone('compartilhar', 16)}Compartilhar</a><a href="#" class="anotar">Anotar</a></div></header>`

const recurso = (k, nome) => `<div class="rec r-${k} ${k === 'so' && S.so > MAX.so ? 'rompeu' : ''}"><div class="r-topo">${icone(k, 24)}<span class="r-nome">${nome}</span><b>${S[k]}</b><span class="r-max">de ${MAX[k]}</span>${bt(`muda:${k}:-1`, icone('menos', 16), 'pm', `aria-label="Diminuir ${nome}"`)}${bt(`muda:${k}:1`, icone('mais', 16), 'pm', `aria-label="Aumentar ${nome}"`)}</div><div class="r-arte" aria-hidden="true">${P.recurso(k, S[k], MAX[k])}</div></div>`
const lado = () => `<aside class="lado"><div class="retrato">${P.retrato()}</div>
  <div class="quem"><i class="furo"></i><b class="ecee">ECEE</b><h1>Nivaldo Epaminondas</h1><div class="def">${P.defesa()}<b>16</b><span>Defesa</span></div>
  <div class="posto">${campo('Patente', 'Recruta')}${campo('Nível', '1')}<span class="desig">${P.insignia()}<span class="campo"><small>Esquadrão</small><b>Sem designação</b></span></span></div>
  <p class="refletiva">Missão de Desígnio</p></div>
  <div class="atrs">${ATR.map(([s, n, v, d, g]) => `<div class="atr" title="${n}">${sinal(g, 22)}<span>${s}</span><small>${d ? 'd' + d : '—'}</small><b>${v}</b><i class="ent" aria-hidden="true">${'<u></u>'.repeat(v)}</i></div>`).join('')}</div>
  <div class="recs">${recurso('pv', 'PV')}${recurso('pe', 'PE')}${recurso('so', 'Sobrecarga')}</div></aside>`

const manif = m => {
  const sel = S.man === m.id
  return bt('man:' + m.id, `<span class="m-arte">${P.manArte(m, sel)}</span><span class="m-corpo"><span class="m-cab"><b>${m.nome}</b>${P.manFita(m)}</span><span class="m-txt">${m.texto}</span><span class="m-campos">${m.campos.map(c => campo(...c)).join('')}</span></span><span class="m-custo"><b>${m.pe}</b><small>PE</small></span>`, 'man' + (sel ? ' sel' : ''), `aria-pressed="${sel}"`)
}
const meio = () => `<div class="blocos"><div class="col"><section><h2>Atacar e reagir</h2><div class="atq">${ATQ.map(([n, t, i, p], k) => bt('teste:' + p + ':' + n, `<span class="a-ic">${icone(i, 36)}</span><span class="a-tx"><b>${n}</b><small>${t}</small></span>`, k > 1 ? 'reage' : 'ataca')).join('')}</div></section>
  <section class="rodada"><div class="tit"><h2>Rodada</h2><span class="rolete" role="status" aria-label="Rodada ${S.rodada}">${String(S.rodada).padStart(2, '0').split('').map(c => `<i>${c}</i>`).join('')}</span>${bt('rodada', 'Nova rodada')}<button type="button">Nova cena</button></div>
  <div class="conds">${S.conds ? `<div class="cond"><i class="furo"></i><b>Tonto</b><span>Percepção −2</span><small>${S.conds === 1 ? '2 rodadas' : '1 rodada'}</small></div>` : ''}<button type="button" class="nova">${icone('mais', 14)}Condição</button></div></section></div>
  <section class="habs"><h2>Habilidades</h2><div class="folha">${HAB.map(([n, a, q, t, u, an]) => `<article class="hab h-${a}"><span class="h-marca" title="${an}">${icone(a, 26)}</span><div><b>${n}</b><small>${q}</small><p>${t}</p></div><button type="button" aria-label="${u} ${n}">${u}</button></article>`).join('')}</div></section>
  <section class="testar"><div class="tit"><h2>Testar</h2><button type="button">Ver todas</button><input type="search" aria-label="Buscar perícia" placeholder="Buscar perícia"></div>
  <div class="folha pers">${PER.map(p => bt('teste:' + p[0], `<span class="grau g${p[2]}" role="img" aria-label="Grau ${p[2]}"><u></u><u></u></span><b>${p[0]}</b>${ajuste(p[0]) ? '<em>−2</em>' : ''}<small>${p[1]}</small><span class="dds">${dadosDe(p).map(f => dado(f)).join('')}</span>`, 'per' + (S.teste?.per === p[0] ? ' sel' : ''))).join('')}</div></section></div>`

const carta = ([id, nome, np], i) => {
  const t = (i / (CARTAS.length - 1)) * 2 - 1, sel = S.mao.includes(id)
  return `<span class="vaga" style="--g:${(t * 6).toFixed(1)}deg;--y:${(t * t * 8).toFixed(1)}px">${bt('carta:' + id, `<span class="c-ind"><b>1</b><small>PE</small>${naipe(np, 18)}</span><b class="c-nome">${nome}</b><span class="c-arte">${P.cartaArte(nome)}${naipe(np, 58)}</span><span class="c-texto">Texto da carta escrito pelo jogador.</span>${sel ? '<i class="furado"></i>' : ''}`, `carta n-${np}${sel ? ' sel' : ''}`, `aria-pressed="${sel}"`)}</span>`
}
const SAIU = { Sucesso: 'Conjurou', Falha: 'Falhou', Interrupção: 'Interrompida' }
function tira() {
  if (S.teste) {
    const t = S.teste
    return `<div class="conj teste"><div class="tira"><p class="tr-cab"><b>${t.nome}</b>${campo('Total', t.total, 'grande')}</p><div class="saiu">${t.dados.map(d => `<span class="${d.fica ? 'fica' : ''}">${dado(d.f, 28)}<b>${d.v}</b></span>`).join('')}</div>
    <p class="dica">Ficam o d20 e o maior dos outros${t.bonus ? ', com −2 de Tonto' : ''}.</p>${bt('volta', 'Voltar à conjuração', 'forte')}</div></div>`
  }
  const m = atual(), c = custo(), pg = paga(), e = S.efeito, ok = c <= S.pe
  return `<div class="conj"><div class="tira"><p class="tr-cab"><b>${m.nome}</b>${campo('DT', 10 + c, 'grande')}</p>
  <p class="conta"><span>Técnica ${m.pe}</span>${S.mao.map(i => { const x = CARTAS.find(k => k[0] === i); return `<span>${naipe(x[2], 12)}${x[1]} +1</span>` }).join('')}<b>${c} PE</b></p>
  <div class="seg" role="group" aria-label="Resultado da conjuração">${['Sucesso', 'Falha', 'Interrupção'].map(r => bt('res:' + r, r, S.res === r ? 'sel' : '', `aria-pressed="${S.res === r}"`)).join('')}</div>
  <p class="dica" role="status">${e ? `${SAIU[e.res]}. Gastou ${e.pago} PE. ` : ok ? `PE ${S.pe} para ${S.pe - pg}. ` : `Faltam ${c - S.pe} PE. `}${bt('teste:Conjuração', 'Rolar Conjuração', 'lk')}</p>
  ${bt('conjurar', `Conjurar por ${pg} PE`, 'forte', ok ? '' : 'disabled')}</div></div>`
}
const barra = () => `<footer class="amostra"><b>Amostra</b>${['1. Relicário lacrado', '2. Equilíbrio', '3. Dossiê vivo'].map((n, i) => `<a href="${i + 1}.html" ${DOSE === i + 1 ? 'aria-current="page"' : ''}>${n}</a>`).join('')}<span>Clique em manifestações, cartas, perícias e Conjurar. Passe a Sobrecarga de 3</span>${bt('parar', S.parado ? 'Ligar movimento' : 'Parar movimento')}</footer>`

export function render() {
  const foco = document.activeElement?.dataset?.do
  document.body.classList.toggle('parado', S.parado)
  document.getElementById('app').innerHTML = `${topo()}<main>${lado()}<div class="mesa"><section class="mans" aria-label="Manifestações">${MAN.map(manif).join('')}</section>${meio()}
  <section class="faixa"><div class="leque">${CARTAS.map(carta).join('')}</div><div class="rito ${S.teste ? 'com-dados' : ''}" aria-hidden="true"><div class="r-3d"></div><div class="alt">${lacre({ man: S.man, nome: atual().nome, custo: S.efeito?.custo ?? custo() })}</div>${S.efeito ? P.carimbo(SAIU[S.efeito.res], 'c-' + S.efeito.res[0]) : inscricao(atual().nome, 15)}</div>${tira()}</section></div></main>${barra()}`
  if (foco) document.querySelector(`[data-do="${CSS.escape(foco)}"]`)?.focus()
}
const sorteia = f => { const v = new Uint32Array(1), lim = Math.floor(2 ** 32 / f) * f; do crypto.getRandomValues(v); while (v[0] >= lim); return 1 + (v[0] % f) }
const zera = () => { S.teste = S.efeito = null }
const FAZ = {
  man: id => { S.man = id; zera() }, res: r => { S.res = r; S.efeito = null }, volta: () => { S.teste = null }, parar: () => { S.parado = !S.parado },
  carta: id => { S.mao = S.mao.includes(id) ? S.mao.filter(x => x !== id) : [...S.mao, id]; zera() },
  muda: (k, n) => { S[k] = Math.max(0, Math.min(k === 'so' ? 6 : MAX[k], S[k] + +n)) },
  rodada: () => { S.rodada++; S.conds = S.conds === 1 ? 2 : 0 },
  teste: (per, nome) => {
    const p = PER.find(x => x[0] === per), dados = [20, ...dadosDe(p)].map(f => ({ f, v: sorteia(f) })), bonus = ajuste(per)
    const maior = dados.slice(1).reduce((a, b) => (b.v > a.v ? b : a)); dados[0].fica = maior.fica = true
    S.efeito = null; S.teste = { per, nome: nome || per, dados, bonus, total: dados[0].v + maior.v + bonus, t0: performance.now() }
  },
  conjurar: () => { const pago = paga(); S.efeito = { res: S.res, custo: custo(), pago, t0: performance.now() }; S.pe -= pago },
}
document.addEventListener('click', e => {
  if (e.target.closest('a[href="#"]')) e.preventDefault()
  const b = e.target.closest('[data-do]'); if (!b) return
  const [f, ...p] = b.dataset.do.split(':'); FAZ[f](...p); render()
})
