import type { ComponentType, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

/**
 * C6 · Una pregunta, una respuesta grande.
 * Cuatro partes: la pregunta como título, la cifra héroe con su unidad, una línea de contexto y la
 * comparación Hoy frente a Con AION dibujada como dos barras con los colores semánticos.
 * Las fuentes, supuestos y desglose van en el panel de detalle (onDetalle).
 */
export interface ComparacionHoyAion {
  hoy: number
  aion: number
  /** Texto de cada valor tal como lo muestra la simulación (por ejemplo «573 min»). */
  textoHoy: string
  textoAion: string
  /** Rótulo de la parte que deja de hacer la persona (por defecto «lo hace AION»). */
  rotuloLiberado?: string
  /** Rótulo de la parte que sigue a cargo de una persona (por defecto «trabajo humano»). */
  rotuloHumano?: string
}

export function BarrasHoyAion({ c }: { c: ComparacionHoyAion }) {
  const max = Math.max(c.hoy, c.aion, 1e-9)
  const pHoy = (c.hoy / max) * 100
  const pAion = (c.aion / max) * 100
  const liberado = Math.max(0, pHoy - pAion)
  const fila = 'grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-2'
  const pista = 'flex h-3 overflow-hidden rounded-full'
  const transicion = { transitionDuration: 'var(--mov-cifra)', transitionTimingFunction: 'var(--curva-salida)' }
  return (
    <div className="space-y-1.5" role="img" aria-label={`Hoy ${c.textoHoy}; con AION ${c.textoAion}`}>
      <div className={fila}>
        <span className="text-etiqueta font-semibold" style={{ color: 'var(--color-tinta-suave)' }}>
          Hoy
        </span>
        <span className={pista} style={{ background: 'var(--color-linea-suave)' }}>
          <span className="h-full transition-[width]" style={{ width: `${pHoy}%`, background: 'var(--color-humano)', ...transicion }} />
        </span>
        <span className="cifra text-etiqueta font-bold" style={{ color: 'var(--color-tinta)' }}>
          {c.textoHoy}
        </span>
      </div>
      <div className={fila}>
        <span className="text-etiqueta font-semibold" style={{ color: 'var(--color-tinta-suave)' }}>
          Con AION
        </span>
        <span className={pista} style={{ background: 'var(--color-linea-suave)' }}>
          <span className="h-full transition-[width]" style={{ width: `${pAion}%`, background: 'var(--color-humano)', ...transicion }} />
          <span
            className="h-full transition-[width]"
            style={{ width: `${liberado}%`, background: 'var(--color-automatico)', ...transicion }}
            title={c.rotuloLiberado ?? 'lo hace AION'}
          />
        </span>
        <span className="cifra text-etiqueta font-bold" style={{ color: 'var(--color-tinta)' }}>
          {c.textoAion}
        </span>
      </div>
      <p className="flex items-center gap-3 text-etiqueta" style={{ color: 'var(--color-tinta-suave)' }}>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm" style={{ background: 'var(--color-humano)' }} aria-hidden />
          {c.rotuloHumano ?? 'trabajo humano'}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm" style={{ background: 'var(--color-automatico)' }} aria-hidden />
          {c.rotuloLiberado ?? 'lo hace AION'}
        </span>
      </p>
    </div>
  )
}

export interface PreguntaNegocioProps {
  n?: number
  pregunta: ReactNode
  icono?: ComponentType<{ className?: string }>
  /** La cifra héroe con su unidad. */
  heroe: ReactNode
  /** Una línea de contexto debajo de la cifra. */
  contexto?: ReactNode
  comparacion?: ComparacionHoyAion
  /** Abre el panel de detalle (fuentes, supuestos y desglose). */
  onDetalle?: () => void
  /** Acciones o datos extra al pie de la tarjeta. */
  children?: ReactNode
  className?: string
}

export default function PreguntaNegocio({ n, pregunta, icono: Icono, heroe, contexto, comparacion, onDetalle, children, className = '' }: PreguntaNegocioProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut', delay: (n ?? 0) * 0.04 }}
      className={`flex min-w-0 flex-col gap-3 rounded-xl border p-4 ${className}`}
      style={{ background: 'var(--color-superficie)', borderColor: 'var(--color-linea)', boxShadow: 'var(--sombra-tarjeta)' }}
    >
      <header className="flex items-start gap-2">
        {n !== undefined && (
          <span
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-etiqueta font-bold text-white"
            style={{ background: 'var(--color-humano)' }}
            aria-hidden
          >
            {n}
          </span>
        )}
        <h3 className="min-w-0 flex-1 text-texto font-bold leading-snug" style={{ color: 'var(--color-tinta)' }}>
          {pregunta}
        </h3>
        {Icono && <Icono className="mt-1 h-4 w-4 shrink-0 opacity-70" />}
      </header>
      <div className="min-w-0">{heroe}</div>
      {contexto && (
        <div className="text-etiqueta-fuerte leading-snug" style={{ color: 'var(--color-tinta-suave)' }}>
          {contexto}
        </div>
      )}
      {comparacion && <BarrasHoyAion c={comparacion} />}
      {children && <div className="space-y-2">{children}</div>}
      {onDetalle && (
        <button
          type="button"
          onClick={onDetalle}
          className="mt-auto inline-flex items-center gap-1 self-start text-etiqueta font-semibold hover:underline underline-offset-2"
          style={{ color: 'var(--color-humano)' }}
        >
          Ver de dónde sale
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      )}
    </motion.article>
  )
}
