import { motion } from 'framer-motion'

export default function GameOver({ score, wave, bestScore, onRestart, onMenu }) {
  const isNewBest = score > 0 && score >= bestScore

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full h-full flex items-center justify-center bg-[#02020a]/95 relative"
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-pink-500/10 blur-[120px]" />
      </div>

      <div className="relative z-10 text-center font-mono px-6">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          <h2 className="text-5xl font-black tracking-tighter text-white mb-1">
            GAME
          </h2>
          <h2 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 mb-8">
            OVER
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3 mb-10"
        >
          <div>
            <div className="text-[10px] tracking-[0.4em] text-white/30 uppercase mb-1">Final Score</div>
            <div className="text-4xl font-bold text-white tabular-nums">
              {String(score).padStart(6, '0')}
            </div>
          </div>

          <div className="flex gap-8 justify-center text-sm">
            <div>
              <div className="text-white/30 text-[10px] tracking-widest uppercase">Wave</div>
              <div className="text-purple-300 font-bold">{wave}</div>
            </div>
            <div>
              <div className="text-white/30 text-[10px] tracking-widest uppercase">Best</div>
              <div className={`font-bold ${isNewBest ? 'text-yellow-400' : 'text-white/50'}`}>
                {String(bestScore).padStart(6, '0')}
              </div>
            </div>
          </div>

          {isNewBest && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.6, type: 'spring' }}
              className="text-yellow-400 text-xs tracking-[0.4em] uppercase"
            >
              ★ New Best! ★
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <button
            onClick={onRestart}
            className="px-10 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold text-sm tracking-widest uppercase hover:opacity-90 transition-all hover:scale-105 active:scale-95"
          >
            Play Again
          </button>
          <button
            onClick={onMenu}
            className="px-10 py-3.5 rounded-full border border-white/15 text-white/60 font-bold text-sm tracking-widest uppercase hover:border-white/40 hover:text-white transition-all"
          >
            Menu
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}
