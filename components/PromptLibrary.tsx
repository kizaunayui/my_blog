'use client'

import { useRef, useState } from 'react'
import Link from '@/components/Link'
import PromptCopyButton from '@/components/PromptCopyButton'
import type { PromptItem } from '@/data/promptsData'
import { getPromptSlug } from '@/data/promptSlugs'
import styles from './PromptLibrary.module.css'

const allCategory = '全部'

export default function PromptLibrary({ prompts }: { prompts: PromptItem[] }) {
  const [category, setCategory] = useState(allCategory)
  const library = useRef<HTMLDivElement>(null)
  const categories = [allCategory, ...new Set(prompts.map((item) => item.category))]
  const filtered =
    category === allCategory ? prompts : prompts.filter((p) => p.category === category)

  function selectCategory(value: string) {
    setCategory(value)
    const top = library.current?.getBoundingClientRect().top
    if (top !== undefined && top < 0) {
      library.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  return (
    <div className={styles.library}>
      <header className={styles.heading}>
        <h1>
          Prompt <em>Library</em>
        </h1>
        <p>从实际学习、科研和写作任务中整理的常用模板。补充本次材料、范围和交付要求后使用。</p>
      </header>

      <div className={styles.columns} ref={library}>
        <aside aria-label="Prompt 分类筛选">
          <h2>分类筛选</h2>
          <div className={styles.categories}>
            {categories.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={label === category}
                onClick={() => selectCategory(label)}
              >
                {label}
                <span>
                  {label === allCategory
                    ? prompts.length
                    : prompts.filter((p) => p.category === label).length}
                </span>
              </button>
            ))}
          </div>
        </aside>

        <section aria-label="提示词档案">
          <div className={styles.index}>
            <h2>提示词档案</h2>
            <span role="status">
              {filtered.length} / {prompts.length} 条
            </span>
          </div>
          {filtered.map((item) => (
            <article key={item.slug} className={styles.entry}>
              <div className={styles.meta}>
                <span>{item.category}</span>
                <time dateTime={item.updatedAt}>更新于 {item.updatedAt}</time>
              </div>
              <h3>
                <Link href={`/content/${getPromptSlug(item)}`}>
                  {item.title}
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only">查看详情</span>
                </Link>
              </h3>
              <p>{item.description}</p>
              <ul className={styles.tags}>
                {item.tags.map((tag) => (
                  <li key={tag}>#{tag}</li>
                ))}
              </ul>
              <div className={styles.copy}>
                <PromptCopyButton prompt={item.prompt} />
              </div>
              <details>
                <summary>预览模板</summary>
                <pre>{item.prompt}</pre>
              </details>
            </article>
          ))}
        </section>
      </div>
    </div>
  )
}
