import { useState } from 'react'
import { Link } from 'react-router'
import { api, isDemo } from '../api/index.ts'
import { ApiError } from '../api/types.ts'
import { Field } from '../components/Field.tsx'
import { Logo } from '../components/Logo.tsx'

export function LoginPage({ onDone }: { onDone: () => void }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setMessage('')
    try {
      await api.login(login, password)
      onDone()
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : 'Не получилось войти')
    }
  }

  return (
    <main className="login">
      <form onSubmit={submit}>
        <Link to="/" aria-label="На главную"><Logo /></Link>
        <h1>Вход для сотрудников</h1>
        {isDemo ? (
          <p>Это демо, пароль не нужен. Внутри можно разобрать анкеты и поправить карточки.</p>
        ) : (
          <>
            <Field label="Логин" name="login">
              {(control) => <input {...control} autoComplete="username" required value={login} onChange={(e) => setLogin(e.target.value)} />}
            </Field>
            <Field label="Пароль" name="password">
              {(control) => <input {...control} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
            </Field>
          </>
        )}
        {message && <p className="notice" role="alert">{message}</p>}
        <button className="button" type="submit">{isDemo ? 'Войти в демо' : 'Войти'}</button>
      </form>
    </main>
  )
}
