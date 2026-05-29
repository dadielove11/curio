import Link from 'next/link'

const navLinks = [
  { href: '#manifesto', label: '理 念' },
  { href: '#preview', label: '阅 览 室' },
  { href: '#stats', label: '数 字' },
  { href: '#join', label: '入 册' },
]

export function LandingNav() {
  return (
    <nav className="landing-nav">
      <div className="landing-nav-inner">
        <Link href="/" className="landing-brand">
          <span className="landing-brand-mark">Curio</span>
          <span className="landing-brand-tag">个 人 档 案 室</span>
        </Link>
        <div className="landing-nav-links">
          {navLinks.map(link => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>
        <div className="landing-nav-cta">
          <Link href="/login" className="landing-btn landing-btn-ghost">登 入</Link>
          <Link href="/signup" className="landing-btn landing-btn-dark">
            <span className="landing-seal" />开 始 入 档
          </Link>
        </div>
      </div>
    </nav>
  )
}
