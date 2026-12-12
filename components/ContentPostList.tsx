import type { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import Entry from './Entry'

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
  return (
    <section className="collection">
      <header className="editorial-masthead">
        <h1 className="editorial-title">{title}</h1>
        <p className="editorial-summary">{description}</p>
      </header>
      {!posts.length && <p className="py-8">{emptyText}</p>}
      {posts.map((post) => (
        <Entry key={post.slug} post={post} />
      ))}
    </section>
  )
}
