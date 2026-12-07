"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { VehicleImage } from "@/lib/types";

const variants = {
  enter: (dir: number) => ({ x: dir > 0 ? "8%" : "-8%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? "-8%" : "8%", opacity: 0 }),
};

function Stage({
  large,
  images,
  index,
  direction,
  go,
  onDragEnd,
}: {
  large?: boolean;
  images: VehicleImage[];
  index: number;
  direction: number;
  go: (delta: number) => void;
  onDragEnd: (e: unknown, info: PanInfo) => void;
}) {
  const count = images.length;
  return (
    <div
      className={`relative overflow-hidden ${large ? "h-full w-full" : "aspect-[3/2] rounded-lg bg-anthracite"}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={index}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          drag={count > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={onDragEnd}
          className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        >
          <Image
            src={images[index].src}
            alt={images[index].alt}
            fill
            preload={index === 0 && !large}
            quality={80}
            draggable={false}
            sizes={large ? "100vw" : "(min-width: 1024px) 60vw, 100vw"}
            className={large ? "object-contain" : "object-cover"}
          />
        </motion.div>
      </AnimatePresence>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            className="absolute top-1/2 left-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-graphite/60 text-ivory backdrop-blur transition-colors hover:bg-graphite"
            aria-label="Photo précédente"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="absolute top-1/2 right-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-graphite/60 text-ivory backdrop-blur transition-colors hover:bg-graphite"
            aria-label="Photo suivante"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-graphite/60 to-transparent p-4 pt-12">
        <span className="num rounded-full bg-graphite/70 px-2.5 py-1 text-[12px] font-medium text-ivory backdrop-blur" aria-live="polite">
          {index + 1} / {count}
        </span>
        <span className="text-[11.5px] text-ivory/80">Photo d'illustration</span>
      </div>
    </div>
  );
}

/**
 * Galerie interactive : flèches, clavier, glisser au doigt, vignettes
 * et affichage plein écran.
 */
export function Gallery({ images, title, badge }: { images: VehicleImage[]; title: string; badge?: React.ReactNode }) {
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const [fullscreen, setFullscreen] = useState(false);
  const count = images.length;

  const go = useCallback(
    (delta: number) => setState(([i]) => [(i + delta + count) % count, delta]),
    [count],
  );
  const goTo = (i: number) => setState(([cur]) => [i, i > cur ? 1 : -1]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [fullscreen, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  return (
    <div>
      <div className="relative">
        <Stage images={images} index={index} direction={direction} go={go} onDragEnd={onDragEnd} />
        {badge && <div className="absolute top-4 left-4 flex gap-1.5">{badge}</div>}
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          className="absolute top-4 right-4 inline-flex h-10 items-center gap-2 rounded-full bg-graphite/60 px-3.5 text-[13px] font-medium text-ivory backdrop-blur transition-colors hover:bg-graphite"
          aria-label="Afficher la galerie en plein écran"
        >
          <Expand size={16} aria-hidden /> <span className="hidden sm:inline">Plein écran</span>
        </button>
      </div>

      {count > 1 && (
        <ul className="scrollbar-none mt-3 flex gap-3 overflow-x-auto" aria-label="Choisir une photo">
          {images.map((img, i) => (
            <li key={img.src} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Afficher la photo ${i + 1}`}
                aria-current={i === index}
                className={`relative block h-16 w-24 overflow-hidden rounded-md transition-all sm:h-20 sm:w-30 ${
                  i === index ? "ring-2 ring-copper ring-offset-2 ring-offset-ivory" : "opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={img.src} alt="" fill sizes="120px" quality={70} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {fullscreen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Photos : ${title}`}
            className="fixed inset-0 z-[90] flex flex-col bg-graphite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center justify-between px-4 py-3 text-ivory md:px-6">
              <p className="text-sm font-medium">{title}</p>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10"
                aria-label="Fermer le plein écran"
                autoFocus
              >
                <X size={22} />
              </button>
            </div>
            <div className="relative flex-1">
              <Stage large images={images} index={index} direction={direction} go={go} onDragEnd={onDragEnd} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
