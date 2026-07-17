import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { buildWalletQrUrl } from '../../utils/qrUrl';
import { Loader2, CheckCircle2, RefreshCw, ShieldCheck, Smartphone, Clock } from 'lucide-react';
import { Modal, Button } from '../ui';
import { formatCurrency, generateOperationCode, maskPhone, cn } from '../../utils';

type WalletKind = 'yape' | 'plin';
type Stage = 'qr' | 'verifying' | 'success' | 'expired';

interface WalletQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  method: WalletKind;
  amount: number;
  businessName: string;
  businessPhone: string;
  onConfirmed: (operationCode: string) => void;
}

const BRAND: Record<WalletKind, { name: string; gradient: string; accent: string; soft: string; ring: string }> = {
  yape: { name: 'Yape', gradient: 'from-[#6D1FB0] to-[#9233E8]', accent: 'text-[#6D1FB0]', soft: 'bg-[#F4ECFC]', ring: 'ring-[#9233E8]/30' },
  plin: { name: 'Plin', gradient: 'from-[#0A8F9E] to-[#1FD1C4]', accent: 'text-[#0A8F9E]', soft: 'bg-[#E6FBF8]', ring: 'ring-[#1FD1C4]/40' },
};

const QR_WINDOW_SECONDS = 300; // 5 minutos, como las apps reales

export const WalletQRModal: React.FC<WalletQRModalProps> = ({ isOpen, onClose, method, amount, businessName, businessPhone, onConfirmed }) => {
  const cfg = BRAND[method];
  const [stage, setStage] = useState<Stage>('qr');
  const [secondsLeft, setSecondsLeft] = useState(QR_WINDOW_SECONDS);
  const [opCode, setOpCode] = useState('');
  const [qrSeed, setQrSeed] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setStage('qr');
    setSecondsLeft(QR_WINDOW_SECONDS);
    setOpCode('');
    setQrSeed(s => s + 1);
  }, [isOpen, method]);

  useEffect(() => {
    if (!isOpen || stage !== 'qr') return;
    if (secondsLeft <= 0) { setStage('expired'); return; }
    const t = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [isOpen, stage, secondsLeft]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleSimulatePayment = () => {
    setStage('verifying');
    setTimeout(() => {
      const code = generateOperationCode();
      setOpCode(code);
      setStage('success');
    }, 1700);
  };

  const handleRegenerate = () => {
    setSecondsLeft(QR_WINDOW_SECONDS);
    setQrSeed(s => s + 1);
    setStage('qr');
  };

  const handleContinue = () => {
    onConfirmed(opCode);
  };

  const qrRef = `${qrSeed}-${Date.now()}`;
  const qrPayload = buildWalletQrUrl(method, businessPhone, amount, qrRef);

  return (
    <Modal isOpen={isOpen} onClose={stage === 'success' ? handleContinue : onClose} size="sm">
      <div className="p-0">
        {/* Brand header */}
        <div className={cn('bg-gradient-to-br px-6 pt-6 pb-5 rounded-t-2xl text-white', cfg.gradient)}>
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-extrabold text-sm">
              {cfg.name[0]}
            </span>
            <div>
              <p className="font-extrabold text-base leading-tight">Pagar con {cfg.name}</p>
              <p className="text-xs text-white/75">{businessName}</p>
            </div>
          </div>
          <p className="text-3xl font-extrabold mt-4 tracking-tight">{formatCurrency(amount)}</p>
        </div>

        <div className="px-6 py-5">
          <AnimatePresence mode="wait">
            {stage === 'qr' && (
              <motion.div key="qr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                <p className="text-sm text-gray-600 mb-4">
                  Escanea este código QR desde tu app {cfg.name} para completar el pago.
                </p>
                <div className={cn('inline-flex p-3 rounded-2xl ring-4', cfg.soft, cfg.ring)}>
                  <QRCodeSVG value={qrPayload} size={188} level="M" includeMargin={false} fgColor="#111827" bgColor="#ffffff" />
                </div>
                <div className="flex items-center justify-center gap-1.5 mt-3 text-xs font-semibold text-gray-500">
                  <Clock size={12} /> Expira en {mm}:{ss}
                </div>
                <div className="mt-4 bg-gray-50 rounded-xl p-3 text-left">
                  <p className="text-[10px] uppercase tracking-wide text-gray-400 font-bold mb-0.5">Cuenta {cfg.name} del negocio</p>
                  <p className="text-sm font-bold text-gray-800 flex items-center gap-1.5"><Smartphone size={13} className={cfg.accent} /> {maskPhone(businessPhone)}</p>
                </div>
                <Button variant="primary" size="full" className={cn('rounded-full mt-4 bg-gradient-to-r border-0', cfg.gradient)} onClick={handleSimulatePayment}>
                  Ya realicé el pago
                </Button>
                <p className="text-[11px] text-gray-400 mt-2">
                  Simulación: en la vida real, el negocio confirma automáticamente al recibir la notificación de {cfg.name}.
                </p>
              </motion.div>
            )}

            {stage === 'verifying' && (
              <motion.div key="verifying" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-8">
                <Loader2 size={36} className={cn('mx-auto animate-spin mb-4', cfg.accent)} />
                <p className="font-bold text-gray-800">Verificando tu pago…</p>
                <p className="text-xs text-gray-400 mt-1">Confirmando con {cfg.name}, esto toma unos segundos.</p>
              </motion.div>
            )}

            {stage === 'success' && (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-2">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 size={32} className="text-green-500" />
                </motion.div>
                <p className="font-extrabold text-gray-900">¡Pago confirmado!</p>
                <p className="text-xs text-gray-400 mt-1 mb-4">Recibirás la constancia de {cfg.name} en tu celular.</p>
                <div className="bg-gray-50 rounded-xl p-3 text-left space-y-1.5">
                  <div className="flex justify-between text-sm"><span className="text-gray-500">N° de operación</span><span className="font-mono font-bold text-gray-800">{opCode}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-500">Monto</span><span className="font-bold text-gray-800">{formatCurrency(amount)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-500">Destino</span><span className="font-semibold text-gray-700">{businessName}</span></div>
                </div>
                <Button variant="primary" size="full" className="rounded-full mt-4" onClick={handleContinue}>
                  Continuar
                </Button>
              </motion.div>
            )}

            {stage === 'expired' && (
              <motion.div key="expired" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-6">
                <p className="font-bold text-gray-800 mb-1">El código QR expiró</p>
                <p className="text-xs text-gray-400 mb-4">Por seguridad, los códigos de pago vencen a los 5 minutos.</p>
                <Button variant="outline" size="full" className="rounded-full gap-2" onClick={handleRegenerate}>
                  <RefreshCw size={14} /> Generar nuevo código
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {stage === 'qr' && (
          <div className="px-6 pb-5 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
            <ShieldCheck size={12} /> Pago directo entre cuentas, sin compartir datos de tarjeta.
          </div>
        )}
      </div>
    </Modal>
  );
};

export default WalletQRModal;
