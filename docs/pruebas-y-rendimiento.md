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

El 30 de noviembre de 2026 se verificó https://ruta-segura-alpha.vercel.app/: la API respondió en `/api/health`, el administrador inició sesión, se consultaron las rutas iniciales, se creó una ruta ficticia y se comprobó su persistencia en una solicitud posterior. Una asignación con el mismo horario fue rechazada con 400, la navegación directa a `/rutas` respondió y el cierre de sesión tuvo éxito. Esta prueba no verifica escalamiento, seguridad integral ni disponibilidad futura. La ruta añadida como prueba permanece identificada en la base de demostración.

## Auditoría Lighthouse de la pantalla de acceso

El 30 de noviembre de 2026 se evaluó una compilación de producción servida localmente con `vite preview`, utilizando Lighthouse 12.8.2 y Chrome en modo headless con perfil móvil y limitación simulada. Se trata de una ejecución de la pantalla de inicio de sesión, sin iniciar sesión ni medir consultas a la API; no representa la aplicación completa ni tráfico real.

| Indicador | Antes | Después |
| --- | ---: | ---: |
| Rendimiento | 100/100 | 100/100 |
| Accesibilidad | 91/100 | 100/100 |
| Buenas prácticas | 96/100 | 100/100 |
| SEO | 82/100 | 63/100 |
| LCP | 1,5 s | 1,5 s |
| Tiempo total de bloqueo | 0 ms | 0 ms |
| CLS | 0 | 0 |

Entre las mediciones se ajustó el contraste de la pantalla de acceso, se agregó favicon y descripción, y se incorporó `robots.txt` para solicitar que los buscadores no indexen esta demostración. La disminución de la calificación SEO corresponde a esa decisión de no indexar. Los resultados pueden variar por equipo y entorno. La auditoría pública y las pantallas autenticadas siguen pendientes de medición.

El 30 de noviembre de 2026, a las 18:09 (hora de Bogotá), se ejecutó además una medición Lighthouse 12.8.2 sobre la pantalla de acceso pública en Vercel, con Chrome headless, perfil móvil y limitación simulada: rendimiento 100/100, accesibilidad 100/100, buenas prácticas 100/100, SEO 63/100, LCP 1,3 s, tiempo de bloqueo 0 ms y CLS 0. SEO refleja que `robots.txt` desaconseja indexar la demostración. Es una medición aislada, no representa usuarios reales ni pantallas autenticadas, y puede variar según el entorno.
