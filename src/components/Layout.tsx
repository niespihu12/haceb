import { Outlet } from 'react-router'
import { Suspense, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Navbar, { ControlesSimulacion } from './Navbar'
import Footer from './Footer'
import PresentationModal from './PresentationModal'
import { ModoVistaProvider } from '@/ux-base/modo'
import { useModoVista } from '@/ux-base/contextos'
import { PanelDemo, PanelDemoProvider } from '@/ux-base/PanelDemo'
import { ScrollArriba, TransicionVista } from '@/ux-base/vista'

function CargandoVista() {
  return (
    <div className="max-w-[1440px] mx-auto px-6 py-24 flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-captura-light border-t-captura animate-spin" />
      <p className="text-etiqueta-fuerte text-aion-muted">Cargando vista...</p>
    </div>
  )
}

/**
 * Marco de la simulación.
 * C1 · cada cambio de vista vuelve arriba y enfoca el título · C3 · controles de demo en un panel lateral (D)
 * C7 · modo presentación / analista (A), marcado en la raíz con data-modo · C8 · fundido entre vistas.
 */
function Marco() {
  const { modo } = useModoVista()
  const [presentationOpen, setPresentationOpen] = useState(false)

  return (
    // C8 · con «movimiento reducido» las animaciones de framer-motion también se apagan
    <MotionConfig reducedMotion="user">
      <div data-modo={modo} className="min-h-[100dvh] flex flex-col bg-aion-bg">
        <ScrollArriba />
        <Navbar onPresentationMode={() => setPresentationOpen(true)} />
        <main id="contenido" className="flex-1 pt-4">
          <Suspense fallback={<CargandoVista />}>
            <TransicionVista>
              <Outlet />
            </TransicionVista>
          </Suspense>
        </main>
        <Footer />
        <PanelDemo arriba={57}>
          <ControlesSimulacion />
        </PanelDemo>
        <PresentationModal open={presentationOpen} onClose={() => setPresentationOpen(false)} />
      </div>
    </MotionConfig>
  )
}

export default function Layout() {
  return (
    <ModoVistaProvider>
      <PanelDemoProvider>
        <Marco />
      </PanelDemoProvider>
    </ModoVistaProvider>
  )
}
