'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import MusicPlayer, { usePlayer } from './MusicPlayer'

export default function FloatingMusicPlayer() {
  const pathname = usePathname()
  const { playing } = usePlayer()
  const [open, setOpen] = useState(false)
  const [inlineVisible, setInlineVisible] = useState(false)
  const [revealHeader, setRevealHeader] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const shell = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setOpen(false)
    const player = document.querySelector('.journal-aside .turntable')
    if (!player) {
      setInlineVisible(false)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setInlineVisible(entry.isIntersecting))
    observer.observe(player)
    return () => observer.disconnect()
  }, [pathname])

  // On small screens a return scroll brings playback controls back within reach.
  useEffect(() => {
    setRevealHeader(false)
    if (!playing) return
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 10 && y > 0) return
      setRevealHeader(y > 90 && y < last)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [playing, pathname])

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    const closeOutside = (event: Event) => {
      if (!shell.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  return (
    <div
      ref={shell}
      className="music-floating-shell"
      data-inline-visible={inlineVisible && !open}
      data-reveal-header={revealHeader || open}
    >
      <button
        ref={trigger}
        type="button"
        className="music-trigger"
        data-playing={playing}
        aria-label={open ? '关闭音乐播放器' : '打开音乐播放器'}
        aria-controls={open ? 'music-panel' : undefined}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {open ? (
            <path d="m6 6 12 12M6 18 18 6" />
          ) : (
            <>
              <path d="M9 18V6l11-2v12M9 9l11-2" />
              <ellipse cx="6" cy="18" rx="3" ry="2.5" />
              <ellipse cx="17" cy="16" rx="3" ry="2.5" />
            </>
          )}
        </svg>
      </button>
      {open && (
        <div id="music-panel">
          <MusicPlayer />
        </div>
      )}
    </div>
  )
}
