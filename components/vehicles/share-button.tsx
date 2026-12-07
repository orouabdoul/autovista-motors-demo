"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Mail, Share2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { useToast } from "@/components/providers/toast-provider";

/**
 * Partage : utilise la feuille de partage native quand elle existe
 * (mobile), sinon propose un menu de partage.
 */
export function ShareButton({ title, text, path }: { title: string; text: string; path: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { notify } = useToast();

  const url = () => `${window.location.origin}${path}`;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function onShare() {
    if (typeof navigator !== "undefined" && "share" in navigator && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, text, url: url() });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    setOpen((o) => !o);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      notify({ title: "Lien copié", description: "Collez-le dans un message ou un e-mail." });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify({ title: "Copie impossible", description: url(), tone: "warning" });
    }
    setOpen(false);
  }

  const item = "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-ivory";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={onShare}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-graphite/20 px-4 text-sm font-semibold text-graphite transition-colors hover:border-graphite"
      >
        {copied ? <Check size={17} aria-hidden /> : <Share2 size={17} aria-hidden />}
        Partager
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-30 mt-2 w-64 rounded-lg bg-white p-1.5 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.35)] ring-1 ring-graphite/10"
          >
            <button type="button" role="menuitem" className={item} onClick={copy}>
              <Copy size={17} className="text-steel" aria-hidden /> Copier le lien
            </button>
            <a
              role="menuitem"
              className={item}
              href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${typeof window !== "undefined" ? url() : path}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              <WhatsAppIcon className="h-[17px] w-[17px] text-[#1f7a4d]" /> Envoyer sur WhatsApp
            </a>
            <a
              role="menuitem"
              className={item}
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== "undefined" ? url() : path)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] text-steel" fill="currentColor" aria-hidden><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" /></svg> Partager sur Facebook
            </a>
            <a
              role="menuitem"
              className={item}
              href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\n${typeof window !== "undefined" ? url() : path}`)}`}
              onClick={() => setOpen(false)}
            >
              <Mail size={17} className="text-steel" aria-hidden /> Envoyer par e-mail
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
