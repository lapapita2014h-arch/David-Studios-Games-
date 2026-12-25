# Historia Estratégica — arquitectura de motores

## Objetivo

Separar cartografía, representación gráfica, simulación histórica e inteligencia artificial. El prototipo HTML existente se conserva mientras cada subsistema se prueba de forma aislada.

## Motores elegidos

### 1. MapLibre GL JS — cartografía

- Renderizado de mapas en navegador mediante WebGL.
- Cámara, zoom, desplazamiento, capas, selección y eventos geográficos.
- El mapa base y las fronteras administrativas son fuentes distintas: no confundir teselas de demostración con límites políticos oficiales.
- Los límites nacionales/provinciales se cargarán como GeoJSON verificado; cada registro debe incluir fuente, fecha, nivel administrativo y licencia.
- Las fronteras modernas no se reutilizarán como si fueran históricas. Cada escenario temporal necesitará sus propios datos y fechas de vigencia.

### 2. PixiJS — gráficos 2D

- Capa GPU para símbolos, marcadores, etiquetas, selección territorial, rutas, efectos y elementos animados.
- Se mantiene separada del mapa para que los efectos visuales no alteren los datos geográficos.
- La primera prueba de integración está en `engine-lab.html`; todavía no sustituye el mapa de la campaña principal.

### 3. Godot 4.8 — opción de evolución

- Evaluar para una futura aplicación independiente y escenas más complejas.
- No migrar el prototipo actual hasta tener un vertical slice funcional y medido.
- La exportación web de Godot 4 usa WebAssembly/WebGL 2 y tiene restricciones; por eso no se adopta como reemplazo inmediato de la versión web.

## Arquitectura de IA

La IA del juego debe ser real y verificable, no respuestas simuladas presentadas como conexión activa.

1. **Adaptador de proveedor:** interfaz única para conectar modelos distintos sin acoplar la simulación a una marca.
2. **Servidor seguro:** las credenciales y claves nunca se guardan en JavaScript del navegador ni en el repositorio.
3. **Especialistas:** historia y contexto, diplomacia, economía, sociedad, logística y análisis de órdenes. Los especialistas comparten el mismo estado de campaña y no inventan datos ausentes.
4. **Salida estructurada:** cada especialista devuelve propuestas con campos definidos, supuestos, fuentes y nivel de confianza.
5. **Motor determinista:** el simulador valida las propuestas, aplica reglas, calcula consecuencias y conserva el registro de cambios. La IA no modifica directamente el estado.
6. **Transparencia:** mostrar si el modelo está conectado, qué proveedor responde y cuándo se usa un modo local limitado.

Hasta que exista un servidor y un proveedor configurados, el asesor local seguirá identificado como prototipo; no se anunciará como IA externa conectada.

## Validación antes de integrar

- Pruebas de carga y selección de fronteras.
- Pruebas móviles de zoom, gestos y tamaño de pantalla.
- Pruebas con datos GeoJSON pequeños y grandes.
- Pruebas de escenarios históricos para evitar aplicar fronteras actuales a fechas pasadas.
- Pruebas de IA con salidas inválidas, contradicciones, datos faltantes y fallos de red.
- No publicar como terminada una función que solo exista en el laboratorio.

## Referencias oficiales

- MapLibre GL JS: https://maplibre.org/maplibre-gl-js/docs/
- PixiJS: https://pixijs.com/8.x/guides/getting-started/quick-start
- Godot 4 — exportación web: https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html
- Godot — política de versiones: https://docs.godotengine.org/en/stable/about/release_policy.html
