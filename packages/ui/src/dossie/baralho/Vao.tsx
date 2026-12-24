'use client'

import { Component, createRef, type ReactNode } from 'react'
import { fotografar, mover, type Retrato } from './gestos'

type Props = { ids: readonly string[]; frente?: string; escolhida?: string; children: ReactNode }

/** O compartimento fotografa as cartas antes de o React mudar o DOM, para cada uma partir de onde estava. */
export class Vao extends Component<Props> {
  private raiz = createRef<HTMLDivElement>()
  private parar: (() => void)[] = []
  private olho?: ResizeObserver

  /** Onde estão as bordas da carta da frente: é até lá que as garras esticam. */
  private medir = () => {
    const vao = this.raiz.current, li = vao?.querySelector('li[data-frente]')
    if (!vao || !li) return
    const v = vao.getBoundingClientRect(), c = li.getBoundingClientRect()
    vao.style.setProperty('--e', `${c.left - v.left}px`)
    vao.style.setProperty('--d', `${v.right - c.right}px`)
    vao.style.setProperty('--m', `${v.bottom - c.bottom + c.height * .54}px`)
  }

  componentDidMount() {
    this.olho = new ResizeObserver(this.medir)
    this.olho.observe(this.raiz.current!)
  }

  getSnapshotBeforeUpdate(antes: Props): Retrato | null {
    const { ids, frente, escolhida } = this.props
    const igual = antes.frente === frente && antes.escolhida === escolhida && antes.ids.join() === ids.join()
    return igual || !this.raiz.current ? null : fotografar(this.raiz.current, ids)
  }

  componentDidUpdate(antes: Props, _: unknown, retrato: Retrato | null) {
    if (retrato) this.parar.splice(0).forEach(p => p())
    this.medir()
    if (retrato && this.raiz.current) this.parar = mover(this.raiz.current, retrato, antes, this.props)
  }

  componentWillUnmount() { this.olho?.disconnect(); this.parar.forEach(p => p()) }

  render() { return <div ref={this.raiz} className="dv-baralho-vao">{this.props.children}</div> }
}
