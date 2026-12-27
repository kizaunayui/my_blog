import Link from 'next/link'
import TopicMark from './TopicMark'
import { slug } from 'github-slugger'

export default function Tag({ text, count }: { text: string; count?: number }) {
  return (
    <Link href={`/tags/${slug(text)}`} prefetch={false} className="topic-link">
      {count === undefined ? <span aria-hidden="true">#</span> : <TopicMark topic={text} />}
      {text}
      {count !== undefined && (
        <small>
          {count}
          <span className="sr-only"> 篇</span>
        </small>
      )}
    </Link>
  )
}
