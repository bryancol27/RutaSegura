# Pruebas y rendimiento

## Validaciones y errores del back-end

Las reglas se implementan en `server/app.js`, con respuestas JSON `{"error":"..."}`. Los casos ejecutables están en `tests/api.test.js` y se ejecutan con `npm test` sobre una base temporal y datos ficticios.

| Caso | Resultado esperado |
| --- | --- |
| Credenciales inválidas o sesión ausente | 401 |
| JSON mal formado | 400 |
| Conductor intentando administrar recursos | 403 |
| Vehículo no disponible | 400 con explicación |
| Conductor o vehículo asignado en horario superpuesto | 400 con explicación |
| Entrega o ruta inexistente | 404 |
| Alta válida de ruta, entrega o registro | 201 |
| Cierre de sesión | Token revocado |

Las asignaciones de rutas se consultan y guardan dentro de una transacción de escritura. Los índices sobre ruta, conductor y vehículo ayudan a las consultas. Un conductor recibe únicamente sus rutas, entregas y novedades. Estas pruebas no constituyen una auditoría completa ni una prueba de carga.

## Compilación del front-end

Medición local del 30 de noviembre de 2026, usando Node.js y `npm run build` en el mismo equipo. Tamaños informados por Vite, en kB decimales:

| Compilación | Archivos JavaScript | Total sin comprimir | Total gzip |
| --- | --- | ---: | ---: |
| Antes de separar bibliotecas | Un archivo | 246,34 | 81,49 |
| Después de separar bibliotecas | Aplicación, React, React Router y Axios | 245,53 | 82,09 |

La separación permite que el navegador reutilice archivos de bibliotecas en caché cuando solo cambia el código de la aplicación. La suma gzip aumentó 0,60 kB; esta modificación no demuestra por sí sola una carga inicial más rápida. Para evaluar la experiencia real falta medir en un navegador con Lighthouse o Web Vitals, describir dispositivo y red, y comparar resultados en condiciones equivalentes.

## Despliegue

El despliegue debe verificarse funcionalmente desde la URL pública: salud de la API, inicio de sesión, rutas, creación y persistencia de datos, navegación directa y respuesta a errores. No se registran resultados públicos hasta que el servicio esté realmente desplegado y probado.
