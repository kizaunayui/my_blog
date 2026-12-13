'use client'

import Image from 'next/image'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { albums } from '@/data/albumsData'

const songs = [
  {
    title: 'wind,glass,girls',
    artist: '牛尾憲輔',
    duration: 277,
    file: 'wind-glass-girls',
    albumId: '5yfxJ3DGaH6T2vk47J7MyY',
  },
  {
    title: 'Gravity',
    artist: 'TAEYEON',
    duration: 238,
    file: 'gravity',
    albumId: '0h6wCpdgpSOAbYDDYJVuwr',
  },
  {
    title: 'Mice on Venus',
    artist: 'C418',
    duration: 281,
    file: 'mice-on-venus',
    albumId: '3Gt7rOjcZQoHCfnKl5AkK7',
  },
].map((song) => ({
  ...song,
  album: albums.find((album) => album.id === song.albumId),
}))

function formatTime(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

function usePlayback() {
  const audio = useRef<HTMLAudioElement>(null)
  const continuePlayback = useRef(false)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState(false)
  const song = songs[index]

  useEffect(() => {
    // A cached track can finish loading its metadata before hydration.
    const initialDuration = audio.current?.duration
    if (initialDuration && Number.isFinite(initialDuration)) setDuration(initialDuration)
  }, [])

  async function play() {
    setError(false)
    try {
      await audio.current?.play()
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) setError(true)
    }
  }

  function select(next: number) {
    const element = audio.current
    if (!element || next === index) return
    continuePlayback.current = !element.paused || element.ended
    setError(false)
    setTime(0)
    setDuration(0)
    setIndex(next)
  }

  function onMetadata(element: HTMLAudioElement) {
    if (Number.isFinite(element.duration)) setDuration(element.duration)
    if (continuePlayback.current) {
      continuePlayback.current = false
      void play()
    }
  }

  function skip(step: number) {
    select((index + songs.length + step) % songs.length)
  }

  function seek(value: number) {
    if (!audio.current) return
    audio.current.currentTime = value
    setTime(value)
  }

  return {
    audio,
    song,
    index,
    playing,
    time,
    duration: duration || song.duration,
    error,
    setPlaying,
    onMetadata,
    setTime,
    setError,
    select,
    skip,
    seek,
    toggle: () => (audio.current?.paused ? play() : audio.current?.pause()),
  }
}

const Playback = createContext<ReturnType<typeof usePlayback> | null>(null)

export function MusicProvider({ children }: { children: ReactNode }) {
  const player = usePlayback()
  return (
    <Playback.Provider value={player}>
      {children}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={player.audio}
        src={`${process.env.BASE_PATH || ''}/music/${player.song.file}.mp3`}
        preload="metadata"
        onPlay={() => player.setPlaying(true)}
        onPause={() => player.setPlaying(false)}
        onEnded={() => player.skip(1)}
        onTimeUpdate={(event) => player.setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => player.onMetadata(event.currentTarget)}
        onError={() => {
          player.setPlaying(false)
          player.setError(true)
        }}
      />
    </Playback.Provider>
  )
}

export function usePlayer() {
  const value = useContext(Playback)
  if (!value) throw new Error('MusicPlayer requires MusicProvider')
  return value
}

export default function MusicPlayer() {
  const { song, playing, time, duration, index, error, select, skip, seek, toggle } = usePlayer()
  const [open, setOpen] = useState(false)
  return (
    <div className="turntable">
      <div className="track">
        <div className="sleeve" data-playing={playing}>
          {song.album ? (
            <Image
              key={song.album.id}
              src={song.album.cover}
              alt={`${song.album.title} 专辑封面`}
              width={100}
              height={100}
              loading="eager"
            />
          ) : (
            <span
              aria-hidden="true"
              className="grid aspect-square w-3/4 place-items-center rounded-sm bg-neutral-800"
            >
              ♫
            </span>
          )}
        </div>
        <div className="track-info">
          <div aria-live="polite">
            <strong>{song.title}</strong>
            <p>{song.artist}</p>
          </div>
          <div className="track-controls">
            <button onClick={() => skip(-1)} aria-label="上一首">
              <svg viewBox="0 0 24 24">
                <path d="M5 5h2v14H5zm4 7 10 7V5z" />
              </svg>
            </button>
            <button onClick={toggle} className="play" aria-label={playing ? '暂停' : '播放'}>
              <svg viewBox="0 0 24 24">
                <path d={playing ? 'M6 5h4v14H6zm8 0h4v14h-4z' : 'M6 4v16l13-8z'} />
              </svg>
            </button>
            <button onClick={() => skip(1)} aria-label="下一首">
              <svg viewBox="0 0 24 24">
                <path d="m5 5 10 7-10 7zm12 0h2v14h-2z" />
              </svg>
            </button>
            <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="播放列表">
              <svg viewBox="0 0 24 24">
                <path d="M3 5h18v2H3zm0 6h18v2H3zm0 6h12v2H3z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div className="track-time">
        <span>{formatTime(time)}</span>
        <input
          type="range"
          aria-label="播放进度"
          min="0"
          max={duration}
          step="1"
          value={time}
          onChange={(e) => seek(Number(e.target.value))}
          style={{ '--progress': (time / duration) * 100 + '%' } as React.CSSProperties}
        />
        <span>{formatTime(duration)}</span>
      </div>
      {error && <p role="status">音频暂不可用，请切换曲目或重试。</p>}
      {open && (
        <div className="track-list">
          {songs.map((item, i) => (
            <button
              key={item.file}
              aria-current={i === index}
              onClick={() => {
                select(i)
                setOpen(false)
              }}
            >
              {item.title}
              {i === index && (
                <span className="track-meter" aria-hidden="true" data-playing={playing}>
                  <span />
                  <span />
                  <span />
                </span>
              )}
              <span>{formatTime(item.duration)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
