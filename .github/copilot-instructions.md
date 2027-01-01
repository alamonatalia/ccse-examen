# Simulacro CCSE 2027

App web para practicar el examen CCSE. Interfaz y textos en español.

## Tecnología
- HTML, CSS y JavaScript sin frameworks de JS.
- Tailwind CSS v4 compilado con Node.js (sin CDN).
- Sin backend ni base de datos. Se publica en GitHub Pages (usar rutas relativas).
- PWA instalable en Android y iPhone, con funcionamiento sin internet.

## Archivos
- `index.html`: estructura base, plantillas de las vistas y diálogo de corrección.
- `js/app.js`: lógica del simulacro, historial, instalación, tema y eventos de interfaz.
- `js/tema.js`: aplica el tema guardado antes de mostrar la página.
- `preguntas.json`: 300 preguntas. Campos: `id`, `capitulo` (1-5), `pregunta`,
  `opciones`, `correcta` (índice desde 0).
- `css/input.css`: origen de los estilos. `css/estilos.css` es generado: no editarlo.
- `service-worker.js`: permanece en la raíz para controlar toda la app sin conexión.
- `manifest.json` e `iconos/`: instalación.

## Reglas de funcionamiento
- Simulacro de 25 preguntas, sin límite de tiempo. Se aprueba con 15.
- Modo "Como en el examen": 10, 3, 2, 3 y 7 preguntas de los capítulos 1 a 5.
- Modo "Totalmente al azar": 25 de todo el banco.
- Las opciones se mezclan, excepto en verdadero/falso.
- Se elige una opción, se pulsa "Siguiente pregunta", la respuesta queda
  bloqueada y sale un aviso con la corrección.
- Un simulacro sin terminar se puede continuar o eliminar (también del historial).
- Al final: nota, aprobado o no, repaso de fallos y aciertos.
- Barra de progreso de 25 segmentos.

## Datos en localStorage
- `ccse-historial`: lista de `{id, modo, preguntas: [{id, orden}], respuestas}`.
  `id` es la fecha en milisegundos; `respuestas` guarda el índice original elegido.
- `ccse-tema`: `claro` u `oscuro`.
- No cambiar este formato sin mantener compatible el historial existente.

## Diseño
- Mobile first, claro, limpio y moderno, con tarjetas y botones grandes.
- Modo oscuro con clases `dark:` de Tailwind.
- Tailwind solo analiza `index.html` y `js/app.js`; si se crean otros archivos
  con clases, añadirlos con `@source` en `css/input.css`.

## Comandos
- `npm install`
- `npm run dev` (genera estilos al guardar) y Live Server para probar.
- `npm run build` antes de publicar.

## Cómo trabajar conmigo
- Antes de crear o modificar archivos, explica el plan y espera mi confirmación.
- Al cambiar archivos de la app, sube `VERSION` en `service-worker.js`.
- No inventes ni cambies preguntas o respuestas sin pedírmelo.
