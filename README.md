# OptiWash / CleanSpot — Marketplace de Lavado de Autos

Implementacion fiel a los disenos Visily (visily-multiscreens.pdf): app de cliente "OptiWash" + portal de negocio y admin "CleanSpot".

## Instalacion

```bash
npm install
npm run dev
```

Abre http://localhost:5173 (vista movil recomendada: ~390px de ancho para las pantallas de cliente).

## Credenciales de prueba

| Rol | Email | Password |
|-----|-------|----------|
| Cliente Free | cliente@test.com | 123 |
| Cliente Pro | pro@test.com | 123 |
| Cliente Max | max@test.com | 123 |
| Dueno negocio (Sparkle Wash Miraflores, Pro, aprobado) | owner@test.com | 123 |
| Admin | admin@test.com | admin123 |

## Pantallas implementadas (mapeo al PDF)

- Pagina 1: Splash "Tu carwash ideal, a un toque." (2s, auto-redirige)
- Pagina 2: Onboarding con slides y boton "Siguiente" / "Omitir introduccion"
- Pagina 3: Registro con Google/Apple simulados, email + password + terminos
- Pagina 4: Home con mapa Leaflet, marcador Plan MAX, tarjeta de negocio inferior
- Pagina 5: Filtros (tipo de servicio, precio, calificacion, distancia, categoria)
- Pagina 6: Detalle de negocio (RUC, horario, servicios, galeria, resenas, boton "Reservar Ahora")
- Pagina 7: Flujo de reserva — Stepper 1-2-3-4 (Servicio / Fecha / Pago / Confirmar)
- Pagina 8: Mis Reservas — tabs Proximas/Historial, check-in, cancelar con penalizacion
- Pagina 9: Dejar Resena — estrellas, comentario, fotos simuladas, recomendar Si/No
- Pagina 10: Mi Perfil — membresia, cupones, historial de servicios
- Pagina 11: Planes CleanSpot Pro — Mensual/Anual, comparativa Pro vs Free
- Pagina 12: Promos & Premios — codigo de referido, ofertas flash con countdown
- Pagina 13: Landing de registro de negocio — planes Free/Pro/Max + formulario completo
- Pagina 14: Dashboard del negocio — KPIs, grafico de tendencia, ultimas resenas
- Pagina 15: Modal "Anadir Nuevo Servicio"
- Pagina 16: Promociones y Ofertas — crear promo + vista previa movil en vivo
- Pagina 17: Calendario de Citas — vista semanal con bloques de horario
- Pagina 18: Gestion de Comentarios — resumen de satisfaccion, sentimiento, responder/reportar
- Pagina 19: Configuracion del Negocio — perfil publico, operaciones, fotos, plan
- Pagina 20: Metricas Avanzadas — conversion, trafico, benchmark, mapa de calor

## Panel Admin (no estaba en el PDF, agregado por completitud)

- Dashboard global, gestion de negocios (aprobar/suspender/cambiar plan), usuarios, planes/comisiones, reportes financieros, soporte.

## Stack

React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + Recharts + React Leaflet + Zustand (persist) + Zod v4 + React Hook Form

## Resetear datos

Boton "Reset" en la esquina inferior derecha restablece todos los datos a su estado inicial.

## Mejoras de robustez y UX (iteración 2)

- **Cierre de sesión universal**: cada rol (cliente, negocio, admin) tiene un boton "Cerrar sesion" con dialogo de confirmacion. El cliente lo encuentra en la barra inferior ("Salir") y tambien dentro de "Mi Perfil" > engranaje de configuracion.
- **Diseno centrado y responsivo**: todas las pantallas de cliente y autenticacion se muestran en un contenedor tipo "app" (max-w-md) centrado sobre un fondo gris en pantallas grandes, manteniendo el look mobile-first del PDF mientras se ve bien en tablet/desktop.
- **Filtros conectados**: la pantalla de Filtros ahora escribe a un estado global; el Home aplica filtros reales de precio, calificacion, distancia, categoria (Pro/Verificado) y tipo de servicio, con indicador de filtros activos y mensaje de "sin resultados".
- **Calendario funcional**: el boton "Bloquear Horario" abre un modal para bloquear fecha/hora con motivo; los bloqueos se muestran en la grilla semanal y se pueden eliminar.
- **Perfil de cliente ampliado**: edicion de nombre/telefono, gestion de "Mis Vehiculos" (agregar/eliminar) y "Metodos de pago guardados" (agregar/eliminar tarjetas simuladas).
- **"Ver como cliente"** en Configuracion del negocio navega al perfil publico real del negocio.
- **Comisiones configurables**: el panel de administrador permite editar las comisiones por plan (Free/Pro/Max) y estas se aplican automaticamente al calcular nuevas reservas.
- **Ofertas flash funcionales**: el boton "Reservar" de cada oferta flash lleva al flujo de reserva del negocio correspondiente.
- **Notificaciones**: dropdown de notificaciones funcional (marcar leido / marcar todo) en los paneles de negocio, admin y en pantallas de cliente (Promos, Planes).
- **Historial de promociones**: tanto en el lado del cliente (Promos) como del negocio (Promotions) ahora existe un modal de historial funcional.
- **Compartir/Favoritos**: el boton de compartir en el detalle del carwash usa la Web Share API o copia el enlace; el corazon de favoritos da feedback.
- Botones de paginacion sin backend real quedan deshabilitados visualmente en lugar de parecer inertes.

## Contenido enriquecido (iteración 3)

Todas las pantallas fueron expandidas con secciones adicionales para una experiencia más completa y profesional:

**Cliente**
- **Mis Reservas**: barra de estadísticas (próximas/completadas/total gastado), detalle expandido por tarjeta, modal de comprobante con desglose, botón "reservar de nuevo", CTA de upgrade para usuarios Free.
- **Detalle de carwash**: navegación por pestañas (Servicios / Galería / Horarios / Reseñas), desglose de calificación por estrellas, info de RUC/verificación/pagos aceptados, horario semanal completo con indicador de "hoy".
- **Reserva**: selector de vehículo guardado, precios con descuento de membresía visibles en cada servicio, resumen de confirmación con tarjeta del negocio, indicadores de confianza (pago seguro, verificado, rating).
- **Dejar reseña**: tags rápidos de aspectos a destacar (puntualidad, limpieza, atención...), vista previa en vivo de la reseña antes de publicar, animación en selección de estrellas.
- **Mi Perfil**: tarjeta de puntos de fidelidad con barra de progreso, secciones organizadas (Mi cuenta / Actividad / Preferencias), resumen de ahorro acumulado, historial reciente de servicios.
- **Planes**: comparativa completa Free/Pro/Max con features incluidas/excluidas, testimonios de usuarios, FAQ desplegable, indicadores de confianza.
- **Promos**: cupones visuales con gradientes, sección "cómo funciona" el programa de referidos paso a paso, banner de ahorro acumulado, historial de promociones usadas.

**Negocio**
- **Dashboard**: gráfico de servicios más solicitados (pie chart), reservas de hoy en tiempo real, últimas reseñas con acceso directo a responder, alertas de reservas pendientes, CTA de upgrade de plan.
- **Configuración**: indicador de completitud de perfil, checklist de verificación, comparación de planes con cambio directo, información de facturación, consejos para mejores fotos.
- **Analytics**: segmentación de clientes por membresía, oportunidades de crecimiento con impacto estimado, ranking comparativo frente a competidores de la zona.

**Administrador**
- **Dashboard**: gráficos de distribución de planes y estado de negocios, ranking top 5 negocios, alertas de negocios pendientes.
- **Negocios**: filtros combinados (estado + plan), modal de detalle completo por negocio, exportación CSV.
- **Usuarios**: estadísticas por plan, gasto total y reservas por cliente, exportación CSV.
- **Reportes**: gráfico de actividad semanal, tabla de transacciones con totales.
- **Soporte**: sistema de tickets con prioridad, estado y modal de detalle.
