"use client";

import { fileUrl } from "@/lib/format";
import type { InvitationData } from "@/lib/schema";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Img, Reveal } from "./parts";

export function Gallery({ photos, names }: { photos: InvitationData["gallery"]; names: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const move = useCallback((by: number) => setOpen((i) => (i === null ? i : (i + by + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open !== null && !el.open) el.showModal();
    if (open === null && el.open) el.close();
  }, [open]);

  return (
    <>
      <div className="gallery" data-count={Math.min(photos.length, 5)}>
        {photos.map((p, i) => (
          <Reveal key={p.path} from="scale" delay={(i % 3) * 0.08} className="gallery-cell">
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
              <Img photo={p} alt="" sizes="(min-width: 860px) 33vw, 50vw" />
            </button>
          </Reveal>
        ))}
      </div>
      <dialog ref={dialog} className="lightbox" aria-label="Photo viewer" onClose={() => setOpen(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
        <AnimatePresence mode="wait">
          {open !== null && (
            <motion.img key={photos[open].path} src={fileUrl(photos[open])} alt={`${names}, photo ${open + 1} of ${photos.length}`}
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
              drag={photos.length > 1 ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.5}
              onDragEnd={(_, info) => { if (info.offset.x < -70) move(1); else if (info.offset.x > 70) move(-1); }} />
          )}
        </AnimatePresence>
        <button type="button" className="lb-close" onClick={() => setOpen(null)} aria-label="Close"><X /></button>
        {photos.length > 1 && <>
          <button type="button" className="lb-prev" onClick={() => move(-1)} aria-label="Previous photo"><ChevronLeft /></button>
          <button type="button" className="lb-next" onClick={() => move(1)} aria-label="Next photo"><ChevronRight /></button>
        </>}
      </dialog>
    </>
  );
}
