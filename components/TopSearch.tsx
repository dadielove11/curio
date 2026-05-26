'use client'
import { useState, useEffect, useRef } from 'react'
import type { ViewMode, QuickFilter } from '@/hooks/useFilters'
import { bPalette, gold, bFonts } from '@/lib/bpDesign'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

const TITLE_MAP: Record<QuickFilter, string> = {
  all:     '全 部 藏 品',
  pinned:  '常  翻',
  recent:  '本  周',
  images:  '图  像',
  files:   '附  件',
  transit: '中  转',
}

type Props = {
  user: { name: string; image?: string | null }
  quickFilter: QuickFilter
  activeTag: string | null
  count: number
  totalCount: number
  query: string
  onQueryChange: (q: string) => void
  viewMode: ViewMode
  onViewModeChange: (v: ViewMode) => void
}

export function TopSearch({
  user,
  quickFilter, activeTag, count, totalCount,
  query, onQueryChange, viewMode, onViewModeChange,
}: Props) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await authClient.signOut()
    } finally {
      router.push('/login')
    }
  }

  const title = activeTag ? activeTag : TITLE_MAP[quickFilter]
  const views: { value: ViewMode; label: string }[] = [
    { value: 'album', label: '册页' },
    { value: 'index', label: '目录' },
    { value: 'timeline', label: '时序' },
  ]

  return (
    <header style={{
      padding: '48px 64px 32px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
      borderBottom: `1px solid ${bPalette.rule}`,
      background: bPalette.paper,
      flexShrink: 0,
    }}>
      <div>
        <div style={{
          fontFamily: bFonts.mono, fontSize: 10, color: gold,
          letterSpacing: '0.36em', marginBottom: 12,
        }}>
          ALBUM · IV · 二〇二六
        </div>
        <h1 style={{
          margin: 0, fontFamily: bFonts.display, fontWeight: 500,
          fontSize: 44, color: bPalette.ink, letterSpacing: '0.06em', lineHeight: 1,
        }}>
          {title}
        </h1>
        <div style={{
          marginTop: 18, fontFamily: bFonts.latin, fontStyle: 'italic',
          fontSize: 15, color: bPalette.inkMute,
        }}>
          <span style={{ color: gold, fontSize: 22 }}>{count}</span>
          {count < totalCount && <span> / {totalCount}</span>}
          &nbsp;件
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 18 }}>
        {/* User avatar + sign-out menu */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setMenuOpen(o => !o)}
            style={{
              width: 32, height: 32, borderRadius: '50%',
              border: `1px solid ${bPalette.rule}`,
              background: bPalette.mat,
              overflow: 'hidden',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: 0,
            }}
          >
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{
                fontFamily: bFonts.mono, fontSize: 12,
                color: bPalette.inkMid, letterSpacing: 0,
              }}>
                {user.name.trim().charAt(0).toUpperCase() || '?'}
              </span>
            )}
          </button>

          {menuOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0,
              background: bPalette.mat,
              border: `1px solid ${bPalette.rule}`,
              boxShadow: '0 12px 32px -8px rgba(34,29,18,0.2)',
              minWidth: 140, zIndex: 100,
            }}>
              <div style={{
                padding: '8px 16px 6px',
                fontFamily: bFonts.mono, fontSize: 9,
                color: bPalette.inkMute, letterSpacing: '0.22em',
                borderBottom: `1px solid ${bPalette.rule}`,
              }}>
                {user.name}
              </div>
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                style={{
                  width: '100%', padding: '12px 16px',
                  background: 'transparent', border: 'none', textAlign: 'left',
                  fontFamily: bFonts.display, fontSize: 12,
                  color: bPalette.inkMid, letterSpacing: '0.16em',
                  cursor: signingOut ? 'default' : 'pointer',
                  opacity: signingOut ? 0.5 : 1,
                }}
              >
                {signingOut ? '…' : '退  出  登  录'}
              </button>
            </div>
          )}
        </div>

        <div style={{
          width: 360, paddingBottom: 8, borderBottom: `1px solid ${bPalette.ruleStrong}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <span style={{ color: gold, marginRight: 12, fontSize: 16 }}>⌕</span>
            <input
              ref={inputRef}
              value={query}
              onChange={e => onQueryChange(e.target.value)}
              placeholder="检 索 藏 品"
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                fontFamily: bFonts.display, fontSize: 14,
                color: bPalette.ink, letterSpacing: '0.08em',
              }}
            />
          </div>
          <span style={{
            fontFamily: bFonts.mono, fontSize: 9,
            color: bPalette.inkMute, letterSpacing: '0.22em',
          }}>⌘ K</span>
        </div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'baseline' }}>
          <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.28em' }}>视图</span>
          {views.map(({ value, label }) => (
            <span
              key={value}
              onClick={() => onViewModeChange(value)}
              style={{
                fontFamily: bFonts.display, fontSize: 12,
                color: viewMode === value ? bPalette.ink : bPalette.inkMid,
                borderBottom: viewMode === value ? `1px solid ${gold}` : '1px solid transparent',
                paddingBottom: 4, letterSpacing: '0.16em', cursor: 'pointer',
                transition: 'color .15s, border-color .15s',
              }}
            >{label}</span>
          ))}
        </div>
      </div>
    </header>
  )
}
