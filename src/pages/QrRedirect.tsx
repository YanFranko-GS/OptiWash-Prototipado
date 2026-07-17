import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

/**
 * Página de redirección QR.
 *
 * Cuando alguien escanea un código QR de OptiWash, llega aquí.
 * Esta página lee los query params y redirige a la vista correcta:
 *
 *   /qr?type=checkin&id=r1       → /my-reservations
 *   /qr?type=business&id=b1      → /carwash/b1
 *   /qr?type=payment&method=yape → /home (o la página principal)
 *   (sin params)                  → /home
 */
const QrRedirectPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    const type = params.get('type');
    const id = params.get('id');

    switch (type) {
      case 'checkin':
        // Redirigir a "Mis Reservas" donde el usuario puede hacer check-in
        navigate('/my-reservations', { replace: true });
        break;

      case 'business':
        if (id) {
          navigate(`/carwash/${id}`, { replace: true });
        } else {
          navigate('/home', { replace: true });
        }
        break;

      case 'payment':
        // Pagos wallet — redirigir al home (el flujo de pago es interno)
        navigate('/home', { replace: true });
        break;

      default:
        // Cualquier QR sin tipo definido → página principal
        navigate('/home', { replace: true });
        break;
    }
  }, [navigate, params]);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <div className="w-10 h-10 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-sm font-semibold text-gray-600">Cargando OptiWash…</p>
      <p className="text-xs text-gray-400 mt-1">Redirigiendo automáticamente</p>
    </div>
  );
};

export default QrRedirectPage;
