import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi } from 'lucide-react';

/**
 * Barra de estado de red discreta: aparece en la parte superior cuando el
 * dispositivo pierde conexión ("Sin conexión — los cambios se sincronizarán
 * al volver") y muestra un breve flash verde al reconectarse.
 *
 * Monta sobre cualquier layout sin cambiar el flujo del DOM.
 */
export const NetworkStatusBar: React.FC = () => {
  const [status, setStatus] = useState<'online' | 'offline' | 'reconnected'>('online');

  useEffect(() => {
    const goOffline = () => setStatus('offline');
    const goOnline  = () => {
      setStatus('reconnected');
      setTimeout(() => setStatus('online'), 3000);
    };
    window.addEventListener('offline', goOffline);
    window.addEventListener('online',  goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online',  goOnline);
    };
  }, []);

  return (
    <AnimatePresence>
      {status !== 'online' && (
        <motion.div
          key={status}
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className={`fixed top-0 inset-x-0 z-[9999] flex items-center justify-center gap-2 py-2.5 text-xs font-bold text-white shadow-lg ${
            status === 'offline' ? 'bg-gray-900' : 'bg-green-600'
          }`}
        >
          {status === 'offline' ? (
            <><WifiOff size={13} /> Sin conexión — los cambios se sincronizarán al volver</>
          ) : (
            <><Wifi size={13} /> Conexión restablecida</>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NetworkStatusBar;
