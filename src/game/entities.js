// ── Stars ────────────────────────────────────────────────────────────────────

export function makeStar(W, H) {
  return {
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.5 + 0.3,
    speed: Math.random() * 40 + 10,
    alpha: Math.random() * 0.6 + 0.2,
  }
}

// ── Player ───────────────────────────────────────────────────────────────────

export function makePlayer(W, H) {
  return {
    x: W / 2,
    y: H - 70,
    w: 22,
    h: 28,
    speed: 380,
    lives: 3,
    score: 0,
    invincible: 0,   // countdown timer
    shield: 0,       // countdown
    tripleShot: 0,   // countdown
    shootCooldown: 0,
    shootRate: 0.16, // seconds between shots
  }
}

// ── Bullets ──────────────────────────────────────────────────────────────────

export function makePlayerBullet(x, y, dx = 0) {
  return { x, y, dx, dy: -520, w: 3, h: 14, owner: 'player' }
}

export function makeEnemyBullet(x, y, tx, ty) {
  const dist = Math.hypot(tx - x, ty - y) || 1
  const spd = 200
  return { x, y, dx: ((tx - x) / dist) * spd, dy: ((ty - y) / dist) * spd, w: 5, h: 5, owner: 'enemy' }
}

// ── Enemies ──────────────────────────────────────────────────────────────────

const ENEMY_TYPES = {
  grunt: {
    w: 18, h: 18, hp: 1, speed: 90, score: 10,
    color: '#f472b6', glow: '#f472b6',
    shootChance: 0, shape: 'diamond',
  },
  weaver: {
    w: 20, h: 20, hp: 2, speed: 70, score: 25,
    color: '#a78bfa', glow: '#a78bfa',
    shootChance: 0, shape: 'triangle',
    amplitude: 80, frequency: 1.8,
  },
  shooter: {
    w: 22, h: 22, hp: 2, speed: 55, score: 40,
    color: '#fb923c', glow: '#fb923c',
    shootChance: 1, shootRate: 2.2, shootTimer: 0, shape: 'hex',
  },
  tank: {
    w: 30, h: 30, hp: 5, speed: 40, score: 80,
    color: '#34d399', glow: '#34d399',
    shootChance: 0, shape: 'square',
  },
}

export function makeEnemy(type, x, y, phase = 0) {
  const def = ENEMY_TYPES[type]
  return {
    ...def,
    type,
    x, y,
    startX: x,
    maxHp: def.hp,
    phase,
    shootTimer: def.shootRate ?? 0,
    hitFlash: 0,
  }
}

// ── Particles ────────────────────────────────────────────────────────────────

export function burst(x, y, color, count = 14, speed = 180) {
  const particles = []
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4
    const spd = speed * (0.5 + Math.random())
    particles.push({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 1,
      decay: 1.8 + Math.random() * 1.2,
      r: 2 + Math.random() * 3,
      color,
    })
  }
  return particles
}

export function smallSpark(x, y, color) {
  return burst(x, y, color, 6, 100)
}

// ── Power-ups ────────────────────────────────────────────────────────────────

export function makePowerup(x, y) {
  const types = ['triple', 'shield', 'life']
  const type = types[Math.floor(Math.random() * types.length)]
  const colors = { triple: '#facc15', shield: '#22d3ee', life: '#f472b6' }
  return { x, y, type, vy: 70, color: colors[type], life: 12, r: 10 }
}

// ── Wave builder ─────────────────────────────────────────────────────────────

export function buildWave(wave, W) {
  const enemies = []
  const margin = 60
  const cols = Math.min(6 + Math.floor(wave / 2), 10)
  const rows = 1 + Math.floor(wave / 3)
  const xStep = (W - margin * 2) / (cols - 1 || 1)

  const typeForRow = (r) => {
    if (wave >= 5 && r === 0) return 'tank'
    if (wave >= 3 && r % 2 === 0) return 'shooter'
    if (wave >= 2 && r % 3 === 1) return 'weaver'
    return 'grunt'
  }

  for (let row = 0; row < rows; row++) {
    const type = typeForRow(row)
    const count = row === 0 ? cols : Math.ceil(cols * 0.7)
    for (let c = 0; c < count; c++) {
      const x = margin + c * ((W - margin * 2) / (count - 1 || 1))
      const y = -60 - row * 70
      enemies.push(makeEnemy(type, x, y, c * 0.3 + row * 1.1))
    }
  }
  return enemies
}
