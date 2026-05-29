'use client'
import { useEffect } from 'react'

export function LandingInteractions() {
  useEffect(() => {
    const nav = document.querySelector('.landing-nav')
    const setNavState = () => {
      if (!nav) return
      nav.classList.toggle('is-scrolled', window.scrollY > 40)
    }

    document.querySelectorAll<HTMLAnchorElement>('.landing-nav-links a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', event => {
        const href = anchor.getAttribute('href')
        const target = href ? document.getElementById(href.slice(1)) : null
        if (!target) return
        event.preventDefault()
        const top = target.getBoundingClientRect().top + window.scrollY - 60
        window.scrollTo({ top, behavior: 'smooth' })
        window.history.replaceState(null, '', href)
      })
    })

    setNavState()
    window.addEventListener('scroll', setNavState, { passive: true })
    return () => window.removeEventListener('scroll', setNavState)
  }, [])

  return null
}
