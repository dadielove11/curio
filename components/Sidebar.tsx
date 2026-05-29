'use client'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import type { QuickFilter } from '@/hooks/useFilters'
import { bPalette, gold, bFonts } from '@/lib/bpDesign'

const DRAWERS: { filter: QuickFilter; label: string }[] = [
  { filter: 'all',     label: '全部' },
  { filter: 'recent',  label: '本周' },
  { filter: 'pinned',  label: '置顶' },
  { filter: 'images',  label: '图像' },
  { filter: 'files',   label: '附件' },
  { filter: 'transit', label: '中转' },
]

type Props = {
  quickFilter: QuickFilter
  onQuickFilter: (f: QuickFilter) => void
}

export function Sidebar({ quickFilter, onQuickFilter }: Props) {
  const router = useRouter()

  async function handleSignOut() {
    await authClient.signOut()
    router.push('/login')
  }

  return (
    <aside style={{
      width: 64, padding: '36px 0 28px',
      borderRight: `1px solid ${bPalette.rule}`,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      flexShrink: 0, background: bPalette.paper,
    }}>
      <div style={{
        fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 24,
        color: bPalette.ink, lineHeight: 1, marginBottom: 44, userSelect: 'none',
      }}>C</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1 }}>
        {DRAWERS.map(d => (
          <div
            key={d.filter}
            onClick={() => onQuickFilter(d.filter)}
            style={{
              writingMode: 'vertical-rl', textOrientation: 'mixed',
              fontFamily: bFonts.display, fontSize: 12, letterSpacing: '0.4em',
              color: quickFilter === d.filter ? gold : bPalette.inkMute,
              cursor: 'pointer', paddingLeft: 4,
              borderLeft: quickFilter === d.filter ? `1px solid ${gold}` : '1px solid transparent',
              transition: 'color .2s, border-color .2s',
            }}
          >{d.label}</div>
        ))}
      </div>

      <div
        onClick={handleSignOut}
        title="退出登录"
        style={{
          fontFamily: bFonts.mono, fontSize: 8, color: bPalette.inkMute,
          letterSpacing: '0.32em', writingMode: 'vertical-rl',
          marginTop: 24, cursor: 'pointer', transition: 'color .15s',
        }}
      >退  出</div>
    </aside>
  )
}
