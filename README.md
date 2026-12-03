# Nubivanta Fit · entrenamiento y nutrición

Aplicación web estática con módulos de entrenamiento y nutrición. El repositorio contiene el código y los recursos de la app; tus perfiles, historiales, claves y fotografías no se incluyen.

## Probar en local

- En un ordenador: descomprime el ZIP, entra en la carpeta y ejecuta `python3 -m http.server 8080 --bind 127.0.0.1`. Abre `http://localhost:8080`. La conexión es solo con tu propio ordenador.
- Para sustituir una instalación ya en uso, exporta primero la copia JSON desde la app antigua. **No borres la app antigua ni sus datos**. Esta versión usa la misma clave local; en el mismo sitio y contexto del navegador puede leer los registros existentes. Si abres en otro origen o instalación, restaura el JSON manualmente. Restaurar sustituye los registros de la instalación receptora, previa confirmación.
- El modo sin conexión de la PWA se prepara al cargar todos los recursos por primera vez, en HTTPS o localhost. No se ha instalado ni verificado en un iPhone físico.

## Lo que funciona

- Guía inicial y perfiles locales independientes. La propia app pide objetivo, nivel, actividad, tiempo, material, preferencias y restricciones.
- Plan semanal por objetivo, huecos, lugar, material y deporte fijo; ejercicios con instrucciones, descansos, RPE, series, cambios equivalentes y vídeos esquemáticos locales. Rehacer semana conserva las sesiones ya iniciadas o registradas.
- Objetivos editables de calorías y macronutrientes. Menú por semana y por perfil con cantidades, filtro de preferencias y alternativas. Lista de la compra individual o combinada.
- Diario con estimación de comidas a partir de texto con porciones; reconoce un catálogo local reducido, no ingredientes desconocidos. Fotos opcionales guardadas en el navegador; nunca se envían.
- Asistente sin conexión con reglas y entrada de texto para tiempo, lugar, tipo de sesión y sensaciones. Recuerda algunas sustituciones y ofrece una revisión semanal.
- Se conserva el registro de peso y la comparación de fotos de la versión de partida.

## Límites

- Sin IA generativa, reconocimiento de platos a partir de fotos ni sincronización en la nube. El usuario confirma ingredientes, cantidades y valores. No se estima composición corporal a partir de fotos.
- Los vídeos muestran patrones dibujados; no son grabaciones ni instrucciones clínicas.
- Las cifras son estimaciones, no pautas médicas. El cálculo energético usa Mifflin–St Jeor como punto de partida y el catálogo usa valores genéricos redondeados de alimentos comunes. Comprueba etiquetas y preparación. Fuentes de referencia: https://pubmed.ncbi.nlm.nih.gov/2305711/ y https://fdc.nal.usda.gov/. No se solicitan datos nutricionales a sitios de terceros mientras se usa la app.
- Con limitaciones físicas sin revisar, el generador no asigna sesiones. En perfiles que requieren indicaciones especiales de nutrición no se generan objetivos ni menús automáticos. Los filtros de alimentos no certifican ausencia de alérgenos.
- Mantén una copia JSON en un lugar privado; incluye fotos y registros si los has añadido. No la publiques ni la subas a tu repositorio.

## Desarrollo

Sin dependencias de ejecución externas. `node dev/smoke.cjs` prueba el flujo principal con Playwright si lo tienes instalado. Configura `CHROMIUM_PATH` para usar un Chromium existente. Los vídeos ya están incluidos; para regenerarlos, `python3 dev/render_guides.py` requiere Pillow y FFmpeg.
