'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import GithubSlugger from 'github-slugger'
import type { Toc } from 'pliny/mdx-plugins'

type PostTableOfContentsProps = {
  toc?: Toc
  hasComments?: boolean
}

export default function PostTableOfContents({ toc, hasComments }: PostTableOfContentsProps) {
  const [expanded, setExpanded] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const outline = useRef<HTMLDivElement>(null)
  const [reading, setReading] = useState(false)
  const [headings, setHeadings] = useState<Toc>(() =>
    (toc ?? []).filter((item) => item.depth >= 2 && item.depth <= 3)
  )
  const [activeId, setActiveId] = useState(() => headings[0]?.url.slice(1) || '')

  useEffect(() => {
    const slugger = new GithubSlugger()
    const renderedHeadings = Array.from(
      document.querySelectorAll<HTMLElement>('.post-content-card h2, .post-content-card h3')
    ).map((element) => {
      const value = element.textContent?.trim() || ''
      const generatedId = slugger.slug(value)
      const id = element.id || generatedId

      if (!element.id) element.id = id

      return { value, url: `#${id}`, depth: Number(element.tagName.slice(1)) }
    })

    setHeadings(renderedHeadings)
    setActiveId(renderedHeadings[0]?.url.slice(1) || '')
    setExpanded(false)
  }, [toc])

  useEffect(() => {
    if (headings.length === 0) return

    const elements = headings
      .map((item) => document.getElementById(item.url.slice(1)))
      .filter((element): element is HTMLElement => Boolean(element))

    if (elements.length === 0) return

    const updateActiveHeading = () => {
      const current = elements.reduce((active, element) => {
        return element.getBoundingClientRect().top <= 160 ? element : active
      }, elements[0])

      setActiveId(current.id)
      setReading(elements[0].getBoundingClientRect().top <= 160)
    }

    updateActiveHeading()
    window.addEventListener('scroll', updateActiveHeading, { passive: true })
    window.addEventListener('resize', updateActiveHeading)

    return () => {
      window.removeEventListener('scroll', updateActiveHeading)
      window.removeEventListener('resize', updateActiveHeading)
    }
  }, [headings])

  useEffect(() => {
    const list = outline.current
    const selected = list?.querySelector('[aria-current="location"]')
    if (!list || !selected || !list.clientHeight) return
    const bounds = list.getBoundingClientRect()
    const link = selected.getBoundingClientRect()
    if (link.bottom > bounds.bottom || link.top < bounds.top) {
      list.scrollTop += link.top - bounds.top - (bounds.height - link.height) / 2
    }
  }, [activeId, expanded])

  useEffect(() => {
    if (!expanded) return
    const closeOutside = (event: Event) => {
      if (!outline.current?.parentElement?.contains(event.target as Node)) setExpanded(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [expanded])

  if (headings.length === 0) return null
  const index = headings.findIndex((item) => item.url === `#${activeId}`)

  function closeOnEscape(event: KeyboardEvent) {
    if (expanded && event.key === 'Escape') {
      setExpanded(false)
      toggle.current?.focus()
    }
  }

  return (
    <aside className="post-toc" aria-label="文章目录">
      <nav>
        <p className="post-toc-title">
          文章目录
          <span aria-hidden="true">
            {String(index + 1).padStart(2, '0')} / {String(headings.length).padStart(2, '0')}
          </span>
        </p>
        <button
          type="button"
          ref={toggle}
          className="post-toc-toggle"
          aria-expanded={expanded}
          aria-controls="post-outline"
          onKeyDown={closeOnEscape}
          onClick={() => setExpanded(!expanded)}
        >
          <span className="outline-label">
            {reading && index >= 0 ? (
              <>
                <span className="sr-only">当前章节</span>
                <small>目录</small> {headings[index].value}
              </>
            ) : (
              <>
                文章目录 <small>{headings.length} 节</small>
              </>
            )}
          </span>
          <span className="disclosure-label">{expanded ? '收起' : '展开'}</span>
        </button>
        <div id="post-outline" ref={outline}>
          <ol className="post-toc-list">
            {headings.map((heading) => {
              const id = heading.url.slice(1)

              return (
                <li
                  key={heading.url}
                  className={heading.depth === 3 ? 'post-toc-child' : undefined}
                >
                  <a
                    href={heading.url}
                    onKeyDown={closeOnEscape}
                    className={activeId === id ? 'is-active' : undefined}
                    aria-current={activeId === id ? 'location' : undefined}
                    onClick={(event) => {
                      const target = document.getElementById(id)
                      if (!target) return

                      event.preventDefault()
                      setExpanded(false)
                      // Resolve the destination after the narrow-screen outline collapses.
                      requestAnimationFrame(() => {
                        target.scrollIntoView({ block: 'start' })
                      })
                      window.history.replaceState(null, '', heading.url)
                      setActiveId(id)
                    }}
                  >
                    {heading.value}
                  </a>
                </li>
              )
            })}
          </ol>
          {hasComments && (
            <a
              className="post-toc-comments"
              href="#comment"
              onKeyDown={closeOnEscape}
              onClick={() => setExpanded(false)}
            >
              前往评论 ↓
            </a>
          )}
        </div>
      </nav>
    </aside>
  )
}
