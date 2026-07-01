## 📋 Descripción

<!-- ¿Qué hace este PR? Sé breve pero específico. -->



## 🔗 Issue relacionado

<!-- Escribe "Closes #123" si este PR cierra un issue -->
Closes #

---

## ✅ Checklist

### Calidad de código
- [ ] `npm run lint` pasa sin errores
- [ ] `npx tsc --noEmit` pasa sin errores de tipo
- [ ] `npm run build` genera el bundle sin warnings críticos
- [ ] No hay `console.log`, `debugger` ni código comentado de desarrollo

### Funcionalidad
- [ ] Probé en Chrome (o Brave) en viewport 390px (iPhone 14)
- [ ] Probé en viewport 320px (iPhone SE) — sin contenido desbordado
- [ ] Probé en viewport 768px (tablet)
- [ ] Los botones y links tienen estados hover/active visibles
- [ ] Las notificaciones aparecen correctamente y tienen sonido
- [ ] Los modales se cierran con ESC y con clic fuera

### Responsive
- [ ] Ningún elemento se desborda horizontalmente en móvil
- [ ] Las grids colapsan correctamente en pantallas pequeñas
- [ ] Las tablas tienen `overflow-x-auto` si tienen más de 4 columnas
- [ ] Los textos largos usan `truncate` o `line-clamp`

### UX
- [ ] Los formularios validan correctamente y muestran mensajes de error claros
- [ ] Las acciones de escritura (guardar, crear, eliminar) tienen feedback visual
- [ ] Los estados de carga (`loading`, skeleton) funcionan correctamente
- [ ] El flujo completo fue probado desde el inicio hasta el final

---

## 📸 Capturas (opcional)

<!-- Si cambiaste algo visual, añade un antes/después -->

| Antes | Después |
|-------|---------|
|       |         |

---

## 📝 Notas para el reviewer

<!-- ¿Algo específico que el reviewer deba saber o probar? -->
