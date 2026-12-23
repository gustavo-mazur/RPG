'use client'
import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, type Basic, type CampaignSummary, type CampaignView, type Character, message, request, type User } from './client'

/** O convite aberto fica guardado aqui até entrar ou recusar, porque a entrada limpa o endereço. */
export const INVITE = 'rpg:convite'

const INVALID = 'Convite inválido ou trocado pelo mestre.'
const role = { master: 'Mestre', player: 'Jogador' }
const sheetName = (name: string) => name || 'Novo personagem'
const go = (route: string) => { location.hash = route }

function useAct(after?: () => Promise<unknown>) {
  const [error, fail] = useState('')
  const [busy, wait] = useState(false)
  async function act(task: () => Promise<unknown>) {
    fail(''); wait(true)
    try { await task(); await after?.() } catch (e) { fail(message(e)) } finally { wait(false) }
  }
  return { error, fail, busy, act }
}

export function Campaigns({ user }: { user: User }) {
  const result = useQuery({ queryKey: ['campaigns', user.id], queryFn: () => request<CampaignSummary[]>('/campaigns') })
  const { error, fail, busy, act } = useAct()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  function create(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return fail('Informe o nome da campanha.')
    void act(async () => go('campanha=' + (await request<CampaignSummary>('/campaigns', 'POST', { name })).id))
  }
  function enter(event: FormEvent) {
    event.preventDefault()
    const typed = code.replace(/[^a-z0-9]/gi, '').toUpperCase()
    if (!typed) return fail('Informe o código do convite.')
    go('convite=' + typed)
  }
  return <>
    <div className="lib-title"><div><h1>Campanhas</h1><span>{user.name}</span></div></div>
    {error && <p role="alert" className="danger">{error}</p>}
    <div className="roster camp-entradas">
      <section className="painel"><h2 className="tarja">Nova campanha</h2>
        <form className="miolo gate camp-form" onSubmit={create}>
          <label>Nome da campanha<input maxLength={80} value={name} onChange={e => setName(e.target.value)} /></label>
          <button className="primary" disabled={busy}>Criar campanha</button>
        </form>
      </section>
      <section className="painel"><h2 className="tarja">Convite</h2>
        <form className="miolo gate camp-form" onSubmit={enter}>
          <label>Código do convite<input maxLength={40} autoCapitalize="characters" autoComplete="off" value={code} onChange={e => setCode(e.target.value)} /></label>
          <button className="secondary">Entrar com código</button>
        </form>
      </section>
    </div>
    <h2 className="camp-sub">Suas campanhas</h2>
    {result.isPending ? <p>Procurando campanhas…</p>
      : result.error ? <button className="secondary" onClick={() => result.refetch()}>Tentar novamente</button>
      : !result.data.length ? <p>Você ainda não participa de nenhuma campanha.</p>
      : <div className="roster">{result.data.map(row => <article className="painel" key={row.id}>
        <h2 className="tarja">{role[row.role]}</h2>
        <div className="miolo"><button className="open-sheet camp-abrir" onClick={() => go('campanha=' + row.id)}>
          <span><strong>{row.name}</strong></span>
        </button></div>
      </article>)}</div>}
  </>
}

function Copy({ label, value, button, done }: { label: string; value: string; button: string; done: string }) {
  const [status, report] = useState('')
  async function copy() {
    try { await navigator.clipboard.writeText(value); report(done) } catch { report('Selecione o texto e copie.') }
  }
  return <>
    <label>{label}<span className="copy-row">
      <input aria-label={label} readOnly value={value} onFocus={e => e.target.select()} />
      <button type="button" className="secondary" onClick={copy}>{button}</button>
    </span></label>
    {status && <p role="status">{status}</p>}
  </>
}

function Member({ row, note, children }: { row: Basic; note?: string; children?: React.ReactNode }) {
  return <article className="painel"><div className="miolo">
    <div className="camp-ficha">
      {row.portrait && <img className="retrato" alt="" src={'/api/characters/' + row.id + '/portrait/thumb?v=' + row.portrait} />}
      <span><strong>{sheetName(row.name)}</strong><small>{row.player}</small>{note && <small>{note}</small>}</span>
    </div>
    {children}
  </div></article>
}

export function Campaign({ id, user }: { id: string; user: User }) {
  const client = useQueryClient()
  const key = ['campaign', user.id, id]
  const result = useQuery({ queryKey: key, queryFn: () => request<CampaignView>('/campaigns/' + id) })
  const view = result.data
  const own = useQuery({
    queryKey: ['characters', user.id], queryFn: () => request<Character[]>('/characters'), enabled: view?.role === 'player',
  })
  const { error, busy, act } = useAct(() => result.refetch())
  const leaving = useAct()
  const [chosen, choose] = useState('')

  // No 404 a campanha deixou de existir para esta conta: o que estava guardado não é mostrado.
  const gone = result.error instanceof ApiError && result.error.status === 404
  if (!view || gone) return result.error
    ? <><p role="alert" className="danger">{message(result.error)}</p>
      {!gone && <button className="secondary" onClick={() => result.refetch()}>Tentar novamente</button>}</>
    : <p>Abrindo campanha…</p>

  const path = '/campaigns/' + id
  function close(question: string, task: () => Promise<unknown>) {
    if (!window.confirm(question)) return
    void leaving.act(async () => { await task(); client.removeQueries({ queryKey: key }); go('campanhas') })
  }
  const inside = new Set(view.characters.map(row => row.id))
  const options = own.data?.filter(c => !inside.has(c.id)) ?? []
  const picked = options.find(c => c.id === chosen)
  const working = busy || leaving.busy
  const failure = error || leaving.error

  return <>
    <div className="lib-title"><div>
      <h1>{view.name}</h1>
      <span>{view.role === 'master' ? 'Você é o mestre' : 'Mestre: ' + view.masterName}</span>
    </div></div>
    {failure && <p role="alert" className="danger">{failure}</p>}

    <h2 className="camp-sub">Personagens na campanha</h2>
    {!view.characters.length && <p>Nenhum personagem ainda.</p>}
    <div className="roster">{view.characters.map(row => <Member key={row.id} row={row}
      note={row.mine && own.data?.some(c => c.id === row.id && !c.active) ? 'Rascunho' : undefined}>
      {row.mine && <div className="sheet-foot">
        <button className="link-button" disabled={working}
          onClick={() => act(() => request(path + '/characters/' + row.id, 'DELETE'))}>Retirar</button>
      </div>}
    </Member>)}</div>

    {view.role === 'player' ? <>
      <section className="painel camp-bloco"><h2 className="tarja">Levar ficha</h2>
        <form className="miolo gate camp-form" onSubmit={event => {
          event.preventDefault()
          if (picked) void act(async () => { await request(path + '/characters', 'POST', { characterId: picked.id }); choose('') })
        }}>
          {own.data && !options.length ? <p>Nenhuma ficha para levar. Crie uma em Personagens.</p> : <>
            <label>Ficha<select value={picked?.id ?? ''} onChange={e => choose(e.target.value)}>
              <option value="">Escolha uma ficha</option>
              {options.map(c => <option key={c.id} value={c.id}>{sheetName(c.name) + (c.active ? '' : ' · Rascunho')}</option>)}
            </select></label>
            <button className="primary" disabled={working || !picked}>Levar ficha</button>
          </>}
        </form>
      </section>
      <div className="camp-fim"><button className="link-button danger" disabled={working} onClick={() => close(
        'Sair da campanha ' + view.name + '? Suas fichas deixam a campanha e continuam na sua conta.',
        () => request(path + '/leave', 'POST'))}>Sair da campanha</button></div>
    </> : <>
      <section className="painel camp-bloco"><h2 className="tarja">Convite</h2>
        <div className="miolo gate camp-form">
          <Copy key={'link' + view.code} label="Link do convite" value={location.origin + '/#convite=' + view.code} button="Copiar link" done="Link copiado." />
          <Copy key={view.code} label="Código do convite" value={view.code} button="Copiar código" done="Código copiado." />
          <button className="link-button" disabled={working} onClick={() => {
            if (window.confirm('Trocar o convite? O link e o código atuais deixam de funcionar.'))
              void act(() => request(path + '/code', 'POST'))
          }}>Trocar convite</button>
        </div>
      </section>
      <section className="painel camp-bloco"><h2 className="tarja">Jogadores</h2>
        <div className="miolo">
          {!view.members.length && <p>Ninguém entrou ainda.</p>}
          {view.members.map(member => <div className="sheet-foot camp-jogador" key={member.id}>
            <span>{member.name}</span>
            <button className="link-button danger" aria-label={'Remover ' + member.name} disabled={working} onClick={() => {
              if (window.confirm('Remover ' + member.name + ' da campanha? As fichas desse jogador saem da campanha e o convite é trocado.'))
                void act(() => request(path + '/members/' + member.id, 'DELETE'))
            }}>Remover</button>
          </div>)}
        </div>
      </section>
      <div className="camp-fim"><button className="link-button danger" disabled={working} onClick={() => close(
        'Excluir a campanha ' + view.name + '? As suas anotações de mestre desta campanha serão apagadas. As fichas continuam com os jogadores.',
        () => request(path, 'DELETE'))}>Excluir campanha</button></div>
    </>}
  </>
}

export function Invite({ code, user }: { code: string; user: User }) {
  const result = useQuery({
    queryKey: ['invite', user.id, code],
    queryFn: async () => {
      try {
        return await request<{ name: string; masterName: string }>('/campaigns/invites/' + code)
      } catch (e) {
        // Um código que não vale não tem o que guardar.
        if (e instanceof ApiError && e.status === 404) sessionStorage.removeItem(INVITE)
        throw e
      }
    },
  })
  const { error, busy, act } = useAct()
  function leave() {
    sessionStorage.removeItem(INVITE)
    go('campanhas')
  }
  if (result.isPending) return <p>Abrindo convite…</p>
  if (result.error) {
    const invalid = result.error instanceof ApiError && result.error.status === 404
    return <>
      <div className="lib-title"><h1>Convite</h1></div>
      <p role="alert" className="danger">{invalid ? INVALID : message(result.error)}</p>
      {!invalid && <button className="secondary" onClick={() => result.refetch()}>Tentar novamente</button>}
      <button className="secondary" onClick={leave}>Voltar</button>
    </>
  }
  return <>
    <div className="lib-title"><h1>Convite</h1></div>
    <section className="painel painel-lilas camp-bloco"><h2 className="tarja">Campanha</h2>
      <div className="miolo gate camp-form">
        <h3>{result.data.name}</h3>
        <p>Mestre: {result.data.masterName}</p>
        <p>O mestre poderá ler as fichas que você levar, incluindo o Perfil. Suas anotações continuam só suas.</p>
        {error && <p role="alert" className="danger">{error}</p>}
        <button className="primary" disabled={busy} onClick={() => act(async () => {
          const joined = await request<CampaignSummary>('/campaigns/join', 'POST', { code })
          sessionStorage.removeItem(INVITE)
          go('campanha=' + joined.id)
        })}>Entrar na campanha</button>
        <button className="secondary" disabled={busy} onClick={leave}>Recusar</button>
      </div>
    </section>
  </>
}
