"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

/** Registers the service worker, offers an install button, and shows an offline notice. */
export default function PwaManager() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const standalone = useSyncExternalStore(
    () => () => {},
    () => window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true,
    () => true,
  );
  const isIos = useSyncExternalStore(
    () => () => {},
    () => /iphone|ipad|ipod/i.test(navigator.userAgent),
    () => false,
  );

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setDeferred(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const canInstall = !standalone && !dismissed && (deferred !== null || isIos);

  const install = async () => {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
    } else if (isIos) {
      setIosHint(true);
    }
  };

  return (
    <>
      <AnimatePresence>
        {canInstall && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ delay: 1.5, type: "spring", stiffness: 160, damping: 20 }}
            className="glass gold-border fixed bottom-4 right-4 z-[45] flex items-center gap-3 rounded-2xl py-2.5 pl-3 pr-2 text-sm"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon-192.png" alt="" className="h-9 w-9 rounded-xl" />
            <div className="leading-tight">
              <div className="text-violet-50">ติดตั้งแอปดูดวง</div>
              <div className="text-[11px] text-violet-200/60">เปิดไวขึ้น ใช้ได้แม้ไม่มีเน็ต</div>
            </div>
            <button type="button" onClick={install} className="btn-gold rounded-full px-4 py-1.5 text-xs">
              ติดตั้ง
            </button>
            <button type="button" onClick={() => setDismissed(true)} className="px-1.5 text-violet-200/50 hover:text-violet-100" aria-label="ปิด">
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!online && (
          <motion.div
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            className="fixed left-1/2 top-3 z-[45] -translate-x-1/2 rounded-full border border-gold-300/30 bg-[#1a0b3d]/90 px-4 py-1.5 text-xs text-gold-100 backdrop-blur"
          >
            ☾ ออฟไลน์อยู่ · ยังดูดวงได้ตามปกติ
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {iosHint && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIosHint(false)}
          >
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              className="glass gold-border w-full max-w-sm rounded-3xl p-6 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="font-charm text-3xl text-gold">ติดตั้งบน iPhone / iPad</div>
              <ol className="mt-4 space-y-2 text-left text-violet-100/85">
                <li>1. แตะปุ่ม <b className="text-gold-200">แชร์</b> (สี่เหลี่ยมมีลูกศรชี้ขึ้น) ใน Safari</li>
                <li>2. เลือก <b className="text-gold-200">เพิ่มไปยังหน้าจอโฮม</b></li>
                <li>3. แตะ <b className="text-gold-200">เพิ่ม</b> ไอคอนดูดวงจะอยู่บนหน้าจอทันที</li>
              </ol>
              <button type="button" onClick={() => setIosHint(false)} className="btn-gold mt-6 rounded-full px-8 py-2.5">
                เข้าใจแล้ว
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
