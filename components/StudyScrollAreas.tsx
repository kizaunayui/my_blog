'use client'

import { useEffect } from 'react'

export default function StudyScrollAreas() {
  useEffect(() => {
    const areas = document.querySelectorAll<HTMLElement>(
      '.post-study .post-content-card :is(pre, table, .katex-display, p[data-math-line]):not([tabindex])'
    )
    // Keep short equations out of the tab order. Font swaps can change the
    // scroll width without resizing the container itself.
    const update = () => {
      areas.forEach((area) => {
        const wide = area.scrollWidth > area.clientWidth
        if (wide && !area.hasAttribute('tabindex')) {
          area.tabIndex = 0
          area.setAttribute('aria-describedby', 'study-scroll-hint')
        } else if (!wide && area.hasAttribute('tabindex')) {
          area.removeAttribute('tabindex')
          area.removeAttribute('aria-describedby')
        }
      })
    }
    const observer = new ResizeObserver(update)
    areas.forEach((area) => observer.observe(area))
    document.fonts.addEventListener('loadingdone', update)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', update)
    }
  }, [])

  return (
    <span id="study-scroll-hint" hidden>
      可使用左右方向键横向滚动。
    </span>
  )
}
