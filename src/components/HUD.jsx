import { motion, AnimatePresence } from 'framer-motion'

export default function HUD({ score, lives, wave, prevScore }) {
  const scoreChanged = score !== prevScore

  return (
    <div className="fixed inset-0 pointer-events-none select-none font-mono">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-start justify-between px-6 pt-5">
        {/* Score */}
        <div>
          <div className="text-[10px] tracking-[0.4em] text-cyan-400/40 uppercase mb-0.5">Score</div>
          <motion.div
            key={score}
            initial={{ scale: 1.3, color: '#00ffcc' }}
            animate={{ scale: 1, color: '#ffffff' }}
            transition={{ duration: 0.3 }}
            className="text-2xl font-bold text-white tabular-nums"
          >
            {String(score).padStart(6, '0')}
          </motion.div>
        </div>

        {/* Wave */}
        <div className="text-center">
          <div className="text-[10px] tracking-[0.4em] text-purple-400/40 uppercase mb-0.5">Wave</div>
          <AnimatePresence mode="wait">
            <motion.div
              key={wave}
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="text-2xl font-bold text-purple-300"
            >
              {wave}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Lives */}
        <div className="text-right">
          <div className="text-[10px] tracking-[0.4em] text-pink-400/40 uppercase mb-1">Lives</div>
          <div className="flex gap-1.5 justify-end">
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.span
                key={i}
                animate={{ scale: i < lives ? 1 : 0.4, opacity: i < lives ? 1 : 0.2 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="text-lg"
                style={{ color: '#f472b6', textShadow: i < lives ? '0 0 8px #f472b6' : 'none' }}
              >
                ♥
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      {/* Controls hint (bottom) */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.3em] text-white/15 uppercase">
        Move mouse · Arrow keys
      </div>
    </div>
  )
}
