export interface Tower {
  id: number
  type: TowerType
  x: number
  y: number
  col: number
  row: number
  lastShot: number
  damage: number
  range: number
  fireRate: number
  angle: number
  hp: number
  maxHp: number
}

export interface Enemy {
  id: number
  type: EnemyType
  x: number
  y: number
  row: number
  hp: number
  maxHp: number
  speed: number
  damage: number
  animFrame: number
  isBoss?: boolean
  attackCooldown?: number
  isElite?: boolean
  coinDrop?: number
  targetTowerId?: number
  affectedRows?: number[]
}

export interface Projectile {
  id: number
  x: number
  y: number
  dirX: number
  dirY: number
  damage: number
  type: TowerType
  speed: number
  trail: { x: number; y: number }[]
  row: number
  hitEnemies: Set<number>
  isEnemyShot?: boolean
}

export interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

export interface Question {
  question: string
  options: string[]
  correct: number
}

export type TowerType = "equality" | "harmony" | "filial" | "responsibility" | "education" | "culture"
export type EnemyType = "violence" | "patriarchy" | "irresponsibility" | "indifference" | "loose" | "addiction"
export type GameState = "menu" | "playing" | "paused" | "quiz" | "gameover" | "victory" | "instructions" | "countdown"

export interface WaveInfo {
  currentWave: number
  waveTimeRemaining: number
  enemiesKilledThisWave: number
  bossSpawned: boolean
  bossKilled: boolean
}
