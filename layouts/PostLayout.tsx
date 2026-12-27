import { ReactNode } from 'react'
import { CoreContent } from 'pliny/utils/contentlayer'
import { allBlogs, type Blog, type Authors } from 'contentlayer/generated'
import Comments from '@/components/Comments'
import Link from '@/components/Link'
import PageTitle, { TitleText } from '@/components/PageTitle'
import Image from '@/components/Image'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import ScrollTopAndComment from '@/components/ScrollTopAndComment'
import ScrollProgress from '@/components/ScrollProgress'
import StudyScrollAreas from '@/components/StudyScrollAreas'
import PostTableOfContents from '@/components/PostTableOfContents'
import { EntryArrow } from '@/components/Entry'

const editUrl = (path) => `${siteMetadata.siteRepo}/blob/main/data/${path}`
const discussUrl = (slug) =>
  `https://x.com/search?q=${encodeURIComponent(`${siteMetadata.siteUrl}/articles/${slug}`)}`

/* 2026.07.26 · 星期日 —— 数字走 Outfit 的等宽数字,星期保持正常字距,
   避免旧版"2026年7月26日星期日"在 10px + 0.25em 字距下的可读性问题 */
function formatPostDate(date: string) {
  const d = new Date(date)
  const pad = (n: number) => String(n).padStart(2, '0')
  const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'long' }).format(d)
  const stamp = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
  return (
    <>
      <time dateTime={date}>{stamp}</time>
      <span>{weekday}</span>
    </>
  )
}

const defaultPostContentClassName =
  'post-content-card prose mx-auto w-full max-w-[46rem] p-1 sm:p-2 dark:prose-invert'

const essayPostContentClassName = `${defaultPostContentClassName} essay-content`
const reflexionPostContentClassName = `${essayPostContentClassName} prose-p:font-serif prose-p:text-[1.08rem] prose-p:leading-9 prose-p:text-slate-200 prose-p:tracking-normal dark:prose-p:text-slate-100 prose-strong:block prose-strong:my-8 prose-strong:font-serif prose-strong:text-xl prose-strong:font-semibold prose-strong:leading-10 prose-strong:text-[var(--reading-accent)] prose-blockquote:border-l-4 prose-blockquote:border-[var(--reading-accent)]/40 prose-blockquote:pl-5 prose-blockquote:font-serif prose-blockquote:not-italic dark:prose-blockquote:border-[var(--reading-accent)]/40 prose-hr:my-14 prose-hr:border-white/10 dark:prose-hr:border-white/8`

type RecordedAt = {
  location?: string
  weather?: string
}

function normalizeRecordedAt(recordedAt?: RecordedAt | string | null): RecordedAt | null {
  if (!recordedAt) {
    return null
  }

  if (typeof recordedAt === 'string') {
    return { location: recordedAt }
  }

  return recordedAt
}

function articleHref(item?: { path: string; slug?: string }) {
  if (!item) {
    return ''
  }

  return `/articles/${item.slug || item.path.replace(/^blog\//, '')}`
}

interface LayoutProps {
  content: CoreContent<Blog>
  authorDetails: CoreContent<Authors>[]
  next?: { path: string; slug?: string; title: string }
  prev?: { path: string; slug?: string; title: string }
  children: ReactNode
}

export default function PostLayout({ content, authorDetails, next, prev, children }: LayoutProps) {
  const { filePath, slug, date, title, tags, recordedAt, pdf } = content
  const isStudyNote = content.category === '学习笔记' || tags?.includes('学习笔记')
  const postContentClassName =
    slug === 'reflexion'
      ? reflexionPostContentClassName
      : slug === 'about-anime'
        ? essayPostContentClassName
        : defaultPostContentClassName
  const related = allBlogs
    .filter((post) => !post.draft && post.slug !== slug)
    .map((post) => ({
      post,
      score:
        (post.tags || []).filter((tag) => tags?.includes(tag)).length +
        (post.category !== '文章' && post.category === content.category ? 1 : 0),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date))
    .slice(0, 3)
  const record = normalizeRecordedAt(recordedAt as RecordedAt | string | null)

  return (
    <>
      <ScrollProgress />
      {isStudyNote && <StudyScrollAreas key={slug} />}
      <ScrollTopAndComment />
      <article
        className={`post-article py-6 sm:py-10 md:py-12 ${slug.includes('hospital') || slug.includes('marl') || slug.includes('reinforcement') ? 'post-technical' : ''} ${isStudyNote ? 'post-study' : ''}`}
      >
        <header className="post-header">
          <div className="post-byline">
            {formatPostDate(date)}
            {[record?.location, record?.weather].filter(Boolean).map((part, i) => (
              <span key={i}>{part}</span>
            ))}
          </div>
          <PageTitle>
            <TitleText title={title} titleBreakAfter={content.titleBreakAfter} />
          </PageTitle>
          <div className="post-credits">
            {authorDetails.map((author) => (
              <Link key={author.name} href={author.twitter || '/about'} className="byline-author">
                {author.avatar && <Image src={author.avatar} width={30} height={30} alt="" />}
                {author.name}
              </Link>
            ))}
            {tags?.map((tag) => (
              <Tag key={tag} text={tag} />
            ))}
          </div>
        </header>

        <div className="post-reading-layout">
          <PostTableOfContents
            toc={content.toc}
            hasComments={Boolean(siteMetadata.comments?.provider)}
          />

          <div className="post-reading-main space-y-6">
            {pdf && (
              <section className="post-pdf-section px-1 py-5 sm:px-2">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-white">PDF 资料</h2>
                    <p className="mt-1 text-sm font-semibold text-white/60">
                      这篇文章绑定了 PDF 文件，可下载或在桌面端在线预览。
                    </p>
                  </div>
                  <Link
                    href={pdf}
                    className="inline-flex items-center justify-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/25 hover:text-[var(--reading-accent)]"
                  >
                    下载 PDF
                  </Link>
                </div>
                <div className="mt-5 hidden overflow-hidden rounded-xl border border-white/10 md:block">
                  <iframe src={pdf} title={`${title} PDF 预览`} className="h-[760px] w-full" />
                </div>
              </section>
            )}

            <div className={postContentClassName}>
              {children}
              {content.demoUrl && (
                <p>
                  <Link href={content.demoUrl}>打开演示 ↗</Link>
                </p>
              )}
            </div>

            <nav className="post-neighbors" aria-label="切换文章">
              {prev && (prev.slug || prev.path) && (
                <Link href={articleHref(prev)} rel="prev">
                  <span>← 上一篇</span>
                  {prev.title}
                </Link>
              )}
              {next && (next.slug || next.path) && (
                <Link href={articleHref(next)} rel="next">
                  <span>下一篇 →</span>
                  {next.title}
                </Link>
              )}
            </nav>
            {related.length > 0 && (
              <section className="related-posts" aria-label="相关文章">
                <h2>相关文章</h2>
                <ul>
                  {related.map(({ post }) => (
                    <li key={post.slug}>
                      <Link href={`/articles/${post.slug}`}>
                        <time dateTime={post.date}>
                          {post.date.slice(0, 10).replaceAll('-', '.')}
                        </time>
                        <span>{post.title}</span>
                        <EntryArrow />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="post-footer-links">
              <Link href="/articles">返回文章列表</Link>
              <Link href={discussUrl(slug)} rel="nofollow">
                在 X 上讨论 <EntryArrow />
              </Link>
              <Link href={editUrl(filePath)}>
                在 GitHub 上查看 <EntryArrow />
              </Link>
            </div>
            {siteMetadata.comments && (
              <div
                className="post-comments px-1 py-4 text-center font-bold text-white sm:px-2 sm:py-6"
                id="comment"
              >
                <Comments slug={slug} />
              </div>
            )}
          </div>
        </div>
      </article>
    </>
  )
}
