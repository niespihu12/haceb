import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Eye, Microscope } from 'lucide-react'
import { useAtajo } from './atajos'
import { ModoContexto, useModoVista, type ModoVista } from './contextos'

/**
 * C7 · Dos audiencias, dos modos.
 * - presentación (cliente): oculta insignias SUPUESTO / VALIDAR y referencias DOC; pliega el detalle.
 * - analista: muestra todo como siempre.
 * El modo se guarda en localStorage. La raíz del Layout lleva `data-modo={modo}` para que el CSS de ux-base
 * actúe solo dentro de la simulación.
 */
const CLAVE = 'ux:modo'

function leer(): ModoVista {
  let m: ModoVista = 'presentacion'
  try {
    if (localStorage.getItem(CLAVE) === 'analista') m = 'analista'
  } catch {
    /* sin almacenamiento: queda presentación */
  }
  return m
}

export function ModoVistaProvider({ children }: { children: ReactNode }) {
  const [modo, setModo] = useState<ModoVista>(leer)
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, modo)
    } catch {
      /* sin almacenamiento */
    }
  }, [modo])
  const alternar = useCallback(() => setModo((m) => (m === 'presentacion' ? 'analista' : 'presentacion')), [])
  useAtajo('a', alternar)
  const valor = useMemo(() => ({ modo, esAnalista: modo === 'analista', setModo, alternar }), [modo, alternar])
  return <ModoContexto.Provider value={valor}>{children}</ModoContexto.Provider>
}

/** Interruptor visible Presentación | Analista (atajo A). Pensado para una barra oscura. */
/** `compacto`: por debajo de 1600 px la opción inactiva muestra solo su ícono (su nombre queda en aria-label y title). */
export function InterruptorModo({ className = '', compacto = false }: { className?: string; compacto?: boolean }) {
  const { modo, setModo } = useModoVista()
  const opciones: { m: ModoVista; texto: string; icono: typeof Eye; ayuda: string }[] = [
    { m: 'presentacion', texto: 'Presentación', icono: Eye, ayuda: 'Para el cliente: sin supuestos ni referencias' },
    { m: 'analista', texto: 'Analista', icono: Microscope, ayuda: 'Con supuestos, referencias y todo el detalle' },
  ]
  return (
    <div role="radiogroup" aria-label="Modo de la vista (tecla A)" className={`flex items-center rounded-lg bg-white/10 p-0.5 ${className}`}>
      {opciones.map(({ m, texto, icono: Icono, ayuda }) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={modo === m}
          title={`${texto}: ${ayuda} · tecla A`}
          aria-label={texto}
          onClick={() => setModo(m)}
          style={modo === m ? { color: 'var(--color-humano)' } : undefined}
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-etiqueta font-semibold transition-colors ${
            modo === m ? 'bg-white shadow-sm' : 'text-white/80 hover:text-white'
          }`}
        >
          <Icono className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className={compacto && modo !== m ? 'hidden min-[1600px]:inline' : undefined}>{texto}</span>
        </button>
      ))}
    </div>
  )
}
