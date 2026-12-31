# Armá tu ramo: recursos y definiciones pendientes

La página funciona, pero sigue oculta hasta completar esta lista. Las imágenes actuales son
provisorias: los recortes salen de fotos reales del catálogo; los papeles, la cinta, la tarjeta
y los tallos están dibujados y no son fotos de los materiales de Tita.

## Cómo sacar las fotos

- Una pieza por foto, de frente, en vertical y con la punta hacia arriba.
- Luz pareja y suave, siempre desde el mismo lado. Sin filtros.
- Fondo liso que contraste (gris o celeste para flores blancas).
- La pieza completa, sin nada que la tape, a 2000 px o más.

## Cómo entregar los archivos

- WebP con transparencia real, recortado al ras de la pieza, bordes limpios, sin sombra.
- Flores y complementos: 480 px o más en el lado mayor. Papeles: 1200 × 1500 px.
- Mismo nombre que el archivo actual en `public/images/ramo/`. Si cambian las proporciones,
  actualizar `width` y `height` en `src/data/bouquet.ts`. El motor no se toca.
- Al reemplazar una imagen, dejar de marcarla como `provisional`.

## Imágenes

| Archivo | Origen actual | Qué falta |
| --- | --- | --- |
| `girasol` | Recorte de `girasoles-y-margaritas.jpg` | Foto propia: tiene restos de un pétalo vecino |
| `rosa-roja` | Recorte de `hero-ramo.jpg` | Foto propia |
| `margarita` | Recorte de `ramo-margarita-1.jpg` | Foto propia de mayor resolución |
| `florcita-blanca` | Recorte de `hero-ramo.jpg` | Foto propia y nombre comercial |
| `tulipan-rojo`, `tulipan-blanco` | Recorte de `ramo-personalizado-2.jpg` | Foto propia, más derecha |
| `tulipan-amarillo` | Recorte de `ramo-girasol-y-tulipan-1.jpg` | Foto propia |
| `tulipan-celeste` | Recorte de `ramo-messi-1.jpg` | Foto propia |
| `lavanda` | Recorte de `ramo-personalizado-2.jpg` | Foto propia |
| `flor-shrek` | Recorte de `girasol-sonriente-1.jpg` | Foto propia |
| `pascal` | Recorte de `camaleon-pascal-1.jpg` | Foto sin la mano |
| `hojas`, `hoja-tulipan` | Recortes; la segunda con el verde ajustado | Foto propia |
| `tallo` | Dibujado | Foto de un tallo recto |
| `papel-kraft-atras` / `-frente` | Dibujado | Foto del papel armado, en dos capas |
| `papel-blanco-atras` / `-frente` | Dibujado | Ídem |
| `tul-blanco-atras` / `-frente` | Dibujado | Ídem, con transparencia parcial |
| `cinta-roja` | Dibujada | Foto de la cinta atada |
| `tarjeta` | Dibujada | Diseño real de la tarjeta |

En los papeles, el punto donde se atan los tallos va en x 50 %, y 74,4 % de la imagen. La
abertura del frente forma una V que empieza un 10 % más arriba de ese punto.

## Definiciones de Tita

- **Precios unitarios:** confirmar girasol $11.000, tulipán $8.500, rosa $12.500, lavanda $3.000,
  margarita $7.000, Flor Shrek $14.000 y Pascal $14.000. Falta la florcita blanca.
- **Papel, cinta y tarjeta:** decir si están incluidos (`price: 0`) o cuánto suman. Hoy figuran
  "a confirmar".
- **Colores:** la ficha de la rosa dice "otros colores a elección", pero solo hay fotos de la roja.
- **Estilos:** solo se ofrece el clásico. Redondo y silvestre están listos; se activan con
  `approved: true`.
- **Cantidad máxima:** 24 piezas es el límite de la vista previa, no una regla comercial.
- **Tarjeta:** medida impresa y margen (`printSize`). Hasta tenerlos no aparece "Imprimir
  dedicatoria". Los límites de texto (180 caracteres, 6 renglones) son provisorios.
- **Complementos:** solo está Pascal. Sumar los que se puedan incluir en un ramo.

## Para publicar

1. Reemplazar las imágenes y confirmar los precios.
2. Poner `bouquetBuilderPublished` en `true`. Eso agrega los accesos, el sitemap y la indexación.
