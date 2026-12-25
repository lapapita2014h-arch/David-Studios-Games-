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
- Inventario local comprobado en el código: **56 países seleccionables para dirigir**, **74 catálogos de divisiones administrativas** y **1.750 nombres de divisiones**. El total incluye distintos tipos equivalentes de primer nivel (por ejemplo, estados, regiones, cantones y países constituyentes), por lo que no se deben llamar a todos «provincias». Son listas de referencia; algunas necesitan actualización temporal y no todas tienen geometría local ni datos propios de población, economía o recursos.
- Cada división debe conservar país, nombre, geometría, nivel administrativo, fecha de referencia, fuente y licencia.
- El explorador permite buscar países y divisiones por nombre, elegir el país por su ISO al cargar el catálogo externo y seleccionar una división tanto desde la lista como desde su polígono en el mapa. La selección muestra procedencia, año y licencia disponibles; no inventa estadísticas que la fuente no proporciona.
- La carga mundial usa geoBoundaries `gbOpen` para ADM1 y descarga las geometrías simplificadas por lotes. La cobertura depende de cada país, su versión y su licencia; la carga no convierte automáticamente las 1.750 entradas locales en provincias históricas jugables.
- Para selección territorial se mostrarán, cuando existan datos fiables: población, economía, recursos, propietario, control y cambios territoriales.
- Propiedad jurídica y control efectivo son atributos distintos.
- Si un dato no existe o no está verificado, mostrarlo como desconocido; nunca inventarlo.

### Contexto de campaña

El objetivo de contexto de hasta 2,5 millones de palabras se implementará mediante documentos y fragmentos persistentes, indexados y recuperables por tema, periodo y territorio. No se intentará introducir todo el corpus en una sola petición al modelo. Cada respuesta debe recuperar solo los fragmentos pertinentes y registrar sus fuentes.

## 3. Arquitectura de motores

### MapLibre GL JS — motor cartográfico

- MapLibre ya está integrado en el mapa principal y carga geometrías políticas GeoJSON independientes del mapa físico.
- La base visual usa teselas raster de OpenTopoMap (relieve, terreno y océanos), con atribución visible de OpenStreetMap, SRTM y OpenTopoMap.
- Los seis presets cambian el conjunto político: 1836 usa 1815 como referencia aproximada; 1914 y 1945 usan sus conjuntos históricos; 1936 usa 1938 con correcciones preliminares; 1991 usa 1994 como aproximación; 2026 usa Natural Earth contemporáneo.
- Cada geometría conserva nombre territorial, entidad soberana/administradora, año real de la fuente y licencia/procedencia; la interfaz informa de las aproximaciones.
- El SVG permanece como respaldo, pero la cobertura y el aspecto del mapa deben validarse con las teselas reales en distintos dispositivos.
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

- Los países no jugables con perfil diplomático pueden iniciar propuestas de cooperación económica durante la resolución del turno. No se permite que la IA negocie usando al país del jugador como contraparte, y cada país NPC participa como máximo en una propuesta por turno.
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

La rama incorpora una base física de relieve mediante teselas OpenTopoMap y conjuntos políticos seleccionables por preset. Las fuentes configuradas son: `world_1815.geojson` como aproximación para 1836; `world_1914.geojson`; `world_1938.geojson` como aproximación para 1936; `world_1945.geojson`; `world_1994.geojson` como aproximación para 1991; y Natural Earth `ne_10m_admin_0_countries.geojson` como referencia contemporánea para 2026. Las geometrías de historical-basemaps usan GPL-3.0; Natural Earth es de dominio público; OpenTopoMap exige mantener su atribución. Para 1936 siguen aplicándose correcciones preliminares para Etiopía, Iraq y Austria, esta última con geometría contemporánea aproximada. **Esto integra seis capas cartográficas distintas, no seis reconstrucciones perfectas**: deben revisarse fronteras, colonias, mandatos, protectorados, imperios, entidades disputadas y reconocimiento político por cada fecha. Las pruebas automatizadas deben completarse y no sustituyen la validación visual con servicios reales.

## 7. Estado conocido de los componentes

| Componente | Estado honesto |
|---|---|
| Cartografía de seis presets | Capas distintas 1815/1914/1938/1945/1994/Natural Earth 2026 sobre OpenTopoMap; varias fechas son aproximaciones y requieren revisión histórica |
| Catálogos administrativos locales | 74 catálogos y 1.750 nombres de divisiones; cobertura/tipo/fecha requieren validación individual |
| Carga geométrica ADM1 | Implementada vía geoBoundaries `gbOpen`; cobertura y geometrías dependen del país y de la fuente |
| Selección de divisiones en mapa | Polígonos ADM1 seleccionables y resaltado de la unidad activa; sin estadísticas provinciales ficticias |
| MapLibre en mapa principal | Integrado; metadatos de procedencia y licencia visibles al seleccionar; pendiente validación visual real y rendimiento |
| Godot 4.8 | Evaluación futura; no integrado |
| PixiJS en mapa principal | Integrado como overlay de marcadores; falta validación visual con biblioteca real y más capas de juego |
| Asesor local | Demostración heurística; no es un LLM conectado |
| IA externa y especialistas | Arquitectura definida; proveedor y servidor aún no conectados |
| Fronteras específicas de las seis eras | Fuentes distintas integradas; pendiente verificación histórica de soberanía, colonias, mandatos, protectorados y disputas |
| Economía, diplomacia y resolución de turnos | Prototipo existente; la diplomacia NPC ya tiene propuestas aceptadas/rechazadas con costes, cambios bilaterales e historial; no equivale todavía a una simulación histórica completa |

## 8. Orden de implementación

1. Validar cartografía en vivo, cobertura mundial, licencias y rendimiento de MapLibre/PixiJS en dispositivos reales.
2. Integrar datos ADM1 y territorios por era con procedencia y fechas.
3. Completar el modelo político y la resolución de órdenes/turnos.
4. Construir el servidor seguro y conectar el primer proveedor de IA; después añadir especialistas y recuperación de contexto.
5. Evaluar Godot solo cuando la versión web tenga una base estable y exista una razón técnica demostrable para migrar.

### Cartografía histórica integrada

- Base física: OpenTopoMap raster, con relieve y atribución © OpenStreetMap contributors · SRTM · OpenTopoMap.
- 1836: `world_1815.geojson` (aproximación de 21 años).
- 1914: `world_1914.geojson` (año coincidente).
- 1936: `world_1938.geojson` (aproximación de dos años), con correcciones preliminares para Etiopía, Iraq y Austria.
- 1945: `world_1945.geojson` (año coincidente).
- 1991: `world_1994.geojson` (aproximación de tres años).
- 2026: Natural Earth `ne_10m_admin_0_countries.geojson` (referencia contemporánea).
- Los datos de historical-basemaps se distribuyen bajo GNU GPL-3.0; Natural Earth es de dominio público. Mantener atribuciones y licencias en la aplicación.
- Las capas diferencian el nombre del territorio de la entidad soberana/administradora cuando la fuente lo permite. Aún no constituyen una base histórica verificada exhaustivamente para cada reino, imperio, colonia, protectorado, mandato, territorio disputado o estado de reconocimiento limitado.

## 9. Referencias oficiales

- MapLibre GL JS: https://maplibre.org/maplibre-gl-js/docs/
- PixiJS: https://pixijs.com/8.x/guides/getting-started/quick-start
- Godot 4 — exportación web: https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html
- Godot — política de versiones: https://docs.godotengine.org/en/stable/about/release_policy.html
- geoBoundaries: https://www.geoboundaries.org/


### Actualizaciones administrativas verificadas en diciembre de 2026

- Vietnam: el catálogo local usa 34 unidades de nivel provincial, conforme a la reorganización de 2025; el portal del Gobierno publicó los nombres de las 34 provincias y ciudades, y el Ministerio de Finanzas mantiene el directorio actualizado de unidades administrativas. La lista local puede requerir ajustes de nomenclatura frente a las revisiones posteriores.
- Argelia: el catálogo local contiene 69 wilayas. La Ley 26-06 de abril de 2026 estableció el nuevo découpage de 69 wilayas y el Journal officiel publicó los nombres de las 11 nuevas wilayas numeradas de 59 a 69.
- Fuentes de verificación: Gobierno de Vietnam, https://en.baochinhphu.vn/names-and-administrative-centers-of-34-provinces-and-centrally-run-cities-specified-111250415094350491.htm ; Ministerio de Finanzas de Vietnam, https://ioc.mof.gov.vn/congkhai/tra-cuu/don-vi-hanh-chinh?lang=en ; Journal officiel de la République algérienne, https://www.joradp.dz/FTP/JO-FRANCAIS/2026/F2026058.pdf .
