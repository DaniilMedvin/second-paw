import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../api/types.ts'

type State<T> = { data?: T; error?: ApiError; loading: boolean }

// key описывает, что загружаем: сменился — загружаем заново
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isStale = false
    // oxlint-disable-next-line react/set-state-in-effect -- показываем загрузку, прежние данные остаются на экране
    setState((prev) => ({ ...prev, error: undefined, loading: true }))
    load().then(
      (data) => !isStale && setState({ data, loading: false }),
      (error: unknown) =>
        !isStale &&
        setState({ loading: false, error: error instanceof ApiError ? error : new ApiError(500, 'Что-то сломалось у нас') }),
    )
    return () => {
      isStale = true
    }
    // load создаётся заново на каждый рендер, за ним следит key
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  return { ...state, reload: useCallback(() => setAttempt((n) => n + 1), []) }
}
