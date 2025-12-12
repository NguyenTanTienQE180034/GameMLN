"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Shield, Play, HelpCircle, Book, RotateCcw, Heart } from "lucide-react"
import type { TowerType, Question, Tower } from "./types"
import { TOWER_INFO } from "./constants"
import { getElementSymbol } from "./utils"

interface TowerSelectionProps {
  cooldown: number
  draggingTower: TowerType | null
  onDragStart: (e: React.DragEvent<HTMLDivElement>, type: TowerType) => void
  onDragEnd: () => void
  onOpenUpgradeForType?: (type: TowerType) => void
}

export function TowerSelection({ cooldown, draggingTower, onDragStart, onDragEnd, onOpenUpgradeForType }: TowerSelectionProps) {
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
              className={`relative p-4 rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing select-none ${
                isDragging
                  ? "border-amber-500 bg-amber-50 scale-105 shadow-lg opacity-60"
                  : "border-gray-200 hover:border-amber-300 hover:bg-amber-50/50 hover:shadow-md"
              } ${cooldown > 0 ? "opacity-50 cursor-not-allowed" : ""}`}
              style={{
                background: isDragging ? `linear-gradient(135deg, ${info.color}20, white)` : undefined,
              }}
            >
              <div className="absolute right-3 top-3">
                <button
                  className="w-7 h-7 rounded-full bg-white/90 text-gray-700 flex items-center justify-center shadow-sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (typeof onOpenUpgradeForType === "function") onOpenUpgradeForType(type)
                  }}
                >
                  🔧
                </button>
              </div>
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
          <span className="text-sm text-gray-500">Keo tha tru vao san va tra loi dung cau hoi de dat.</span>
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
        <p className="text-xl text-gray-600">Gia dinh da tan vo...</p>
        <div className="py-2 space-y-2">
          <p className="text-gray-500">Diem so cua ban</p>
          <p className="text-4xl font-bold text-amber-500">{score}</p>
          <p className="text-gray-500">
            Da vuot qua <span className="font-bold text-purple-600">{wave - 1}</span> wave
          </p>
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

interface UpgradeOverlayProps {
  towers: Tower[]
  coins: number
  onClose: () => void
  onUpgrade: (towerId: number, attr: "damage" | "hp" | "fireRate") => void
}

export function UpgradeOverlay({ towers, coins, onClose, onUpgrade }: UpgradeOverlayProps) {
  const dmgDelta = 5
  const hpDelta = 50
  const rateMul = 0.85 // reduce fireRate to 85% (faster)

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl z-50">
      <Card className="p-6 max-w-2xl w-full bg-white/95 backdrop-blur border-0 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold mb-1">Nâng cấp Trụ</h3>
            <p className="text-sm text-gray-600">Chi phí: <span className="font-semibold">4 xu</span>. Chọn trụ để nâng cấp hoặc dùng nút bên dưới khi đã chọn đúng 1 trụ.</p>
          </div>
          <div className="text-sm text-gray-500">Xu hiện có: <span className="font-bold">{coins}</span></div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className={`p-3 rounded-lg text-center border ${coins >= 4 ? "bg-white" : "bg-gray-50 opacity-60"}`}>
            <div className="text-2xl">⚔️</div>
            <div className="font-medium mt-2">Tăng Damage</div>
            <div className="text-sm text-gray-500">+{dmgDelta} DMG</div>
            <div className="mt-2">
              <Button size="sm" onClick={() => {
                if (coins < 4) return
                if (towers.length === 1) onUpgrade(towers[0].id, "damage")
              }} disabled={coins < 4 || towers.length !== 1}>
                Áp dụng
              </Button>
            </div>
          </div>

          <div className={`p-3 rounded-lg text-center border ${coins >= 4 ? "bg-white" : "bg-gray-50 opacity-60"}`}>
            <div className="text-2xl">❤️</div>
            <div className="font-medium mt-2">Tăng HP</div>
            <div className="text-sm text-gray-500">+{hpDelta} HP</div>
            <div className="mt-2">
              <Button size="sm" onClick={() => {
                if (coins < 4) return
                if (towers.length === 1) onUpgrade(towers[0].id, "hp")
              }} disabled={coins < 4 || towers.length !== 1}>
                Áp dụng
              </Button>
            </div>
          </div>

          <div className={`p-3 rounded-lg text-center border ${coins >= 4 ? "bg-white" : "bg-gray-50 opacity-60"}`}>
            <div className="text-2xl">⚡</div>
            <div className="font-medium mt-2">Tăng Tốc Độ Bắn</div>
            <div className="text-sm text-gray-500">Tốc độ bắn +{Math.round((1 - rateMul) * 100)}% (fireRate giảm {Math.round((1 - rateMul) * 100)}% — bắn nhanh hơn)</div>
            <div className="mt-2">
              <Button size="sm" onClick={() => {
                if (coins < 4) return
                if (towers.length === 1) onUpgrade(towers[0].id, "fireRate")
              }} disabled={coins < 4 || towers.length !== 1}>
                Áp dụng
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="text-sm font-medium mb-2">Trụ trong danh sách</div>
          <div className="grid gap-3">
            {towers.length === 0 && <div className="text-sm text-gray-500">Chưa có trụ nào.</div>}
            {towers.map((t) => (
              <div key={t.id} className="p-3 rounded-lg border flex items-center justify-between">
                <div>
                  <div className="font-medium">Trụ #{t.id} {t.type ? `(${t.type})` : ""}</div>
                  <div className="text-xs text-gray-500">
                    DMG: {t.damage} → {t.damage + dmgDelta} &nbsp;•&nbsp; HP: {t.maxHp} → {t.maxHp + hpDelta} &nbsp;•&nbsp; FireRate (ms): {t.fireRate} → {Math.max(200, Math.floor(t.fireRate * rateMul))} ({Math.round((1 - rateMul) * 100)}% nhanh hơn)
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="xs" onClick={() => onUpgrade(t.id, "damage")} disabled={coins < 4}>+DMG</Button>
                  <Button size="xs" onClick={() => onUpgrade(t.id, "hp")} disabled={coins < 4}>+HP</Button>
                  <Button size="xs" onClick={() => onUpgrade(t.id, "fireRate")} disabled={coins < 4}>+Rate</Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={onClose}>Đóng</Button>
        </div>
      </Card>
    </div>
  )
}
