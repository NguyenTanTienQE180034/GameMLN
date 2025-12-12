"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Shield,
  Play,
  HelpCircle,
  Book,
  RotateCcw,
  Heart,
  ArrowUp,
  X,
  Zap,
  Activity,
  Target,
  Clock,
  Sparkles,
  Skull,
  Coins,
} from "lucide-react"
import type { TowerType, Question, Tower, WaveInfo } from "@/lib/types"
import { TOWER_INFO, UPGRADE_COST, HEAL_BASE_COST } from "@/lib/constants"
import { getElementSymbol } from "@/lib/game-utils"

interface StatsBarProps {
  happiness: number
  score: number
  cooldown: number
  waveInfo: WaveInfo
  coins: number
  onHealBase: () => void
}

export function StatsBar({ happiness, score, cooldown, waveInfo, coins, onHealBase }: StatsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 bg-white/95 backdrop-blur rounded-2xl p-4 shadow-xl border border-white/20">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-red-100 rounded-full">
          <Heart className="w-5 h-5 text-red-500" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 font-medium">Hạnh phúc</span>
          <div className="flex items-center gap-2">
            <Progress value={happiness} className="w-28 h-2" />
            <span className="text-sm font-bold text-gray-700">{happiness}%</span>
          </div>
        </div>
      </div>
      <div className="h-8 w-px bg-gray-200" />
      <Badge className="text-base px-4 py-1.5 bg-purple-500 hover:bg-purple-500">
        <Zap className="w-4 h-4 mr-1" />
        Wave {waveInfo.currentWave}
      </Badge>
      <Badge variant="outline" className="text-base px-4 py-1.5 border-blue-400 text-blue-600">
        <Clock className="w-4 h-4 mr-1" />
        {waveInfo.waveTimeRemaining}s
      </Badge>
      <Badge variant="outline" className="text-base px-4 py-1.5 border-amber-400 text-amber-600">
        <Sparkles className="w-4 h-4 mr-1" />
        {score} điểm
      </Badge>
      <Badge variant="outline" className="text-base px-4 py-1.5 border-orange-400 text-orange-600">
        <Coins className="w-4 h-4 mr-1" />
        {coins} xu
      </Badge>
      <Button
        onClick={onHealBase}
        size="sm"
        variant="outline"
        className="gap-1.5 border-green-400 text-green-600 hover:bg-green-50 bg-transparent"
      >
        <Heart className="w-4 h-4" />
        Hồi máu ({HEAL_BASE_COST} xu)
      </Button>
      {waveInfo.bossSpawned && !waveInfo.bossKilled && (
        <Badge variant="destructive" className="animate-pulse text-base px-4 py-1.5">
          <Skull className="w-4 h-4 mr-1" />
          BOSS!
        </Badge>
      )}
      {cooldown > 0 && (
        <Badge variant="destructive" className="animate-pulse text-base px-4 py-1.5">
          Chờ {cooldown}s
        </Badge>
      )}
    </div>
  )
}

interface CountdownOverlayProps {
  countdown: number
}

export function CountdownOverlay({ countdown }: CountdownOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl">
      <div className="text-center">
        <div className="text-9xl font-bold text-white animate-ping">{countdown}</div>
        <p className="text-2xl text-white/80 mt-4">Chuẩn bị...</p>
      </div>
    </div>
  )
}

interface TowerSelectionProps {
  cooldown: number
  draggingTower: TowerType | null
  onDragStart: (e: React.DragEvent<HTMLDivElement>, type: TowerType) => void
  onDragEnd: () => void
  isPenalized: boolean
  towers: Tower[]
  onOpenUpgrade: (tower: Tower) => void
}

export function TowerSelection({
  cooldown,
  draggingTower,
  onDragStart,
  onDragEnd,
  isPenalized,
  towers,
  onOpenUpgrade,
}: TowerSelectionProps) {
  return (
    <Card className="p-5 w-full max-w-4xl bg-white/95 backdrop-blur border-0 shadow-xl">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
        <Shield className="w-5 h-5 text-amber-500" />
        Kéo thả trụ vào sân để đặt
        <span className="text-sm font-normal text-gray-500 ml-2">
          (Đạn bắn xuyên hàng, dùng hệ khác chê để gây x2 sát thương!)
        </span>
      </h3>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {(Object.keys(TOWER_INFO) as TowerType[]).map((type) => {
          const info = TOWER_INFO[type]
          const isDragging = draggingTower === type
          const isDisabled = cooldown > 0 || isPenalized

          const placedTowers = towers.filter((t) => t.type === type)
          const firstTower = placedTowers[0]

          return (
            <div
              key={type}
              draggable={!isDisabled}
              onDragStart={(e) => onDragStart(e, type)}
              onDragEnd={onDragEnd}
              className={`relative p-4 rounded-xl border-2 transition-all select-none ${
                isDragging
                  ? "border-amber-500 bg-amber-50 scale-105 shadow-lg opacity-60"
                  : "border-gray-200 hover:border-amber-300 hover:bg-amber-50/50 hover:shadow-md"
              } ${isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-grab active:cursor-grabbing"}`}
              style={{
                background: isDragging ? `linear-gradient(135deg, ${info.color}20, white)` : undefined,
              }}
            >
              {placedTowers.length > 0 && (
                <button
                  onClick={() => onOpenUpgrade(firstTower)}
                  className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110 z-10"
                  title="Nâng cấp trụ"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
              )}

              <div
                className="w-12 h-12 mx-auto mb-2 rounded-xl flex items-center justify-center text-white text-2xl shadow-md"
                style={{ background: `linear-gradient(135deg, ${info.secondaryColor}, ${info.color})` }}
              >
                {getElementSymbol(info.element)}
              </div>
              <div className="text-sm font-bold text-center" style={{ color: info.color }}>
                {info.name}
              </div>
              <div className="text-xs text-gray-500 text-center mt-1">{info.description}</div>
              <div className="text-xs text-gray-700 text-center mt-1 font-medium">
                DMG: {firstTower ? firstTower.damage : info.damage}
              </div>
              <div className="text-xs text-gray-700 text-center font-medium">
                HP: {firstTower ? Math.round(firstTower.hp) : info.hp}
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

interface MenuOverlayProps {
  onStart: () => void
  onShowInstructions: () => void
}

export function MenuOverlay({ onStart, onShowInstructions }: MenuOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl">
      <Card className="p-8 text-center space-y-6 max-w-md bg-white/95 backdrop-blur border-0 shadow-2xl">
        <div className="flex justify-center">
          <div className="p-4 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl shadow-lg">
            <Shield className="w-12 h-12 text-white" />
          </div>
        </div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
          Family Tower Defense
        </h2>
        <p className="text-gray-600">
          Bảo vệ ngôi nhà XHCN bằng các giá trị gia đình tiên bộ!
          <br />
          <span className="text-sm text-gray-500">Kéo thả trụ vào sân và trả lời đúng câu hỏi để đặt.</span>
        </p>
        <div className="flex flex-col gap-3 pt-2">
          <Button
            onClick={onStart}
            size="lg"
            className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-lg h-12"
          >
            <Play className="w-5 h-5" /> Bắt đầu chơi
          </Button>
          <Button onClick={onShowInstructions} variant="outline" size="lg" className="w-full gap-2 h-11 bg-transparent">
            <HelpCircle className="w-5 h-5" /> Hướng dẫn chơi
          </Button>
        </div>
      </Card>
    </div>
  )
}

interface QuizOverlayProps {
  question: Question
  onAnswer: (index: number) => void
}

export function QuizOverlay({ question, onAnswer }: QuizOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm rounded-2xl p-4">
      <Card className="p-6 max-w-lg w-full space-y-5 bg-white/95 backdrop-blur border-0 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 rounded-xl">
            <Book className="w-6 h-6 text-amber-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800">Câu hỏi kiến thức</h3>
        </div>
        <p className="text-lg font-medium text-gray-700 leading-relaxed">{question.question}</p>
        <div className="grid gap-3">
          {question.options.map((option, idx) => (
            <Button
              key={idx}
              variant="outline"
              className="justify-start text-left h-auto py-3.5 px-4 hover:bg-emerald-50 hover:border-emerald-400 transition-all bg-transparent"
              onClick={() => onAnswer(idx)}
            >
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-gray-600 font-bold mr-3 text-sm">
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="text-gray-700">{option}</span>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  )
}

interface GameOverOverlayProps {
  score: number
  wave: number
  onRestart: () => void
}

export function GameOverOverlay({ score, wave, onRestart }: GameOverOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm rounded-2xl">
      <Card className="p-8 text-center space-y-5 bg-white/95 backdrop-blur border-0 shadow-2xl">
        <div className="flex justify-center">
          <div className="p-4 bg-red-100 rounded-full">
            <Heart className="w-12 h-12 text-red-500" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-red-500">Game Over!</h2>
        <p className="text-xl text-gray-600">Gia đình đã tan vỡ...</p>
        <div className="py-2 space-y-2">
          <p className="text-gray-500">Điểm số của bạn</p>
          <p className="text-4xl font-bold text-amber-500">{score}</p>
          <p className="text-gray-500">
            Đã vượt qua <span className="font-bold text-purple-600">{wave - 1}</span> wave
          </p>
        </div>
        <Button
          onClick={onRestart}
          size="lg"
          className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
        >
          <RotateCcw className="w-5 h-5" /> Chơi lại
        </Button>
      </Card>
    </div>
  )
}

interface UpgradeModalProps {
  tower: Tower
  coins: number
  onClose: () => void
  onUpgrade: (towerId: number, stat: "damage" | "fireRate" | "hp") => void
}

export function UpgradeModal({ tower, coins, onClose, onUpgrade }: UpgradeModalProps) {
  const info = TOWER_INFO[tower.type]
  const upgradeLevel = tower.upgradeLevel || { damage: 0, fireRate: 0, hp: 0 }

  const upgrades = [
    {
      stat: "damage" as const,
      icon: Target,
      label: "Sát thương",
      current: tower.damage,
      bonus: "+10 DMG",
      level: upgradeLevel.damage,
    },
    {
      stat: "fireRate" as const,
      icon: Zap,
      label: "Tốc độ bắn",
      current: `${(1000 / tower.fireRate).toFixed(1)}/s`,
      bonus: "+15% tốc độ",
      level: upgradeLevel.fireRate,
    },
    {
      stat: "hp" as const,
      icon: Activity,
      label: "Máu",
      current: Math.round(tower.hp),
      bonus: "+30 HP",
      level: upgradeLevel.hp,
    },
  ]

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="p-6 max-w-md w-full space-y-5 bg-white/95 backdrop-blur border-0 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-2xl shadow-md"
              style={{ background: `linear-gradient(135deg, ${info.secondaryColor}, ${info.color})` }}
            >
              {getElementSymbol(info.element)}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{info.name}</h3>
              <p className="text-sm text-gray-500">Nâng cấp trụ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-3">
          {upgrades.map((upgrade) => {
            const canAfford = coins >= UPGRADE_COST
            const Icon = upgrade.icon

            return (
              <div
                key={upgrade.stat}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" style={{ color: info.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">{upgrade.label}</div>
                    <div className="text-sm text-gray-500">
                      Hiện tại: {upgrade.current} • Cấp {upgrade.level}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => onUpgrade(tower.id, upgrade.stat)}
                  disabled={!canAfford}
                  className="gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
                >
                  <span className="font-bold">{UPGRADE_COST} xu</span>
                </Button>
              </div>
            )
          })}
        </div>

        <div className="pt-2 text-center text-sm text-gray-500">
          Bạn có <span className="font-bold text-amber-600">{coins} xu</span>
        </div>
      </Card>
    </div>
  )
}
