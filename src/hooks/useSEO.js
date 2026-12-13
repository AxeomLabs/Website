import { useLayoutEffect, useRef } from 'react'
import { headMarkup } from '../metadata'

export default function useSEO(pathname) {
  const current = useRef(pathname)
  useLayoutEffect(() => {
    if (current.current === pathname) return
    current.current = pathname
    const template = document.createElement('template')
    template.innerHTML = headMarkup(pathname.replace(/\/$/, '') || '/')
    document.head.querySelectorAll('[data-page]').forEach(el => el.remove())
    document.head.append(template.content)
  }, [pathname])
}
