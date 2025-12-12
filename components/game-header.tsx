"use client"

import React from "react"
import { Shield, Volume2, VolumeX, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface GameHeaderProps {
  soundEnabled: boolean
  onSoundToggle: () => void
  onShowInstructions: () => void
}

export default function GameHeader({
  soundEnabled,
  onSoundToggle,
  onShowInstructions,
}: GameHeaderProps) {
  return (
    <div className="flex items-center gap-4 mb-2">
      <div className="flex items-center gap-2">
        <Shield className="w-8 h-8 text-amber-400" />
        <h1 className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">
          Phong Thu Gia Dinh XHCN
        </h1>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={onSoundToggle}
        className="bg-white/10 hover:bg-white/20 text-white"
      >
        {soundEnabled ? <Volume2 /> : <VolumeX />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onShowInstructions}
        className="bg-white/10 hover:bg-white/20 text-white"
      >
        <HelpCircle />
      </Button>
    </div>
  )
}
