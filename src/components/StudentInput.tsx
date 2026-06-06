'use client'

import { useState, useEffect } from 'react'
import { useTrainingStore } from '@/store/trainingStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Send, RotateCcw } from 'lucide-react'

export function StudentInput({ onSubmit }: { onSubmit: () => void }) {
  const { currentStage, responses, setResponse, nextStage, readingMaterial } = useTrainingStore()
  const [value, setValue] = useState('')

  useEffect(() => {
    const savedResponse = responses[currentStage]
    if (savedResponse) {
      setValue(savedResponse)
    } else {
      setValue('')
    }
  }, [currentStage, responses])

  const handleSubmit = () => {
    if (!value.trim()) return
    
    setResponse(currentStage, value)
    
    fetch('/api/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: 1,
        stage: currentStage,
        response: value
      })
    }).catch(console.error)
    
    if (currentStage < 4) {
      nextStage()
    } else {
      onSubmit()
    }
  }

  if (!readingMaterial) return null

  return (
    <Card>
      <CardContent className="space-y-4">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="请输入你的回答..."
          className="w-full h-40 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">
            {value.length} 字
          </span>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setValue('')}
              disabled={!value}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              清空
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!value.trim()}
            >
              <Send className="w-4 h-4 mr-2" />
              {currentStage < 4 ? '进入下一阶段' : '完成训练'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}