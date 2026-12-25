# Dossiê vivo

Peças da ficha digital. **Leia primeiro o [estilo de arte](../../../../docs/ficha-digital/design/estilo-de-arte.md)**: contorno preto, volume desenhado, materiais, cores e estados estão lá. As [folhas aprovadas](../../../../docs/ficha-digital/design/componentes-tela-a/README.md) são a referência final. Aqui fica só o código.

Veja tudo pronto em `/dossie`, com `pnpm --filter @rpg/web dev`. A rota não existe em produção.

## As cinco regras no código

| Regra | Como se faz |
| --- | --- |
| Canto recortado e borda dupla | `recortar()` mais `folha({ fio: 5 })` |
| Folha clara em chassi escuro | `chassi()` atrás, `folha({ margem })` na frente, metal por cima |
| Escolhida fica escura | Troque as cores da peça por variável CSS, sem outra moldura |
| Cor só com significado | Tokens `--dv-magia`, `--dv-alerta`, `--dv-pv`, `--dv-pe`. No escuro, a versão `-claro` |
| Estado é movimento | `translate` no CSS para ponteiro e foco; `useDeslize` quando o React muda o lugar |

## Usar

```tsx
import { Painel, Pericias, Pericia } from '@rpg/ui/src/dossie'

<main className="dv">
  <Painel titulo="Testar">
    <Pericias rotulo="Perícias">
      <li><Pericia nome="Luta" atributo="For" grau={2} dados={[4, 6, 4]} aoEscolher={escolher} /></li>
    </Pericias>
  </Painel>
</main>
```

A classe `dv` fica na raiz da tela e liga tokens e letras. Um diálogo aberto fora dela precisa da sua.

O CSS vem junto: o `index.ts` de cada pasta importa a base `comum.css`, o CSS das peças de que depende e o seu. A tela não importa CSS de peça. O CSS da própria tela deve ser importado no componente cliente, depois das peças; importado na página de servidor, ele carrega antes delas e perde.

## Montar telas

| Preciso de | Peça |
| --- | --- |
| Muitos campos numa tela | `compacto` em `CampoDeTexto`, `CampoLongo` e `CampoDeEscolha` (58 px), `Seletor` e `CaixaDeMarcar` (40 px). Vale a partir de 115 px de largura |
| Texto que ocupa a altura do lugar | `CampoLongo` com `preenche`. O texto rola por dentro |
| Muitas perícias | `Pericia` com `compacta` (34 px; 44 px no toque). O atributo sai da vista: agrupe por atributo |
| Escolher perícias e graus | `PericiaEditavel`. A placa marca, as teclas mudam o grau, `maximo` e `motivo` vêm da regra |
| Janela para qualquer conteúdo | `Janela`, com `acoes` em `BotaoPlaca`. Fecha por Esc e pelo fundo; `fecharNoFundo={false}` protege o que foi digitado |
| Escolher uma entre muitas | `JanelaDeEscolha` |
| Jogadores da campanha, para o mestre | `ListaDeJogadores` |
| Ficha em criação, ou jogador sem ficha | `CartaoDoPersonagem` com `situacao` |
| Duas versões da mesma ficha | `GavetaEmperrada` com `conflito` |
| Custo não preenchido | `custo={null}` em `Carta`, `Manifestacao` e no baralho: mostra "?" e não aceita clique. `travaSemCusto={false}` libera a lista de quem edita |

## Onde está cada coisa

| Preciso de | Arquivo |
| --- | --- |
| Cor, letra, espaço, tempo | [tokens.css](tokens.css) |
| Espessura do traço | [moldura/medidas.ts](moldura/medidas.ts) |
| Contorno de qualquer tamanho | [moldura/contorno.ts](moldura/contorno.ts): `recortar`, `noCentro`, `entrePontas` |
| Chapas prontas | [moldura/materiais.ts](moldura/materiais.ts): `chassi`, `folha`, `metal`, `foco` |
| Parafuso, furo, trava, trinco, presilha, trilho, plaqueta | [pecas/Metal.tsx](pecas/Metal.tsx) |
| Divisória, campo com rótulo, carimbo | [pecas/Papel.tsx](pecas/Papel.tsx) |
| Ícones e dados | [icones/geometria.ts](icones/geometria.ts). Naipes: `Naipe` |
| Movimento reduzido fora do React | [movimento/semMovimento.ts](movimento/semMovimento.ts) |
| Itens que trocam de lugar | [movimento/useArrumar.ts](movimento/useArrumar.ts) |
| Animação | [movimento/](movimento/), conforme o [guia](../../../../docs/ficha-digital/design/guia-animejs.md) |

## Criar um componente

1. Recorte a peça na folha aprovada e deixe ao lado do código.
2. Crie a pasta do assunto com o componente, `formas.ts` e o `.css`. No `index.ts` da pasta, importe `../comum.css`, o CSS das peças que ela usa e o dela, nessa ordem. Exporte a pasta no `index.ts` da raiz. Nome que já existe em outra pasta ganha um nome claro ali: dois iguais se anulam.
3. Em `formas.ts`, fora do componente, declare o contorno e as chapas, do fundo para a frente:

   ```ts
   const contorno = recortar({ corte: 12, base: entrePontas(32, 3) })
   export const PLACA = desenhar(contorno, [...chassi(3), ...folha({ margem: [0, 0, 6, 0], fio: 5 })])
   export const FOCO = desenhar(contorno, foco)
   ```

   `margem` encolhe a chapa e deixa ver a de trás. É assim que nascem a espessura e o chanfro.
4. Desenhe com `<Moldura desenho={PLACA} />`. A peça que a contém precisa de `position: relative` e `isolation: isolate`.
5. Escreva o conteúdo em HTML por cima. Nome, ação e número levam `scale: var(--dv-altura-letra)`, para ter a letra alta das folhas. Em `button`, `input` e `a`, use a classe `dv-nativo`.
6. Faça todos os estados: normal, ponteiro, apertado, foco, escolhido, desligado (`dv-desligada`) e vazio. Ponha o estado também em ARIA.
7. Anime por último. O React desenha o estado final, e a animação só chega até ele. Não use `transition` na propriedade que o anime.js move.
8. Acrescente à galeria em `apps/web/app/dossie`, com dados de exemplo só lá. Fotografe ao lado da folha, no mesmo tamanho.
9. Teste a lógica com Vitest. Confira 390 px, teclado, toque e movimento reduzido.

## Evitar

- Regra de jogo no componente. Ele recebe tudo pronto por props.
- Cor ou tempo escrito fora dos tokens.
- `box-shadow`, `border-radius` em peça grande, `filter`, degradê suave.
- `overflow: hidden` em volta de `Pericia`: a gaveta sai até 47 px abaixo da placa. Em lista com rolagem, deixe esse espaço no fim.
- `:hover` fora de `@media (hover: hover)`. No toque ele fica preso.
- Seletor sem o prefixo `dv-`, que alcançaria as telas antigas.
- `animejs` importado pela raiz. Use os subcaminhos. `useReorganizar` carrega mais 9 KB: importe direto do arquivo, só onde há lista que muda de ordem.
- Resultado anunciado só pela peça. A tela precisa de um `role="status"` com o total em texto.
