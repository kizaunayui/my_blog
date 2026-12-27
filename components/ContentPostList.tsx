import type { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import { EntryArrow } from './Entry'
import Link from './Link'
import ProjectDrawing from './ProjectDrawing'
import { TitleText } from './PageTitle'

type ContentPostListProps = {
  posts: CoreContent<Blog>[]
  title: string
  description: string
  emptyText: string
}

export default function ContentPostList({
  posts,
  title,
  description,
  emptyText,
}: ContentPostListProps) {
  const groups = [
    { label: '在线演示', items: posts.filter((post) => post.demoUrl) },
    {
      label: '作品展示',
      items: posts.filter((post) => !post.demoUrl && post.category === '作品展示'),
    },
    {
      label: '研究笔记',
      items: posts.filter((post) => !post.demoUrl && post.category === '项目研究'),
    },
  ]

  return (
    <section className="collection">
      <header className="editorial-masthead">
        <h1 className="editorial-title">{title}</h1>
        <p className="editorial-summary">{description}</p>
      </header>
      {!posts.length && <p className="py-8">{emptyText}</p>}
      {groups.map(
        ({ label, items }) =>
          items.length > 0 && (
            <section className="project-group" key={label} aria-label={label}>
              <h2>
                {label} <small>{String(items.length).padStart(2, '0')}</small>
              </h2>
              {items.map(({ slug, title, titleBreakAfter, summary, demoUrl }) => (
                <article key={slug} className="entry">
                  {demoUrl && <ProjectDrawing slug={slug} />}
                  <h3 className="entry-title">
                    <Link href={`/articles/${slug}`}>
                      <TitleText title={title} titleBreakAfter={titleBreakAfter} />
                      {!demoUrl && <EntryArrow />}
                    </Link>
                  </h3>
                  {summary && <p>{summary}</p>}
                  {demoUrl && (
                    <div className="project-actions">
                      <Link href={demoUrl} aria-label={`打开演示：${title}`}>
                        打开演示 <EntryArrow />
                      </Link>
                      <Link href={`/articles/${slug}`} aria-label={`项目介绍：${title}`}>
                        项目介绍 <EntryArrow forward />
                      </Link>
                    </div>
                  )}
                </article>
              ))}
            </section>
          )
      )}
    </section>
  )
}
