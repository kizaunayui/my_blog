import Link from 'next/link'
import { slug } from 'github-slugger'

export default function Tag({ text, count }: { text: string; count?: number }) {
  return (
    <Link href={`/tags/${slug(text)}`} className="topic-link">
      <span aria-hidden="true">#</span>
      {text}
      {count !== undefined && <small>{count}</small>}
    </Link>
  )
}
