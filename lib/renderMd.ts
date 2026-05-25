function esc(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function renderMd(raw: string): string {
  if (!raw) return ''
  let s = esc(raw)
  s = s.replace(/```[\s\S]*?```/g, m => {
    const code = m.slice(3, -3).replace(/^\n/, '')
    return `<pre><code>${code}</code></pre>`
  })
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>')
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/\*(.+?)\*/g, '<em>$1</em>')
  s = s.replace(/^- (.+)/gm, '<li>$1</li>')
  s = s.replace(/\n/g, '<br>')
  return s
}
