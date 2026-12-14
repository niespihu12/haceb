import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router'
import { Clapperboard, X } from 'lucide-react'
import { useAtajo } from './atajos'
import { PanelContexto, usePanelDemo } from './contextos'

/**
 * C3 · La primera pantalla es para quien mira.
 * Los controles de demo viven en un panel lateral plegable, cerrado por defecto: se abre con el botón
 * «Controles de demo» o con la tecla D y se cierra con Esc. Cerrado no ocupa espacio del contenido.
 *
 * El panel tiene contenido común (lo que pasa el Layout como hijos) y una ranura donde cada vista
 * puede montar sus propios controles con <EnPanelDemo> (se monta con un portal, así conserva sus contextos).
 */
export function PanelDemoProvider({ children }: { children: ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  const [ranura, setRanura] = useState<HTMLElement | null>(null)
  const abrir = useCallback(() => setAbierto(true), [])
  const cerrar = useCallback(() => setAbierto(false), [])
  const alternar = useCallback(() => setAbierto((a) => !a), [])
  useAtajo('d', alternar)
  // Al cambiar de vista el panel se cierra: la vista nueva queda a la vista completa.
  const { pathname } = useLocation()
  const [ruta, setRuta] = useState(pathname)
  if (ruta !== pathname) {
    setRuta(pathname)
    setAbierto(false)
  }
  useEffect(() => {
    if (!abierto) return
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierto(false)
    }
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [abierto])
  const valor = useMemo(() => ({ abierto, abrir, cerrar, alternar, ranura, setRanura }), [abierto, abrir, cerrar, alternar, ranura])
  return <PanelContexto.Provider value={valor}>{children}</PanelContexto.Provider>
}

/** Botón rotulado que abre y cierra el panel (atajo D). Pensado para una barra oscura. */
export function BotonPanelDemo({ className = '' }: { className?: string }) {
  const { abierto, alternar } = usePanelDemo()
  return (
    <button
      type="button"
      onClick={alternar}
      aria-expanded={abierto}
      aria-controls="panel-demo"
      title="Controles de demo · tecla D"
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-etiqueta font-semibold transition-colors ${
        abierto ? 'bg-white' : 'bg-white/10 text-white hover:bg-white/20'
      } ${className}`}
      style={abierto ? { color: 'var(--color-humano)' } : undefined}
    >
      <Clapperboard className="h-4 w-4 shrink-0" aria-hidden />
      Controles de demo
      <kbd className="hidden min-[1600px]:inline rounded border border-current/30 px-1 font-mono text-etiqueta leading-none opacity-80">D</kbd>
    </button>
  )
}

/** El panel en sí: lado derecho, debajo de la barra de navegación (top = altura de la barra). */
export function PanelDemo({ children, arriba = 56 }: { children?: ReactNode; arriba?: number }) {
  const { abierto, cerrar, setRanura } = usePanelDemo()
  return (
    <aside
      id="panel-demo"
      aria-label="Controles de demo"
      aria-hidden={!abierto}
      inert={!abierto}
      style={{
        top: arriba,
        background: 'var(--color-superficie)',
        borderColor: 'var(--color-linea)',
        boxShadow: abierto ? 'var(--sombra-panel)' : 'none',
        transitionDuration: 'var(--mov-vista)',
      }}
      className={`fixed right-0 bottom-0 z-40 flex w-[420px] max-w-[94vw] flex-col border-l transition-transform ease-out ${
        abierto ? 'translate-x-0' : 'invisible translate-x-full'
      }`}
    >
      <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: 'var(--color-linea)' }}>
        <Clapperboard className="h-4 w-4" style={{ color: 'var(--color-humano)' }} aria-hidden />
        <h2 className="text-texto font-bold" style={{ color: 'var(--color-tinta)' }}>
          Controles de demo
        </h2>
        <span className="text-etiqueta" style={{ color: 'var(--color-tinta-suave)' }}>
          para quien presenta
        </span>
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar los controles de demo (Esc)"
          title="Cerrar (Esc)"
          className="ml-auto rounded-md p-1.5 hover:bg-black/5"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {children}
        <div ref={setRanura} />
      </div>
    </aside>
  )
}

/** Monta controles propios de una vista dentro del panel (conserva los contextos de la vista). */
export function EnPanelDemo({ children }: { children: ReactNode }) {
  const { ranura } = usePanelDemo()
  return ranura ? createPortal(children, ranura) : null
}

/** Bloque con título dentro del panel. */
export function SeccionPanel({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5 border-b px-4 py-4" style={{ borderColor: 'var(--color-linea)' }}>
      <h3 className="text-etiqueta font-bold uppercase tracking-wider" style={{ color: 'var(--color-tinta-suave)' }}>
        {titulo}
      </h3>
      {children}
    </section>
  )
}
