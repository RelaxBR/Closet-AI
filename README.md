# CLOSET AI — versión 2

Aplicación web progresiva (PWA) para organizar un clóset digital.

## Funciones incluidas
- Diseño adaptable a móvil y escritorio.
- Agregar prendas con fotografía desde cámara o galería.
- Guardado local en IndexedDB del navegador.
- Categorías, búsqueda, filtros y favoritos.
- Vista de detalle, edición y eliminación de prendas.
- Generador local de combinaciones a partir de las prendas guardadas.
- Archivos de manifiesto, iconos y service worker para uso instalable/offline.

## Publicación en GitHub Pages
Sube el contenido de esta carpeta a la raíz de la rama `main`, conservando la carpeta `icons/`.
No subas únicamente el ZIP: GitHub Pages debe poder encontrar `index.html` en la raíz publicada.

## Instalar en iPhone
1. Abre la dirección publicada de GitHub Pages en Safari.
2. Pulsa Compartir.
3. Selecciona **Añadir a pantalla de inicio**.
4. Confirma con **Añadir**.

## Importante sobre los datos
Las prendas y fotografías se guardan en el almacenamiento local del navegador/dispositivo. Esta versión no sincroniza datos entre dispositivos ni tiene cuentas de usuario. Si borras los datos del sitio o cambias de navegador/dispositivo, las prendas podrían no estar disponibles.

## Estado de la IA
El generador de outfits actual usa reglas y selección local; no llama a un servicio de inteligencia artificial. El reconocimiento automático de prendas y las recomendaciones con IA requieren integrar posteriormente un backend y un proveedor de IA, protegiendo las claves API en el servidor.
