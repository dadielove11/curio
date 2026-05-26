'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { bPalette, gold, goldDeep, bFonts, grainBg } from '@/lib/bpDesign'

type Tab = 'login' | 'signup'

const cornerMark = (pos: 'tl' | 'tr' | 'bl' | 'br'): React.CSSProperties => ({
  position: 'absolute',
  top: pos[0] === 't' ? 14 : 'auto',
  bottom: pos[0] === 'b' ? 14 : 'auto',
  left: pos[1] === 'l' ? 14 : 'auto',
  right: pos[1] === 'r' ? 14 : 'auto',
  width: 16, height: 16,
  borderLeft: pos[1] === 'l' ? `1px solid ${gold}` : 'none',
  borderRight: pos[1] === 'r' ? `1px solid ${gold}` : 'none',
  borderTop: pos[0] === 't' ? `1px solid ${gold}` : 'none',
  borderBottom: pos[0] === 'b' ? `1px solid ${gold}` : 'none',
})

export function AuthModal({ defaultTab = 'login' }: { defaultTab?: Tab }) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>(defaultTab)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function switchTab(t: Tab) { setTab(t); setError('') }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    if (tab === 'login') {
      const { error: err } = await authClient.signIn.email({ email, password })
      setLoading(false)
      if (err) { setError(err.message ?? '登录失败'); return }
      router.push('/app')
    } else {
      const { error: err } = await authClient.signUp.email({ name, email, password })
      setLoading(false)
      if (err) { setError(err.message ?? '注册失败'); return }
      router.push('/app')
    }
  }

  async function handleGitHub() {
    setError('')
    setLoading(true)
    try {
      const { error: err } = await authClient.signIn.social({
        provider: 'github',
        callbackURL: '/app',
      })
      if (err) setError(err.message ?? 'GitHub 登录失败')
    } catch {
      setError('GitHub 登录失败')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', border: 'none', background: 'transparent',
    borderBottom: `1px solid ${bPalette.ruleStrong}`,
    fontFamily: bFonts.display, fontSize: 18, color: bPalette.ink,
    padding: '8px 0', outline: 'none', letterSpacing: '0.02em',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute,
    letterSpacing: '0.32em', marginBottom: 8,
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(34,29,18,0.58)',
      backgroundImage: grainBg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: bFonts.display,
    }}>
      {/* App skeleton background — blurred to create modal-on-app feel */}
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none',
        background: bPalette.paper, backgroundImage: grainBg,
        filter: 'blur(7px)', transform: 'scale(1.06)',
      }}>
        {/* Sidebar rail */}
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: 64,
          background: bPalette.mat, borderRight: `1px solid rgba(34,29,18,0.10)`,
        }} />
        {/* Main area */}
        <div style={{ marginLeft: 64, display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Header skeleton */}
          <div style={{ padding: '38px 48px 24px', borderBottom: `1px solid rgba(34,29,18,0.09)` }}>
            <div style={{ height: 9, width: 180, background: 'rgba(34,29,18,0.08)', marginBottom: 12 }} />
            <div style={{ height: 44, width: 310, background: 'rgba(34,29,18,0.12)', marginBottom: 10 }} />
            <div style={{ height: 9, width: 55, background: 'rgba(34,29,18,0.07)' }} />
          </div>
          {/* Tag strip skeleton */}
          <div style={{ padding: '14px 48px', borderBottom: `1px solid rgba(34,29,18,0.07)`, display: 'flex', gap: 18 }}>
            {[55, 38, 68, 48, 72, 42].map((w, i) => (
              <div key={i} style={{ height: 7, width: w, background: 'rgba(34,29,18,0.08)' }} />
            ))}
          </div>
          {/* Card grid skeleton */}
          <div style={{ flex: 1, padding: '28px 48px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22, alignContent: 'start' }}>
            {[
              { h: 196, lines: 4 }, { h: 158, lines: 3 }, { h: 238, lines: 5 },
              { h: 178, lines: 4 }, { h: 218, lines: 4 }, { h: 188, lines: 3 },
            ].map(({ h, lines }, i) => (
              <div key={i} style={{ height: h, background: bPalette.paper, border: `1px solid rgba(34,29,18,0.10)`, padding: 18 }}>
                <div style={{ height: 7, width: '38%', background: 'rgba(142,106,26,0.22)', marginBottom: 14 }} />
                <div style={{ height: 18, width: '78%', background: 'rgba(34,29,18,0.14)', marginBottom: 12 }} />
                {[...Array(lines)].map((_, j) => (
                  <div key={j} style={{ height: 7, width: j === lines - 1 ? '58%' : '100%', background: 'rgba(34,29,18,0.07)', marginBottom: 6 }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Light warm overlay — not dark, stays connected to app palette */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(34,29,18,0.28)', backgroundImage: grainBg }} />

      <div style={{
        background: bPalette.mat,
        width: 'min(500px, 92vw)',
        padding: '52px 52px 44px',
        position: 'relative',
        boxShadow: '0 50px 120px -20px rgba(34,29,18,0.7)',
        animation: 'bpSlideUp .4s cubic-bezier(.2,.7,.3,1)',
        zIndex: 1,
      }}>
        <span style={cornerMark('tl')} />
        <span style={cornerMark('tr')} />
        <span style={cornerMark('bl')} />
        <span style={cornerMark('br')} />

        <button
          onClick={() => router.push('/')}
          style={{
            position: 'absolute', top: 22, right: 28,
            background: 'transparent', border: 'none',
            fontFamily: bFonts.latin, fontSize: 22,
            color: bPalette.inkMute, cursor: 'pointer', lineHeight: 1,
          }}
        >✕</button>

        <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: goldDeep, letterSpacing: '0.36em', marginBottom: 10 }}>
          {tab === 'login' ? '登 入 · WELCOME BACK' : '入 册 · NEW ARCHIVE'}
        </div>

        <h1 style={{
          margin: 0, fontFamily: bFonts.display, fontWeight: 500,
          fontSize: 40, color: bPalette.ink, lineHeight: 1.15,
          letterSpacing: '0.04em', marginBottom: 6,
        }}>
          {tab === 'login' ? '欢迎回来' : '开始入档'}
        </h1>

        <div style={{
          fontFamily: bFonts.latin, fontStyle: 'italic',
          fontSize: 14, color: bPalette.inkMute, marginBottom: 32,
        }}>
          {tab === 'login' ? '继续昨天没看完的那一页。' : '把值得留下的，留下来。'}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: `1px solid ${bPalette.rule}`, marginBottom: 32 }}>
          {(['signup', 'login'] as Tab[]).map(t => (
            <span
              key={t}
              onClick={() => switchTab(t)}
              style={{
                flex: 1, textAlign: 'center', paddingBottom: 12,
                fontFamily: bFonts.display, fontSize: 13, letterSpacing: '0.18em',
                color: tab === t ? bPalette.ink : bPalette.inkMute,
                borderBottom: tab === t ? `2px solid ${gold}` : '2px solid transparent',
                cursor: 'pointer', marginBottom: -1, transition: 'color .15s',
              }}
            >
              {t === 'signup' ? '入  册' : '登  入'}
            </span>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {tab === 'signup' && (
            <div style={{ marginBottom: 24 }}>
              <label style={labelStyle}>姓 名</label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                required placeholder="你的名字"
                style={inputStyle}
              />
            </div>
          )}

          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>邮 箱</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              required placeholder="your@email.com"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: error ? 16 : 32 }}>
            <label style={labelStyle}>口 令</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              required minLength={8} placeholder="至少 8 位"
              style={inputStyle}
            />
          </div>

          {error && (
            <p style={{
              fontFamily: bFonts.mono, fontSize: 10, color: '#8c2020',
              letterSpacing: '0.12em', marginTop: 0, marginBottom: 16,
            }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '16px 0',
              background: bPalette.ink, border: 'none', color: bPalette.paper,
              fontFamily: bFonts.display, fontSize: 13, letterSpacing: '0.24em',
              cursor: loading ? 'default' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14,
              opacity: loading ? 0.6 : 1,
            }}
          >
            <span style={{ width: 5, height: 5, background: gold, transform: 'rotate(45deg)', flexShrink: 0 }} />
            {loading ? '…' : (tab === 'login' ? '推  门  进  来' : '立  刻  入  册')}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '24px 0' }}>
          <div style={{ flex: 1, height: 1, background: bPalette.rule }} />
          <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em' }}>或</span>
          <div style={{ flex: 1, height: 1, background: bPalette.rule }} />
        </div>

        <button
          type="button"
          onClick={handleGitHub}
          disabled={loading}
          style={{
            width: '100%', padding: '14px 0',
            background: 'transparent', border: `1px solid ${bPalette.rule}`,
            fontFamily: bFonts.display, fontSize: 13, letterSpacing: '0.16em',
            color: bPalette.inkMid, cursor: loading ? 'default' : 'pointer',
            opacity: loading ? 0.6 : 1,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill={bPalette.inkMid}>
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
          </svg>
          用  GitHub  继续
        </button>

        <p style={{
          textAlign: 'center', marginTop: 24, marginBottom: 0,
          fontFamily: bFonts.latin, fontStyle: 'italic',
          fontSize: 13, color: bPalette.inkMute,
        }}>
          {tab === 'login' ? (
            <>第一次来？<span onClick={() => switchTab('signup')} style={{ color: gold, cursor: 'pointer' }}>开始入档›</span></>
          ) : (
            <>已有账户？<span onClick={() => switchTab('login')} style={{ color: gold, cursor: 'pointer' }}>推门进来›</span></>
          )}
        </p>
      </div>
    </div>
  )
}
