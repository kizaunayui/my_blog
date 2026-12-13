'use client'

import { usePathname } from 'next/navigation'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Link from './Link'
import MobileNav from './MobileNav'
import Image from './Image'
import FloatingMusicPlayer from './FloatingMusicPlayer'

const Header = () => {
  const pathname = usePathname().replace(/\/+$/, '') || '/'
  const activeHref = headerNavLinks.find(({ href }) =>
    href === '/'
      ? pathname === '/' || pathname.startsWith('/page/')
      : pathname === href ||
        pathname.startsWith(`${href}/`) ||
        (href === '/articles' && (pathname === '/tags' || pathname.startsWith('/tags/')))
  )?.href
  return (
    <header className="header-elegant relative z-50 flex items-center justify-between bg-transparent py-5">
      <Link href="/" className="site-signature" aria-label={siteMetadata.headerTitle}>
        <Image src="/static/images/kieran-icon.jpg" alt="" width={36} height={36} priority />
        {siteMetadata.author}
      </Link>
      <div className="site-actions">
        <nav aria-label="主导航" className="header-nav hidden items-center md:flex">
          {headerNavLinks.map((link) =>
            link.children ? (
              <div key={link.title} className="group relative">
                <Link
                  href={link.href}
                  aria-current={activeHref === link.href ? 'page' : undefined}
                  className="header-nav-link"
                >
                  {link.title}
                  <span
                    aria-hidden="true"
                    className="text-[10px] leading-none opacity-60 transition-transform duration-300 group-hover:rotate-180"
                  >
                    ▾
                  </span>
                </Link>
                <div className="invisible absolute top-full left-1/2 min-w-56 -translate-x-1/2 pt-3 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="header-dropdown border-y border-white/10 bg-slate-950 p-1.5 shadow-[0_18px_42px_rgba(2,6,23,0.35)]">
                    {link.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        aria-current={pathname === child.href ? 'page' : undefined}
                        className="font-heading block border-l border-transparent px-3.5 py-2.5 text-xs font-semibold tracking-wider text-gray-300 uppercase transition-all duration-200 hover:border-cyan-300/40 hover:pl-4.5 hover:text-white"
                      >
                        {child.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={link.title}
                href={link.href}
                aria-current={activeHref === link.href ? 'page' : undefined}
                className="header-nav-link"
              >
                {link.title}
              </Link>
            )
          )}
        </nav>
        <FloatingMusicPlayer />
        <Link
          className="site-search"
          data-inline-search={pathname === '/articles' || pathname.startsWith('/articles/page/')}
          href="/articles#search-posts"
          aria-label="搜索文章"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="7.25" />
            <path d="m16 16 5 5" />
          </svg>
        </Link>
        <MobileNav activeHref={activeHref} />
      </div>
    </header>
  )
}

export default Header
