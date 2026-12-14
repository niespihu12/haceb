import { useEffect, useRef, useState } from 'react'

/**
 * C8 · Todo cambio se ve.
 * Cuando el texto de una cifra cambia («573 min» → «588 min»), sus números corren del valor anterior
 * al nuevo en 250 ms con curva ease-out y la cifra queda resaltada un segundo con su delta (+/−).
 * Con prefers-reduced-motion el cambio es instantáneo pero el resaltado se conserva.
 * Solo cambia lo que se ve mientras dura la animación: el valor final es siempre el texto recibido.
 */

// Números en formato es-CO: 1.360.000 · 8,4 · 573
const NUM = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g

function aNumero(s: string): number {
  return Number(s.replace(/\./g, '').replace(',', '.'))
}

function formatear(v: number, modelo: string): string {
  const decimales = modelo.includes(',') ? modelo.split(',')[1].length : 0
  const agrupa = /\d\.\d{3}/.test(modelo)
  const [ent, dec] = Math.abs(v).toFixed(decimales).split('.')
  const entero = agrupa ? ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ent
  return (v < 0 ? '-' : '') + entero + (dec ? `,${dec}` : '')
}

/** Mismo texto salvo los números: entonces se puede interpolar número a número. */
function mismaForma(a: string, b: string): boolean {
  return a.replace(NUM, '#') === b.replace(NUM, '#') && (a.match(NUM)?.length ?? 0) > 0
}

function interpolar(a: string, b: string, t: number): string {
  const na = a.match(NUM) ?? []
  let i = 0
  return b.replace(NUM, (nb) => {
    const va = aNumero(na[i++] ?? nb)
    const vb = aNumero(nb)
    return formatear(va + (vb - va) * t, nb)
  })
}

/** Delta con signo y en el formato de la cifra: «+15» · «−0,5». */
export function textoDelta(delta: number, modelo = ''): string {
  const m = modelo.match(NUM)?.[0] ?? ''
  const forma = m.includes(',') ? m : Number.isInteger(delta) ? '0' : '0,0'
  return `${delta > 0 ? '+' : '−'}${formatear(Math.abs(delta), forma)}`
}

const DURACION = 250
const RESALTADO = 1000

export function useCifraAnimada(texto: string, valor: number | null | undefined) {
  const [mostrado, setMostrado] = useState(texto)
  const [delta, setDelta] = useState<number | null>(null)
  const [resaltada, setResaltada] = useState(false)
  const previo = useRef<{ texto: string; valor: number | null | undefined }>({ texto, valor })

  useEffect(() => {
    const ant = previo.current
    if (ant.texto === texto) return
    previo.current = { texto, valor }
    // El delta se calcula sobre el número que se ve (puede estar en otra unidad que `valor`).
    const na = ant.texto.match(NUM)?.[0]
    const nb = texto.match(NUM)?.[0]
    const d = na && nb ? aNumero(nb) - aNumero(na) : typeof valor === 'number' && typeof ant.valor === 'number' ? valor - ant.valor : null
    setDelta(d !== null && Math.abs(d) > 1e-9 ? d : null)
    setResaltada(true)

    const reducido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    if (!reducido && mismaForma(ant.texto, texto)) {
      const t0 = performance.now()
      const paso = (t: number) => {
        const p = Math.min(1, (t - t0) / DURACION)
        const e = 1 - Math.pow(1 - p, 3) // ease-out
        setMostrado(p < 1 ? interpolar(ant.texto, texto, e) : texto)
        if (p < 1) raf = requestAnimationFrame(paso)
      }
      raf = requestAnimationFrame(paso)
    } else {
      setMostrado(texto)
    }
    const fin = window.setTimeout(() => {
      setResaltada(false)
      setDelta(null)
    }, RESALTADO)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(fin)
      setMostrado(texto)
    }
  }, [texto, valor])

  return { texto: mostrado, delta, resaltada }
}
