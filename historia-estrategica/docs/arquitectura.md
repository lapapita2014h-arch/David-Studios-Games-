# Arquitectura de Historia Estratégica

## Objetivo
Juego de estrategia por turnos centrado en decisiones nacionales, economía, diplomacia, investigación y evolución territorial.

## Módulos
- Estado: tesoro, población, estabilidad, legitimidad e infraestructura.
- Economía: producción, recursos, consumo, comercio, impuestos, deuda y presupuesto.
- Diplomacia: relaciones bilaterales, tratados, acuerdos comerciales, alianzas y tensiones.
- Investigación: tecnologías con requisitos, costes y efectos.
- Eventos: sucesos históricos documentados y eventos alternativos claramente etiquetados.
- Mapa: países, provincias, fronteras, terreno, rutas y puntos estratégicos.
- Conflictos: resolución estratégica abstracta basada en preparación, logística, economía, terreno y diplomacia.

## Calidad
1. Validar requisitos y recursos antes de ejecutar cualquier acción.
2. Mantener los turnos deterministas y cubiertos por pruebas.
3. Citar fuentes para datos históricos y distinguirlos de las estimaciones.
4. Diseñar primero para móvil y adaptar a escritorio.
5. Los agentes de IA podrán investigar, proponer y probar; no podrán borrar, publicar ni gastar recursos sin aprobación humana.

## Siguiente hito técnico
Extraer las reglas de simulación del HTML a módulos JavaScript y crear pruebas unitarias para el cambio de año, ingresos y acciones de desarrollo.
