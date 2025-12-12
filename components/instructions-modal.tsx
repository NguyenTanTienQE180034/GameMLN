"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { X, Users, Zap } from "lucide-react"
import type { TowerType, EnemyType } from "@/lib/types"
import { TOWER_INFO, ENEMY_INFO, ELEMENT_COUNTERS, QUESTIONS } from "@/lib/constants"
import { getElementSymbol, getEnemyFace } from "@/lib/game-helpers"

interface InstructionsModalProps {
  isOpen: boolean
  onClose: () => void
  onStartGame?: () => void
  gameState?: string
}

export default function InstructionsModal({
  isOpen,
  onClose,
  onStartGame,
  gameState = "playing",
}: InstructionsModalProps) {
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
                <span>Tru se tu dong ban ke dich khi chung di qua</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-600 font-bold text-sm shrink-0">
                  4
                </span>
                <span>Tra loi SAI se mat 5 diem hanh phuc va phai doi 5 giay</span>
              </li>
            </ul>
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
                      {getEnemyFace(type as EnemyType)}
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
            if (gameState === "menu" && onStartGame) onStartGame()
          }}
          className="w-full h-12 text-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
        >
          {gameState === "menu" ? "Bat dau choi!" : "Dong"}
        </Button>
      </Card>
    </div>
  )
}
