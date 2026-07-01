# CI/CD — Guía de configuración

## Flujo general

```
Push a rama feature/fix
        │
        ▼
 [CI] Typecheck + Lint + Build
        │
        ├── ❌ Falla → bloquea merge
        │
        └── ✅ Pasa
                │
                ▼
        [Preview Deploy]
        URL publicada en el PR
                │
                ▼
        Code review + aprobación
                │
                ▼
        Merge a main
                │
                ▼
 [CD] Deploy automático a Vercel Production
```

---

## Secrets requeridos

Ve a tu repositorio → **Settings → Secrets and variables → Actions → New repository secret**

| Secret | Cómo obtenerlo |
|--------|----------------|
| `VERCEL_TOKEN` | [vercel.com/account/tokens](https://vercel.com/account/tokens) → Create token |
| `VERCEL_ORG_ID` | Ejecuta `vercel link` en el proyecto → lee `.vercel/project.json` → campo `orgId` |
| `VERCEL_PROJECT_ID` | Mismo archivo → campo `projectId` |

### Pasos para obtener VERCEL_ORG_ID y VERCEL_PROJECT_ID

```bash
# 1. Instala Vercel CLI
npm i -g vercel

# 2. En el directorio del proyecto, inicia sesión
vercel login

# 3. Vincula el proyecto (sigue las instrucciones)
vercel link

# 4. Lee los valores generados
cat .vercel/project.json
# { "orgId": "team_xxxx", "projectId": "prj_xxxx" }
```

> ⚠️ El archivo `.vercel/project.json` está en `.gitignore` — los valores solo existen en local.

---

## Workflows disponibles

| Archivo | Trigger | Qué hace |
|---------|---------|----------|
| `ci.yml` | Push/PR a `main` o `develop` | Typecheck, Lint, Build, reporte de tamaño |
| `deploy-preview.yml` | PR abierto/actualizado | Deploy preview en Vercel + comenta URL en el PR |
| `deploy-production.yml` | Push a `main` | CI rápido + Deploy a producción en Vercel |
| `security.yml` | Lunes 8AM Lima / manual | `npm audit` para detectar paquetes vulnerables |

---

## Branch protection recomendada

Ve a **Settings → Branches → Add branch protection rule** y configura para `main`:

- ✅ Require a pull request before merging
- ✅ Require status checks to pass before merging
  - Agrega: `Typecheck · Lint · Build` (de `ci.yml`)
- ✅ Require branches to be up to date before merging
- ✅ Do not allow bypassing the above settings

---

## Variables de entorno de Vercel

Si el proyecto necesita variables de entorno en producción (APIs, etc.), agrégalas en:

**Vercel Dashboard → Project → Settings → Environment Variables**

Para inyectarlas en el build de GitHub Actions, el paso `vercel pull` las descarga automáticamente.

---

## Ejecución manual

Cualquier workflow con `workflow_dispatch` puede lanzarse manualmente:

1. Ve a la pestaña **Actions** en GitHub
2. Selecciona el workflow
3. Haz clic en **Run workflow**
4. Elige la rama y confirma

---

## Tiempos estimados por pipeline

| Pipeline | Tiempo típico |
|----------|--------------|
| CI completo | ~3–5 min |
| Deploy preview | ~4–6 min |
| Deploy producción | ~4–6 min |

Los tiempos mejoran gracias al caché de `node_modules` con `cache: 'npm'` en cada job.
