import { createContext, useContext } from 'react'

/**
 * Contextos y hooks de ux-base (aparte de los componentes para que el recargado en caliente funcione).
 * C7 · modo de la vista · C3 · panel «Controles de demo».
 */
export type ModoVista = 'presentacion' | 'analista'

export interface ValorModo {
  modo: ModoVista
  esAnalista: boolean
  setModo: (m: ModoVista) => void
  alternar: () => void
}

export const ModoContexto = createContext<ValorModo | null>(null)

export function useModoVista(): ValorModo {
  const v = useContext(ModoContexto)
  if (!v) throw new Error('useModoVista va dentro de <ModoVistaProvider>')
  return v
}

export interface ValorPanel {
  abierto: boolean
  abrir: () => void
  cerrar: () => void
  alternar: () => void
  ranura: HTMLElement | null
  setRanura: (el: HTMLElement | null) => void
}

export const PanelContexto = createContext<ValorPanel | null>(null)

export function usePanelDemo(): ValorPanel {
  const v = useContext(PanelContexto)
  if (!v) throw new Error('usePanelDemo va dentro de <PanelDemoProvider>')
  return v
}
