function esc(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function renderMd(raw: string): string {
  if (!raw) return ''
  const blocks: string[] = []
  let s = esc(raw)
  // Extract code spans first so subsequent passes don't process their content
  s = s.replace(/```[\s\S]*?```/g, m => {
    const code = m.slice(3, -3).replace(/^\n/, '')
    blocks.push(`<pre><code>${code}</code></pre>`)
    return `\x00${blocks.length - 1}\x00`
  })
  s = s.replace(/`([^`]+)`/g, (_, c) => {
    blocks.push(`<code>${c}</code>`)
    return `\x00${blocks.length - 1}\x00`
  })
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/\*(.+?)\*/g, '<em>$1</em>')
  s = s.replace(/^- (.+)/gm, '<li>$1</li>')
  s = s.replace(/\n/g, '<br>')
  s = s.replace(/\x00(\d+)\x00/g, (_, i) => blocks[+i])
  return s
}
