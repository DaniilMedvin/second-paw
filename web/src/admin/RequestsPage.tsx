import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api/index.ts'
import { ApiError, type AdoptionRequest, type RequestStatus } from '../api/types.ts'
import { HOUSING_LABEL, REQUEST_LABEL } from '../utils/labels.ts'
import { useLoad } from '../utils/useLoad.ts'

const TABS: [RequestStatus, string][] = [
  ['new', 'Новые'],
  ['meeting', 'Знакомства'],
  ['approved', 'Дома'],
  ['declined', 'Отказы'],
]

const time = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

export function RequestsPage({ onExpired }: { onExpired: () => void }) {
  const { data: requests, error, reload } = useLoad('requests', () => api.requests())
  const [tab, setTab] = useState<RequestStatus>('new')
  const [openId, setOpenId] = useState<number>()
  const [message, setMessage] = useState('')

  const list = requests?.filter((r) => r.status === tab) ?? []
  const open = list.find((r) => r.id === openId) ?? list[0]

  async function run(work: () => Promise<void>) {
    setMessage('')
    try {
      await work()
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return onExpired()
      setMessage(e instanceof ApiError ? e.message : 'Не получилось сохранить')
    }
    reload()
  }

  const move = (request: AdoptionRequest, status: RequestStatus) =>
    run(async () => {
      await api.moveRequest(request.id, status)
      setMessage(`Анкета № ${request.id}: ${REQUEST_LABEL[status].toLowerCase()}`)
    })

  return (
    <>
      <h1>Анкеты</h1>
      <div className="segments tabs">
        {TABS.map(([status, label]) => (
          <label key={status}>
            <input type="radio" name="tab" checked={tab === status} onChange={() => setTab(status)} />
            <span>{label} <b>{requests?.filter((r) => r.status === status).length ?? ''}</b></span>
          </label>
        ))}
      </div>
      <p className="admin-message" role="status">{message || error?.message}</p>

      {requests && !list.length && <p className="admin-empty">Здесь пусто.</p>}
      {open && (
        <div className="requests">
          <ul>
            {list.map((r) => (
              <li key={r.id}>
                <button type="button" aria-pressed={r.id === open.id} onClick={() => setOpenId(r.id)}>
                  <strong>{r.name}</strong>
                  <span>{r.petName}, {time.format(new Date(r.createdAt))}</span>
                </button>
              </li>
            ))}
          </ul>
          <RequestDetails
            key={open.id}
            request={open}
            onMove={(status) => move(open, status)}
            onNote={(note) => run(async () => { await api.saveNote(open.id, note); setMessage('Заметка сохранена') })}
          />
        </div>
      )}
    </>
  )
}

type DetailsProps = { request: AdoptionRequest; onMove: (status: RequestStatus) => void; onNote: (note: string) => void }

function RequestDetails({ request: r, onMove, onNote }: DetailsProps) {
  const [note, setNote] = useState(r.note)
  const isBusy = r.status === 'new' && r.petStatus !== 'lookingForHome'

  return (
    <article className="request-card">
      <header>
        <h2>{r.name}</h2>
        <p>Анкета № {r.id} на питомца <Link to={`/admin/pets/${r.petId}`}>{r.petName}</Link></p>
      </header>
      <p className="request-about">{r.about}</p>
      <dl className="facts">
        <div><dt>Телефон</dt><dd><a href={`tel:${r.phone.replace(/[^+\d]/g, '')}`}>{r.phone}</a></dd></div>
        <div><dt>Почта</dt><dd><a href={`mailto:${r.email}`}>{r.email}</a></dd></div>
        <div><dt>Жильё</dt><dd>{HOUSING_LABEL[r.housing]}</dd></div>
        <div><dt>Дети</dt><dd>{r.hasKids ? 'есть' : 'нет'}</dd></div>
        <div><dt>Животные</dt><dd>{r.hasPets ? 'есть' : 'нет'}</dd></div>
      </dl>

      <div className="request-actions">
        {r.status === 'new' && (
          <>
            <button className="button" type="button" disabled={isBusy} onClick={() => onMove('meeting')}>Назначить знакомство</button>
            <button className="button button-quiet" type="button" onClick={() => onMove('declined')}>Отказать</button>
          </>
        )}
        {r.status === 'meeting' && (
          <>
            <button className="button" type="button" onClick={() => onMove('approved')}>Питомец едет домой</button>
            <button className="button button-quiet" type="button" onClick={() => onMove('declined')}>Не подошли друг другу</button>
          </>
        )}
        {r.status === 'declined' && (
          <button className="button button-quiet" type="button" onClick={() => onMove('new')}>Вернуть в новые</button>
        )}
        {isBusy && <p>{r.petName} уже на знакомстве с другой семьёй или дома.</p>}
        {r.status === 'meeting' && <p>Когда питомец уедет, остальные новые анкеты на него закроются.</p>}
      </div>

      <form
        className="field"
        onSubmit={(e) => {
          e.preventDefault()
          onNote(note)
        }}
      >
        <label htmlFor="note">Заметка для своих</label>
        <textarea id="note" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="button button-quiet" type="submit" disabled={note.trim() === r.note}>Сохранить заметку</button>
      </form>
    </article>
  )
}
