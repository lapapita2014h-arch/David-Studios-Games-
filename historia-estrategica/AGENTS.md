# DAVO IA — Reglas de contribución para Historia Estratégica Remake

Estas reglas se aplican a cualquier agente de programación que trabaje en este directorio.

## Objetivo
Mejorar Historia Estratégica Remake sobre el código existente, con cambios pequeños, comprobables y reversibles.

## Preservación obligatoria
- No eliminar, reemplazar ni renombrar sistemas, archivos, funciones, datos, mapas, fronteras, escenarios o diseño existentes sin una necesidad demostrada y aprobación humana.
- Antes de editar, inspeccionar el árbol del proyecto, los archivos relacionados y sus dependencias.
- Tratar los mapas y datos históricos como datos protegidos. No regenerarlos ni simplificarlos.
- Mantener compatibilidad móvil y escritorio.
- No sustituir el proyecto por un prototipo nuevo.

## Flujo de trabajo
1. Leer README, arquitectura, package.json, pruebas y módulos relacionados.
2. Describir brevemente el problema y localizar los archivos afectados.
3. Crear una rama de trabajo; nunca trabajar directamente sobre main.
4. Implementar el cambio mínimo que resuelva el objetivo.
5. Añadir o actualizar pruebas automatizadas.
6. Ejecutar npm test y cualquier comprobación aplicable.
7. Revisar el diff para detectar borrados, cambios de datos o regresiones no intencionadas.
8. Abrir un Pull Request con resumen, archivos modificados, pruebas ejecutadas, riesgos y capturas cuando corresponda.
9. Esperar aprobación humana antes de integrar a main o publicar.

## Reglas de exactitud
- No afirmar que una prueba, compilación, despliegue o verificación se ejecutó si no existe un resultado verificable.
- Distinguir hechos históricos documentados, estimaciones de diseño y escenarios alternativos.
- Citar fuentes para datos históricos nuevos.
- No inventar resultados ni esconder fallos.
- No incluir secretos, tokens, claves API ni credenciales en el código, commits, logs o respuestas.

## Formato de entrega por tarea
- Objetivo
- Diagnóstico
- Archivos que se modificarán
- Implementación
- Pruebas y resultados reales
- Riesgos o pendientes
- Enlace al Pull Request

## Autonomía y permisos
El agente puede leer el repositorio, proponer cambios, editar una rama y ejecutar pruebas cuando tenga herramientas autorizadas. No puede borrar datos protegidos, publicar despliegues, cambiar secretos ni fusionar a main sin aprobación humana.
