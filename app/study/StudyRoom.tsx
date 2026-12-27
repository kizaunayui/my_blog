'use client'

import { useEffect, useRef, useState } from 'react'
import Link from '@/components/Link'
import { elapsedAt, formatClock, initialTimer, readTimer, storageKey, toggleTimer } from './timer'
import type { Timer } from './timer'
import styles from './study.module.css'

const backgrounds = [
  { file: 'taeyeon_gravity.webp', position: '73% center' },
  { file: '若叶睦background.webp', position: '72% center' },
  { file: 'study-blue-hour-rooftop.webp', position: '72% center' },
  { file: 'study-birch-forest.jpg', position: 'center' },
]
const rotationInterval = 5 * 60_000
const localClock = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export default function StudyRoom({ basePath }: { basePath: string }) {
  const [timer, setTimer] = useState(initialTimer)
  const [now, setNow] = useState(0)
  const [scene, setScene] = useState(0)
  const [autoRotate, setAutoRotate] = useState(true)
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [fullscreenNotice, setFullscreenNotice] = useState('')
  const room = useRef<HTMLElement>(null)
  const running = timer.startedAt !== null

  useEffect(() => {
    const target = room.current
    setCanFullscreen(document.fullscreenEnabled && typeof target?.requestFullscreen === 'function')
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === target)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    function sync(event?: StorageEvent) {
      if (event && event.key !== storageKey && event.key !== null) return
      setTimer(readTimer())
      setNow(Date.now())
    }

    sync()
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    function pauseForReducedMotion() {
      if (preference.matches) setAutoRotate(false)
    }
    pauseForReducedMotion()
    preference.addEventListener('change', pauseForReducedMotion)
    return () => preference.removeEventListener('change', pauseForReducedMotion)
  }, [])

  useEffect(() => {
    if (!autoRotate) return
    const rotation = window.setInterval(() => {
      setScene((index) => (index + 1) % backgrounds.length)
    }, rotationInterval)
    return () => window.clearInterval(rotation)
  }, [autoRotate])

  useEffect(() => {
    let tick: number
    function updateClock() {
      window.clearTimeout(tick)
      const time = Date.now()
      setNow(time)
      tick = window.setTimeout(updateClock, running ? 250 : 60_000 - (time % 60_000))
    }
    updateClock()
    document.addEventListener('visibilitychange', updateClock)
    return () => {
      window.clearTimeout(tick)
      document.removeEventListener('visibilitychange', updateClock)
    }
  }, [running])

  function save(next: Timer, time: number) {
    setNow(time)
    setTimer(next)
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // The current session still works with storage disabled.
    }
  }

  async function toggleFullscreen() {
    const target = room.current
    if (!target) return
    setFullscreenNotice('')
    try {
      if (document.fullscreenElement === target) await document.exitFullscreen()
      else await target.requestFullscreen()
    } catch {
      setFullscreenNotice('浏览器未能切换全屏。')
    }
  }

  const elapsed = elapsedAt(timer, now)
  const localTime = now ? localClock.format(now) : ''

  return (
    <section ref={room} className={styles.room} aria-labelledby="study-title">
      <div className={styles.backdrop} aria-hidden="true">
        {backgrounds.map(({ file, position }, index) => (
          <div
            key={file}
            className={styles.scene}
            data-active={scene === index}
            style={{
              backgroundImage: `url("${basePath}/static/images/${encodeURIComponent(file)}")`,
              backgroundPosition: position,
            }}
          />
        ))}
      </div>

      <Link href="/" className={styles.home} aria-label="返回首页">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M21 12H3m7-7-7 7 7 7" />
        </svg>
        首页
      </Link>

      <div className={styles.viewControls}>
        <time className={styles.localTime} dateTime={localTime || undefined} title="当地时间">
          <span className="sr-only">当地时间 </span>
          {localTime}
        </time>
        <button
          type="button"
          className={styles.sceneControl}
          onClick={() => setAutoRotate((value) => !value)}
          title={autoRotate ? '暂停自动换景' : '每五分钟切换背景'}
        >
          {autoRotate ? '固定背景' : '自动换景'}
        </button>
        <button
          type="button"
          className={styles.sceneControl}
          onClick={() => setScene((index) => (index + 1) % backgrounds.length)}
          title="切换到下一张背景"
        >
          换景
        </button>
        {canFullscreen && (
          <button
            type="button"
            className={styles.fullscreen}
            onClick={toggleFullscreen}
            aria-label={fullscreen ? '退出全屏' : '全屏'}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
            >
              <path
                d={
                  fullscreen
                    ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'
                    : 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5'
                }
              />
            </svg>
            <span>{fullscreen ? '退出全屏' : '全屏'}</span>
          </button>
        )}
        <span role="status" className={styles.fullscreenNotice}>
          {fullscreenNotice}
        </span>
      </div>

      <div className={styles.desk}>
        <h1 id="study-title">自习室</h1>
        <div className={styles.clock} role="timer">
          {formatClock(elapsed)}
        </div>
        <div className={styles.actions}>
          <button
            className={styles.primary}
            type="button"
            onClick={() => {
              const time = Date.now()
              save(toggleTimer(timer, time), time)
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
              <path d={running ? 'M3.5 2h3v12h-3zm6 0h3v12h-3z' : 'M4 1.75 14 8 4 14.25Z'} />
            </svg>
            {running ? '暂停' : elapsed > 0 ? '继续' : '开始学习'}
          </button>
          <button
            className={styles.reset}
            type="button"
            disabled={!running && elapsed === 0}
            onClick={() => save(initialTimer, Date.now())}
          >
            重置
          </button>
        </div>
      </div>
    </section>
  )
}
