"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Preloader({
  children,
}: {
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const startedRef = useRef(false);
  const finishedRef = useRef(false);

  const finishPreloader = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setVisible(false);
  }, []);

  useEffect(() => {
    document.body.style.overflow = visible ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      finishPreloader();
      return;
    }

    // Prevent React Strict Mode's development effect replay from restarting the video.
    if (startedRef.current) return;
    startedRef.current = true;

    const fallbackTimer = window.setTimeout(finishPreloader, 10000);
    const video = videoRef.current;

    if (!video) {
      finishPreloader();
      return () => window.clearTimeout(fallbackTimer);
    }

    // Start playback exactly once. Do not combine autoPlay with video.play().
    video.loop = false;
    video.currentTime = 0;

    void video.play().catch(() => {
      finishPreloader();
    });

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, [finishPreloader]);

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeInOut" }}
            className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden bg-black"
            role="status"
            aria-label="ORRAVELLE is loading"
          >
            <video
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              loop={false}
              onEnded={finishPreloader}
              onError={finishPreloader}
              className="h-full w-full object-contain"
              aria-hidden="true"
            >
              <source src="/preloader.mp4" type="video/mp4" />
            </video>
          </motion.div>
        )}
      </AnimatePresence>

      {children}
    </>
  );
}
