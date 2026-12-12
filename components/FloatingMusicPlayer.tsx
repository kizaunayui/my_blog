'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import MusicPlayer, { usePlayer } from './MusicPlayer'

export default function FloatingMusicPlayer() {
  const pathname = usePathname()
  const { playing } = usePlayer()
  const [open, setOpen] = useState(false)
  const [inlineVisible, setInlineVisible] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)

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

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])

  return (
    <div className="music-floating-shell" hidden={inlineVisible && !open}>
      <button
        ref={trigger}
        type="button"
        className="music-trigger"
        data-playing={playing}
        aria-label={open ? '关闭音乐播放器' : '打开音乐播放器'}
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
      {open && <MusicPlayer />}
    </div>
  )
}
