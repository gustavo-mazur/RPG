# Guia do anime.js para a ficha

[Pesquisa de estilo](pesquisa-estilo.md) · [Pesquisa da ficha militar](pesquisa-ficha-militar.md) · [Passagem dos protótipos](../prototipos/HANDOFF.md) · [Design system](../../../DESIGN.md)

Escrito em 24/12/2026 para o **anime.js 5.1.0**, lendo a [documentação oficial](https://animejs.com/documentation), o [repositório](https://github.com/juliangarnier/anime) e o pacote npm.

**Como ler:** afirmação com link está na página ligada. **Medido** é teste feito agora, fora do repositório, com Chrome 159 sem janela, React 19.3.1 em `StrictMode` e TypeScript 5.9.3. **Proposta** é sugestão minha. O que ficou em aberto está [no fim](#o-que-não-foi-confirmado).

## Resumo

- A versão atual é a **5**, não a 4. Exemplos de v3 e v4 achados na internet podem falhar ou, pior, rodar diferente sem avisar.
- **O React desenha o estado final. O anime.js só anima a chegada até ele.** Assim a informação não espera, e movimento reduzido significa apenas não animar.
- Toda animação de componente nasce em um `createScope` e termina em `revert()`.
- O anime.js nunca anima uma propriedade que o React também escreve no `style`.
- Durações, curvas e hooks ficam em um lugar só: [`packages/ui/src/movimento/`](#7-padrão-recomendado-para-o-projeto) (proposta).

## 1. Versão, licença, importação e peso

| Item | Valor |
| --- | --- |
| Versão | [5.1.0](https://github.com/juliangarnier/anime/releases/tag/v5.1.0), de 16/12/2026. A [5.0.0](https://github.com/juliangarnier/anime/releases/tag/v5.0.0) saiu em 01/12/2026 |
| Licença | [MIT](https://github.com/juliangarnier/anime/blob/master/LICENSE.md) |
| Tipos | Incluídos no pacote. O `@types/animejs` do npm é só um aviso obsoleto; não instale |
| Three.js | Dependência opcional, [a partir da 0.150.0](https://animejs.com/documentation/adapters/threejs-adapter) |

A [página de instalação](https://animejs.com/documentation/getting-started/installation) usa `npm install animejs`. Neste repositório, com pnpm (proposta): `pnpm --filter @rpg/ui add animejs@~5.1.0`. O til evita receber uma 5.2 sem ler as notas, porque a própria 5.1.0 trouxe mudanças incompatíveis.

### Como importar

Há [duas formas](https://animejs.com/documentation/getting-started/module-imports): tudo por `animejs` ou por subcaminho. O adaptador do three.js só existe no subcaminho.

```ts
import { animate } from 'animejs/animation'
import { createTimeline } from 'animejs/timeline'
import { createScope } from 'animejs/scope'
import { stagger, cleanInlineStyles } from 'animejs/utils'
import { createDrawable } from 'animejs/svg'
import { createLayout } from 'animejs/layout'
import { spring } from 'animejs/easings/spring'
import 'animejs/adapters/three' // só no código da cena 3D
```

**Medido:** com empacotador, as duas formas dão o mesmo peso (31,5 e 31,6 KB). **Proposta:** usar subcaminhos, porque deixam visível no código o que cada tela carrega.

### Peso

**Medido** com esbuild 0.28, minificado, em KB de 1.000 bytes. As partes dividem o mesmo núcleo, então as linhas não se somam.

| O que entra | Minificado | gzip | brotli |
| --- | ---: | ---: | ---: |
| `waapi.animate` | 11,7 | 5,2 | 4,7 |
| `animate` | 36,5 | 14,6 | 13,3 |
| `animate` + `createScope` | 39,6 | 15,5 | 14,0 |
| Núcleo: `animate`, timeline, scope, stagger, spring e cubicBezier | 56,4 | 21,8 | 19,7 |
| Núcleo + `createDrawable` + `createAnimatable` | 59,2 | 22,8 | 20,6 |
| **O que as receitas usam: tudo acima + `createLayout`** | **87,0** | **31,6** | **28,4** |
| O mesmo + `createDraggable` | 108,6 | 37,5 | 33,7 |
| Biblioteca inteira | 136,7 | 48,2 | 42,9 |
| `animate` + adaptador three.js (sem o three) | 50,0 | 18,8 | 17,0 |

O site informa [4,7 KB para WAAPI e 13,6 KB para `animate`](https://animejs.com/documentation/web-animation-api/when-to-use-waapi), um pouco abaixo do que medi. O `createLayout` acrescenta cerca de 9 KB gzip. **Proposta:** carregá-lo só na tela que tem a mão de cartas.

## 2. Uso em React 19 e Next

### O que a documentação manda fazer

A página [Using with React](https://animejs.com/documentation/getting-started/using-with-react) combina `useEffect`, `createScope({ root })` e `scope.revert()` na limpeza. O escopo:

- limita os seletores aos [descendentes da raiz](https://animejs.com/documentation/scope/scope-parameters/root), e aceita a `ref` do React direto;
- [registra tudo que nasce dentro dele](https://animejs.com/documentation/scope/add-constructor-function): animações, timelines, arrastáveis e outros escopos;
- [desfaz tudo de uma vez](https://animejs.com/documentation/scope/scope-methods/revert), chamando também a função de limpeza que você devolver.

### `useEffect` ou `useLayoutEffect`

**Proposta:** `useLayoutEffect`. O React o executa [antes de o navegador pintar](https://react.dev/reference/react/useLayoutEffect), então o elemento já aparece no ponto de partida, sem piscar no estado final. O custo é bloquear a pintura, por isso o efeito só deve criar animações, sem trabalho pesado.

### Modo estrito

Em desenvolvimento, o React executa [um ciclo extra de montagem e limpeza](https://react.dev/reference/react/StrictMode). **Medido:** com `revert()` na limpeza, a sequência é monta, limpa, monta, e só a segunda animação fica ativa. Sem o `revert()`, nada desfaz a primeira.

### Componentes cliente no Next

- Efeitos e refs pedem [`'use client'`](https://nextjs.org/docs/app/api-reference/directives/use-client) no arquivo que serve de entrada para o cliente.
- **Medido:** importar `animejs` no servidor funciona. Chamar `createScope` com `mediaQueries` no servidor quebra, porque não há `matchMedia`. Crie o escopo sempre dentro do efeito.
- **Medido:** seis das oito receitas passaram em `next build --webpack` com Next 16.5.3, e o conteúdo saiu no HTML gerado no servidor.
- **Proposta:** não animar a primeira aparição da página. O HTML do servidor já está na tela, e animar a entrada depois faria o conteúdo saltar. As receitas usam `vez === 0` para isso.

### Quando o React redesenha o elemento animado

**Medido:**

| Situação | O que acontece |
| --- | --- |
| O React redesenha, mas o `style` dele não mudou | Nada. A animação segue |
| O React muda a **mesma** propriedade no meio da animação | O valor novo aparece por um quadro, e a animação escreve por cima. No fim fica o valor errado |
| O React muda a propriedade **depois** da animação | Vale o valor do React, até um `revert()` tardio devolver o valor antigo |
| O anime.js escreveu o texto e o React muda o texto | Vale o texto do React |
| O React remove o elemento | Ele some na hora. A saída precisa de [um hook de presença](#usepresencats) |

O segundo e o terceiro caso têm a mesma solução: **uma propriedade, um dono**.

- Posição de repouso: propriedades CSS `translate`, `rotate` e `scale`. É o que o [Tailwind 4 gera](https://tailwindcss.com/docs/upgrade-guide) nas classes `rotate-*`, `scale-*` e `translate-*`.
- Animação: `x`, `y`, `rotate` e `scale` do anime.js, que escrevem em `transform`. **Medido:** as duas camadas se somam sem conflito.
- Valor que muda com o jogo: variável CSS escrita pelo React (`--pv`), com o `transform` na folha de estilo. Ao terminar, [`cleanInlineStyles`](https://animejs.com/documentation/utilities/clean-inline-styles) tira o estilo da animação e devolve o controle ao CSS.

### Animações disparadas por evento

O caminho oficial é [registrar um método no escopo](https://animejs.com/documentation/scope/register-method-function) e chamar `scope.methods.nome()`. **Medido**, há dois cuidados:

- Cada chamada guarda mais uma animação no escopo até o `revert()`: 100 chamadas, 100 itens guardados. Para algo repetido o tempo todo, use [`createAnimatable`](https://animejs.com/documentation/animatable) ou uma animação guardada e reiniciada.
- Depois do `revert()` os métodos somem, e chamar um deles lança erro.

**Proposta:** preferir "o estado mudou, o efeito anima", com o `useMovimento` abaixo. Ele cria um escopo novo por mudança e não acumula.

## 3. O que cada parte faz e quando usar

### Usar no projeto

| Parte | Para que serve | Uso na ficha (proposta) |
| --- | --- | --- |
| [`animate`](https://animejs.com/documentation/animation) | Anima CSS, variáveis, atributos, SVG e objetos JavaScript | O padrão para efeitos curtos |
| [`createTimeline`](https://animejs.com/documentation/timeline) | Encadeia animações. [Posições](https://animejs.com/documentation/timeline/time-position) como `'<'` (fim da anterior), `'<<'` (início da anterior) e `'-=100'` | Carimbo e fita, que têm mais de um tempo |
| [`stagger`](https://animejs.com/documentation/utilities/stagger) | Distribui atrasos ou valores entre vários alvos | Traços do selo. Manter o total curto |
| [`spring`](https://animejs.com/documentation/easings/spring) | Curva de mola, com `bounce` e `duration` percebida. Ela [substitui o `duration`](https://animejs.com/documentation/easings/spring) da animação | Só objetos na mão do jogador, como cartas |
| [Curvas prontas](https://animejs.com/documentation/easings/built-in-eases), [`cubicBezier`](https://animejs.com/documentation/easings/cubic-bezier-easing), [`steps`](https://animejs.com/documentation/easings/steps-easing), [`linear`](https://animejs.com/documentation/easings/linear-easing), [`irregular`](https://animejs.com/documentation/easings/irregular-easing) | Definem o ritmo. As quatro últimas precisam ser importadas | `cubicBezier` nas curvas da casa |
| [`createDrawable`](https://animejs.com/documentation/svg/createdrawable) | Desenha o traço com `draw: '0 1'` | Selos arcanos e o visto da perícia |
| [`createLayout`](https://animejs.com/documentation/layout) | FLIP oficial: mede antes, mede depois e anima a diferença | Mão de cartas e listas que mudam de ordem |
| [`createAnimatable`](https://animejs.com/documentation/animatable) | Função reaproveitável para valores que mudam muito | Marcador que segue o ponteiro |
| [`createScope`](https://animejs.com/documentation/scope) | Raiz, padrões, consultas de mídia e limpeza | Sempre, dentro do `useMovimento` |

### Usar com motivo

| Parte | Para que serve | Quando |
| --- | --- | --- |
| [`waapi.animate`](https://animejs.com/documentation/web-animation-api/when-to-use-waapi) | Usa a API nativa do navegador. Menor, e pode rodar [fora da thread principal](https://animejs.com/documentation/web-animation-api/hardware-accelerated-animations) em `opacity`, `transform`, `translate`, `scale` e `rotate` | Se um efeito engasgar com a cena 3D ocupando a CPU |
| [`morphTo`](https://animejs.com/documentation/svg/morphto) | Transforma uma forma SVG em outra | Um selo que muda de estado |
| [`createMotionPath`](https://animejs.com/documentation/svg/createmotionpath) | Move um elemento por um caminho SVG | Um ponto de luz percorrendo o selo |
| [`splitText`](https://animejs.com/documentation/text/splittext) | Divide em linhas, palavras ou letras. Mantém [uma cópia acessível](https://animejs.com/documentation/text/splittext/textsplitter-settings/accessible) por padrão | Títulos decorativos. Ele troca o conteúdo do elemento, então o React não pode redesenhar aquele texto enquanto isso |
| [`scrambleText`](https://animejs.com/documentation/text/scrambletext) | Embaralha caracteres até revelar o texto | Só texto fixo do sistema. Veja o [risco de injeção](#acessibilidade-e-segurança) |
| [`createDraggable`](https://animejs.com/documentation/draggable) | Arrasto com limites, encaixe e soltura em mola | Só se arrastar cartas virar requisito. Precisa de alternativa por botão e teclado |
| [`onScroll`](https://animejs.com/documentation/events/onscroll) | Liga animações à rolagem | Evitar: as telas aprovadas cabem sem rolar |
| [`createTimer`](https://animejs.com/documentation/timer) | Relógio no mesmo ritmo das animações | Raro. Nunca para regra de jogo |

### Motor e utilitários

- O [`engine`](https://animejs.com/documentation/engine) tem [padrões globais](https://animejs.com/documentation/engine/engine-defaults), velocidade e pausa. **Proposta:** não mudar os padrões globais, e usar `defaults` no escopo.
- As animações [pausam com a aba escondida](https://animejs.com/documentation/engine/engine-parameters/pauseondocumenthidden) por padrão. Por isso nada importante pode depender de `onComplete`.
- **Medido:** em repouso o motor pede **zero** quadros por segundo. A regra de não ter animação contínua depende só de não usarmos `loop`.
- Utilitários úteis: [`utils.set`](https://animejs.com/documentation/utilities/set), [`utils.get`](https://animejs.com/documentation/utilities/get), [`utils.remove`](https://animejs.com/documentation/utilities/remove), [`utils.round`](https://animejs.com/documentation/utilities/round) e [`createSeededRandom`](https://animejs.com/documentation/utilities/createseededrandom), que repete o mesmo sorteio visual. Nenhum deles deve rolar dado de regra.
- Existe um [editor visual](https://animejs.com/documentation/editor) para desenvolvimento, em pacote separado. Não foi avaliado.

### Integração oficial com three.js

Existe. O [adaptador three.js](https://animejs.com/documentation/adapters/threejs-adapter) permite passar uma malha, câmera, luz ou material direto ao `animate`, com rotação em graus. **Medido:** compilou e funcionou com three 0.188.

```ts
import 'animejs/adapters/three'
import { animate } from 'animejs/animation'

animate(malha, { x: 10, rotateY: 180, opacity: 0.5, onRender: () => renderer.render(cena, camera) })
```

Cuidados:

- `opacity` só aparece com `material.transparent = true`, e materiais compartilhados mudam juntos ([armadilhas oficiais](https://animejs.com/documentation/adapters/threejs-adapter/threejs-adapter-common-gotchas)).
- O pacote `three` precisa ser [uma instância só](https://animejs.com/documentation/adapters/threejs-adapter/threejs-adapter-common-gotchas) no projeto.
- A documentação mostra como [entregar o motor ao laço do three.js](https://animejs.com/documentation/engine/engine-methods/update) com `engine.useDefaultMainLoop = false`. **Proposta: não fazer isso aqui.** A opção é global. Se o canvas dormir para economizar bateria, a interface inteira para junto. Desenhe a cena no `onRender` da animação, como acima.

## 4. Movimento reduzido

O jeito suportado é [`mediaQueries` no escopo](https://animejs.com/documentation/scope/scope-parameters/mediaqueries), lido em `self.matches`. O escopo se refaz sozinho quando a preferência muda. O exemplo oficial usa `duration: reduceMotion ? 0 : 1250`.

**Medido:** `duration: 0` sozinho não garante o estado final na hora.

| Caso com `duration: 0` | Resultado |
| --- | --- |
| Animação simples | Vai ao fim na hora |
| Com `delay` ou `stagger` | Ainda espera o atraso |
| Com `spring` | Anima do mesmo jeito, porque a mola ignora a duração |
| `.complete()` logo após criar | Vai ao fim na hora, mesmo com atraso |

**Proposta:** com movimento reduzido, não criar a animação. Como o React já desenhou o estado final, não falta nada. O `useMovimento` faz isso, e aceita uma função `reduzido` para quem precisa concluir algo, como remover uma etiqueta.

- O bloco `prefers-reduced-motion` de `apps/web/app/design.css` **não** para o anime.js. **Medido:** `transition: none` e `animation: none` não afetam `animate` nem `waapi.animate`.
- Verifiquei no código do pacote que a biblioteca não consulta a preferência por conta própria.
- **Medido:** se a pessoa ligar a preferência no meio de um efeito, tudo vai ao estado final. Ao desligar, o último efeito toca de novo uma vez. É raro e inofensivo.

## 5. Receitas

**Todas as oito receitas e os cinco arquivos de apoio foram compilados** com `tsc` em modo estrito e `noUncheckedIndexedAccess`, sem erros, e executados no Chrome com e sem movimento reduzido. Os blocos abaixo são cópia dos arquivos testados. A aparência final não foi avaliada: tamanhos, ângulos e tempos são ponto de partida.

| Receita | Compilada | Testes no navegador |
| --- | :---: | --- |
| Carimbo | Sim | Fim correto, reduzido, troca de preferência no meio |
| Selo | Sim | Fim correto, reduzido, troca de preferência no meio |
| Pontos de vida | Sim | Fim correto, reduzido, quatro mudanças seguidas |
| Fita de Sobrecarga | Sim | Fim correto, reduzido, desfazer no meio |
| Lista de perícias | Sim | Marcador, seleção e reduzido |
| Mão de cartas | Sim | Levantar, ordenar, jogar, interromper e reduzido |
| Folha do dossiê | Sim | Fim correto e reduzido |
| Condições | Sim | Entrada, saída, voltar no meio da saída e reduzido |

### Arquivos de apoio

#### `tempos.ts`

```ts
import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { spring } from 'animejs/easings/spring'

/** Durações em milissegundos. */
export const TEMPO = {
  toque: 120,
  curto: 180,
  medio: 280,
  longo: 420,
  tracado: 700,
} as const

/** Intervalo entre itens de um mesmo grupo. */
export const PASSO = { curto: 30, medio: 60 } as const

export const CURVA = {
  assentar: cubicBezier(0.2, 0.8, 0.2, 1),
  bater: cubicBezier(0.7, 0, 1, 0.6),
  sair: cubicBezier(0.4, 0, 1, 1),
  /** A mola define a própria duração e ignora `duration`. */
  carta: spring({ bounce: 0.2, duration: 260 }),
} as const

export const PADRAO = { duration: TEMPO.curto, ease: CURVA.assentar } as const
export const CONSULTA_REDUZIR = '(prefers-reduced-motion: reduce)'
```

#### `useMovimento.ts`

```ts
'use client'

import { createScope, type Scope } from 'animejs/scope'
import { useLayoutEffect, type DependencyList, type RefObject } from 'react'
import { CONSULTA_REDUZIR, PADRAO } from './tempos'

type Limpeza = () => void
type Raiz = RefObject<HTMLElement | SVGSVGElement | null>

/**
 * Cria as animações de um componente e as desfaz na limpeza.
 * Com movimento reduzido, `montar` não roda: vale o estado que o React desenhou.
 */
export function useMovimento(
  raiz: Raiz,
  montar: (escopo: Scope) => void | Limpeza,
  deps: DependencyList,
  reduzido?: () => void,
) {
  useLayoutEffect(() => {
    if (!raiz.current) return
    const escopo = createScope({
      root: raiz,
      defaults: PADRAO,
      mediaQueries: { reduzir: CONSULTA_REDUZIR },
    }).add(self => {
      if (!self) return
      if (self.matches.reduzir) return void reduzido?.()
      return montar(self)
    })
    return () => { escopo.revert() }
    // `montar` é recriada a cada render; quem chama declara as dependências.
  }, deps)
}
```

#### `useMudou.ts`

Diz se o valor mudou desde a primeira tela e qual era o anterior.

```ts
'use client'

import { useState } from 'react'

/** Par anterior/atual de um valor, calculado no render. `vez` cresce a cada mudança. */
export function useMudou<T>(valor: T) {
  const [estado, setEstado] = useState({ anterior: valor, atual: valor, vez: 0 })
  if (!Object.is(estado.atual, valor)) {
    setEstado({ anterior: estado.atual, atual: valor, vez: estado.vez + 1 })
  }
  return estado
}
```

#### `usePresenca.ts`

```ts
'use client'

import { useCallback, useState } from 'react'

/** Mantém na tela os itens removidos até a saída terminar. */
export function usePresenca<T extends { id: string }>(atuais: readonly T[]) {
  const chave = atuais.map(item => item.id).join('|')
  const [memoria, setMemoria] = useState({ chave, atuais, saindo: [] as T[] })

  if (memoria.chave !== chave) {
    const ids = new Set(atuais.map(item => item.id))
    const saindo = [...memoria.saindo, ...memoria.atuais].filter(item => !ids.has(item.id))
    setMemoria({ chave, atuais, saindo })
  }

  const concluir = useCallback((id: string) => {
    setMemoria(m => ({ ...m, saindo: m.saindo.filter(item => item.id !== id) }))
  }, [])

  return { saindo: memoria.saindo, concluir }
}
```

#### `useReorganizar.ts`

A documentação avisa que `layout.update()` [pode não funcionar em alguns frameworks](https://animejs.com/documentation/layout/layout-methods/update) e manda usar `record()` e `animate()`. É o que este hook faz.

```ts
'use client'

import { createLayout, type AutoLayout } from 'animejs/layout'
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { CONSULTA_REDUZIR, CURVA, TEMPO } from './tempos'

/**
 * FLIP para listas do React. Chame `registrar()` logo antes do `setState`
 * que muda a ordem; a animação parte depois do commit.
 */
export function useReorganizar(
  raiz: RefObject<HTMLElement | null>,
  filhos: string,
  chave: string,
) {
  const layout = useRef<AutoLayout | null>(null)
  const registrado = useRef(false)

  useLayoutEffect(() => {
    if (!raiz.current) return
    const novo = createLayout(raiz.current, {
      children: filhos,
      duration: TEMPO.medio,
      ease: CURVA.assentar,
      enterFrom: { transform: 'translateY(24px)', opacity: 0 },
      swapAt: { opacity: 1 },
    })
    layout.current = novo
    return () => {
      novo.revert()
      layout.current = null
      registrado.current = false
    }
  }, [raiz, filhos])

  useLayoutEffect(() => {
    if (!registrado.current) return
    registrado.current = false
    layout.current?.animate()
  }, [chave])

  return useCallback(() => {
    if (!layout.current || window.matchMedia(CONSULTA_REDUZIR).matches) return
    layout.current.record()
    registrado.current = true
  }, [])
}
```

### Carimbo batendo

Usa [timeline](https://animejs.com/documentation/timeline). O carimbo começa visível, e o papel cede dois pixels no impacto. A inclinação fica em `rotate` do CSS.

```tsx
'use client'

import { createTimeline } from 'animejs/timeline'
import { useRef } from 'react'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'

/** `vez` muda a cada batida; 0 significa que o carimbo já estava no papel. */
export function Carimbo({ texto, vez }: { texto: string; vez: number }) {
  const raiz = useRef<HTMLDivElement>(null)

  useMovimento(raiz, () => {
    if (vez === 0) return
    createTimeline()
      .add('.carimbo', { scale: [1.7, 1], opacity: [0.35, 1], duration: TEMPO.toque, ease: CURVA.bater })
      .add('.papel', { y: [{ to: 2, duration: 40 }, { to: 0, duration: TEMPO.curto }] })
  }, [vez])

  return (
    <div ref={raiz}>
      <div className="papel">
        <strong className="carimbo" style={{ rotate: '-7deg' }}>{texto}</strong>
      </div>
    </div>
  )
}
```

### Traço de um selo sendo desenhado

Usa [`createDrawable`](https://animejs.com/documentation/svg/createdrawable). O `0, 1` nos argumentos é importante. **Medido:** sem ele, um `revert()` deixa o traço invisível. Esses argumentos estão nos tipos do pacote, mas não na página.

```tsx
'use client'

import { animate } from 'animejs/animation'
import { createDrawable } from 'animejs/svg'
import { stagger } from 'animejs/utils'
import { useRef } from 'react'
import { PASSO, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'

export function Selo({ nome, tracos, vez }: { nome: string; tracos: string[]; vez: number }) {
  const raiz = useRef<SVGSVGElement>(null)

  useMovimento(raiz, () => {
    if (vez === 0) return
    animate(createDrawable('.traco', 0, 1), {
      draw: ['0 0', '0 1'],
      duration: TEMPO.tracado,
      delay: stagger(PASSO.medio),
      ease: 'inOut(2)',
    })
  }, [vez])

  return (
    <svg ref={raiz} viewBox="0 0 100 100" role="img" aria-label={nome}>
      {tracos.map(d => (
        <path key={d} className="traco" d={d} fill="none" stroke="currentColor" strokeWidth={2} />
      ))}
    </svg>
  )
}
```

### Número de PV mudando

O número novo aparece no mesmo quadro. O que se move é a ênfase: um pulso, a diferença subindo e o rastro da barra alcançando o valor. Contar de 20 até 8 mostraria valores falsos no caminho, o que contraria a regra da ficha.

```tsx
'use client'

import { animate } from 'animejs/animation'
import { cleanInlineStyles } from 'animejs/utils'
import { useRef, type CSSProperties } from 'react'
import { TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

// CSS: .pv-rastro, .pv-cheio { transform-origin: left; transform: scaleX(var(--pv)) }
export function PontosDeVida({ atual, maximo }: { atual: number; maximo: number }) {
  const raiz = useRef<HTMLDivElement>(null)
  const { anterior, vez } = useMudou(atual)
  const diferenca = atual - anterior
  const fracao = (valor: number) => Math.max(0, Math.min(1, valor / maximo))

  useMovimento(raiz, () => {
    if (vez === 0) return
    animate('.pv-numero', { scale: [1.18, 1], duration: TEMPO.curto })
    animate('.pv-diferenca', { y: [0, -18], opacity: [1, 0], duration: TEMPO.longo })
    animate('.pv-rastro', {
      scaleX: [fracao(anterior), fracao(atual)],
      delay: TEMPO.toque,
      duration: TEMPO.longo,
      onComplete: cleanInlineStyles,
    })
  }, [vez])

  return (
    <div ref={raiz} style={{ '--pv': fracao(atual) } as CSSProperties}>
      <span className="pv-numero" style={{ display: 'inline-block' }}>{atual}</span>/{maximo} PV
      {vez > 0 && (
        <span className="pv-diferenca" aria-hidden style={{ display: 'inline-block', opacity: 0 }}>
          {diferenca > 0 ? `+${diferenca}` : diferenca}
        </span>
      )}
      <div className="pv-barra" aria-hidden>
        <i className="pv-rastro" />
        <i className="pv-cheio" />
      </div>
    </div>
  )
}
```

### Fita de Sobrecarga rasgando

Duas metades com `clip-path` complementar. O repouso separado é CSS, e a animação parte da fita fechada.

```tsx
'use client'

import { createTimeline } from 'animejs/timeline'
import { useRef } from 'react'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

const RASGO = '52% 0, 47% 22%, 54% 41%, 46% 63%, 53% 82%, 48% 100%'
const ESQUERDA = `polygon(0 0, ${RASGO}, 0 100%)`
const DIREITA = `polygon(100% 0, ${RASGO}, 100% 100%)`

export function FitaSobrecarga({ rasgada }: { rasgada: boolean }) {
  const raiz = useRef<HTMLDivElement>(null)
  const { vez } = useMudou(rasgada)

  useMovimento(raiz, () => {
    if (vez === 0 || !rasgada) return
    // O repouso (metades separadas) está em `translate` e `rotate` do CSS.
    // A animação só soma um `transform` que começa fechado e termina em zero.
    createTimeline({ defaults: { duration: TEMPO.longo, ease: CURVA.assentar } })
      .add(raiz.current!, { x: [0, -2, 2, 0], duration: TEMPO.toque, ease: 'linear' })
      .add('.fita-esquerda', { x: [10, 0], rotate: [4, 0] }, '<')
      .add('.fita-direita', { x: [-10, 0], rotate: [-3, 0] }, '<<')
  }, [vez])

  const metade = (lado: 'esquerda' | 'direita') => (
    <span
      className={`fita-${lado}`}
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        clipPath: lado === 'esquerda' ? ESQUERDA : DIREITA,
        translate: rasgada ? (lado === 'esquerda' ? '-10px' : '10px') : undefined,
        rotate: rasgada ? (lado === 'esquerda' ? '-4deg' : '3deg') : undefined,
      }}
    >
      SOBRECARGA
    </span>
  )

  return (
    <div ref={raiz} role="img" aria-label={rasgada ? 'Sobrecarga: fita rompida' : 'Sobrecarga: fita intacta'}
      style={{ position: 'relative', height: 28 }}>
      {metade('esquerda')}
      {metade('direita')}
    </div>
  )
}
```

### Hover e seleção de uma linha de perícia

Um marcador único segue o ponteiro e o foco com [`createAnimatable`](https://animejs.com/documentation/animatable), e a escolha desenha um visto. O marcador é enfeite: o realce da linha em `:hover`, `:focus-visible` e `[aria-pressed="true"]` deve estar no CSS, e é ele que vale com movimento reduzido.

```tsx
'use client'

import { createAnimatable } from 'animejs/animatable'
import { animate } from 'animejs/animation'
import { createDrawable } from 'animejs/svg'
import { useRef, type SyntheticEvent } from 'react'
import { TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

type Pericia = { id: string; nome: string; grau: string }

export function ListaPericias({ pericias, escolhida, escolher }: {
  pericias: Pericia[]
  escolhida: string | null
  escolher: (id: string) => void
}) {
  const raiz = useRef<HTMLDivElement>(null)
  const irPara = useRef<((y: number) => void) | null>(null)
  const { vez } = useMudou(escolhida)

  useMovimento(raiz, () => {
    const marca = createAnimatable('.pericia-marca', { y: TEMPO.toque, opacity: TEMPO.toque })
    irPara.current = y => { marca.y!(y); marca.opacity!(1) }
    return () => { irPara.current = null }
  }, [])

  useMovimento(raiz, () => {
    if (vez === 0 || !escolhida) return
    animate(createDrawable('.pericia-visto', 0, 1), { draw: ['0 0', '0 1'], duration: TEMPO.curto })
  }, [vez])

  const apontar = (e: SyntheticEvent<HTMLElement>) => irPara.current?.(e.currentTarget.offsetTop)

  return (
    <div ref={raiz} style={{ position: 'relative' }}>
      <i className="pericia-marca" aria-hidden style={{ position: 'absolute', top: 0, opacity: 0 }} />
      {pericias.map(p => (
        <button key={p.id} type="button" className="pericia" style={{ display: 'block' }}
          aria-pressed={p.id === escolhida}
          onPointerEnter={apontar} onFocus={apontar} onClick={() => escolher(p.id)}>
          {p.nome} · {p.grau}
          {p.id === escolhida && (
            <svg viewBox="0 0 24 24" width={16} aria-hidden>
              <path className="pericia-visto" d="M3 12l6 6L21 5" fill="none" stroke="currentColor" strokeWidth={3} />
            </svg>
          )}
        </button>
      ))}
    </div>
  )
}
```

### Cartas da mão levantando e se reorganizando

Dois elementos, dois donos: o layout move a vaga, e a mola move a carta dentro dela. A carta jogada some na hora, e as outras fecham o espaço.

```tsx
'use client'

import { animate } from 'animejs/animation'
import { useRef } from 'react'
import { CONSULTA_REDUZIR, CURVA } from '../movimento/tempos'
import { useReorganizar } from '../movimento/useReorganizar'

type Carta = { id: string; nome: string }

function mover(vaga: HTMLElement, y: number) {
  if (window.matchMedia(CONSULTA_REDUZIR).matches) return
  const carta = vaga.querySelector<HTMLElement>('.carta')
  if (carta) animate(carta, { y, ease: CURVA.carta })
}

export function MaoDeCartas({ cartas, mudar }: { cartas: Carta[]; mudar: (cartas: Carta[]) => void }) {
  const raiz = useRef<HTMLOListElement>(null)
  // O layout move a vaga (`li`); o levantar move a carta dentro dela.
  const registrar = useReorganizar(raiz, '.vaga', cartas.map(c => c.id).join('|'))

  const jogar = (id: string) => {
    registrar()
    mudar(cartas.filter(c => c.id !== id))
  }
  const ordenar = () => {
    registrar()
    mudar([...cartas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
  }

  return (
    <>
      <button type="button" className="ordenar" onClick={ordenar}>Ordenar</button>
      <ol ref={raiz} style={{ display: 'flex', listStyle: 'none' }}>
        {cartas.map(c => (
          <li key={c.id} className="vaga"
            onPointerEnter={e => mover(e.currentTarget, -14)} onPointerLeave={e => mover(e.currentTarget, 0)}
            onFocus={e => mover(e.currentTarget, -14)} onBlur={e => mover(e.currentTarget, 0)}>
            <button type="button" className="carta" onClick={() => jogar(c.id)}>{c.nome}</button>
          </li>
        ))}
      </ol>
    </>
  )
}
```

### Folha do dossiê assentando ao trocar de aba

```tsx
'use client'

import { animate } from 'animejs/animation'
import { useRef, type ReactNode } from 'react'
import { TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

export function FolhaDoDossie({ aba, children }: { aba: string; children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null)
  const { vez } = useMudou(aba)

  useMovimento(raiz, () => {
    if (vez === 0) return
    // Sem opacidade zero: o conteúdo já é legível no primeiro quadro.
    animate('.folha', { y: [-10, 0], rotate: [-0.5, 0], duration: TEMPO.medio })
    animate('.folha-sombra', { opacity: [0.5, 0], duration: TEMPO.medio })
  }, [vez])

  return (
    <div ref={raiz} style={{ position: 'relative' }}>
      <i className="folha-sombra" aria-hidden style={{ opacity: 0 }} />
      <section className="folha" role="tabpanel" aria-label={aba}>{children}</section>
    </div>
  )
}
```

### Condição entrando e saindo

A regra muda na hora. A etiqueta que sai fica na tela só como imagem, com `inert` e `aria-hidden`. Se a condição volta no meio da saída, a antiga some e a nova entra.

```tsx
'use client'

import { animate } from 'animejs/animation'
import { useRef } from 'react'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { usePresenca } from '../movimento/usePresenca'

type Condicao = { id: string; nome: string }

function Etiqueta({ nome }: { nome: string }) {
  const raiz = useRef<HTMLLIElement>(null)
  useMovimento(raiz, () => {
    animate(raiz.current!, { y: [-12, 0], rotate: [-5, 0] })
  }, [])
  return <li ref={raiz} className="condicao">{nome}</li>
}

function EtiquetaSaindo({ nome, concluir }: { nome: string; concluir: () => void }) {
  const raiz = useRef<HTMLLIElement>(null)
  useMovimento(raiz, () => {
    animate(raiz.current!, { y: 14, rotate: 6, opacity: 0, ease: CURVA.sair, duration: TEMPO.curto, onComplete: concluir })
  }, [], concluir)
  return <li ref={raiz} className="condicao saindo" aria-hidden inert>{nome}</li>
}

export function Condicoes({ condicoes }: { condicoes: Condicao[] }) {
  const { saindo, concluir } = usePresenca(condicoes)
  return (
    <ul>
      {condicoes.map(c => <Etiqueta key={c.id} nome={c.nome} />)}
      {saindo.map(c => <EtiquetaSaindo key={`saindo-${c.id}`} nome={c.nome} concluir={() => concluir(c.id)} />)}
    </ul>
  )
}
```

## 6. Armadilhas

### Exemplos antigos: v3 para v4

Resumo do [guia oficial](https://github.com/juliangarnier/anime/wiki/Migrating-from-v3-to-v4):

| v3 | v4 em diante |
| --- | --- |
| `anime({ targets, ... })` | `animate(alvos, { ... })` |
| `anime.timeline()` | `createTimeline({ defaults })` |
| `easing: 'easeOutQuad'` | `ease: 'outQuad'`. O padrão virou `'out(2)'` |
| `{ value: 1 }` | `{ to: 1 }` |
| `direction: 'reverse'` ou `'alternate'` | `reversed: true` ou `alternate: true` |
| `loop: 1` tocava uma vez | `loop: 1` toca **duas** vezes |
| `endDelay` | `loopDelay`, só entre repetições |
| `round: 100` | `modifier: utils.round(2)` |
| `begin`, `update`, `complete`, `change` | `onBegin`, `onUpdate`, `onComplete`, `onRender` |
| `animation.finished` | `animation.then()` |
| `strokeDashoffset: [anime.setDashoffset, 0]` | `animate(createDrawable(alvo), { draw: '0 1' })` |
| `anime.path()` | `createMotionPath()` |
| `easing: 'spring(...)'` | `ease: spring({ ... })`. O guia cita `createSpring`, que hoje está marcado como obsoleto nos tipos |

### De v4 para v5

Do [guia oficial](https://github.com/juliangarnier/anime/wiki/Migrating-from-v4-to-v5) e das [notas da 5.1.0](https://github.com/juliangarnier/anime/releases/tag/v5.1.0), o que toca nosso uso:

- `ease: 'steps(4)'` em texto agora vira curva linear **sem aviso**. Importe `steps`, `linear`, `irregular` e `cubicBezier`, e passe a função. No `waapi.animate`, o texto continua valendo.
- Uma animação nova substitui também as da mesma propriedade que ainda estavam no `delay`.
- `.restart()` em uma animação substituída toma a propriedade de volta e cancela a outra, sem chamar o `onComplete` dela.
- Em timelines, o valor inicial aparece ao adicionar o filho, sem `.init()`.
- `duration` é só leitura. Use `.stretch()`.
- `utils.get()` devolve cores em `rgba()`.
- `muted` virou parâmetro reservado.
- Na 5.1, valores booleanos continuam booleanos em objetos.

### Conflito com CSS

- **Transições:** não use `transition` na propriedade que o anime.js anima. **Medido:** com `transition: all .3s`, uma animação de 200 ms estava em 36% quando devia ter acabado. Evite `transition-all`, e liste as propriedades. O `createLayout` desliga as transições por conta própria enquanto mede.
- **`transform` em classe:** `animate` [não lê `transform` declarado no CSS](https://animejs.com/documentation/animation/animatable-properties/css-transforms). **Medido:** uma classe com `transform: rotate(20deg)` perde a rotação assim que a animação começa. Use `rotate: 20deg`.
- **Estilos que sobram:** depois de animar, o estilo fica no elemento. Onde o CSS deve mandar, use [`cleanInlineStyles`](https://animejs.com/documentation/utilities/clean-inline-styles).

### `createLayout`

- [Não anima SVG](https://animejs.com/documentation/layout/common-auto-layout-gotchas), nem a posição da própria raiz.
- `enterFrom` e `leaveTo` [não aceitam `x`, `y` ou `scale`](https://animejs.com/documentation/layout/common-auto-layout-gotchas). Escreva `transform: 'translateY(24px)'`.
- [`leaveTo`](https://animejs.com/documentation/layout/states-parameters/leaveTo) vale para quem foi escondido com `display: none` ou `visibility: hidden`. **Medido:** elemento removido pelo React não tem saída.
- Conteúdo que não é alvo [apaga e volta no meio](https://animejs.com/documentation/layout/common-auto-layout-gotchas) se o tamanho mudar. Por isso o hook usa `swapAt: { opacity: 1 }`.
- **Medido:** durante o movimento, os itens recebem `position: absolute`, tamanho fixo e `translate` no `style`. Não coloque classes `translate-*` na vaga.

### Desempenho

- Prefira [`opacity` e transforms](https://animejs.com/documentation/animation/animatable-properties/css-properties). Outras propriedades podem recalcular o layout ou repintar.
- `clip-path` e `filter` só são acelerados [em alguns navegadores](https://animejs.com/documentation/web-animation-api/hardware-accelerated-animations). Na fita, o `clip-path` fica parado e só o `transform` anima.
- No Safari, `waapi.animate` com `'out(3)'`, mola ou curva em JavaScript [perde a aceleração](https://animejs.com/documentation/web-animation-api/hardware-accelerated-animations). Use `cubic-bezier(...)` em texto. No Chrome, transforms em SVG não são acelerados.
- `vector-effect: non-scaling-stroke` [deixa o traço animado lento](https://animejs.com/documentation/svg/createdrawable).
- Com 1.000 alvos ou mais, a [composição padrão vira `'none'`](https://animejs.com/documentation/animation/tween-parameters/composition), e animações deixam de se substituir. Não é o nosso caso.

### Acessibilidade e segurança

- **Nunca passe texto digitado por alguém ao `scrambleText` ou ao `innerHTML`.** **Medido:** `scrambleText({ text: '<b>oi</b>' })` criou um elemento de verdade. Um nome de personagem poderia injetar HTML na tela dos outros jogadores.
- Estado, foco e leitura por leitor de tela mudam junto com o React, nunca no `onComplete`.
- Enfeites animados levam `aria-hidden`. O que está saindo leva também `inert`.
- Todo efeito de ponteiro precisa do equivalente em foco.
- Sem piscadas repetidas, sem `loop` e sem texto essencial começando em opacidade zero (proposta).

## 7. Padrão recomendado para o projeto

**Proposta.** Um lugar só, no pacote que já guarda os componentes:

```text
packages/ui/src/movimento/
  tempos.ts            TEMPO, PASSO, CURVA, PADRAO, CONSULTA_REDUZIR
  useMovimento.ts      escopo, limpeza e movimento reduzido
  useMudou.ts          valor anterior e contador de mudanças
  usePresenca.ts       segura na tela quem está saindo
  useReorganizar.ts    FLIP para listas do React
```

| Tempo | Valor | Uso |
| --- | ---: | --- |
| `TEMPO.toque` | 120 ms | Resposta ao ponteiro e batida do carimbo |
| `TEMPO.curto` | 180 ms | Entrada e saída de peças pequenas |
| `TEMPO.medio` | 280 ms | Folha assentando e cartas trocando de lugar |
| `TEMPO.longo` | 420 ms | Fita e rastro da barra |
| `TEMPO.tracado` | 700 ms | Desenho de um selo |

| Curva | Uso |
| --- | --- |
| `CURVA.assentar` | Padrão: chega rápido e pousa |
| `CURVA.bater` | Acelera até o impacto |
| `CURVA.sair` | Peça que deixa a tela |
| `CURVA.carta` | Mola, só para o que a mão levanta |

### Regras

1. Só `movimento/` conhece durações e curvas. Componente não escreve número de tempo solto, exceto em um detalhe interno, como os 40 ms do papel cedendo.
2. Componente anima por `useMovimento`. Importar `animate` direto só dentro dele ou em resposta curta a um evento, com checagem de movimento reduzido.
3. O React desenha o estado final. A animação parte de um deslocamento e termina em zero.
4. Uma propriedade, um dono. Repouso em `translate`, `rotate` e `scale` do CSS, e animação em `transform`.
5. Nada de `loop` na interface.
6. Nenhuma regra, gravação ou leitura espera uma animação.
7. Hover simples de cor e borda continua em CSS. O anime.js entra quando há sequência, SVG, interrupção ou reorganização.
8. A cena 3D importa `animejs/adapters/three` no próprio módulo, carregado à parte, e reaproveita `TEMPO` e `CURVA`.

### Por onde começar

1. Criar `movimento/` com os cinco arquivos.
2. Aplicar a folha do dossiê e os PV, que não dependem de `createLayout`.
3. Testar em um celular modesto antes de fazer as cartas.

## O que não foi confirmado

- **Aparência e sensação:** os testes conferiram valores e estados, não a beleza do movimento com as texturas reais.
- **Outros navegadores e aparelhos:** testei só o Chrome 159 no computador. Falta Safari, Firefox e celular.
- **Desempenho com o canvas 3D ligado:** não medido. É o ponto que decidiria trocar algum efeito para `waapi.animate`.
- **Leitores de tela:** não testei com NVDA, VoiceOver nem TalkBack.
- **Next:** a lista de perícias e a mão de cartas não entraram no teste de build, só no `tsc` e no navegador. O build foi em um projeto vazio à parte, não na ficha.
- **React Compiler e regras de lint:** não testados. `useMovimento` recebe as dependências por parâmetro, o que a regra `exhaustive-deps` não verifica sozinha.
- **`createDraggable`, `onScroll`, `morphTo` e `createMotionPath`:** descritos pela documentação, sem teste. No `splitText`, testei só a cópia acessível e o `revert()`.
- **Argumentos `0, 1` do `createDrawable`:** funcionam e estão nos tipos, mas não na documentação. Podem mudar sem aviso.
