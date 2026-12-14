import { useLayoutEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useModoVista } from './contextos'

/**
 * C1 · Al cambiar de vista la página vuelve arriba y el foco pasa al título principal (h1) de la
 * vista nueva. Si la URL trae un ancla interna (#seccion), se respeta.
 * Los contenedores con scroll propio se marcan con `data-ux-scroll` y también vuelven a 0.
 */
export function ScrollArriba() {
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
    document.querySelectorAll<HTMLElement>('[data-ux-scroll]').forEach((el) => (el.scrollTop = 0))
    // Las vistas cargan bajo demanda: se espera al h1 nuevo (no al de la vista anterior).
    const anterior = document.querySelector('main h1')
    let intentos = 0
    let raf = 0
    const enfocar = () => {
      const h1 = document.querySelector<HTMLElement>('main h1')
      if (h1 && (h1 !== anterior || intentos > 40)) {
        if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
        h1.focus({ preventScroll: true })
        window.scrollTo(0, 0)
        return
      }
      if (intentos++ < 90) raf = requestAnimationFrame(enfocar)
    }
    raf = requestAnimationFrame(enfocar)
    return () => cancelAnimationFrame(raf)
  }, [pathname, hash])
  return null
}

/** C8 · Fundido de 200 ms al cambiar de vista (instantáneo con movimiento reducido). */
export function TransicionVista({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, ease: 'easeOut' }}>
      {children}
    </motion.div>
  )
}

/**
 * Sección de detalle: plegada en modo presentación, abierta en modo analista. Quien presenta puede
 * abrirla con un clic; al cambiar de modo vuelve al estado por defecto del modo.
 */
export function SeccionPlegable({
  id,
  titulo,
  nota,
  abrirSenal,
  children,
}: {
  id?: string
  titulo: ReactNode
  nota?: ReactNode
  /** Cada vez que cambia este valor la sección se abre (por ejemplo para llevar a un campo de adentro). */
  abrirSenal?: number
  children: ReactNode
}) {
  const { esAnalista } = useModoVista()
  const [abierta, setAbierta] = useState(esAnalista)
  // Al cambiar de modo vuelve al estado por defecto del modo; una señal nueva la abre.
  const [previo, setPrevio] = useState({ esAnalista, abrirSenal })
  if (previo.esAnalista !== esAnalista || previo.abrirSenal !== abrirSenal) {
    setPrevio({ esAnalista, abrirSenal })
    setAbierta(previo.abrirSenal !== abrirSenal && abrirSenal ? true : esAnalista)
  }
  const idCuerpo = `${id ?? 'seccion'}-cuerpo`
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="scroll-mt-24">
        <button
          type="button"
          aria-expanded={abierta}
          aria-controls={idCuerpo}
          onClick={() => setAbierta((a) => !a)}
          className="flex w-full items-center gap-2.5 rounded-lg py-1 text-left text-subtitulo font-bold"
          style={{ color: 'var(--color-tinta)' }}
        >
          <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: 'var(--color-foco)' }} aria-hidden />
          <span className="min-w-0 flex-1">{titulo}</span>
          <ChevronDown
            className="h-5 w-5 shrink-0 transition-transform"
            style={{ transform: abierta ? 'rotate(180deg)' : undefined, transitionDuration: 'var(--mov-vista)', color: 'var(--color-tinta-suave)' }}
            aria-hidden
          />
        </button>
      </h2>
      {abierta && nota && (
        <p className="text-etiqueta" style={{ color: 'var(--color-tinta-suave)' }}>
          {nota}
        </p>
      )}
      <div id={idCuerpo} hidden={!abierta}>
        {abierta && children}
      </div>
    </section>
  )
}

/** C7 · Envoltura para una referencia documental (DOC §…, ESPEC …): se oculta en modo presentación. */
export function Ref({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`ux-ref ${className}`}>{children}</span>
}

/**
 * C11 · Punto de montaje reservado para la futura escena 3D (ola 3). No dibuja nada todavía.
 * Se activa con `?escena=1` en la ruta de la vista principal (por ejemplo `#/torre?escena=1`) y usa el
 * tema noche. Sin dependencias nuevas.
 */
export function MontajeEscena() {
  const { search } = useLocation()
  const activo = new URLSearchParams(search).get('escena') === '1'
  return (
    <section
      id="montaje-escena"
      data-escena="reservado"
      data-tema="noche"
      aria-label="Escena 3D (reservada)"
      hidden={!activo}
      className="rounded-xl p-6"
      style={{ background: 'var(--color-fondo)', color: 'var(--color-tinta)', minHeight: 360 }}
    >
      {activo && (
        <p className="text-texto" style={{ color: 'var(--color-tinta-suave)' }}>
          Modo escena reservado: aquí se montará la escena 3D de la ola 3.
        </p>
      )}
    </section>
  )
}
