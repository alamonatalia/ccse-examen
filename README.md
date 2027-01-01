# Simulacro CCSE 2027

## Probar en tu ordenador
1. Abre la carpeta en VS Code.
2. En la terminal: ejecuta `npm install` y luego `npm run dev`. Deja esta terminal abierta: Tailwind compila los estilos y el servidor de desarrollo recarga la página completa al guardar cambios.
3. Abre `http://localhost:3000` en el navegador.

## Al cambiar algo
- No edites `css/estilos.css`: se genera automáticamente junto a `css/input.css`. Mientras `npm run dev` esté activo, los cambios se reflejan automáticamente en el navegador con una recarga completa.
- Sube el número de `VERSION` en `service-worker.js`; si no, verás la copia guardada.
- Mientras desarrollas: en las herramientas del navegador, Application > Service workers > "Update on reload".
- Antes de publicar: ejecuta `npm run build` para generar `css/estilos.css` minificado en una sola compilación.

## Publicar en GitHub Pages
1. Sube todo a un repositorio (sin `node_modules`).
2. Settings > Pages > Deploy from a branch > `main` / root.

## Instalar
- Android (Chrome): botón "Instalar app" o menú ⋮.
- iPhone (Safari): Compartir > "Añadir a pantalla de inicio".
