# H-002 · Mejoras a partir de las pruebas con usuarias

**Identificación, priorización y requisitos operativos:** Ana María Matas de la Fuente, a partir de tres sesiones externas.  
**Implementación y regresión técnica:** Isabella Zevada Vázquez.  
**Decisión preliminar:** NARROW. El retest con participantes externos sigue pendiente.

## BEFORE · 3a7c8e5

Chromium, entorno local, copia del commit anterior con datos ficticios. Se reprodujeron cuatro situaciones: reabrir el caso plegaba la sección de reparación; la visita solicitada usaba el nombre asignado sin distinguir su rol; confirmar dejaba la acción «Solicitar segunda visita»; y la validación de una fecha futura mostraba el nombre interno `repair_date` al guardar. Las capturas de esta sesión se entregan en el anexo de usabilidad.

## AFTER

| Cambio | Resultado |
| --- | --- |
| Validación en español | Los errores de fecha se leen junto al campo y en «Falta para cerrar», antes de guardar. |
| Responsable y técnico | El responsable coordina el caso. El técnico que acepta la segunda visita tiene su propio campo. |
| Dos compromisos | La aceptación de la tarea y la confirmación de visita se explican por separado. Confirmar una visita conserva la aceptación y el responsable actuales. |
| Siguiente acción | La sugerencia cambia con el estado; se preserva cualquier acción personalizada. Una visita confirmada no verifica una reparación. |
| Fechas y visita futura | Se explica cuándo registrar evidencia y por qué un caso con visita futura debe permanecer abierto. Se puede guardar la fecha futura de la visita, pero no evidencia futura. |
| Formulario al reabrir | La sección de reparación queda visible con sus etiquetas y sin evidencia técnica anterior activa. La fecha del aviso y la de confirmación tienen etiquetas distintas. |

## Retest técnico

- [Pruebas automatizadas](automated-tests.txt): **38/38 PASS**, incluidas las 34 existentes. Compilación de producción exitosa.
- [Chromium local](browser-tests.txt): **UT-01 a UT-11 PASS** en una compilación de producción local. Las capturas AFTER documentan la interacción técnica, sin sustituir las sesiones con participantes.

## Límites y trabajo futuro

Demo temporal, datos ficticios, captura manual y alcance de segunda visita específico de H-002. Quedan fuera del alcance actual las cargas de fotos o video, integración de WhatsApp, notificaciones, tableros adicionales, exportación a Excel y persistencia en base de datos.
