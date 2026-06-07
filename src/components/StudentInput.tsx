'use client'

import { useState, useEffect, useCallback } from 'react'
import { useTrainingStore } from '@/store/trainingStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Send, RotateCcw } from 'lucide-react'
import { VoiceRecorder } from './VoiceRecorder'

export function StudentInput({ onSubmit }: { onSubmit: () => void }) {
  const { currentStage, responses, setResponse, nextStage, readingMaterial } = useTrainingStore()
  const [value, setValue] = useState('')
  const [isVoiceMode, setIsVoiceMode] = useState(false)

  useEffect(() => {
    const savedResponse = responses[currentStage]
    if (savedResponse) {
      setValue(savedResponse)
    } else {
      setValue('')
    }
  }, [currentStage, responses])

  const handleVoiceText = useCallback((text: string) => {
    setValue(prev => prev + text)
  }, [])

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
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          <Button
            variant={!isVoiceMode ? 'default' : 'ghost'}
            size="sm"
            className="flex-1"
            onClick={() => setIsVoiceMode(false)}
          >
            文字输入
          </Button>
          <Button
            variant={isVoiceMode ? 'default' : 'ghost'}
            size="sm"
            className="flex-1"
            onClick={() => setIsVoiceMode(true)}
          >
            语音输入
          </Button>
        </div>

        {isVoiceMode ? (
          <div className="space-y-4">
            <VoiceRecorder onText={handleVoiceText} />
            <div className="border-t pt-4">
              <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="录音转写后可在此编辑..."
                className="w-full h-32 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
              />
            </div>
            <div className="text-sm text-gray-500 bg-blue-50 p-3 rounded-lg">
              💡 提示：录音完成后点击"转写文字"，语音内容会自动填入输入框
            </div>
          </div>
        ) : (
          <div>
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="请输入你的回答..."
              className="w-full h-48 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
            />
          </div>
        )}
        
        <div className="flex items-center justify-between pt-2">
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
              className="min-w-[140px]"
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
