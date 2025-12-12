"use client"

import type React from "react"
import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Volume2, VolumeX, Shield, HelpCircle } from "lucide-react"

// Import types and constants from new files
import type {
  Tower,
  Enemy,
  Projectile,
  Particle,
  Question,
  TowerType,
  EnemyType,
  GameState,
  WaveInfo,
} from "./game/types"
import {
  GRID_COLS,
  GRID_ROWS,
  CELL_SIZE,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  TOWER_INFO,
  ENEMY_INFO,
  QUESTIONS,
  WAVE_DURATION,
  BOSS_INFO,
  TOWER_HP,
} from "./game/constants"
import { getDamageMultiplier } from "./game/utils"
import {
  drawBackground,
  drawHouseZone,
  drawGrid,
  drawHighlightedCell,
  drawTower,
  drawEnemy,
  drawProjectile,
  drawParticle,
  drawDragPreview, // import ham moi
} from "./game/canvas-renderer"
import { StatsBar, InstructionsModal, CountdownOverlay, WaveCompleteOverlay } from "./game/game-ui"
import { TowerSelection, MenuOverlay, QuizOverlay, GameOverOverlay, UpgradeOverlay } from "./game/game-ui-parts"

export default function FamilyTowerDefense() {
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
  const [pendingTowerPos, setPendingTowerPos] = useState<{ col: number; row: number } | null>(null)
  const [selectedTower, setSelectedTower] = useState<TowerType | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [message, setMessage] = useState("")
  const [showInstructions, setShowInstructions] = useState(false)
  const [draggingTower, setDraggingTower] = useState<TowerType | null>(null)
  const [highlightedCell, setHighlightedCell] = useState<{ col: number; row: number } | null>(null)
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null)

  const [countdown, setCountdown] = useState(0)
  const [waveInfo, setWaveInfo] = useState<WaveInfo>({
    currentWave: 1,
    waveTimeRemaining: WAVE_DURATION,
    enemiesKilledThisWave: 0,
    bossSpawned: false,
    bossKilled: false,
  })
  const [showWaveComplete, setShowWaveComplete] = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [upgradeFilterType, setUpgradeFilterType] = useState<TowerType | null>(null)
  const [upgradeTargetTowerId, setUpgradeTargetTowerId] = useState<number | null>(null)

  const gameLoopRef = useRef<number | undefined>(undefined)
  const lastTimeRef = useRef<number>(0)
  const spawnTimerRef = useRef<number>(0)
  const waveTimerRef = useRef<number>(0)
  const towerIdRef = useRef(0)
  const enemyIdRef = useRef(0)
  const projectileIdRef = useRef(0)
  const particleIdRef = useRef(0)
  const timeRef = useRef(0)

  const createParticles = useCallback((x: number, y: number, color: string, count: number) => {
    const newParticles: Particle[] = []
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 1 + Math.random() * 3
      newParticles.push({
        id: particleIdRef.current++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 30 + Math.random() * 20,
        maxLife: 50,
        color,
        size: 3 + Math.random() * 4,
      })
    }
    setParticles((prev) => [...prev, ...newParticles])
  }, [])

  const getRandomQuestion = useCallback(() => {
    const wave = waveInfo.currentWave
    const difficultyQuestions = wave <= 2 ? QUESTIONS.slice(0, 8) : QUESTIONS
    return difficultyQuestions[Math.floor(Math.random() * difficultyQuestions.length)]
  }, [waveInfo.currentWave])

  const spawnBoss = useCallback(() => {
    const wave = waveInfo.currentWave
    const centerRow = Math.floor(GRID_ROWS / 2)

    // Make boss HP scale exponentially per wave and be tougher (3x)
    const hpMultiplier = Math.pow(2, wave - 1) * 3 // HP doubles each wave, boss also x3
    const speedMultiplier = 1 + (wave - 1) * 0.15 // Speed tang 15% moi wave
    const damageMultiplier = 1 + (wave - 1) * 0.4 // Damage tang 40% moi wave

    const newBoss: Enemy = {
      id: enemyIdRef.current++,
      type: "violence",
      x: CANVAS_WIDTH + 80, // Spawn xa hon vi boss lon
      y: centerRow * CELL_SIZE + CELL_SIZE / 2,
      row: centerRow,
      hp: BOSS_INFO.hp * hpMultiplier,
      maxHp: BOSS_INFO.hp * hpMultiplier,
      speed: BOSS_INFO.speed * speedMultiplier,
      damage: BOSS_INFO.damage * damageMultiplier,
      animFrame: 0,
      isBoss: true,
      attackCooldown: 0,
      affectedRows: [Math.max(0, centerRow - 1), centerRow, Math.min(GRID_ROWS - 1, centerRow + 1)],
    }

    setEnemies((prev) => [...prev, newBoss])
    setWaveInfo((prev) => ({ ...prev, bossSpawned: true }))
    setMessage(`BOSS WAVE ${wave} DA XUAT HIEN!`)
    setTimeout(() => setMessage(""), 3000)
  }, [waveInfo.currentWave])

  const spawnEnemy = useCallback(() => {
    const wave = waveInfo.currentWave
    const enemyTypes: EnemyType[] = ["addiction", "loose", "irresponsibility"]
    if (wave >= 2) enemyTypes.push("patriarchy")
    if (wave >= 3) enemyTypes.push("indifference")
    if (wave >= 4) enemyTypes.push("violence")

    const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)]
    const info = ENEMY_INFO[type]

    let spawnRows = [Math.floor(Math.random() * GRID_ROWS)]
    if (wave >= 3) {
      spawnRows = [Math.floor(Math.random() * 3), 3 + Math.floor(Math.random() * 3)]
    }

    const row = spawnRows[Math.floor(Math.random() * spawnRows.length)]

    // Normal enemies: HP doubles each wave (2^(wave-1)). Elite will be x3 on top of this.
    const hpMultiplier = Math.pow(2, wave - 1)
    const speedMultiplier = 1 + (wave - 1) * 0.12 // Speed tang 12% moi wave
    const damageMultiplier = 1 + (wave - 1) * 0.25 // Damage tang 25% moi wave

    // Elite spawn chance: base chance increases when boss is present
    const baseEliteChance = 0.12
    const bossBonus = waveInfo.bossSpawned ? 0.25 : 0
    const waveBonus = wave >= 3 ? 0.02 * (wave - 2) : 0
    const eliteChance = wave >= 2 ? Math.min(0.8, baseEliteChance + bossBonus + waveBonus) : 0
    const isElite = Math.random() < eliteChance
    // Make elite damage lower overall and scale more gently with wave
    // Start at 0.5x damage and increase by 0.1 per wave, cap at 1.2x
    const eliteDamageMul = Math.min(1.2, 0.5 + 0.1 * (wave - 1))
    const newEnemy: Enemy = {
      id: enemyIdRef.current++,
      type,
      x: CANVAS_WIDTH + 30,
      y: row * CELL_SIZE + CELL_SIZE / 2,
      row,
      hp: (info.hp * hpMultiplier) * (isElite ? 3 : 1),
      maxHp: (info.hp * hpMultiplier) * (isElite ? 3 : 1),
      speed: info.speed * speedMultiplier * (isElite ? 0.9 : 1),
      damage: info.damage * damageMultiplier * (isElite ? eliteDamageMul : 1),
      animFrame: 0,
      attackCooldown: 0,
      isElite: isElite,
      coinDrop: isElite ? 1 : 0,
    }

    setEnemies((prev) => [...prev, newEnemy])
  }, [waveInfo.currentWave])

  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>, type: TowerType) => {
      if (cooldown > 0) return
      setDraggingTower(type)
      e.dataTransfer.effectAllowed = "move"
      e.dataTransfer.setData("tower", type)
    },
    [cooldown],
  )

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLCanvasElement>) => {
      e.preventDefault()
      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      // Luu vi tri chuot de ve preview
      setDragPosition({ x, y })

      const col = Math.floor(x / CELL_SIZE)
      const row = Math.floor(y / CELL_SIZE)

      if (col >= 2 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
        const occupied = towers.some((t) => t.col === col && t.row === row)
        if (!occupied) {
          setHighlightedCell({ col, row })
        } else {
          setHighlightedCell(null)
        }
      } else {
        setHighlightedCell(null)
      }
    },
    [towers],
  )

  const handleDragEnd = useCallback(() => {
    setDraggingTower(null)
    setHighlightedCell(null)
    setDragPosition(null)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLCanvasElement>) => {
      e.preventDefault()
      const towerType = e.dataTransfer.getData("tower") as TowerType
      if (!towerType || cooldown > 0) {
        setDraggingTower(null)
        setHighlightedCell(null)
        setDragPosition(null)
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
        setHighlightedCell(null)
        setDragPosition(null)
        return
      }
      if (towers.some((t) => t.col === col && t.row === row)) {
        setDraggingTower(null)
        setHighlightedCell(null)
        setDragPosition(null)
        return
      }

      setPendingTowerPos({ col, row })
      setSelectedTower(towerType)
      setCurrentQuestion(getRandomQuestion())
      setGameState("quiz")
      setDraggingTower(null)
      setHighlightedCell(null)
      setDragPosition(null)
    },
    [cooldown, towers, getRandomQuestion],
  )

  const handleAnswer = useCallback(
    (index: number) => {
      if (!currentQuestion || !pendingTowerPos || !selectedTower) return

      if (index === currentQuestion.correct) {
        const newTower: Tower = {
          id: towerIdRef.current++,
          type: selectedTower,
          x: pendingTowerPos.col * CELL_SIZE + CELL_SIZE / 2,
          y: pendingTowerPos.row * CELL_SIZE + CELL_SIZE / 2,
          col: pendingTowerPos.col,
          row: pendingTowerPos.row,
          lastShot: 0,
          angle: 0,
          hp: TOWER_HP,
          maxHp: TOWER_HP,
          ...TOWER_INFO[selectedTower],
        }
        setTowers((prev) => [...prev, newTower])
        setScore((prev) => prev + 50)
        setMessage("Chinh xac! Tru da duoc dat!")
        createParticles(newTower.x, newTower.y, TOWER_INFO[selectedTower].color, 15)
      } else {
        setHappiness((prev) => Math.max(0, prev - 5))
        setCooldown(5)
        setMessage("Sai roi! Doi 5 giay de thu lai!")
      }

      setCurrentQuestion(null)
      setPendingTowerPos(null)
      setSelectedTower(null)
      setGameState("playing")

      setTimeout(() => setMessage(""), 3000)
    },
    [currentQuestion, pendingTowerPos, selectedTower, createParticles],
  )

  useEffect(() => {
    if (gameState !== "countdown") return

    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else {
      setGameState("playing")
    }
  }, [gameState, countdown])

  // Game loop - cap nhat boss tan cong nhieu row
  useEffect(() => {
    if (gameState !== "playing") return

    const gameLoop = (timestamp: number) => {
      const deltaTime = timestamp - lastTimeRef.current
      lastTimeRef.current = timestamp
      timeRef.current = timestamp

      waveTimerRef.current += deltaTime
      if (waveTimerRef.current >= 1000) {
        waveTimerRef.current = 0
        setWaveInfo((prev) => {
          const newTimeRemaining = prev.waveTimeRemaining - 1

          // Het thoi gian wave -> spawn boss neu chua spawn
          if (newTimeRemaining <= 0 && !prev.bossSpawned) {
            spawnBoss()
          }

          return { ...prev, waveTimeRemaining: Math.max(0, newTimeRemaining) }
        })
      }

      spawnTimerRef.current += deltaTime
      const wave = waveInfo.currentWave
      const spawnInterval = Math.max(2500 - wave * 300, 800) // Nhanh hon theo wave

      // Chi spawn neu chua het thoi gian wave
      if (spawnTimerRef.current >= spawnInterval && waveInfo.waveTimeRemaining > 0) {
        spawnEnemy()
        spawnTimerRef.current = 0
      }

      // Update particles
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.1,
            life: p.life - 1,
          }))
          .filter((p) => p.life > 0),
      )

      setEnemies((prev) => {
        const updated = prev.map((enemy) => {
          // Elite enemies can shoot like towers
          if (enemy.isElite) {
            const nowCooldown = (enemy.attackCooldown || 0) - deltaTime
            const targetTower = towers.find((t) => t.row === enemy.row && t.x < enemy.x)
            if (nowCooldown <= 0 && targetTower) {
              const enemyProj: Projectile = {
                id: projectileIdRef.current++,
                x: enemy.x - 20,
                y: enemy.y,
                dirX: -1,
                dirY: 0,
                damage: enemy.damage,
                type: ("equality" as TowerType),
                speed: 8,
                trail: [{ x: enemy.x, y: enemy.y }],
                row: enemy.row,
                hitEnemies: new Set(),
                isEnemyShot: true,
              }
              setProjectiles((p) => [...p, enemyProj])
              return { ...enemy, attackCooldown: 1300, animFrame: enemy.animFrame + 1 }
            }
            return { ...enemy, attackCooldown: Math.max(0, nowCooldown), animFrame: enemy.animFrame + 1, x: enemy.x - enemy.speed }
          }

          const attackRows = enemy.isBoss && enemy.affectedRows ? enemy.affectedRows : [enemy.row]

          const nearbyTower = towers.find(
            (t) => attackRows.includes(t.row) && Math.abs(t.x - enemy.x) < (enemy.isBoss ? BOSS_INFO.attackRange : 50),
          )

          if (nearbyTower && enemy.x <= nearbyTower.x + (enemy.isBoss ? 80 : 50)) {
            const newCooldown = (enemy.attackCooldown || 0) - deltaTime

            if (newCooldown <= 0) {
              if (enemy.isBoss) {
                setTowers((currentTowers) =>
                  currentTowers
                    .map((t) => {
                      if (attackRows.includes(t.row) && Math.abs(t.x - enemy.x) < BOSS_INFO.attackRange) {
                        createParticles(t.x, t.y, "#EF4444", 8)
                        return { ...t, hp: t.hp - enemy.damage }
                      }
                      return t
                    })
                    .filter((t) => t.hp > 0),
                )
              } else {
                setTowers((currentTowers) =>
                  currentTowers
                    .map((t) => (t.id === nearbyTower.id ? { ...t, hp: t.hp - enemy.damage } : t))
                    .filter((t) => t.hp > 0),
                )
                createParticles(nearbyTower.x, nearbyTower.y, "#EF4444", 8)
              }

              return {
                ...enemy,
                attackCooldown: enemy.isBoss ? BOSS_INFO.attackCooldown : 1500,
                animFrame: enemy.animFrame + 1,
              }
            }

            return {
              ...enemy,
              attackCooldown: newCooldown,
              animFrame: enemy.animFrame + 1,
            }
          }

          // Di chuyen binh thuong
          return {
            ...enemy,
            x: enemy.x - enemy.speed,
            animFrame: enemy.animFrame + 1,
          }
        })

        const reached = updated.filter((e) => e.x <= CELL_SIZE)
        if (reached.length > 0) {
          const totalDamage = reached.reduce((sum, e) => sum + e.damage, 0)
          setHappiness((h) => Math.max(0, h - totalDamage))
        }

        return updated.filter((e) => e.x > CELL_SIZE && e.hp > 0)
      })

      // Update towers - ban dan
      setTowers((prev) => {
        const now = Date.now()
        return prev.map((tower) => {
          const towerRow = Math.floor(tower.y / CELL_SIZE)
          const target = enemies.find((e) => {
            if (e.isBoss && e.affectedRows) {
              return e.affectedRows.includes(towerRow) && e.x > tower.x
            }
            return e.row === towerRow && e.x > tower.x
          })

          let newAngle = tower.angle
          if (target) {
            newAngle = 0
          }

          if (now - tower.lastShot < tower.fireRate) {
            return { ...tower, angle: newAngle }
          }

          if (target) {
            const newProjectile: Projectile = {
              id: projectileIdRef.current++,
              x: tower.x + 20,
              y: tower.y,
              dirX: 1,
              dirY: 0,
              damage: tower.damage,
              type: tower.type,
              speed: 10,
              trail: [{ x: tower.x, y: tower.y }],
              row: towerRow,
              hitEnemies: new Set(),
            }
            setProjectiles((p) => [...p, newProjectile])
            return { ...tower, lastShot: now, angle: newAngle }
          }
          return { ...tower, angle: newAngle }
        })
      })

      // Update projectiles — single-hit behavior: remove projectile after it hits one target
      setProjectiles((prev) => {
        const next: (Projectile | null)[] = prev.map((proj) => {
          const newX = proj.x + proj.dirX * proj.speed
          const newY = proj.y + proj.dirY * proj.speed

          // Enemy shot: check towers (single target) using latest towers state
          if (proj.isEnemyShot) {
            let didHit = false
            setTowers((currentTowers) => {
              const newTowers = currentTowers.map((t) => {
                if (didHit) return t
                if (t.row === proj.row && Math.abs(t.x - newX) < 30 && Math.abs(t.y - newY) < 30) {
                  didHit = true
                  createParticles(t.x, t.y, "#EF4444", 6)
                  return { ...t, hp: t.hp - proj.damage }
                }
                return t
              }).filter((t) => t.hp > 0)
              return newTowers
            })
            if (didHit) return null
          } else {
            // Friendly shot: check first enemy collision and remove projectile after hit using latest enemies state
            let didHit = false
            setEnemies((currentEnemies) => {
              let hitEnemyId: number | null = null
              let hitEnemyPos: { x: number; y: number } | null = null
              const updated = currentEnemies.map((enemy) => {
                if (didHit) return enemy
                const canHit = enemy.isBoss && enemy.affectedRows ? enemy.affectedRows.includes(proj.row) : enemy.row === proj.row
                if (!canHit) return enemy
                const xOk = Math.abs(enemy.x - newX) < (enemy.isBoss ? 60 : 30)
                const yOk = Math.abs(enemy.y - newY) < (enemy.isBoss ? 80 : 30)
                if (xOk && yOk) {
                  didHit = true
                  hitEnemyId = enemy.id
                  hitEnemyPos = { x: enemy.x, y: enemy.y }
                  const multiplier = enemy.isBoss ? 1.0 : getDamageMultiplier(proj.type, enemy.type)
                  const damage = proj.damage * multiplier
                  const newHp = enemy.hp - damage
                  // Side-effects handled below after mapping
                  return { ...enemy, hp: newHp }
                }
                return enemy
              })

              if (didHit && hitEnemyId !== null) {
                const hitEnemy = currentEnemies.find((e) => e.id === hitEnemyId)
                if (hitEnemy) {
                  const newHp = updated.find((e) => e.id === hitEnemyId)?.hp ?? hitEnemy.hp
                  if (newHp <= 0) {
                    const scoreGain = hitEnemy.isBoss ? 500 * waveInfo.currentWave : 100
                    setScore((s) => s + scoreGain)
                    createParticles(hitEnemy.x, hitEnemy.y, hitEnemy.isBoss ? BOSS_INFO.color : ENEMY_INFO[hitEnemy.type].color, 25)
                    if (hitEnemy.isBoss) {
                      setWaveInfo((prev) => ({ ...prev, bossKilled: true }))
                      setMessage(`BOSS WAVE ${waveInfo.currentWave} DA BI TIEU DIET!`)
                      setTimeout(() => {
                        setShowWaveComplete(true)
                        setGameState("paused")
                      }, 1000)
                    }
                    if (hitEnemy.isElite && hitEnemy.coinDrop) {
                      setCoins((c) => c + (hitEnemy.coinDrop || 0))
                    }
                  }
                  if (hitEnemyPos) createParticles(hitEnemyPos.x, hitEnemyPos.y, TOWER_INFO[proj.type].color, 5)
                }
                return updated.filter((e) => e.hp > 0)
              }

              return currentEnemies
            })

            if (didHit) return null
          }

          const newTrail = [...proj.trail, { x: proj.x, y: proj.y }].slice(-12)

          return {
            ...proj,
            x: newX,
            y: newY,
            trail: newTrail,
          }
        })

        // Filter out removed/null projectiles and those out of bounds
        return next.filter((p): p is Projectile => p !== null && p.x > 0 && p.x < CANVAS_WIDTH + 50)
      })

      if (happiness <= 0) {
        setGameState("gameover")
        return
      }

      gameLoopRef.current = requestAnimationFrame(gameLoop)
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop)

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current)
      }
    }
  }, [gameState, enemies, towers, spawnEnemy, spawnBoss, happiness, createParticles, waveInfo])

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    drawBackground(ctx)
    drawHouseZone(ctx)

    if (highlightedCell && gameState === "playing") {
      drawHighlightedCell(ctx, highlightedCell)
    }

    drawGrid(ctx)

    towers.forEach((tower) => drawTower(ctx, tower, timeRef.current))
    enemies.forEach((enemy) => drawEnemy(ctx, enemy, timeRef.current))
    projectiles.forEach((proj) => drawProjectile(ctx, proj))
    particles.forEach((particle) => drawParticle(ctx, particle))

    if (draggingTower && dragPosition) {
      drawDragPreview(ctx, draggingTower, dragPosition.x, dragPosition.y)
    }
  }, [towers, enemies, projectiles, particles, highlightedCell, gameState, draggingTower, dragPosition])

  const resetGame = useCallback(() => {
    setHappiness(100)
    setScore(0)
    setTowers([])
    setEnemies([])
    setProjectiles([])
    setParticles([])
    setSelectedTower(null)
    setCooldown(0)
    setMessage("")
    setDraggingTower(null)
    setHighlightedCell(null)
    setWaveInfo({
      // Reset wave info
      currentWave: 1,
      waveTimeRemaining: WAVE_DURATION,
      enemiesKilledThisWave: 0,
      bossSpawned: false,
      bossKilled: false,
    })
    setShowWaveComplete(false) // Reset wave complete state
    towerIdRef.current = 0
    enemyIdRef.current = 0
    projectileIdRef.current = 0
    particleIdRef.current = 0
    spawnTimerRef.current = 0
    waveTimerRef.current = 0 // Reset wave timer ref
  }, [])

  const startGame = useCallback(() => {
    resetGame()
    setCountdown(3)
    setGameState("countdown")
  }, [resetGame])

  const continueToNextWave = useCallback(() => {
    setShowWaveComplete(false)
    setEnemies([])
    setProjectiles([])
    setWaveInfo((prev) => ({
      currentWave: prev.currentWave + 1,
      waveTimeRemaining: WAVE_DURATION,
      enemiesKilledThisWave: 0,
      bossSpawned: false,
      bossKilled: false,
    }))
    spawnTimerRef.current = 0
    waveTimerRef.current = 0
    setCountdown(3)
    setGameState("countdown")
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 flex flex-col items-center gap-4 p-4">
      {/* Header */}
      <div className="flex items-center gap-4 mb-2">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-amber-400" />
          <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">Phong Thu Gia Dinh XHCN</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="bg-white/10 hover:bg-white/20 text-white"
        >
          {soundEnabled ? <Volume2 /> : <VolumeX />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowInstructions(true)}
          className="bg-white/10 hover:bg-white/20 text-white"
        >
          <HelpCircle />
        </Button>
      </div>

      {/* Stats Bar */}
      {/* Hien thi StatsBar khi game khong phai menu, instructions, hoac countdown */}
      {gameState !== "menu" && gameState !== "instructions" && gameState !== "countdown" && (
        <StatsBar happiness={happiness} score={score} coins={coins} cooldown={cooldown} waveInfo={waveInfo} />
      )}

      {/* Message */}
      {message && (
        <div className="bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-400 rounded-xl px-6 py-3 text-amber-800 font-bold shadow-lg animate-bounce">
          {message}
        </div>
      )}

      {/* Game Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onDragLeave={() => setHighlightedCell(null)}
          onClick={(e) => {
            const canvas = canvasRef.current
            if (!canvas) return
            const rect = canvas.getBoundingClientRect()
            const x = e.clientX - rect.left
            const y = e.clientY - rect.top

            for (const t of towers) {
              const ux = t.x + 28
              const uy = t.y - 28
              const dx = x - ux
              const dy = y - uy
              if (dx * dx + dy * dy <= 14 * 14) {
                setUpgradeTargetTowerId(t.id)
                setUpgradeFilterType(null)
                setShowUpgrade(true)
                return
              }
            }
          }}
          onMouseMove={(e) => {
            const canvas = canvasRef.current
            if (!canvas) return
            const rect = canvas.getBoundingClientRect()
            const x = e.clientX - rect.left
            const y = e.clientY - rect.top
            let over = false
            for (const t of towers) {
              const ux = t.x + 28
              const uy = t.y - 28
              const dx = x - ux
              const dy = y - uy
              if (dx * dx + dy * dy <= 14 * 14) {
                over = true
                break
              }
            }
            canvas.style.cursor = over ? "pointer" : draggingTower ? "copy" : "default"
          }}
          className={`border-4 border-amber-500 rounded-2xl shadow-2xl ${
            gameState !== "playing" ? "opacity-50" : ""
          } ${draggingTower ? "cursor-copy" : ""}`}
          style={{ boxShadow: "0 0 40px rgba(245, 158, 11, 0.3)" }}
        />

        {gameState === "menu" && (
          <MenuOverlay onStart={startGame} onShowInstructions={() => setShowInstructions(true)} />
        )}

        {gameState === "countdown" && <CountdownOverlay count={countdown} />}

        {gameState === "quiz" && currentQuestion && <QuizOverlay question={currentQuestion} onAnswer={handleAnswer} />}

        {/* Them wave va score vao GameOverOverlay */}
        {gameState === "gameover" && (
          <GameOverOverlay score={score} wave={waveInfo.currentWave} onRestart={startGame} />
        )}

        {showWaveComplete && <WaveCompleteOverlay wave={waveInfo.currentWave} onContinue={continueToNextWave} />}
        {showUpgrade && (
          <UpgradeOverlay
            towers={
              upgradeTargetTowerId != null
                ? towers.filter((t) => t.id === upgradeTargetTowerId)
                : upgradeFilterType
                ? towers.filter((t) => t.type === upgradeFilterType)
                : towers
            }
            coins={coins}
            onClose={() => {
              setShowUpgrade(false)
              setUpgradeFilterType(null)
              setUpgradeTargetTowerId(null)
            }}
            onUpgrade={(towerId, attr) => {
              if (coins < 4) return
              setCoins((c) => c - 4)
              setTowers((prev) =>
                prev.map((t) => {
                  if (t.id !== towerId) return t
                  if (attr === "damage") return { ...t, damage: t.damage + 5 }
                  if (attr === "hp") return { ...t, maxHp: t.maxHp + 50, hp: t.hp + 50 }
                  if (attr === "fireRate") return { ...t, fireRate: Math.max(200, Math.floor(t.fireRate * 0.85)) }
                  return t
                }),
              )
              setMessage("Tru da duoc nang cap!")
              setTimeout(() => setMessage(""), 2500)
              setShowUpgrade(false)
              setUpgradeFilterType(null)
            }}
          />
        )}

        {/* House overlay buttons (absolute, on left house zone) */}
        <div style={{ position: "absolute", left: 8, top: CANVAS_HEIGHT / 2 - 120, zIndex: 40 }}>
          <Button
            onClick={() => {
              if (coins < 3) return
              setCoins((c) => c - 3)
              setHappiness((h) => Math.min(100, Math.round(h + 30)))
              setMessage("Da su dung 3 xu: Nha hoi phuc 30%")
              setTimeout(() => setMessage(""), 2500)
            }}
            disabled={coins < 3}
            className={`mb-2 ${coins >= 3 ? "bg-yellow-400 text-black" : "opacity-40"}`}
          >
            Hoi 30% (3 xu)
          </Button>
          {/* Upgrade moved to per-tower icons; removed house-level Upgrade button */}
        </div>
      </div>

      {/* Tower Selection */}
      {gameState === "playing" && (
        <TowerSelection
          cooldown={cooldown}
          draggingTower={draggingTower}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onOpenUpgradeForType={(type) => {
            setUpgradeFilterType(type)
            setShowUpgrade(true)
          }}
        />
      )}

      {/* Instructions Modal */}
      <InstructionsModal
        isOpen={showInstructions}
        gameState={gameState}
        onClose={() => setShowInstructions(false)}
        onStart={startGame}
      />
    </div>
  )
}
