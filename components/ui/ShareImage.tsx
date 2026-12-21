"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { canvasToBlob } from "@/lib/share/draw";
import { playChime } from "@/lib/sound";

/**
 * “Share as image” button: draws the result on a canvas, shows a preview, then
 * hands the file to the phone's share sheet (IG, LINE, Facebook…) or saves it.
 */
export default function ShareImage({
  build,
  fileName,
  text,
  label = "แชร์ผลเป็นรูป",
  className = "btn-ghost rounded-full px-6 py-3",
}: {
  build: () => Promise<HTMLCanvasElement>;
  fileName: string;
  text: string;
  label?: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [img, setImg] = useState<{ url: string; file: File } | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => () => (img ? URL.revokeObjectURL(img.url) : undefined), [img]);

  const open = async () => {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const canvas = await build();
      const blob = await canvasToBlob(canvas);
      const file = new File([blob], `${fileName}.jpg`, { type: "image/jpeg" });
      setImg({ url: URL.createObjectURL(blob), file });
      playChime(659.25);
    } catch (e) {
      console.error(e);
      setError("สร้างรูปไม่สำเร็จ ลองใหม่อีกครั้ง");
    } finally {
      setBusy(false);
    }
  };

  const canShareFile = typeof navigator !== "undefined" && !!img && !!navigator.canShare?.({ files: [img.file] });

  const share = async () => {
    if (!img) return;
    try {
      await navigator.share({ files: [img.file], text: `${text} ${location.origin}` });
      setNote("แชร์แล้ว ✓");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote("แชร์ไม่สำเร็จ ลองกดบันทึกรูปแทน");
    }
  };

  return (
    <>
      <button type="button" onClick={open} disabled={busy} className={className}>
        <span className="inline-flex items-center justify-center gap-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <circle cx="9" cy="10" r="2" />
            <path d="m21 16-5-5-9 9" />
          </svg>
          {busy ? "กำลังสร้างรูป…" : label}
        </span>
      </button>
      {error && <p className="mt-2 w-full text-center text-sm text-rose-300">{error}</p>}
      {img &&
        createPortal(
          <AnimatePresence>
            {(
              <motion.div
                key="share"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
                onClick={() => setImg(null)}
                role="dialog"
                aria-modal
                aria-label="รูปผลดูดวงสำหรับแชร์"
              >
                <motion.div
                  initial={{ scale: 0.92, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex max-h-full w-full max-w-md flex-col items-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="รูปผลดูดวง" className="max-h-[68vh] w-auto rounded-xl shadow-[0_20px_60px_rgba(0,0,0,.8)]" />
                  <p className="mt-2 text-center text-xs text-violet-200/60">บนมือถือ กดค้างที่รูปเพื่อบันทึกได้เช่นกัน</p>
                  <div className="mt-3 flex w-full flex-wrap justify-center gap-2">
                    {canShareFile && (
                      <button type="button" onClick={share} className="btn-gold flex-1 rounded-full px-5 py-3">
                        แชร์รูปนี้
                      </button>
                    )}
                    <a href={img.url} download={img.file.name} className={`${canShareFile ? "btn-ghost" : "btn-gold"} flex-1 rounded-full px-5 py-3 text-center`}>
                      บันทึกรูป
                    </a>
                    <button type="button" onClick={() => setImg(null)} className="btn-ghost rounded-full px-5 py-3">
                      ปิด
                    </button>
                  </div>
                  {note && <p className="mt-2 text-sm text-gold-100">{note}</p>}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
