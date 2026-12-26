import { useEffect, useRef, useState } from 'react'
import { asset } from '../utils/asset.ts'

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Props = { name: string; className?: string; isActive?: boolean; children?: React.ReactNode }

// Ролик без звука по кругу: играет, только пока виден
export function Loop({ name, className = '', isActive = true, children }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [isPaused, setPaused] = useState(prefersStill)

  useEffect(() => {
    const element = video.current!
    if (isPaused || !isActive) {
      element.pause()
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      // Браузер может запретить автозапуск: тогда остаётся постер
      if (entry!.isIntersecting) element.play().catch(() => {})
      else element.pause()
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [isPaused, isActive])

  return (
    <div className={`loop ${className}`} data-active={isActive || undefined}>
      <video ref={video} muted loop playsInline preload={isActive ? 'auto' : 'none'} poster={asset(`video/${name}.webp`)} aria-hidden="true" tabIndex={-1}>
        <source src={asset(`video/${name}.webm`)} type="video/webm" />
        <source src={asset(`video/${name}.mp4`)} type="video/mp4" />
      </video>
      {children}
      {isActive && (
        <button className="loop-toggle" type="button" onClick={() => setPaused(!isPaused)} aria-label={isPaused ? 'Включить видео' : 'Остановить видео'}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {isPaused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
          </svg>
        </button>
      )}
    </div>
  )
}
