import { describe, expect, it } from 'vitest'
import { renderMd } from '../renderMd'

describe('renderMd', () => {
  it('returns empty string for empty input', () => {
    expect(renderMd('')).toBe('')
  })

  // XSS防线：esc()必须在第一步执行
  it('escapes < and > so script tags cannot execute', () => {
    const out = renderMd('<script>alert(1)</script>')
    expect(out).not.toContain('<script>')
    expect(out).toContain('&lt;script&gt;')
  })

  it('escapes & in user content', () => {
    expect(renderMd('a & b')).toContain('a &amp; b')
  })

  it('renders **bold** as <strong>', () => {
    expect(renderMd('**hello**')).toContain('<strong>hello</strong>')
  })

  it('renders *italic* as <em>', () => {
    expect(renderMd('*hello*')).toContain('<em>hello</em>')
  })

  it('renders - list item as <li>', () => {
    expect(renderMd('- item')).toContain('<li>item</li>')
  })

  it('renders ```code block``` as <pre><code>', () => {
    const out = renderMd('```\nconsole.log(1)\n```')
    expect(out).toContain('<pre><code>')
    expect(out).toContain('console.log(1)')
  })

  it('renders `inline code` as <code>', () => {
    expect(renderMd('`foo`')).toContain('<code>foo</code>')
  })

  it('does not generate any anchor tags — URL autolinking is not implemented', () => {
    expect(renderMd('see https://example.com')).not.toContain('<a')
    expect(renderMd('javascript:alert(1)')).not.toContain('<a')
  })

  it('does not double-process content inside code blocks', () => {
    // **bold** inside a code block must not become <strong>
    const out = renderMd('```\n**not bold**\n```')
    expect(out).not.toContain('<strong>')
    expect(out).toContain('**not bold**')
  })

  it('escapes HTML inside code blocks — XSS via code fence', () => {
    const out = renderMd('```\n<img src=x onerror=alert(1)>\n```')
    expect(out).not.toContain('<img')
    expect(out).toContain('&lt;img')
  })
})
