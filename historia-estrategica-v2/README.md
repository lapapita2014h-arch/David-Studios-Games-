# Historia Estratégica — reconstrucción desde cero

Proyecto original de gran estrategia histórica. No está afiliado a Pax Historia y no reutiliza sus recursos protegidos.

## Ejecutar
Abre `index.html` en un navegador moderno. No necesita instalación ni dependencias para este prototipo.

## Incluido en esta primera base
- Interfaz de estrategia con navegación por secciones.
- Mapa SVG esquemático original con selección de países.
- Panel de país, economía, diplomacia y tecnología.
- Avance de turnos y simulación básica de prioridades de gobiernos controlados por reglas.
- Campañas iniciales seleccionables (las fechas posteriores todavía usan los mismos datos base).
- Guardado y carga local mediante el almacenamiento del navegador.
- Entrada de órdenes con reconocimiento limitado de intenciones.

## Limitaciones conocidas
- El mapa es ilustrativo y no tiene fronteras históricas exactas ni datos GIS.
- La IA nacional es una simulación determinista/heurística sencilla, no un modelo de lenguaje ni una IA autónoma conectada.
- Cambiar de campaña cambia el año y el título, pero todavía no carga un conjunto histórico independiente.
- No hay multijugador, cuentas, nube, editor comunitario ni importación de mods.
- Los datos de población y economía son valores de demostración, no una base histórica validada.

## Próximas etapas
1. Separar datos, motor de turnos e interfaz en módulos testeables.
2. Incorporar cartografía abierta con licencias compatibles y fronteras por periodo histórico.
3. Diseñar editor de escenarios y catálogo de campañas originales.
4. Mejorar la IA de países con objetivos, evaluación de acciones, memoria de partida y dificultad configurable.
5. Añadir diplomacia negociable, comercio, logística, sociedad, instituciones y eventos.
6. Implementar pruebas automatizadas, guardado versionado y exportación/importación de partidas.

## Principios
- No presentar datos aproximados como historia verificada.
- No simular conexiones externas inexistentes.
- Mantener el proyecto original anterior intacto.
- Añadir funcionalidades de forma incremental y probarlas antes de declararlas terminadas.
