export const bPalette = {
  paper:      '#f4ede0',
  mat:        '#f9f3e6',
  paperLo:    '#ebe2cf',
  ink:        '#221d12',
  inkMid:     '#5d543f',
  inkMute:    '#928871',
  rule:       'rgba(34,29,18,0.14)',
  ruleStrong: 'rgba(34,29,18,0.30)',
} as const

export const gold      = '#8e6a1a'
export const goldDeep  = '#6b4f10'
export const goldFaint = 'rgba(142,106,26,0.10)'

export const bFonts = {
  display: '"Noto Serif SC","Source Han Serif SC","Songti SC",serif',
  latin:   '"Cormorant Garamond","EB Garamond",Georgia,serif',
  mono:    '"JetBrains Mono","IBM Plex Mono",ui-monospace,monospace',
} as const

export const grainBg =
  'repeating-linear-gradient(0deg,transparent 0 2px,rgba(34,29,18,0.011) 2px 3px),' +
  'repeating-linear-gradient(90deg,transparent 0 2px,rgba(34,29,18,0.011) 2px 3px),' +
  'radial-gradient(ellipse at 80% 0%,rgba(142,106,26,0.06),transparent 55%)'
