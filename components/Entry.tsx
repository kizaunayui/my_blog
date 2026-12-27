import type { Blog } from 'contentlayer/generated'
import type { CoreContent } from 'pliny/utils/contentlayer'
import Link from './Link'
import Tag from './Tag'
import { TitleText } from './PageTitle'

const CHINESE_CHARS_PER_MINUTE = 400
const ENGLISH_WORDS_PER_MINUTE = 225

type RecordedAt = {
  location?: string
  weather?: string
}

function formatRecordedAt(recordedAt?: RecordedAt | string) {
  if (!recordedAt) {
    return null
  }

  if (typeof recordedAt === 'string') {
    return recordedAt
  }

  return [recordedAt.location, recordedAt.weather].filter(Boolean).join(' · ') || null
}

function estimateReadingTime(raw?: string) {
  if (!raw) {
    return null
  }

  const text = raw
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[{}`*_#[\]()!>\-.|:]/g, ' ')
  const chineseChars = text.match(/[\u3400-\u9fff]/g)?.length || 0
  const englishWords = text.match(/[A-Za-z]+(?:['-][A-Za-z]+)?/g)?.length || 0
  const minutes = chineseChars / CHINESE_CHARS_PER_MINUTE + englishWords / ENGLISH_WORDS_PER_MINUTE
  return minutes < 1 ? '不到 1 分钟' : `约 ${Math.round(minutes)} 分钟`
}

export function EntryArrow({ forward = false }: { forward?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={forward ? 'M2 10h16m-6-6 6 6-6 6' : 'M4 16 16 4M5 4h11v11'} />
    </svg>
  )
}

type EntryProps = {
  post: CoreContent<Blog>
  raw?: string
  heading?: 'h2' | 'h3'
}

export default function Entry({ post, raw, heading: Heading = 'h2' }: EntryProps) {
  const { date, slug, title, summary, tags, recordedAt, category } = post
  const record = formatRecordedAt(recordedAt)
  const time = estimateReadingTime(raw)
  return (
    <article className="entry dated-entry">
      <div className="entry-meta">
        <time dateTime={date} aria-label={date.slice(0, 10)}>
          <span>{date.slice(0, 4)}</span>
          <span>{date.slice(5, 10).replace('-', '.')}</span>
        </time>
        {time && <span>{time}</span>}
        {record && <span>{record}</span>}
      </div>
      <Heading className="entry-title">
        <Link href={`/articles/${slug}`} prefetch={false}>
          <TitleText title={title} titleBreakAfter={post.titleBreakAfter} />
          <EntryArrow />
        </Link>
      </Heading>
      {summary && <p>{summary}</p>}
      <div className="entry-tags">
        {category && category !== '文章' && !tags?.includes(category) && <span>{category}</span>}
        {tags?.map((tag) => (
          <Tag text={tag} key={tag} />
        ))}
      </div>
    </article>
  )
}
