import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Banknote, Copy, CheckCircle2, MapPin } from 'lucide-react';
import { ow } from '../../utils/ow';
import { Modal, Button } from '../ui';
import { formatCurrency, generatePickupCode, cn } from '../../utils';

interface CashCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  businessName: string;
  businessAddress: string;
  onConfirmed: (pickupCode: string) => void;
}

/** Barras pseudo-aleatorias pero deterministas a partir del código, solo para dar look de código de barras. */
function BarcodeStripe({ code }: { code: string }) {
  const seed = code.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const bars = Array.from({ length: 36 }).map((_, i) => {
    const v = (seed * (i + 7) * 13) % 5;
    return v + 1;
  });
  return (
    <div className="flex items-end justify-center gap-[2px] h-12 px-2">
      {bars.map((w, i) => (
        <span key={i} className="bg-gray-800" style={{ width: `${w}px`, height: `${i % 7 === 0 ? '100%' : '70%'}` }} />
      ))}
    </div>
  );
}

export const CashCodeModal: React.FC<CashCodeModalProps> = ({ isOpen, onClose, amount, businessName, businessAddress, onConfirmed }) => {
  const [code, setCode] = useState('');

  useEffect(() => {
    if (isOpen) setCode(generatePickupCode());
  }, [isOpen]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).then(() => ow.success('Código copiado'));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="p-0">
        <div className="bg-gradient-to-br from-[#15803D] to-[#22C55E] px-6 pt-6 pb-5 rounded-t-2xl text-white">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center"><Banknote size={18} /></span>
            <div>
              <p className="font-extrabold text-base leading-tight">Pago en efectivo</p>
              <p className="text-xs text-white/80">{businessName}</p>
            </div>
          </div>
          <p className="text-3xl font-extrabold mt-4 tracking-tight">{formatCurrency(amount)}</p>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm text-gray-600 mb-4">
            Pagarás directamente en el local al finalizar tu servicio. Muestra este código al llegar para agilizar tu atención.
          </p>

          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className="border-2 border-dashed border-green-200 bg-green-50/50 rounded-2xl p-4 text-center">
            <p className="text-[10px] uppercase tracking-widest text-green-700 font-bold mb-1.5">Código de presentación</p>
            <p className="text-3xl font-extrabold tracking-[0.15em] text-gray-900 font-mono">{code}</p>
            <BarcodeStripe code={code} />
            <button onClick={handleCopy} className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 hover:text-green-800">
              <Copy size={12} /> Copiar código
            </button>
          </motion.div>

          <div className="mt-4 bg-gray-50 rounded-xl p-3 space-y-2">
            <div className="flex items-start gap-2 text-xs text-gray-600">
              <MapPin size={13} className="text-gray-400 mt-0.5 shrink-0" />
              <span>{businessAddress}</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-gray-600">
              <Banknote size={13} className="text-gray-400 mt-0.5 shrink-0" />
              <span>Te recomendamos llevar el monto exacto ({formatCurrency(amount)}) o cercano, ya que el local podría no contar con vuelto disponible.</span>
            </div>
          </div>

          <Button variant="primary" size="full" className={cn('rounded-full mt-5 gap-2')} onClick={() => onConfirmed(code)}>
            <CheckCircle2 size={16} /> Entendido, confirmar reserva
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CashCodeModal;
