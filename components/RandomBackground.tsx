'use client'

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { usePathname } from 'next/navigation'
import Image from './Image'
import Link from './Link'
import siteMetadata from '@/data/siteMetadata'

const covers = [
  { file: 'taeyeon_background.webp', position: '84% 28%', mobile: '92% 30%' },
  { file: 'taeyeon_gravity.webp', position: '74% 41%', mobile: '67% 40%' },
  { file: '若叶睦background.webp', position: '58% 25%', mobile: '28% 28%', shade: true },
  { file: '若叶睦background 2.webp', position: '52% 20%', mobile: '27% 30%', shade: true },
  { file: 'anmi_ukai.webp', position: '61% 4%', mobile: '31% 8%', shade: true, high: true },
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

type CoverArrowProps = {
  back?: boolean
  onClick: () => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
}

function CoverArrow({ back = false, ...handlers }: CoverArrowProps) {
  return (
    <button type="button" {...handlers} aria-label={back ? '上一张封面' : '下一张封面'}>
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
  const [preloadNeighbors, setPreloadNeighbors] = useState(false)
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

  function onArrowKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  // Give the first portrait and text priority. Warm both directions before the
  // first rotation, or as soon as someone reaches for the controls.
  useEffect(() => {
    if (!running || preloadNeighbors) return
    const timer = window.setTimeout(() => setPreloadNeighbors(true), 1800)
    return () => window.clearTimeout(timer)
  }, [running, preloadNeighbors])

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
          !(event.target as Element).closest('.cover-controls, a')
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
          const neighbor = preloadNeighbors && (i === next || i === previous)
          if (!layers.includes(i) && index !== i && !neighbor) return null
          return (
            <div
              className="cover-photo"
              key={cover.file}
              data-slide={i}
              data-active={i === active}
              data-wide={i < 2}
              data-shade={cover.shade}
              data-high={cover.high}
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
        <div className="cover-edition" lang="en">
          <svg width="34" height="24" viewBox="0 0 34 24" fill="none" aria-hidden="true">
            <ellipse
              cx="16"
              cy="13"
              rx="15"
              ry="5"
              transform="rotate(-24 16 13)"
              stroke="currentColor"
            />
            <path
              d="M15 1c.8 7 2 9 8 10-6 1-7.2 3-8 10-.8-7-2-9-8-10 6-1 7.2-3 8-10Z"
              fill="currentColor"
            />
            <circle cx="28" cy="4" r="2" fill="var(--gravity-blue)" />
          </svg>
          Digital Garden
        </div>
        <h1>
          {name} <em>{rest.join(' ')}</em>
        </h1>
        <nav className="cover-links" aria-label="按主题浏览">
          <Link href="/tags/随笔" prefetch={false}>
            随笔
          </Link>
          <Link href="/tags/学习笔记" prefetch={false}>
            学习笔记
          </Link>
          <Link href="/content/projects">项目实践</Link>
        </nav>
      </div>
      <div
        className="cover-controls"
        role="group"
        aria-label="封面轮播"
        onFocus={() => setPreloadNeighbors(true)}
        onPointerEnter={() => setPreloadNeighbors(true)}
      >
        <span className="cover-index" aria-hidden="true">
          {String(active + 1).padStart(2, '0')}
          <span>/</span>
          {String(covers.length).padStart(2, '0')}
        </span>
        <span className="sr-only" aria-live={paused ? 'polite' : 'off'}>
          第 {active + 1} 张，共 {covers.length} 张
        </span>
        <CoverArrow back onClick={() => move(-1)} onKeyDown={onArrowKey} />
        <button
          type="button"
          aria-label={paused ? '开始自动轮播' : '暂停自动轮播'}
          onClick={() => setPaused((value) => !value)}
          onKeyDown={onArrowKey}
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
        <CoverArrow onClick={() => move(1)} onKeyDown={onArrowKey} />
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
