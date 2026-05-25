'use client'
import { createPortal } from 'react-dom'

type Props = { src: string | null; onClose: () => void }

export function Lightbox({ src, onClose }: Props) {
  if (!src) return null
  return createPortal(
    <div className="lightbox" onClick={onClose}>
      <img src={src} alt="" onClick={e => e.stopPropagation()} />
    </div>,
    document.body,
  )
}
