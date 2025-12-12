'use client'

import { useEffect } from 'react'

export default function BlockDevtools() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // F12
      if (e.key === 'F12') {
        e.preventDefault()
        e.stopPropagation()
        return
      }

      // Ctrl/Cmd + Shift + I/J/C (common devtools shortcuts)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
        const k = e.key.toLowerCase()
        if (k === 'i' || k === 'j' || k === 'c') {
          e.preventDefault()
          e.stopPropagation()
          return
        }
      }

      // Ctrl/Cmd + U (view source)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
        e.preventDefault()
        e.stopPropagation()
        return
      }
    }

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }

    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('contextmenu', onContextMenu, true)

    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('contextmenu', onContextMenu, true)
    }
  }, [])

  return null
}
