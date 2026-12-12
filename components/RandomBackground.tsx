'use client'

import { useEffect, useState } from 'react'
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

function useCover() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    try {
      const saved = Number(sessionStorage.getItem('site-bg-index'))
      if (Number.isInteger(saved) && covers[saved]) setIndex(saved)
    } catch {
      // Storage is optional. The controls still work in private browsing.
    }
  }, [])
  function move(step: number) {
    const next = (index + step + covers.length) % covers.length
    setIndex(next)
    try {
      sessionStorage.setItem('site-bg-index', String(next))
    } catch {
      // Keep the choice in memory for this visit.
    }
  }
  return { index, move, cover: covers[index] }
}

export function HomeCover() {
  const { index, move, cover } = useCover()
  const [name, ...rest] = siteMetadata.title.split(' ')
  return (
    <section className="cover" aria-label="博客封面">
      <div className="cover-scene" aria-hidden="true">
        <div className="cover-photo" data-wide={index === 0 || index === 1}>
          <Image
            src={`/static/images/${cover.file}`}
            alt=""
            fill
            priority
            unoptimized
            style={
              { '--focus': cover.position, '--phone-focus': cover.mobile } as React.CSSProperties
            }
          />
        </div>
      </div>
      <div className="cover-copy">
        <h1>
          {name} <em>{rest.join(' ')}</em>
        </h1>
        <p>
          随笔 <span>·</span> 学习笔记 <span>·</span> 项目实践
        </p>
      </div>
      <div className="cover-controls">
        <span className="sr-only" aria-live="polite">
          第 {index + 1} 张，共 {covers.length} 张
        </span>
        {[-1, 1].map((step) => (
          <button
            type="button"
            key={step}
            onClick={() => move(step)}
            aria-label={step < 0 ? '上一张封面' : '下一张封面'}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <path d={step < 0 ? 'M12 5 7 10l5 5' : 'm8 5 5 5-5 5'} />
            </svg>
          </button>
        ))}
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
  const { cover } = useCover()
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
