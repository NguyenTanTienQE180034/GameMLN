"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Heart, Zap, Sparkles } from "lucide-react"

interface GameStatsProps {
  happiness: number
  level: number
  score: number
  cooldown: number
}

export default function GameStats({ happiness, level, score, cooldown }: GameStatsProps) {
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
      <Badge className="text-base px-4 py-1.5 bg-emerald-500 hover:bg-emerald-500">
        <Zap className="w-4 h-4 mr-1" />
        Level {level}
      </Badge>
      <Badge variant="outline" className="text-base px-4 py-1.5 border-amber-400 text-amber-600">
        <Sparkles className="w-4 h-4 mr-1" />
        {score} diem
      </Badge>
      {cooldown > 0 && (
        <Badge variant="destructive" className="animate-pulse text-base px-4 py-1.5">
          Cho {cooldown}s
        </Badge>
      )}
    </div>
  )
}
