type Props = { isPaused: boolean; onChange: (isPaused: boolean) => void }

export function PauseButton({ isPaused, onChange }: Props) {
  return (
    <button className="pause" type="button" onClick={() => onChange(!isPaused)} aria-label={isPaused ? 'Включить видео' : 'Остановить видео'}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        {isPaused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
      </svg>
    </button>
  )
}
