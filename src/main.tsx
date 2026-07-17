import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'sonner'
import AppRouter from './routes/AppRouter'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppRouter />
    <Toaster
      position="top-center"
      gap={8}
      duration={3800}
      visibleToasts={4}
      style={{
        /* Ancho responsivo: el contenedor ocupa todo el ancho, cada toast individual
           controla su propio max-width vía CSS en index.css */
        '--width': '100%',
      } as React.CSSProperties}
      toastOptions={{
        unstyled: true,
        classNames: {
          /* Loading toasts usan este estilo base */
          toast: [
            'flex items-center gap-3 w-full',
            'rounded-2xl shadow-2xl shadow-black/40 border border-white/10',
            'bg-[#0D1117] pl-4 pr-4 py-3 text-white',
          ].join(' '),
          title: 'text-white text-sm font-bold leading-snug',
          description: 'text-white/55 text-xs mt-0.5',
          loader: 'text-[#60A5FA]',
          closeButton: [
            '!bg-white/10 !border-white/10 !text-white/60',
            'hover:!bg-white/20 !rounded-xl !right-0 !left-auto !top-1/2 !-translate-y-1/2',
          ].join(' '),
        },
      }}
    />
  </React.StrictMode>,
)
