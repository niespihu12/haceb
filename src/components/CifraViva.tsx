import { cn } from '@/lib/utils'
import { textoDelta, useCifraAnimada } from '@/ux-base/cifraAnimada'

/**
 * C2 · C8 · Cifra que cambia con la simulación: va en una sola línea, corre del valor anterior
 * al nuevo en 250 ms y queda resaltada un segundo con su delta. El texto final es siempre `texto`.
 */
export default function CifraViva({ texto, valor, className }: { texto: string; valor?: number | null; className?: string }) {
  const anim = useCifraAnimada(texto, valor)
  return (
    <span className={cn('cifra ux-cifra-base relative inline-block rounded-md', anim.resaltada && 'ux-cifra-resaltada', className)}>
      {anim.texto}
      {anim.delta !== null && (
        <span className="ux-delta" aria-hidden>
          {textoDelta(anim.delta, texto)}
        </span>
      )}
    </span>
  )
}
