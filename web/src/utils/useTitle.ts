import { useEffect } from 'react'

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — Second Paw` : 'Second Paw — приют для собак и кошек во Львове'
  }, [title])
}
