# Armá tu ramo: estado del MVP

Auditoría del 31/12/2026 sobre el build de producción.

**Conclusión:** el software del MVP está completo. No se puede publicar todavía: faltan precios,
fotos definitivas y la medida de la tarjeta. Falta también una prueba en teléfonos reales.

## Estado por funcionalidad

| Funcionalidad | Estado | Detalle |
| --- | --- | --- |
| Selección, eliminación y cantidades | Completa | Hasta 24 piezas en la vista previa y 2 Pascal |
| Variantes de color | Completa | Cuatro tulipanes. El resto tiene un solo color con foto |
| Composición automática | Completa | Las piezas conservan su lugar relativo; ver "Estabilidad" |
| Movimiento individual | Completa | Mouse, táctil emulado y teclado. Estaba defectuosa |
| Deshacer y rehacer | Completa | 50 pasos. El texto de la tarjeta no forma parte del historial |
| Envoltorios y lazos | Parcial | Funciona; faltan costos y fotos. Hay un solo lazo |
| Complementos y amigurumis | Parcial | Funciona; solo está Pascal |
| Dedicatoria con costo adicional | Parcial | El texto y la suma funcionan; falta el costo |
| Impresión de la dedicatoria | Parcial | Probada con una medida de ejemplo; oculta hasta tener la real |
| Precios e importes pendientes | Completa | Lo que no tiene precio figura "a confirmar" y no se suma |
| Persistencia al recargar | Completa | Estaba defectuosa |
| Exportación PNG | Completa | 2000 × 2500 px, igual a la vista previa |
| Resumen final | Completa | |
| Copiado y consulta a Instagram | Completa | Copia el mensaje y abre el chat; no envía nada |
| Navegación desde el sitio | Completa | Menú, inicio y catálogo |
| Mobile | Parcial | Probada con emulación. Falta en teléfonos reales |
| Accesibilidad | Completa | axe WCAG 2.2 AA sin errores. Falta una prueba con lector de pantalla |
| Rendimiento | Completa | Lighthouse mobile 99, LCP 1,9 s, CLS 0 |

## Defectos encontrados y corregidos

| # | Defecto | Corrección |
| --- | --- | --- |
| 1 | Al soltar una flor quedaba hasta 58 px lejos del puntero y se corría todo el ramo | Cae donde se suelta y las demás no se mueven |
| 2 | Se perdía el último cambio al recargar enseguida | Se guarda en el momento |
| 3 | No se guardaban papel ni cinta si todavía no había flores | Cuentan como avance |
| 4 | Si el navegador bloqueaba la copia no se avisaba | Indica cómo copiar el mensaje a mano |
| 5 | Con teclado se perdía el foco al elegir un ramo o llegar a cero | El foco se conserva |
| 6 | No se podía elegir ni mover una pieza con teclado | Flechas, Enter y Escape |
| 7 | "Reordenar" repetido sumaba pasos de deshacer sin efecto | Los pasos sin cambios no se registran |
| 8 | Ramos chicos hundidos en el papel y descentrados; ocho girasoles formaban una columna | Se centran, suben a la abertura y se abren a lo ancho |
| 9 | La tarjeta flotaba lejos del ramo | Se apoya junto al nudo |
| 10 | Precio y botón bajo el pliegue en 1440 × 900 | Siempre a la vista junto al ramo |
| 11 | En celular, "Consultar mi ramo" quedaba muy abajo | Queda fijo al pie mientras se lee el resumen |
| 12 | La vista previa ocupaba demasiado en celular | Es más baja y el aviso no queda fijo |
| 13 | El girasol tenía un agujero en un pétalo | Retocado |

## Limitaciones conocidas

- **Estabilidad:** al sumar una flor las demás conservan su lugar relativo, pero la vista se aleja
  de a poco. A 1440 px el corrimiento máximo fue de 56 px y con más de 13 piezas, de 16 px.
- En celular, el total del resumen se ve al bajar por la lista; el botón está siempre visible.
- El navegador interno de Instagram puede bloquear la descarga del PNG. Hay que probarlo.
- El ramo se guarda solo en el dispositivo donde se armó.

## Pruebas

| Prueba | Resultado |
| --- | --- |
| Unitarias: motor, precios, historial, guardado, textos | 45 de 45 |
| Recorrido completo en Chrome, escritorio | 15 de 15 |
| Arrastre, táctil, teclado, foco, recarga, colores, límite | Sin fallos |
| Accesibilidad y desborde en 360, 390, 768 y 1440 px, seis pantallas cada una | Sin errores |
| Accesos, sitemap e indexación con el interruptor activado | Sin fallos |
| Dedicatoria impresa a 90 × 90 mm | Una página, medida exacta |
| 51 páginas del sitio | Cargan bien |
| ESLint, TypeScript y build | Sin errores |

No se probó en Safari, Firefox, teléfonos físicos ni con lector de pantalla. Lighthouse marca 69
en SEO porque la página tiene `noindex` a propósito.

## Checklist de lanzamiento

El detalle de cada pedido a Tita está en [`bouquet-assets.md`](bouquet-assets.md).

**Bloquea la publicación**

- [ ] Precios unitarios confirmados, incluida la florcita blanca
- [ ] Costo del papel kraft, de la cinta y de la tarjeta, o "incluido"
- [ ] Fotos reales del papel kraft, las cintas y la tarjeta, en lugar de los dibujos
- [ ] Tita aprueba cómo se ven las flores y sus tamaños relativos
- [ ] Prueba en un iPhone y un Android: armar, arrastrar, descargar y consultar
- [ ] La misma prueba desde el navegador interno de Instagram

**Puede sumarse después**

- [ ] Fotos propias de cada flor
- [ ] Medida de la tarjeta, para habilitar la impresión
- [ ] Más colores de flores y complementos
- [ ] Estilos redondo y silvestre

**El día del lanzamiento**

- [ ] Cargar precios e imágenes en `src/data/bouquet.ts`
- [ ] Poner `bouquetBuilderPublished` en `true`
- [ ] Correr `npm test`, `npm run lint` y `npm run build`
- [ ] Publicar y revisar menú, catálogo, sitemap y una consulta real
