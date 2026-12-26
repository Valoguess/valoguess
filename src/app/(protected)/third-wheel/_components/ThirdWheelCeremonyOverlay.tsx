"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ThirdWheelCeremonyOverlayProps {
  roundNumber: number;
  totalRounds: number;
  thirdWheelName: string;
  isMeThirdWheel: boolean;
}

export function ThirdWheelCeremonyOverlay({
  roundNumber,
  totalRounds,
  thirdWheelName,
  isMeThirdWheel,
}: ThirdWheelCeremonyOverlayProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const id = setTimeout(() => setVisible(false), 1450);
    return () => clearTimeout(id);
  }, [roundNumber, thirdWheelName]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => setVisible(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/55 backdrop-blur-[2px] cursor-pointer select-none px-4"
          aria-label="Skip round intro"
        >
          <motion.div
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-4 text-center"
          >
            <motion.div
              initial={{ rotate: -240, scale: 0.72 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-24 w-24 sm:h-28 sm:w-28"
            >
              <svg
                viewBox="0 0 120 120"
                className="h-full w-full drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="#23262B"
                  stroke="#E5A93C"
                  strokeWidth="6"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="42"
                  fill="none"
                  stroke="#E5A93C"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.7"
                />
                <line x1="60" y1="14" x2="60" y2="44" stroke="#E5A93C" strokeWidth="5" strokeLinecap="round" />
                <line x1="20" y1="83" x2="46" y2="68" stroke="#E5A93C" strokeWidth="5" strokeLinecap="round" />
                <line x1="100" y1="83" x2="74" y2="68" stroke="#E5A93C" strokeWidth="5" strokeLinecap="round" />
                <circle cx="60" cy="60" r="14" fill="#E5A93C" />
                <circle cx="60" cy="60" r="6" fill="#1D1E20" />
              </svg>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center gap-1"
            >
              <span className="font-mono text-xs font-bold text-[#E5A93C] tabular-nums tracking-wider">
                ROUND {roundNumber} OF {totalRounds}
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight text-[#FAF7F0]">
                {isMeThirdWheel
                  ? "You are the Third Wheel"
                  : `${thirdWheelName} is the Third Wheel`}
              </h2>
              <span className="text-xs font-medium text-[#CCC6B9] mt-0.5">
                {isMeThirdWheel
                  ? "Pick a secret agent and try to stump both guessers"
                  : "Get ready to deduce the secret agent"}
              </span>
            </motion.div>
          </motion.div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
