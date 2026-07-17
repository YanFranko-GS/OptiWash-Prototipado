import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { cn, detectCardBrand, formatCardNumber, formatExpiry, isExpiryValid, luhnCheck, cvvLength } from '../../utils';
import { Input } from '../ui';
import { CardVisual } from './CardVisual';
import type { CardBrand } from '../../types';

export interface CardFormValue {
  number: string;     // formatted with spaces
  name: string;
  expiry: string;      // MM/AA
  cvv: string;
  brand: CardBrand | null;
  last4: string;
  valid: boolean;
}

interface CardFormProps {
  onChange: (v: CardFormValue) => void;
  className?: string;
}

export const CardForm: React.FC<CardFormProps> = ({ onChange, className }) => {
  const [number, setNumber] = useState('');
  const [name, setName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [touched, setTouched] = useState<{ number?: boolean; name?: boolean; expiry?: boolean; cvv?: boolean }>({});

  const formatBrand = detectCardBrand(number); // marca exacta — formato de agrupación (Amex 4-6-5), longitud y CVV esperados
  const digits = number.replace(/\D/g, '');
  const last4 = digits.slice(-4);
  const minLen = formatBrand === 'Amex' ? 15 : 16;
  const cvvLen = cvvLength(formatBrand);

  const numberValid = digits.length === minLen && luhnCheck(digits);
  // Si el número está completo y pasa Luhn pero no coincide con ningún BIN conocido,
  // lo tratamos como "Otra" en vez de bloquear el guardado — el algoritmo de Luhn ya
  // es la validación real de integridad; no reconocer la red no significa que la
  // tarjeta sea inválida, solo que no está en nuestra lista de prefijos.
  const brand: CardBrand | null = formatBrand ?? (numberValid ? 'Otra' : null);

  const nameValid = name.trim().length >= 3;
  const expiryValid = isExpiryValid(expiry);
  const cvvValid = cvv.length === cvvLen;
  const valid = numberValid && nameValid && expiryValid && cvvValid;

  useEffect(() => {
    onChange({ number, name, expiry, cvv, brand, last4, valid });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [number, name, expiry, cvv, brand, valid]);

  return (
    <div className={cn('space-y-4', className)}>
      <CardVisual number={number} name={name} expiry={expiry} cvv={cvv} brand={brand} flipped={flipped} />

      <div>
        <Input
          label="Número de tarjeta"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="0000 0000 0000 0000"
          value={number}
          maxLength={formatBrand === 'Amex' ? 17 : 19}
          onChange={e => setNumber(formatCardNumber(e.target.value))}
          onBlur={() => setTouched(t => ({ ...t, number: true }))}
          error={touched.number && number && !numberValid ? 'Número de tarjeta inválido' : undefined}
        />
        {formatBrand && !touched.number && (
          <p className="text-xs text-gray-400 mt-1">Detectado: {formatBrand}</p>
        )}
        {!formatBrand && numberValid && !touched.number && (
          <p className="text-xs text-gray-400 mt-1">Tarjeta válida (red no identificada, pero se guardará igual)</p>
        )}
      </div>

      <Input
        label="Nombre del titular"
        autoComplete="cc-name"
        placeholder="Como aparece en la tarjeta"
        value={name}
        onChange={e => setName(e.target.value.toUpperCase().slice(0, 26))}
        onBlur={() => setTouched(t => ({ ...t, name: true }))}
        error={touched.name && name && !nameValid ? 'Ingresa el nombre completo' : undefined}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Vencimiento"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/AA"
          value={expiry}
          maxLength={5}
          onChange={e => setExpiry(formatExpiry(e.target.value))}
          onBlur={() => setTouched(t => ({ ...t, expiry: true }))}
          error={touched.expiry && expiry && !expiryValid ? 'Fecha inválida o vencida' : undefined}
        />
        <Input
          label="CVV"
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder={cvvLen === 4 ? '••••' : '•••'}
          value={cvv}
          maxLength={cvvLen}
          onFocus={() => setFlipped(true)}
          onBlur={() => { setFlipped(false); setTouched(t => ({ ...t, cvv: true })); }}
          onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, cvvLen))}
          error={touched.cvv && cvv && !cvvValid ? `Debe tener ${cvvLen} dígitos` : undefined}
        />
      </div>

      <div className="flex items-start gap-2 text-xs text-gray-400">
        <Lock size={12} className="mt-0.5 shrink-0" />
        <p>Tus datos viajan cifrados. Esta es una simulación educativa: no se procesan pagos ni se almacenan datos reales de tarjeta.</p>
      </div>
      {valid && (
        <div className="flex items-center gap-1.5 text-xs text-green-600 font-semibold">
          <ShieldCheck size={13} /> Tarjeta verificada y lista para usar
        </div>
      )}
    </div>
  );
};

export default CardForm;
