# Historia Estratégica — contrato consolidado del proyecto

Este documento reúne las decisiones de producto, simulación, cartografía, motores e IA. Es la referencia de implementación para evitar que las próximas actualizaciones se contradigan o presenten prototipos como funciones terminadas.

## 1. Principios no negociables

- Priorizar exactitud histórica y geográfica sobre cantidad de funciones.
- No inventar fronteras, provincias, recursos, cifras, acontecimientos ni resultados para rellenar vacíos.
- Diferenciar claramente datos verificados, estimaciones, escenarios alternativos y contenido todavía no disponible.
- Mantener la campaña jugable y sus partidas guardadas durante las sustituciones de componentes.
- No declarar una integración terminada hasta que pase pruebas automatizadas y una comprobación real en navegador.
- No exponer claves, tokens ni credenciales en el cliente o en el repositorio.

## 2. Experiencia de campaña

### Eras de inicio

Se conservan seis fechas históricas principales: **1836, 1914, 1936, 1945, 1991 y 2026**. Cada era debe cargar entidades, fronteras y condiciones políticas válidas para su propio periodo. No se debe aplicar el mapa político actual a una campaña antigua como si fuera histórico.

### Dificultades

1. **Muy fácil:** ayudas amplias y resultados generalmente favorables.
2. **Fácil:** más incertidumbre y posibilidad de errores.
3. **Normal:** simulación equilibrada.
4. **Difícil:** órdenes precisas, economía y logística exigentes.
5. **Imposible:** reglas estrictas, realismo alto y consecuencias sistémicas.

La dificultad debe cambiar reglas medibles del simulador, no limitarse a cambiar una etiqueta o texto.

### Configuración y ciclo de turno

La configuración de campaña contempla país, fecha, dificultad, duración del turno y reglas. El ciclo previsto es: órdenes del jugador → análisis de contexto → validación → resolución determinista → informe de consecuencias → guardado. Las órdenes en lenguaje natural no se consideran ejecutadas hasta que el motor las haya validado y aplicado.

### Entidades políticas

El modelo de datos debe distinguir estados soberanos, imperios, colonias, protectorados, mandatos, territorios disputados y entidades parcialmente reconocidas. No reducir todas las relaciones políticas a una lista de países soberanos modernos.

### Provincias y datos territoriales

- Usar ADM1: provincias, estados y equivalentes; no sumar cantones, municipios o distritos para inflar el número de provincias.
- Cada división debe conservar país, nombre, geometría, nivel administrativo, fecha de referencia, fuente y licencia.
- Para selección territorial se mostrarán, cuando existan datos fiables: población, economía, recursos, propietario, control y cambios territoriales.
- Propiedad jurídica y control efectivo son atributos distintos.
- Si un dato no existe o no está verificado, mostrarlo como desconocido; nunca inventarlo.

### Contexto de campaña

El objetivo de contexto de hasta 2,5 millones de palabras se implementará mediante documentos y fragmentos persistentes, indexados y recuperables por tema, periodo y territorio. No se intentará introducir todo el corpus en una sola petición al modelo. Cada respuesta debe recuperar solo los fragmentos pertinentes y registrar sus fuentes.

## 3. Arquitectura de motores

### MapLibre GL JS — motor cartográfico

- MapLibre ya está integrado en el mapa principal: carga límites ADM0 GeoJSON desde geoBoundaries, permite seleccionar países y controla el zoom.
- El estilo de teselas de demostración solo aporta el mapa base; las fronteras políticas se cargan por separado desde geoBoundaries.
- Cada geometría seleccionable conserva nombre, ISO, año representado, identificador, URL de origen y licencia declarada por geoBoundaries; la selección muestra el año y la licencia.
- Se comprobó que el catálogo ADM0 responde en vivo. La ficha de Ecuador declara año representado 2011 y licencia CC0; por ello no debe confundirse con una frontera histórica ni asumirse que representa automáticamente el año 2026.
- El SVG ADM0 se conserva como respaldo si MapLibre o el estilo base no están disponibles.
- Las pruebas automatizadas pasan con fixtures y dobles de prueba; falta una comprobación visual de extremo a extremo con la biblioteca real y pruebas de rendimiento con cobertura mundial completa.

### PixiJS — capa gráfica 2D

- PixiJS ya está integrado como capa transparente sobre el mapa principal, sincronizando marcadores geográficos de Quito, Guayaquil y Cuenca con la cámara MapLibre.
- Sus elementos son visuales y no alteran geometrías ni datos territoriales.
- La integración pasó las pruebas automatizadas con un doble de prueba PixiJS; falta validación visual con la biblioteca real y ampliar las capas más allá de los marcadores.

### Godot 4.8 — posible evolución

- Evaluarlo para una futura aplicación independiente, escenas más complejas y una experiencia nativa.
- No migrar el juego web ni duplicar el desarrollo antes de tener un vertical slice funcional, medido y comparado.
- Mantener el prototipo web mientras se verifica la viabilidad de exportación, rendimiento y mantenimiento.

## 4. Arquitectura de IA del juego

La IA debe ser real y verificable. El asesor local actual es una ayuda heurística de demostración, no un modelo externo conectado y no ejecuta órdenes.

1. **Adaptador de proveedor:** interfaz desacoplada para conectar distintos modelos.
2. **Servidor seguro:** las claves y credenciales permanecen en el servidor; nunca en JavaScript público.
3. **Especialistas previstos:** historia y contexto, diplomacia, economía, sociedad, logística y análisis de órdenes. Comparten el mismo estado de campaña y el mismo repositorio de fuentes.
4. **Salida estructurada:** propuestas con acción, objetivo, requisitos, supuestos, fuentes y confianza.
5. **Validación determinista:** el simulador valida legalidad, recursos, alcance y coherencia antes de aplicar una propuesta. La IA no escribe directamente en el estado de campaña.
6. **Transparencia:** la interfaz informa si está conectado un proveedor externo, cuál responde y cuándo se utiliza el modo local.
7. **Fallos seguros:** si el proveedor no responde, el juego conserva la campaña y comunica el fallo; no finge una respuesta de IA externa.

### IA diplomática autónoma del simulador

- Los países no jugables con perfil diplomático pueden iniciar propuestas de cooperación económica durante la resolución del turno.
- La selección del socio considera las relaciones en ambos sentidos; la aceptación depende de la relación bilateral, la estabilidad y el tesoro del destinatario.
- Si se acepta, ambos gobiernos aportan 3 unidades, aumentan sus reservas alimentarias y mejoran sus relaciones; si se rechaza, el proponente asume un coste de 2 unidades y las relaciones se deterioran.
- La iniciativa y su resultado se registran en el historial diplomático de ambos países y aparecen en el informe del turno.
- Esto es lógica autónoma determinista del simulador, no un LLM ni un servicio externo conectado.

## 5. Datos históricos y trazabilidad

Cada conjunto geográfico o histórico debe incluir procedencia, fecha de referencia, cobertura, nivel de certeza y licencia. Las fronteras de una era se seleccionan por periodo de vigencia. Los casos disputados se representan con una convención explícita y no se presentan como consenso universal. Los escenarios alternativos —incluidas reclamaciones territoriales hipotéticas— se mantienen separados de la cartografía histórica verificada.

## 6. Pruebas y criterios de aceptación

Una función solo pasa a la campaña principal cuando:

- carga sin errores de consola y sin romper las partidas guardadas;
- tiene pruebas de selección, navegación y estados vacíos/fallos de red;
- funciona en móvil y escritorio, sin desbordamiento horizontal;
- soporta GeoJSON pequeño y grande con tiempos y memoria razonables;
- distingue periodos históricos y niveles administrativos;
- no convierte datos desconocidos en datos ficticios;
- sus interacciones principales han sido probadas en navegador real o automatizado.

La rama incorpora ahora un mapa histórico interactivo en MapLibre basado en `world_1938.geojson` de historical-basemaps (licencia GPL-3.0), con ajustes iniciales para representar Etiopía independiente, Mesopotamia como Iraq y Austria separada de Alemania. El contorno de Austria se aproxima con geoBoundaries contemporáneo. **No es todavía una reconstrucción exacta de 1 de enero de 1936**: faltan revisar otros cambios de 1930–1938, territorios dependientes, fronteras disputadas y las fechas de soberanía. La interfaz identifica la base 1938 y las correcciones para no presentar el dato como exacto. La comprobación móvil del commit que incorpora este mapa debe terminar antes de darla por validada. La publicación de GitHub Pages continúa fallando y GitHub no está entregando registros descargables del trabajo, por lo que no se puede atribuir una causa confirmada ni afirmar que haya una versión publicada. El usuario ya indicó que seleccionó GitHub Actions como origen de Pages; no se debe pedirle que repita ese ajuste sin nueva evidencia.

## 7. Estado conocido de los componentes

| Componente | Estado honesto |
|---|---|
| Mapa histórico de referencia 1936 | MapLibre con base historical-basemaps 1938 y correcciones iniciales para Etiopía, Iraq y Austria; interactivo, pero aún no es una reconstrucción completa y exacta de 1936 |
| Carga de provincias ADM1 | Implementada; cobertura y geometrías dependen de la fuente |
| MapLibre en mapa principal | Integrado; metadatos de procedencia y licencia visibles al seleccionar; pendiente validación visual real y rendimiento |
| Godot 4.8 | Evaluación futura; no integrado |
| PixiJS en mapa principal | Integrado como overlay de marcadores; falta validación visual con biblioteca real y más capas de juego |
| Asesor local | Demostración heurística; no es un LLM conectado |
| IA externa y especialistas | Arquitectura definida; proveedor y servidor aún no conectados |
| Fronteras específicas de las seis eras | Pendientes de integrar y verificar por periodo |
| Economía, diplomacia y resolución de turnos | Prototipo existente; la diplomacia NPC ya tiene propuestas aceptadas/rechazadas con costes, cambios bilaterales e historial; no equivale todavía a una simulación histórica completa |

## 8. Orden de implementación

1. Validar cartografía en vivo, cobertura mundial, licencias y rendimiento de MapLibre/PixiJS en dispositivos reales.
2. Integrar datos ADM1 y territorios por era con procedencia y fechas.
3. Completar el modelo político y la resolución de órdenes/turnos.
4. Construir el servidor seguro y conectar el primer proveedor de IA; después añadir especialistas y recuperación de contexto.
5. Evaluar Godot solo cuando la versión web tenga una base estable y exista una razón técnica demostrable para migrar.

### Cartografía histórica integrada

- Fuente de geometrías: historical-basemaps, archivo `world_1938.geojson`, de André Ourednik y colaboradores.
- Licencia de los datos: GNU GPL-3.0. La atribución y la licencia deben mantenerse visibles en las distribuciones del mapa.
- Correcciones preliminares de campaña 1936: Etiopía se trata como independiente, Mesopotamia se identifica como Iraq y Austria se separa visualmente de Alemania.
- Los territorios se colorean por entidad política y tienen etiquetas con su nombre histórico; al seleccionarlos se distingue el territorio del poder soberano/administrador.
- La geometría de Austria se aproxima con geoBoundaries contemporáneo; no se afirma que sea un límite histórico certificado.
- Pendiente: verificar cada cambio de soberanía y frontera ocurrido entre 1930 y 1938, así como colonias, mandatos, protectorados, territorios disputados y estados con reconocimiento limitado.

## 9. Referencias oficiales

- MapLibre GL JS: https://maplibre.org/maplibre-gl-js/docs/
- PixiJS: https://pixijs.com/8.x/guides/getting-started/quick-start
- Godot 4 — exportación web: https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html
- Godot — política de versiones: https://docs.godotengine.org/en/stable/about/release_policy.html
- geoBoundaries: https://www.geoboundaries.org/
