import { ReactNode } from 'react'

interface Props {
  children: ReactNode
}

export function TitleText({ title, titleBreakAfter }: { title: string; titleBreakAfter?: string }) {
  if (!titleBreakAfter || !title.includes(titleBreakAfter)) return title
  const split = title.indexOf(titleBreakAfter) + titleBreakAfter.length
  return (
    <span className="min-w-0">
      <span className="inline-block max-w-full">{title.slice(0, split)}</span>
      <span className="inline-block max-w-full">{title.slice(split)}</span>
    </span>
  )
}

export default function PageTitle({ children }: Props) {
  return (
    <h1 className="editorial-article-title font-serif text-xl leading-tight font-light tracking-wide text-gray-950 sm:text-2xl sm:leading-8 md:text-[1.75rem] md:leading-9 lg:text-3xl lg:leading-10 dark:text-white">
      {children}
    </h1>
  )
}
