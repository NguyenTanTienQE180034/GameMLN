"use client"

import React from "react"
import { Card } from "@/components/ui/card"
import { Shield } from "lucide-react"
import type { TowerType } from "@/lib/types"
import { TOWER_INFO } from "@/lib/constants"

interface TowerSelectionProps {
  onDragStart: (e: React.DragEvent<HTMLDivElement>, type: TowerType) => void
  onDragEnd: () => void
  draggingTower: TowerType | null
  cooldown: number
}

export default function TowerSelection({
  onDragStart,
  onDragEnd,
  draggingTower,
  cooldown,
}: TowerSelectionProps) {
  return (
    <Card className="p-5 w-full max-w-4xl bg-white/95 backdrop-blur border-0 shadow-xl">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
        <Shield className="w-5 h-5 text-amber-500" />
        Keo tha tru vao san de dat
        <span className="text-sm font-normal text-gray-500 ml-2">(Dung he khac che de gay x2 sat thuong!)</span>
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
              className={`p-4 rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing select-none ${isDragging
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
                {info.element === "light" && "☀"}
                {info.element === "water" && "💧"}
                {info.element === "fire" && "🔥"}
                {info.element === "earth" && "🌍"}
                {info.element === "wind" && "🌀"}
                {info.element === "dark" && "🌙"}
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
