import { useEffect, useRef } from 'react'

/** ¿El foco está en un campo donde la persona escribe? Entonces los atajos no actúan. */
function escribiendo(e: KeyboardEvent): boolean {
  const el = e.target as HTMLElement | null
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

/**
 * Atajo de una tecla (sin modificadores) para toda la app: `D` controles de demo, `A` modo.
 * No actúa mientras se escribe en un campo ni si hay un diálogo de pantalla completa abierto.
 */
export function useAtajo(tecla: string, accion: () => void) {
  const ref = useRef(accion)
  useEffect(() => {
    ref.current = accion
  }, [accion])
  useEffect(() => {
    const t = tecla.toLowerCase()
    const alPresionar = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || escribiendo(e)) return
      if (e.key.toLowerCase() !== t) return
      if (document.querySelector('[aria-modal="true"][data-ux-pantalla-completa]')) return
      e.preventDefault()
      ref.current()
    }
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [tecla])
}
