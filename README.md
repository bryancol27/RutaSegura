# Ruta Segura

Prototipo académico de gestión de rutas logísticas: React, React Router, Axios, Node.js, Express, Swagger y SQLite.

## Ejecutar

Requiere Node.js 20.19+ o 22.12+. Abre una terminal en esta carpeta y ejecuta:

```sh
npm install
npm run dev
```

Abre http://localhost:5173. La documentación Swagger está en http://localhost:3001/api/docs. `npm run build` compila el front-end. Para detener el proyecto usa Ctrl+C. La base `server/rutas.db` se crea automáticamente y se excluye de Git. Al crear una base nueva, `server/fixture.js` carga datos ficticios: 24 rutas, 8 conductores, 8 vehículos y ejemplos de registros y entregas. El fixture solo se ejecuta al crear la base, por lo que reiniciar la aplicación no sobrescribe los datos existentes. Para volver a los ejemplos, detén el servidor y elimina o cambia de nombre solo `server/rutas.db`; se creará una nueva base al iniciar. Guarda una copia antes si deseas conservar tus cambios.

## Cuentas de demostración

- Administrador: `admin`
- Coordinador: `coordinador`
- Conductor: `conductora`, asociada a Ana Rodríguez
- Contraseña inicial de las tres cuentas: `RutaSegura2026!`

Son credenciales públicas de ejemplo para ejecución local y no deben usarse en producción. El administrador crea y activa o desactiva usuarios, el coordinador administra la operación, y el conductor consulta sus propias rutas y registra sus novedades. Las sesiones se almacenan en memoria y se pierden al reiniciar el servidor.

## Funcionalidad

Registro y edición de conductores y vehículos, habilitación de vehículos y consulta de disponibilidad por horario. Creación y edición de rutas, cambio de estado y comprobación de cruces de conductor y vehículo. Registro de entregas y paradas, cambio de estado de entrega y registro de inspecciones, incidencias y gastos. Las inspecciones críticas aparecen en el resumen del coordinador y administrador y en el historial. El administrador puede consultar actividad reciente. El servidor comprueba los permisos de acceso.

## Alcance y limitaciones

Es un prototipo académico local. El administrador puede restablecer contraseñas; no incluye recuperación autónoma, adjuntos de comprobantes, notificaciones externas, integración con servicios externos, trabajo sin conexión ni despliegue público. Las contraseñas se guardan con scrypt, pero faltan protecciones necesarias para operar públicamente, como HTTPS, limitación de intentos, gestión completa de sesiones, copias de seguridad probadas, administración de credenciales y revisión de seguridad. Las alertas críticas son visibles en la aplicación; no envían avisos por correo o mensajería. El proyecto no reemplaza el piloto, capacitación, aceptación y soporte que se plantearon como actividades de implantación.

## Estructura

- `src/main.jsx` y `src/style.css`: interfaz y navegación.
- `server/index.js`: API, reglas de acceso y SQLite.
- `Actividad_4_corregida.docx`: documento académico. Revisa la portada antes de entregar.

Para GitHub, sube el contenido de esta carpeta, excepto lo excluido en `.gitignore`. La base local no se incluye en el repositorio; una instalación nueva genera sus propios datos de demostración mediante el fixture.


