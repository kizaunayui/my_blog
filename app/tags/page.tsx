import Link from '@/components/Link'
import TopicMark from '@/components/TopicMark'
import { slug } from 'github-slugger'
import tagData from 'app/tag-data.json'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: '标签', description: '按主题浏览文章' })

export default function Page() {
  const topics = Object.entries(tagData as Record<string, number>).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN')
  )
  return (
    <section className="tags-page">
      <div className="subpage-masthead">
        <h1 className="editorial-title">标签</h1>
        <Link className="archive-total" href="/articles">
          全部文章 →
        </Link>
      </div>
      {!topics.length && <p>暂无标签。</p>}
      <div className="tag-index-grid grid sm:grid-cols-2 lg:grid-cols-3">
        {topics.map(([topic, count]) => (
          <Link key={topic} href={`/tags/${slug(topic)}`} className="topic-row">
            <h2>
              <TopicMark topic={topic} />
              {topic}
            </h2>
            <span>
              {count} 篇 <span aria-hidden="true">↗</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
