'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from './Image'
import siteMetadata from '@/data/siteMetadata'

const covers = [
  { file: 'taeyeon_background.webp', position: '84% 28%', mobile: '92% 30%' },
  { file: 'taeyeon_gravity.webp', position: '74% 47%', mobile: '67% 40%' },
  { file: '若叶睦background.webp', position: '58% 25%', mobile: '48% 28%' },
  { file: '若叶睦background 2.webp', position: '52% 35%', mobile: '43% 30%' },
  { file: 'anmi_ukai.webp', position: '61% 26%', mobile: '54% 26%' },
  { file: 'ask_shaohua.webp', position: '53% 34%', mobile: '42% 28%' },
  { file: 'mint_hair_beach.webp', position: '55% 28%', mobile: '40% 30%' },
  { file: 'niko_m0nesy_yacht.webp', position: '54% 47%', mobile: '40% 46%' },
  { file: 'taeyeon_concert_purple.webp', position: '55% 46%', mobile: '44% 36%' },
]

const interval = 5000
const fadeTime = 950
const wrap = (index: number) => (index + covers.length) % covers.length

function useCoverIndex() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    try {
      const saved = Number(sessionStorage.getItem('site-bg-index'))
      if (Number.isInteger(saved) && covers[saved]) setIndex(saved)
    } catch {
      // Storage is optional.
    }
  }, [])
  return [index, setIndex] as const
}

function CoverArrow({ back = false, onClick }: { back?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={back ? '上一张封面' : '下一张封面'}>
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.55"
        aria-hidden="true"
      >
        <path d={back ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} />
      </svg>
    </button>
  )
}

export function HomeCover() {
  const [name, ...rest] = siteMetadata.title.split(' ')
  const scene = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useCoverIndex()
  // Keep the outgoing images mounted through a burst of manual changes.
  const [layers, setLayers] = useState([0])
  const active = layers[0]
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const [visible, setVisible] = useState(false)
  const unavailable = useRef(new Set<number>())
  const running = visible && inView && !paused && active === index

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => setPaused(motion.matches)
    const syncVisibility = () => setVisible(!document.hidden)
    syncMotion()
    syncVisibility()
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    if (scene.current) observer.observe(scene.current)
    document.addEventListener('visibilitychange', syncVisibility)
    motion.addEventListener('change', syncMotion)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
      motion.removeEventListener('change', syncMotion)
    }
  }, [])

  const move = useCallback(
    (step: number) => {
      setIndex((from) => {
        let next = wrap(from + step)
        while (next !== from && unavailable.current.has(next)) next = wrap(next + step)
        return next
      })
    },
    [setIndex]
  )

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => move(1), interval)
    return () => window.clearTimeout(timer)
  }, [running, active, move])

  useEffect(() => {
    if (active === index) return
    const image = scene.current?.querySelector<HTMLImageElement>(`[data-slide="${index}"] img`)
    if (!image) return
    let cancelled = false
    async function reveal(img: HTMLImageElement) {
      try {
        await img.decode()
      } catch {
        if (cancelled) return
        if (!img.naturalWidth) {
          unavailable.current.add(index)
          setIndex(active)
          return
        }
      }
      if (cancelled) return
      setLayers((previous) => [index, ...previous.filter((i) => i !== index)])
      try {
        sessionStorage.setItem('site-bg-index', String(index))
      } catch {
        // Keep the choice in memory when session storage is disabled.
      }
    }
    void reveal(image)
    return () => {
      cancelled = true
    }
  }, [active, index, setIndex])

  useEffect(() => {
    if (layers.length < 2) return
    const timer = window.setTimeout(() => setLayers([active]), fadeTime + 100)
    return () => window.clearTimeout(timer)
  }, [active, layers])

  return (
    <section
      className="cover"
      aria-label="博客封面"
      style={
        {
          '--cover-fade': fadeTime + 'ms',
          '--cover-interval': interval + 'ms',
        } as React.CSSProperties
      }
    >
      <div className="cover-scene" ref={scene} aria-hidden="true">
        {covers.map((cover, i) => {
          if (
            !layers.includes(i) &&
            index !== i &&
            wrap(active + 1) !== i &&
            wrap(active - 1) !== i
          )
            return null
          return (
            <div
              className="cover-photo"
              key={cover.file}
              data-slide={i}
              data-active={i === active}
              data-wide={i < 2}
            >
              <Image
                src={`/static/images/${cover.file}`}
                alt=""
                fill
                priority={i === 0}
                loading="eager"
                fetchPriority={i === active || i === index ? 'high' : 'low'}
                unoptimized
                style={
                  {
                    '--focus': cover.position,
                    '--phone-focus': cover.mobile,
                  } as React.CSSProperties
                }
              />
            </div>
          )
        })}
      </div>
      <div className="cover-copy">
        <h1>
          {name} <em>{rest.join(' ')}</em>
        </h1>
        <p>
          随笔 <span>·</span> 学习笔记 <span>·</span> 项目实践
        </p>
      </div>
      <div className="cover-controls" role="group" aria-label="封面轮播">
        <span className="sr-only" aria-live={paused ? 'polite' : 'off'}>
          第 {active + 1} 张，共 {covers.length} 张
        </span>
        <CoverArrow back onClick={() => move(-1)} />
        <button
          type="button"
          aria-label={paused ? '开始自动轮播' : '暂停自动轮播'}
          onClick={() => setPaused((value) => !value)}
        >
          <svg width="29" height="29" viewBox="0 0 32 32" aria-hidden="true" fill="none">
            <circle cx="16" cy="16" r="13" stroke="currentColor" opacity=".26" />
            {running && (
              <circle
                key={active}
                className="cover-countdown"
                cx="16"
                cy="16"
                r="13"
                pathLength="1"
                strokeWidth="1.5"
                strokeLinecap="round"
                transform="rotate(-90 16 16)"
              />
            )}
            {paused ? (
              <path fill="currentColor" d="M13 10.5 22 16l-9 5.5z" />
            ) : (
              <path
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                d="M13.5 12v8m5-8v8"
              />
            )}
          </svg>
        </button>
        <CoverArrow onClick={() => move(1)} />
      </div>
    </section>
  )
}

export default function RandomBackground({ basePath = '' }: { basePath?: string }) {
  const path = usePathname().replace(/\/+$/, '') || '/'
  if (path === '/' || path === '/study') return null
  return (
    <PageBackdrop
      key={path}
      basePath={basePath}
      tribute={/^\/(blog|articles)\/niko-2016-2026$/.test(path)}
    />
  )
}

function PageBackdrop({ basePath, tribute }: { basePath: string; tribute: boolean }) {
  const [index] = useCoverIndex()
  const cover = covers[index]
  const file = tribute ? 'niko-cologne-major-2026.jpg' : cover.file
  return (
    <div
      aria-hidden="true"
      className="page-backdrop"
      data-tribute={tribute}
      style={{
        backgroundImage: `url("${basePath}/static/images/${file}")`,
        backgroundPosition: tribute ? '62% center' : cover.position,
      }}
    />
  )
}
