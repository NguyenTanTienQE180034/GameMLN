"use client"

import type React from "react"
import { useToast } from "@/hooks/use-toast"
import { CustomToast } from "./custom-toasts"
import { StatsBar, CountdownOverlay } from "./game-ui-parts" // Import StatsBar and CountdownOverlay

import { useRef, useEffect, useState, useCallback } from "react"
import type {
  Tower,
  Enemy,
  Projectile,
  Particle,
  TowerType,
  EnemyType,
  Question,
  GameState,
  WaveInfo,
} from "@/lib/types"
import {
  TOWER_INFO,
  ENEMY_INFO,
  CELL_SIZE,
  GRID_COLS,
  GRID_ROWS,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  WAVE_DURATION,
  TOWER_HP,
  BOSS_INFO,
  ELITE_SPAWN_CHANCE,
  ELITE_HP_MULTIPLIER,
  ELITE_DAMAGE_MULTIPLIER,
  UPGRADE_COST,
  HEAL_BASE_COST,
  HEAL_AMOUNT,
  COINS_PER_ELITE,
  COINS_PER_WAVE,
} from "@/lib/constants"
import {
  drawBackground,
  drawHouseZone,
  drawGrid,
  drawHighlightedCell,
  drawTower,
  drawEnemy,
  drawProjectile,
  drawParticle,
  drawDragPreview,
} from "@/lib/canvas-renderer"
import { getDamageMultiplier } from "@/lib/game-utils"
import { TowerSelection, MenuOverlay, QuizOverlay, GameOverOverlay, UpgradeModal } from "./game-ui-parts"
import questionsData from "@/data/questions.json"

const QUESTIONS: Question[] = questionsData.map((q: any) => ({
  question: q.content,
  options: q.options,
  correct: q.correct_answer.charCodeAt(0) - 65, // Convert 'A' -> 0, 'B' -> 1, etc.
}))

export function FamilyTowerDefenseGame() {
  const { toast } = useToast()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameState, setGameState] = useState<GameState>("menu")
  const [happiness, setHappiness] = useState(100)
  const [score, setScore] = useState(0)
  const [coins, setCoins] = useState(0)
  const [towers, setTowers] = useState<Tower[]>([])
  const [enemies, setEnemies] = useState<Enemy[]>([])
  const [projectiles, setProjectiles] = useState<Projectile[]>([])
  const [particles, setParticles] = useState<Particle[]>([])
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [pendingTower, setPendingTower] = useState<{ type: TowerType; col: number; row: number } | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [hoveredCell, setHoveredCell] = useState<{ col: number; row: number } | null>(null)
  const [draggingTower, setDraggingTower] = useState<TowerType | null>(null)
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null)
  const [showInstructions, setShowInstructions] = useState(false)
  const [countdown, setCountdown] = useState(3)

  const [currentWave, setCurrentWave] = useState(1)
  const [waveTimeRemaining, setWaveTimeRemaining] = useState(WAVE_DURATION)
  const [enemiesKilledThisWave, setEnemiesKilledThisWave] = useState(0)
  const [bossSpawned, setBossSpawned] = useState(false)
  const [bossKilled, setBossKilled] = useState(false)

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false)
  const [selectedTowerForUpgrade, setSelectedTowerForUpgrade] = useState<Tower | null>(null)

  const [answerPenaltyUntil, setAnswerPenaltyUntil] = useState(0)

  const nextTowerId = useRef(1)
  const nextEnemyId = useRef(1)
  const nextProjectileId = useRef(1)
  const nextParticleId = useRef(1)
  const lastSpawnTime = useRef(0)
  const waveStartTime = useRef(0)
  const usedQuestions = useRef<Set<number>>(new Set())

  const startGame = useCallback(() => {
    setGameState("countdown")
    setCountdown(3)
    setHappiness(100)
    setScore(0)
    setCoins(0)
    setTowers([])
    setEnemies([])
    setProjectiles([])
    setParticles([])
    setCooldown(0)
    setCurrentWave(1)
    setWaveTimeRemaining(WAVE_DURATION)
    setEnemiesKilledThisWave(0)
    setBossSpawned(false)
    setBossKilled(false)
    setAnswerPenaltyUntil(0)
    nextTowerId.current = 1
    nextEnemyId.current = 1
    nextProjectileId.current = 1
    nextParticleId.current = 1
    lastSpawnTime.current = 0
    waveStartTime.current = 0
    usedQuestions.current.clear()
  }, [])

  useEffect(() => {
    if (gameState === "countdown") {
      if (countdown > 0) {
        const timer = setTimeout(() => {
          setCountdown((prev) => prev - 1)
        }, 1000)
        return () => clearTimeout(timer)
      } else {
        setGameState("playing")
        waveStartTime.current = Date.now()
      }
    }
  }, [gameState, countdown])

  const spawnEnemy = useCallback(() => {
    const row = Math.floor(Math.random() * GRID_ROWS)
    const types = Object.keys(ENEMY_INFO) as EnemyType[]
    const type = types[Math.floor(Math.random() * types.length)]
    const info = ENEMY_INFO[type]

    const isElite = Math.random() < ELITE_SPAWN_CHANCE

    // HP multiplier: normal x4 per wave, elite x5 per wave
    const baseHpMultiplier = Math.pow(4, currentWave - 1)
    const eliteHpMultiplier = Math.pow(5, currentWave - 1)
    const hpMultiplier = isElite ? eliteHpMultiplier : baseHpMultiplier

    // Speed increases 10% per wave for all enemies
    const speedMultiplier = Math.pow(1.1, currentWave - 1)

    const enemy: Enemy = {
      id: nextEnemyId.current++,
      type,
      x: CANVAS_WIDTH - CELL_SIZE / 2,
      y: row * CELL_SIZE + CELL_SIZE / 2,
      row,
      hp: info.hp * hpMultiplier * (isElite ? ELITE_HP_MULTIPLIER : 1),
      maxHp: info.hp * hpMultiplier * (isElite ? ELITE_HP_MULTIPLIER : 1),
      speed: info.speed * speedMultiplier,
      damage: info.damage * (1 + (currentWave - 1) * 0.2) * (isElite ? ELITE_DAMAGE_MULTIPLIER : 1),
      animFrame: 0,
      affectedRows: [row],
      isElite,
      lastShot: 0,
    }
    setEnemies((prev) => [...prev, enemy])
  }, [currentWave])

  const spawnBoss = useCallback(() => {
    const row = Math.floor(GRID_ROWS / 2)

    // Boss HP multiplies by 6 per wave, speed increases 10% per wave
    const bossHpMultiplier = Math.pow(6, currentWave - 1)
    const speedMultiplier = Math.pow(1.1, currentWave - 1)

    const boss: Enemy = {
      id: nextEnemyId.current++,
      type: "violence",
      x: CANVAS_WIDTH - CELL_SIZE / 2,
      y: row * CELL_SIZE + CELL_SIZE / 2,
      row,
      hp: BOSS_INFO.hp * bossHpMultiplier,
      maxHp: BOSS_INFO.hp * bossHpMultiplier,
      speed: BOSS_INFO.speed * speedMultiplier,
      damage: BOSS_INFO.damage * (1 + (currentWave - 1) * 1.0),
      animFrame: 0,
      isBoss: true,
      attackCooldown: 0,
      affectedRows: [row - 1, row, row + 1].filter((r) => r >= 0 && r < GRID_ROWS),
    }
    setEnemies((prev) => [...prev, boss])
    setBossSpawned(true)

    toast({
      title: "",
      description: "",
      duration: 3000,
      className: "p-0 border-0 bg-transparent shadow-none",
      action: <CustomToast type="boss" title="BOSS XUẤT HIỆN!" />,
    })
  }, [currentWave, toast])

  useEffect(() => {
    if (gameState !== "playing") return

    const timerInterval = setInterval(() => {
      const now = Date.now()
      const elapsed = Math.floor((now - waveStartTime.current) / 1000)
      const remaining = WAVE_DURATION - elapsed
      setWaveTimeRemaining(Math.max(0, remaining))
    }, 1000)

    const now = Date.now()
    const elapsed = Math.floor((now - waveStartTime.current) / 1000)
    const remaining = WAVE_DURATION - elapsed

    setWaveTimeRemaining(Math.max(0, remaining))

    if (remaining <= 0 && !bossSpawned) {
      spawnBoss()
    }

    if (bossSpawned && bossKilled && enemies.length === 0) {
      setCoins((c) => c + COINS_PER_WAVE)
      toast({
        title: "",
        description: "",
        duration: 2000,
        className: "p-0 border-0 bg-transparent shadow-none",
        action: <CustomToast type="success" title={`+${COINS_PER_WAVE} xu!`} />,
      })
      setCurrentWave((prev) => prev + 1)
      setWaveTimeRemaining(WAVE_DURATION)
      setBossSpawned(false)
      setBossKilled(false)
      setEnemiesKilledThisWave(0)
      waveStartTime.current = Date.now()
      return () => clearInterval(timerInterval)
    }

    const spawnInterval = Math.max(800 - currentWave * 50, 300)
    if (!bossSpawned && now - lastSpawnTime.current > spawnInterval) {
      spawnEnemy()
      lastSpawnTime.current = now
    }

    return () => clearInterval(timerInterval)
  }, [gameState, currentWave, bossSpawned, bossKilled, enemies.length, spawnEnemy, spawnBoss, toast])

  useEffect(() => {
    if (gameState !== "playing") return

    const interval = setInterval(() => {
      const now = Date.now()

      // Enemy movement and collision
      setEnemies((prev) =>
        prev
          .map((enemy) => {
            let newX = enemy.x - enemy.speed
            let attackingTower = false

            // Check if enemy should stop to attack tower
            towers.forEach((tower) => {
              const dist = Math.sqrt(Math.pow(tower.x - enemy.x, 2) + Math.pow(tower.y - enemy.y, 2))
              const attackRange = enemy.isBoss ? BOSS_INFO.attackRange : 50
              if (dist < attackRange && enemy.affectedRows?.includes(tower.row)) {
                attackingTower = true
              }
            })

            // Elite enemies also check for towers in front of them on same row
            if (enemy.isElite && !attackingTower) {
              const towersInFront = towers.filter((t) => {
                const rowDiff = Math.abs(t.row - enemy.row)
                return t.x < enemy.x && rowDiff <= 1
              })
              if (towersInFront.length > 0) {
                const closest = towersInFront.reduce((a, b) =>
                  Math.abs(a.x - enemy.x) < Math.abs(b.x - enemy.x) ? a : b,
                )
                const dist = Math.abs(closest.x - enemy.x)
                if (dist < 50) {
                  attackingTower = true
                }
              }
            }

            if (attackingTower) {
              newX = enemy.x
            }

            // Check if enemy reached the base
            if (newX < CELL_SIZE * 2) {
              setHappiness((h) => Math.max(0, h - enemy.damage))
              return null
            }
            return { ...enemy, x: newX }
          })
          .filter((e): e is Enemy => e !== null),
      )

      // Tower damage from enemies and tower shooting
      setTowers((prevTowers) => {
        const updatedTowers = prevTowers.map((tower) => {
          let newHp = tower.hp

          // Enemies attack towers
          enemies.forEach((enemy) => {
            const dist = Math.sqrt(Math.pow(tower.x - enemy.x, 2) + Math.pow(tower.y - enemy.y, 2))
            const attackRange = enemy.isBoss ? BOSS_INFO.attackRange : 50
            const canAttack = dist < attackRange && enemy.affectedRows?.includes(tower.row)

            if (canAttack) {
              if (!enemy.attackCooldown || now - enemy.attackCooldown > (enemy.isBoss ? 2000 : 1000)) {
                newHp -= enemy.damage
                enemy.attackCooldown = now

                // Create damage particles
                for (let i = 0; i < 5; i++) {
                  const angle = Math.random() * Math.PI * 2
                  const speed = Math.random() * 2 + 1
                  const particle: Particle = {
                    id: nextParticleId.current++,
                    x: tower.x,
                    y: tower.y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 20,
                    maxLife: 20,
                    color: "#ff6b6b",
                    size: 3,
                  }
                  setParticles((p) => [...p, particle])
                }
              }
            }
          })

          // Tower shooting at enemies
          if (now - tower.lastShot > tower.fireRate) {
            const inRange = enemies.filter((e) => {
              if (e.isBoss) {
                return Math.abs(e.row - tower.row) <= 1 && e.x > tower.x
              }
              return e.row === tower.row && e.x > tower.x
            })
            if (inRange.length > 0) {
              const target = inRange[0]
              const proj: Projectile = {
                id: nextProjectileId.current++,
                x: tower.x,
                y: tower.y,
                dirX: 1,
                dirY: 0,
                damage: tower.damage,
                type: tower.type,
                speed: 8,
                trail: [{ x: tower.x, y: tower.y }],
                row: tower.row,
                hitEnemies: new Set(),
              }
              setProjectiles((p) => [...p, proj])
              return { ...tower, lastShot: now, angle: 0, hp: newHp }
            }
          }

          return { ...tower, hp: newHp }
        })

        // Remove destroyed towers
        const destroyedCount = prevTowers.length - updatedTowers.filter((t) => t.hp > 0).length
        if (destroyedCount > 0) {
          toast({
            title: "",
            description: "",
            duration: 2000,
            className: "p-0 border-0 bg-transparent shadow-none",
            action: <CustomToast type="error" title={`${destroyedCount} trụ bị phá hủy!`} />,
          })
        }

        return updatedTowers.filter((tower) => tower.hp > 0)
      })

      // Elite enemy shooting
      enemies.forEach((enemy) => {
        if (!enemy.isElite) return
        if (!enemy.lastShot || now - enemy.lastShot > 2000) {
          // Find closest tower in front
          const towersInFront = towers.filter((t) => {
            const rowDiff = Math.abs(t.row - enemy.row)
            return t.x < enemy.x && rowDiff <= 1
          })

          if (towersInFront.length > 0) {
            const closest = towersInFront.reduce((a, b) => (Math.abs(a.x - enemy.x) < Math.abs(b.x - enemy.x) ? a : b))

            const dx = closest.x - enemy.x
            const dy = closest.y - enemy.y
            const dist = Math.sqrt(dx * dx + dy * dy)

            const proj: Projectile = {
              id: nextProjectileId.current++,
              x: enemy.x,
              y: enemy.y,
              dirX: dx / dist,
              dirY: dy / dist,
              damage: enemy.damage * 0.5,
              type: "elite", // Changed from enemy.type to 'elite'
              speed: 6,
              trail: [{ x: enemy.x, y: enemy.y }],
              row: enemy.row,
              hitEnemies: new Set(),
            }
            setProjectiles((p) => [...p, proj])
            enemy.lastShot = now
          }
        }
      })

      // Projectile movement and collision
      setProjectiles((prev) => {
        const moved = prev
          .map((p) => ({
            ...p,
            x: p.x + p.dirX * p.speed,
            y: p.y + p.dirY * p.speed,
            trail: [...p.trail.slice(-5), { x: p.x, y: p.y }],
          }))
          .filter((p) => p.x > 0 && p.x < CANVAS_WIDTH && p.y > 0 && p.y < CANVAS_HEIGHT)

        const remaining = [...moved]

        // Tower projectiles hit enemies
        setEnemies((prevEnemies) => {
          let killedCount = 0
          let eliteKilled = 0
          const updated = prevEnemies
            .map((enemy) => {
              let newHp = enemy.hp
              remaining.forEach((proj) => {
                // Skip elite projectiles (they target towers)
                if (proj.dirX < 0) return

                if (proj.hitEnemies.has(enemy.id)) return

                if (!enemy.isBoss && proj.row !== enemy.row) return
                if (enemy.isBoss) {
                  const rowDiff = Math.abs(proj.row - enemy.row)
                  if (rowDiff > 1) return
                }

                const collisionRange = enemy.isBoss ? 80 : 30
                const dist = Math.sqrt(Math.pow(proj.x - enemy.x, 2) + Math.pow(proj.y - enemy.y, 2))
                if (dist < collisionRange) {
                  let damage = proj.damage
                  if (!enemy.isBoss) {
                    const multiplier = getDamageMultiplier(proj.type, enemy.type)
                    damage *= multiplier
                  }
                  newHp -= damage
                  proj.hitEnemies.add(enemy.id)
                    ; (proj as any).shouldRemove = true

                  for (let i = 0; i < 8; i++) {
                    const angle = Math.random() * Math.PI * 2
                    const speed = Math.random() * 3 + 1
                    const particle: Particle = {
                      id: nextParticleId.current++,
                      x: enemy.x,
                      y: enemy.y,
                      vx: Math.cos(angle) * speed,
                      vy: Math.sin(angle) * speed,
                      life: 30,
                      maxLife: 30,
                      color: TOWER_INFO[proj.type].color,
                      size: 4,
                    }
                    setParticles((p) => [...p, particle])
                  }
                }
              })

              if (newHp <= 0) {
                killedCount++
                if (enemy.isBoss) {
                  setBossKilled(true)
                }
                if (enemy.isElite) {
                  eliteKilled++
                }
                setScore((s) => s + (enemy.isBoss ? 100 : enemy.isElite ? 25 : 10))
                return null
              }
              return { ...enemy, hp: newHp }
            })
            .filter((e): e is Enemy => e !== null)

          if (killedCount > 0) {
            setEnemiesKilledThisWave((prev) => prev + killedCount)
          }

          if (eliteKilled > 0) {
            setCoins((c) => c + eliteKilled * COINS_PER_ELITE)
            toast({
              title: "",
              description: "",
              duration: 2000,
              className: "p-0 border-0 bg-transparent shadow-none",
              action: <CustomToast type="success" title={`+${eliteKilled * COINS_PER_ELITE} xu!`} />,
            })
          }

          return updated
        })

        // Elite projectiles hit towers
        setTowers((prevTowers) => {
          return prevTowers.map((tower) => {
            let newHp = tower.hp
            remaining.forEach((proj) => {
              // Only process elite projectiles (dirX < 0)
              if (proj.dirX >= 0) return

              const dist = Math.sqrt(Math.pow(proj.x - tower.x, 2) + Math.pow(proj.y - tower.y, 2))
              if (dist < 30) {
                newHp -= proj.damage
                  ; (proj as any).shouldRemove = true

                // Create hit particles
                for (let i = 0; i < 6; i++) {
                  const angle = Math.random() * Math.PI * 2
                  const speed = Math.random() * 2 + 1
                  const particle: Particle = {
                    id: nextParticleId.current++,
                    x: tower.x,
                    y: tower.y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 25,
                    maxLife: 25,
                    color: "#ff4444",
                    size: 3,
                  }
                  setParticles((p) => [...p, particle])
                }
              }
            })
            return { ...tower, hp: newHp }
          })
        })

        return remaining.filter((p) => !(p as any).shouldRemove)
      })

      // Update particles
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            life: p.life - 1,
          }))
          .filter((p) => p.life > 0),
      )
    }, 1000 / 60)

    return () => clearInterval(interval)
  }, [gameState, towers, enemies])

  useEffect(() => {
    if (happiness <= 0) {
      setGameState("gameover")
    }
  }, [happiness])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    drawBackground(ctx)
    drawHouseZone(ctx)
    drawGrid(ctx)

    if (hoveredCell && gameState === "playing" && draggingTower) {
      drawHighlightedCell(ctx, hoveredCell)
    }

    const now = Date.now()
    towers.forEach((tower) => drawTower(ctx, tower, now))
    enemies.forEach((enemy) => drawEnemy(ctx, enemy, now))
    projectiles.forEach((proj) => drawProjectile(ctx, proj))
    particles.forEach((particle) => drawParticle(ctx, particle))

    if (dragPosition && draggingTower) {
      drawDragPreview(ctx, draggingTower, dragPosition.x, dragPosition.y)
    }
  }, [towers, enemies, projectiles, particles, hoveredCell, gameState, draggingTower, dragPosition])

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, type: TowerType) => {
    if (cooldown > 0 || Date.now() < answerPenaltyUntil) {
      e.preventDefault()
      return
    }
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("towerType", type)
    setDraggingTower(type)
  }

  const handleDragEnd = () => {
    setDraggingTower(null)
    setDragPosition(null)
  }

  const handleCanvasDragOver = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const col = Math.floor(x / CELL_SIZE)
    const row = Math.floor(y / CELL_SIZE)

    setDragPosition({ x, y })

    if (col >= 2 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
      setHoveredCell({ col, row })
    } else {
      setHoveredCell(null)
    }
  }

  const handleCanvasDrop = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault()

    if (Date.now() < answerPenaltyUntil) {
      toast({
        title: "",
        description: "",
        duration: 2000,
        className: "p-0 border-0 bg-transparent shadow-none",
        action: <CustomToast type="error" title="Chưa thể đặt tháp!" />,
      })
      setDraggingTower(null)
      setDragPosition(null)
      setHoveredCell(null)
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const col = Math.floor(x / CELL_SIZE)
    const row = Math.floor(y / CELL_SIZE)

    if (col < 2 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) {
      setDraggingTower(null)
      setDragPosition(null)
      setHoveredCell(null)
      return
    }

    const occupied = towers.some((t) => t.col === col && t.row === row)
    if (occupied) {
      setDraggingTower(null)
      setDragPosition(null)
      setHoveredCell(null)
      return
    }

    const type = e.dataTransfer.getData("towerType") as TowerType
    if (!type) {
      setDraggingTower(null)
      setDragPosition(null)
      setHoveredCell(null)
      return
    }

    const question = getRandomQuestion()
    setCurrentQuestion(question)
    setPendingTower({ type, col, row })
    setGameState("quiz")
    setDraggingTower(null)
    setDragPosition(null)
    setHoveredCell(null)
  }

  const getRandomQuestion = useCallback(() => {
    const availableQuestions = QUESTIONS.filter((_, idx) => !usedQuestions.current.has(idx))
    if (availableQuestions.length === 0) {
      usedQuestions.current.clear()
      return QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)]
    }
    const randomIndex = Math.floor(Math.random() * availableQuestions.length)
    const selectedQuestion = availableQuestions[randomIndex]
    const originalIndex = QUESTIONS.indexOf(selectedQuestion)
    usedQuestions.current.add(originalIndex)
    return selectedQuestion
  }, [])

  const handleCellClick = useCallback(
    (col: number, row: number) => {
      if (Date.now() < answerPenaltyUntil) {
        toast({
          title: "",
          description: "",
          duration: 2000,
          className: "p-0 border-0 bg-transparent shadow-none",
          action: <CustomToast type="error" title="Bạn đang bị phạt! Không thể đặt trụ." />,
        })
        return
      }

      if (gameState !== "playing") return
      if (draggingTower) return
      if (col < 2) return

      const existingTower = towers.find((t) => t.col === col && t.row === row)
      if (existingTower) return

      const question = getRandomQuestion()
      setCurrentQuestion(question)
      setPendingTower({ type: "sun", col, row })
      setGameState("quiz")
    },
    [gameState, draggingTower, towers, getRandomQuestion, answerPenaltyUntil, toast],
  )

  const handleAnswerQuestion = useCallback(
    (answerIndex: number) => {
      if (!currentQuestion || !pendingTower) return

      const isCorrect = answerIndex === currentQuestion.correct
      if (isCorrect) {
        toast({
          title: "",
          description: "",
          duration: 2000,
          className: "p-0 border-0 bg-transparent shadow-none",
          action: <CustomToast type="success" title="Chính xác! Trụ đã được đặt." />,
        })

        const towerInfo = TOWER_INFO[pendingTower.type]
        const newTower: Tower = {
          id: nextTowerId.current++,
          type: pendingTower.type,
          col: pendingTower.col,
          row: pendingTower.row,
          x: pendingTower.col * CELL_SIZE + CELL_SIZE / 2,
          y: pendingTower.row * CELL_SIZE + CELL_SIZE / 2,
          damage: towerInfo.damage,
          range: towerInfo.range,
          fireRate: towerInfo.fireRate,
          lastShot: 0,
          angle: 0,
          hp: TOWER_HP,
          maxHp: TOWER_HP,
          upgradeLevel: {
            damage: 0,
            fireRate: 0,
            hp: 0,
          },
        }
        setTowers((prev) => [...prev, newTower])
        setScore((s) => s + 5)
      } else {
        toast({
          title: "",
          description: "",
          duration: 2000,
          className: "p-0 border-0 bg-transparent shadow-none",
          action: <CustomToast type="error" title="Sai rồi! Bị phạt 1.5 giây." />,
        })
        setAnswerPenaltyUntil(Date.now() + 1500)
      }

      setCurrentQuestion(null)
      setPendingTower(null)
      setGameState("playing")
    },
    [currentQuestion, pendingTower, toast],
  )

  const handleHealBase = useCallback(() => {
    if (coins < HEAL_BASE_COST) {
      toast({
        title: "",
        description: "",
        duration: 2000,
        className: "p-0 border-0 bg-transparent shadow-none",
        action: <CustomToast type="error" title="Không đủ xu!" />,
      })
      return
    }

    setHappiness((h) => Math.min(100, h + HEAL_AMOUNT))
    setCoins((c) => c - HEAL_BASE_COST)
    toast({
      title: "",
      description: "",
      duration: 2000,
      className: "p-0 border-0 bg-transparent shadow-none",
      action: <CustomToast type="success" title={`+${HEAL_AMOUNT} HP nhà!`} />,
    })
  }, [coins, toast])

  const handleUpgrade = useCallback(
    (towerId: number, stat: "damage" | "fireRate" | "hp") => {
      if (coins < UPGRADE_COST) return

      setTowers((prev) =>
        prev.map((tower) => {
          if (tower.id !== towerId) return tower

          const upgradeLev = tower.upgradeLevel || { damage: 0, fireRate: 0, hp: 0 }

          let updatedTower = tower
          if (stat === "damage") {
            updatedTower = {
              ...tower,
              damage: tower.damage + 10,
              upgradeLevel: { ...upgradeLev, damage: upgradeLev.damage + 1 },
            }
          } else if (stat === "fireRate") {
            updatedTower = {
              ...tower,
              fireRate: Math.max(300, tower.fireRate * 0.85),
              upgradeLevel: { ...upgradeLev, fireRate: upgradeLev.fireRate + 1 },
            }
          } else {
            updatedTower = {
              ...tower,
              hp: tower.hp + 30,
              maxHp: tower.maxHp + 30,
              upgradeLevel: { ...upgradeLev, hp: upgradeLev.hp + 1 },
            }
          }

          if (selectedTowerForUpgrade && selectedTowerForUpgrade.id === towerId) {
            setSelectedTowerForUpgrade(updatedTower)
          }

          return updatedTower
        }),
      )

      setCoins((c) => c - UPGRADE_COST)
      toast({
        title: "",
        description: "",
        duration: 2000,
        className: "p-0 border-0 bg-transparent shadow-none",
        action: <CustomToast type="success" title="Nâng cấp thành công!" />,
      })
    },
    [coins, selectedTowerForUpgrade, toast],
  )

  const waveInfo: WaveInfo = {
    currentWave,
    waveTimeRemaining,
    enemiesKilledThisWave,
    bossSpawned,
    bossKilled,
  }

  const isPenalized = Date.now() < answerPenaltyUntil

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 md:p-8 flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
            Family Tower Defense
          </h1>
          <p className="text-gray-600">Bao ve gia dinh XHCN bang tri thuc va gia tri tien bo</p>
        </div>

        {gameState === "playing" && (
          <>
            <StatsBar
              happiness={happiness}
              score={score}
              cooldown={cooldown}
              waveInfo={waveInfo}
              coins={coins}
              onHealBase={handleHealBase}
            />

            <div className="relative w-full max-w-4xl mx-auto flex-1 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="w-full border-4 border-gray-300 rounded-2xl shadow-2xl bg-green-100"
                onDragOver={handleCanvasDragOver}
                onDrop={handleCanvasDrop}
              />
              {gameState === "countdown" && <CountdownOverlay countdown={countdown} />}
            </div>

            <div className="w-full flex justify-center">
              <TowerSelection
                cooldown={cooldown}
                draggingTower={draggingTower}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                isPenalized={isPenalized}
                towers={towers}
                onOpenUpgrade={(tower) => {
                  setSelectedTowerForUpgrade(tower)
                  setUpgradeModalOpen(true)
                }}
              />
            </div>
          </>
        )}

        {gameState === "menu" && (
          <MenuOverlay onStart={startGame} onShowInstructions={() => setShowInstructions(true)} />
        )}

        {gameState === "quiz" && currentQuestion && (
          <QuizOverlay question={currentQuestion} onAnswer={handleAnswerQuestion} />
        )}

        {gameState === "gameover" && <GameOverOverlay score={score} wave={currentWave} onRestart={startGame} />}

        {upgradeModalOpen && selectedTowerForUpgrade && (
          <UpgradeModal
            tower={selectedTowerForUpgrade}
            coins={coins}
            onClose={() => {
              setUpgradeModalOpen(false)
              setSelectedTowerForUpgrade(null)
            }}
            onUpgrade={handleUpgrade}
          />
        )}
      </div>
    </div>
  )
}
