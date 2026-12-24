// Escudo oval de patrulha: aro em dois planos, seis rebites e a marca do setor raspada.
import { oval, rebite, type Desenho } from './partes'

const BORDA = oval(120, 65, 116, 55)
const MARCA = 'M74 46l22 1 20-1 24 1 26-1v9l1 9-1 10v10l-24-1-22 1-24-1-22 1v-11l1-9-1-10Z'

export const ESCUDO: Desenho = {
  cinta: { x: 120, y: 65, angulo: 0, acima: 66, abaixo: 66 },
  silhueta: [BORDA],
  pecas: [
    [BORDA, 'metal-sombra'],
    ['M4 65a116 55 0 0 1 232 0a116 49 0 0 0 -232 0Z', 'metal-luz', 0],
    ['M14 92C62 128 178 128 226 92C196 116 160 120 120 120S44 116 14 92Z', 'aco', 0],
    [oval(120, 65, 103, 45), 'ferro', 2.4],
    ['M17 65a103 45 0 0 1 206 0a103 39 0 0 0 -206 0Z', 'metal', 0],
    ['M28 84C58 116 182 116 212 84C192 100 158 104 120 104S48 100 28 84Z', 'aco-luz', 0],
    [oval(120, 65, 97, 40), 'ferro', 1.25],
    [MARCA, 'metal', 0], ['M80 51h80v25H80Z', 'metal-luz', 0], ['M88 56h26v3H88ZM132 69h22v3h-22Z', 'metal', 0],
    ...[[64, 31], [176, 31], [64, 99], [176, 99], [19, 65], [221, 65]].flatMap(([x, y]) => rebite(x!, y!, 6)),
  ],
}
