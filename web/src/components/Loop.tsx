import { useEffect, useRef, useState } from 'react'
import { asset } from '../utils/asset.ts'
import { prefersStill } from '../utils/prefersStill.ts'
import { PauseButton } from './PauseButton.tsx'

type Props = { name: string; className?: string; isActive?: boolean; isPaused?: boolean }

// Ролик без звука по кругу: играет, только пока виден. С isPaused кнопку паузы рисует родитель
export function Loop({ name, className = '', isActive = true, isPaused }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [ownPaused, setOwnPaused] = useState(prefersStill)
  const isStopped = isPaused ?? ownPaused

  useEffect(() => {
    const element = video.current!
    if (!isActive || isStopped) {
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
  }, [isActive, isStopped])

  return (
    <div className={`loop ${className}`} data-active={isActive || undefined}>
      <video ref={video} muted loop playsInline preload={isActive ? 'auto' : 'none'} poster={asset(`video/${name}.webp`)} aria-hidden="true" tabIndex={-1}>
        <source src={asset(`video/${name}.webm`)} type="video/webm" />
        <source src={asset(`video/${name}.mp4`)} type="video/mp4" />
      </video>
      {isPaused === undefined && <PauseButton isPaused={ownPaused} onChange={setOwnPaused} />}
    </div>
  )
}
