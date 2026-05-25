import { useState, useCallback, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Menu from './components/Menu'
import GameCanvas from './components/GameCanvas'
import HUD from './components/HUD'
import GameOver from './components/GameOver'

const BEST_KEY = 'neonblaster_best'

export default function App() {
  const [screen, setScreen] = useState('menu') // menu | playing | gameover
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [wave, setWave] = useState(1)
  const [finalScore, setFinalScore] = useState(0)
  const [finalWave, setFinalWave] = useState(1)
  const [bestScore, setBestScore] = useState(() => Number(localStorage.getItem(BEST_KEY) ?? 0))
  const prevScoreRef = useRef(0)

  const startGame = useCallback(() => {
    setScore(0); setLives(3); setWave(1); prevScoreRef.current = 0
    setScreen('playing')
  }, [])

  const handleScoreChange = useCallback((s) => {
    prevScoreRef.current = score
    setScore(s)
  }, [score])

  const handleLivesChange = useCallback(setLives, [])
  const handleWaveChange = useCallback(setWave, [])

  const handleGameOver = useCallback((s) => {
    setFinalScore(s)
    setFinalWave(wave)
    const best = Math.max(s, bestScore)
    setBestScore(best)
    localStorage.setItem(BEST_KEY, best)
    setScreen('gameover')
  }, [wave, bestScore])

  return (
    <div className="w-full h-full relative">
      <AnimatePresence mode="wait">
        {screen === 'menu' && (
          <motion.div key="menu" className="w-full h-full absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
            <Menu bestScore={bestScore} onStart={startGame} />
          </motion.div>
        )}

        {screen === 'playing' && (
          <motion.div key="playing" className="w-full h-full absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <GameCanvas
              onScoreChange={handleScoreChange}
              onLivesChange={handleLivesChange}
              onWaveChange={handleWaveChange}
              onGameOver={handleGameOver}
            />
            <HUD score={score} lives={lives} wave={wave} prevScore={prevScoreRef.current} />
          </motion.div>
        )}

        {screen === 'gameover' && (
          <motion.div key="gameover" className="w-full h-full absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <GameOver
              score={finalScore}
              wave={finalWave}
              bestScore={bestScore}
              onRestart={startGame}
              onMenu={() => setScreen('menu')}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
