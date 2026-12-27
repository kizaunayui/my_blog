'use client'

import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react'
import { disableBodyScroll, enableBodyScroll, clearAllBodyScrollLocks } from 'body-scroll-lock'
import { Fragment, useState, useEffect, useRef } from 'react'
import siteMetadata from '@/data/siteMetadata'
import Link from './Link'
import headerNavLinks from '@/data/headerNavLinks'

const MobileNav = ({ activeHref }: { activeHref?: string }) => {
  const [name, ...rest] = siteMetadata.title.split(' ')
  const [navShow, setNavShow] = useState(false)
  const [mounted, setMounted] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  const onToggleNav = () => {
    setNavShow((status) => !status)
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return

    if (navShow) {
      disableBodyScroll(nav)
    } else {
      enableBodyScroll(nav)
    }

    return () => clearAllBodyScrollLocks()
  }, [navShow])

  return (
    <>
      <button
        aria-label="打开导航菜单"
        aria-expanded={navShow}
        onClick={onToggleNav}
        className="nav-trigger md:hidden"
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      {mounted && (
        <Transition appear show={navShow} as={Fragment} unmount={false}>
          <Dialog as="div" aria-label="导航菜单" onClose={() => setNavShow(false)} unmount={false}>
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
              unmount={false}
            >
              <div className="fixed inset-0 z-60 bg-slate-950/88" />
            </TransitionChild>

            <TransitionChild
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="translate-x-full opacity-0"
              enterTo="translate-x-0 opacity-100"
              leave="transition ease-in duration-200 transform"
              leaveFrom="translate-x-0 opacity-100"
              leaveTo="translate-x-full opacity-0"
              unmount={false}
            >
              <DialogPanel className="mobile-nav-panel fixed top-0 right-0 z-70 flex h-full w-full max-w-sm flex-col">
                <div className="mobile-nav-top">
                  <p>
                    {name} <em>{rest.join(' ')}</em>
                  </p>
                  <button type="button" aria-label="关闭导航菜单" onClick={onToggleNav}>
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="m5 5 14 14M5 19 19 5" />
                    </svg>
                  </button>
                </div>
                <nav ref={navRef} className="overflow-y-auto">
                  {headerNavLinks.map((link, index) => (
                    <div key={link.title} className="w-full">
                      <Link
                        href={link.href}
                        aria-current={activeHref === link.href ? 'page' : undefined}
                        className="mobile-nav-link"
                        onClick={onToggleNav}
                      >
                        <span className="mobile-nav-number" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {link.title}
                      </Link>
                      {link.children && (
                        <div className="mt-1 space-y-1 border-l border-white/12 pl-4">
                          {link.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              className="mobile-nav-child flex min-h-11 items-center text-sm"
                              onClick={onToggleNav}
                            >
                              {child.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>
              </DialogPanel>
            </TransitionChild>
          </Dialog>
        </Transition>
      )}
    </>
  )
}

export default MobileNav
