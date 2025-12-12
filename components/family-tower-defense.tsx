"use client"

import type React from "react"
import { useState, useEffect, useRef, useCallback } from "react"
import type { Tower, Enemy, Projectile, Particle, GameState, TowerType, EnemyType, Question } from "@/lib/types"
import {
  GRID_COLS,
  GRID_ROWS,
  CELL_SIZE,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  TOWER_INFO,
  ENEMY_INFO,
  QUESTIONS,
} from "@/lib/constants"
import { getDamageMultiplier } from "@/lib/game-helpers"
import {
  drawTower,
  drawEnemy,
  drawProjectile,
  drawParticle,
  drawGameBackground,
  drawHighlightedCell,
} from "@/lib/canvas-renderer"
import GameHeader from "@/components/game-header"
import GameStats from "@/components/game-stats"
import GameMessage from "@/components/game-message"
import GameMenu from "@/components/game-menu"
import GameOver from "@/components/game-over"
import QuizModal from "@/components/quiz-modal"
import TowerSelection from "@/components/tower-selection"
import InstructionsModal from "@/components/instructions-modal"

export default function FamilyTowerDefense() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameState, setGameState] = useState<GameState>("menu")
  const [level, setLevel] = useState(1)
  const [happiness, setHappiness] = useState(100)
  const [score, setScore] = useState(0)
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

  const gameLoopRef = useRef<number>()
  const lastTimeRef = useRef<number>(0)
  const spawnTimerRef = useRef<number>(0)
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
    const difficultyQuestions = level <= 2 ? QUESTIONS.slice(0, 8) : QUESTIONS
    return difficultyQuestions[Math.floor(Math.random() * difficultyQuestions.length)]
  }, [level])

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

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLCanvasElement>) => {
      e.preventDefault()
      const towerType = e.dataTransfer.getData("tower") as TowerType
      if (!towerType || cooldown > 0) {
        setDraggingTower(null)
        setHighlightedCell(null)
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
        return
      }
      if (towers.some((t) => t.col === col && t.row === row)) {
        setDraggingTower(null)
        setHighlightedCell(null)
        return
      }

      setPendingTowerPos({ col, row })
      setSelectedTower(towerType)
      setCurrentQuestion(getRandomQuestion())
      setGameState("quiz")
      setDraggingTower(null)
      setHighlightedCell(null)
    },
    [cooldown, towers, getRandomQuestion],
  )

  const handleDragEnd = useCallback(() => {
    setDraggingTower(null)
    setHighlightedCell(null)
  }, [])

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

  const spawnEnemy = useCallback(() => {
    const enemyTypes: EnemyType[] = ["addiction", "loose", "irresponsibility"]
    if (level >= 2) enemyTypes.push("patriarchy")
    if (level >= 3) enemyTypes.push("indifference")
    if (level >= 4) enemyTypes.push("violence")

    const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)]
    const info = ENEMY_INFO[type]

    let spawnRows = [Math.floor(Math.random() * GRID_ROWS)]
    if (level >= 3) {
      spawnRows = [Math.floor(Math.random() * 3), 3 + Math.floor(Math.random() * 3)]
    }

    const row = spawnRows[Math.floor(Math.random() * spawnRows.length)]
    const levelMultiplier = 1 + (level - 1) * 0.2

    const newEnemy: Enemy = {
      id: enemyIdRef.current++,
      type,
      x: CANVAS_WIDTH + 30,
      y: row * CELL_SIZE + CELL_SIZE / 2,
      row,
      hp: info.hp * levelMultiplier,
      maxHp: info.hp * levelMultiplier,
      speed: info.speed,
      damage: info.damage * levelMultiplier,
      animFrame: 0,
    }

    setEnemies((prev) => [...prev, newEnemy])
  }, [level])

  // Game loop
  useEffect(() => {
    if (gameState !== "playing") return

    const gameLoop = (timestamp: number) => {
      const deltaTime = timestamp - lastTimeRef.current
      lastTimeRef.current = timestamp
      timeRef.current = timestamp

      // Spawn enemies
      spawnTimerRef.current += deltaTime
      const spawnInterval = Math.max(2000 - level * 200, 1000)
      if (spawnTimerRef.current >= spawnInterval) {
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

      // Update enemies
      setEnemies((prev) => {
        const updated = prev.map((enemy) => ({
          ...enemy,
          x: enemy.x - enemy.speed,
          animFrame: enemy.animFrame + 1,
        }))

        const reached = updated.filter((e) => e.x <= CELL_SIZE)
        if (reached.length > 0) {
          const totalDamage = reached.reduce((sum, e) => sum + e.damage, 0)
          setHappiness((h) => Math.max(0, h - totalDamage))
        }

        return updated.filter((e) => e.x > CELL_SIZE && e.hp > 0)
      })

      // Update towers and shooting
      setTowers((prev) => {
        const now = Date.now()
        return prev.map((tower) => {
          const target = enemies.find(
            (e) => e.row === Math.floor(tower.y / CELL_SIZE) && e.x > tower.x && e.x - tower.x < tower.range,
          )

          let newAngle = tower.angle
          if (target) {
            newAngle = Math.atan2(target.y - tower.y, target.x - tower.x)
          }

          if (now - tower.lastShot < tower.fireRate) {
            return { ...tower, angle: newAngle }
          }

          if (target) {
            const multiplier = getDamageMultiplier(tower.type, target.type)
            const newProjectile: Projectile = {
              id: projectileIdRef.current++,
              x: tower.x,
              y: tower.y,
              targetX: target.x,
              targetY: target.y,
              damage: tower.damage * multiplier,
              type: tower.type,
              speed: 8,
              trail: [{ x: tower.x, y: tower.y }],
            }
            setProjectiles((p) => [...p, newProjectile])
            return { ...tower, lastShot: now, angle: newAngle }
          }
          return { ...tower, angle: newAngle }
        })
      })

      // Update projectiles
      setProjectiles((prev) => {
        return prev
          .map((proj) => {
            const dx = proj.targetX - proj.x
            const dy = proj.targetY - proj.y
            const dist = Math.sqrt(dx * dx + dy * dy)

            if (dist < proj.speed) {
              setEnemies((enemies) => {
                const hit = enemies.find((e) => Math.abs(e.x - proj.targetX) < 30 && Math.abs(e.y - proj.targetY) < 30)
                if (hit) {
                  hit.hp -= proj.damage
                  createParticles(hit.x, hit.y, TOWER_INFO[proj.type].color, 5)
                  if (hit.hp <= 0) {
                    setScore((s) => s + 100)
                    createParticles(hit.x, hit.y, ENEMY_INFO[hit.type].color, 20)
                  }
                }
                return enemies.filter((e) => e.hp > 0)
              })
              return { ...proj, x: -100 }
            }

            const newTrail = [...proj.trail, { x: proj.x, y: proj.y }].slice(-8)

            return {
              ...proj,
              x: proj.x + (dx / dist) * proj.speed,
              y: proj.y + (dy / dist) * proj.speed,
              trail: newTrail,
            }
          })
          .filter((p) => p.x > 0)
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
  }, [gameState, enemies, spawnEnemy, happiness, createParticles])

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    // Draw background
    drawGameBackground(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, GRID_COLS, GRID_ROWS, CELL_SIZE)

    // Highlighted cell
    if (highlightedCell && gameState === "playing") {
      drawHighlightedCell(ctx, highlightedCell.col, highlightedCell.row, CELL_SIZE)
    }

    // Draw towers
    towers.forEach((tower) => drawTower(ctx, tower, timeRef.current))

    // Draw enemies
    enemies.forEach((enemy) => drawEnemy(ctx, enemy, timeRef.current))

    // Draw projectiles
    projectiles.forEach((proj) => drawProjectile(ctx, proj))

    // Draw particles
    particles.forEach((particle) => drawParticle(ctx, particle))
  }, [towers, enemies, projectiles, particles, highlightedCell, gameState])

  const resetGame = useCallback(() => {
    setLevel(1)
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
    towerIdRef.current = 0
    enemyIdRef.current = 0
    projectileIdRef.current = 0
    particleIdRef.current = 0
    spawnTimerRef.current = 0
  }, [])

  const startGame = useCallback(() => {
    resetGame()
    setGameState("playing")
  }, [resetGame])

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 flex flex-col items-center gap-4 p-4">
      {/* Header */}
      <GameHeader
        soundEnabled={soundEnabled}
        onSoundToggle={() => setSoundEnabled(!soundEnabled)}
        onShowInstructions={() => setShowInstructions(true)}
      />

      {/* Stats Bar */}
      {gameState !== "menu" && gameState !== "instructions" && (
        <GameStats happiness={happiness} level={level} score={score} cooldown={cooldown} />
      )}

      {/* Message */}
      <GameMessage message={message} />

      {/* Game Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onDragLeave={() => setHighlightedCell(null)}
          className={`border-4 border-amber-500 rounded-2xl shadow-2xl ${gameState !== "playing" ? "opacity-50" : ""
            } ${draggingTower ? "cursor-copy" : ""}`}
          style={{ boxShadow: "0 0 40px rgba(245, 158, 11, 0.3)" }}
        />

        {/* Menu Overlay */}
        {gameState === "menu" && (
          <GameMenu
            onStartGame={startGame}
            onShowInstructions={() => setShowInstructions(true)}
          />
        )}

        {/* Quiz Overlay */}
        {gameState === "quiz" && currentQuestion && (
          <QuizModal question={currentQuestion} onAnswer={handleAnswer} />
        )}

        {/* Game Over Overlay */}
        {gameState === "gameover" && (
          <GameOver score={score} onStartGame={startGame} />
        )}
      </div>

      {/* Tower Selection */}
      {gameState === "playing" && (
        <TowerSelection
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          draggingTower={draggingTower}
          cooldown={cooldown}
        />
      )}

      {/* Instructions Modal */}
      <InstructionsModal
        isOpen={showInstructions}
        onClose={() => setShowInstructions(false)}
        onStartGame={startGame}
        gameState={gameState}
      />
    </div>
  )
}
