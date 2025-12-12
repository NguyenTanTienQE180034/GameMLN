"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Shield, Play, HelpCircle } from "lucide-react"

interface GameMenuProps {
  onStartGame: () => void
  onShowInstructions: () => void
}

export default function GameMenu({ onStartGame, onShowInstructions }: GameMenuProps) {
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
            onClick={onStartGame}
            size="lg"
            className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-lg h-12"
          >
            <Play className="w-5 h-5" /> Bat dau choi
          </Button>
          <Button onClick={onShowInstructions} variant="outline" size="lg" className="w-full gap-2 h-11">
            <HelpCircle className="w-5 h-5" /> Huong dan choi
          </Button>
        </div>
      </Card>
    </div>
  )
}
