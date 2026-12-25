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

El adaptador `historia-estrategica-v2/modules/campaign-adapter.js` conecta reglas de inversión y propuestas diplomáticas con la campaña v2. La interfaz mantiene su formato de guardado y sus indicadores actuales; las operaciones del adaptador devuelven copias para evitar mutaciones parciales. La economía anual completa de v2 sigue usando su balance anterior hasta una migración específica y probada.

## Siguiente hito técnico
Migrar el balance económico de los turnos con una conversión explícita de escalas, después de validar la integración actual en navegador. Mantener los guardados antiguos compatibles y comparar resultados de campaña antes/después.


### Balance económico por periodo en la campaña v2

La campaña v2 delega ahora el cálculo de ingresos de cada turno en
`calculateCampaignPeriodBalance`, expuesto mediante el adaptador de campaña.
Se conserva deliberadamente la escala histórica del prototipo
(`industria × meses / 18 × factor`) y el redondeo a dos decimales. Esto evita
que la adopción del motor modular cambie de golpe el ritmo económico de las
partidas existentes. La población, alimentos, estabilidad, tributos y decisiones
de IA permanecen en la simulación v2 mientras se migran por separado.


### Sistemas sociales modulares

La campaña v2 delega consumo y reservas en `src/food.js`, crecimiento demográfico
en `src/population.js` y efectos de escasez/tesoro sobre estabilidad en
`src/stability.js`. El adaptador traduce los factores de dificultad y duración
del turno sin cambiar las reglas previas. Las decisiones de IA, tributos y
penalizaciones propias de estados dependientes siguen en la capa de campaña.
