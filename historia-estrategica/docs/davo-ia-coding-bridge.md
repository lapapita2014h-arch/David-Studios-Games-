# Integración de Davo IA con Historia Estratégica Remake

## Estado actual
Davo IA dispone de modos de programación y revisión, además de colaboración secuencial entre proveedores mediante su backend. Eso permite analizar código que se le entregue y producir propuestas, pero no equivale por sí solo a acceso al repositorio ni a capacidad de aplicar cambios.

## Meta
Permitir que Davo IA ayude en tareas reales del repositorio mediante un flujo seguro de lectura, propuesta de cambios y Pull Requests.

## Diseño requerido
1. **Identidad del proyecto:** configurar un identificador fijo del repositorio y la rama base. No confiar en nombres de repositorio enviados libremente por el cliente.
2. **Lectura limitada:** permitir consultar archivos y estructura del repositorio con permisos de solo lectura.
3. **Contexto acotado:** enviar al modelo únicamente los archivos necesarios para la tarea; excluir secretos, variables de entorno, historiales privados y archivos binarios grandes.
4. **Propuesta de cambios:** el modelo debe devolver un plan y un diff unificado, indicando rutas, motivo y pruebas esperadas.
5. **Validación:** comprobar rutas permitidas, tamaño, formato del diff y que no se alteren mapas/datos protegidos de forma accidental.
6. **Rama aislada:** aplicar los cambios solo en una rama de trabajo, nunca directamente en main.
7. **Pruebas:** ejecutar los tests y verificaciones automáticas; mostrar sus resultados reales.
8. **Pull Request:** crear un PR con resumen, diff, pruebas y riesgos. La integración a main requiere aprobación humana.

## Seguridad
- Preferir una GitHub App con permisos mínimos sobre un único repositorio.
- No guardar un Personal Access Token en Android, WebView, JavaScript del navegador ni en el repositorio.
- Las credenciales, si se habilitan, deben residir exclusivamente como secretos del servidor y ser administradas por el responsable adulto del proyecto desde los paneles oficiales.
- Nunca mostrar credenciales en logs, errores o respuestas del modelo.
- Validar todas las rutas contra el directorio del proyecto y rechazar traversal, rutas absolutas y archivos fuera de la lista permitida.
- Aplicar límites de frecuencia, tamaño, tiempo y número de archivos.
- Registrar qué agente propuso cada cambio y conservar el diff para auditoría.

## Fases de implementación
- Fase A: lectura de repositorio y contexto de archivos.
- Fase B: generación de planes y diffs sin escribir.
- Fase C: escritura limitada en ramas y ejecución de pruebas.
- Fase D: creación de Pull Requests y revisión humana.

## Criterio de aceptación
Davo IA solo se considerará integrado como colaborador de programación cuando pueda leer el repositorio real, producir un cambio verificable en una rama, ejecutar o solicitar las pruebas pertinentes y presentar un Pull Request revisable. Un modo de chat que únicamente redacta código no cumple este criterio.
