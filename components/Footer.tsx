import Link from './Link'
import siteMetadata from '@/data/siteMetadata'

export default function Footer() {
  return (
    <footer className="site-footer">
      <span>
        © {new Date().getFullYear()} {siteMetadata.author}
      </span>
      <nav aria-label="页脚导航">
        <Link href={siteMetadata.github}>GitHub</Link>
        <a href={`${process.env.BASE_PATH || ''}/feed.xml`}>RSS</a>
        <Link href="#top">回到顶部 ↑</Link>
      </nav>
    </footer>
  )
}
