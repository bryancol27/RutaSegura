# Ruta Segura

Prototipo académico de rutas logísticas. Incluye React, React Router y Axios; API Express con validaciones, autorización, manejo de errores y documentación OpenAPI; SQLite local o Turso (libSQL) como base persistente.

## Aplicación publicada

- Interfaz: https://ruta-segura-alpha.vercel.app/
- API y Swagger: https://ruta-segura-alpha.vercel.app/api/docs
- Salud del servicio: https://ruta-segura-alpha.vercel.app/api/health

La versión pública es una demostración con datos ficticios y credenciales compartidas. Los cambios que hagan los visitantes afectan a la misma base de demostración; no ingreses datos personales ni reales.

## Instalación y ejecución local

Requiere Node.js 20.19+ o 22.12+ y npm. En la carpeta del proyecto ejecuta:

```sh
npm ci
npm run dev
```

Abre http://localhost:5173. La documentación interactiva de la API está en http://localhost:3001/api/docs y la comprobación de servicio en http://localhost:3001/api/health. El primer inicio crea `server/rutas.db` y carga 24 rutas, 8 conductores, 8 vehículos, 48 entregas y 72 registros ficticios. Los siguientes inicios conservan los datos. La base local está excluida de Git.

## Acceso de demostración

Las cuentas de ejemplo son `admin`, `coordinador` y `conductora`; la contraseña inicial es `RutaSegura2026!`. Son credenciales públicas de muestra y la base contiene información ficticia: no se debe introducir información personal ni datos operativos reales. El administrador puede cambiar las contraseñas de las cuentas. Las sesiones se guardan en la base y vencen tras ocho horas.

## Pruebas y manejo de errores

```sh
npm test
npm run build
```

La suite usa una base temporal independiente; no modifica la base local. Cubre autenticación, JSON inválido, validación de horarios y disponibilidad, acceso por rol, entregas, inspecciones y cierre de sesión. Las validaciones y los manejadores HTTP están en `server/routes/` y `server/services/`; los errores comunes se gestionan en `server/app.js`; errores esperados responden JSON con código 400, 401, 403 o 404. Las transacciones de escritura protegen la validación y asignación de rutas. La documentación de casos y mediciones está en `docs/pruebas-y-rendimiento.md`.

## Despliegue con Vercel y Turso

La interfaz y la API se despliegan en Vercel; Turso conserva la base de datos. `vercel.json` envía `/api/*` a la función Express y las rutas de React a `index.html`. Conecta una base Turso al proyecto y configura `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` en las variables privadas de Vercel. Las credenciales no deben guardarse en Git ni tener el prefijo público `VITE_`.

La compilación de producción ejecuta el fixture en una base Turso nueva. El comando `npm run seed` también puede ejecutarse manualmente en un entorno con esas variables configuradas; si ya hay usuarios, no cambia ni borra los datos. No se deben copiar a Git las variables descargadas ni la base local. Después del despliegue, verifica `/api/health`, el inicio de sesión, la persistencia de una ruta y la navegación directa a `/rutas`.

## Alcance

El sistema es una demostración académica: no incluye recuperación autónoma de contraseña, notificaciones externas, adjuntos ni trabajo sin conexión. Antes de operar con datos reales se requiere limitar intentos de acceso, revisar amenazas, implantar protección y recuperación de cuentas, configurar respaldos, mejorar observabilidad y realizar pruebas de carga y aceptación. El acceso de muestra permite modificar datos de demostración.

## Archivos

- `src/main.jsx` y `src/App.jsx`: entrada, navegación y composición de la interfaz.
- `src/pages/` y `src/components/`: pantallas y componentes reutilizables.
- `src/context/`, `src/services/` y `src/utils/`: estado compartido, cliente HTTP y utilidades.
- `server/app.js`: configuración de Express, registro de rutas y errores generales.
- `server/routes/`: endpoints agrupados por funcionalidad.
- `server/services/`: reglas de negocio y transacciones de rutas.
- `server/lib/` y `server/docs/`: autorización, utilidades HTTP y especificación OpenAPI.
- `server/db.js`, `server/fixture.js`: almacenamiento y datos ficticios.
- `api/index.js`: entrada de la función en Vercel.
- `tests/api.test.js`: pruebas automatizadas de la API.
- `docs/pruebas-y-rendimiento.md`: evidencias y límites de medición.
- `Actividad_4_corregida.docx`: documento académico con las correcciones.
