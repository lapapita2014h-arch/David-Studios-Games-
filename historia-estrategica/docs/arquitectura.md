# Arquitectura de Historia Estratégica

## Objetivo
Juego de estrategia por turnos centrado en decisiones nacionales, economía, diplomacia, investigación y evolución territorial.

## Módulos
- Coordinador de campaña: `src/engine.js`, crea y transforma el estado sin concentrar reglas de dominio.
- Economía: `src/economy.js`, valida construcciones y calcula el balance anual, ingresos y crecimiento.
- Diplomacia: `src/diplomacy.js`, valida propuestas y mantiene explícito que una propuesta está pendiente de respuesta.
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

## Estado de modularización
La primera separación del motor está implementada en `historia-estrategica/src/`: el coordinador delega las reglas económicas y diplomáticas en módulos puros e independientes. Las pruebas cubren fondos, construcción, ingresos anuales, bonificación comercial, límites de opinión y ausencia de mutaciones del estado original.

Esta separación pertenece al motor modular de `historia-estrategica/`; todavía no sustituye el simulador integrado de `historia-estrategica-v2/`.

## Siguiente hito técnico
Conectar el motor modular a una interfaz de campaña mediante un adaptador explícito y migrar una acción a la vez, conservando compatibilidad de partidas y pruebas de navegador.
