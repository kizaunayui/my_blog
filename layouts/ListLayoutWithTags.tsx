'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { slug } from 'github-slugger'
import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import Link from '@/components/Link'
import Entry from '@/components/Entry'
import EditorialPagination from '@/components/EditorialPagination'
import tagData from 'app/tag-data.json'

interface PaginationProps {
  totalPages: number
  currentPage: number
}
interface ListLayoutProps {
  posts: CoreContent<Blog>[]
  title: string
  initialDisplayPosts?: CoreContent<Blog>[]
  pagination?: PaginationProps
}

function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const basePath = pathname
    .replace(/^\//, '')
    .replace(/\/page\/\d+\/?$/, '')
    .replace(/\/$/, '')
  const prevHref =
    currentPage - 1 > 0
      ? currentPage - 1 === 1
        ? `/${basePath}/`
        : `/${basePath}/page/${currentPage - 1}`
      : undefined
  const nextHref =
    currentPage + 1 <= totalPages ? `/${basePath}/page/${currentPage + 1}` : undefined

  return (
    <div className="list-pagination pt-4 pb-8">
      <EditorialPagination
        currentPage={currentPage}
        totalPages={totalPages}
        prevHref={prevHref}
        nextHref={nextHref}
      />
    </div>
  )
}

export default function ListLayoutWithTags({
  posts,
  title,
  initialDisplayPosts = [],
  pagination,
}: ListLayoutProps) {
  const pathname = usePathname()
  const tagCounts = tagData as Record<string, number>
  const tagKeys = Object.keys(tagCounts)
  const sortedTags = tagKeys.sort((a, b) => tagCounts[b] - tagCounts[a])

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')
  const [topic, setTopic] = useState('全部')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const categories = Array.from(new Set(posts.map((post) => post.category || '文章')))
  const topics = Array.from(new Set(posts.flatMap((post) => post.tags || [])))
  const selectedFilters = [category, topic].filter((value) => value !== '全部')
  const filtering = Boolean(query.trim()) || selectedFilters.length > 0
  const displayPosts = filtering
    ? posts.filter(
        (post) =>
          (category === '全部' || (post.category || '文章') === category) &&
          (topic === '全部' || post.tags?.includes(topic)) &&
          `${post.title} ${post.summary || ''} ${(post.tags || []).join(' ')}`
            .toLocaleLowerCase()
            .includes(query.trim().toLocaleLowerCase())
      )
    : initialDisplayPosts.length > 0
      ? initialDisplayPosts
      : posts

  return (
    <div className="list-layout-page py-6 sm:py-10 md:py-14">
      <div className="list-layout-heading subpage-masthead">
        <h1 className="editorial-title">{title}</h1>
        <Link href="/tags" className="archive-total">
          {posts.length} 篇文章 · 浏览标签 →
        </Link>
      </div>

      <div className="list-layout-grid flex gap-6 sm:gap-8 md:gap-10">
        <aside className="list-sidebar hidden h-fit max-h-[calc(100vh-3rem)] max-w-[250px] min-w-[250px] overflow-auto px-1 py-2 md:block">
          {pathname.startsWith('/articles') ? (
            <h3 className="font-heading text-[10px] font-bold tracking-[0.25em] text-cyan-600 uppercase dark:text-cyan-100">
              全部文章
            </h3>
          ) : (
            <Link
              href={`/articles`}
              className="font-heading text-[10px] font-bold tracking-[0.25em] text-cyan-600 uppercase hover:text-cyan-500 dark:text-cyan-100 dark:hover:text-white"
            >
              全部文章
            </Link>
          )}
          <ul className="mt-6 space-y-1">
            {sortedTags.map((t) => {
              const isActive =
                decodeURIComponent(pathname.split('/tags/')[1]?.split('/')[0] || '') === slug(t)
              return (
                <li key={t}>
                  {isActive ? (
                    <h3 className="archive-filter-link is-active font-heading flex items-center justify-between py-2 text-[10px] font-bold tracking-wider text-white uppercase">
                      <span>{t}</span>
                      <span>{tagCounts[t]}</span>
                    </h3>
                  ) : (
                    <Link
                      href={`/tags/${slug(t)}`}
                      className="archive-filter-link font-heading flex items-center justify-between py-2 text-[10px] font-bold tracking-wider text-slate-200 uppercase transition hover:text-cyan-100"
                      aria-label={`查看与${t}相关的文章`}
                    >
                      <span>{t}</span>
                      <span>{tagCounts[t]}</span>
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </aside>

        <div className="list-content min-w-0 flex-1">
          <div className="archive-controls">
            <label className="archive-search">
              <span className="sr-only">搜索文章</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
              >
                <circle cx="10.5" cy="10.5" r="7.25" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                type="search"
                id="search-posts"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索标题、摘要或主题"
              />
            </label>
            <button
              type="button"
              className="archive-toggle"
              aria-expanded={filtersOpen}
              aria-controls="archive-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <span className="disclosure-label">{filtersOpen ? '收起' : '筛选'}</span>
            </button>
            <div id="archive-filters">
              <label>
                内容类型
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="mt-2 w-full"
                >
                  <option>全部</option>
                  {categories.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label className="archive-topic">
                主题标签
                <select
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  className="mt-2 w-full"
                >
                  <option>全部</option>
                  {topics.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          {filtering && (
            <p role="status" className="archive-results">
              找到 {displayPosts.length} 篇文章
              {selectedFilters.map((filter, i) => (
                <span key={i}>{filter}</span>
              ))}
              <button
                type="button"
                className="underline"
                onClick={() => {
                  setQuery('')
                  setCategory('全部')
                  setTopic('全部')
                  setFiltersOpen(false)
                }}
              >
                清除筛选
              </button>
            </p>
          )}
          {displayPosts.length === 0 && (
            <p className="py-8 text-slate-200">没有匹配的文章，请尝试其他关键词或筛选条件。</p>
          )}
          {displayPosts.map((post) => (
            <Entry key={post.slug} post={post} />
          ))}
          {!filtering && pagination && pagination.totalPages > 1 && (
            <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
          )}
        </div>
      </div>
    </div>
  )
}
