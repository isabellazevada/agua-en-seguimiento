# Hardening de H-002

Hana Dager identificó el riesgo y planteó el control durante su auditoría de CONTRADICTION y Hardening.

## BEFORE · b1b62f9

Reproducción en Node con las mismas reglas que usa el formulario y un caso ficticio. Segunda visita confirmada para el 29 de noviembre de 2026, reparación y prueba del 25 y confirmación del hogar del 26. La versión anterior produjo `missing: []`, `status: verified` y `errors: []`. La evidencia anterior podía reutilizarse para cerrar el caso.

## AFTER

El formulario bloquea el guardado si se intenta confirmar una visita sin técnico o sin una fecha válida. Una reparación, prueba o confirmación del hogar fechada antes de la visita bloquea tanto el guardado como el cierre. El reporte de que la fuga sigue sí puede anteceder a la visita. La reparación y la prueba se pueden registrar el mismo día de la visita. La confirmación del hogar sigue siendo obligatoria.

Las pruebas automatizadas reproducen el control con datos ficticios. Ver los logs [BEFORE](H002-tests-before.log) y [AFTER](H002-tests-after.log). La validación aplica a la demo temporal de H-002.
