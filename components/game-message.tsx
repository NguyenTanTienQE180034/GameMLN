"use client"

import React from "react"

interface GameMessageProps {
  message: string
}

export default function GameMessage({ message }: GameMessageProps) {
  if (!message) return null
  return (
    <div className="bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-400 rounded-xl px-6 py-3 text-amber-800 font-bold shadow-lg animate-bounce">
      {message}
    </div>
  )
}
