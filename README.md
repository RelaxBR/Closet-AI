# CLOSET AI — primera versión PWA

## Qué incluye
- Interfaz adaptable a iPhone y escritorio.
- Alta de prendas con cámara o galería.
- Compresión de fotografías en el dispositivo.
- Categorías, color, notas y búsqueda.
- Almacenamiento local con IndexedDB.
- Favoritos y eliminación de prendas.
- Generador básico de combinaciones usando exclusivamente el inventario.
- PWA con manifiesto y caché offline.

## Limitaciones importantes
Esta entrega NO incluye todavía un modelo de IA conectado. El generador actual selecciona prendas mediante reglas sencillas; no evalúa realmente armonía de color, ajuste o estilo. Tampoco elimina fondos ni identifica automáticamente las prendas. Para esas funciones se necesita integrar un servicio de visión/segmentación con backend y credenciales, que no deben ponerse dentro del código público del navegador.

Los datos se guardan en el navegador de este dispositivo. Borrar los datos del sitio puede borrar el clóset. No existe sincronización ni copia en la nube en esta versión.

## Cómo probar
La PWA requiere HTTPS o localhost para instalarse y utilizar el service worker. Puedes subir la carpeta completa a un hosting estático HTTPS (por ejemplo Netlify) y abrir la URL en Safari.

En iPhone:
1. Abre la URL publicada en Safari.
2. Pulsa Compartir.
3. Selecciona “Añadir a pantalla de inicio”.
4. Abre CLOSET AI desde el nuevo icono.

Para desarrollo local, sirve esta carpeta mediante un servidor HTTP local; abrir `index.html` como archivo no activa la instalación PWA.

## Estructura
- `index.html`: interfaz.
- `styles.css`: diseño.
- `app.js`: almacenamiento y lógica.
- `manifest.webmanifest`: configuración PWA.
- `sw.js`: caché offline.
- `icons/`: iconos de aplicación.
