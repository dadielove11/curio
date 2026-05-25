'use client'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

type Props = {
  onAddClick: () => void
  isDark: boolean
  onThemeToggle: () => void
}

export function Sidebar({ onAddClick, isDark, onThemeToggle }: Props) {
  const router = useRouter()

  async function handleSignOut() {
    await authClient.signOut()
    router.push('/login')
  }

  return (
    <aside className="icon-sidebar">
      <button className="sidebar-icon-btn" onClick={onAddClick} title="新增">＋</button>
      <button className="sidebar-icon-btn" onClick={onThemeToggle} title="切换主题">
        {isDark ? '☀' : '☾'}
      </button>
      <button
        className="sidebar-icon-btn"
        onClick={handleSignOut}
        title="退出登录"
        style={{ marginTop: 'auto' }}
      >
        ⏏
      </button>
    </aside>
  )
}
