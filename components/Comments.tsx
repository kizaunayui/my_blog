'use client'

import { Comments as CommentsComponent } from 'pliny/comments'
import { useState } from 'react'
import siteMetadata from '@/data/siteMetadata'

export default function Comments({ slug }: { slug: string }) {
  const [loadComments, setLoadComments] = useState(false)

  if (!siteMetadata.comments?.provider) {
    return null
  }
  return (
    <>
      {loadComments ? (
        <div className="w-full transition-all duration-300 ease-in-out">
          <CommentsComponent commentsConfig={siteMetadata.comments} slug={slug} />
        </div>
      ) : (
        <div className="flex justify-center py-4">
          <button
            type="button"
            onClick={() => setLoadComments(true)}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/20 px-6 text-sm font-normal text-[var(--reading-muted)] transition-colors hover:border-[var(--reading-accent)] hover:text-[var(--reading-accent)]"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 17a9 9 0 1 1 4 3l-6 1z" />
              <path d="M8 11h8m-8 4h5" />
            </svg>
            加载评论
          </button>
        </div>
      )}
    </>
  )
}
