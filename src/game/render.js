// ── helpers ──────────────────────────────────────────────────────────────────

function glow(ctx, color, blur = 18) {
  ctx.shadowColor = color
  ctx.shadowBlur = blur
}
function noGlow(ctx) { ctx.shadowBlur = 0 }

// ── Background ───────────────────────────────────────────────────────────────

export function drawBg(ctx, W, H) {
  ctx.fillStyle = '#02020a'
  ctx.fillRect(0, 0, W, H)
}

export function drawStars(ctx, stars) {
  stars.forEach(s => {
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255,255,255,${s.alpha})`
    ctx.fill()
  })
}

// ── Grid floor ───────────────────────────────────────────────────────────────

export function drawGrid(ctx, W, H, t) {
  const horizons = H
  const vp = { x: W / 2, y: horizons * 0.78 }
  const lines = 18
  const speed = 60
  const offset = (t * speed) % (H / lines)

  ctx.strokeStyle = 'rgba(0,255,200,0.04)'
  ctx.lineWidth = 0.8

  // horizontal
  for (let i = 0; i <= lines; i++) {
    const y = vp.y + (i / lines) * (H - vp.y) + offset - H / lines
    if (y > H || y < vp.y) continue
    const prog = (y - vp.y) / (H - vp.y)
    ctx.globalAlpha = prog * 0.5
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
  }
  // vertical
  for (let i = -lines; i <= lines * 2; i++) {
    const x = vp.x + (i / lines) * W * 1.5
    ctx.globalAlpha = 0.12
    ctx.beginPath(); ctx.moveTo(vp.x, vp.y); ctx.lineTo(x, H); ctx.stroke()
  }
  ctx.globalAlpha = 1
}

// ── Player ───────────────────────────────────────────────────────────────────

export function drawPlayer(ctx, p, t) {
  if (p.invincible > 0 && Math.floor(t * 12) % 2 === 0) return

  const { x, y, w, h } = p
  const color = p.shield > 0 ? '#22d3ee' : '#00ffcc'

  ctx.save()
  ctx.translate(x, y)

  // engine glow trail
  glow(ctx, color, 24)
  const tg = ctx.createLinearGradient(0, 0, 0, h * 1.5)
  tg.addColorStop(0, color + '88')
  tg.addColorStop(1, 'transparent')
  ctx.fillStyle = tg
  ctx.beginPath()
  ctx.moveTo(-w * 0.3, h * 0.4)
  ctx.lineTo(0, h * 1.6 + Math.sin(t * 20) * 4)
  ctx.lineTo(w * 0.3, h * 0.4)
  ctx.fill()

  // ship body
  glow(ctx, color, 20)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, -h / 2)
  ctx.lineTo(w / 2, h / 2)
  ctx.lineTo(w * 0.15, h * 0.25)
  ctx.lineTo(0, h * 0.35)
  ctx.lineTo(-w * 0.15, h * 0.25)
  ctx.lineTo(-w / 2, h / 2)
  ctx.closePath()
  ctx.fill()

  // cockpit
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.ellipse(0, -h * 0.1, w * 0.18, h * 0.2, 0, 0, Math.PI * 2)
  ctx.fill()

  // shield ring
  if (p.shield > 0) {
    ctx.strokeStyle = '#22d3ee'
    ctx.lineWidth = 2
    glow(ctx, '#22d3ee', 30)
    ctx.beginPath()
    ctx.arc(0, 0, w * 1.4, 0, Math.PI * 2)
    ctx.stroke()
  }

  noGlow(ctx)
  ctx.restore()
}

// ── Enemies ──────────────────────────────────────────────────────────────────

export function drawEnemy(ctx, e) {
  const { x, y, w, h, color, shape, hitFlash, maxHp, hp } = e
  const c = hitFlash > 0 ? '#fff' : color

  ctx.save()
  ctx.translate(x, y)
  glow(ctx, c, 16)
  ctx.fillStyle = c
  ctx.strokeStyle = c
  ctx.lineWidth = 1.5

  if (shape === 'diamond') {
    ctx.beginPath()
    ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, 0)
    ctx.lineTo(0, h / 2); ctx.lineTo(-w / 2, 0)
    ctx.closePath(); ctx.fill()
  } else if (shape === 'triangle') {
    ctx.beginPath()
    ctx.moveTo(0, h / 2); ctx.lineTo(w / 2, -h / 2)
    ctx.lineTo(-w / 2, -h / 2); ctx.closePath(); ctx.fill()
  } else if (shape === 'hex') {
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2
      const r = w / 2
      i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
              : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    ctx.closePath(); ctx.fill()
  } else {
    ctx.fillRect(-w / 2, -h / 2, w, h)
    ctx.strokeRect(-w / 2, -h / 2, w, h)
  }

  // HP bar
  if (maxHp > 1) {
    const bw = w * 1.2
    ctx.fillStyle = 'rgba(255,255,255,0.15)'
    ctx.fillRect(-bw / 2, h / 2 + 5, bw, 3)
    ctx.fillStyle = c
    ctx.fillRect(-bw / 2, h / 2 + 5, bw * (hp / maxHp), 3)
  }

  noGlow(ctx)
  ctx.restore()
}

// ── Bullets ──────────────────────────────────────────────────────────────────

export function drawBullets(ctx, bullets) {
  bullets.forEach(b => {
    if (b.owner === 'player') {
      glow(ctx, '#00ffcc', 14)
      ctx.fillStyle = '#00ffcc'
      ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
    } else {
      glow(ctx, '#ff4466', 12)
      ctx.fillStyle = '#ff4466'
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.w, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  noGlow(ctx)
}

// ── Particles ────────────────────────────────────────────────────────────────

export function drawParticles(ctx, particles) {
  particles.forEach(p => {
    ctx.globalAlpha = p.life
    glow(ctx, p.color, 10)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.globalAlpha = 1
  noGlow(ctx)
}

// ── Power-ups ────────────────────────────────────────────────────────────────

export function drawPowerups(ctx, powerups, t) {
  powerups.forEach(p => {
    const pulse = 1 + 0.15 * Math.sin(t * 5)
    ctx.save()
    ctx.translate(p.x, p.y)
    glow(ctx, p.color, 20)
    ctx.strokeStyle = p.color
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, p.r * pulse, 0, Math.PI * 2)
    ctx.stroke()
    ctx.font = 'bold 11px Space Mono'
    ctx.fillStyle = p.color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const icons = { triple: '3×', shield: '◈', life: '♥' }
    ctx.fillText(icons[p.type], 0, 0)
    noGlow(ctx)
    ctx.restore()
  })
}

// ── Screen shake ─────────────────────────────────────────────────────────────

export function applyShake(ctx, shake) {
  if (shake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * shake * 8,
      (Math.random() - 0.5) * shake * 8
    )
  }
}
