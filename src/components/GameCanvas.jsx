import { useEffect, useRef, useCallback } from 'react'
import {
  makeStar, makePlayer, makePlayerBullet, makeEnemyBullet,
  burst, smallSpark, makePowerup, buildWave,
} from '../game/entities'
import {
  drawBg, drawStars, drawGrid, drawPlayer, drawEnemy,
  drawBullets, drawParticles, drawPowerups, applyShake,
} from '../game/render'
import { sounds } from '../game/sounds'

const POWERUP_DROP_CHANCE = 0.18

function rect(a, b) {
  return (
    a.x - (a.w ?? a.r ?? 6) / 2 < b.x + (b.w ?? b.r ?? 6) / 2 &&
    a.x + (a.w ?? a.r ?? 6) / 2 > b.x - (b.w ?? b.r ?? 6) / 2 &&
    a.y - (a.h ?? a.r ?? 6) / 2 < b.y + (b.h ?? b.r ?? 6) / 2 &&
    a.y + (a.h ?? a.r ?? 6) / 2 > b.y - (b.h ?? b.r ?? 6) / 2
  )
}

export default function GameCanvas({ onScoreChange, onLivesChange, onWaveChange, onGameOver }) {
  const canvasRef = useRef(null)
  const stateRef = useRef(null)
  const rafRef = useRef(null)
  const lastTimeRef = useRef(0)

  const initState = useCallback((W, H) => {
    const player = makePlayer(W, H)
    const stars = Array.from({ length: 120 }, () => makeStar(W, H))
    const enemies = buildWave(1, W)
    stateRef.current = {
      player, stars, enemies,
      playerBullets: [], enemyBullets: [], particles: [], powerups: [],
      wave: 1, time: 0, shake: 0, mouseX: W / 2,
      W, H,
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const W = window.innerWidth
    const H = window.innerHeight
    canvas.width = W
    canvas.height = H
    initState(W, H)

    const onResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      if (stateRef.current) {
        stateRef.current.W = canvas.width
        stateRef.current.H = canvas.height
      }
    }
    window.addEventListener('resize', onResize)

    // Mouse / touch
    const onMouseMove = e => {
      if (stateRef.current) stateRef.current.mouseX = e.clientX
    }
    const onTouch = e => {
      if (stateRef.current) stateRef.current.mouseX = e.touches[0].clientX
    }
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('touchmove', onTouch, { passive: true })

    // Keyboard
    const keys = {}
    const onKey = e => { keys[e.code] = e.type === 'keydown' }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)

    // ── Game loop ───────────────────────────────────────────────────────────

    const loop = (timestamp) => {
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05)
      lastTimeRef.current = timestamp

      const s = stateRef.current
      if (!s) { rafRef.current = requestAnimationFrame(loop); return }

      const { player, W, H } = s
      s.time += dt
      s.shake = Math.max(0, s.shake - dt * 4)

      // ── keyboard movement ─────────────────────────────────────────────────
      if (keys['ArrowLeft'] || keys['KeyA']) s.mouseX -= player.speed * dt
      if (keys['ArrowRight'] || keys['KeyD']) s.mouseX += player.speed * dt
      s.mouseX = Math.max(player.w, Math.min(W - player.w, s.mouseX))

      // ── Move player ───────────────────────────────────────────────────────
      const targetX = s.mouseX
      player.x += (targetX - player.x) * 12 * dt
      player.x = Math.max(player.w, Math.min(W - player.w, player.x))
      player.invincible = Math.max(0, player.invincible - dt)
      player.shield = Math.max(0, player.shield - dt)
      player.tripleShot = Math.max(0, player.tripleShot - dt)

      // ── Auto-shoot ────────────────────────────────────────────────────────
      player.shootCooldown -= dt
      if (player.shootCooldown <= 0) {
        player.shootCooldown = player.shootRate
        if (player.tripleShot > 0) {
          s.playerBullets.push(
            makePlayerBullet(player.x, player.y - player.h / 2),
            makePlayerBullet(player.x, player.y - player.h / 2, -140),
            makePlayerBullet(player.x, player.y - player.h / 2, 140),
          )
        } else {
          s.playerBullets.push(makePlayerBullet(player.x, player.y - player.h / 2))
        }
        sounds.shoot()
      }

      // ── Move stars ───────────────────────────────────────────────────────
      s.stars.forEach(star => {
        star.y += star.speed * dt
        if (star.y > H) { star.y = 0; star.x = Math.random() * W }
      })

      // ── Move player bullets ───────────────────────────────────────────────
      s.playerBullets.forEach(b => { b.x += b.dx * dt; b.y += b.dy * dt })
      s.playerBullets = s.playerBullets.filter(b => b.y > -20 && b.x > -20 && b.x < W + 20)

      // ── Move enemy bullets ────────────────────────────────────────────────
      s.enemyBullets.forEach(b => { b.x += b.dx * dt; b.y += b.dy * dt })
      s.enemyBullets = s.enemyBullets.filter(b => b.y < H + 20 && b.x > -20 && b.x < W + 20)

      // ── Move enemies ──────────────────────────────────────────────────────
      s.enemies.forEach(e => {
        e.y += e.speed * dt
        if (e.type === 'weaver') {
          e.x = e.startX + Math.sin(s.time * e.frequency + e.phase) * e.amplitude
        }
        e.hitFlash = Math.max(0, e.hitFlash - dt * 8)

        if (e.shootChance && e.shootTimer !== undefined) {
          e.shootTimer -= dt
          if (e.shootTimer <= 0) {
            e.shootTimer = e.shootRate * (0.7 + Math.random() * 0.6)
            s.enemyBullets.push(makeEnemyBullet(e.x, e.y, player.x, player.y))
          }
        }
      })

      // ── Player bullet vs enemy ────────────────────────────────────────────
      const bulletsToRemove = new Set()
      const enemiesToRemove = new Set()
      s.playerBullets.forEach((b, bi) => {
        s.enemies.forEach((e, ei) => {
          if (bulletsToRemove.has(bi) || enemiesToRemove.has(ei)) return
          if (rect(b, e)) {
            bulletsToRemove.add(bi)
            e.hp--
            e.hitFlash = 1
            s.particles.push(...smallSpark(e.x, e.y, e.color))
            sounds.hit()
            if (e.hp <= 0) {
              enemiesToRemove.add(ei)
              s.particles.push(...burst(e.x, e.y, e.color, 18, 200))
              sounds.explode()
              s.shake = Math.min(s.shake + 0.3, 1)
              player.score += e.score
              onScoreChange(player.score)
              if (Math.random() < POWERUP_DROP_CHANCE) {
                s.powerups.push(makePowerup(e.x, e.y))
              }
            }
          }
        })
      })
      s.playerBullets = s.playerBullets.filter((_, i) => !bulletsToRemove.has(i))
      s.enemies = s.enemies.filter((_, i) => !enemiesToRemove.has(i))

      // ── Enemy bullet vs player ────────────────────────────────────────────
      if (player.invincible <= 0) {
        s.enemyBullets = s.enemyBullets.filter(b => {
          if (rect(b, { ...player, w: player.w * 0.8, h: player.h * 0.8 })) {
            if (player.shield > 0) {
              player.shield = 0
              s.particles.push(...burst(player.x, player.y, '#22d3ee', 12, 150))
              sounds.hit()
            } else {
              player.lives--
              player.invincible = 1.8
              s.shake = Math.min(s.shake + 0.8, 1.5)
              s.particles.push(...burst(player.x, player.y, '#00ffcc', 16, 180))
              sounds.death()
              onLivesChange(player.lives)
              if (player.lives <= 0) { sounds.gameover(); onGameOver(player.score); return true }
            }
            return false
          }
          return true
        })
      }

      // ── Enemy vs player (collision) ───────────────────────────────────────
      if (player.invincible <= 0) {
        s.enemies = s.enemies.filter(e => {
          if (e.y > H - 30 || rect(e, { ...player, w: player.w * 0.7, h: player.h * 0.7 })) {
            if (player.shield > 0) {
              player.shield = 0
            } else {
              player.lives--
              player.invincible = 1.8
              s.shake += 0.8
              sounds.death()
              onLivesChange(player.lives)
              if (player.lives <= 0) { sounds.gameover(); onGameOver(player.score); return false }
            }
            s.particles.push(...burst(e.x, e.y, e.color, 20, 220))
            sounds.explode()
            return false
          }
          return true
        })
      }

      // ── Power-up collection ───────────────────────────────────────────────
      s.powerups = s.powerups.filter(p => {
        p.y += p.vy * dt
        p.life -= dt
        if (p.life <= 0 || p.y > H + 20) return false
        if (rect({ ...p, w: p.r * 2, h: p.r * 2 }, player)) {
          sounds.powerup()
          if (p.type === 'triple') player.tripleShot = 8
          if (p.type === 'shield') player.shield = 8
          if (p.type === 'life') { player.lives = Math.min(player.lives + 1, 5); onLivesChange(player.lives) }
          s.particles.push(...burst(p.x, p.y, p.color, 14, 160))
          return false
        }
        return true
      })

      // ── Particles ────────────────────────────────────────────────────────
      s.particles.forEach(p => {
        p.x += p.vx * dt; p.y += p.vy * dt
        p.vy += 80 * dt // slight gravity
        p.life -= p.decay * dt
      })
      s.particles = s.particles.filter(p => p.life > 0)

      // ── Next wave ────────────────────────────────────────────────────────
      if (s.enemies.length === 0) {
        s.wave++
        onWaveChange(s.wave)
        sounds.levelup()
        s.enemies = buildWave(s.wave, W)
        s.enemyBullets = []
      }

      // ── Render ───────────────────────────────────────────────────────────
      const ctx = canvas.getContext('2d')
      ctx.save()
      applyShake(ctx, s.shake)

      drawBg(ctx, W, H)
      drawGrid(ctx, W, H, s.time)
      drawStars(ctx, s.stars)
      drawParticles(ctx, s.particles)
      drawPowerups(ctx, s.powerups, s.time)
      drawBullets(ctx, [...s.playerBullets, ...s.enemyBullets])
      s.enemies.forEach(e => drawEnemy(ctx, e))
      drawPlayer(ctx, player, s.time)

      ctx.restore()
      rafRef.current = requestAnimationFrame(loop)
    }

    lastTimeRef.current = performance.now()
    rafRef.current = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    }
  }, [initState, onScoreChange, onLivesChange, onWaveChange, onGameOver])

  return <canvas ref={canvasRef} className="absolute inset-0 cursor-none" />
}
