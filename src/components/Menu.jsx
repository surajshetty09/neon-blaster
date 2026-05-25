import { motion } from 'framer-motion'

export default function Menu({ bestScore, onStart }) {
  return (
    <div className="w-full h-full flex items-center justify-center bg-[#02020a] relative overflow-hidden">
      {/* BG orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full bg-cyan-500/8 blur-[100px]" />
        <div className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full bg-pink-500/8 blur-[100px]" />
      </div>

      <div className="relative z-10 text-center font-mono px-6">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="text-[10px] tracking-[0.5em] text-cyan-400/50 uppercase mb-3">
            Space Shooter
          </div>
          <h1 className="text-6xl md:text-7xl font-black tracking-tighter mb-1">
            <span className="text-white">NEON</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-400">
              BLASTER
            </span>
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 space-y-2 text-sm text-white/30"
        >
          <p>Dodge enemy fire · Collect power-ups</p>
          <p>Survive as many waves as you can</p>
        </motion.div>

        {bestScore > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-4 text-xs text-yellow-400/60 tracking-widest"
          >
            BEST: {String(bestScore).padStart(6, '0')}
          </motion.div>
        )}

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          onClick={onStart}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.96 }}
          className="mt-10 px-12 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold text-sm tracking-widest uppercase shadow-[0_0_40px_rgba(0,255,200,0.35)] hover:shadow-[0_0_60px_rgba(0,255,200,0.5)] transition-shadow"
        >
          Start Game
        </motion.button>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-8 grid grid-cols-3 gap-6 text-center text-[11px] text-white/25"
        >
          {[
            { icon: '◈', label: 'Shield', desc: 'Absorbs 1 hit' },
            { icon: '3×', label: 'Triple', desc: 'Spread shot' },
            { icon: '♥', label: 'Extra Life', desc: '+1 life' },
          ].map(p => (
            <div key={p.label}>
              <div className="text-lg text-cyan-300/40 mb-1">{p.icon}</div>
              <div className="tracking-widest uppercase text-[9px]">{p.label}</div>
              <div className="text-white/15">{p.desc}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
