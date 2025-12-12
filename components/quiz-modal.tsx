"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Book } from "lucide-react"
import type { Question } from "@/lib/types"

interface QuizModalProps {
  question: Question
  onAnswer: (index: number) => void
}

export default function QuizModal({ question, onAnswer }: QuizModalProps) {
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
