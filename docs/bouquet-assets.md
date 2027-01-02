# Armá tu ramo: recursos y definiciones pendientes

La página funciona, y está enlazada desde el sitio, con un aviso de "En preparación" hasta completar esta lista. Las imágenes actuales son
provisorias: los recortes salen de fotos reales del catálogo; el papel, las cintas, la tarjeta
y los tallos están dibujados y no son fotos de los materiales de Tita.

**Resumen de lo que falta:** 18 imágenes dibujadas para reemplazar por fotos (2 del papel kraft, 2 del tul, 12
cintas, tarjeta y tallo), 17 recortes provisorios para mejorar, 4 precios (florcita, papel
kraft, abejita y Snoopy sin corazón) y la medida de la tarjeta. El estado general está en
[`bouquet-mvp-report.md`](bouquet-mvp-report.md).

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
| `girasol` | Recorte de `girasoles-y-margaritas.jpg` | Foto propia: tiene un pétalo retocado y restos de otro |
| `rosa-roja` | Recorte de `hero-ramo.jpg` | Foto propia |
| `margarita` | Recorte de `ramo-margarita-1.jpg` | Foto propia de mayor resolución |
| `florcita-blanca` | Recorte de `hero-ramo.jpg` | Foto propia y nombre comercial |
| `tulipan-rojo`, `tulipan-blanco` | Recorte de `ramo-personalizado-2.jpg` | Foto propia, más derecha |
| `tulipan-amarillo` | Recorte de `ramo-girasol-y-tulipan-1.jpg` | Foto propia |
| `tulipan-celeste` | Recorte de `ramo-messi-1.jpg` | Foto propia |
| `lavanda` | Recorte de `ramo-personalizado-2.jpg` | Foto propia |
| `flor-shrek` | Recorte de `girasol-sonriente-1.jpg` | Foto propia |
| `pascal` | Recorte de `camaleon-pascal-1.jpg` | Foto sin la mano |
| `snoopy-corazon` | Recorte de `snoopy-corazon-3.jpg` | Foto propia |
| `snoopy` | Recorte de `snoopy-con-ramito-1.jpg`, solo la cabeza | Foto de cuerpo entero, sin corazón ni ramito |
| `abejita` | Recorte de `abejita-1.jpg` | Foto propia |
| `hombre-arana` | Recorte de `hombre-arana-2.jpg` | Foto propia |
| `hojas`, `hoja-tulipan` | Recortes; la segunda con el verde ajustado | Foto propia |
| `tallo` | Dibujado | Foto de un tallo recto |
| `papel-kraft-atras` / `-frente` | Dibujado | Foto del papel armado, en dos capas |
| `tul-blanco-atras` / `-frente` | Dibujado | Ídem, con transparencia parcial |
| `cinta-*` (12 colores) | Dibujadas; todas salen de la roja | Foto de la cinta atada, en cada color |
| `tarjeta` | Dibujada | Diseño real de la tarjeta |

En los papeles, el punto donde se atan los tallos va en x 50 %, y 74,4 % de la imagen. La
abertura del frente forma una V que empieza un 10 % más arriba de ese punto.

## Definiciones de Tita

- **Envoltorio:** el único papel es kraft, con una hoja blanca por dentro (confirmado); también hay tul blanco. La cinta puede ser de cualquier color: se ofrecen 12 y se
  agregan más en `ribbons`, dentro de `src/data/bouquet.ts`, con su imagen `cinta-<id>.webp`.
- **Descuento:** con 3 flores o más, $1.000 menos por cada flor (confirmado, `flowerDiscount`).
- **Precios unitarios:** confirmar girasol $11.000, tulipán $8.500, rosa $12.500, lavanda $3.000,
  margarita $7.000, Flor Shrek $14.000 y Pascal $14.000. Falta la florcita blanca.
- **Extras:** tul $1.000, cinta $1.000 y tarjeta $1.500 (confirmados). Falta el papel kraft: decir si está
  incluido (`price: 0`) o cuánto suma. Hoy figura "a confirmar".
- **Colores:** rosa y tulipán van en color a elección (confirmado); se ofrecen diez. Solo son fotos reales la
  rosa roja y los tulipanes rojo, blanco, amarillo y celeste: las demás están recoloreadas a partir de esas.
- **Estilos:** solo se ofrece el clásico. Redondo y silvestre están listos; se activan con
  `approved: true`.
- **Cantidad máxima:** 8 flores por ramo (confirmado, `maxFlowers`). El complemento no cuenta.
- **Tarjeta:** medida impresa y margen (`printSize`). Hasta tenerlos no aparece "Imprimir
  dedicatoria". Los límites de texto (180 caracteres, 6 renglones) son provisorios.
- **Tamaños:** confirmar las proporciones entre flores (`width`) y de los complementos.
- **Complementos:** Snoopy con o sin corazón, camaleón, abejita y Hombre Araña (confirmado). Van fijos en
  el centro, uno por ramo. Los precios salen del catálogo: confirmar que valgan para el tamaño del ramo.

## Para publicar

1. Reemplazar las imágenes y confirmar los precios.
2. Poner `bouquetBuilderPublished` en `true`. Eso quita el aviso y suma el sitemap y la indexación.
