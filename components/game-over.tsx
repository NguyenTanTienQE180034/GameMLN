"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Heart, RotateCcw } from "lucide-react"

interface GameOverProps {
  score: number
  onStartGame: () => void
}

export default function GameOver({ score, onStartGame }: GameOverProps) {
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
          onClick={onStartGame}
          size="lg"
          className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
        >
          <RotateCcw className="w-5 h-5" /> Choi lai
        </Button>
      </Card>
    </div>
  )
}
