/**
 * C4 · C5 · Estilos de ejes, leyendas y tooltips de recharts con los tokens (sin colores fijos).
 * recharts mide el texto de los ejes con el número de fontSize: por eso va en px (13 = --fs-etiqueta).
 */
const FS_ETIQUETA = 13
export const EJE_GRAFICO = { fontSize: FS_ETIQUETA, fill: 'var(--color-tinta-suave)' }
export const LEYENDA_GRAFICO = { fontSize: FS_ETIQUETA }
export const TOOLTIP_GRAFICO = {
  contentStyle: { borderRadius: 8, border: '1px solid var(--color-linea)', fontSize: FS_ETIQUETA },
}
export const GRILLA_GRAFICO = 'var(--color-linea-suave)'

/** Colores semánticos para series Hoy / fase intermedia / Con AION. */
export const SERIE = {
  hoy: 'var(--color-humano)',
  fase: 'var(--color-asistido)',
  aion: 'var(--color-automatico)',
  foco: 'var(--color-foco)',
}
