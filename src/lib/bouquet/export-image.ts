import { site } from "@/content/site";
import type { Sprite } from "@/types/bouquet";
import { STAGE } from "./layout";

/* Draws the same sprites as the live preview on a canvas and saves a PNG. */

const SCALE = 2;
const BACKGROUND = "#faf7f1";

const cache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = cache.get(src);
  if (cached) return cached;
  const pending = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      cache.delete(src);
      reject(new Error(`Could not load ${src}`));
    };
    image.src = src;
  });
  cache.set(src, pending);
  return pending;
}

function drawPlaceholder(context: CanvasRenderingContext2D, { width, height, label }: Sprite) {
  context.setLineDash([8, 8]);
  context.strokeStyle = "#928778";
  context.strokeRect(-width / 2, -height / 2, width, height);
  context.fillStyle = "#6f685f";
  context.font = "18px sans-serif";
  context.textAlign = "center";
  context.fillText(`${label} (imagen pendiente)`, 0, 0, width);
}

export async function renderBouquet(sprites: Sprite[], withLogo: boolean): Promise<Blob> {
  const images = new Map<string, HTMLImageElement>();
  const sources = new Set(sprites.flatMap(({ asset }) => (asset.src ? [asset.src] : [])));
  if (withLogo) sources.add(site.logo);
  await Promise.all([...sources].map(async (src) => images.set(src, await loadImage(src))));

  const canvas = document.createElement("canvas");
  canvas.width = STAGE.width * SCALE;
  canvas.height = STAGE.height * SCALE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.scale(SCALE, SCALE);
  context.imageSmoothingQuality = "high";
  context.fillStyle = BACKGROUND;
  context.fillRect(0, 0, STAGE.width, STAGE.height);

  for (const sprite of sprites) {
    context.save();
    context.translate(sprite.x, sprite.y);
    context.rotate((sprite.rotation * Math.PI) / 180);
    const image = sprite.asset.src ? images.get(sprite.asset.src) : undefined;
    if (image) {
      if (sprite.role === "piece" || sprite.role === "card") {
        context.shadowColor = "rgba(38, 35, 31, 0.32)";
        context.shadowBlur = 14 * SCALE;
        context.shadowOffsetY = 5 * SCALE;
      }
      context.drawImage(image, -sprite.width / 2, -sprite.height / 2, sprite.width, sprite.height);
    } else {
      drawPlaceholder(context, sprite);
    }
    context.restore();
  }

  const logo = withLogo ? images.get(site.logo) : undefined;
  if (logo) {
    const width = 110;
    const height = (width * logo.naturalHeight) / logo.naturalWidth;
    context.globalAlpha = 0.8;
    context.drawImage(logo, STAGE.width - width - 36, STAGE.height - height - 36, width, height);
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Export failed"))), "image/png"),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
