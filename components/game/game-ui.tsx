"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Heart, Shield, Book, Users, Play, RotateCcw, HelpCircle, X, Sparkles, Zap, Clock, Skull } from "lucide-react"
import type { TowerType, EnemyType, Question, GameState, WaveInfo } from "./types"
import { TOWER_INFO, ENEMY_INFO, ELEMENT_COUNTERS, WAVE_DURATION, BOSS_INFO } from "./constants"
import { getElementSymbol, getEnemyFace } from "./utils"

interface StatsBarProps {
  happiness: number
  score: number
  coins?: number
  cooldown: number
  waveInfo: WaveInfo
}

export function StatsBar({ happiness, score, cooldown, waveInfo, coins = 0 }: StatsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 bg-white/95 backdrop-blur rounded-2xl p-4 shadow-xl border border-white/20">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-red-100 rounded-full">
          <Heart className="w-5 h-5 text-red-500" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 font-medium">Hanh phuc</span>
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
        {score} diem
      </Badge>
      <Badge className="text-base px-4 py-1.5 bg-yellow-400 hover:bg-yellow-400">
        <Zap className="w-4 h-4 mr-1" />
        {coins} xu
      </Badge>
      {waveInfo.bossSpawned && !waveInfo.bossKilled && (
        <Badge variant="destructive" className="animate-pulse text-base px-4 py-1.5">
          <Skull className="w-4 h-4 mr-1" />
          BOSS!
        </Badge>
      )}
      {cooldown > 0 && (
        <Badge variant="destructive" className="animate-pulse text-base px-4 py-1.5">
          Cho {cooldown}s
        </Badge>
      )}
    </div>
  )
}

interface TowerSelectionProps {
  cooldown: number
  draggingTower: TowerType | null
  onDragStart: (e: React.DragEvent<HTMLDivElement>, type: TowerType) => void
  onDragEnd: () => void
}

export function TowerSelection({ cooldown, draggingTower, onDragStart, onDragEnd }: TowerSelectionProps) {
  return (
    <Card className="p-5 w-full max-w-4xl bg-white/95 backdrop-blur border-0 shadow-xl">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
        <Shield className="w-5 h-5 text-amber-500" />
        Keo tha tru vao san de dat
        <span className="text-sm font-normal text-gray-500 ml-2">
          (Dan ban xuyen hang, dung he khac che de gay x2 sat thuong!)
        </span>
      </h3>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {(Object.keys(TOWER_INFO) as TowerType[]).map((type) => {
          const info = TOWER_INFO[type]
          const isDragging = draggingTower === type
          return (
            <div
              key={type}
              draggable={cooldown <= 0}
              onDragStart={(e) => onDragStart(e, type)}
              onDragEnd={onDragEnd}
              className={`p-4 rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing select-none ${
                isDragging
                  ? "border-amber-500 bg-amber-50 scale-105 shadow-lg opacity-60"
                  : "border-gray-200 hover:border-amber-300 hover:bg-amber-50/50 hover:shadow-md"
              } ${cooldown > 0 ? "opacity-50 cursor-not-allowed" : ""}`}
              style={{
                background: isDragging ? `linear-gradient(135deg, ${info.color}20, white)` : undefined,
              }}
            >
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
              <div className="text-xs text-gray-400 text-center mt-1">DMG: {info.damage}</div>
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
          Bao ve ngoi nha XHCN bang cac gia tri gia dinh tien bo!
          <br />
          <span className="text-sm text-gray-500">
            Keo tha tru vao san va tra loi dung cau hoi de dat. Vien dan ban xuyen suot hang!
          </span>
        </p>
        <div className="flex flex-col gap-3 pt-2">
          <Button
            onClick={onStart}
            size="lg"
            className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-lg h-12"
          >
            <Play className="w-5 h-5" /> Bat dau choi
          </Button>
          <Button onClick={onShowInstructions} variant="outline" size="lg" className="w-full gap-2 h-11 bg-transparent">
            <HelpCircle className="w-5 h-5" /> Huong dan choi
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
          <h3 className="text-xl font-bold text-gray-800">Cau hoi kien thuc</h3>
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
  onRestart: () => void
}

export function GameOverOverlay({ score, onRestart }: GameOverOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm rounded-2xl">
      <Card className="p-8 text-center space-y-5 bg-white/95 backdrop-blur border-0 shadow-2xl">
        <div className="flex justify-center">
          <div className="p-4 bg-red-100 rounded-full">
            <Heart className="w-12 h-12 text-red-500" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-red-500">Game Over!</h2>
        <p className="text-xl text-gray-600">Gia dinh da tan vo...</p>
        <div className="py-2">
          <p className="text-gray-500">Diem so cua ban</p>
          <p className="text-4xl font-bold text-amber-500">{score}</p>
        </div>
        <Button
          onClick={onRestart}
          size="lg"
          className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
        >
          <RotateCcw className="w-5 h-5" /> Choi lai
        </Button>
      </Card>
    </div>
  )
}

interface InstructionsModalProps {
  isOpen: boolean
  gameState: GameState
  onClose: () => void
  onStart: () => void
}

export function InstructionsModal({ isOpen, gameState, onClose, onStart }: InstructionsModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50 p-4">
      <Card className="p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 bg-white/95 backdrop-blur border-0 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-xl">
              <Users className="w-6 h-6 text-amber-600" />
            </div>
            Huong Dan Choi
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <X />
          </Button>
        </div>

        <div className="space-y-5">
          <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
            <h3 className="font-bold text-lg mb-2 text-emerald-700">Muc tieu</h3>
            <p className="text-gray-600">
              Bao ve ngoi nha Gia dinh XHCN khoi cac van de xa hoi tieu cuc. Khong de chi so hanh phuc gia dinh ve 0!
            </p>
          </div>

          <div className="p-4 bg-purple-50 rounded-xl">
            <h3 className="font-bold text-lg mb-2 text-purple-700">He thong Wave</h3>
            <ul className="space-y-1 text-gray-600 text-sm">
              <li>• Moi wave keo dai {WAVE_DURATION} giay</li>
              <li>• Cuoi moi wave se co BOSS xuat hien</li>
              <li>• Boss MIEN tat ca thuoc tinh (khong bi khac che)</li>
              <li>• Boss co HP rat cao va gay nhieu sat thuong</li>
              <li>• Wave cang cao, quai spawn cang nhanh va manh hon</li>
            </ul>
          </div>

          <div className="p-4 bg-red-50 rounded-xl">
            <h3 className="font-bold text-lg mb-2 text-red-700">Tru co HP</h3>
            <ul className="space-y-1 text-gray-600 text-sm">
              <li>• Moi tru co 100 HP</li>
              <li>• Ke dich se tan cong tru khi o gan</li>
              <li>• Tru bi pha huy khi HP ve 0</li>
              <li>• Dat tru thong minh de bao ve lan nhau!</li>
            </ul>
          </div>

          <div className="p-4 bg-blue-50 rounded-xl">
            <h3 className="font-bold text-lg mb-2 text-blue-700">Tinh nang: Dan xuyen</h3>
            <p className="text-gray-600">
              Vien dan se bay theo duong thang va xuyen qua TAT CA ke dich tren cung hang!
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-bold text-lg mb-3 text-gray-700">Cach choi</h3>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-600 font-bold text-sm shrink-0">
                  1
                </span>
                <span>KEO THA tru phong thu tu thanh chon vao o trong tren san</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-600 font-bold text-sm shrink-0">
                  2
                </span>
                <span>Tra loi DUNG cau hoi trac nghiem de dat tru</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-600 font-bold text-sm shrink-0">
                  3
                </span>
                <span>Tru se ban vien dan XUYEN HANG - gay sat thuong cho moi ke dich tren duong bay</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-600 font-bold text-sm shrink-0">
                  4
                </span>
                <span>Tra loi SAI se mat 5 diem hanh phuc va phai doi 5 giay</span>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-gradient-to-r from-purple-100 to-violet-100 rounded-xl border-2 border-purple-300">
            <h3 className="font-bold text-lg mb-2 text-purple-700 flex items-center gap-2">
              <Skull className="w-5 h-5" />
              Boss: {BOSS_INFO.name}
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
              <p>HP: {BOSS_INFO.hp}</p>
              <p>Damage: {BOSS_INFO.damage}</p>
              <p className="col-span-2 text-purple-600 font-medium">MIEN tat ca thuoc tinh khac che!</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-3 text-gray-700 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              He thong khac che (x2 sat thuong)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(Object.keys(TOWER_INFO) as TowerType[]).map((type) => {
                const info = TOWER_INFO[type]
                const counters = ELEMENT_COUNTERS[info.element]
                return (
                  <div
                    key={type}
                    className="p-3 rounded-xl border"
                    style={{ borderColor: info.color + "40", background: info.color + "10" }}
                  >
                    <p className="font-bold flex items-center gap-2" style={{ color: info.color }}>
                      <span className="text-lg">{getElementSymbol(info.element)}</span>
                      {info.elementName} ({info.name})
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      <span className="text-emerald-600 font-medium">Manh:</span> {counters.strong.join(", ")}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="text-red-500 font-medium">Yeu:</span> {counters.weak.join(", ")}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-3 text-gray-700">Cac loai ke dich</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {(Object.keys(ENEMY_INFO) as EnemyType[]).map((type) => {
                const info = ENEMY_INFO[type]
                return (
                  <div
                    key={type}
                    className="flex items-center gap-3 p-3 rounded-xl"
                    style={{ background: info.color + "15" }}
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                      style={{ background: `linear-gradient(135deg, ${info.secondaryColor}, ${info.color})` }}
                    >
                      {getEnemyFace(type)}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-700">{info.name}</p>
                      <p className="text-xs text-gray-500">He {info.elementName}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <Button
          onClick={() => {
            onClose()
            if (gameState === "menu") onStart()
          }}
          className="w-full h-12 text-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
        >
          {gameState === "menu" ? "Bat dau choi!" : "Dong"}
        </Button>
      </Card>
    </div>
  )
}

interface CountdownOverlayProps {
  count: number
}

export function CountdownOverlay({ count }: CountdownOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl">
      <div className="text-center">
        <div className="text-9xl font-bold text-white animate-ping">{count}</div>
        <p className="text-2xl text-white/80 mt-4">Chuan bi...</p>
      </div>
    </div>
  )
}

interface WaveCompleteOverlayProps {
  wave: number
  onContinue: () => void
}

export function WaveCompleteOverlay({ wave, onContinue }: WaveCompleteOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl">
      <Card className="p-8 text-center space-y-5 bg-white/95 backdrop-blur border-0 shadow-2xl">
        <div className="flex justify-center">
          <div className="p-4 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full">
            <Shield className="w-12 h-12 text-white" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-emerald-600">Wave {wave} Hoan Thanh!</h2>
        <p className="text-xl text-gray-600">Chuan bi cho wave tiep theo...</p>
        <Button
          onClick={onContinue}
          size="lg"
          className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
        >
          <Play className="w-5 h-5" /> Tiep tuc
        </Button>
      </Card>
    </div>
  )
}

// Re-export existing components from "./game-ui-parts" from "./game-ui-parts" from "./game-ui-parts" from "./game-ui-parts"
