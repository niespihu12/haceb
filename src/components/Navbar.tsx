import { useSimulation } from '@/hooks/useSimulation'
import { Play, Pause, Square, Truck, LayoutDashboard, FileText, GitBranch, UserCheck, Network, Radar, BookOpen, Presentation, Bot } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router'
import { cn, formatFechaHora } from '@/lib/utils'
import { BotonPanelDemo, SeccionPanel } from '@/ux-base/PanelDemo'
import { usePanelDemo } from '@/ux-base/contextos'
import { InterruptorModo } from '@/ux-base/modo'
import type { SimulacionVelocidad } from '@/types'

interface NavbarProps {
  onPresentationMode: () => void
}

const TABS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/proceso', label: 'Proceso', icon: FileText },
  { path: '/pipeline', label: 'Pipeline', icon: GitBranch },
  { path: '/agentes', label: 'Agentes', icon: Bot },
  { path: '/coordinador', label: 'Mesa del coordinador', icon: UserCheck },
  { path: '/sistemas', label: 'Sistemas', icon: Network },
  { path: '/control-tower', label: 'Control Tower', icon: Radar },
  { path: '/ontologia', label: 'Ontología', icon: BookOpen },
]

export default function Navbar({ onPresentationMode }: NavbarProps) {
  const { isRunning, speed, tick, ahora, kpis } = useSimulation()
  const { abrir, abierto } = usePanelDemo()
  const navigate = useNavigate()
  const location = useLocation()
  const currentPath = location.pathname
  const estado = `${isRunning ? `en marcha ×${speed}` : 'en pausa'} · ${formatFechaHora(ahora)}`

  return (
    <header className="sticky top-0 z-50 bg-aion-bg/95 backdrop-blur-sm border-b border-aion-line">
      <div className="max-w-[1440px] min-[1600px]:max-w-[1680px] mx-auto px-6">
        <div className="flex items-center justify-between h-14 gap-3">
          {/* Marca */}
          <button onClick={() => navigate('/')} aria-label="Ir al Dashboard" className="flex items-center gap-2.5 shrink-0 text-left">
            <div className="w-8 h-8 rounded-lg bg-aion-ink flex items-center justify-center">
              <Truck className="w-[18px] h-[18px] text-aion-accent" strokeWidth={2.2} aria-hidden />
            </div>
            <div>
              <p className="text-texto font-bold text-aion-ink leading-tight">
                Haceb <span className="text-captura">Coordinación</span>
              </p>
              <p className="text-etiqueta text-aion-muted leading-tight">Logística con agentes de IA</p>
            </div>
          </button>

          {/* Navegación */}
          <nav aria-label="Vistas de la simulación" className="flex items-center gap-0.5 min-w-0 overflow-x-auto [scrollbar-width:none]">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = tab.path === '/' ? currentPath === '/' : currentPath.startsWith(tab.path)
              const badge = tab.path === '/coordinador' && kpis.escaladas > 0 ? kpis.escaladas : null
              return (
                <button
                  key={tab.path}
                  onClick={() => navigate(tab.path)}
                  className={cn('nav-tab relative !px-2 min-[1600px]:!px-1.5 min-[1600px]:!gap-1', isActive && 'nav-tab-active')}
                  title={tab.label}
                  aria-label={badge !== null ? `${tab.label} (${badge} en el coordinador)` : tab.label}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden />
                  <span className="hidden min-[1600px]:inline">{tab.label}</span>
                  {badge !== null && (
                    <span aria-hidden className={cn('ml-0.5 text-etiqueta font-bold px-1.5 py-px rounded-full leading-tight', isActive ? 'bg-white/25 text-white' : 'bg-catC text-white')}>{badge}</span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* C3 · estado de la simulación (solo lectura), controles de demo, modo y Visión */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={abrir}
              title={`Paso ${tick} de la simulación · abre los controles de demo`}
              aria-label={`Simulación: ${estado}. Abrir los controles de demo`}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-aion-line bg-white px-2 py-1.5 text-etiqueta hover:bg-captura-light"
            >
              <span className={cn('h-2 w-2 rounded-full', isRunning ? 'bg-validacion animate-pulse' : 'bg-slate-400')} aria-hidden />
              <span className="font-bold text-aion-ink">{isRunning ? `×${speed}` : 'Pausa'}</span>
              <span className="hidden min-[1600px]:inline font-mono whitespace-nowrap text-aion-muted">{formatFechaHora(ahora)}</span>
            </button>
            <BotonPanelDemo className={cn('!bg-aion-ink !text-white hover:!bg-aion-ink-dark', abierto && '!bg-captura')} />
            <InterruptorModo compacto className="hidden lg:flex !bg-aion-ink" />
            <button onClick={onPresentationMode} aria-label="Abrir la presentación Visión" className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-aion-ink text-white hover:bg-aion-ink-dark transition-colors text-etiqueta-fuerte font-medium">
              <Presentation className="w-3.5 h-3.5" aria-hidden />
              <span className="hidden lg:inline">Visión</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

/** C3 · Controles de la simulación dentro del panel «Controles de demo»: iniciar, pausar, reiniciar, velocidad y selección. */
export function ControlesSimulacion() {
  const { isRunning, play, pause, stop, speed, setSpeed, tick, ahora, seleccionAutomatica, setSeleccionAutomatica } = useSimulation()
  const speeds: SimulacionVelocidad[] = [1, 2, 5, 10]
  return (
    <>
      <SeccionPanel titulo="Vista">
        <InterruptorModo className="!bg-aion-ink w-fit" />
      </SeccionPanel>
      <SeccionPanel titulo="Simulación">
        <div className="flex items-center gap-2">
          {!isRunning ? (
            <button onClick={play} aria-label="Iniciar la operación" className="inline-flex items-center gap-1.5 rounded-lg bg-captura px-3 py-2 text-etiqueta-fuerte font-semibold text-white hover:bg-captura-dark transition-colors">
              <Play className="w-4 h-4" aria-hidden />
              Iniciar
            </button>
          ) : (
            <button onClick={pause} aria-label="Pausar la operación" className="inline-flex items-center gap-1.5 rounded-lg bg-promesa-light px-3 py-2 text-etiqueta-fuerte font-semibold text-promesa-dark hover:bg-promesa/20 transition-colors">
              <Pause className="w-4 h-4" aria-hidden />
              Pausar
            </button>
          )}
          <button onClick={stop} aria-label="Reiniciar la operación" title="Reiniciar" className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-etiqueta-fuerte font-semibold text-slate-600 hover:bg-slate-200 transition-colors">
            <Square className="w-3.5 h-3.5" aria-hidden />
            Reiniciar
          </button>
          <span className="ml-auto text-right leading-tight" title={`Paso ${tick} de la simulación`}>
            <span className="block font-mono text-etiqueta text-aion-ink whitespace-nowrap">{formatFechaHora(ahora)}</span>
            <span className="block font-mono text-etiqueta text-aion-muted">T{tick}</span>
          </span>
        </div>
        <div>
          <p className="text-etiqueta text-aion-muted mb-1">Velocidad</p>
          <div role="radiogroup" aria-label="Velocidad" className="inline-flex gap-1 rounded-lg border border-aion-line bg-white p-0.5">
            {speeds.map((s) => (
              <button
                key={s}
                role="radio"
                aria-checked={speed === s}
                onClick={() => setSpeed(s)}
                className={cn('px-2.5 py-1 text-etiqueta font-medium rounded-md transition-all', speed === s ? 'bg-captura text-white shadow-sm' : 'text-slate-600 hover:text-captura')}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={seleccionAutomatica}
          onClick={() => setSeleccionAutomatica(!seleccionAutomatica)}
          className={cn(
            'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-etiqueta font-semibold transition-colors',
            seleccionAutomatica ? 'bg-validacion-light text-validacion-dark border-validacion/30' : 'bg-slate-100 text-slate-600 border-slate-200',
          )}
          title="Selección automática del transportador cuando las políticas lo permiten (R09)"
        >
          <span className={cn('w-2 h-2 rounded-full', seleccionAutomatica ? 'bg-validacion' : 'bg-slate-400')} aria-hidden />
          Selección {seleccionAutomatica ? 'automática' : 'manual'}
        </button>
      </SeccionPanel>
    </>
  )
}
