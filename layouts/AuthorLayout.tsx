import { ReactNode } from 'react'
import type { Authors } from 'contentlayer/generated'
import Link from '@/components/Link'
import Image from '@/components/Image'

interface Props {
  children: ReactNode
  content: Omit<Authors, '_id' | '_raw' | 'body'>
}

export default function AuthorLayout({ children, content }: Props) {
  const { name, avatar, occupation, company, github, steam, spotify, bangumi, bilibili } = content
  const platforms = [
    ['Steam', steam],
    ['Spotify', spotify],
    ['Bangumi', bangumi],
    ['Bilibili', bilibili],
  ] as const

  return (
    <section className="author-page py-8 sm:py-12 md:py-14">
      <div className="author-heading editorial-masthead animate-fade-up border-b border-white/10 pb-7 sm:pb-9">
        <h1 className="editorial-title mt-2 font-serif text-3xl font-light tracking-wide text-white sm:text-4xl md:text-5xl">
          关于我
        </h1>
      </div>

      <div className="author-intro-grid">
        <div className="author-profile-card">
          <aside className="author-profile-aside text-center" aria-label="作者资料">
            <div className="author-avatar relative">
              {avatar && (
                <Image
                  src={avatar}
                  alt="头像"
                  width={176}
                  height={176}
                  className="h-full w-full rounded-full object-cover transition duration-300 hover:scale-105"
                />
              )}
            </div>
            <h2 className="author-name font-serif text-2xl font-light text-white">{name}</h2>
            <div className="author-role font-heading">
              {occupation} · {company}
            </div>
            {github && (
              <Link className="author-github" href={github}>
                GitHub <span aria-hidden="true">↗</span>
              </Link>
            )}
          </aside>
        </div>

        <div className="author-content-area prose dark:prose-invert">
          {children}
          <h2>我在这些地方</h2>
          <nav className="author-social-links" aria-label="社交平台">
            {platforms.map(
              ([name, href]) =>
                href && (
                  <Link key={name} href={href}>
                    {name} <span aria-hidden="true">↗</span>
                  </Link>
                )
            )}
          </nav>
        </div>
      </div>
    </section>
  )
}
