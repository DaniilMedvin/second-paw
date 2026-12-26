import { useEffect, useRef } from 'react'
import { asset } from '../utils/asset.ts'

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Props = { name: string; className?: string; isActive?: boolean }

// Ролик без звука по кругу: играет, только пока виден
export function Loop({ name, className = '', isActive = true }: Props) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const element = video.current!
    if (!isActive || prefersStill()) {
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
  }, [isActive])

  return (
    <div className={`loop ${className}`} data-active={isActive || undefined}>
      <video ref={video} muted loop playsInline preload={isActive ? 'auto' : 'none'} poster={asset(`video/${name}.webp`)} aria-hidden="true" tabIndex={-1}>
        <source src={asset(`video/${name}.webm`)} type="video/webm" />
        <source src={asset(`video/${name}.mp4`)} type="video/mp4" />
      </video>
    </div>
  )
}
