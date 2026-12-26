import { useEffect, useRef, useState } from 'react'
import { asset } from '../utils/asset.ts'
import { prefersStill } from '../utils/prefersStill.ts'

export type Step = { title: string; text: string; image: string; position?: string }

// Поводок проходит через секцию змейкой за фотографиями и тянется вслед за прокруткой
export function Path({ steps }: { steps: Step[] }) {
  const root = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPathElement>(null)
  const tag = useRef<SVGGElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      setSize({ w: Math.round(width), h: Math.round(height) })
    })
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (prefersStill()) return
    let frame = 0
    const draw = () => {
      frame = 0
      const box = root.current!.getBoundingClientRect()
      const progress = (window.innerHeight * 0.72 - box.top) / box.height
      line.current!.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, progress)))
      tag.current!.classList.toggle('waiting', progress < 1)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [size])

  return (
    <div className="path" ref={root}>
      <svg className="path-line" width={size.w} height={size.h} aria-hidden="true">
        <path ref={line} pathLength={1} d={size.w ? snake(size.w, size.h, steps.length) : ''} />
        {/* Жетон-лапка на конце поводка, появляется, когда лента дошла */}
        <g transform={isNarrow() ? `translate(14 ${size.h}) scale(0.5)` : `translate(${size.w / 2} ${size.h})`}>
          <g className="path-tag" ref={tag}>
            <circle r="52" />
            <path d="M0 -4C12 -4 27 11 27 22C27 32 18 34 11 31C4 28 -4 28 -11 31C-18 34 -27 32 -27 22C-27 11 -12 -4 0 -4Z" />
            <ellipse cx="-27" cy="-5" rx="7.5" ry="10.5" transform="rotate(-28 -27 -5)" />
            <ellipse cx="-10.5" cy="-20" rx="8" ry="11.5" transform="rotate(-8 -10.5 -20)" />
            <ellipse cx="10.5" cy="-20" rx="8" ry="11.5" transform="rotate(8 10.5 -20)" />
            <ellipse cx="27" cy="-5" rx="7.5" ry="10.5" transform="rotate(28 27 -5)" />
          </g>
        </g>
      </svg>
      <ol>
        {steps.map((step) => (
          <li key={step.title}>
            <div className="path-text">
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
            <img
              src={asset(`img/${step.image}-960.webp`)}
              srcSet={`${asset(`img/${step.image}-960.webp`)} 960w, ${asset(`img/${step.image}-1920.webp`)} 1920w`}
              sizes="(max-width: 760px) 90vw, 42vw"
              style={{ objectPosition: step.position }}
              alt=""
              loading="lazy"
            />
          </li>
        ))}
      </ol>
    </div>
  )
}

// Та же граница, что в home.css
const isNarrow = () => window.matchMedia('(max-width: 760px)').matches

function snake(w: number, h: number, count: number) {
  if (isNarrow()) return `M14 0V${h}`
  const row = h / count
  const reach = w * 0.32
  // Начало спрятано за серединой первого фото
  let d = `M${w * 0.805} ${row * 0.5}C${w * 0.805} ${row * 0.7} ${w / 2 + reach} ${row * 0.85} ${w / 2} ${row}`
  for (let i = 1; i < count; i++) {
    const side = i % 2 ? -1 : 1
    const x = w / 2 + side * reach
    d += `C${x} ${row * (i + 0.15)} ${x} ${row * (i + 0.85)} ${w / 2} ${row * (i + 1)}`
  }
  return d
}
