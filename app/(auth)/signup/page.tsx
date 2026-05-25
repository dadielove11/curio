'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: err } = await authClient.signUp.email({ name, email, password })
    setLoading(false)
    if (err) { setError(err.message ?? '注册失败'); return }
    router.push('/app')
  }

  return (
    <div className="empty-hero" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <nav className="hero-nav">
        <span className="hero-brand">Curio</span>
      </nav>
      <div className="auth-card">
        <span className="corner-mark tl" />
        <span className="corner-mark tr" />
        <span className="corner-mark bl" />
        <span className="corner-mark br" />
        <h2>注册</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>名字</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-group" style={{ marginTop: 12 }}>
            <label>邮箱</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group" style={{ marginTop: 12 }}>
            <label>密码（至少 8 位）</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
          </div>
          {error && <p className="auth-error" style={{ marginTop: 10 }}>{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? '注册中…' : '注册'}
          </button>
        </form>
        <p className="auth-switch">已有账户？<a href="/login">登录</a></p>
      </div>
    </div>
  )
}
