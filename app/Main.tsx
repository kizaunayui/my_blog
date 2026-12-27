import type { Blog } from 'contentlayer/generated'
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import MusicPlayer from '@/components/MusicPlayer'
import { HomeCover } from '@/components/RandomBackground'
import Entry, { EntryArrow } from '@/components/Entry'
import EditorialPagination from '@/components/EditorialPagination'
import styles from './home-featured.module.css'

const POSTS_PER_PAGE = 5

const featured = [
  { href: '/articles/reflexion', title: 'Reflexion', description: '夜晚的随笔' },
  { href: '/articles/about-anime', title: 'Anime', description: '与动画相遇' },
  { href: '/albums', title: 'Albums', description: '我的专辑架' },
]

function FeaturedLinks() {
  return (
    <nav className={styles.featured} aria-label="精选">
      <p className={styles.label}>精选</p>
      <ul>
        {featured.map(({ href, title, description }) => (
          <li key={href}>
            <Link href={href}>
              <span lang="en">{title}</span>
              <span className={styles.description}>{description}</span>
              <EntryArrow />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

type Pagination = {
  currentPage: number
  totalPages: number
}

function HomePagination({ currentPage, totalPages }: Pagination) {
  const prevHref =
    currentPage > 1 ? (currentPage === 2 ? '/' : `/page/${currentPage - 1}`) : undefined
  const nextHref = currentPage < totalPages ? `/page/${currentPage + 1}` : undefined

  return (
    <EditorialPagination
      currentPage={currentPage}
      totalPages={totalPages}
      prevHref={prevHref}
      nextHref={nextHref}
    />
  )
}

interface HomeProps {
  posts: Blog[]
  initialDisplayPosts?: Blog[]
  pagination?: Pagination
}

export default function Home({ posts, initialDisplayPosts, pagination }: HomeProps) {
  const currentPage = pagination?.currentPage || 1
  const RecentHeading = currentPage === 1 ? 'h2' : 'h1'
  const recentPosts = initialDisplayPosts ?? posts.slice(0, POSTS_PER_PAGE)
  const counts = new Map<string, number>()
  posts.forEach(({ tags }) => tags?.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1)))
  const topics = Array.from(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
    .slice(0, 10)

  return (
    <>
      {currentPage === 1 && (
        <>
          <HomeCover />
          <FeaturedLinks />
        </>
      )}
      <div className="journal-layout" id="journal">
        <section aria-labelledby="recent-heading">
          <div className="journal-heading">
            <RecentHeading id="recent-heading">
              {currentPage === 1 ? '最近更新' : `最近更新 · 第 ${currentPage} 页`}
            </RecentHeading>
            <Link href="/articles">
              全部文章 <span aria-hidden="true">→</span>
            </Link>
          </div>
          {recentPosts.length === 0 && <p className="py-6">暂无文章。</p>}
          {recentPosts.map((post) => (
            <Entry
              post={post}
              key={post.slug}
              raw={post.body?.raw}
              heading={currentPage === 1 ? 'h3' : 'h2'}
            />
          ))}
          {pagination && <HomePagination {...pagination} />}
        </section>

        <aside className="journal-aside" aria-label="音乐和话题">
          <section aria-labelledby="music-heading">
            <div className="journal-heading">
              <h2 id="music-heading">随便听听</h2>
              <Link href="/albums">
                专辑架 <span aria-hidden="true">→</span>
              </Link>
            </div>
            <MusicPlayer />
          </section>
          {topics.length > 0 && (
            <section>
              <div className="journal-heading">
                <h2>常写的话题</h2>
                <Link href="/tags">
                  全部标签 <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="topic-cloud">
                {topics.map(([tag, count]) => (
                  <Tag key={tag} text={tag} count={count} />
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </>
  )
}
