"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { STAGE } from "@/lib/bouquet/layout";
import type { Sprite } from "@/types/bouquet";

type BouquetPreviewProps = {
  sprites: Sprite[];
  /** Text alternative for the whole composition. */
  description: string;
  selectedId?: number | null;
  onSelect?: (id: number | null) => void;
  /** Called once per drag, with the offset in stage units. */
  onMove?: (id: number, dx: number, dy: number) => void;
  className?: string;
};

const DRAG_THRESHOLD = 6;
/** Distance of one arrow key press, in stage units. */
const KEY_STEP = 20;
const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Draws the composition as positioned layers. Pieces can be picked and moved
 * by dragging or with the keyboard: they share one tab stop, arrows walk
 * through them, Enter picks one and then arrows move it.
 */
export function BouquetPreview({ sprites, description, selectedId = null, onSelect, onMove, className = "" }: BouquetPreviewProps) {
  const stage = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const [drag, setDrag] = useState<{ id: number; dx: number; dy: number } | null>(null);
  const [focusedId, setFocusedId] = useState<number | null>(null);
  const [failed, setFailed] = useState<string[]>([]);

  const offset = (event: PointerEvent) => {
    const start = gesture.current;
    const unit = STAGE.width / (stage.current?.getBoundingClientRect().width || STAGE.width);
    return start ? { dx: (event.clientX - start.x) * unit, dy: (event.clientY - start.y) * unit } : { dx: 0, dy: 0 };
  };

  const pieceHandlers = (id: number, fixed = false) => ({
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      gesture.current = { id, x: event.clientX, y: event.clientY, moved: false };
      // On touch, only a selected piece can be dragged: scrolling comes first.
      if (event.pointerType === "mouse" || selectedId === id) event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const start = gesture.current;
      if (fixed || !start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
      if (!start.moved && Math.hypot(event.clientX - start.x, event.clientY - start.y) < DRAG_THRESHOLD) return;
      start.moved = true;
      setDrag({ id, ...offset(event) });
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      const start = gesture.current;
      if (start?.moved) {
        const { dx, dy } = offset(event);
        onMove?.(id, dx, dy);
        onSelect?.(id);
      } else if (start) {
        onSelect?.(selectedId === id ? null : id);
      }
      gesture.current = null;
      setDrag(null);
    },
    onPointerCancel: () => {
      gesture.current = null;
      setDrag(null);
    },
  });

  // Stable DOM order: changing depth only changes z-index, so focus is kept
  // and no layer fades in again.
  const layers = sprites.map((sprite, depth) => ({ sprite, depth })).sort((a, b) => (a.sprite.itemId ?? 0) - (b.sprite.itemId ?? 0));
  const ids = layers.flatMap(({ sprite }) => sprite.itemId ?? []);
  const tabStop = ids.find((id) => id === (selectedId ?? focusedId)) ?? ids[0];

  const onKeyDown = (id: number) => (event: KeyboardEvent<HTMLDivElement>) => {
    const arrow = arrows[event.key];
    if (event.key === "Enter" || event.key === " ") onSelect?.(selectedId === id ? null : id);
    else if (event.key === "Escape" && selectedId !== null) onSelect?.(null);
    else if (arrow && selectedId === id) onMove?.(id, arrow[0] * KEY_STEP, arrow[1] * KEY_STEP);
    else if (arrow) {
      const next = ids[(ids.indexOf(id) + arrow[0] + arrow[1] + ids.length) % ids.length];
      stage.current?.querySelector<HTMLElement>(`[data-item="${next}"]`)?.focus();
    } else return;
    event.preventDefault();
  };

  return (
    <div
      className={`bouquet-stage relative isolate overflow-hidden ${className}`}
      ref={stage}
      role={onSelect && "group"}
      aria-label={onSelect && "Piezas del ramo. Con el teclado: flechas para recorrerlas, Enter para elegir una y flechas para moverla."}
    >
      <p role="img" aria-label={description} className="absolute inset-0" />
      {layers.map(({ sprite, depth }) => {
        const { asset, itemId } = sprite;
        const interactive = itemId !== undefined && onSelect !== undefined;
        const moving = drag !== null && drag.id === itemId;
        const x = sprite.x + (moving ? drag.dx : 0);
        const y = sprite.y + (moving ? drag.dy : 0);
        const missing = !asset.src || failed.includes(asset.src);
        return (
          <div
            key={sprite.key}
            aria-hidden={!interactive || undefined}
            data-role={sprite.role}
            data-selected={(interactive && selectedId === itemId) || undefined}
            data-moving={moving || undefined}
            className={`bouquet-sprite ${interactive ? (sprite.fixed ? "cursor-pointer" : "cursor-grab active:cursor-grabbing") : "pointer-events-none"}`}
            style={{
              zIndex: depth,
              width: `${(sprite.width / STAGE.width) * 100}cqw`,
              height: `${(sprite.height / STAGE.width) * 100}cqw`,
              transform: `translate(${(x / STAGE.width) * 100}cqw, ${(y / STAGE.width) * 100}cqw) translate(-50%, -50%) rotate(${sprite.rotation}deg)`,
              touchAction: interactive && !sprite.fixed && selectedId === itemId ? "none" : undefined,
            }}
            {...(interactive
              ? {
                  role: "button",
                  "data-item": itemId,
                  "aria-label": sprite.label,
                  "aria-pressed": selectedId === itemId,
                  tabIndex: itemId === tabStop ? 0 : -1,
                  onFocus: () => setFocusedId(itemId),
                  onKeyDown: onKeyDown(itemId),
                  ...pieceHandlers(itemId, sprite.fixed),
                }
              : {})}
          >
            {missing ? (
              <span className="flex size-full items-center justify-center border border-dashed border-line-control bg-linen/80 p-1 text-center text-[0.625rem] leading-tight text-ink-soft">
                {sprite.label}: imagen pendiente
              </span>
            ) : (
              // Already sized and compressed; the PNG export reuses the same files.
              <Image
                src={asset.src!}
                alt=""
                width={asset.width}
                height={asset.height}
                unoptimized
                loading="eager"
                draggable={false}
                onError={() => setFailed((list) => [...list, asset.src!])}
                className="size-full select-none"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
