'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from './Image'
import siteMetadata from '@/data/siteMetadata'

const covers = [
  { file: 'taeyeon_background.webp', position: '84% 28%', mobile: '92% 30%' },
  { file: 'taeyeon_gravity.webp', position: '74% 47%', mobile: '67% 40%' },
  { file: '若叶睦background.webp', position: '58% 25%', mobile: '28% 28%', shade: true },
  { file: '若叶睦background 2.webp', position: '52% 35%', mobile: '27% 30%', shade: true },
  { file: 'anmi_ukai.webp', position: '61% 26%', mobile: '37% 26%', shade: true },
  { file: 'ask_shaohua.webp', position: '53% 34%', mobile: '23% 28%', shade: true },
  { file: 'mint_hair_beach.webp', position: '55% 28%', mobile: '1% 40%', shade: true },
  { file: 'niko_m0nesy_yacht.webp', position: '54% 47%', mobile: '40% 46%' },
  { file: 'taeyeon_concert_purple.webp', position: '55% 46%', mobile: '8% 40%' },
]

const interval = 8000
const fadeTime = 950

function savedCover() {
  try {
    const value = sessionStorage.getItem('site-bg-index')
    if (value !== null && covers[Number(value)]) return Number(value)
  } catch {
    // Storage is optional.
  }
}

function shuffle(pool: number[], avoid?: number) {
  const order = [...pool]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (order.length > 1 && order[0] === avoid) {
    const j = 1 + Math.floor(Math.random() * (order.length - 1))
    ;[order[0], order[j]] = [order[j], order[0]]
  }
  return order
}

// Queue both directions so preloading and the arrows use the same shuffled order.
function createRotation(first?: number, unavailable = new Set<number>()) {
  const pool = covers.map((_, i) => i).filter((i) => !unavailable.has(i))
  const ahead = shuffle(pool.filter((i) => i !== first))
  const behind: number[] = []
  let index = first ?? ahead.shift()!

  function current() {
    if (!behind.length) behind.push(...shuffle(pool, index))
    if (!ahead.length) ahead.push(...shuffle(pool, index))
    return { index, previous: behind[0], next: ahead[0] }
  }

  function move(step: number) {
    const [from, to] = step > 0 ? [ahead, behind] : [behind, ahead]
    to.unshift(index)
    if (to.length > covers.length * 3) to.pop()
    index = from.shift()!
    return current()
  }

  return { current, move }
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
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const rotation = useRef<ReturnType<typeof createRotation> | null>(null)
  const [{ index, previous, next }, setSelection] = useState({ index: 0, previous: 0, next: 0 })
  // Keep the outgoing images mounted through a burst of manual changes.
  const [layers, setLayers] = useState([0])
  const active = layers[0]
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const [visible, setVisible] = useState(false)
  const unavailable = useRef(new Set<number>())
  const running = visible && inView && !paused && active === index

  useEffect(() => {
    // Randomize only after hydration so the server and first client render match.
    rotation.current ??= createRotation(savedCover())
    setSelection(rotation.current.current())
  }, [])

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

  const move = useCallback((step: number) => {
    if (rotation.current) setSelection(rotation.current.move(step))
  }, [])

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
          rotation.current = createRotation(active, unavailable.current)
          setSelection(rotation.current.current())
          return
        }
      }
      if (cancelled) return
      setLayers((previous) => [index, ...previous.filter((i) => i !== index)])
    }
    void reveal(image)
    return () => {
      cancelled = true
    }
  }, [active, index])

  useEffect(() => {
    if (active !== rotation.current?.current().index) return
    try {
      sessionStorage.setItem('site-bg-index', String(active))
    } catch {
      // Keep the choice in memory when session storage is disabled.
    }
  }, [active])

  useEffect(() => {
    if (layers.length < 2) return
    const timer = window.setTimeout(() => setLayers([active]), fadeTime + 100)
    return () => window.clearTimeout(timer)
  }, [active, layers])

  return (
    <section
      className="cover"
      aria-label="博客封面"
      onPointerDown={(event) => {
        swipe.current =
          event.pointerType === 'touch' &&
          event.isPrimary &&
          !(event.target as Element).closest('.cover-controls')
            ? { x: event.clientX, y: event.clientY }
            : null
      }}
      onPointerCancel={() => {
        swipe.current = null
      }}
      onPointerUp={(event) => {
        const start = swipe.current
        swipe.current = null
        if (!start || event.pointerType !== 'touch') return
        const dx = event.clientX - start.x
        const dy = event.clientY - start.y
        if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
      }}
      style={
        {
          '--cover-fade': fadeTime + 'ms',
          '--cover-interval': interval + 'ms',
        } as React.CSSProperties
      }
    >
      <div className="cover-scene" ref={scene} aria-hidden="true">
        {covers.map((cover, i) => {
          if (!layers.includes(i) && index !== i && next !== i && previous !== i) return null
          return (
            <div
              className="cover-photo"
              key={cover.file}
              data-slide={i}
              data-active={i === active}
              data-wide={i < 2}
              data-shade={cover.shade}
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
  const readingPage = /^\/(articles|blog|about)(?:\/|$)/.test(path)
  return (
    <PageBackdrop
      key={path}
      basePath={basePath}
      readingPage={readingPage}
      tribute={/^\/(blog|articles)\/niko-2016-2026$/.test(path)}
    />
  )
}

function PageBackdrop({
  basePath,
  tribute,
  readingPage,
}: {
  basePath: string
  tribute: boolean
  readingPage: boolean
}) {
  const [index, setIndex] = useState(0)
  useEffect(() => setIndex(savedCover() ?? 0), [])
  const cover = covers[index]
  const file = tribute ? 'niko-cologne-major-2026.jpg' : cover.file
  return (
    <div
      aria-hidden="true"
      className="page-backdrop"
      data-tribute={tribute}
      data-reading-page={readingPage || undefined}
      style={{
        backgroundImage: `url("${basePath}/static/images/${file}")`,
        backgroundPosition: tribute ? '62% center' : cover.position,
      }}
    />
  )
}
